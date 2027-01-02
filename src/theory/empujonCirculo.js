// «EMPUJÓN» EN EL CÍRCULO DE QUINTAS (A5.1, segunda entrega): la segunda mitad de un compás se vuelve el V7 del que sigue, en cualquier tonalidad.
// Con la A5.3, dos caminos más al mismo acorde: desde arriba (el doble del V7, medio tono arriba) y desde abajo (un °7, medio tono abajo).
// Es una capa: no cambia los acordes que pusiste. No hay hacia un silencio ni hacia un disminuido o un aumentado (no suenan a casa).
import { Chord, Note } from 'tonal'
import { notaDesdeMidi } from './notas.js'
import { romanoEn, sonarCifrado } from './progresion.js'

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
// ——— Los tres caminos (A5.3) ———

/** En el orden en el que pasan al tocar un compás. `v7` es el de la A5.1. */
export const CAMINOS = ['v7', 'arriba', 'abajo']
const facil = (n) => (/^(Cb|Fb|E#|B#)$|##|bb/.test(n) ? Note.simplify(n) : n)
/** El acorde que llega a `norm` por ahí: llegaPor('Dm7', 'arriba') → 'Eb7'; 'abajo' → 'C#dim7'; null si no puede ser casa. */
export function llegaPor(norm, por) {
  if (por === 'v7' || !empujaA(norm)) return empujaA(norm)
  const { tonic } = sinBajo(norm)
  return por === 'arriba' ? `${facil(Note.transpose(tonic, '2m'))}7` : `${facil(Note.transpose(tonic, '-2m'))}dim7`
}
/** Lo mismo para el compás `i`, como `empujonEn`: null si no hay a dónde, o si su acorde ya es ese. */
export function caminoEn(acordes, i, n, por) {
  if (por === 'v7') return empujonEn(acordes, i, n)
  const x = acordes[i] && llegaPor(acordes[(i + 1) % n], por)
  if (!x) return null
  const [a, b] = [acordes[i], x].map((y) => sinBajo(y).notes.map(Note.chroma).sort().join())
  return a === b ? null : x
}
/** El que sigue al tocar: el primero que se pueda después de `cual` (null = ninguno), o null para quitarlo. `hay(por)`: si se puede. */
export const siguienteCamino = (cual, hay) => CAMINOS.slice(CAMINOS.indexOf(cual) + 1).find(hay) ?? null
/** Lo que suena, con su bajo junto al del acorde al que llega: así se oye que camina. */
export function bajoJunto(c, sigue) {
  const s = sonarCifrado(sigue)
  if (!c || !s) return c
  const [b, d] = [Note.midi(c.bajo), Note.midi(s.bajo)]
  return { ...c, bajo: notaDesdeMidi([b - 12, b, b + 12].reduce((x, y) => (Math.abs(y - d) < Math.abs(x - d) ? y : x))) }
}

/** El empujón que le toca al compás `i` de los `n` que suenan (el último empuja al primero), o null: también si su acorde ya lo es. */
export function empujonEn(acordes, i, n) {
  const sigue = acordes[(i + 1) % n]
  return acordes[i] && sigue && !esEmpujonDe(acordes[i], sigue) ? empujaA(sigue) : null
}
/** Su número, como lo pinta la barra: { romano: 'V7/ii', cifras, dentro }; por los otros caminos, subV7/ii y vii°7/ii. Hacia la casa, sin diagonal. */
export function numeroEmpujon(v7, sigue, t, por = 'v7') {
  const { alteracion, base, grado } = romanoEn(sigue, t)
  const suyo = { v7: 'V7', arriba: 'subV7', abajo: 'vii°7' }[por]
  return { romano: grado === 1 && !alteracion ? suyo : `${suyo}/${alteracion}${base}`, cifras: '', dentro: romanoEn(v7, t).dentro }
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
