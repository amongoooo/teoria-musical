// DOMINANTES SECUNDARIAS (A5.1, propuesta aprobada: https://claude.ai/artifact/8WD3FF5QcgSkknicHEvmKg): el V7 de cualquier acorde, prestado por medio compás para llevarte a él.
// «Empujón» es apodo nuestro. Lo usan «El empujón» (R28), «Una nota basta» (P15), «También baja» cuando sube (R23) y el nivel 9 de Funciones en Oído.
// De dónde sale: https://viva.pressbooks.pub/openmusictheory/chapter/tonicization/
import { Note } from 'tonal'
import { acordeDeGrado, cifrado, triada } from './acordes.js'
import { ACORDES } from './colorModos.js'
import { midi, nombre } from './notas.js'
import { BPM_CASAS, LOOPS_CASAS, bajoDe } from './prestamo.js'

const COMPAS = 16 // semicorcheas
const nom = (n) => nombre(n, { octava: false })

/** Hacia cada acorde de Do mayor: su V7. El vii° no tiene, porque no suena a casa. */
export const EMPUJA = { C: 'G7', Dm: 'A7', Em: 'B7', F: 'C7', G: 'D7', Am: 'E7' }
/** Las voces de arriba de cada V7 (la fundamental va en el bajo), puestas para que la sensible suba medio tono a la fundamental del que sigue. La sensible, primero. */
export const V7 = { G7: ['B3', 'D4', 'F4'], A7: ['C#4', 'E4', 'G4'], B7: ['D#4', 'F#4', 'A4'], C7: ['E4', 'G4', 'Bb4'], D7: ['F#4', 'A4', 'C5'], E7: ['G#4', 'B4', 'D4'] }
const vocesDe = (a) => V7[a] ?? ACORDES[a]
/** La sensible de un empujón y la nota a la que sube: sensible('Dm') → ['Do♯', 'Re']. */
export const sensible = (a) => [nom(V7[EMPUJA[a]][0]), nom(subir(V7[EMPUJA[a]][0], '2m'))]
export function subir(n, cuanto = '1A') {
  return Note.transpose(n, cuanto)
}
/** El acorde al que llega el compás `c` de un loop que da vueltas. */
export const sigue = (loop, c) => loop[(c + 1) % loop.length]
/** El loop con empujones: los compases de `con` se parten en dos. ['C', ['Am', 'A7'], 'Dm', 'G'] */
export const conEmpujones = (loop, con) => loop.map((a, c) => (con.includes(c) ? [a, EMPUJA[sigue(loop, c)]] : a))
/** Lo que se dice al poner uno. */
export function dice(a) {
  const [de, va] = sensible(a)
  return a === 'C' ? '**G7** empuja a **C**. Ese ya era de casa.' : `**${EMPUJA[a]}** empuja a **${a}**: ${de} sube a ${va}.`
}

// ——— Lo que suena ———

const baja8 = (n) => Note.transpose(n, '-8P')
const GOLPES = [['kick', 0, 0.6], ['hat', 4, 0.35], ['kick', 8, 0.6], ['hat', 12, 0.35]]
/** La sensible de cada empujón y su llegada, cantadas: [[semicorchea, cuánto dura, nota]]. */
export const cantaEmpujones = (loop, con) =>
  con.flatMap((c) => {
    const s = V7[EMPUJA[sigue(loop, c)]][0]
    const alta = midi(s) < 65 ? Note.transpose(s, '8P') : s
    return [[COMPAS * c + 8, 7.5, alta], [COMPAS * ((c + 1) % loop.length), 6, subir(alta, '2m')]]
  })
