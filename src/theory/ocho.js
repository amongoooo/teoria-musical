// EL 808 QUE SE DISEÑA (P3.9; propuesta aprobada: https://claude.ai/artifact/37WcT2QhGUFD1gUPwGvUbA): un seno con cuatro decisiones.
// Las cuentas, sin navegador: las toca audio/ondas.js (con audio/sucio.js) y las dibuja components/Dibujo808.jsx.
//
//  - golpe: la nota empieza `semis` semitonos arriba y cae en `t` segundos (la `caida` de la P3.5)
//  - cola: lo que tarda en apagarse (el decay de la P3.4)
//  - sucio: 0–1; aplasta la onda DESPUÉS del volumen, así que lo fuerte se ensucia y lo suave pasa limpio
//  - glide: dos notas ligadas no vuelven a golpear: la altura se desliza
//
// En una `onda`: { sucio, sucioAntes, fase, desliza: { seg, notas: [[nota, segundos]…], dura }, muda }.
import { CAIDA, nivelEnv } from './envolvente.js'
import { alturaEn } from './mueve.js'

export const RANGO_808 = { semis: [0, 48], t: [0.01, 0.5], cola: [0.15, 3], sucio: [0, 1], glide: [0, 0.4] }
export const PIEZAS = { golpe: 'Golpe', cola: 'Cola', sucio: 'Suciedad' }

// --- La suciedad: la cinta de la P2.9, nota por nota ---
const fuerza = (c) => 0.3 * Math.exp(c * 4.2)
/** Lo que sale al ensuciar `x` (−1…1). */
export const ensucia = (c, x) => Math.tanh(fuerza(c) * x) / Math.tanh(fuerza(c))
/** La energía de una nota que se apaga hasta `s` (0–1: su sustain; 1 = no baja). */
function energia(c, s) {
  let suma = 0
  for (let i = 0; i < 40; i++) for (let j = 0; j < 32; j++) suma += ensucia(c, (s + (1 - s) * Math.exp((-CAIDA * i) / 40)) * Math.sin((j / 32) * 2 * Math.PI)) ** 2
  return suma
}
/** El volumen que deja la nota sucia tan fuerte como la limpia. */
export const iguala = (c, s = 0) => Math.sqrt(energia(0, s) / energia(c, s))

// --- La onda ---
/** Un 808 ({ semis, t, cola, sucio }) como `onda`. `otra` = lo demás (`fase`, `dedo`…). */
export const con808 = ({ semis, t, cola, sucio = 0 }, otra = {}) => ({
  forma: 'seno',
  canal: '808',
  nivel: 1.7,
  caida: { semis, t },
  env: { a: 0.002, d: cola, s: 0, r: 0.05 },
  sucio,
  ...otra,
})
/** De vuelta: lo que se dibuja de una onda. */
export const de808 = (v) => ({ ...v.caida, cola: v.env.d, sucio: v.sucio, antes: v.sucioAntes, dedo: v.dedo })
export const es808 = (v) => Boolean(v?.caida && v.env && v.sucio !== undefined)

/** El 808 de la lección y cómo queda sin cada pieza. */
export const ENTERO = { semis: 30, t: 0.07, cola: 1.5, sucio: 0.5 }
export const SIN = { golpe: { semis: 0 }, cola: { cola: 0.2 }, sucio: { sucio: 0 } }

/** Cómo suena, en una palabra. */
export const que808 = ({ semis, t, cola, sucio }) =>
  semis < 8 ? 'Un bajo' : t > 0.15 && semis >= 14 ? 'Un láser' : cola < 0.4 ? 'Un bombo' : sucio > 0.76 ? 'Un 808 roto' : sucio > 0.28 ? 'Un 808 sucio' : 'Un 808 limpio'

