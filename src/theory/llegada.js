// ♭VI–♭VII–I Y TERCERA DE PICARDÍA (A4.4, propuesta aprobada: https://claude.ai/artifact/3B7af2quD6gRCUyyBNXVjc): dos finales que llegan a una casa mayor desde el lado menor.
// «La subida» (R24): una casa, dos acordes y la casa de arriba; la altura es el bajo. «La última casa» (R25): una canción menor que llega tres veces a casa.
// «La subida» es apodo nuestro: es la cadencia eólica, o «cadencia Mario» (https://viva.pressbooks.pub/openmusictheory/chapter/modal-schemas/).
import { Note } from 'tonal'
import { LOOPS_CASAS, MENOR, NUMERO, bajoDe, loopDe } from './prestamo.js'
import { midi } from './notas.js'

const COMPAS = 16 // semicorcheas
export const BPM_LLEGADA = 104

// ——— Los acordes: semitonos desde la casa ———

const INTERVALO = { 0: '1P', 2: '2M', 3: '3m', 5: '4P', 7: '5P', 8: '6m', 9: '6M', 10: '7m', 12: '8P' }
/** A dónde puede ir cada uno de los dos de en medio. */
export const PELDANOS = [3, 5, 7, 8, 10]
/** ¿Es menor? El iv, solo si la canción viene en menor; el ii y el vi solo salen en las preguntas. */
const esMenor = (s, deMenor) => s === 2 || s === 9 || (s === 5 && deMenor)
const NUM = { 0: 'I', 2: 'ii', 3: '♭III', 5: 'IV', 7: 'V', 8: '♭VI', 9: 'vi', 10: '♭VII', 12: 'I' }
export const numero = (s, menor = false) => (menor ? NUM[s].toLowerCase() : NUM[s])
const letra = (n) => Note.pitchClass(n).replace('b', '♭').replace('#', '♯')
export const cifra = (tonica, s, menor = false) => letra(Note.transpose(tonica, INTERVALO[s])) + (menor ? 'm' : '')
/** Sus tres notas, siempre cerca: se mueve lo justo. `menor`: true, false o 'dis'. */
const triada = (raiz, menor) =>
  [0, menor ? 3 : 4, menor === 'dis' ? 6 : 7].map((x) => {
    let m = raiz + x
    while (m > 72) m -= 12
    while (m < 61) m += 12
    return Note.fromMidi(m)
  })
/** La casa de abajo, en el bajo: entre Do2 y Si2. */
const grave = (tonica) => 36 + (midi(tonica) % 12)

/**
 * Los acordes de una llegada: [{ s, menor, cifra, num, de: semicorchea, dura }].
 *  - tonica: 'C4' · va: [semitonos, semitonos] · deMenor: la canción viene en menor · luz: la casa del final es mayor
 *  - loop: 'do' | 'pop' | 'noche': cuatro compases antes (siempre en Do), en lugar de la casa
 */
export function acordesDe({ tonica = 'C4', va, deMenor = false, luz = true, loop }) {
  const uno = (s, menor, de, dura) => ({ s, menor, cifra: cifra(tonica, s, menor), num: numero(s, menor), de, dura })
  const antes = loop
    ? loopEn(loop, deMenor).map((a, c) => ({ s: (midi(bajoDe(a)) + 12) % 12, menor: a.endsWith('°') ? 'dis' : a.endsWith('m'), cifra: a, num: NUMERO[a], de: COMPAS * c, dura: COMPAS }))
    : [uno(0, deMenor, 0, COMPAS)]
  const n = COMPAS * antes.length
  return [...antes, uno(va[0], esMenor(va[0], deMenor), n, 8), uno(va[1], esMenor(va[1], deMenor), n + 8, 8), uno(12, !luz, n + COMPAS, COMPAS)]
}
/** El loop en mayor, o cada acorde con el que está en su lugar en Do menor (theory/prestamo.js). El V se queda mayor: así empuja. */
export const loopEn = (id, deMenor) => LOOPS_CASAS[id].map((a) => (deMenor && a !== 'G' ? MENOR[a] : a))

