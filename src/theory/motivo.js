// EL MOTIVO (R7 «Cuatro veces» y R8 «Encuéntralo», M3.3; propuesta aprobada: https://claude.ai/artifact/WwTMY7YQMPg8XWfkeD8oMC).
// Una idea = notas [p, d, e]: dónde empieza y cuánto dura, en semicorcheas (un compás = 16), y su escalón de la escala mayor (0 = la tónica; negativo, abajo).
// Todo se mueve por ESCALONES, no por semitonos: así nunca se sale de la tonalidad.
// Los cambios salen de Open Music Theory (mover, voltear, alargar, acortar). «Otro final» es nombre nuestro, y «Más corta» = quedarse con el principio.
import { GRADOS_DE, VOCES, enTono } from './sobreAcorde.js'

export const COMPAS = 16
export const BPM_MOTIVO = 96
/** Las filas del dibujo de «Cuatro veces», de abajo arriba. */
export const ABAJO = -3
export const ARRIBA = 13
/** La idea de la lección y sus cuatro acordes. */
export const IDEA = [[0, 3, 5], [3, 3, 7], [6, 2, 8], [8, 6, 7]]
export const ACORDES_MOTIVO = ['Am', 'F', 'C', 'G']

export const mover = (idea, n) => idea.map(([p, d, e]) => [p, d, e + n])
/** Lo que subía baja, y al revés, desde la primera nota. */
export const voltear = (idea) => idea.map(([p, d, e]) => [p, d, 2 * idea[0][2] - e])
export const otroFinal = (idea, n = 2) => idea.map(([p, d, e], i) => [p, d, i === idea.length - 1 ? e + n : e])
/** El principio nada más: la mitad de sus notas, y la última se queda hasta medio compás. */
export function acortar(idea) {
  const l = idea.slice(0, Math.ceil(idea.length / 2))
  return l.map(([p, d, e], i) => [p, i === l.length - 1 ? Math.max(d, COMPAS / 2 - p) : d, e])
}
/** El doble de lento (2) o de rápido (0.5). */
export const estirar = (idea, x = 2) => idea.map(([p, d, e]) => [p * x, d * x, e])

/** Si se sale del dibujo, una octava abajo o arriba. */
const enOctava = (idea) => {
  const es = idea.map((z) => z[2])
  return Math.min(...es) < ABAJO + 1 ? mover(idea, 7) : Math.max(...es) > ARRIBA - 1 ? mover(idea, -7) : idea
}
export const FORMAS = {
  igual: { nombre: 'Igual', hace: (i) => i },
  volteada: { nombre: 'Volteada', hace: (i) => enOctava(voltear(i)) },
  final: { nombre: 'Otro final', hace: otroFinal },
  corta: { nombre: 'Más corta', hace: acortar },
}
/** Una versión { f: forma, p: escalones que se movió } → sus notas. */
export const puesta = (idea, { f, p }) => mover(FORMAS[f].hace(idea), p)
export const cabe = (idea, v) => puesta(idea, v).every(([, , e]) => e >= ABAJO && e <= ARRIBA)
/** [['igual', 0], …] → versiones. */
export const versiones = (lista) => lista.map(([f, p]) => ({ f, p }))

/** Su última nota, ¿es del acorde? */
export const quedaBien = (notas, acorde) => GRADOS_DE[acorde].includes(((notas.at(-1)[2] % 7) + 7) % 7)
const seReconoce = ({ f }) => f === 'igual' || f === 'final'

/**
 * Qué falla en una ronda de «Cuatro veces»: null, o { que, c: [compases en oro] }.
 *  - pide 'descansa': la última nota de cada compás es de su acorde
 *  - pide 'idea': además, que se reconozca en dos compases por lo menos y que en alguno cambie de forma. Esta regla es nuestra: sirve para calificar.
 */
export function fallaVeces({ pide, acordes = ACORDES_MOTIVO }, veces, idea = IDEA) {
  const son = (hay) => veces.flatMap((v, c) => (c && hay(v, c) ? [c] : []))
  if (pide === 'idea') {
    if (veces.filter(seReconoce).length < 2) return { que: 'perdida', c: son((v) => !seReconoce(v)) }
    if (veces.every((v) => v.f === veces[0].f)) return { que: 'copia', c: son(() => true) }
  }
  const c = son((v, i) => !quedaBien(puesta(idea, v), acordes[i]))
  return c.length ? { que: 'descansa', c } : null
}
/** De oído cuenta la forma: los compases que no la tienen. */
export const otraForma = (veces, es) => veces.flatMap((v, c) => (v.f === es[c].f ? [] : [c]))
/** Lo que falta y lo que sobra al marcar dónde vuelve. */
export const fallaMarcas = (marcas, es) => {
  const [falta, sobra] = [es.filter((c) => !marcas.includes(c)).length, marcas.filter((c) => !es.includes(c)).length]
  return falta || sobra ? { falta, sobra } : null
}

