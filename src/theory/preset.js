// DE LA IDEA AL PRESET (P3.13; propuesta aprobada: https://claude.ai/artifact/56m7L9MMSpFY8GSaGo8UNR): un sonido como cuatro respuestas
// —de qué está hecho, cómo entra y se va, qué tan claro es y qué se mueve— y una perilla que mueve tres cosas a la vez. Sin navegador.
//
// Unas `cartas` son { onda, forma, brillo, mueve }. `sonidoDe(cartas)` las vuelve un sonido del Sintetizador (theory/sinte.js), que es lo que
// se guarda; `ondaDe(cartas)`, la `onda` que suena en la lección, siempre igual de fuerte.
import { corteDe, efectosDe, girar } from './macro.js'
import { limpiarSonido, ondaSinte } from './sinte.js'

const BPM = 100
export const TIEMPO_PRESET = 60 / BPM

const pulsa = { hz: 2 / TIEMPO_PRESET, aTempo: false }
/** Cada pregunta, sus respuestas en el orden en que salen al tocar, y lo que cada una cambia. */
export const CARTAS = {
  onda: {
    pregunta: '¿De qué está hecho?',
    corta: 'La onda',
    pista: '¿Zumba, suena hueco o suena a metal?',
    opciones: {
      sierra: ['Sierra', { forma: 'sierra' }],
      cuadrada: ['Cuadrada', { forma: 'cuadrada' }],
      campana: ['Campana (FM)', { forma: 'seno', fm: { r: 3.5, cant: 0.35 } }],
    },
  },
  forma: {
    pregunta: '¿Cómo entra y se va?',
    corta: 'La forma',
    pista: 'Fíjate en cómo **empieza** cada nota.',
    opciones: {
      golpe: ['De golpe', { a: 0.003, d: 1, s: 0, r: 0.2 }],
      sostiene: ['Se sostiene', { a: 0.012, d: 0.1, s: 1, r: 0.16 }],
      lento: ['Entra lento', { a: 0.75, d: 0.3, s: 1, r: 0.6 }],
    },
  },
  brillo: {
    pregunta: '¿Qué tan claro es?',
    corta: 'El brillo',
    pista: '¿Está más **claro** o más **apagado** que el tuyo?',
    opciones: { oscuro: ['Oscuro', 420], medio: ['A medias', 1500], claro: ['Claro', 7500] },
  },
  mueve: {
    pregunta: '¿Qué se mueve?',
    corta: 'El movimiento',
    pista: 'Oye una nota larga: ¿algo va y viene?',
    opciones: {
      quieto: ['Nada', {}],
      tiembla: ['Tiembla el tono', { hz: 5.6, altura: 0.55, aTempo: false }],
      // Entra un poco más abierto que su carta y se va cerrando y abriendo: así también late el que está claro.
      late: ['Late el brillo', { ...pulsa, filtro: -2.6 }],
    },
  },
}
export const PARTES_CARTA = Object.keys(CARTAS)
export const valoresCarta = (que) => Object.keys(CARTAS[que].opciones)
export const nombreCarta = (que, valor) => CARTAS[que].opciones[valor][0]
export const siguienteCarta = (que, valor) => {
  const l = valoresCarta(que)
  return l[(l.indexOf(valor) + 1) % l.length]
}
/** Unas cartas escritas en corto: 'campana golpe claro quieto'. */
export const cartas = (texto) => Object.fromEntries(texto.split(' ').map((v, i) => [PARTES_CARTA[i], v]))
/** Las que no son iguales, en orden. */
export const distintas = (a, b) => PARTES_CARTA.filter((que) => a[que] !== b[que])

/** Las cartas como un sonido del Sintetizador. `otra` = lo demás (nombre, macro, espacio…). */
export function sonidoDe(c, otra = {}) {
  const [onda, env, corte, lfo] = PARTES_CARTA.map((que) => CARTAS[que].opciones[c[que]][1])
  return limpiarSonido({
    id: 'retrato',
    capas: [{ ...onda, octava: 0, nivel: 1, voces: 1 }],
    env,
    filtro: { tipo: 'bajos', corte: c.mueve === 'late' ? corte * 2 ** 0.7 : corte, reso: 0.08, pend: 12, sigue: 0.2 },
    lfo: { hz: 1, aTempo: false, ...lfo },
    frase: 'melodia',
    octava: 3,
    ...otra,
  })
}
/** La onda de un sonido, a la misma energía con cualquier brillo: que no se adivine por el volumen. */
const PAREJO = 0.8
export const pareja = (s) => {
  const { tope, ...onda } = ondaSinte(s)
  return { ...onda, filtro: { ...onda.filtro, igual: PAREJO } }
}
/** Lo que se apaga de golpe se oye más bajito que lo que se queda. */
export const ondaDe = (c) => ({ ...pareja(sonidoDe(c)), nivel: (c.forma === 'golpe' ? 1.5 : 1) * (c.mueve === 'late' ? 1.15 : 1) })

