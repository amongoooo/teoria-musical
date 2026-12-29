// EL ARREGLO POR CAPAS (P5.3): los mismos cuatro compases en toda la canción; lo que cambia de una parte a otra es QUIÉN TOCA. Cada sonido se
// calcula aparte (con el motor de theory/partes.js) y gira solo: audio/capas.js los prende y los apaga. Aquí también, las cuentas de «Las capas»
// (S64). Quién toca en una parte se escribe con letras, siempre de arriba a abajo: 'mbd' = melodía, bajo y batería. Sin dependencias del navegador.
import { SR, registrar } from './cortes.js'
import { COMPAS, PARTE, VUELTA_A, armar } from './partes.js'

/** Las filas, de lo más agudo a lo que lleva el pulso. */
export const FILAS = [
  { id: 'k', nombre: 'Contesta' },
  { id: 'm', nombre: 'Melodía' },
  { id: 'a', nombre: 'Acordes' },
  { id: 'b', nombre: 'Bajo' },
  { id: 'h', nombre: 'Hats' },
  { id: 'd', nombre: 'Batería' },
]
export const TODOS = FILAS.map((f) => f.id).join('')
export const nombreFila = (id) => FILAS.find((f) => f.id === id)?.nombre ?? id

/** Prende o apaga un sonido. */
export const cambiar = (quien, id) => FILAS.map((f) => f.id).filter((x) => (x === id ? !quien.includes(x) : quien.includes(x))).join('')

// ---------- Los sonidos ----------
const dosVeces = (l) => [...l, ...l.map(([p, d, m]) => [p + 32, d, m])]
const GANCHO = [[0, 3, 76], [3, 3, 79], [6, 4, 81], [16, 3, 76], [19, 3, 79], [22, 5, 74]]
const ESTORBA = [67, 65, 64, 62, 60, 62, 64, 65, 64, 62, 60, 59, 60, 62, 64, 62, 67, 69, 67, 65, 64, 65, 67, 64, 65, 64, 62, 60, 59, 60, 62, 64]
const enCompas = (l) => [0, 1, 2, 3].flatMap((c) => l(VUELTA_A[c]).map(([p, i]) => [c * 16 + p, 1, i]))
/** Cada pista, a su volumen: juntas ya están mezcladas. */
const PISTAS = {
  k: { canta: dosVeces([[11, 1, 84], [12, 1, 88], [13, 1, 91], [14, 2, 88], [28, 1, 86], [29, 1, 91], [30, 2, 88]]), tapa: 3500, fuerza: 0.028 },
  verso: { canta: [[0, 2, 64], [2, 2, 64], [4, 3, 62], [7, 3, 60], [16, 2, 60], [18, 2, 60], [20, 6, 57], [32, 2, 64], [34, 2, 64], [36, 3, 67], [39, 3, 64], [48, 2, 62], [50, 2, 62], [52, 6, 59]], tapa: 1700, fuerza: 0.06 },
  puente: { canta: [[0, 13, 72], [16, 13, 69], [32, 13, 76], [48, 13, 74]], tapa: 1800, fuerza: 0.055 },
  coro: { canta: dosVeces(GANCHO), tapa: 4500, fuerza: 0.065 },
  a: { ancho: 1, fuerza: 0.045 },
  b: { bajo: [45, 41, 48, 43], fuerza: 0.07 },
  h: { hats: 2, fuerza: 0.01 },
  d: { bombo: [0, 6, 10], caja: [4, 12], fuerza: 0.075 },
  // Lo que hace crecer un coro sin agregarle nadie.
  O: { canta: dosVeces(GANCHO.map(([p, d, m]) => [p, d, m + 12])), tapa: 6000, fuerza: 0.035 },
  A: { acordes: [[45, 52, 60, 64, 72], [41, 48, 57, 60, 69], [48, 55, 64, 67, 76], [43, 50, 59, 62, 71]], ancho: 1, fuerza: 0.055 },
  H: { hats: 1, fuerza: 0.014 },
  // El mismo sonido con dos trabajos: rellenar o contestar.
  r: { toca: enCompas((ac) => [0, 4, 8, 12].flatMap((p) => ac.map((m) => [p, m]))), fuerza: 0.045 },
  c: { toca: enCompas((ac) => [12, 14].flatMap((p) => ac.map((m) => [p, m + 12]))), fuerza: 0.035 },
  s: { toca: enCompas((ac) => [0, 2, 4, 6, 8, 10, 12, 14].map((p) => [p, ac[[0, 1, 2, 1][(p / 2) % 4]] + 12])), fuerza: 0.04 },
  e: { toca: enCompas((ac) => [12, 13, 14, 15].map((p, i) => [p, ac[[2, 1, 2, 0][i]] + 24])), fuerza: 0.03 },
  // Otra melodía que no se calla nunca: encima de la del verso, estorba (P5.5).
  x: { canta: [0, 2].flatMap((c) => ESTORBA.map((m, i) => [c * 16 + i, 1, m])), tapa: 2600, fuerza: 0.075 },
}
// La melodía tapada (P5.5), igual de fuerte: se le va lo agudo, no el volumen.
for (const [id, velo] of [['verso', 520], ['coro', 900], ['puente', 700]]) PISTAS[`${id}T`] = { ...PISTAS[id], velo }
/** Lo que canta cada parte. */
const CANTA = { V: 'verso', P: 'puente' }
/** La pista de un sonido en una parte: solo la melodía cambia (`t` = la misma, tapada). */
export const pistaDe = (id, parte) => (id === 'm' ? (CANTA[parte] ?? 'coro') : id === 't' ? `${CANTA[parte] ?? 'coro'}T` : id)

