// LO QUE LA ENVOLVENTE MUEVE (P3.5; propuesta aprobada: https://claude.ai/artifact/HJX7nup1YbHfMRvMG9FHdm): la misma forma de
// la P3.4 (theory/envolvente.js), ahora sobre el corte del filtro o sobre la altura. Sin navegador: lo toca audio/ondas.js y lo
// dibujan DibujoEnvolvente.jsx (`camino`) y DibujoCaida.jsx con estas mismas cuentas.
//
//  - el filtro: `onda.filtro.mueve` = { a, d, s, r, cant }; `cant` en octavas (−5…5; negativa = se cierra). El corte sale de su
//    lugar, llega a corte × 2^cant y vuelve.
//  - la altura: `onda.caida` = { semis, t }: la nota empieza `semis` semitonos arriba y cae a su lugar en `t` segundos.
import { CAIDA, conEnv, nivelEnv, nivelNota } from './envolvente.js'
import { corteEn, nivelSalida, qDe } from './filtro.js'
import { frecuencia } from './notas.js'

/** Octavas a cada lado. */
export const RANGO_CANT = 5
/** Los Hz que se ven en el dibujo. */
export const VISTA_HZ = [60, 18000]

const entre = (x, [a, b]) => Math.max(a, Math.min(b, x))
/** El corte (Hz) con la envolvente en `nivel` (0–1). */
export const llegaA = (corte, cant, nivel = 1) => entre(corte * 2 ** (cant * nivel), VISTA_HZ)
/** 0 · +3.5 oct · −2 oct */
export const textoCant = (c) => (Math.abs(c) < 0.05 ? '0' : `${c > 0 ? '+' : '−'}${Math.abs(c).toFixed(1).replace('.0', '')} oct`)
/** La cantidad con su imán en cero, de décima en décima. */
export const redondaCant = (c) => (Math.abs(c) < 0.15 ? 0 : Math.round(entre(c, [-RANGO_CANT, RANGO_CANT]) * 10) / 10)

// --- Cuentas del sonido ---
/** Los niveles de la envolvente en los que se calcula el volumen de salida del filtro. */
const PASOS = 8
const guardadas = new Map()
/**
 * El volumen a la salida de un filtro que se mueve, con la envolvente en 0, 1/8 … 1. Sin `igual` es uno solo: el que aguanta la
 * resonancia en todo el camino.
 */
export function salidasMueve(onda, hz) {
  const { mueve, ...filtro } = onda.filtro
  // Sin pico no hay nada que cuidar.
  if (!filtro.igual && qDe(filtro.reso) <= 1.4) return Array(PASOS + 1).fill(1)
  const clave = JSON.stringify([onda.forma, onda.ancho, onda.capas, onda.tope, filtro, mueve.cant, Math.round(hz * 10)])
  let lista = guardadas.get(clave)
  if (!lista) {
    const en = (i) => nivelSalida({ ...onda, filtro: { ...filtro, sigue: 0, corte: llegaA(corteEn(filtro, hz), mueve.cant, i / PASOS) } }, hz)
    if (filtro.igual) lista = Array.from({ length: PASOS + 1 }, (_, i) => en(i))
    else lista = Array(PASOS + 1).fill(Math.min(en(0), en(PASOS / 2), en(PASOS)))
    if (guardadas.size > 60) guardadas.delete(guardadas.keys().next().value)
    guardadas.set(clave, lista)
  }
  return lista
}
/** El volumen de salida en el tiempo: [[segundos, volumen]…] de una nota que dura `dura`. */
export function curvaSalida(onda, hz, dura) {
  const { mueve } = onda.filtro
  const lista = salidasMueve(onda, hz)
  const en = (x) => {
    const l = nivelNota(mueve, x, dura) * PASOS
    const i = Math.min(PASOS - 1, Math.floor(l))
    return lista[i] + (lista[i + 1] - lista[i]) * (l - i)
  }
  const tiempos = [0]
  for (let i = 1; i <= 8; i++) tiempos.push((mueve.a * i) / 8)
  for (let i = 1; i <= 16; i++) tiempos.push(mueve.a + mueve.d * (i / 16) ** 2)
  const abajo = tiempos.filter((x) => x < dura)
  return [...abajo, dura, ...Array.from({ length: 10 }, (_, i) => dura + mueve.r * ((i + 1) / 10) ** 2)].map((x) => [x, en(Math.max(x, 1e-6))])
}

