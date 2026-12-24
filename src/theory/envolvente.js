// LA ENVOLVENTE (P3.4; propuesta aprobada: https://claude.ai/artifact/WrjTkn3GrXFWRQbd9CvZwR): cómo entra, se queda y se va cada
// nota. Las cuentas, sin navegador: las toca audio/ondas.js y las dibuja components/DibujoEnvolvente.jsx con la misma función
// (`nivelEnv`), así lo que se ve es lo que suena.
//
// Cualquier `onda` (theory/ondas.js) puede llevar { env: { a, d, s, r } }: ataque, decay y release en segundos; sustain, 0–1.
//  - el ataque sube derecho; el decay y el release bajan de golpe al principio y despacio al final (como un tambor o una cuerda)
//  - `duracion` del evento = lo que dura el dedo en la tecla: el release suena después
import { LINEA } from './ondas.js'

export const PARTES = { a: 'Ataque', d: 'Decay', s: 'Sustain', r: 'Release' }
/** Lo que se puede arrastrar, en segundos. */
export const RANGO_ENV = { a: [0.001, 2], d: [0.02, 3], r: [0.005, 4] }
/** Una caída llega a su lugar (al 0,7 %) en el tiempo escrito. */
export const CAIDA = 5

const tope = (x) => Math.max(0, Math.min(1, x))
/** De segundos a 0–1 (lo que se ve y se gira) y al revés. El sustain ya va de 0 a 1. */
export const enPerilla = (k, v) => (k === 's' ? v : tope(Math.log(v / RANGO_ENV[k][0]) / Math.log(RANGO_ENV[k][1] / RANGO_ENV[k][0])))
export const dePerilla = (k, p) => (k === 's' ? tope(p) : RANGO_ENV[k][0] * (RANGO_ENV[k][1] / RANGO_ENV[k][0]) ** tope(p))

/** 1 ms · 350 ms · 1.2 s · 80 % */
export function textoEnv(k, v) {
  if (k === 's') return `${Math.round(v * 100)} %`
  if (v >= 0.995) return `${v.toFixed(1)} s`
  return `${v < 0.0995 ? Math.round(v * 1000) : Math.round(v * 100) * 10} ms`
}

/** El volumen (0–1) `x` segundos después de presionar, sin soltar. */
export function nivelEnv({ a, d, s }, x) {
  if (x <= 0) return 0
  return x < a ? x / a : s + (1 - s) * Math.exp((-CAIDA * (x - a)) / d)
}
/** El volumen `x` segundos después de presionar una tecla que se soltó a los `dura` segundos. */
export const nivelNota = (env, x, dura = Infinity) => (x <= dura ? nivelEnv(env, x) : nivelEnv(env, dura) * Math.exp((-CAIDA * (x - dura)) / env.r))
/** En qué parte va: 'a' | 'd' | 's' | 'r' | null (ya se fue). */
export function parteEn(env, x, dura = Infinity) {
  if (x > dura) return x < dura + env.r ? 'r' : null
  return x < env.a ? 'a' : x < env.a + env.d ? 'd' : 's'
}

// --- Sonidos ---
/** La onda de la lección: una sierra algo cerrada. Siempre la misma: lo único que cambia es la envolvente. */
export const conEnv = (env, otra = {}) => ({ forma: 'sierra', filtro: { corte: 3000, sigue: 0.5 }, ...otra, env })
/** Un bajo de seno que arranca con la onda arriba (como cuando un sinte no espera a que pase por cero): sin ataque, truena. */
export const bajoClic = (env) => ({ forma: 'seno', coseno: true, env })

