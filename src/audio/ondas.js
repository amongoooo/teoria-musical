// EL OSCILADOR (P3.1 «Ondas y timbre»): la primera pieza del sinte de Producción 3. Toca cualquier onda de theory/ondas.js
// —las cuatro de siempre, el pulso con su ancho, unas barras armadas a mano o ruido—, siempre con la misma energía.
//  - `notaOndaEn`: una nota (o un acorde) programada; la usan los sonidos con `onda` y los eventos con `inst: 'onda'`.
//  - Una onda con `capas` (P3.2, theory/capas.js) son varios osciladores juntos: octavas, cents, unísono y lados.
//  - Con `filtro` (P3.3, theory/filtro.js), la onda pasa por su filtro (audio/filtro.js). Con `canal`, suena en ese canal.
//  - Con `env` (P3.4, theory/envolvente.js), cada nota entra, se queda y se va: `duracion` = el dedo en la tecla; el release suena
//    después. `notaSostenida` = una tecla que suena hasta que se suelta.
//  - `osciladorVivo`: un tono que se queda sonando mientras se cambia la nota, la forma o las barras.
import * as Tone from 'tone'
import { enCosenos, esRuido, parcialesDe, rmsDe } from '../theory/ondas.js'
import { todasLasVoces } from '../theory/capas.js'
import { CAIDA, nivelEnv } from '../theory/envolvente.js'
import { frecuencia } from '../theory/notas.js'
import { canal } from './canales.js'
import { crearFiltro, mismoFiltro } from './filtro.js'
import { programar } from './engine.js'

/** La energía (RMS) de una nota a toda fuerza. */
const VOLUMEN = 0.14
/** El ruido lleva mucho agudo: a la misma energía se oye más fuerte. */
const RUIDO = { blanco: 0.45, rosa: 0.8 }

let memoria = { ctx: null, ondas: new Map(), ruidos: {} }
/** Lo ya calculado, por contexto (en Tone.Offline es otro). */
function guardado() {
  const ctx = Tone.getContext()
  if (memoria.ctx !== ctx) memoria = { ctx, ondas: new Map(), ruidos: {} }
  return memoria
}

/** La PeriodicWave de una onda, con RMS 1 (la fase no se oye). */
function periodica(v) {
  const g = guardado()
  const clave = JSON.stringify(v.barras ?? [v.forma, v.ancho, Boolean(v.coseno)])
  let w = g.ondas.get(clave)
  if (!w) {
    const a = parcialesDe(v)
    const r = rmsDe(a)
    const lista = Float32Array.from([0, ...a.map((x) => (r < 0.01 ? 0 : x / r))])
    const cero = new Float32Array(lista.length)
    w = g.ctx.createPeriodicWave(...(enCosenos(v) || v.coseno ? [lista, cero] : [cero, lista]), { disableNormalization: true })
    if (g.ondas.size > 24) g.ondas.delete(g.ondas.keys().next().value)
    g.ondas.set(clave, w)
  }
  return w
}

/** Dos segundos de ruido con RMS 1. */
function ruido(forma) {
  const g = guardado()
  if (!g.ruidos[forma]) {
    const n = Math.round(2 * g.ctx.sampleRate)
    const b = g.ctx.createBuffer(1, n, g.ctx.sampleRate)
    const d = b.getChannelData(0)
    // Rosa: el filtro de Paul Kellet (versión corta).
    let [p, q, r] = [0, 0, 0]
    for (let i = 0; i < n; i++) {
      const x = 2 * Math.random() - 1
      if (forma === 'blanco') d[i] = x
      else {
        p = 0.99765 * p + x * 0.099046
        q = 0.963 * q + x * 0.2965164
        r = 0.57 * r + x * 1.0526913
        d[i] = p + q + r + x * 0.1848
      }
    }
    const rms = Math.sqrt(d.reduce((s, x) => s + x * x, 0) / n)
    for (let i = 0; i < n; i++) d[i] /= rms
    g.ruidos[forma] = b
  }
  return g.ruidos[forma]
}

/** Qué capas son: si no cambia, basta con mover sus perillas. Al juntarse del todo (0 cents) se vuelven a acomodar. */
const estructura = (v) => v.capas.map((c) => [c.forma, c.ancho, c.voces ?? 1, !c.cents, !c.lado].join()).join('|') + Boolean(v.crudo)

