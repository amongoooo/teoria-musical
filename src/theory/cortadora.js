// LA CORTADORA (#/cortadora, P3.11; propuesta aprobada: https://claude.ai/artifact/Mnigg69wY4WnQHTxFwfwn4): las cuentas de un CORTE =
// { id, nombre, fuente, cortes, modo, orden, bpm, beat }. `fuente` = un disco de la app o el id de un audio tuyo (progress/audios.js);
// `cortes` en segundos (hasta 8, uno por pad); `orden` = qué pedazo entra en cada uno de los 16 pasos. Sin navegador: se prueba en node.
import { SR } from './cortes.js'
import { alGolpe, cortesParejos, disco, duraDisco, finDe, golpesDe, ordenOriginal } from './samples.js'

export const PADS = 8
export const MAX_CORTES = 6
/** Lo más largo y lo más corto que se puede cortar (s). */
export const LARGO = [0.3, 20]
export const BPM = [60, 180]
/** Los loops que trae la app. */
export const DE_LA_APP = [
  { id: 'bateria', nombre: 'Batería' },
  { id: 'acordes', nombre: 'Acordes' },
]
export const esDeLaApp = (fuente) => DE_LA_APP.some((x) => x.id === fuente)
/** Lo más juntos que pueden quedar dos cortes (s). */
const JUNTOS = 0.05
const PAREJOS = [2, 4, 8]

export const pasoDe = (bpm) => 15 / bpm
/** El tempo con el que una grabación de `dur` segundos mide 1, 2, 4 u 8 compases; 90 si es más corta que un compás. */
export function bpmDe(dur) {
  for (const n of [1, 2, 4, 8]) {
    const b = (240 * n) / dur
    if (b >= 70 && b < 140) return Math.round(b)
  }
  return 90
}

/** Los `n` cortes de los golpes más fuertes (el principio siempre cuenta como uno). */
export function cortesFuertes(d, n) {
  const golpes = golpesDe(d).filter((g) => g.t > JUNTOS && g.t < d.length / SR - JUNTOS)
  return [0, ...golpes.sort((a, b) => b.fuerza - a.fuerza).slice(0, n - 1).map((g) => g.t).sort((a, b) => a - b)]
}
/** Cuántos pedazos se pueden pedir: por golpes, los que haya; por tiempos, 2, 4 u 8. */
export function cuantosHay(fuente, modo) {
  if (modo === 'tiempos') return PAREJOS
  const n = cortesFuertes(disco(fuente), PADS).length
  return n < 2 ? [1] : Array.from({ length: n - 1 }, (_, i) => i + 2)
}

/** Cómo suena el original escrito en pasos: cada pedazo en su lugar si mide un compás; si no, uno tras otro. */
export function enSuLugar({ fuente, cortes, bpm }) {
  const dur = duraDisco(fuente)
  if (Math.abs(dur / (16 * pasoDe(bpm)) - 1) < 0.03) return ordenOriginal(cortes, dur)
  return Array.from({ length: 16 }, (_, p) => (p % 2 === 0 && p / 2 < cortes.length ? p / 2 : null))
}
const igual = (a, b) => a.every((x, i) => x === b[i])
/** Con otros cortes: si no habías movido nada, sigue el original; si no, se quedan los pedazos que todavía existen. */
function conCortes(c, cortes, cambia = (x) => x) {
  const nuevo = { ...c, cortes }
  if (igual(c.orden, enSuLugar(c))) return { ...nuevo, orden: enSuLugar(nuevo) }
  return { ...nuevo, orden: c.orden.map((x) => (x === null ? null : cambia(x))).map((x) => (x !== null && x < cortes.length ? x : null)) }
}

