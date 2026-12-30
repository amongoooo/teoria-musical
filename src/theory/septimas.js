// LAS SÉPTIMAS (P11 «La torre» y R13 «Vístelo», A3.1; propuesta aprobada: https://claude.ai/artifact/7A6MWALutG5gULVfjmojHZ).
// Todo se dice por lo que mide la nota de arriba, en semitonos desde la fundamental: 12 = la octava (sin séptima), 11 = 7.ª mayor, 10 = 7.ª menor (♭7), 9 = 7.ª disminuida (°7).
import { Note } from 'tonal'
import { cifrado, triada } from './acordes.js'
import { notasTonalidad } from './escalas.js'
import { midi, nombre, notaDesdeMidi } from './notas.js'

// ——— La torre: un acorde y sus tres notas que se mueven ———

/** Las casillas de cada riel, de arriba abajo. La torre va de la séptima a la tercera; debajo, el Do. */
export const RIELES = [
  { id: 'sep', nombre: 'Séptima', casillas: [12, 11, 10, 9] },
  { id: 'qui', nombre: 'Quinta', casillas: [7, 6] },
  { id: 'ter', nombre: 'Tercera', casillas: [4, 3] },
]
export const NOTA_TORRE = { 12: 'Do', 11: 'Si', 10: 'Si♭', 9: 'La', 7: 'Sol', 6: 'Sol♭', 4: 'Mi', 3: 'Mi♭' }
export const GRADO_TORRE = { 12: '8.ª', 11: '7.ª', 10: '♭7', 9: '°7', 7: '5.ª', 6: '♭5', 4: '3.ª', 3: '♭3' }
const NOMBRES = {
  '4,7': ['C', 'Cmaj7', 'C7', 'C6'],
  '3,7': ['Cm', 'Cm(maj7)', 'Cm7', 'Cm6'],
  '3,6': ['C°', 'C°(maj7)', 'Cm7♭5', 'C°7'],
  '4,6': ['C(♭5)', 'Cmaj7♭5', 'C7♭5', 'C6(♭5)'],
}
export const nombreTorre = ({ ter, qui, sep }) => NOMBRES[`${ter},${qui}`][12 - sep]
/** Los cinco acordes de séptima más comunes (Open Music Theory), y cómo se sienten. */
export const CINCO = { Cmaj7: 'Suave, soñador.', C7: 'Tenso: quiere irse.', Cm7: 'Menor, pero tranquilo.', 'Cm7♭5': 'Oscuro, a medio camino.', 'C°7': 'Suspenso puro.' }
/** Una por una y luego juntas, con el Do abajo. */
export function suenaTorre({ ter, qui, sep }) {
  const notas = [0, ter, qui, sep].map((s) => notaDesdeMidi(60 + s))
  return { notas: [...notas, ['C3', ...notas]], intervalo: 0.32, duracion: 1.3 }
}
/** Lo que necesita Torre.jsx: sus rieles de arriba abajo (con la quinta en medio), cómo se llama cada cosa y la lista que se busca. La otra es `TORRE_SUS` (suspendidos.js, A3.3). */
export const TORRE_SEPTIMAS = {
  rieles: RIELES,
  nota: NOTA_TORRE,
  grado: GRADO_TORRE,
  nombre: nombreTorre,
  lista: CINCO,
  otra: ({ ter, qui, sep }) => (sep === 12 ? 'Sin séptima todavía.' : ter === 4 && qui === 6 ? 'Existe, pero es raro. Mueve la quinta.' : 'También existe, pero no es de los cinco.'),
  empieza: 'Baja la nota de arriba',
  suena: suenaTorre,
}
export const distintas = (a, b, { rieles } = TORRE_SEPTIMAS) => rieles.map((x) => x.id).filter((id) => a[id] !== b[id])

// ——— Vístelo: cuatro acordes y solo se mueve la nota de arriba ———

