// LOS MODOS (A4.1, propuesta aprobada: https://claude.ai/artifact/Lc8jzBJ2pMXVYaDhUooJkW): las mismas siete notas con otra casa.
// Un modo = el grado de la mayor donde vive su casa (0 jónico … 6 locrio). Lo usan «La casa» (R19), «Su lugar» (P14), el nivel 11 de Melodía en Oído y el Círculo de quintas.
import { Note } from 'tonal'
import { enTiempo } from './toques.js'
import { CIRCULO, escala, grado } from './escalas.js'
import { midi, nombre, notaDesdeMidi } from './notas.js'

export const MODOS = [
  { nombre: 'jónico', tonal: 'ionian', apodo: 'la escala mayor', mayor: true },
  { nombre: 'dórico', tonal: 'dorian', apodo: 'menor, con un paso distinto', mayor: false },
  { nombre: 'frigio', tonal: 'phrygian', apodo: 'menor, y empieza apretado', mayor: false },
  { nombre: 'lidio', tonal: 'lydian', apodo: 'mayor, y flota un poco', mayor: true },
  { nombre: 'mixolidio', tonal: 'mixolydian', apodo: 'mayor, y no llega del todo', mayor: true },
  { nombre: 'eólico', tonal: 'aeolian', apodo: 'la menor de siempre', mayor: false },
  { nombre: 'locrio', tonal: 'locrian', apodo: 'casi nunca es casa', mayor: false },
]
export const LOCRIO = 6
const DE_LA_MAYOR = ['T', 'T', 'S', 'T', 'T', 'T', 'S']
/** Los pasos de un modo: los de la mayor, empezados en otro punto. */
export const pasosDe = (i) => DE_LA_MAYOR.map((_, k) => DE_LA_MAYOR[(i + k) % 7])
/** La casa del modo `i` de una mayor, bien escrita: casaDe('Bb', 3) → 'Eb'. */
export const casaDe = (mayor, i) => grado(mayor, i + 1)
export const es = (n) => nombre(`${Note.pitchClass(n)}4`, { octava: false })
export const nombreModo = (mayor, i) => `${es(casaDe(mayor, i))} ${MODOS[i].nombre}`

// ——— En el círculo de quintas ———

/** Lugares desde la mayor (−1 = uno a la izquierda) → su modo, y al revés. */
const MODO_EN = { '-1': 3, 0: 0, 1: 4, 2: 1, 3: 5, 4: 2, 5: 6 }
export const LUGAR_DE = Object.fromEntries(Object.entries(MODO_EN).map(([d, i]) => [i, Number(d)]))
/** El modo que vive en la casilla `n` si las notas son de `mayor`; null si esa nota no es suya. */
export function modoEn(mayor, n) {
  const d = (CIRCULO.indexOf(n) - CIRCULO.indexOf(mayor) + 12) % 12
  return MODO_EN[d === 11 ? -1 : d] ?? null
}
/** La casilla donde vive el modo `i` de `mayor`. */
export const casillaDe = (mayor, i) => CIRCULO[(CIRCULO.indexOf(mayor) + LUGAR_DE[i] + 12) % 12]
/** La mayor cuyo modo `i` tiene su casa en la casilla `n`. */
export const mayorDe = (n, i) => CIRCULO[(CIRCULO.indexOf(n) - LUGAR_DE[i] + 12) % 12]
const CUENTA = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco']
export function dondeQueda(i) {
  const d = LUGAR_DE[i]
  if (!d) return 'en la mayor'
  return `${CUENTA[Math.abs(d)]} ${Math.abs(d) === 1 ? 'lugar' : 'lugares'} a la **${d < 0 ? 'izquierda' : 'derecha'}** de la mayor`
}

/** El modo de una octava, con la casa entre La♭3 y Sol4. */
export function escalaModo(mayor, i) {
  const casa = casaDe(mayor, i)
  return escala(`${casa}${midi(`${casa}4`) > 67 ? 3 : 4}`, MODOS[i].tonal)
}

// ——— La casa: teclas blancas contadas desde Do (28 = Do4) ———

const SEMIS = [0, 2, 4, 5, 7, 9, 11]
export const blanca = (d) => notaDesdeMidi(12 * Math.floor(d / 7) + SEMIS[d % 7] + 12)
export const DO4 = 28
export const nomBlanca = (d) => nombre(blanca(DO4 + (d % 7)), { octava: false })
export const BPM_MODOS = 92
/** La melodía de la lección: [semicorchea, tecla, cuánto dura]. Nunca cambia. */
export const MEL = [[0, 30, 2], [2, 32, 2], [4, 33, 2], [6, 34, 2], [8, 32, 4], [12, 31, 2], [14, 30, 2], [16, 29, 2], [18, 31, 2], [20, 33, 2], [22, 32, 6], [28, 30, 4]]
/** La tuya de la M3.1 ({ acordes, notas }) en estas teclas. */
export const deTuya = ({ acordes, notas }) => ({ mel: notas.filter((z) => !z.callada).map(({ p, d, g }) => [2 * p, DO4 + g, 2 * d]), compases: acordes.length })
/** La escala desde la casa, de ida y vuelta, en dos compases. */
export const escalon = (casa, p) => DO4 + casa + (p < 16 ? p / 2 : 15 - p / 2)
const ESCALA = (casa) => Array.from({ length: 16 }, (_, k) => [2 * k, escalon(casa, 2 * k), 2])

