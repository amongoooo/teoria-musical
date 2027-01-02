// «CADENA» EN EL CÍRCULO DE QUINTAS (A5.2, segunda entrega): las fichas de ii–V que llevan a un acorde de la barra, un acorde por compás.
// Es una capa: no cambia los acordes que pusiste. `cadenas` = { compás de llegada: cuántas fichas } (desde 0). No da la vuelta: solo llena los compases de antes.
import { Chord, Note } from 'tonal'
import { empujaA } from './empujonCirculo.js'

export const MAX_FICHAS = 3
/** Cuántas fichas caben antes del compás `d`. */
export const caben = (d) => Math.min(MAX_FICHAS, Math.floor(d / 2))

/** Fácil de leer: sin dobles alteraciones, ni Mi♯, Si♯, Do♭ o Fa♭ si no son de la tonalidad. */
const legible = (n, t) => (/##|bb/.test(n) || (/^(E#|B#|Cb|Fb)$/.test(n) && !t?.notas?.includes(n)) ? Note.simplify(n) : n)

/** Los acordes de `n` fichas hacia un acorde: fichasA('Am', 2) → ['C#m7', 'F#7', 'Bm7b5', 'E7']; null si no puede ser casa (silencio, ° o +). */
export function fichasA(norm, n, t) {
  if (!empujaA(norm)) return null
  const ch = Chord.get(norm.split('/')[0])
  const salida = []
  let casa = ch.tonic
  for (let k = 0; k < n; k++) {
    const ii = Note.transpose(casa, '2M')
    salida.unshift(`${legible(ii, t)}${k === 0 && ch.intervals.includes('3m') ? 'm7b5' : 'm7'}`, `${legible(Note.transpose(casa, '5P'), t)}7`)
    casa = legible(ii, t)
  }
  return salida
}

/**
 * La barra con sus cadenas: { acordes, de }, donde `de[i]` = el compás al que lleva la cadena que pasa por `i`.
 *  - n: compases a la vista · sueltos: { compás: true }, los que se cambiaron a mano dentro de una cadena: se quedan como están
 *  - ultimo: con «Final», el acorde que de verdad suena en el último compás
 * Si una cadena tapa la llegada de otra, esa otra espera: regresa al quitar la primera.
 */
export function conCadenas(acordes, cadenas, { n, sueltos = {}, ultimo = null, t }) {
  const de = {}
  const nuevos = [...acordes]
  for (const d of Object.keys(cadenas).map(Number).sort((a, b) => b - a)) {
    const cuantas = Math.min(cadenas[d] ?? 0, caben(d))
    if (!cuantas || d >= n || de[d] !== undefined) continue
    const fichas = fichasA(ultimo && d === n - 1 ? ultimo : acordes[d], cuantas, t)
    fichas?.forEach((a, k) => {
      const i = d - fichas.length + k
      de[i] = d
      if (!sueltos[i]) nuevos[i] = a
    })
  }
  return { acordes: nuevos, de }
}
