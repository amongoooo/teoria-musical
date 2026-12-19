// LA VOZ SINTÉTICA (P2.6; decisión del usuario: «sí, como recomiendas» = sintética hasta tener una grabación de verdad).
// Una «voz» hecha con filtros: una onda de sierra con vibrato (las cuerdas vocales) por tres FORMANTES (los filtros de la
// boca que hacen cada vocal) y RUIDO filtrado para las consonantes. Las vocales suenan a robot; las ESES son de verdad
// (una «s» es ruido entre 5 y 9 kHz), y por eso sirve para el de-esser. Sale por su canal, «voz» (audio/canales.js).
// Monofónica: un evento del groove con `inst: 'voz'`, `silaba: 'sa'` y su nota canta esa sílaba.
//
//   sierra ─ vibrato ─ sonora ─┬─ F1 ─┐
//                              ├─ F2 ─┼─ suma ─ canal «voz»
//                              └─ F3 ─┤
//   ruido ─ pasa-altos 4,2 kHz ─ realce 7 kHz ─ eses ──────┤
//   ruido ─ pasa-banda 2,5 kHz ─ explosiva (k) ──────────────┘
import * as Tone from 'tone'
import { canal } from './canales.js'

/** Formantes F1, F2, F3 (Hz) de cada sonido de voz (vocales y consonantes sonoras; valores típicos). */
const FORMANTES = {
  a: [730, 1090, 2440],
  e: [530, 1840, 2480],
  i: [270, 2290, 3010],
  o: [570, 840, 2410],
  u: [300, 870, 2240],
  l: [360, 1300, 2600],
  g: [300, 1000, 2300],
  n: [280, 1150, 2400],
  m: [280, 1000, 2300],
  r: [450, 1300, 2500],
}
const SIN_TILDE = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }
const ESE = 0.1 // lo que dura una «s» (s)

/**
 * Una sílaba → { inicio: 's' | 'k' | 'l' | 'g' | 'n' | 'm' | 'r' | '', vocal, final: 's' | 'n' | '' }.
 * «que» = k + e; «gues» = g + e + s; «sí» = s + i.
 */
export function partirSilaba(silaba) {
  let s = silaba
    .toLowerCase()
    .split('')
    .map((c) => SIN_TILDE[c] ?? c)
    .join('')
  s = s.replace(/^qu/, 'k').replace(/^c(?=[aou])/, 'k').replace(/^c(?=[ei])/, 's').replace(/^z/, 's').replace(/^gu(?=[ei])/, 'g')
  const m = s.match(/^([^aeiou]*)([aeiou]+)([^aeiou]*)$/)
  if (!m) return { inicio: '', vocal: 'a', final: '' }
  const inicio = m[1].slice(-1)
  const final = m[3].includes('s') || m[3].includes('z') ? 's' : m[3].includes('n') ? 'n' : ''
  return { inicio: FORMANTES[inicio] || inicio === 's' || inicio === 'k' ? inicio : '', vocal: m[2].slice(-1), final }
}

let voz = null

function crearVoz() {
  const suma = new Tone.Gain(0.25).connect(canal('voz'))
  // Lo sonoro: sierra → tres formantes en paralelo.
  const sonora = new Tone.Gain(0)
  const osc = new Tone.Oscillator(196, 'sawtooth').connect(sonora)
  // El vibrato va en el detune (en cents): conectar una señal a `frequency` la pisaría.
  const vibrato = new Tone.LFO(5.5, -25, 25).connect(osc.detune)
  const formantes = [
    [8, 1],
    [10, 0.6],
    [12, 0.3],
  ].map(([q, g], i) => {
    const f = new Tone.Filter({ type: 'bandpass', frequency: FORMANTES.a[i], Q: q })
    const gan = new Tone.Gain(g * 3.2)
    sonora.connect(f)
    f.connect(gan)
    gan.connect(suma)
    return f
  })
  // Las eses: ruido blanco agudo, con un realce en 7 kHz (donde raspan).
  const ruido = new Tone.Noise('white')
  const altos = new Tone.Filter({ type: 'highpass', frequency: 4200, Q: 0.7 })
  const realce = new Tone.Filter({ type: 'peaking', frequency: 7000, Q: 1, gain: 8 })
  const eses = new Tone.Gain(0)
  ruido.chain(altos, realce, eses, suma)
  // La explosiva (k): un golpe de ruido en 2,5 kHz.
  const banda = new Tone.Filter({ type: 'bandpass', frequency: 2500, Q: 1.2 })
  const explosiva = new Tone.Gain(0)
  ruido.chain(banda, explosiva, suma)
  osc.start()
  vibrato.start()
  ruido.start()
  return { osc, sonora, formantes, eses, explosiva }
}

/** La envolvente de un ruido: sube en 15 ms, se queda y baja en 25 ms. */
function soplo(param, desde, hasta, nivel) {
  param.setValueAtTime(0, desde)
  param.linearRampToValueAtTime(nivel, desde + 0.015)
  param.setValueAtTime(nivel, Math.max(desde + 0.016, hasta - 0.025))
  param.linearRampToValueAtTime(0, hasta)
}

/**
 * Canta una sílaba en el instante `t` (tiempo del contexto de audio) durante `duracion` segundos, en la nota `nota`.
 * Las sílabas se mandan en orden de tiempo.
 */
export function silabaVoz(silaba, nota, t, duracion = 0.3, velocity = 0.8) {
  if (!voz) voz = crearVoz()
  const { osc, sonora, formantes, eses, explosiva } = voz
  const { inicio, vocal, final } = partirSilaba(silaba)
  const v = Math.max(0.1, Math.min(1, velocity))
  const fin = t + Math.max(0.12, duracion)
  const hz = Tone.Frequency(nota ?? 'G3').toFrequency()
  const g = sonora.gain
  const ponerFormantes = (sonido, cuando) => formantes.forEach((f, i) => f.frequency.setTargetAtTime(FORMANTES[sonido][i], cuando, 0.012))
  try {
    g.cancelAndHoldAtTime(t)
    osc.frequency.setTargetAtTime(hz, t, 0.02)
    let vocalDesde = t
    if (inicio === 's') {
      g.setTargetAtTime(0, t, 0.006)
      soplo(eses.gain, t, t + ESE, v)
      vocalDesde = t + ESE - 0.01
    } else if (inicio === 'k') {
      g.setTargetAtTime(0, t, 0.004)
      soplo(explosiva.gain, t, t + 0.035, 0.7 * v)
      vocalDesde = t + 0.045
    } else if (inicio) {
      ponerFormantes(inicio, t)
      g.setTargetAtTime(0.45 * v, t, 0.01)
      vocalDesde = t + 0.05
    }
    ponerFormantes(vocal, vocalDesde)
    g.setTargetAtTime(v, vocalDesde, 0.012)
    if (final === 's') {
      const desde = fin - ESE
      g.setTargetAtTime(0, desde, 0.008)
      soplo(eses.gain, desde, fin, v)
    } else {
      if (final === 'n') ponerFormantes('n', fin - 0.06)
      g.setTargetAtTime(0, fin - 0.02, 0.012)
    }
  } catch {
    // sílaba en el mismo instante que otra
  }
}

/** Calla la voz enseguida (al parar una reproducción). */
export function callarVoz() {
  if (!voz) return
  const t = Tone.immediate()
  for (const p of [voz.sonora.gain, voz.eses.gain, voz.explosiva.gain]) {
    try {
      p.cancelAndHoldAtTime(t)
      p.linearRampToValueAtTime(0, t + 0.03)
    } catch {
      // nada sonando
    }
  }
}
