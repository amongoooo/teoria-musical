// PRÉSTAMO MODAL (A4.3, propuesta aprobada: https://claude.ai/artifact/2qqeWv31pPcjKxsDHwAUAh): un acorde de Do menor de visita en Do mayor.
// La menor baja tres notas: Mi, La y Si. Un acorde que lleva alguna «baja» a su versión de Do menor. Lo usan «Las dos casas» (R22), «También baja» (R23) y el nivel 7 de Funciones en Oído.
// De dónde salen: https://viva.pressbooks.pub/openmusictheory/chapter/modal-mixture/
import { Note } from 'tonal'
import { ACORDES } from './colorModos.js'
import { midi, nombre } from './notas.js'

const COMPAS = 16 // semicorcheas
export const BPM_CASAS = 88

/** Cada acorde de Do mayor y el que está en su lugar en Do menor. */
export const MENOR = { C: 'Cm', Dm: 'D°', Em: 'E♭', F: 'Fm', G: 'Gm', Am: 'A♭', 'B°': 'B♭' }
export const NUMERO = { C: 'I', Dm: 'ii', Em: 'iii', F: 'IV', G: 'V', Am: 'vi', 'B°': 'vii°', Cm: 'i', 'D°': 'ii°', 'Dm7♭5': 'iiø7', 'E♭': '♭III', Fm: 'iv', Gm: 'v', 'A♭': '♭VI', 'B♭': '♭VII' }
/** Lo que se dice al bajar cada uno. */
export const DICE = {
  C: '**Cm**: bajaste la casa. Ya no es préstamo: todo suena a menor.',
  Dm: '**D°**, el ii°: casi un Fm. Con su séptima es Dm7♭5.',
  Em: '**E♭**, el ♭III: entra con más luz.',
  F: '**Fm**, el iv menor: agridulce. Es el más famoso.',
  G: '**Gm**, el v: ya no tiene prisa por volver a casa.',
  Am: '**A♭**, el ♭VI: suena grande. Lo usarás en la A4.4.',
  'B°': '**B♭**, el ♭VII: regresa sin prisa.',
}
const BAJADAS = [3, 8, 10]
export const esBajada = (nota) => BAJADAS.includes(midi(nota) % 12)
const BAJO = { C: 'C2', D: 'D2', E: 'E2', F: 'F2', G: 'G2', A: 'A1', B: 'B1' }
/** El bajo de un acorde: su fundamental. */
export const bajoDe = (a) => (a[1] === '♭' ? BAJO[a[0]].replace(/(\d)/, 'b$1') : BAJO[a[0]])
/** Sus notas, de la fundamental hacia arriba, para leerlas: [{ n: 'La♭', baja: true }]. */
export function letras(a) {
  const raiz = midi(bajoDe(a)) % 12
  return [...ACORDES[a]].sort((x, y) => ((midi(x) - raiz) % 12) - ((midi(y) - raiz) % 12)).map((n) => ({ n: nombre(n, { octava: false }), baja: esBajada(n) }))
}
/** El loop con el compás `baja` cambiado por el de Do menor. */
export const conPrestado = (loop, baja) => loop.map((a, c) => (c === baja ? MENOR[a] : a))

// ——— Lo que suena ———

/** Una nota larga por compás que está en las dos versiones del acorde: así solo se oye cambiar el acorde. */
const CANTA = { C: 'G4', Dm: 'D5', Em: 'G4', F: 'C5', G: 'D5', Am: 'C5', 'B°': 'D5' }
export const cantaDe = (loop) => loop.map((a, c) => [COMPAS * c, 14, CANTA[a]])
const GOLPES = [['kick', 0, 0.6], ['hat', 4, 0.35], ['kick', 8, 0.6], ['hat', 12, 0.35]]
const baja8 = (n) => Note.transpose(n, '-8P')
/** Un compás, en semicorcheas. `mel`: [[semicorchea, cuánto dura, nota]]; con ella, los acordes bajan una octava. */
function compas({ acordes, mel = [], bateria = true }, c) {
  const a = acordes[c]
  return [
    ...[[0, 5], [6, 3.5], [10, 5]].map(([p, d]) => ({ nota: ACORDES[a].map((n) => (mel.length ? baja8(n) : n)), p, d, velocity: 0.42 })),
    ...[[0, 9], [10, 5]].map(([p, d]) => ({ nota: bajoDe(a), p, d, velocity: 0.6 })),
    ...(bateria ? GOLPES.map(([nota, p, velocity]) => ({ nota, p, d: 1, velocity })) : []),
    ...mel.filter(([p]) => Math.floor(p / COMPAS) === c).map(([p, d, nota]) => ({ nota, p: p % COMPAS, d, velocity: 0.8, inst: 'melodia' })),
  ]
}
/** Para `useMotivo`: lo que se cambia entra en el siguiente tiempo. */
export const frasePrestamo = ({ bpm = BPM_CASAS, ...x }) => ({
  ...x,
  bpm,
  compases: x.acordes.map((_, i) => i),
  eventos: (y, t) => {
    const de = 4 * (t % 4)
    return compas(y, Math.floor(t / 4) % y.acordes.length)
      .filter((z) => z.p >= de && z.p < de + 4)
      .map(({ p, d, ...z }) => ({ ...z, t: (p - de) / 4, duracion: (d * 15 * 0.95) / y.bpm }))
  },
})
/** Lo mismo como un sonido, para textos y preguntas. */
export const suenaPrestamo = (acordes, { etiqueta = 'Escuchar', bpm = BPM_CASAS, ...x } = {}) => ({
  etiqueta,
  bpm,
  compases: 1,
  tiempos: 4 * acordes.length,
  metro: 4,
  porTiempo: 4,
  groove: acordes.flatMap((_, c) => compas({ acordes, ...x }, c).map(({ p, d, ...z }) => ({ ...z, inicio: COMPAS * c + p, duracion: d }))),
})

