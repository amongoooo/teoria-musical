// MEDIANTES CROMÁTICAS (A5.4, propuesta aprobada: https://claude.ai/artifact/QJiLZTVDX6J4Vg1jxkbcf2): saltar a un acorde del mismo tipo a 3 o 4 semitonos, con una nota en común.
// Los usan «Una se queda» (P17), «El viaje» (R32) y el nivel 12 de Funciones en Oído. «Cerca», «lejos» y «a otro mundo» son apodos nuestros de los tres grados del libro:
// https://viva.pressbooks.pub/openmusictheory/chapter/mediants/
import { Note } from 'tonal'
import { fraseCadena, voz } from './cadenas.js'
import { nombre, notaDesdeMidi } from './notas.js'

const mod = (x) => ((x % 12) + 12) % 12
export const SEMIS = { '': [0, 4, 7], m: [0, 3, 7] }
/** Los cuatro saltos. */
export const SALTOS = [3, 4, -4, -3]
const bonito = (pc) => pc.replace('#', '♯').replace('b', '♭')
const plano = (pc) => pc.replace('♯', '#').replace('♭', 'b')
const IV = ['1P', '2m', '2M', '3m', '3M', '4P', '4A', '5P']
// Raíces que nadie escribe así: se cambian por su otro nombre.
const RARAS = { '': { 'D#': 'Eb', 'G#': 'Ab', 'A#': 'Bb', 'Gb': 'F#', 'Cb': 'B', 'Fb': 'E', 'E#': 'F', 'B#': 'C' }, m: { Db: 'C#', Gb: 'F#', Cb: 'B', Fb: 'E', 'E#': 'F', 'B#': 'C', 'A#': 'Bb' } }