/** Un corte nuevo de una grabación. */
export function corteDe(fuente, nombre) {
  const base = { id: fuente, nombre, fuente, modo: 'golpes', cortes: cortesFuertes(disco(fuente), PADS), bpm: bpmDe(duraDisco(fuente)), beat: false }
  return { ...base, orden: enSuLugar(base) }
}
export function cortar(c, modo, cuantos) {
  return conCortes({ ...c, modo }, modo === 'tiempos' ? cortesParejos(duraDisco(c.fuente), cuantos) : cortesFuertes(disco(c.fuente), cuantos))
}
/** Pone un corte en `t` (pegado al golpe cercano); null si no cabe. Los pasos siguen con el pedazo que tenían. */
export function ponerCorte(c, x) {
  const dur = duraDisco(c.fuente)
  const t = alGolpe(disco(c.fuente), x, Math.max(0.03, dur / 80), -42)
  if (c.cortes.length >= PADS || t < JUNTOS || t > dur - JUNTOS || c.cortes.some((y) => Math.abs(y - t) < JUNTOS)) return null
  const i = c.cortes.filter((y) => y < t).length
  return conCortes(c, [...c.cortes.slice(0, i), t, ...c.cortes.slice(i)], (k) => (k >= i ? k + 1 : k))
}
/** Quita el corte `i`: su pedazo se junta con el de antes. */
export const quitarCorte = (c, i) => (i ? conCortes(c, c.cortes.filter((_, k) => k !== i), (k) => (k >= i ? k - 1 : k)) : c)
/** Mueve el corte `i` sin pasar de sus vecinos. */
export function moverCorte(c, i, x) {
  const dur = duraDisco(c.fuente)
  const t = Math.max(c.cortes[i - 1] + JUNTOS, Math.min(finDe(c.cortes, i, dur) - JUNTOS, alGolpe(disco(c.fuente), x, dur / 160, -42)))
  return { ...c, cortes: c.cortes.map((y, k) => (k === i ? t : y)) }
}

/** Lo que suena: el original tal cual, o tu orden (con su tempo y su beat). */
export const suenaCorte = ({ fuente, cortes, orden, bpm, beat }, original) =>
  original ? { id: 'disco', disco: fuente } : { id: 'orden', disco: fuente, cortes, orden, paso: pasoDe(bpm), beat }

/** Lo guardado, revisado: null si no sirve. No comprueba los cortes contra el audio (`ajustar`, cuando ya está). */
export function limpiarCorte(c) {
  if (!c || typeof c.id !== 'string' || typeof c.fuente !== 'string' || !Array.isArray(c.cortes) || !Array.isArray(c.orden)) return null
  const cortes = c.cortes.filter((x) => Number.isFinite(x) && x >= 0).sort((a, b) => a - b).slice(0, PADS)
  if (!cortes.length) return null
  return {
    id: c.id,
    nombre: String(c.nombre || 'Mi corte').slice(0, 20),
    fuente: c.fuente,
    modo: c.modo === 'tiempos' ? 'tiempos' : 'golpes',
    cortes: [0, ...cortes.slice(1)],
    orden: Array.from({ length: 16 }, (_, i) => (Number.isInteger(c.orden[i]) && c.orden[i] >= 0 && c.orden[i] < cortes.length ? c.orden[i] : null)),
    bpm: Math.max(BPM[0], Math.min(BPM[1], Math.round(Number(c.bpm)) || 90)),
    beat: Boolean(c.beat),
  }
}

/** Deja el pico en 0,9; null si está en silencio. */
export function nivelar(d) {
  let p = 0
  for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i]))
  if (p < 0.004) return null
  for (let i = 0; i < d.length; i++) d[i] *= 0.9 / p
  return d
}
/** Lo que se oye de una grabación: sin el silencio de antes y de después. [de, a] en segundos. */
export function tramoUtil(d) {
  const oye = (x) => Math.abs(x) > 0.07
  const [i, j] = [d.findIndex(oye), d.findLastIndex(oye)]
  const dur = d.length / SR
  const de = Math.max(0, i / SR - 0.01)
  return [de, Math.min(dur, de + LARGO[1], Math.max(j / SR + 0.15, de + LARGO[0]))]
}