const LAm = ['A3', 'C4', 'E4']
const SOL = ['G3', 'B3', 'D4']
const FA = ['F3', 'A3', 'C4']
/** Las frases, en semicorcheas a 90 BPM: [nota, inicio, duración del dedo]. */
export const FRASES = {
  linea: LINEA,
  // Acordes cortos con aire en medio: ahí se oye el release.
  golpes: [[LAm, 0, 3], [FA, 8, 3]],
  // Acordes que se sostienen: dejan un hueco de medio segundo antes del siguiente.
  acordes: [[LAm, 0, 5], [SOL, 8, 5]],
  // Tan rápida que un ataque largo nunca llega arriba.
  rapida: [['A4', 0, 1], ['C5', 2, 1], ['E5', 4, 1], ['D5', 6, 1], ['C5', 8, 1], ['E5', 10, 1], ['D5', 12, 1], ['B4', 14, 1]],
  rebote: [[LAm, 0, 2], [LAm, 3, 2], [LAm, 6, 2], [FA, 8, 2], [FA, 11, 2], [FA, 14, 2]],
  bajo: [['A2', 0, 3], ['A2', 4, 2], ['C3', 8, 3], ['G2', 12, 3]],
  // P3.5: notas graves que duran, para oír cómo se mueve algo dentro de cada una.
  grave: [['A2', 0, 4], ['C3', 5, 4], ['G2', 10, 5]],
  larga: [['A2', 0, 7.2], ['G2', 8, 7.2]],
  // Un pad que entra medio compás antes del beat (dos compases).
  amanecer: [[LAm, 0, 29]],
}
const BEAT = [
  ...[0, 7, 10].map((inicio) => ({ nota: 'kick', inicio, duracion: 1, velocity: 0.7 })),
  ...[4, 12].map((inicio) => ({ nota: 'snare', inicio, duracion: 1, velocity: 0.55 })),
  ...[0, 2, 4, 6, 8, 10, 12, 14].map((inicio) => ({ nota: 'hat', inicio, duracion: 1, velocity: 0.35 })),
]
/** Las frases que duran más de un compás, con su beat (dónde empieza). */
const LARGAS = { amanecer: { tiempos: 8, beat: [...BEAT, ...BEAT.filter((e) => e.inicio < 8).map((e) => ({ ...e, inicio: e.inicio + 16 }))].map((e) => ({ ...e, inicio: e.inicio + 8 })) } }
/** Una frase con esa onda, sola o sobre un beat. */
export const loopEnv = (frase, onda, { beat = false, vueltas = 1, etiqueta } = {}) => ({
  groove: [...FRASES[frase].map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: beat ? 0.6 : 0.8, inst: 'onda', onda })), ...(beat ? (LARGAS[frase]?.beat ?? BEAT) : [])],
  tiempos: LARGAS[frase]?.tiempos ?? 4,
  porTiempo: 4,
  bpm: 90,
  compases: vueltas,
  onda,
  ...(etiqueta ? { etiqueta } : {}),
})
/** Una nota (o un acorde) con esa envolvente: `duracion` = el dedo en la tecla. */
export const notaEnv = (env, { nota = 'A3', duracion = 1, etiqueta, ...otra } = {}) => ({ notas: [].concat(nota), modo: 'acorde', duracion, onda: conEnv(env, otra), ...(etiqueta ? { etiqueta } : {}) })

// --- Lo que se comprueba ---
const lejos = (x, y) => Math.log(x / y) / Math.log(1.8)
/** S7: cómo es el original frente al tuyo (lo que anda más lejos), o null = igual. `partes`: las que se mueven. */
export function fallaIgualar(tuyo, original, partes) {
  // [si el tuyo va de más, si va de menos]
  const nombres = { a: ['aPega', 'aEntra'], d: ['dRapido', 'dLento'], s: ['sBajo', 'sAlto'], r: ['rCorto', 'rLargo'], cant: ['cMenos', 'cMas'] }
  // `cant` (P3.5): la cantidad, en octavas.
  const TOLERA = { s: 0.15, cant: 0.8 }
  const lista = partes.map((k) => [k, TOLERA[k] ? (tuyo[k] - original[k]) / TOLERA[k] : lejos(tuyo[k], original[k])]).filter(([, x]) => Math.abs(x) > 1)
  if (!lista.length) return null
  const [k, x] = lista.sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]))[0]
  return nombres[k][x > 0 ? 0 : 1]
}
/** Los arreglos (S22): qué falla, o null. */
export const FALLAS = {
  // La nota corta dura 0,16 s: con este ataque pasa casi toda arriba.
  llega: ({ a }) => (a > 0.06 ? 'llega' : null),
  // El hueco entre acordes es de 0,5 s: que se apague ahí dentro, sin cortarse de golpe.
  enciman: ({ r }) => (r > 1 ? 'lodo' : r < 0.25 ? 'hueco' : null),
  pluck: ({ a, d, s, r }) => (a > 0.02 ? 'entra' : s > 0.2 || d > 0.8 ? 'sostiene' : r > 0.6 ? 'cola' : d < 0.07 ? 'corta' : null),
}
