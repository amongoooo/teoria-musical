// LOS PRESTADOS EN EL CÍRCULO DE QUINTAS (A4.3, segunda entrega): los acordes de la menor de la misma casa, en cualquier tonalidad mayor.
// En menor y en un modo no hay préstamo que ofrecer (la lección solo va de mayor hacia menor).
import { Note } from 'tonal'
import { notasTonalidad } from './escalas.js'
import { notaDe } from './melodiaCirculo.js'
import { nombre } from './notas.js'
import { bajar } from './prestamo.js'
import { acordeDeRomano, notasDeCifrado, romanoEn } from './progresion.js'

const ROMANOS_PRESTADOS = ['iv', 'iiø7', '♭III', '♭VI', '♭VII']
/** Las plantillas que se suman a las de siempre (la del ♭VII ya estaba). */
export const PLANTILLAS_PRESTADO = ['I IV iv I', 'I ♭III IV I']

const presta = (t) => Boolean(t) && !t.menor && !t.esc
/** Los de un toque: prestados({ tonica: 'C' }) → ['Fm', 'Dm7b5', 'Eb', 'Ab', 'Bb']. */
export const prestados = (t) => (presta(t) ? ROMANOS_PRESTADOS.map((r) => acordeDeRomano(r, t)) : [])

/** ¿Este acorde, de fuera de la tonalidad, es entero de la menor de su misma casa? */
export function esPrestado(norm, t) {
  if (!norm || !presta(t) || romanoEn(norm, t)?.dentro !== false) return false
  const menor = notasTonalidad(t.tonica, true).map(Note.chroma)
  const c = notasDeCifrado(norm)
  return [c.bajo, ...c.notas].every((n) => menor.includes(Note.chroma(n)))
}

/** La nota de la fila `g` de la melodía sobre ese acorde: si el prestado la trae medio tono abajo, baja ella también. */
export function conPrestamo(g, norm, t) {
  const nota = notaDe(t.mayor, g)
  if (!esPrestado(norm, t)) return { nota, baja: false }
  const c = notasDeCifrado(norm)
  const suyas = [c.bajo, ...c.notas].map(Note.chroma)
  const baja = !suyas.includes(Note.chroma(nota)) && suyas.includes((Note.chroma(nota) + 11) % 12) && [2, 5, 6].includes(g % 7)
  const otra = baja ? bajar(nota) : nota
  // Sin dobles bemoles (en Re♭ y Sol♭): La, no Si♭♭.
  return { nota: /bb/.test(otra) ? Note.simplify(otra) : otra, baja }
}
export const nombreDe = (nota) => nombre(nota, { octava: false })
