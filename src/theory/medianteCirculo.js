// «A UNA TERCERA» EN EL CÍRCULO DE QUINTAS (A5.4, segunda entrega): las cuatro mediantes cromáticas del acorde del compás anterior, para ponerlas de un toque.
// Salen de su tríada: después de Cmaj7 son las mismas que después de C. Un disminuido, un aumentado o un sus no tienen.
import { Chord, Note } from 'tonal'
import { SALTOS, comunes } from './mediantes.js'
import { nombre } from './notas.js'

/** Las plantillas que se suman a las de siempre, en mayor. */
export const PLANTILLAS_TERCERA = ['I ♭VI I III', 'I III ♭VI I']

const IV = { 3: '3m', 4: '3M', '-4': '-3M', '-3': '-3m' }
// Sin dobles alteraciones ni nombres que nadie usa: La, no Si♭♭; Mi, no Fa♭.
const limpia = (pc) => (/##|bb|^(E#|B#|Cb|Fb)$/.test(pc) ? Note.simplify(pc) : pc)
/** La raíz y el tipo de tríada: 'Cmaj7/E' → { raiz: 'C', tipo: '' }; o null. */
export function triadaDe(norm) {
  const ch = norm ? Chord.get(norm) : null
  if (!ch?.tonic) return null
  const cromas = ch.notes.map((n) => (Note.chroma(n) - Note.chroma(ch.tonic) + 12) % 12)
  if (!cromas.includes(7)) return null
  const tipo = cromas.includes(4) ? '' : cromas.includes(3) ? 'm' : null
  return tipo === null ? null : { raiz: ch.tonic, tipo }
}
/** mediantesDe('C') → [{ acorde: 'Eb', queda: 'Sol' }, { 'E', 'Mi' }, { 'Ab', 'Do' }, { 'A', 'Mi' }]. */
export function mediantesDe(norm) {
  const t = triadaDe(norm)
  if (!t) return []
  const suyas = ['1P', t.tipo ? '3m' : '3M', '5P'].map((x) => limpia(Note.transpose(t.raiz, x)))
  return SALTOS.map((d) => ({
    acorde: limpia(Note.pitchClass(Note.transpose(t.raiz, IV[d]))) + t.tipo,
    queda: nombre(`${suyas[comunes(d, t.tipo)[0][0]]}4`, { octava: false }),
  }))
}
/** ¿Es ese acorde, aunque se escriba distinto (G♯ y A♭)? */
export const esElMismo = (a, b) => {
  const [x, y] = [a, b].map((n) => /^([A-G][#b]*)(.*)$/.exec(n ?? ''))
  return Boolean(x && y) && Note.chroma(x[1]) === Note.chroma(y[1]) && x[2] === y[2]
}