// --- Lo que se toca ---
const golpe = (nota, inicio, velocity) => ({ nota, inicio, duracion: 1, velocity })
const BEAT = [0, 16].flatMap((c) => [golpe('kick', c, 0.75), golpe('kick', c + 10, 0.6), golpe('snare', c + 4, 0.55), golpe('snare', c + 12, 0.55), ...[0, 2, 4, 6, 8, 10, 12, 14].map((x) => golpe('hat', c + x, 0.32))])
const LAm = ['A3', 'C4', 'E4']
const FA = ['A3', 'C4', 'F4']
/** Las frases, en semicorcheas: [nota, inicio, duración], siempre dos compases. */
const FRASES = {
  melodia: [['A3', 0, 7.2], ['C4', 8, 7.2], ['E4', 16, 7.2], ['D4', 24, 7.2]],
  grave: [['A1', 0, 7.2], ['C2', 8, 7.2], ['E2', 16, 7.2], ['D2', 24, 7.2]],
  aguda: [['A5', 0, 7.2], ['C6', 8, 7.2], ['E6', 16, 7.2], ['D6', 24, 7.2]],
  acordes: [[LAm, 0, 7.2], [LAm, 8, 7.2], [FA, 16, 7.2], [FA, 24, 7.2]],
  acordesGraves: [[['A1', 'C2', 'E2'], 0, 7.2], [['F1', 'A1', 'C2'], 8, 7.2], [['G1', 'B1', 'D2'], 16, 7.2], [['E1', 'G1', 'B1'], 24, 7.2]],
  rapida: [['A3', 0], ['C4', 2], ['E4', 4], ['D4', 6], ['C4', 8], ['E4', 10], ['G4', 12], ['E4', 14], ['A3', 16], ['C4', 18], ['E4', 20], ['A4', 22], ['G4', 24], ['E4', 26], ['D4', 28], ['C4', 30]].map((x) => [...x, 1.5]),
  // Acordes en corcheas: con la macro se oye cada paso del camino.
  pulso: Array.from({ length: 16 }, (_, i) => [i < 8 ? ['A2', ...LAm] : ['F2', ...FA], i * 2, 1.6]),
}
/** Una frase con esa onda. */
export function frasePreset(frase, onda, { beat = false, etiqueta, velocity = beat ? 0.55 : 0.8, efectos } = {}) {
  return {
    groove: [...FRASES[frase].map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity, inst: 'onda', onda })), ...(beat ? BEAT : [])],
    tiempos: 8,
    porTiempo: 4,
    bpm: BPM,
    compases: 1,
    ...(etiqueta ? { etiqueta } : {}),
    ...(efectos ? { efectos } : {}),
  }
}
/** Un sonido completo —su onda y su espacio— en una frase. */
export const oirSonido = (s, frase, opciones) => frasePreset(frase, pareja(s), { ...opciones, efectos: { melodia: efectosDe(s.espacio, TIEMPO_PRESET) } })

// --- Tu perilla (S44) ---
/** Los tres rieles de la lección: de oscuro a claro, de lejos a cerca, de limpio a sucio. */
export const RIELES = ['brillo', 'reverb', 'sucio']
export const rieles = (...l) => RIELES.map((que, i) => ({ que, de: l[i][0], a: l[i][1] }))
export const SUBE = rieles([0.15, 0.9], [0.9, 0.1], [0, 0.6])
/** El sonido de la perilla: una sierra que se apaga entre golpe y golpe. */
export const sonidoMacro = (lista, valor = 0.5) =>
  girar(
    limpiarSonido({ id: 'macro', capas: [{ forma: 'sierra', octava: 0, nivel: 1, voces: 2, sep: 12 }], env: { a: 0.006, d: 0.6, s: 0.25, r: 0.12 }, filtro: { tipo: 'bajos', corte: corteDe(0.5), pend: 12 }, macro: { valor, rieles: lista }, espacio: {}, frase: 'acordes', octava: 3 }),
    valor,
  )
/** «De lejos y oscuro a encima de ti»: el primer riel que no lo cuenta, o ninguno. */
const CUENTA = {
  brillo: ({ de, a }) => de <= 0.35 && a >= 0.65,
  reverb: ({ de, a }) => de >= 0.6 && a <= 0.3,
  sucio: ({ de, a }) => de <= 0.25 && a >= 0.45,
}
export const rielesMal = (lista) => lista.filter((r) => !CUENTA[r.que](r)).map((r) => r.que)

// --- Timbre, nivel 15 ---
const al = (l) => l[Math.floor(Math.random() * l.length)]
/** Un sonido al azar en el que cualquier cambio se alcanza a oír: dura lo suficiente y no está a oscuras. `alReves`: lo cambiado va primero. */
export const sonidoAzar = () => ({
  cartas: { onda: al(valoresCarta('onda')), forma: al(['sostiene', 'lento']), brillo: al(['medio', 'claro']), mueve: al(['quieto', 'quieto', 'tiembla', 'late']) },
  paso: al([1, 2]),
  alReves: Math.random() < 0.5,
})
/** El mismo sonido con una sola carta distinta: { que, antes, despues }. */
export function cambiaUna({ cartas: c, paso, alReves }, que) {
  const l = valoresCarta(que)
  const otra = { ...c, [que]: l[(l.indexOf(c[que]) + paso) % l.length] }
  return alReves ? { que, antes: otra, despues: c } : { que, antes: c, despues: otra }
}