/** Varios osciladores hacia `destino`: { nodos, ajustar(v), nota(hz) }. Cada voz arranca en su punto de la vuelta. */
function conjunto(v, hz, destino, t) {
  const ctx = Tone.getContext()
  let actual = hz
  const voces = todasLasVoces(v).map((x) => {
    const nodo = ctx.createOscillator()
    nodo.setPeriodicWave(periodica({ forma: x.forma, ancho: x.ancho }))
    const g = ctx.createGain()
    let pan = null
    Tone.connect(nodo, g)
    if (x.lado) {
      pan = ctx.createStereoPanner()
      pan.channelCount = 1 // una voz es mono: como estéreo, el paneo la sube de volumen
      pan.pan.value = x.lado
      Tone.connect(g, pan)
    }
    Tone.connect(pan ?? g, destino)
    const f = hz * 2 ** (x.semis / 12)
    nodo.frequency.value = f
    nodo.detune.value = x.cents
    // El paneo reparte la energía entre los dos lados: se compensa para que suene igual que al centro.
    g.gain.value = x.nivel * (pan ? Math.SQRT2 : 1)
    nodo.start(t + x.fase / f)
    return { nodo, g, pan, semis: x.semis }
  })
  const mover = () => voces.forEach((x) => x.nodo.frequency.setTargetAtTime(actual * 2 ** (x.semis / 12), Tone.immediate(), 0.008))
  return {
    nodos: voces.map((x) => x.nodo),
    ajustar(otra) {
      todasLasVoces(otra).forEach((x, i) => {
        const y = voces[i]
        y.semis = x.semis
        y.nodo.detune.setTargetAtTime(x.cents, Tone.immediate(), 0.008)
        y.g.gain.setTargetAtTime(x.nivel * (y.pan ? Math.SQRT2 : 1), Tone.immediate(), 0.015)
      })
      mover()
    },
    nota(h) {
      actual = h
      mover()
    },
  }
}

/** Una fuente de esa onda (sin arrancar): { nodo, nivel }. */
function fuente(v, hz) {
  const ctx = Tone.getContext()
  if (esRuido(v)) {
    const nodo = ctx.createBufferSource()
    nodo.buffer = ruido(v.forma)
    nodo.loop = true
    return { nodo, nivel: RUIDO[v.forma] }
  }
  const nodo = ctx.createOscillator()
  nodo.frequency.value = hz
  nodo.setPeriodicWave(periodica(v))
  return { nodo, nivel: 1 }
}

const vivas = new Set()
/** Con envolvente, cuántos osciladores pueden sonar a la vez: un release largo con muchas voces ahoga a un celular. */
const MUCHOS = 96

/** Monta una voz (una nota) hacia su canal, ya arrancada en `t` y callada: { g, nodos, tope }. */
function voz(v, n, t, tope) {
  if (v.env) hacerLugar()
  const g = new Tone.Gain(0)
  const destino = canal(v.canal ?? 'melodia')
  const filtro = v.filtro && n ? crearFiltro(v, frecuencia(n), destino) : null
  Tone.connect(g, filtro?.entrada ?? destino)
  const x = { g, tope, filtro, onda: { ...v } }
  if (v.capas) x.nodos = (x.capas = conjunto(v, frecuencia(n), g, t)).nodos
  else {
    const f = fuente(v, n ? frecuencia(n) : 0)
    Tone.connect(f.nodo, g)
    f.nodo.start(t)
    x.nodos = [f.nodo]
    x.tope = tope * f.nivel
  }
  vivas.add(x)
  x.nodos.at(-1).onended = () => {
    vivas.delete(x)
    g.dispose()
  }
  return x
}

/** Sube por el ataque y baja al sustain (desde `t`). */
function entrar(G, env, t, tope) {
  G.setValueAtTime(0, t)
  G.linearRampToValueAtTime(tope, t + env.a)
  G.setTargetAtTime(tope * env.s, t + env.a, env.d / CAIDA)
}
/** El release desde `t`, con la tecla `dura` segundos abajo. Devuelve cuándo se puede apagar. */
function irse(G, env, t, dura, tope) {
  G.setValueAtTime(tope * nivelEnv(env, dura), t)
  G.setTargetAtTime(0, t, env.r / CAIDA)
  return t + env.r * 1.4 + 0.01
}

/** Toca una nota (o varias a la vez) con una onda en el instante `t`. */
export function notaOndaEn(nota, t, duracion, velocidad = 0.8, v = { forma: 'seno' }) {
  // El ruido no tiene nota: en un acorde suena una sola vez.
  const notas = esRuido(v) ? [null] : [].concat(nota)
  const nivel = (VOLUMEN * velocidad) / 0.8 / Math.sqrt(notas.length)
  for (const n of notas) {
    const { g, nodos, tope } = voz(v, n, t, nivel)
    const dura = Math.max(0.06, duracion)
    let fin = t + dura
    if (v.env) {
      const { env } = v
      if (dura > env.a) entrar(g.gain, env, t, tope)
      else {
        // Se suelta antes de llegar arriba.
        g.gain.setValueAtTime(0, t)
        g.gain.linearRampToValueAtTime(tope * nivelEnv(env, dura), fin)
      }
      fin = irse(g.gain, env, fin, dura, tope)
    } else {
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(tope, t + 0.012)
      g.gain.setValueAtTime(tope, fin - 0.03)
      g.gain.linearRampToValueAtTime(0, fin + 0.02)
      fin += 0.04
    }
    nodos.forEach((x) => x.stop(fin))
  }
}

