// LA MELODÍA SOBRE EL ACORDE (R4, M3.1; propuesta aprobada: https://claude.ai/artifact/RFrKBxh3PUnRZkVFXUJH9o).
// Una fila `g` = escalones de la escala mayor desde la tónica (0 = Do4 … 8 = Re5). Un compás = 8 corcheas y un acorde por compás.
// Una nota: { p: corchea donde empieza, d: corcheas que dura, g: fila, mia: se puede mover, callada }.
// «Descansa» = la nota es del acorde que suena. Fuera de él «pide moverse»: nunca «está mal».
import { ACORDES, VOCES_MODO, escalaDe, notaDo } from './colorModos.js'
import { escalaMayor } from './escalas.js'
import { midi, nombre } from './notas.js'

/** Los cuatro acordes de la lección, por los escalones de su tonalidad (de la fundamental a la 5.ª). */
export const GRADOS_DE = { C: [0, 2, 4], F: [3, 5, 0], G: [4, 6, 1], Am: [5, 0, 2] }
/** Lo que toca el piano debajo: grave, para dejarle el lugar a la melodía. */
export const VOCES = { C: ['C2', 'C3', 'E3', 'G3'], F: ['F2', 'C3', 'F3', 'A3'], G: ['G2', 'B2', 'D3', 'G3'], Am: ['A2', 'C3', 'E3', 'A3'] }
/** Las filas del dibujo, de abajo arriba. */
export const FILAS = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5']
export const CASILLAS = 8
export const BPM_SOBRE = 92

/** La nota de una fila; con `modo` (A4.2, theory/colorModos.js), en ese modo de Do. */
export const filaDe = (g, modo = null) => (modo ? notaDo(escalaDe(modo), g) : FILAS[g])
export const nom = (g, modo = null) => nombre(filaDe(g, modo), { octava: false })
/** Los de los vaivenes de la A4.2, por la letra de sus notas. */
const GRADOS = { ...Object.fromEntries(Object.entries(ACORDES).map(([a, l]) => [a, l.map((n) => 'CDEFGAB'.indexOf(n[0]))])), ...GRADOS_DE }
export const descansa = (acorde, g) => GRADOS[acorde].includes(g % 7)
/** El acorde que suena donde empieza una nota. */
export const acordeEn = (acordes, p) => acordes[Math.floor(p / CASILLAS) % acordes.length]
export const quieta = (acordes, z) => descansa(acordeEn(acordes, z.p), z.g)
/** [[p, d, g, mia]] → notas. */
export const notasDe = (lista) => lista.map(([p, d, g, mia]) => ({ p, d, g, mia: Boolean(mia) }))
const alLado = (a, b) => Math.abs(a.g - b.g) === 1

/**
 * Qué falla en una ronda: null = nada.
 *  - 'descansa': las que se mueven tienen que ser del acorde
 *  - 'une': cada una, a un escalón de la de antes y de la de después
 *  - 'apoya': fuera del acorde y a un escalón de la siguiente
 */
export function fallaSobre(pide, acordes, notas) {
  const mias = notas.flatMap((z, i) => (z.mia ? [i] : []))
  if (pide === 'descansa') return mias.every((i) => quieta(acordes, notas[i])) ? null : 'fuera'
  if (pide === 'une') return mias.every((i) => alLado(notas[i], notas[i - 1]) && alLado(notas[i], notas[i + 1])) ? null : 'lejos'
  if (mias.some((i) => quieta(acordes, notas[i]))) return 'quieta'
  return mias.every((i) => alLado(notas[i], notas[i + 1])) ? null : 'lejos'
}

/** Pone la respuesta: `sol` = la fila de cada nota que se mueve, en orden. */
export function conRespuesta(notas, sol) {
  let k = 0
  return notas.map((z) => (z.mia ? { ...z, g: sol[k++] } : z))
}

/** Lo que suena en el compás `c` (tiempos desde su 1), para `bucleCompases`. */
export function eventosCompas(acordes, notas, c, { bpm = BPM_SOBRE, modo = null } = {}) {
  const n = c % acordes.length
  const seg = 60 / bpm
  return [
    { nota: (modo ? VOCES_MODO : VOCES)[acordes[n]], t: 0, duracion: 3.9 * seg, velocity: 0.42 },
    ...notas
      .filter((z) => !z.callada && Math.floor(z.p / CASILLAS) === n)
      .map((z) => ({ nota: filaDe(z.g, modo), t: (z.p % CASILLAS) / 2, duracion: (z.d / 2) * seg * 0.94, velocity: 0.8, inst: 'melodia' })),
  ]
}