/** Un compás, en semicorcheas. `compases`: 'Am' o ['Am', 'A7'] · `mel`: [[semicorchea, cuánto dura, nota]]; con ella, los acordes bajan una octava. */
function compas({ compases, mel = [], bateria = true }, c) {
  const a = compases[c]
  const partido = Array.isArray(a)
  const acordes = partido ? [[a[0], 0, 5], [a[1], 8, 5], [a[1], 14, 1.6]] : [[a, 0, 5], [a, 6, 3.5], [a, 10, 5]]
  const bajos = partido ? [[a[0], 0, 7], [a[1], 8, 7]] : [[a, 0, 9], [a, 10, 5]]
  return [
    ...acordes.map(([x, p, d]) => ({ nota: vocesDe(x).map((n) => (mel.length ? baja8(n) : n)), p, d, velocity: 0.42 })),
    ...bajos.map(([x, p, d]) => ({ nota: bajoDe(x), p, d, velocity: 0.6 })),
    ...(bateria ? GOLPES.map(([nota, p, velocity]) => ({ nota, p, d: 1, velocity })) : []),
    ...mel.filter(([p]) => Math.floor(p / COMPAS) === c).map(([p, d, nota]) => ({ nota, p: p % COMPAS, d, velocity: 0.75, inst: 'melodia' })),
  ]
}
/** Para `useMotivo`: lo que se cambia entra en el siguiente tiempo. Aquí `compases` son los acordes y `largo`, cuántos. */
export const fraseEmpujon = ({ acordes, mel, bpm = BPM_CASAS }) => ({
  bpm,
  compases: acordes,
  mel,
  eventos: (y, t) => {
    const de = 4 * (t % 4)
    return compas(y, Math.floor(t / 4) % y.compases.length)
      .filter((z) => z.p >= de && z.p < de + 4)
      .map(({ p, d, ...z }) => ({ ...z, t: (p - de) / 4, duracion: (d * 15 * 0.95) / y.bpm }))
  },
})
/** Lo mismo como un sonido, para textos y preguntas. */
export const suenaEmpujon = (acordes, { etiqueta = 'Escuchar', bpm = BPM_CASAS, mel, bateria } = {}) => ({
  etiqueta,
  bpm,
  compases: 1,
  tiempos: 4 * acordes.length,
  metro: 4,
  porTiempo: 4,
  groove: acordes.flatMap((_, c) => compas({ compases: acordes, mel, bateria }, c).map(({ p, d, ...z }) => ({ ...z, inicio: COMPAS * c + p, duracion: d }))),
})
/** Un V7 (u otro acorde) y a dónde va, sin batería. */
export const deAcordeA = (...acordes) => ({ etiqueta: acordes.join(' – '), notas: acordes.map((a) => [bajoDe(a), ...vocesDe(a)]), intervalo: 1.1, duracion: 1.05 })

// ——— De oído: ¿dónde está el empujón? ———

/** null, o { que: 'sobra' | 'falta', en: compás }: primero lo que sobra. */
export function fallaEmpujon(es, con) {
  const sobra = con.find((c) => !es.includes(c))
  if (sobra !== undefined) return { que: 'sobra', en: sobra }
  const falta = es.find((c) => !con.includes(c))
  return falta === undefined ? null : { que: 'falta', en: falta }
}

// ——— Una nota basta (P15) ———

/** Los acordes de séptima de Do mayor que se vuelven empujón moviendo una sola nota. */
export const CASI = { Am7: ['A3', 'C4', 'E4', 'G4'], Dm7: ['D4', 'F4', 'A4', 'C5'], Em7: ['E4', 'G4', 'B4', 'D5'], Cmaj7: ['C4', 'E4', 'G4', 'B4'] }
const TIPO = { '3,7,10': 'm7', '4,7,10': '7', '4,7,11': 'maj7', '3,6,10': 'm7♭5', '3,7,11': 'm(maj7)', '3,7,9': 'm6', '4,6,11': 'maj7♭5', '4,8,11': 'maj7♯5', '3,8,10': 'm7♯5' }
/** Las notas con una movida: mueve { cual, d } (d: 1 sube, −1 baja medio tono), o null. */
export const conNota = (acorde, mueve) => CASI[acorde].map((n, i) => (mueve && i === mueve.cual && mueve.d ? Note.transpose(n, mueve.d > 0 ? '1A' : '-1A') : n))
/** Su cifrado, o null si ya es otra cosa (se movió la fundamental). */
export function cifraNota(acorde, mueve) {
  if (mueve?.cual === 0 && mueve.d) return null
  const [raiz, ...otras] = conNota(acorde, mueve)
  const tipo = TIPO[otras.map((n) => midi(n) - midi(raiz)).join()]
  return tipo ? acorde[0] + tipo : null
}
/** La única nota que lo vuelve el V7 de `a`: { cual, d }. */
export function laNota(acorde, a) {
  for (let cual = 0; cual < 4; cual++) for (const d of [1, -1]) if (cifraNota(acorde, { cual, d }) === EMPUJA[a]) return { cual, d }
  return null
}
/** Ese acorde y el que sigue. */
export const suenaNota = (acorde, mueve, a) => {
  const notas = conNota(acorde, mueve)
  return { etiqueta: 'Escuchar', notas: [[Note.transpose(notas[0], midi(notas[0]) > 59 ? '-15P' : '-8P'), ...notas], [bajoDe(a), ...ACORDES[a]]], intervalo: 1.1, duracion: 1.05 }
}