/** Lo que dura una vuelta: cuatro compases (s, y en muestras). */
export const VUELTA = PARTE * COMPAS
const N = Math.round(VUELTA * SR)
const hechas = new Map()
/** Una pista: cuatro compases que giran sin costura (su cola suena encima del principio). Se calcula una vez. */
export function pista(id) {
  let d = hechas.get(id)
  if (!d) {
    const x = armar({ acordes: VUELTA_A, ...PISTAS[id] })
    d = x.slice(0, N)
    for (let i = N; i < x.length; i++) d[i - N] += x[i]
    hechas.set(id, d)
  }
  return d
}

const ORILLA = 0.006 * SR
/**
 * Un pedazo de arreglo ya armado: { mapa: [[parte, compases, quién], …] }. `parejo` = todas las partes al mismo volumen;
 * `bajito` = { id, v }: ese sonido, a ese volumen (la práctica Forma).
 */
function arreglo({ mapa, parejo = false, bajito }) {
  const compas = N / PARTE
  const partes = mapa.map(([parte, compases, quien]) => {
    const d = new Float32Array(Math.round(compases * compas))
    for (const id of quien) {
      const x = pista(pistaDe(id, parte))
      const v = bajito?.id === id ? bajito.v : 1
      for (let i = 0; i < d.length; i++) d[i] += v * x[i % N] * Math.min(1, i / ORILLA, (d.length - i) / ORILLA)
    }
    return d
  })
  if (parejo) {
    const f = partes.map((d) => Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length))
    partes.forEach((d, p) => d.forEach((x, i) => (d[i] = (x * f[0]) / f[p])))
  }
  const d = new Float32Array(partes.reduce((s, x) => s + x.length, 0))
  let i0 = 0
  for (const x of partes) {
    d.set(x, i0)
    i0 += x.length
  }
  return d
}
registrar({ arreglo })
/** Un sonido para el contenido: capas([['V', 2, 'mbd'], ['C', 2, TODOS]], {}, 'Escuchar'). */
export const capas = (mapa, opciones = {}, etiqueta) => ({ bufer: { id: 'arreglo', mapa, ...opciones }, ...(etiqueta ? { etiqueta } : {}) })

// ---------- Las cuentas de S64 ----------
/** De oído: las partes que no van. */
export const noVan = (quien, es) => es.flatMap((q, c) => (q === quien[c] ? [] : [c]))

/** Cuántos sonidos más trae un coro que la parte de antes. */
export const DESPEGA = 2
const con = (quien, va) => quien.flatMap((q, c) => (va(q, c) ? [c] : []))
/**
 * Arreglar: null, o { cols, texto }. Vale cualquier arreglo donde nadie se quede en silencio, haya melodía y piso, y el coro despegue;
 * con `pide: 'otro'`, además, que los dos versos no sean iguales.
 */
export function fallaArreglo(pide, partes, quien) {
  const canta = (c) => partes[c] !== 'I'
  const mira = (cols, texto) => (cols.length ? { cols, texto } : null)
  const plano = partes.flatMap((p, c) => (p === 'C' && c && quien[c].length - quien[c - 1].length < DESPEGA ? [c - 1, c] : []))
  const versos = con(quien, (_, c) => partes[c] === 'V')
  return (
    mira(con(quien, (q) => !q), 'Esa parte se quedó **en silencio**.') ??
    mira(con(quien, (q, c) => canta(c) && !q.includes('m')), 'Ahí se fue la melodía. **¿Quién canta?**') ??
    mira(con(quien, (q, c) => canta(c) && !/[bd]/.test(q)), 'Se quedó sin piso: **ni bajo ni batería**.') ??
    mira([...new Set(plano)], 'El coro todavía no despega. **Quítale más a lo de antes.**') ??
    (pide === 'otro' && quien[versos[0]] === quien[versos[1]] ? { cols: versos, texto: 'Siguen iguales. **Basta con mover un sonido.**' } : null)
  )
}

/** Con lo que empieza el tuyo, según la parte. */
const EMPIEZA = { I: 'a', V: 'mbd', C: TODOS, P: 'ma', F: 'ah' }
export const arregloDe = (mapa) => mapa.map(([p]) => EMPIEZA[p] ?? 'mbd')
/** Un arreglo guardado para `n` partes, o null si no sirve. */
export function limpiarCapas(x, n) {
  if (!Array.isArray(x) || x.length !== n || !x.every((q) => typeof q === 'string')) return null
  return x.map((q) => FILAS.map((f) => f.id).filter((id) => q.includes(id)).join(''))
}