/** Lo mismo como un sonido (`groove`) para preguntas y textos. notas = [[p, d, g]]. `melodia: false` = solo los acordes. */
export function frase(acordes, notas, etiqueta = 'Escuchar', modo = null) {
  return {
    etiqueta,
    bpm: BPM_SOBRE,
    compases: 1,
    tiempos: 4 * acordes.length,
    porTiempo: 2,
    groove: [
      ...acordes.map((a, i) => ({ nota: (modo ? VOCES_MODO : VOCES)[a], inicio: i * CASILLAS, duracion: CASILLAS, velocity: 0.42 })),
      ...notas.map(([p, d, g]) => ({ nota: filaDe(g, modo), inicio: p, duracion: d, velocity: 0.8, inst: 'melodia' })),
    ],
  }
}

/** Una nota sola sobre un acorde. */
export const larga = (acorde, g, etiqueta, modo) => frase([acorde], [[0, 8, g]], etiqueta, modo)

/** A dónde puede ir una nota sobre un acorde: las del acorde que le quedan más cerca (o ella misma si ya descansa), en semitonos. */
export function descansosDe(acorde, nota) {
  const m = midi(nota)
  const suyas = new Set(VOCES[acorde].map((n) => midi(n) % 12))
  if (suyas.has(m % 12)) return [m]
  // En escalones: la de arriba y la de abajo, si son del acorde.
  const vecinas = blancas(m)
  const cerca = vecinas.filter((x) => suyas.has(x % 12))
  const min = Math.min(...cerca.map((x) => Math.abs(x - m)))
  return cerca.filter((x) => Math.abs(x - m) === min)
}
const BLANCAS = [0, 2, 4, 5, 7, 9, 11]
const blancas = (m) => {
  const busca = (d) => {
    let x = m + d
    while (!BLANCAS.includes(x % 12)) x += d
    return x
  }
  return [busca(-1), busca(1)]
}

/** Las clases de una nota de fuera (los tres nombres de la lección), o null si es del acorde. */
export function claseDe(acordes, notas, i) {
  const [a, z, b] = [notas[i - 1], notas[i], notas[i + 1]]
  if (quieta(acordes, z)) return null
  if (z.p % CASILLAS === 0 && z.d > 1) return b && alLado(z, b) ? 'apoyada' : null
  if (!a || !b || !alLado(a, z) || !alLado(z, b)) return null
  return a.g === b.g ? 'vecina' : 'paso'
}

/** Tu melodía guardada (localStorage), o null si no sirve. `filas`: hasta dónde sube (la línea de la M3.2 tiene una más). */
export function limpiarMelodia(x, filas = FILAS.length) {
  if (!x || !Array.isArray(x.acordes) || !Array.isArray(x.notas)) return null
  const acordes = x.acordes.filter((a) => GRADOS_DE[a])
  if (!acordes.length || acordes.length !== x.acordes.length || acordes.length > 8) return null
  const total = acordes.length * CASILLAS
  const notas = x.notas.filter((z) => Number.isInteger(z?.p) && Number.isInteger(z.d) && Number.isInteger(z.g) && z.p >= 0 && z.d > 0 && z.p + z.d <= total && z.g >= 0 && z.g < filas)
  if (!notas.length || notas.length !== x.notas.length) return null
  return { acordes, notas: notas.map(({ p, d, g, callada }) => ({ p, d, g, mia: true, ...(callada ? { callada: true } : {}) })) }
}

/** La nota del escalón `g` en cualquier tonalidad mayor, bien escrita: enTono('D4', 2) → 'F#4'; hacia abajo de la tónica, `g` negativo. */
export function enTono(tonica, g) {
  const e = escalaMayor(tonica)
  const sube = Math.floor(g / 7)
  return e[((g % 7) + 7) % 7].replace(/\d+$/, (o) => Number(o) + sube)
}