// --- Sonidos ---
/** Un volumen parejo: lo único que se oye moverse es el filtro. */
export const FIRME = { a: 0.005, d: 0.2, s: 0.9, r: 0.12 }
const cinco = ({ a, d, s, r, cant = 0 }) => ({ a, d, s, r, cant })
/** Una sierra con su filtro (`corte`, `reso`…) movido por `mueve`, y la envolvente de su volumen (`vol`). */
export const conCamino = (mueve, { vol = FIRME, corte = 260, reso = 0.4, pend = 24, sigue = 0, igual, ...otra } = {}) => conEnv({ a: vol.a, d: vol.d, s: vol.s, r: vol.r }, { filtro: { corte, reso, pend, sigue, ...(igual ? { igual } : {}), mueve: cinco(mueve) }, ...otra })
/** La misma sierra, con la altura que cae. */
export const conCaida = (caida, vol = FIRME) => ({ ...conEnv(vol), caida })

/** El golpe del bombo: grave, corto y en su canal. */
export const NOTA_BOMBO = 'G#1'
export const HZ_BOMBO = frecuencia(NOTA_BOMBO)
export const bombo = (caida) => ({ forma: 'seno', canal: 'bombo', env: { a: 0.002, d: 0.55, s: 0, r: 0.12 }, caida })
const golpes = (lista, onda, velocity = 1) => lista.map((inicio) => ({ nota: NOTA_BOMBO, inicio, duracion: 3, velocity, inst: 'onda', onda }))
const bateria = (nota, lista, velocity) => lista.map((inicio) => ({ nota, inicio, duracion: 1, velocity }))
/** El bombo solo, o de bombo de un beat. */
export const loopBombo = (onda, { beat = false, vueltas = 1, etiqueta } = {}) => ({
  groove: [...golpes(beat ? [0, 6, 10] : [0, 4, 8, 12], onda), ...(beat ? [...bateria('snare', [4, 12], 0.5), ...bateria('hat', [0, 2, 4, 6, 8, 10, 12, 14], 0.35)] : [])],
  tiempos: 4,
  porTiempo: 4,
  bpm: 90,
  compases: vueltas,
  onda,
  ...(etiqueta ? { etiqueta } : {}),
})

// --- La altura, dibujada ---
export const RANGO_CAIDA = { semis: [0, 48], t: [0.01, 0.5] }
/** Cuántos semitonos arriba va la nota `x` segundos después de empezar. */
export const alturaEn = ({ semis, t }, x) => (x < 0 ? semis : semis * Math.exp((-CAIDA * x) / t))

// --- Lo que se comprueba ---
/** Cuando ya pasó la mitad del cierre del filtro, la nota todavía se tiene que oír. */
const seOye = (vol, mueve) => nivelEnv(vol, mueve.a + mueve.d * 0.5)
export const FALLAS_MUEVE = {
  // El corte ya está tan arriba que no hay a dónde subir.
  abierto: ({ corte }) => (corte > 1000 ? 'abierto' : null),
  antes: (vol, { mueve }) => (seOye(vol, mueve) < 0.35 ? 'antes' : null),
  // El beat entra 1,33 s después del pad (FRASES.amanecer).
  amanece: ({ a }) => (a < 1 ? 'pronto' : a > 1.7 ? 'tarde' : null),
  bombo: ({ semis, t }) => (semis < 14 ? 'tono' : t > 0.15 ? 'laser' : t < 0.025 ? 'clic' : null),
}
