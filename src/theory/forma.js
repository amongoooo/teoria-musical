// LA FORMA DE UNA CANCIÓN (P5.1): un mapa es una lista de [parte, bloques], cada bloque de cuatro compases. Las cuentas de «El mapa» (S60) y
// «Tu mapa» (S61). El sonido de cada parte, en theory/partes.js. Sin dependencias del navegador.
import { BPM, COMPAS, PARTE, compasDe } from './partes.js'

/** De arriba a abajo en el mapa: el coro va arriba. */
export const PARTES = ['C', 'R', 'P', 'V', 'I', 'F']
export const NOMBRE = { C: 'Coro', R: 'Precoro', P: 'Puente', V: 'Verso', I: 'Intro', F: 'Final', N: 'Coro' }
/** Lo que se puede agregar en «Tu mapa». */
export const AGREGAR = ['C', 'P', 'V', 'I', 'F']

/** Lo que dura un bloque (s) y los que caben. */
export const BLOQUE = PARTE * COMPAS
export const MAX = 20
/** Cuántos trae una parte nueva. */
const NUEVA = 2

/** 0:53 */
export const reloj = (s) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`

export const total = (mapa) => mapa.reduce((s, [, n]) => s + n, 0)
/** Bloques antes de la parte i. */
export const antesDe = (mapa, i) => total(mapa.slice(0, i))
/** Los segundos que tarda en llegar el coro (null = no hay). */
export function llegaCoro(mapa, bpm = BPM) {
  const i = mapa.findIndex(([p]) => p === 'C')
  return i < 0 ? null : (antesDe(mapa, i) * PARTE * 240) / bpm
}
export const dura = (mapa, bpm = BPM) => (total(mapa) * PARTE * 240) / bpm
/** Qué suena en el bloque b: { i, id, k } (k = cuál de los bloques de esa parte), o null al final. */
export function enBloque(mapa, b) {
  let k = b
  for (let i = 0; i < mapa.length; i++) {
    if (k < mapa[i][1]) return { i, id: mapa[i][0], k }
    k -= mapa[i][1]
  }
  return null
}
/**
 * El pedazo que suena en el bloque b, para audio/partes.js. `compases` = cuántos se oyen de cada bloque (4 = todos; con 1 o 2, la canción se
 * recorre de paseo). Cada cuatro compases de verso traen otra letra; el coro siempre dice lo mismo (`igual` = el verso también).
 */
export function pedazo(mapa, b, { cancion = 'A', compases = PARTE, igual = false } = {}) {
  const x = enBloque(mapa, b)
  if (!x) return null
  const versos = mapa.slice(0, x.i).reduce((s, [p, n]) => s + (p === 'V' ? Math.ceil((n * compases) / PARTE) : 0), 0)
  const van = x.k * compases
  return { cancion, id: x.id, letra: x.id === 'V' && !igual ? versos + Math.floor(van / PARTE) : 0, compas: compasDe(x.id, van, compases), compases }
}
/** 'IVCC' → [['I', 1], ['V', 1], ['C', 2]]: lo mismo dos veces seguidas es una parte más larga. */
export const aMapa = (letras) => pegar([...letras].map((p) => [p, 1]), 0).mapa

/** Dos iguales pegadas son una sola parte más larga (con la fuerza de la primera y el hueco de la última: la Caja de ritmos, P5.2). Devuelve { mapa, cual }, con `cual` siguiendo a la elegida. */
export function pegar(mapa, cual) {
  const junto = []
  let nuevo = cual
  mapa.forEach(([p, n, ...resto], i) => {
    const ultima = junto.at(-1)
    if (ultima?.[0] === p) {
      ultima[1] += n
      if (resto[1]) ultima.splice(2, 2, ultima[2] ?? 5, resto[1])
      if (cual >= i) nuevo--
    } else junto.push([p, n, ...resto])
  })
  return { mapa: junto, cual: nuevo }
}

const con = (m, i, n) => m.map((x, j) => (j === i ? [x[0], n, ...x.slice(2)] : x))
const sin = (m, i) => m.filter((_, j) => j !== i)
const metida = (m, i, x) => [...m.slice(0, i), x, ...m.slice(i)]
/** Lo que se le puede hacer a la parte elegida: el mapa que queda, o null si no se puede. */
export const MOVER = {
  menos: (m, i) => (m[i][1] > 1 ? { mapa: con(m, i, m[i][1] - 1), cual: i } : null),
  mas: (m, i) => (total(m) < MAX ? { mapa: con(m, i, m[i][1] + 1), cual: i } : null),
  antes: (m, i) => (i > 0 ? cambiar(m, i, i - 1) : null),
  despues: (m, i) => (i < m.length - 1 ? cambiar(m, i, i + 1) : null),
  quitar: (m, i) => (m.length > 1 ? pegar(sin(m, i), Math.min(i, m.length - 2)) : null),
}
function cambiar(m, de, a) {
  return pegar(metida(sin(m, de), a, m[de]), a)
}
/** Una parte nueva después de la elegida (o más larga, si es la misma). */
export function agregar(m, i, p) {
  const n = Math.min(NUEVA, MAX - total(m))
  return n > 0 ? pegar(metida(m, i + 1, [p, n]), i + 1) : null
}

/** El coro debe llegar antes de esto (s) y la canción no pasar de aquí. */
export const CORO_ANTES = 45
export const LARGA = 180
export const CORTA = 120
const sinVerso = (m) => (m.some(([p]) => p === 'V') ? null : 'Se quedó **sin verso**: el coro ya no tiene de dónde venir.')
/** Lo que le falta a un mapa (texto) o null. `pide`: 'llega' (el coro, antes de 0:45) | 'vuelve' (más de una vez) | 'tuya' (dos minutos o más). */
export function fallaMapa(pide, mapa) {
  const coro = llegaCoro(mapa)
  if (pide === 'llega') {
    if (coro === null) return 'Se quedó **sin coro**.'
    if (coro >= CORO_ANTES) return `Todavía llega a **${reloj(coro)}**. ¿Qué dura de más al principio?`
    if (coro === 0) return 'Empieza con el coro. También se vale, pero esta vez **ponle algo antes**.'
    return sinVerso(mapa)
  }
  if (pide === 'vuelve') {
    if (mapa.filter(([p]) => p === 'C').length < 2) return 'Sigue saliendo **una sola vez**. Ponle algo en medio y tráelo de vuelta.'
    if (dura(mapa) > LARGA) return `Dura **${reloj(dura(mapa))}**. Déjala en tres minutos o menos.`
    return sinVerso(mapa)
  }
  return dura(mapa) < CORTA ? `Va en ${reloj(dura(mapa))}: llégale a ${reloj(CORTA)}` : null
}

/** Un mapa guardado, o null si no sirve. */
export function limpiarMapa(x) {
  if (!Array.isArray(x)) return null
  const bien = x.filter((y) => Array.isArray(y) && AGREGAR.includes(y[0]) && Number.isInteger(y[1]) && y[1] > 0).map(([p, n]) => [p, n])
  return bien.length && total(bien) <= MAX ? pegar(bien, 0).mapa : null
}