/** Lo que suena en un compás, en semicorcheas: la melodía o la escala, y la casa debajo (`debajo`: 'todo' | 'bajo' | null; por defecto, todo). El locrio no lleva 5.ª: es corta. */
function compas({ mel, casa, debajo = 'todo', bateria = true, escala: enEscala }, c) {
  const [toda, esta] = enEscala ? [ESCALA(casa), c % 2] : [mel, c]
  return [
    ...(debajo === 'todo' ? [{ nota: [blanca(casa + 21), ...(casa === LOCRIO ? [] : [blanca(casa + 25)])], p: 0, d: 15, velocity: 0.42 }] : []),
    ...(debajo ? [0, 6, 10].map((p) => ({ nota: blanca(casa + 14), p, d: p ? 4 : 5, velocity: 0.6 })) : []),
    ...(bateria ? [0, 8].map((p) => ({ nota: 'kick', p, d: 2, velocity: 0.7 })) : []),
    ...(bateria ? [4, 12].map((p) => ({ nota: 'hat', p, d: 1, velocity: 0.4 })) : []),
    ...toda.filter(([p]) => Math.floor(p / 16) === esta).map(([p, g, d]) => ({ nota: blanca(g), p: p % 16, d, velocity: 0.8, inst: 'melodia' })),
  ].map((z) => ({ ms: 0, ...z }))
}
/** Para `useMotivo`: { mel, casa, compases?: cuántos }. */
export const fraseCasa = ({ compases = 2, ...x }) => ({ bpm: BPM_MODOS, ...x, compases: Array.from({ length: compases }, (_, i) => i), eventos: (y, k) => enTiempo(compas(y, Math.floor(k / 4) % y.compases.length), k % 4, y.bpm) })
/** Lo mismo como un sonido, para textos y preguntas. `sueltas`: teclas que suenan solas después, una por una, y dejan un compás. */
export function suenaCasa({ etiqueta = 'Escuchar', compases = 2, sueltas = [], ...x }) {
  const y = { mel: MEL, ...x }
  return {
    etiqueta,
    bpm: BPM_MODOS,
    compases: 1,
    tiempos: 4 * compases + (sueltas.length ? 2 + 2 * sueltas.length : 0),
    metro: 4,
    porTiempo: 4,
    groove: [
      ...Array.from({ length: compases }, (_, c) => compas(y, c).map(({ p, d, ms: _, ...z }) => ({ ...z, inicio: 16 * c + p, duracion: d }))).flat(),
      ...sueltas.map((g, i) => ({ nota: blanca(g), inicio: 16 * compases + 8 + 8 * i, duracion: 6, velocity: 0.8, inst: 'melodia' })),
    ],
  }
}
/** Un modo en cualquier tonalidad: su escala, ida y vuelta, con la casa abajo. */
export function suenaModo(mayor, i, etiqueta = 'Escuchar') {
  const l = escalaModo(mayor, i)
  const baja = (n, o) => notaDesdeMidi(midi(n) - 12 * o)
  return {
    etiqueta,
    bpm: 100,
    compases: 1,
    tiempos: 8,
    metro: 4,
    porTiempo: 2,
    groove: [
      ...[0, 8].map((inicio) => ({ nota: [baja(l[0], 2), baja(l[0], 1), ...(i === LOCRIO ? [] : [baja(l[4], 1)])], inicio, duracion: 8, velocity: 0.5 })),
      ...[...l, ...l.slice(0, -1).reverse()].map((nota, k) => ({ nota, inicio: k, duracion: k === 14 ? 2 : 1, velocity: 0.8, inst: 'melodia' })),
    ],
  }
}

/** Qué falla al buscar una casa: null, o si la buena queda más arriba. */
export const fallaCasa = ({ es: buena }, casa) => (casa === buena ? null : { arriba: buena > casa })
/** Tu casa guardada (0–6), o null si no sirve. */
export const limpiarCasa = (x) => (Number.isInteger(x?.casa) && x.casa >= 0 && x.casa < 7 ? { casa: x.casa, tuya: Boolean(x.tuya) } : null)
