// EL OSCILADOR (P3.1 «Ondas y timbre»): la primera pieza del sinte de Producción 3. Toca cualquier onda de theory/ondas.js
// —las cuatro de siempre, el pulso con su ancho, unas barras armadas a mano o ruido—, siempre con la misma energía.
//  - `notaOndaEn`: una nota (o un acorde) programada; la usan los sonidos con `onda` y los eventos con `inst: 'onda'`.
//  - Una onda con `capas` (P3.2, theory/capas.js) son varios osciladores juntos: octavas, cents, unísono y lados.
//  - Con `filtro` (P3.3, theory/filtro.js), la onda pasa por su filtro (audio/filtro.js). Con `canal`, suena en ese canal.
//  - Con `env` (P3.4, theory/envolvente.js), cada nota entra, se queda y se va: `duracion` = el dedo en la tecla; el release suena
//    después. `notaSostenida` = una tecla que suena hasta que se suelta.
//  - Lo que la envolvente mueve (P3.5, theory/mueve.js): `filtro.mueve` abre o cierra el filtro en cada nota y `caida` la hace caer
//    desde más agudo.
//  - El LFO (P3.6, theory/lfo.js y audio/lfo.js): `lfo` mueve el filtro, la altura o el volumen de cada nota una y otra vez.
//  - Una onda con `tabla` (P3.7, theory/tabla.js y audio/tabla.js) son muchas ondas y una posición que se mueve.
//    En el Sintetizador, la tabla es una de sus `capas`.
//  - Una onda con `fm` (P3.8, theory/fm.js y audio/fm.js) son parejas: una suena y la otra la mueve.
//    `afina` = semitonos de más y `nivel` = volumen (0–1) de esa onda: lo que hace la fuerza en la matriz.
//  - El 808 (P3.9, theory/ocho.js y audio/sucio.js): `sucio` aplasta cada nota después de su volumen (`sucioAntes`, antes), `fase` = en qué
//    punto de la vuelta arranca y `desliza` = las notas ligadas a las que llega sin volver a golpear (audio/altura.js). En una tecla,
//    `glide` = segundos: `notaSostenida(…).deslizar(nota)` la lleva a otra. `fase` y `sucioAntes`, solo en una onda simple.
//  - `osciladorVivo`: un tono que se queda sonando mientras se cambia la nota, la forma o las barras.
import * as Tone from 'tone'
import { enCosenos, esRuido, parcialesDe, rmsDe } from '../theory/ondas.js'
import { todasLasVoces } from '../theory/capas.js'
import { nivelEnv } from '../theory/envolvente.js'
import { frecuencia } from '../theory/notas.js'
import { crearAltura } from './altura.js'
import { canal } from './canales.js'
import { alLado, deLado } from './lados.js'
import { entrar, irse, recorrer } from './envolvente.js'
import { crearCapasFm, crearFm } from './fm.js'
import { crearFiltro, mismoFiltro } from './filtro.js'
import { programar } from './engine.js'
import { crearDedo } from './dedo.js'
import { crearLfo } from './lfo.js'
import { crearSucio } from './sucio.js'
import { crearTabla } from './tabla.js'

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
  const clave = JSON.stringify(v.barras ?? [v.forma, v.ancho, Boolean(v.coseno), v.fase ?? 0])
  let w = g.ondas.get(clave)
  if (!w) {
    const a = parcialesDe(v)
    const r = rmsDe(a)
    const lista = Float32Array.from([0, ...a.map((x) => (r < 0.01 ? 0 : x / r))])
    const cero = new Float32Array(lista.length)
    // Arrancar en otro punto de la vuelta es girar cada armónico.
    const girada = (f) => lista.map((x, k) => x * f(2 * Math.PI * k * v.fase))
    const partes = v.fase ? [girada(Math.sin), girada(Math.cos)] : enCosenos(v) || v.coseno ? [lista, cero] : [cero, lista]
    w = g.ctx.createPeriodicWave(...partes, { disableNormalization: true })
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
const estructura = (v) => v.capas.map((c) => [c.tabla ? `tabla ${c.tabla.hojas}` : c.fm ? `fm ${c.octava}` : c.forma, c.ancho, c.voces ?? 1, !c.cents, !c.lado].join()).join('|') + Boolean(v.crudo)

/**
 * Varios osciladores hacia `destino`: { nodos, detunes, tablas, fm, ajustar(v), nota(hz) }. Cada voz arranca en su punto de la vuelta.
 * `tablas` = las capas que son una wavetable (audio/tabla.js); `fm`, las que son una pareja (audio/fm.js).
 * `altura` (audio/altura.js) = lo que mueve la nota: una pareja también ajusta con ella su retraso.
 */
function conjunto(v, hz, destino, t, altura) {
  const ctx = Tone.getContext()
  let actual = hz
  const lista = todasLasVoces(v)
  const tablas = v.capas.map((c, i) => (c.tabla ? crearTabla(c, hz, destino, t, lista.filter((x) => x.capa === i)) : null))
  const fm = crearCapasFm(v.capas, (i) => lista.filter((x) => x.capa === i), hz, destino, t, altura)
  const deTabla = tablas.map((x) => x?.voces.values())
  const voces = lista.map((x) => {
    if (x.tabla) return deTabla[x.capa].next().value
    if (x.fm) return null // la suya ya suena
    const nodo = ctx.createOscillator()
    nodo.setPeriodicWave(periodica({ forma: x.forma, ancho: x.ancho }))
    const g = ctx.createGain()
    Tone.connect(nodo, g)
    const pan = alLado(g, x.lado, destino)
    const f = hz * 2 ** (x.semis / 12)
    nodo.frequency.value = f
    nodo.detune.value = x.cents
    g.gain.value = x.nivel * deLado(pan)
    nodo.start(t + x.fase / f)
    return { osc: [nodo], gs: [g], panes: pan ? [pan] : [], semis: x.semis }
  })
  const simples = voces.filter(Boolean)
  const mover = () => simples.forEach((x) => x.osc.forEach((o) => o.frequency.setTargetAtTime(actual * 2 ** (x.semis / 12), Tone.immediate(), 0.008)))
  return {
    nodos: [...tablas.flatMap((x) => x?.nodos.filter((n) => !n.detune) ?? []), ...(fm?.nodos ?? []), ...simples.flatMap((x) => x.osc)],
    detunes: [...(fm?.detunes ?? []), ...simples.flatMap((x) => x.osc.map((o) => o.detune))],
    fm,
    tablas: tablas.filter(Boolean),
    ajustar(otra) {
      const nuevas = todasLasVoces(otra)
      nuevas.forEach((x, i) => {
        const y = voces[i]
        if (!y) return
        y.semis = x.semis
        y.osc.forEach((o) => o.detune.setTargetAtTime(x.cents, Tone.immediate(), 0.008))
        y.gs.forEach((g) => g.gain.setTargetAtTime(x.nivel * deLado(y.panes.length), Tone.immediate(), 0.015))
        y.panes.forEach((p) => p.pan.setTargetAtTime(x.lado, Tone.immediate(), 0.015))
      })
      tablas.forEach((x, i) => x?.ajustar(otra.capas[i]))
      fm?.ajustar(otra.capas, (i) => nuevas.filter((x) => x.capa === i))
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
  if (v.env) hacerLugar(t)
  const g = new Tone.Gain(0)
  const destino = canal(v.canal ?? 'melodia')
  const hz = n ? frecuencia(n) * 2 ** ((v.afina ?? 0) / 12) : 0
  const filtro = v.filtro && n ? crearFiltro(v, hz, destino) : null
  const altura = n && !esRuido(v) ? crearAltura(v, n, t) : null
  const x = { g, t, tope: tope * (v.nivel ?? 1), filtro, altura, tablas: [], onda: { ...v } }
  const sale = filtro?.entrada ?? destino
  if (v.sucio !== undefined && !v.sucioAntes) x.sucio = crearSucio(v.sucio, x.tope * Math.SQRT2, sale, v.env?.s ?? 1)
  Tone.connect(g, x.sucio?.entrada ?? sale)
  // El LFO en el volumen (P3.6) va antes de la envolvente, en su propia ganancia.
  const late = v.lfo ? Tone.getContext().createGain() : null
  if (late) Tone.connect(late, g)
  let detunes = null
  if (v.fm) {
    const fm = crearFm(v, hz, late ?? g, t, altura?.salida)
    ;({ nodos: x.nodos, detunes } = fm)
    x.fm = fm
  } else if (v.tabla) {
    const tabla = crearTabla(v, hz, late ?? g, t)
    ;({ nodos: x.nodos, detunes } = tabla)
    x.tablas = [tabla]
  } else if (v.capas) {
    x.capas = conjunto(v, hz, late ?? g, t, altura?.salida)
    ;({ nodos: x.nodos, detunes, tablas: x.tablas, fm: x.fm } = x.capas)
  }
  else {
    const f = fuente(v, hz)
    Tone.connect(f.nodo, v.sucio && v.sucioAntes ? crearSucio(v.sucio, Math.SQRT2, late ?? g, 1).entrada : (late ?? g))
    f.nodo.start(t)
    x.nodos = [f.nodo]
    x.tope *= f.nivel
  }
  detunes ??= esRuido(v) ? [] : x.nodos.map((o) => o.detune)
  if (altura) {
    detunes.forEach((d) => Tone.connect(altura.salida, d))
    if (filtro && altura.glide) {
      x.sigue = Tone.getContext().createGain()
      x.sigue.gain.value = v.filtro.sigue ?? 0
      Tone.connect(altura.glide, x.sigue)
      filtro.detunes.forEach((d) => Tone.connect(x.sigue, d))
    }
    x.nodos = [...altura.nodos, ...x.nodos]
  }
  if (late) x.lfo = crearLfo(v.lfo, t, { filtro: filtro?.detunes, altura: detunes, volumen: [late.gain], tabla: x.tablas.map((y) => y.posicion) })
  if (v.dedo) {
    x.dedo = crearDedo(v.dedo, t, { altura: detunes, filtro: filtro?.detunes })
    x.nodos = [...x.dedo.nodos, ...x.nodos]
  }
  vivas.add(x)
  x.nodos.at(-1).onended = () => {
    vivas.delete(x)
    g.dispose()
  }
  return x
}

/** Toca una nota (o varias a la vez) con una onda en el instante `t`. `liga` = las notas a las que se desliza, con el `glide` de la onda. */
export function notaOndaEn(nota, t, duracion, velocidad = 0.8, onda = { forma: 'seno' }, liga = null) {
  const v = liga ? { ...onda, desliza: { seg: onda.glide ?? 0, notas: liga } } : onda
  if (v.muda) return // ligada a la anterior, que ya la trae
  // El ruido no tiene nota: en un acorde suena una sola vez.
  const notas = esRuido(v) ? [null] : [].concat(nota)
  const nivel = (VOLUMEN * velocidad) / 0.8 / Math.sqrt(notas.length)
  for (const n of notas) {
    const { g, nodos, tope, filtro, lfo, tablas, fm, dedo } = voz(v, n, t, nivel)
    const dura = Math.max(0.06, v.desliza?.dura ?? duracion)
    let fin = t + dura
    dedo?.recorrer(t, dura)
    if (v.env) {
      fin = recorrer(g.gain, v.env, t, dura, tope)
      filtro?.recorrer(t, dura)
      fm?.recorrer(t, dura)
      tablas.forEach((x) => x.recorrer(t, dura))
    } else {
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(tope, t + 0.012)
      g.gain.setValueAtTime(tope, fin - 0.03)
      g.gain.linearRampToValueAtTime(0, fin + 0.02)
      fin += 0.04
    }
    nodos.forEach((x) => x.stop(fin))
    lfo?.parar(fin)
  }
}

/**
 * Una tecla que suena hasta soltarla (P3.4): { soltar(), deslizar(nota, seg), expresar(cuanto) }. Con `dedo` en la onda (P3.10,
 * audio/dedo.js), `expresar` (0–1) la hace temblar y brillar sin cortarla. La onda debe llevar `env`; con `glide`, `deslizar` la
 * lleva a otra nota sin volver a golpear (P3.9) y dice si pudo (una que ya casi no se oye, no).
 */
export function notaSostenida(nota, v, velocidad = 0.8) {
  const t = Tone.immediate()
  const x = voz(v, nota, t, (VOLUMEN * velocidad) / 0.8)
  const { env } = v
  entrar(x.g.gain, env, t, x.tope)
  x.filtro?.entrar(t)
  x.fm?.entrar(t)
  x.tablas.forEach((y) => y.entrar(t))
  return {
    deslizar(otra, seg) {
      if (!x.altura?.hacia || !vivas.has(x) || x.callada || x.suelta || nivelEnv(env, Tone.immediate() - t + env.a) < 0.03) return false
      x.altura.hacia(otra, seg)
      return true
    },
    expresar: (cuanto) => vivas.has(x) && !x.callada && x.dedo?.mover(cuanto),
    soltar() {
      if (!vivas.has(x) || x.callada) return
      x.suelta = true
      const ya = Math.max(Tone.immediate(), t + 0.005)
      x.g.gain.cancelScheduledValues(ya)
      const fin = irse(x.g.gain, env, ya, ya - t, x.tope)
      x.filtro?.irse(ya, ya - t)
      x.fm?.irse(ya, ya - t)
      x.tablas.forEach((y) => y.irse(ya, ya - t))
      x.nodos.forEach((o) => o.stop(fin))
      x.lfo?.parar(fin)
    },
  }
}

/** Si ya suenan demasiados osciladores, se apagan los más viejos (nunca los del mismo acorde, que empiezan en `t`). */
function hacerLugar(t) {
  let total = [...vivas].reduce((s, x) => s + (x.callada ? 0 : x.nodos.length), 0)
  for (const x of vivas) {
    if (total < MUCHOS) return
    if (x.callada || !x.onda.env || x.t === t) continue
    total -= x.nodos.length
    callar(x)
  }
}

/**
 * Lo que suena con envolvente se mueve con las perillas (Sintetizador): filtro, volúmenes y desafinación, sin cortar. `soloCanal` (P3.10)
 * = nada más lo de ese canal, cuando suenan dos sonidos a la vez.
 */
export function ajustarOndas(v, soloCanal) {
  for (const x of vivas) {
    if (x.callada || !x.onda.env || (soloCanal && (x.onda.canal ?? 'melodia') !== soloCanal)) continue
    if (x.filtro && mismoFiltro(v.filtro, x.onda.filtro)) x.filtro.ajustar({ ...v, env: x.onda.env })
    x.lfo?.ajustar(v.lfo)
    if (v.sucio !== undefined) x.sucio?.ajustar(v.sucio)
    x.sigue?.gain.setTargetAtTime(v.filtro?.sigue ?? 0, Tone.immediate(), 0.015)
    if (v.fm && x.onda.fm) x.fm.ajustar(v)
    if (v.tabla && x.onda.tabla) x.tablas[0].ajustar(v)
    if (x.capas && v.capas && estructura(v) === estructura(x.onda)) x.capas.ajustar(v)
  }
}

/** Calla enseguida lo que esté sonando o por sonar. Devuelve si había algo que todavía no empezaba. */
export function callarOndas() {
  const t = Tone.immediate()
  const venia = [...vivas].some((x) => !x.callada && x.t > t)
  for (const x of vivas) callar(x)
  return venia
}
function callar(x) {
  const t = Tone.immediate()
  x.callada = true
  x.g.gain.cancelAndHoldAtTime(t)
  x.g.gain.linearRampToValueAtTime(0, t + 0.02)
  x.nodos.forEach((o) => o.stop(t + 0.03))
  x.lfo?.parar(t + 0.03)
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