const golpe = (nota, p) => ({ nota, p, d: 1, velocity: nota === 'kick' ? 0.6 : 0.35 })
/** Todo lo que suena en una llegada, en semicorcheas. */
function notasLlegada(x) {
  const l = acordesDe(x)
  const g = grave(x.tonica ?? 'C4')
  const fin = l.at(-1).de
  return l.flatMap(({ s, menor, de, dura }, i) => {
    const ultimo = i === l.length - 1
    const toques = ultimo ? [[0, 14]] : dura === 8 ? [[0, 3.4], [4, 3.4]] : [[0, 5], [6, 3.5], [10, 5]]
    const bajos = ultimo ? [[0, 14]] : dura === 8 ? [[0, 7]] : [[0, 9], [10, 5]]
    return [
      ...toques.map(([p, d]) => ({ nota: triada(60 + (g % 12) + s, menor), p: de + p, d, velocity: 0.42 })),
      ...bajos.map(([p, d]) => ({ nota: Note.fromMidi(g + s), p: de + p, d, velocity: 0.62 })),
      ...Array.from({ length: dura / 4 }, (_, k) => de + 4 * k).filter((p) => p <= fin).map((p) => golpe((p / 4) % 2 ? 'hat' : 'kick', p)),
    ]
  })
}

/** Para `useMotivo`: lo que se cambia entra en el siguiente tiempo. */
const conEventos = (notas, compases) => (x) => ({
  ...x,
  bpm: BPM_LLEGADA,
  compases: Array.from({ length: compases(x) }, (_, i) => i),
  eventos: (y, t) => {
    const de = 4 * (t % (4 * compases(y)))
    return notas(y)
      .filter((z) => z.p >= de && z.p < de + 4)
      .map(({ p, d, ...z }) => ({ ...z, t: (p - de) / 4, duracion: (d * 15 * 0.95) / BPM_LLEGADA }))
  },
})
/** Lo mismo como un sonido, para textos y preguntas. */
const conGroove = (notas, compases) => (x, etiqueta = 'Escuchar') => ({
  etiqueta,
  bpm: BPM_LLEGADA,
  compases: 1,
  tiempos: 4 * compases(x),
  metro: 4,
  porTiempo: 4,
  groove: notas(x).map(({ p, d, ...z }) => ({ ...z, inicio: p, duracion: d })),
})
const largo = (x) => (x.loop ? 6 : 3)
export const fraseLlegada = conEventos(notasLlegada, largo)
export const suenaLlegada = conGroove(notasLlegada, largo)
/** Qué columna del dibujo suena, con `x` en compases: 0 la salida (el último del loop), 1 y 2 los de en medio, 3 la casa. */
export function columnaEn(x, n) {
  const c = x - (n - 3)
  return c < 0 ? null : c < 1 ? 0 : c < 1.5 ? 1 : c < 2 ? 2 : 3
}

/** Las columnas que no van: [] si llega igual. */
export const fallaLlegada = (va, es) => [0, 1].filter((i) => va[i] !== es[i])
/** Cuánto se mueve el bajo: «↑1 tono», «↓½ tono», «igual». */
export function salto(a, b) {
  const x = Math.abs(b - a) / 2
  if (!x) return 'igual'
  const cuanto = x === 0.5 ? '½' : `${Math.floor(x)}${x % 1 ? '½' : ''}`
  return `${b < a ? '↓' : '↑'}${cuanto} ${x > 1 ? 'tonos' : 'tono'}`
}

// ——— Tu final ———

/** Cómo se llama lo que armaste. */
export function comoSeLlama({ va: [a, b], deMenor, luz }) {
  const llega = a === 8 && b === 10 ? 'La subida' : b === 7 ? 'Llega por V' : b === 5 ? `Llega por ${deMenor ? 'iv' : 'IV'}` : 'Tu propio camino'
  if (deMenor && luz) return `${llega}, y acaba en Picardía.`
  if (!deMenor && !luz) return `${llega}, y se apaga al final.`
  return `${llega}. Casa ${luz ? 'mayor' : 'menor'}.`
}
/** Lo guardado (localStorage) → { loop, va, deMenor, luz }, o null si no sirve. */
export const limpiarFinal = (x) =>
  x && Object.hasOwn(LOOPS_CASAS, x.loop) && Array.isArray(x.va) && x.va.length === 2 && x.va.every((s) => PELDANOS.includes(s))
    ? { loop: x.loop, va: [...x.va], deMenor: Boolean(x.deMenor), luz: Boolean(x.luz) }
    : null
export const finalNuevo = (loop) => ({ loop: loopDe(loop), va: [5, 7], deMenor: false, luz: true })

// ——— La última casa ———