// ——— Lo que suena ———

const GOLPES = [['kick', 0, 0.55], ['hat', 4, 0.3], ['kick', 8, 0.5], ['hat', 12, 0.3]]
/** Un compás completo: [{ nota, p, d, velocity, inst? }]. `acorde` null = la melodía sola; ['G', 'C'] = medio compás cada uno (M3.4). */
function compas(notas, acorde, { tonica = 'C4', bateria = false } = {}) {
  const debajo = [acorde ?? []].flat()
  return [
    ...debajo.map((a, i) => ({ nota: VOCES[a], p: (i * COMPAS) / debajo.length, d: COMPAS / debajo.length, velocity: 0.42 })),
    ...(bateria ? GOLPES.map(([nota, p, velocity]) => ({ nota, p, d: 1, velocity })) : []),
    ...notas.map(([p, d, e]) => ({ nota: enTono(tonica, e), p, d, velocity: 0.8, inst: 'melodia' })),
  ]
}
/** Lo que suena en el tiempo `k` (cuatro semicorcheas), para `bucleCompases` de un tiempo: lo que se cambia entra enseguida. */
export function eventosTiempo({ compases, acordes = [], bpm = BPM_MOTIVO, ...opciones }, k) {
  const seg = 15 / bpm
  const de = 4 * (k % 4)
  const c = Math.floor(k / 4) % compases.length
  return compas(compases[c], acordes[c], opciones)
    .filter((z) => z.p >= de && z.p < de + 4)
    .map(({ p, d, ...z }) => ({ ...z, t: (p - de) / 4, duracion: d * seg * 0.94 }))
}
/** Unos compases como un sonido (`groove`), para preguntas. */
export function suena({ compases, acordes = [], bpm = BPM_MOTIVO, etiqueta = 'Escuchar', ...opciones }) {
  return {
    etiqueta,
    bpm,
    compases: 1,
    tiempos: 4 * compases.length,
    porTiempo: 4,
    groove: compases.flatMap((l, c) => compas(l, acordes[c], opciones).map(({ p, d, ...z }) => ({ ...z, inicio: c * COMPAS + p, duracion: d }))),
  }
}
/** Notas que pasan de un compás → una lista por compás (la nota se queda en el que empieza). */
export function enCompases(notas, n = Math.ceil(Math.max(...notas.map(([p, d]) => p + d)) / COMPAS)) {
  return Array.from({ length: n }, (_, c) => notas.filter(([p]) => Math.floor(p / COMPAS) === c).map(([p, d, e]) => [p - c * COMPAS, d, e]))
}

// ——— Tu motivo ———

export const FILAS_IDEA = ['C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4']
/** Del Piano roll (ocho casillas) a una idea: una nota a la vez. Si dos empiezan juntas, se queda la de arriba. */
export function deRoll(notas) {
  const l = notas
    .map(({ nota, inicio, duracion }) => [2 * inicio, 2 * duracion, 7 - FILAS_IDEA.indexOf(nota)])
    .sort((a, b) => a[0] - b[0] || b[2] - a[2])
    .filter((z, i, t) => !i || z[0] !== t[i - 1][0])
  return l.map(([p, d, e], i) => [p, Math.min(d, (l[i + 1]?.[0] ?? COMPAS) - p), e])
}
export const aRoll = (idea) => idea.map(([p, d, e]) => ({ nota: FILAS_IDEA[7 - e], inicio: p / 2, duracion: d / 2, velocity: 0.8 }))

export const [MINIMO, MAXIMO] = [3, 5]
export const VECES = versiones([['igual', 0], ['igual', 0], ['igual', 0], ['igual', 0]])
/** Lo guardado (localStorage) → { idea, veces }, o null si no sirve. */
export function limpiarMotivo(x) {
  const idea = x?.idea
  const va = (z, i) => Array.isArray(z) && z.length === 3 && z.every(Number.isInteger) && z[0] >= (i ? idea[i - 1][0] + idea[i - 1][1] : 0) && z[1] > 0 && z[0] + z[1] <= COMPAS && z[2] >= 0 && z[2] <= 7
  if (!Array.isArray(idea) || idea.length < MINIMO || idea.length > MAXIMO || !idea.every(va)) return null
  const v = x.veces
  const sirven = Array.isArray(v) && v.length === 4 && v.every((z) => FORMAS[z?.f] && Number.isInteger(z.p) && cabe(idea, z)) && v[0].f === 'igual' && v[0].p === 0
  return { idea, veces: sirven ? v.map(({ f, p }) => ({ f, p })) : null }
}