export const ALTOS = [12, 11, 10]
export const EJE = { 12: '8.ª', 11: '7.ª', 10: '♭7' }
export const BPM_VISTE = 84
/** Las progresiones: [raíz, tipo, bajo] por compás. `t` = su tonalidad; `suyas` = la séptima que le toca a cada una. */
export const LOOPS = {
  do: { t: 'C', nombre: 'C · Am · F · G', acordes: [['C4', 'mayor', 'C2'], ['A3', 'menor', 'A2'], ['F3', 'mayor', 'F2'], ['G3', 'mayor', 'G2']], suyas: [11, 10, 11, 10] },
  sol: { t: 'G', nombre: 'G · Em · C · D', acordes: [['G3', 'mayor', 'G2'], ['E3', 'menor', 'E2'], ['C4', 'mayor', 'C2'], ['D4', 'mayor', 'D2']], suyas: [11, 10, 11, 10] },
  pop: { t: 'C', nombre: 'Am · F · C · G', acordes: [['A3', 'menor', 'A2'], ['F3', 'mayor', 'F2'], ['C4', 'mayor', 'C2'], ['G3', 'mayor', 'G2']], suyas: [10, 11, 11, 10] },
  noche: { t: 'C', nombre: 'Dm · G · C · Am', acordes: [['D4', 'menor', 'D2'], ['G3', 'mayor', 'G2'], ['C4', 'mayor', 'C2'], ['A3', 'menor', 'A2']], suyas: [10, 10, 11, 10] },
}
const INTERVALO = { 12: '8P', 11: '7M', 10: '7m' }
/** La nota de arriba del acorde `c`, bien escrita: la ♭7 de Do es Si♭. */
export const notaAlta = (loop, c, a) => Note.simplify(Note.transpose(LOOPS[loop].acordes[c][0], INTERVALO[a]))
/** Las tres de abajo, que no se mueven. */
export const fijas = (loop, c) => triada(...LOOPS[loop].acordes[c].slice(0, 2))
export const nom = (n) => nombre(n, { octava: false })
export function cifra(loop, c, a) {
  const [raiz, tipo] = LOOPS[loop].acordes[c]
  return cifrado(raiz, tipo) + (a === 12 ? '' : a === 10 ? '7' : tipo === 'mayor' ? 'maj7' : '(maj7)')
}
export const tonalidadDe = (loop) => nom(`${LOOPS[loop].t}4`)
export const fuera = (loop, c, a) => !notasTonalidad(LOOPS[loop].t).some((n) => Note.chroma(n) === Note.chroma(notaAlta(loop, c, a)))
/** ¿La séptima queda a medio tono de lo que canta la melodía? */
export const roza = (loop, c, a, mel) => Boolean(mel) && a !== 12 && [1, 11].includes((((midi(notaAlta(loop, c, a)) - midi(mel[c])) % 12) + 12) % 12)

/** Cuántas con séptima quedan por lo menos al arreglar un loop. Es regla nuestra, para calificar. */
export const MINIMAS = 3
/** Qué falla en una ronda: null, o { que, en: [acordes en oro] }. Con `es`, de oído; si no, vale cualquiera que cumpla. */
export function fallaViste({ loop, es, mel }, altos) {
  const son = (hay) => altos.flatMap((a, c) => (hay(a, c) ? [c] : []))
  if (es) {
    const en = son((a, c) => a !== es[c])
    return en.length ? { que: 'oido', en } : null
  }
  const f = son((a, c) => fuera(loop, c, a))
  if (f.length) return { que: 'fuera', en: f }
  const z = son((a, c) => roza(loop, c, a, mel))
  if (z.length) return { que: 'roza', en: z }
  const sin = son((a) => a === 12)
  return sin.length > 4 - MINIMAS ? { que: 'pocas', en: sin } : null
}

// ——— Lo que suena ———

const GOLPES = [['kick', 0, 0.55], ['hat', 4, 0.3], ['kick', 8, 0.5], ['hat', 12, 0.3]]
/** Un compás: el acorde entra en el 1 y vuelve en la y del 3; la melodía lo sostiene completo. */
const compas = ({ loop, altos, mel }, c) => {
  const notas = [...fijas(loop, c), notaAlta(loop, c, altos[c])]
  const bajo = LOOPS[loop].acordes[c][2]
  return [
    ...[[0, 9], [10, 5]].flatMap(([p, d]) => [{ nota: notas, p, d, velocity: 0.5 }, { nota: bajo, p, d, velocity: 0.6 }]),
    ...GOLPES.map(([nota, p, velocity]) => ({ nota, p, d: 1, velocity })),
    ...(mel ? [{ nota: mel[c], p: 0, d: 14, velocity: 0.7, inst: 'melodia' }] : []),
  ]
}
/** Lo que suena en el tiempo `k`, para `useMotivo`: lo que se cambia entra en el siguiente golpe. */
function eventos(x, k) {
  const seg = 15 / BPM_VISTE
  const de = 4 * (k % 4)
  return compas(x, Math.floor(k / 4) % 4)
    .filter((z) => z.p >= de && z.p < de + 4)
    .map(({ p, d, ...z }) => ({ ...z, t: (p - de) / 4, duracion: d * seg * 0.95 }))
}
export const fraseViste = (x) => ({ ...x, compases: [0, 1, 2, 3], bpm: BPM_VISTE, eventos })
/** El loop como un sonido (`groove`), para textos y preguntas. */
export const suenaViste = (loop, altos, etiqueta = 'Escuchar') => ({
  etiqueta,
  bpm: BPM_VISTE,
  compases: 1,
  tiempos: 16,
  metro: 4,
  porTiempo: 4,
  groove: [0, 1, 2, 3].flatMap((c) => compas({ loop, altos }, c).map(({ p, d, ...z }) => ({ ...z, inicio: 16 * c + p, duracion: d }))),
})

/** Lo guardado (localStorage) → { loop, altos }, o null si no sirve. */
export function limpiarSeptimas(x) {
  const va = x && Object.hasOwn(LOOPS, x.loop) && Array.isArray(x.altos) && x.altos.length === 4 && x.altos.every((a) => ALTOS.includes(a))
  return va ? { loop: x.loop, altos: x.altos } : null
}
