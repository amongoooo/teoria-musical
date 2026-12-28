// EL HUECO (S65, P5.3): una voz, un bajo y algo que estorba. Lo que estorba se cambia de octava o de lugar hasta que nadie se encima. Las notas se
// ven y se oyen con los mismos números. Una nota = [paso, cuántos pasos, midi], en dos compases de 16. Sin dependencias del navegador.
import { SR, registrar } from './cortes.js'
import { bombo, filtro, hz, pon, sierra } from './partes.js'

export const BPM_HUECO = 96
export const PASOS = 32
const PASO = 60 / BPM_HUECO / 4
/** Lo que se ve, de abajo a arriba (midi). */
export const [GRAVE, AGUDO] = [36, 94]

export const VOZ = [[0, 2, 69], [2, 2, 72], [4, 3, 74], [8, 3, 72], [16, 2, 69], [18, 2, 72], [20, 3, 76], [24, 3, 72]]
export const BAJO = [[0, 6, 45], [8, 3, 45], [16, 6, 41], [24, 3, 41]]
/** Lo que estorba: una frase corta que se repite en cada compás, o unos acordes que duran todo el compás (solo cambian de octava). */
export const ESTORBOS = {
  frase: { notas: [[0, 1, 72], [1, 1, 76], [2, 1, 74], [3, 1, 69]], gira: true },
  acordes: { notas: [[0, 15, 40], [0, 15, 45], [0, 15, 48], [16, 15, 41], [16, 15, 45], [16, 15, 48]] },
}

/** Las notas de un estorbo, ya en su lugar: `oct` octavas arriba y `mov` pasos después. */
export function notasDe({ que, oct = 0, mov = 0 }) {
  const { notas, gira } = ESTORBOS[que]
  if (!gira) return notas.map(([p, d, m]) => [p, d, m + 12 * oct])
  const va = (((mov % 16) + 16) % 16)
  return [0, 16].flatMap((c) => notas.map(([p, d, m]) => [c + ((p + va) % 16), d, m + 12 * oct]))
}
/** Dos notas se estorban si suenan a la vez y están a una tercera o menos. */
const CERCA = 4
export const choca = ([p, d, m], otras) => otras.some(([p2, d2, m2]) => p < p2 + d2 && p2 < p + d && Math.abs(m - m2) <= CERCA)
export const QUIETAS = [...VOZ, ...BAJO]
export const seEstorban = (x) => notasDe(x).some((n) => choca(n, QUIETAS))
/** Que no se salga del dibujo. */
export const cabe = (x) => notasDe(x).every(([, , m]) => m >= GRAVE + 2 && m <= AGUDO - 1)

// ---------- El sonido ----------
const N = Math.round(PASOS * PASO * SR)
const VOCES = { voz: [2400, 0.2, 0.05], frase: [2600, 0.2, 0.06], acordes: [1500, 0.075, 0.08], bajo: [480, 0.3, 0.04] }
/** Suma unas notas a un bucle: lo que se pasa del final suena al principio. */
function tocar(d, notas, voz) {
  const [tapa, pico, baja] = VOCES[voz]
  for (const [p, dura, m] of notas) {
    const [fuente, pasa] = [sierra(hz(m)), filtro('lp', tapa)]
    const suelta = new Float32Array(Math.round((dura * PASO + 0.6) * SR))
    pon(suelta, 0, { sube: 0.01, pico, dura: dura * PASO * 0.85, baja, fn: () => pasa(fuente()) })
    const i0 = Math.round(p * PASO * SR)
    for (let i = 0; i < suelta.length; i++) d[(i0 + i) % N] += suelta[i]
  }
}
let base = null
function deBase() {
  if (base) return base
  base = new Float32Array(N)
  tocar(base, VOZ, 'voz')
  tocar(base, BAJO, 'bajo')
  for (let p = 0; p < PASOS; p += 8) bombo(base, p * PASO, 0.6)
  return base
}
/** Dos compases: la voz, el bajo, el bombo y lo que haya en `con` = [{ que, oct, mov }, …]. */
function hueco({ con = [] }) {
  const d = Float32Array.from(deBase())
  for (const x of con) tocar(d, notasDe(x), x.que)
  return d.map((x) => Math.tanh(x * 0.9))
}
registrar({ hueco })
/** Un sonido para el contenido: conHueco([{ que: 'frase', mov: 12 }], 'Escuchar'). */
export const conHueco = (con, etiqueta) => ({ bufer: { id: 'hueco', con }, ...(etiqueta ? { etiqueta } : {}) })