/** De la perilla (0–1) a lo que tarda en caer y a lo que dura el glide, y al revés. Abajo del todo, sin glide. */
const [T0, T1] = RANGO_808.t
export const TARDA = { en: (t) => Math.log(t / T0) / Math.log(T1 / T0), de: (p) => T0 * (T1 / T0) ** p }
const GLIDE_MAX = RANGO_808.glide[1]
export const GLIDE = { en: (g) => Math.sqrt(g / GLIDE_MAX), de: (p) => (p < 0.05 ? 0 : p ** 2 * GLIDE_MAX), texto: (g) => (g ? `${Math.round(g * 1000)} ms` : 'No') }

// --- El dibujo ---
/**
 * La onda de una nota: [[segundos, −1…1]…], con más puntos al principio. `vueltas` = las que se dibujan por segundo (de verdad son 110:
 * a escala real sería una mancha). `a` y `s` = el ataque y el sustain, para los sonidos que no se apagan (Sintetizador).
 */
export function trazo808({ semis, t, cola, sucio, antes = false, dedo = Infinity, a = 0, s = 0 }, hasta = 3, n = 1500, vueltas = 20) {
  const fin = Math.min(hasta, s > 0.01 ? hasta : a + cola * 1.15, dedo)
  let [fase, viejo] = [0, 0]
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = (i / n) ** 2 * fin
    fase += (x - viejo) * vueltas * 2 ** (alturaEn({ semis, t }, x) / 12)
    viejo = x
    const [vol, y] = [nivelEnv({ a, d: cola, s }, x), Math.sin(2 * Math.PI * fase)]
    return [x, antes ? vol * ensucia(sucio, y) : ensucia(sucio, vol * y)]
  })
}
/** Qué tan fuerte va la nota (0–1) `x` segundos después del golpe, ya ensuciada. */
export const fuerzaEn = ({ cola, sucio }, x) => ensucia(sucio, Math.exp((-CAIDA * x) / cola))

// --- Los beats ---
/** Las frases, en semicorcheas: `notas` [nota, inicio, duración]; `marca` = segundos hasta lo que viene después de la primera nota. */
const FRASES_808 = {
  trap: { bpm: 140, tiempos: 8, notas: [['A2', 0, 7], ['A2', 7, 4], ['C3', 11, 5], ['A2', 16, 7], ['G2', 23, 9]], bombo: [0, 7, 11, 16, 23], palmas: [8, 24] },
  // Un golpe por compás: aquí se oye si la cola alcanza.
  lento: { bpm: 110, tiempos: 8, notas: [['A2', 0, 16], ['F2', 16, 16]], bombo: [0, 16], palmas: [8, 24] },
  // El segundo bombo cae solo, encima de la cola.
  encima: { bpm: 140, tiempos: 4, notas: [['A2', 0, 15]], bombo: [0, 6], palmas: [8] },
}
const golpes = (nota, lista, velocity) => lista.map((inicio) => ({ nota, inicio, duracion: 1, velocity }))
/** Un beat con ese 808 (sin `bombo`, el 808 hace los dos trabajos). */
export function loop808(frase, onda, { bombo = true, vueltas = 1, etiqueta } = {}) {
  const f = FRASES_808[frase]
  return {
    groove: [
      ...f.notas.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: 0.8, inst: 'onda', onda })),
      ...(bombo ? golpes('kick', f.bombo, 0.55) : []),
      ...golpes('clap', f.palmas, 0.5),
      ...golpes('hat', Array.from({ length: f.tiempos * 2 }, (_, i) => i * 2), 0.3),
    ],
    tiempos: f.tiempos,
    porTiempo: 4,
    bpm: f.bpm,
    compases: vueltas,
    onda,
    ...(etiqueta ? { etiqueta } : {}),
  }
}
/** Lo que falta desde el 808 hasta el siguiente golpe del beat, en segundos: la línea del dibujo. */
export const SIGUIENTE = { lento: (16 * 60) / 110 / 4, encima: (6 * 60) / 140 / 4 }
/** Una nota sola. */
export const nota808Sola = (onda, { nota = 'A2', duracion = 1.6, etiqueta } = {}) => ({ notas: [nota], modo: 'acorde', duracion, onda, ...(etiqueta ? { etiqueta } : {}) })
/** Cuatro golpes iguales, cada uno con la onda en su punto de la vuelta y sin nada de ataque, que es cuando truena. */
export const cuatroGolpes = (sonido, fases, etiqueta) => ({
  etiqueta,
  groove: fases.map((fase, i) => ({ nota: 'A2', inicio: i * 4, duracion: 4, velocity: 0.8, inst: 'onda', onda: con808(sonido, { fase, env: { a: 0.0003, d: sonido.cola, s: 0, r: 0.05 } }) })),
  tiempos: 4,
  porTiempo: 4,
  bpm: 110,
  compases: 1,
})

