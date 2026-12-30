// LAS EXTENSIONES (P12 «Los pisos» y R14 «La nota quieta», A3.2; propuesta aprobada: https://claude.ai/artifact/LoVzxzSbRQCSwv1FtV1R9o).
// 9, 11 y 13 = la 2.ª, la 4.ª y la 6.ª una octava arriba. La regla: una nota ROZA si queda medio tono ARRIBA (en cualquier octava) de una del
// acorde. Medio tono abajo no cuenta: Mi sobre el Fa de un Dm9 se oye bien.
// Cómo se escriben: https://viva.pressbooks.pub/openmusictheory/chapter/lead-sheet-symbols/ · Las que se evitan: https://en.wikipedia.org/wiki/Avoid_note
import { Note } from 'tonal'
import { cifrado } from './acordes.js'
import { notasTonalidad } from './escalas.js'
import { midi, nombre, notaDesdeMidi } from './notas.js'
import { BPM_VISTE, LOOPS, cifra as cifraSeptima, fijas, notaAlta } from './septimas.js'

const mod = (x, n) => ((x % n) + n) % n
const nom = (n) => nombre(n, { octava: false })

// ——— Los pisos: un acorde de séptima y tres notas que se prenden encima ———

export const PISOS = [13, 11, 9]
export const ES_COMO = { 9: 'la 2.ª', 11: 'la 4.ª', 13: 'la 6.ª' }
/** Los acordes: sus notas de abajo arriba, cómo se llama cada una y las tres de arriba. `con` = lo que va antes del 9, el 11 o el 13. */
export const TORRES = {
  C: { notas: ['C4', 'E4', 'G4', 'B4'], partes: ['1', '3.ª', '5.ª', '7.ª'], pisos: { 9: 'D5', 11: 'F5', 13: 'A5' }, solo: 'Cmaj7', con: 'Cmaj' },
  D: { notas: ['D4', 'F4', 'A4', 'C5'], partes: ['1', '♭3', '5.ª', '♭7'], pisos: { 9: 'E5', 11: 'G5', 13: 'B5' }, solo: 'Dm7', con: 'Dm' },
  G: { notas: ['G3', 'B3', 'D4', 'F4'], partes: ['1', '3.ª', '5.ª', '♭7'], pisos: { 9: 'A4', 11: 'C5', 13: 'E5' }, solo: 'G7', con: 'G' },
}
/** El nombre lo da el piso más alto. */
export const nombrePisos = (acorde, pisos) => (pisos.length ? TORRES[acorde].con + Math.max(...pisos) : TORRES[acorde].solo)
/** El acorde, cada piso solo y luego todo junto con su bajo. */
export function suenaPisos(acorde, pisos) {
  const { notas, pisos: altas } = TORRES[acorde]
  const suyas = [...pisos].sort((a, b) => a - b).map((p) => altas[p])
  return { notas: [notas, ...suyas, [Note.transpose(notas[0], '-8P'), ...notas, ...suyas]], intervalo: 0.65, duracion: 1.5 }
}

// ——— La nota quieta: cuatro acordes y una nota arriba ———

/** Las filas: los siete grados de la tonalidad. */
export const FILAS = [6, 5, 4, 3, 2, 1, 0]
/** La nota de una fila, a partir de Sol4 (así Do va de Do5 a Si5, y Sol de Sol4 a Fa♯5). */
export function alta(loop, g) {
  const escala = notasTonalidad(LOOPS[loop].t)
  const tonica = 67 + mod(Note.chroma(escala[0]) - 7, 12)
  return `${Note.pitchClass(escala[g])}${Math.floor((tonica + mod(Note.chroma(escala[g]) - Note.chroma(escala[0]), 12)) / 12) - 1}`
}
export const nomFila = (loop, g) => nom(alta(loop, g))
/** Las séptimas de cada acorde: las que se pidan, o las de su escala. */
const septimasDe = ({ loop, septimas }) => septimas ?? LOOPS[loop].suyas
/** Lo que suena debajo: 3.ª y 7.ª, de Mi3 a Re♯4. La 5.ª se quita y la fundamental va en el bajo. */
export const guias = (x, c) => [fijas(x.loop, c)[1], notaAlta(x.loop, c, septimasDe(x)[c])].map((n) => notaDesdeMidi(52 + mod(midi(n) - 52, 12)))