// ——— También baja: la melodía sobre el acorde prestado ———

/** Las notas de la melodía (dos por compás, sin bajar) que chocan: su acorde trae esa misma letra medio tono abajo. */
export const chocan = ({ acordes, mel }) =>
  mel.map((n, i) => ACORDES[acordes[Math.floor(i / 2)]].some((x) => x[0] === n[0] && esBajada(x) && midi(x) % 12 === (midi(n) - 1) % 12))
export const bajar = (n) => Note.transpose(n, '-1A')
/** La melodía como se oye, con lo que se bajó. */
export const melodiaCon = (mel, abajo) => mel.map((n, i) => [8 * i, 7, abajo[i] ? bajar(n) : n])
/** Qué falla: null, o { que: 'falta' | 'sobra' | 'ambas', en: [notas en oro] }. */
export const fallaMelodia = (ronda, abajo) => comparaMelodia(chocan(ronda), abajo)
export function comparaMelodia(si, abajo) {
  const en = si.flatMap((v, i) => (v !== abajo[i] ? [i] : []))
  if (!en.length) return null
  return { que: en.every((i) => si[i]) ? 'falta' : en.some((i) => si[i]) ? 'ambas' : 'sobra', en }
}

// ——— Tu préstamo ———

/** Los loops de la A3.1 que están en Do (theory/septimas.js); el de Sol son los mismos grados que el primero. */
export const LOOPS_CASAS = { do: ['C', 'Am', 'F', 'G'], pop: ['Am', 'F', 'C', 'G'], noche: ['Dm', 'G', 'C', 'Am'] }
export const loopDe = (id) => (Object.hasOwn(LOOPS_CASAS, id) ? id : 'do')
/** Lo guardado (localStorage) → { loop, baja }, o null si no sirve. */
export const limpiarPrestamo = (x) => (x && Object.hasOwn(LOOPS_CASAS, x.loop) && Number.isInteger(x.baja) && x.baja >= 0 && x.baja < 4 ? { loop: x.loop, baja: x.baja } : null)

// ——— El nivel 7 de Funciones: ¿Cuál es el prestado? ———

export const PRESTADOS = {
  iv: { detalle: 'Agridulce', raiz: '4P', tipo: ['1P', '3m', '5P'], menor: true, casa: 'IV', porque: 'baja la 6.ª y se siente agridulce' },
  '♭III': { detalle: 'Más luz', raiz: '3m', tipo: ['1P', '3M', '5P'], casa: 'iii', porque: 'entra con más luz de la que esperabas' },
  '♭VII': { detalle: 'Sin prisa', raiz: '7m', tipo: ['1P', '3M', '5P'], casa: 'V', porque: 'vuelve a casa sin la prisa del V' },
}
export const RESPUESTAS_PRESTAMO = [...Object.keys(PRESTADOS), 'ninguno']
/** Las notas de un prestado en la mayor de `tonica` ('G4'), y su cifrado. */
export function prestadoEn(tonica, id) {
  const { raiz, tipo, menor } = PRESTADOS[id]
  const r = Note.transpose(tonica, raiz)
  return { notas: tipo.map((i) => Note.transpose(r, i)), cifrado: `${nombreLetra(r)}${menor ? 'm' : ''}` }
}
const nombreLetra = (n) => Note.pitchClass(n).replace('b', '♭').replace('#', '♯')
/** Los loops: `null` es el lugar que puede venir de la otra casa. */
export const MARCOS = [['I', 'vi', null, 'I'], ['I', 'IV', null, 'I'], ['I', null, 'IV', 'I'], ['I', 'V', null, 'I'], ['I', null, 'V', 'I'], ['I', 'ii', null, 'I']]
/** Lo que va en ese lugar sin préstamo: el de la casa, sin repetir a un vecino. */
export function sinPrestar(marco, id) {
  const k = marco.indexOf(null)
  const libre = (g) => marco[k - 1] !== g && marco[k + 1] !== g
  return [PRESTADOS[id]?.casa, 'IV', 'V', 'vi', 'ii'].find((g) => g && libre(g))
}