// --- Las uniones (S34) ---
export const BPM_UNIR = 108
export const NOTAS_UNIR = [['A2', 0, 6], ['C3', 6, 4], ['A2', 10, 3], ['E2', 13, 3]]
/** Lo que tarda en llegar a la otra nota, en segundos. */
export const GLIDES = [
  ['Chicle', 0.3],
  ['Normal', 0.12],
  ['Casi nada', 0.02],
]
const DE_UNIR = { semis: 26, t: 0.06, cola: 2.6, sucio: 0.45 }
const PASO_UNIR = 60 / BPM_UNIR / 4
/** La onda de cada nota: la primera de una fila ligada las trae a todas (se desliza por ellas) y las demás callan. */
export function ondasUnidas(uniones, seg = 0.14) {
  return NOTAS_UNIR.map(([, inicio, largo], i) => {
    if (i && uniones[i - 1]) return con808(DE_UNIR, { muda: true, desliza: null })
    const notas = []
    let fin = inicio + largo
    for (let j = i + 1; j < NOTAS_UNIR.length && uniones[j - 1]; j++) {
      const [nota, k, l] = NOTAS_UNIR[j]
      notas.push([nota, (k - inicio) * PASO_UNIR])
      fin = k + l
    }
    return con808(DE_UNIR, { muda: false, desliza: { seg, notas, dura: (fin - inicio - 0.6) * PASO_UNIR } })
  })
}
export const loopUnidas = (ondas) => ({
  groove: [
    ...NOTAS_UNIR.map(([nota, inicio, duracion], i) => ({ nota, inicio, duracion, velocity: 0.8, inst: 'onda', onda: ondas[i] })),
    ...golpes('clap', [8], 0.4),
    ...golpes('hat', [0, 2, 4, 6, 8, 10, 12, 14], 0.25),
  ],
  tiempos: 4,
  porTiempo: 4,
  bpm: BPM_UNIR,
  compases: 1,
})
/** Las uniones que no son: [índices]. */
export const unionesMal = (tuyas, meta) => meta.flatMap((x, i) => (Boolean(tuyas[i]) === Boolean(x) ? [] : [i]))

// --- Lo que se comprueba ---
export const FALLAS_808 = {
  // Un golpe por compás: al llegar el último tiempo todavía se tiene que oír.
  alcanza: ({ cola }) => (cola < 2.2 ? 'corta' : null),
  // Más sucio, más largo: lo que se mueve es la cola.
  tapa: (o) => (o.sucio < 0.55 ? 'limpio' : fuerzaEn(o, SIGUIENTE.encima) > 0.3 ? 'larga' : o.cola < 0.4 ? 'bombo' : null),
}
/** S7: en qué se aleja más el tuyo del original, o null = igual. */
export function fallaIgualar808(tuyo, original) {
  const razon = (k, x) => Math.log(tuyo[k] / original[k]) / Math.log(x)
  const lista = [
    ['golpeMas', 'golpeMenos', (tuyo.semis - original.semis) / 11],
    ['tardaMas', 'tardaMenos', razon('t', 2.4)],
    ['colaMas', 'colaMenos', razon('cola', 1.6)],
    ['sucioMas', 'sucioMenos', (tuyo.sucio - original.sucio) / 0.2],
  ].sort((a, b) => Math.abs(b[2]) - Math.abs(a[2]))
  const [mas, menos, x] = lista[0]
  return Math.abs(x) <= 1 ? null : x > 0 ? mas : menos
}