// ——— La melodía también sube (R23 al revés) ———

/** El acorde que suena bajo la nota `i` (dos por compás). */
const mitad = (acordes, i) => {
  const a = acordes[Math.floor(i / 2)]
  return Array.isArray(a) ? a[i % 2] : a
}
/** Las notas de la melodía que chocan: su acorde trae esa misma letra medio tono ARRIBA. */
export const chocanArriba = ({ acordes, mel }) => mel.map((n, i) => vocesDe(mitad(acordes, i)).some((x) => x[0] === n[0] && (midi(x) - midi(n) + 120) % 12 === 1))
/** La nota nueva que trae un V7: 'Do♯' en A7. */
export const notaNueva = (v7) => nom(v7 === 'C7' ? 'Bb4' : V7[v7][0])
export const melodiaSube = (mel, arriba) => mel.map((n, i) => [8 * i, 7, arriba[i] ? subir(n) : n])

// ——— Tu empujón ———

/** Lo guardado (localStorage) → { loop, con }, o null si no sirve. */
export const limpiarEmpujon = (x) =>
  x && Object.hasOwn(LOOPS_CASAS, x.loop) && Array.isArray(x.con) && x.con.length && x.con.every((c) => Number.isInteger(c) && c >= 0 && c < 4) ? { loop: x.loop, con: [...new Set(x.con)].sort() } : null

// ——— El nivel 9 de Funciones: ¿A quién empujó? ———

/** A cada respuesta, el grado al que llega; «nadie» = ninguno. */
export const A_QUIEN = { 'V7/ii': 'ii', 'V7/IV': 'IV', 'V7/V': 'V', 'V7/vi': 'vi' }
export const RESPUESTAS_EMPUJON = [...Object.keys(A_QUIEN), 'nadie']
/** El V7 de un grado de la mayor de `tonica`: dominanteDe('C4', 'ii') → { raiz, notas, cifrado: 'A7' }. */
export function dominanteDe(tonica, grado) {
  const raiz = Note.transpose(acordeDeGrado(tonica, grado).raiz, '5P')
  return { raiz, notas: triada(raiz, 'dom7'), cifrado: cifrado(raiz, 'dom7') }
}
/** Dos frases para cada uno: `null` = el empujón, justo antes de a quien empuja. */
const FRASES = {
  'V7/ii': [['IV', 'I', null, 'ii'], ['V', null, 'ii', 'IV']],
  'V7/IV': [['vi', 'V', null, 'IV'], ['ii', null, 'IV', 'V']],
  'V7/V': [['IV', null, 'V', 'I'], ['vi', 'IV', null, 'V']],
  'V7/vi': [['ii', 'V', null, 'vi'], ['IV', null, 'vi', 'V']],
}
/** El acorde de casa que va ahí cuando nadie empuja: casi las mismas notas. */
const SIN_EMPUJAR = { 'V7/ii': 'vi', 'V7/IV': 'iii', 'V7/V': 'ii', 'V7/vi': 'iii' }
export const fraseDeEmpujon = (id, cual, empuja = true) => FRASES[id][cual].map((g) => g ?? (empuja ? id : SIN_EMPUJAR[id]))
