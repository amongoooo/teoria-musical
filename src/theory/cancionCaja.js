// «PARTES» EN LA CAJA DE RITMOS (P5.1): hasta cuatro patrones con nombre y el orden en que suenan. En la Caja, `patron` es siempre el de la parte que se
// ve; las demás esperan en `partes = { cual, otras: { C: patron }, mapa: [['V', 2], …], mano }`, o null si solo hay un ritmo. Un bloque del mapa son
// cuatro compases, como en theory/forma.js; puede traer su fuerza y su hueco (P5.2): ['C', 2, 4, 1]. `callan` (P5.3) = quién no toca en cada parte: { V: ['hat', 'voz'] }; sus pasos siguen ahí. `hook` (M3.5) = en qué partes suena tu hook; sin él, solo en el coro. Sin dependencias del navegador.
import { MAX, agregar, enBloque, pegar, total } from './forma.js'
import { PARTE } from './partes.js'
import { FILAS_CAJA, normalizar } from './rack.js'

/** La FUERZA de un bloque (P5.2), de 1 a 5: más abajo, más suave y tapada, sin quitar ningún golpe (`agudos` = lo que baja además
 * lo agudo; con un pasa-bajos los hats se perdían). En 5 suena como siempre. */
export const LLENA = 5
export const FUERZAS = { 1: { db: -9, agudos: -12 }, 2: { db: -6.5, agudos: -9 }, 3: { db: -4, agudos: -6 }, 4: { db: -2, agudos: -3 } }
/** Los tiempos que se puede callar un bloque al final. */
export const HUECOS = [0, 1, 2]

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
/** Quién no toca en una parte (P5.3): filas del rack y 'voz'. */
export const callados = (partes, p = cualDe(partes)) => partes?.callan?.[p] ?? []
const conHook = (partes) => partes?.hook ?? ['C']
/** Si alguien no suena en una parte. Tu hook (M3.5) guarda al revés: dónde sí. */
export const callaEn = (partes, p, id) => (id === 'hook' ? !conHook(partes).includes(p) : callados(partes, p).includes(id))
/** Callar a uno en una parte, o que vuelva. */
export function callar(partes, p, id) {
  if (id === 'hook') return { ...partes, hook: SUYAS.filter((q) => conHook(partes).includes(q) !== (q === p)) }
  const ya = callados(partes, p)
  return { ...partes, callan: juntar(partes.callan, p, ya.includes(id) ? ya.filter((x) => x !== id) : [...ya, id]) }
}
/** `callan` con la lista de una parte cambiada; sin nadie callado no se guarda nada. */
function juntar(callan, p, l) {
  const { [p]: _, ...resto } = callan ?? {}
  const todo = l.length ? { ...resto, [p]: l } : resto
  return Object.keys(todo).length ? todo : undefined
}
/** El patrón de una parte como suena: sin los pasos de quien se calla ahí. */
export function sonado(datos, p = cualDe(datos.partes)) {
  const patron = patronDe(datos, p)
  const no = callados(datos.partes, p).filter((f) => patron[f]?.length)
  return no.length ? { ...patron, ...Object.fromEntries(no.map((f) => [f, []])) } : patron
}
/** El patrón que suena en un compás de la canción, o null cuando ya se acabó. */
export function suenaEn({ patron, partes }, compas) {
  const x = partes && enBloque(partes.mapa, Math.floor(compas / PARTE))
  return x ? { ...x, patron: sonado({ patron, partes }, x.id) } : null
}
/** La fuerza de un paso de la canción (0 = va en un hueco). `paso`: 0–15 dentro del compás. */
export function fuerzaEn(partes, compas, paso) {
  const x = enBloque(partes.mapa, Math.floor(compas / PARTE))
  if (!x) return LLENA
  const [, n, alto = LLENA, hueco = 0] = partes.mapa[x.i]
  const ultimo = x.k === n - 1 && compas % PARTE === PARTE - 1
  return ultimo && paso >= 16 - 4 * hueco ? 0 : alto
}
/** El mapa con la fuerza o el hueco de un bloque cambiados. */
export const conFuerza = (mapa, i, { alto = mapa[i][2] ?? LLENA, hueco = mapa[i][3] ?? 0 }) => mapa.map((x, j) => (j === i ? bloque(x[0], x[1], alto, hueco) : x))
/** Uno lleno y sin hueco se escribe como siempre. */
const bloque = (p, n, alto, hueco) => (alto === LLENA && !hueco ? [p, n] : [p, n, alto, hueco])
export const tieneFuerza = (partes) => Boolean(partes?.mapa.some((x) => x.length > 2))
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
  return { ...datos, partes: { ...partes, cual: p, otras, mapa, mano, callan: juntar(partes?.callan, p, callados(partes)) } }
}
/** Borrar la parte que se ve (nunca la última). */
export function borrar(datos, tuyo) {
  const { partes } = datos
  const quedan = hechas(partes).filter((p) => p !== cualDe(partes))
  if (!quedan.length) return datos
  const [cual] = quedan
  const { [cual]: patron, ...otras } = partes.otras
  const suyo = partes.mano ? pegar(partes.mapa.filter(([p]) => p !== partes.cual), 0).mapa : []
  return { ...datos, patron, partes: { ...partes, cual, otras, mapa: suyo.length ? suyo : mapaPara(quedan, tuyo), mano: partes.mano && suyo.length > 0, callan: juntar(partes.callan, partes.cual, []) } }
}

/** Lo guardado, revisado; null = un solo ritmo. */
export function limpiarPartes(x) {
  if (!x || !SUYAS.includes(x.cual)) return null
  const otras = Object.fromEntries(SUYAS.filter((p) => p !== x.cual && x.otras?.[p] && typeof x.otras[p] === 'object').map((p) => [p, normalizar(x.otras[p], FILAS_CAJA)]))
  const ids = hechas({ cual: x.cual, otras })
  const mapa = (Array.isArray(x.mapa) ? x.mapa : []).filter((y) => Array.isArray(y) && ids.includes(y[0]) && Number.isInteger(y[1]) && y[1] > 0).map(([p, n, alto, hueco]) => bloque(p, n, FUERZAS[alto] ? alto : LLENA, HUECOS.includes(hueco) ? hueco : 0))
  const callan = ids.reduce((c, p) => juntar(c, p, Array.isArray(x.callan?.[p]) ? [...FILAS_CAJA, 'voz'].filter((f) => x.callan[p].includes(f)) : []), undefined)
  const sirve = mapa.length > 0 && total(mapa) <= MAX
  return { cual: x.cual, otras, mapa: sirve ? pegar(mapa, 0).mapa : mapaPara(ids), mano: sirve && Boolean(x.mano), ...(callan ? { callan } : {}), ...(Array.isArray(x.hook) ? { hook: SUYAS.filter((p) => x.hook.includes(p)) } : {}) }
}