/** Las tres frases, en Do menor: sus dos acordes (semitonos), la melodía (cuatro negras) y la nota larga de la casa, desde Do4. */
export const FRASES = [
  { ac: [5, 7], mel: [8, 5, 7, 11], fin: 12 },
  { ac: [8, 10], mel: [3, 8, 5, 10], fin: 7 },
  { ac: [5, 7], mel: [8, 5, 7, 2], fin: 0 },
]
/** Las últimas notas que se pueden elegir. */
export const VOCES = [0, 3, 4, 5, 7]
export const NOTA_VOZ = { 0: 'Do', 3: 'Mi♭', 4: 'Mi', 5: 'Fa', 7: 'Sol' }
/** ¿Esa nota descansa en esa casa? Solo las tres del acorde. */
export const cabe = (voz, mayor) => [0, mayor ? 4 : 3, 7].includes(voz)

/** luz: [bool] × 3, cuáles casas son mayores · voz: la última nota de la melodía */
function notasCasas({ luz, voz = 0 }) {
  return FRASES.flatMap(({ ac, mel, fin }, f) => {
    const de = 2 * COMPAS * f
    const ultima = f === FRASES.length - 1
    const tercera = Note.fromMidi(luz[f] ? 52 : 51)
    return [
      ...ac.flatMap((s, i) => [
        ...[0, 4].map((p) => ({ nota: triada(60 + s, s === 5).map((n) => (midi(n) > 67 ? Note.transpose(n, '-8P') : n)), p: de + 8 * i + p, d: 3.4, velocity: 0.38 })),
        { nota: Note.fromMidi(36 + s), p: de + 8 * i, d: 7, velocity: 0.6 },
      ]),
      ...mel.map((s, i) => ({ nota: Note.fromMidi(60 + s), p: de + 4 * i, d: 3.6, velocity: 0.8, inst: 'melodia' })),
      { nota: ['C3', 'G3', tercera, 'C4'], p: de + COMPAS, d: 13, velocity: 0.5 },
      { nota: 'C2', p: de + COMPAS, d: 13, velocity: 0.6 },
      { nota: Note.fromMidi(60 + (ultima ? voz : fin)), p: de + COMPAS, d: 12, velocity: 0.8, inst: 'melodia' },
      ...Array.from({ length: ultima ? 5 : 8 }, (_, k) => golpe(k % 2 ? 'hat' : 'kick', de + 4 * k)),
    ]
  })
}
const seis = () => 2 * FRASES.length
export const fraseCasas = conEventos(notasCasas, seis)
export const suenaCasas = conGroove(notasCasas, seis)
/** Qué suena, con `x` en compases: [frase, 0 y 1 sus acordes, 2 la casa]. */
export const enFrase = (x) => [Math.floor(x / 2), x % 2 < 0.5 ? 0 : x % 2 < 1 ? 1 : 2]
/** La frase que no va, o null. */
export function fallaCasas(luz, es) {
  const f = luz.findIndex((x, i) => x !== es[i])
  return f < 0 ? null : f
}

// ——— El nivel 8 de Funciones: ¿Cómo terminó? ———

export const FINALES = {
  autentica: { nombre: 'Auténtica', detalle: 'V → I', porque: 'el V empuja a casa' },
  plagal: { nombre: 'Plagal', detalle: 'IV → I', porque: 'vuelve sin prisa, como un amén' },
  subida: { nombre: 'La subida', detalle: '♭VI → ♭VII → I', porque: 'el bajo sube de tono en tono' },
  picardia: { nombre: 'Picardía', detalle: 'De menor a mayor', porque: 'venía en menor y la última casa se prendió' },
}
/** La misma frase con cada final. La Picardía llega por V o por iv: por la subida se confundiría con ella. */
export const FRASES_FINAL = [
  { autentica: ['I', 'vi', 'V', 'I'], plagal: ['I', 'vi', 'IV', 'I'], subida: ['I', '♭VI', '♭VII', 'I'], picardia: ['i', '♭VI', 'V', 'I'] },
  { autentica: ['I', 'IV', 'V', 'I'], plagal: ['I', 'V', 'IV', 'I'], subida: ['I', '♭VI', '♭VII', 'I'], picardia: ['i', 'iv', 'V', 'I'] },
  { autentica: ['I', 'ii', 'V', 'I'], plagal: ['I', 'iii', 'IV', 'I'], subida: ['I', '♭VI', '♭VII', 'I'], picardia: ['i', '♭VI', 'iv', 'I'] },
]
/** Los que se marcan en oro en la respuesta. */
export const ORO_FINAL = { autentica: [], plagal: [], subida: [1, 2], picardia: [3] }