/** Una tecla que suena hasta soltarla (P3.4): { soltar() }. La onda debe llevar `env`. */
export function notaSostenida(nota, v, velocidad = 0.8) {
  const t = Tone.immediate()
  const x = voz(v, nota, t, (VOLUMEN * velocidad) / 0.8)
  const { env } = v
  entrar(x.g.gain, env, t, x.tope)
  return {
    soltar() {
      if (!vivas.has(x) || x.callada) return
      const ya = Math.max(Tone.immediate(), t + 0.005)
      x.g.gain.cancelScheduledValues(ya)
      const fin = irse(x.g.gain, env, ya, ya - t, x.tope)
      x.nodos.forEach((o) => o.stop(fin))
    },
  }
}

/** Si ya suenan demasiados osciladores, se apagan los más viejos. */
function hacerLugar() {
  let total = [...vivas].reduce((s, x) => s + (x.callada ? 0 : x.nodos.length), 0)
  for (const x of vivas) {
    if (total < MUCHOS) return
    if (x.callada || !x.onda.env) continue
    total -= x.nodos.length
    callar(x)
  }
}

/** Lo que suena con envolvente se mueve con las perillas (Sintetizador): filtro, volúmenes y desafinación, sin cortar. */
export function ajustarOndas(v) {
  for (const x of vivas) {
    if (x.callada || !x.onda.env) continue
    if (x.filtro && mismoFiltro(v.filtro, x.onda.filtro)) x.filtro.ajustar({ ...v, env: x.onda.env })
    if (x.capas && v.capas && estructura(v) === estructura(x.onda)) x.capas.ajustar(v)
  }
}

/** Calla enseguida lo que esté sonando o por sonar. */
export function callarOndas() {
  for (const x of vivas) callar(x)
}
function callar(x) {
  const t = Tone.immediate()
  x.callada = true
  x.g.gain.cancelAndHoldAtTime(t)
  x.g.gain.linearRampToValueAtTime(0, t + 0.02)
  x.nodos.forEach((o) => o.stop(t + 0.03))
}

/**
 * Un tono que se queda sonando (LA reproducción del momento: otro sonido lo para y avisa con `alParar`).
 * `cambiar(v)` cambia la onda y `nota(n)` la altura, sin cortar. Devuelve { cambiar, nota, parar }.
 */
export function osciladorVivo(v, nota, { alParar } = {}) {
  let vivo = true
  let f
  let g
  let actual = nota
  const apagar = () => {
    const [viejo, nodos] = [g, f.nodos]
    const t = Tone.immediate()
    viejo.gain.cancelAndHoldAtTime(t)
    viejo.gain.linearRampToValueAtTime(0, t + 0.03)
    nodos.forEach((x) => x.stop(t + 0.04))
    nodos.at(-1).onended = () => viejo.dispose()
  }
  const sesion = programar([{ t: 0, nota: [], duracion: 86400 }], {
    alParar: () => {
      if (!vivo) return
      vivo = false
      apagar()
      alParar?.()
    },
  })
  let puesta = v
  let filtro = null
  const base = (o) => JSON.stringify({ ...o, filtro: null })
  const encender = (onda) => {
    puesta = onda
    const t = Tone.immediate()
    g = new Tone.Gain(0)
    filtro = onda.filtro ? crearFiltro(onda, frecuencia(actual), canal('melodia')) : null
    Tone.connect(g, filtro?.entrada ?? canal('melodia'))
    if (onda.capas) f = { ...conjunto(onda, frecuencia(actual), g, t), nivel: 1 }
    else {
      const uno = fuente(onda, frecuencia(actual))
      Tone.connect(uno.nodo, g)
      uno.nodo.start(t)
      f = { ...uno, nodos: [uno.nodo], nota: (hz) => uno.nodo.frequency?.setTargetAtTime(hz, Tone.immediate(), 0.008) }
    }
    const silencio = onda.barras && rmsDe(onda.barras) < 0.01
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(silencio ? 0 : VOLUMEN * f.nivel, t + 0.03)
  }
  encender(v)
  return {
    /** Cada cambio cruza 30 ms con lo anterior: cambiar la forma de golpe truena. Con las mismas capas o el mismo filtro, solo se mueven. */
    cambiar(otra) {
      if (!vivo) return
      if (otra.filtro && mismoFiltro(otra.filtro, puesta.filtro) && base(otra) === base(puesta)) {
        puesta = otra
        return filtro.ajustar(otra)
      }
      if (!otra.filtro && !puesta.filtro && otra.capas && puesta.capas && estructura(otra) === estructura(puesta)) {
        puesta = otra
        return f.ajustar(otra)
      }
      apagar()
      encender(otra)
    },
    nota(n) {
      actual = n
      if (!vivo) return
      f.nota(frecuencia(n))
      filtro?.nota(frecuencia(n))
    },
    parar: sesion.parar,
  }
}
