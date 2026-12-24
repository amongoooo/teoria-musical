// EL OSCILADOR (P3.1 «Ondas y timbre»): la primera pieza del sinte de Producción 3. Toca cualquier onda de theory/ondas.js
// —las cuatro de siempre, el pulso con su ancho, unas barras armadas a mano o ruido—, siempre con la misma energía.
//  - `notaOndaEn`: una nota (o un acorde) programada; la usan los sonidos con `onda` y los eventos con `inst: 'onda'`.
//  - `osciladorVivo`: un tono que se queda sonando mientras se cambia la nota, la forma o las barras.
import * as Tone from 'tone'
import { enCosenos, esRuido, parcialesDe, rmsDe } from '../theory/ondas.js'
import { frecuencia } from '../theory/notas.js'
import { canal } from './canales.js'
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
  const clave = JSON.stringify(v.barras ?? [v.forma, v.ancho])
  let w = g.ondas.get(clave)
  if (!w) {
    const a = parcialesDe(v)
    const r = rmsDe(a)
    const lista = Float32Array.from([0, ...a.map((x) => (r < 0.01 ? 0 : x / r))])
    const cero = new Float32Array(lista.length)
    w = g.ctx.createPeriodicWave(...(enCosenos(v) ? [lista, cero] : [cero, lista]), { disableNormalization: true })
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

/** Una fuente de esa onda (sin arrancar): { nodo, poner(v), nota(hz, t) }. */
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

/** Toca una nota (o varias a la vez) con una onda en el instante `t`. */
export function notaOndaEn(nota, t, duracion, velocidad = 0.8, v = { forma: 'seno' }) {
  // El ruido no tiene nota: en un acorde suena una sola vez.
  const notas = esRuido(v) ? [null] : [].concat(nota)
  const tope = (VOLUMEN * velocidad) / 0.8 / Math.sqrt(notas.length)
  for (const n of notas) {
    const f = fuente(v, n ? frecuencia(n) : 0)
    const g = new Tone.Gain(0).connect(canal('melodia'))
    Tone.connect(f.nodo, g)
    const fin = t + Math.max(0.06, duracion)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(tope * f.nivel, t + 0.012)
    g.gain.setValueAtTime(tope * f.nivel, fin - 0.03)
    g.gain.linearRampToValueAtTime(0, fin + 0.02)
    f.nodo.start(t)
    f.nodo.stop(fin + 0.04)
    const voz = { g, nodo: f.nodo }
    vivas.add(voz)
    f.nodo.onended = () => {
      vivas.delete(voz)
      g.dispose()
    }
  }
}

/** Calla enseguida lo que esté sonando o por sonar. */
export function callarOndas() {
  const t = Tone.immediate()
  for (const { g, nodo } of vivas) {
    g.gain.cancelAndHoldAtTime(t)
    g.gain.linearRampToValueAtTime(0, t + 0.02)
    nodo.stop(t + 0.03)
  }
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
    const [viejo, nodo] = [g, f.nodo]
    const t = Tone.immediate()
    viejo.gain.cancelAndHoldAtTime(t)
    viejo.gain.linearRampToValueAtTime(0, t + 0.03)
    nodo.stop(t + 0.04)
    nodo.onended = () => viejo.dispose()
  }
  const sesion = programar([{ t: 0, nota: [], duracion: 86400 }], {
    alParar: () => {
      if (!vivo) return
      vivo = false
      apagar()
      alParar?.()
    },
  })
  const encender = (onda) => {
    f = fuente(onda, frecuencia(actual))
    g = new Tone.Gain(0).connect(canal('melodia'))
    Tone.connect(f.nodo, g)
    const t = Tone.immediate()
    const silencio = onda.barras && rmsDe(onda.barras) < 0.01
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(silencio ? 0 : VOLUMEN * f.nivel, t + 0.03)
    f.nodo.start(t)
  }
  encender(v)
  return {
    /** Cada cambio cruza 30 ms con lo anterior: cambiar la forma de golpe truena. */
    cambiar(otra) {
      if (!vivo) return
      apagar()
      encender(otra)
    },
    nota(n) {
      actual = n
      if (vivo) f.nodo.frequency?.setTargetAtTime(frecuencia(n), Tone.immediate(), 0.008)
    },
    parar: sesion.parar,
  }
}
