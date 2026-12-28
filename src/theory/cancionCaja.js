// «PARTES» EN LA CAJA DE RITMOS (P5.1): hasta cuatro patrones con nombre y el orden en que suenan. En la Caja, `patron` es siempre el de la parte que se
// ve; las demás esperan en `partes = { cual, otras: { C: patron }, mapa: [['V', 2], …], mano }`, o null si solo hay un ritmo. Un bloque del mapa son
// cuatro compases, como en theory/forma.js. Sin dependencias del navegador.
import { MAX, agregar, enBloque, pegar, total } from './forma.js'
import { PARTE } from './partes.js'
import { FILAS_CAJA, normalizar } from './rack.js'

/** Como se ven de izquierda a derecha, y de arriba abajo en el mapa. */
export const SUYAS = ['V', 'C', 'P', 'F']
export const FILAS_MAPA = ['C', 'P', 'V', 'F']
/** Una parte que no suena. */
export const VACIO = normalizar({}, FILAS_CAJA)
/** El orden para empezar, si no hiciste el tuyo en la lección. */
const BASE = [['V', 2], ['C', 2], ['V', 2], ['C', 2], ['P', 1], ['C', 2], ['F', 1]]

export const cualDe = (partes) => partes?.cual ?? 'V'
/** Las partes que ya tienen patrón. */
export const hechas = (partes) => SUYAS.filter((p) => p === cualDe(partes) || partes?.otras[p])
export const patronDe = ({ patron, partes }, p) => (p === cualDe(partes) ? patron : (partes?.otras[p] ?? VACIO))
/** El patrón que suena en un compás de la canción, o null cuando ya se acabó. */
export function suenaEn({ patron, partes }, compas) {
  const x = partes && enBloque(partes.mapa, Math.floor(compas / PARTE))
  return x ? { ...x, patron: patronDe({ patron, partes }, x.id) } : null
}
export const compases = (partes) => total(partes.mapa) * PARTE

/** Un mapa con solo estas partes: el de tu lección (su intro, con el verso) o el de base. Lo que le falte va al final. */
export function mapaPara(ids, tuyo) {
  const suyo = (tuyo ?? BASE).map(([p, n]) => [p === 'I' ? 'V' : p, n]).filter(([p]) => ids.includes(p))
  for (const p of ids) if (!suyo.some(([q]) => q === p) && total(suyo) < MAX) suyo.push([p, 1])
  return pegar(suyo, 0).mapa
}

/** Pasar a otra parte que ya existe. */
export function ver(datos, p) {
  const { patron, partes } = datos
  if (p === cualDe(partes) || !partes?.otras[p]) return datos
  const { [p]: suyo, ...otras } = partes.otras
  return { ...datos, patron: suyo, partes: { ...partes, cual: p, otras: { ...otras, [partes.cual]: patron } } }
}
/** Una parte nueva, copia de la que se ve. El mapa que no has tocado se vuelve a armar; en el tuyo, entra al final. */
export function nueva(datos, p, tuyo) {
  const { patron, partes } = datos
  if (hechas(partes).includes(p)) return datos
  const otras = { ...partes?.otras, [cualDe(partes)]: patron }
  const mano = Boolean(partes?.mano)
  const mapa = mano ? (agregar(partes.mapa, partes.mapa.length - 1, p)?.mapa ?? partes.mapa) : mapaPara(SUYAS.filter((q) => q === p || otras[q]), tuyo)
  return { ...datos, partes: { cual: p, otras, mapa, mano } }
}
/** Borrar la parte que se ve (nunca la última). */
export function borrar(datos, tuyo) {
  const { partes } = datos
  const quedan = hechas(partes).filter((p) => p !== cualDe(partes))
  if (!quedan.length) return datos
  const [cual] = quedan
  const { [cual]: patron, ...otras } = partes.otras
  const suyo = partes.mano ? pegar(partes.mapa.filter(([p]) => p !== partes.cual), 0).mapa : []
  return { ...datos, patron, partes: { cual, otras, mapa: suyo.length ? suyo : mapaPara(quedan, tuyo), mano: partes.mano && suyo.length > 0 } }
}

/** Lo guardado, revisado; null = un solo ritmo. */
export function limpiarPartes(x) {
  if (!x || !SUYAS.includes(x.cual)) return null
  const otras = Object.fromEntries(SUYAS.filter((p) => p !== x.cual && x.otras?.[p] && typeof x.otras[p] === 'object').map((p) => [p, normalizar(x.otras[p], FILAS_CAJA)]))
  const ids = hechas({ cual: x.cual, otras })
  const mapa = (Array.isArray(x.mapa) ? x.mapa : []).filter((y) => Array.isArray(y) && ids.includes(y[0]) && Number.isInteger(y[1]) && y[1] > 0).map(([p, n]) => [p, n])
  const sirve = mapa.length > 0 && total(mapa) <= MAX
  return { cual: x.cual, otras, mapa: sirve ? pegar(mapa, 0).mapa : mapaPara(ids), mano: sirve && Boolean(x.mano) }
}