const desdeRaiz = (x, c, g) => {
  const escala = notasTonalidad(LOOPS[x.loop].t).map(Note.chroma)
  const raiz = Note.chroma(LOOPS[x.loop].acordes[c][0])
  return { paso: mod(g - escala.indexOf(raiz), 7), semis: mod(escala[g] - raiz, 12) }
}
const NATURAL = [0, 2, 4, 5, 7, 9, 11]
const NUMERO = [1, 9, 3, 11, 5, 13, 7]
/** Qué es esa nota para ese acorde: '9', '♯11', '♭3'… */
export function grado(x, c, g) {
  const { paso, semis } = desdeRaiz(x, c, g)
  return ['♭', '', '♯'][semis - NATURAL[paso] + 1] + NUMERO[paso]
}
export const esExtension = (x, c, g) => [1, 3, 5].includes(desdeRaiz(x, c, g).paso)
export const roza = (x, c, g) => [LOOPS[x.loop].acordes[c][0], ...guias(x, c)].some((n) => mod(midi(alta(x.loop, g)) - midi(n), 12) === 1)
/** El cifrado con esa nota arriba: Cmaj9, Am11, Fmaj7♯11; si ya era del acorde, el de siempre. */
export function cifra(x, c, g) {
  const base = cifraSeptima(x.loop, c, septimasDe(x)[c])
  if (!esExtension(x, c, g)) return base
  const n = grado(x, c, g)
  return /^\d/.test(n) ? base.replace(/7(\)?)$/, `${n}$1`) : base + n
}
/** La 9 de cada acorde, en filas. */
export const novenas = (loop) => LOOPS[loop].acordes.map((_, c) => FILAS.find((g) => desdeRaiz({ loop }, c, g).paso === 1))
export const todas = (g) => [g, g, g, g]
/** Las filas que no rozan con ningún acorde. */
export const libres = (x) => FILAS.filter((g) => ![0, 1, 2, 3].some((c) => roza(x, c, g)))
/** 9, 11 y 13 en la misma vuelta. */
export const lasTres = (x, g) => ['9', '11', '13'].every((n) => [0, 1, 2, 3].some((c) => grado(x, c, g) === n))

/** Qué falla en una ronda: null, o { que, en: [acordes en oro] }. Con `es`, de oído; si no, vale cualquiera que no roce. */
export function fallaQuieta(y, notas) {
  const en = [0, 1, 2, 3].filter((c) => (y.es === undefined ? roza(y, c, notas[c]) : notas[c] !== y.es))
  return en.length ? { que: y.es === undefined ? 'roza' : notas[0] < y.es ? 'abajo' : 'arriba', en } : null
}

const GOLPES = [['kick', 0, 0.55], ['hat', 4, 0.3], ['kick', 8, 0.5], ['hat', 12, 0.3]]
/** Un compás: 3.ª y 7.ª con su bajo, en el 1 y en la y del 3; la nota de arriba entra con ellas. `dentro`: la toca el piano. */
function compas(x, c) {
  const abajo = guias(x, c)
  const bajo = LOOPS[x.loop].acordes[c][2]
  const arriba = x.notas && alta(x.loop, x.notas[c])
  return [
    ...[[0, 9], [10, 5]].flatMap(([p, d]) => [
      { nota: arriba && x.dentro ? [...abajo, arriba] : abajo, p, d, velocity: 0.5 },
      { nota: bajo, p, d, velocity: 0.6 },
      ...(arriba && !x.dentro ? [{ nota: arriba, p, d, velocity: 0.6, inst: 'melodia' }] : []),
    ]),
    ...GOLPES.map(([nota, p, velocity]) => ({ nota, p, d: 1, velocity })),
  ]
}
function eventos(x, k) {
  const seg = 15 / BPM_VISTE
  const de = 4 * (k % 4)
  return compas(x, Math.floor(k / 4) % 4)
    .filter((z) => z.p >= de && z.p < de + 4)
    .map(({ p, d, ...z }) => ({ ...z, t: (p - de) / 4, duracion: d * seg * 0.95 }))
}
export const fraseQuieta = (x) => ({ ...x, compases: [0, 1, 2, 3], bpm: BPM_VISTE, eventos })
/** El loop como un sonido (`groove`): sin `notas`, solo las séptimas. */
export const suenaQuieta = (x, etiqueta = 'Escuchar') => ({
  etiqueta,
  bpm: BPM_VISTE,
  compases: 1,
  tiempos: 16,
  metro: 4,
  porTiempo: 4,
  groove: [0, 1, 2, 3].flatMap((c) => compas(x, c).map(({ p, d, ...z }) => ({ ...z, inicio: 16 * c + p, duracion: d }))),
})

/** Tu loop, al llegar: el de la A3.1 (los que dejaste sin séptima llevan la de su escala), con la 9 del primero quieta. */
export function deSeptimas(previo) {
  const loop = previo?.loop ?? 'do'
  return { loop, septimas: LOOPS[loop].suyas.map((s, c) => (previo && previo.altos[c] !== 12 ? previo.altos[c] : s)), notas: todas(novenas(loop)[0]), una: true }
}
/** Lo guardado (localStorage) → { loop, septimas, notas, una }, o null si no sirve. */
export function limpiarColor(x) {
  const cuatro = (l, va) => Array.isArray(l) && l.length === 4 && l.every(va)
  const va = x && Object.hasOwn(LOOPS, x.loop) && cuatro(x.septimas, (s) => s === 10 || s === 11) && cuatro(x.notas, (g) => FILAS.includes(g))
  return va ? { loop: x.loop, septimas: x.septimas, notas: x.una ? todas(x.notas[0]) : x.notas, una: Boolean(x.una) } : null
}
export const nombreRaiz = (loop, c) => cifrado(...LOOPS[loop].acordes[c].slice(0, 2))
