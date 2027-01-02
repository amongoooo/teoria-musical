// «EMPUJÓN» EN EL CÍRCULO DE QUINTAS (A5.1, segunda entrega): la segunda mitad de un compás se vuelve el V7 del que sigue, en cualquier tonalidad.
// Es una capa: no cambia los acordes que pusiste. No hay hacia un silencio ni hacia un disminuido o un aumentado (no suenan a casa).
import { Chord, Note } from 'tonal'
import { romanoEn } from './progresion.js'

const sinBajo = (norm) => Chord.get((norm || '').split(/\/(?=[A-G])/)[0]) // con bajo, Tonal reordena los intervalos
const legible = (n) => (/##|bb/.test(n) ? Note.simplify(n) : n)

/** El V7 de un acorde: empujaA('Dm7') → 'A7'; null si no puede ser casa. */
export function empujaA(norm) {
  const ch = sinBajo(norm)
  return ch.empty || !ch.tonic || !ch.intervals.includes('5P') ? null : `${legible(Note.transpose(ch.tonic, '5P'))}7`
}
/** ¿Ya es el V7 (o el V9) de ese acorde? */
export function esEmpujonDe(norm, sigue) {
  const [ch, v] = [sinBajo(norm), empujaA(sigue)]
  return Boolean(v && !ch.empty && ch.tonic && ['3M', '7m'].every((x) => ch.intervals.includes(x)) && Note.chroma(ch.tonic) === Note.chroma(v.slice(0, -1)))
}
/** El empujón que le toca al compás `i` de los `n` que suenan (el último empuja al primero), o null: también si su acorde ya lo es. */
export function empujonEn(acordes, i, n) {
  const sigue = acordes[(i + 1) % n]
  return acordes[i] && sigue && !esEmpujonDe(acordes[i], sigue) ? empujaA(sigue) : null
}
/** Su número, como lo pinta la barra: { romano: 'V7/ii', cifras, dentro }. Hacia la casa es V7, sin diagonal. */
export function numeroEmpujon(v7, sigue, t) {
  const { alteracion, base, grado } = romanoEn(sigue, t)
  return { romano: grado === 1 && !alteracion ? 'V7' : `V7/${alteracion}${base}`, cifras: '', dentro: romanoEn(v7, t).dentro }
}
/** La nota de la melodía en esa mitad: si el V7 trae esa misma letra medio tono arriba o abajo, se mueve a ella. */
export function conEmpujon(nota, v7) {
  const suyas = Chord.get(v7).notes
  const quieta = { nota, baja: false, sube: false }
  if (suyas.some((x) => Note.chroma(x) === Note.chroma(nota))) return quieta
  const otra = suyas.find((x) => x[0] === nota[0])
  const d = otra ? (Note.chroma(otra) - Note.chroma(nota) + 12) % 12 : 0
  if (d !== 1 && d !== 11) return quieta
  return { nota: legible(Note.transpose(nota, d === 1 ? '1A' : '-1A')), baja: d === 11, sube: d === 1 }
}