/** La raíz que queda a `d` semitonos (−7…7), escrita a una tercera si se puede: raizA('G', 4) → 'B'; raizA('A♭', -4) → 'E'. */
export function raizA(raiz, d, tipo = '') {
  let pc = Note.pitchClass(Note.transpose(plano(raiz), `${d < 0 ? '-' : ''}${d === -6 ? '5d' : IV[Math.abs(d)]}`))
  if (/##|bb/.test(pc)) pc = Note.simplify(pc)
  return bonito(RARAS[tipo][pc] ?? pc)
}
/** Las tres notas de un acorde, en español y con su letra: notasDe('A♭') → ['La♭', 'Do', 'Mi♭']. */
export const notasDe = (raiz, tipo = '') =>
  ['1P', tipo ? '3m' : '3M', '5P'].map((x) => {
    const n = Note.transpose(plano(raiz), x)
    return nombre(`${/##|bb/.test(n) ? Note.simplify(n) : n}4`, { octava: false })
  })
/** Qué notas no se mueven al deslizar el acorde `d` semitonos: [[lugar en el de antes, lugar en el nuevo]]. */
export const comunes = (d, tipo = '') => SEMIS[tipo].flatMap((a, i) => SEMIS[tipo].flatMap((b, j) => (a === b + d ? [[i, j]] : [])))

// ——— Una se queda (P17) ———

/** Cuánto se desliza: al explorar llega a la quinta, que también deja una quieta; en las rondas no, para que haya una sola respuesta. */
export const TOPE = 7
export const TOPE_RONDA = 6
/** Qué falla al buscar la que deja quieta la nota `fija` (su lugar, 0–2): null, o { que: 'ninguna' | 'otra' | 'lado', cual }. */
export function fallaQuieta(d, { va, fija, tipo = '' }) {
  if (d === va) return null
  const c = comunes(d, tipo)
  if (!c.length) return { que: 'ninguna' }
  return { que: c[0][0] === fija ? 'lado' : 'otra', cual: c[0][0] }
}
const desde = (pc, m) => m + mod(pc - m)
/** El acorde tal como se dibuja: se desliza entero. `croma`: la raíz del de origen; `d`: cuánto se movió. */
export function deslizado(croma, d, tipo = '') {
  const alto = 60 + croma - (croma > 6 ? 12 : 0) + d
  return [desde(croma + d, 40), ...SEMIS[tipo].map((s) => alto + s)].map(notaDesdeMidi)
}
export const suenaDeslizado = (raiz, ds, tipo = '') => ({ etiqueta: 'Escuchar', notas: ds.map((d) => deslizado(Note.chroma(plano(raiz)), d, tipo)), intervalo: 1.05, duracion: 1 })

// ——— El viaje (R32) ———

const MAYORES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
const MENORES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
export const cifra = (pc, tipo = '') => (tipo ? MENORES : MAYORES)[mod(pc)] + tipo
/** La nota que se queda de un acorde al otro, con la letra del primero. */
export function seQueda(a, b, tipo = '') {
  const d = mod(b - a)
  return notasDe((tipo ? MENORES : MAYORES)[mod(a)], tipo)[comunes(d > 6 ? d - 12 : d, tipo)[0][0]]
}
export const alcanza = (a, b) => [3, 4, 8, 9].includes(mod(b - a))
/** A cuáles se puede saltar en una ronda: sin repetir; a la salida, solo en el último salto si esa es la meta. */
export const puede = (ruta, i, { saltos, meta }) => ruta.length <= saltos && alcanza(ruta.at(-1), i) && (!ruta.includes(i) || (i === meta && ruta.length === saltos))
export const iguales = (ruta) => new Set(ruta.slice(1).map((b, i) => mod(b - ruta[i]))).size === 1
/** null, 'meta' o 'iguales'. */
export const fallaViaje = (ruta, { meta, mezcla }) => (ruta.at(-1) !== meta ? 'meta' : mezcla && iguales(ruta) ? 'iguales' : null)
/** Para `useMotivo`: un acorde por compás. */
export const fraseViaje = (ruta, tipo = '') => fraseCadena(ruta.map((pc) => cifra(pc, tipo)), { bpm: 112 })

export const LARGO = 4
/** Lo guardado (localStorage) → { tipo: 'mayor' | 'menor', ruta: [0–11] × 4 }, o null si no sirve. */
export const limpiarViaje = (x) =>
  x && ['mayor', 'menor'].includes(x.tipo) && Array.isArray(x.ruta) && x.ruta.length === LARGO && x.ruta.every((p, i) => Number.isInteger(p) && p >= 0 && p < 12 && (!i || alcanza(x.ruta[i - 1], p))) ? { tipo: x.tipo, ruta: [...x.ruta] } : null

// ——— El nivel 12 de Funciones: ¿Qué tan lejos saltó? ———

/** Cuántas notas se quedan, y los acordes de cada respuesta desde una tríada mayor: [intervalo de la raíz, tipo]. */
export const DISTANCIAS = {
  cerca: { nombre: 'Cerca', detalle: 'Se quedan 2 notas', son: [['3M', 'm'], ['6M', 'm']] },
  lejos: { nombre: 'Lejos', detalle: 'Se queda 1 nota', son: [['3m', ''], ['3M', ''], ['6m', ''], ['6M', '']] },
  otro: { nombre: 'A otro mundo', detalle: 'No se queda ninguna', son: [['3m', 'm'], ['6m', 'm']] },
}
/** La raíz de un salto desde una tónica: saltoA('C4', ['6m', '']) → 'A♭'. */
export function saltoA(tonica, [iv, tipo]) {
  const pc = Note.pitchClass(Note.transpose(Note.pitchClass(tonica), iv))
  const x = /##|bb/.test(pc) ? Note.simplify(pc) : pc
  return bonito(RARAS[tipo][x] ?? x)
}
/** Las notas del primero que también están en el segundo, en español. */
export function compartidas(a, ta, b, tb) {
  const cromas = (r, t) => SEMIS[t].map((s) => mod(Note.chroma(plano(r)) + s))
  return notasDe(a, ta).filter((_, i) => cromas(b, tb).includes(cromas(a, ta)[i]))
}
/** Un acorde con sus voces juntas: `giro` las corre a otra posición; `subir` cambia de octava (1: las voces; -1: todo). */
export function vocesSalto(acorde, { giro = 0, subir = 0 } = {}) {
  const v = voz(acorde)
  const piso = 59 + [0, 3, -3][giro]
  const arriba = v.notas.map((n) => desde(Note.chroma(n), piso)).sort((x, y) => x - y)
  return [Note.midi(v.bajo) + (subir < 0 ? 12 : 0), ...arriba.map((m) => m + (subir ? 12 : 0))].map(notaDesdeMidi)
}
