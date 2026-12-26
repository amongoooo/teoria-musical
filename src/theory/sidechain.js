// EL SIDECHAIN (P2.10; propuesta aprobada: https://claude.ai/artifact/X1Hct5c2Zy3PXHwigZBdy2): los loops de la lección y las
// cuentas para dibujar cómo se agacha un sonido con cada golpe de otro. Lo que suena está en el modo `llave` de
// audio/dinamicaFina.js (efecto `sidechain` de audio/efectos.js) y hace LA MISMA cuenta que `curvaRespira`.
// Sin dependencias del navegador: se prueba en node (docs/pruebas/sidechain.mjs).
import { FRASE_VOZ } from './dinamicaFina.js'
import { SEMICORCHEAS, con808 } from './rack.js'

export const BPM_HOUSE = 120
export const BPM_TRAP = 140

/** El pico del bombo de los loops de esta lección en su canal (dB), medido: de ahí sale cuánto baja un umbral. */
export const PICO_BOMBO = -4

/** El efecto con sus valores por defecto. Con `baja`, siempre baja eso; con `umbral` y `ratio`, según la fuerza del golpe. */
export const sidechain = (v = {}) => ({ tipo: 'sidechain', canal: 'bombo', ataque: 0.005, release: 0.4, ...v })

/** Cuánto baja (dB) con cada golpe del bombo. */
export const reduccionSidechain = ({ baja, umbral = -24, ratio = 4 }) => baja ?? Math.max(0, (PICO_BOMBO - umbral) * (1 - 1 / ratio))

/** Lo que dura uno de los 16 pasos (s). */
export const pasoS = (bpm) => 60 / bpm / 4

/** Los pasos (0–15) en los que pega el bombo de un sonido. */
export const golpesDe = (fuente) => fuente.groove.filter((e) => e.nota === 'kick').map((e) => e.inicio)

/**
 * El volumen de lo agachado a lo largo del compás, en bucle: [{ x: 0–1, db: 0…−24 }]. En cada golpe baja en línea recta
 * (en dB) durante el ataque y vuelve con forma de curva durante el release.
 */
export function curvaRespira(valores, { golpes = [0, 4, 8, 12], bpm = BPM_HOUSE, pasos = 16, n = 320 } = {}) {
  const { ataque = 0.005, release = 0.4 } = valores
  const red = reduccionSidechain(valores)
  const S = pasoS(bpm)
  const C = pasos * S
  const orden = [...golpes].sort((a, b) => a - b)
  if (!orden.length) return [{ x: 0, db: 0 }, { x: 1, db: 0 }]
  // Dos vueltas: la segunda ya viene con lo que quedó de la primera.
  const todos = [0, 1].flatMap((v) => orden.map((g) => g * S + v * C))
  const forma = (dt, desde) => {
    if (dt < ataque) return desde + ((red - desde) * dt) / ataque
    const u = (dt - ataque) / release
    return u >= 1 ? 0 : red * (0.5 + 0.5 * Math.cos(Math.PI * u))
  }
  const desdes = []
  todos.forEach((t, i) => desdes.push(i ? forma(t - todos[i - 1], desdes[i - 1]) : 0))
  const en = (t) => {
    let i = todos.length - 1
    while (i >= 0 && todos[i] > t + 1e-9) i--
    return i < 0 ? 0 : forma(t - todos[i], desdes[i])
  }
  // Además de los puntos parejos, los de cada golpe (la bajada es más angosta que un punto).
  const xs = Array.from({ length: n + 1 }, (_, i) => (i / n) * C * 0.999999)
  for (const g of orden) xs.push(Math.max(0, g * S - 1e-6), g * S, Math.min(C * 0.999999, g * S + ataque))
  return xs.sort((a, b) => a - b).map((t) => ({ x: t / C, db: -en(C + t) }))
}

/**
 * Lo mismo con una llave que se sostiene (P4.4: la voz, con `sigue`): lo agachado se queda abajo durante cada tramo [desde, hasta] (en
 * pasos) y vuelve al terminar.
 */
export function curvaTramos(valores, { tramos, bpm, pasos = 32, n = 400 }) {
  const { ataque = 0.005, release = 0.4, baja: red = 0 } = valores
  const S = pasoS(bpm)
  const cada = (pasos * S) / n
  const puntos = []
  let [r, desde, t, dentro] = [0, 0, 1e9, false]
  // Dos vueltas: la segunda ya viene con lo que quedó de la primera.
  for (let i = 0; i <= 2 * n; i++) {
    const paso = ((i * cada) / S) % pasos
    const canta = tramos.some(([a, z]) => paso >= a && paso < z)
    if (canta && !dentro) [desde, t] = [r, 0]
    if (!canta && dentro) t = 0
    dentro = canta
    if (canta) r = desde + (red - desde) * Math.min(1, t / ataque)
    else r = t >= release ? 0 : red * (0.5 + 0.5 * Math.cos((Math.PI * t) / release))
    t += cada
    if (i >= n) puntos.push({ x: (i - n) / n, db: -r })
  }
  return puntos
}

/** La salida (dB) que deja un sonido parejo igual de fuerte agachándose que quieto (para no ganar por volumen). */
export function salidaIgual(valores, opciones) {
  const c = curvaRespira(valores, opciones)
  let suma = 0
  for (let i = 1; i < c.length; i++) suma += (c[i].x - c[i - 1].x) * Math.pow(10, (c[i].db + c[i - 1].db) / 20)
  return -10 * Math.log10(suma)
}

/** El hueco más corto entre dos golpes (s), en bucle. */
export function huecoS(golpes, bpm, pasos = 16) {
  const g = [...golpes].sort((a, b) => a - b)
  if (!g.length) return 0
  return Math.min(...g.map((k, i) => (g[(i + 1) % g.length] - k + pasos) % pasos || pasos)) * pasoS(bpm)
}

// ---------------------------------------------------------------------------
// Los loops (un compás de 16 pasos)
// ---------------------------------------------------------------------------

const g = (nota, inicio, velocity) => ({ nota, inicio, velocity })
const LAM7 = ['A2', 'A3', 'C4', 'E4', 'G4']
const FAMAJ7 = ['F2', 'A3', 'C4', 'E4', 'F4']
const PAD = [
  { nota: LAM7, inicio: 0, duracion: 8.4, velocity: 0.8, inst: 'pad' },
  { nota: FAMAJ7, inicio: 8, duracion: 8.4, velocity: 0.8, inst: 'pad' },
]
const BOMBOS = [0, 4, 8, 12].map((p) => g('kick', p, 0.8))
const RESTO_HOUSE = [g('clap', 4, 0.4), g('clap', 12, 0.4), ...[2, 6, 10, 14].map((p) => g('ohat', p, 0.4))]
/** Una nota larga por acorde: la melodía que se queda quieta. */
const NOTAS = [
  { nota: 'E5', inicio: 0, duracion: 8.2, velocity: 1, inst: 'melodia' },
  { nota: 'C5', inicio: 8, duracion: 8.2, velocity: 1, inst: 'melodia' },
]
const trap = con808(
  { kick: [0, 6, 10], clap: [8], hat: SEMICORCHEAS },
  [
    { nota: 'A1', paso: 0, pasos: 6 },
    { nota: 'A1', paso: 6, pasos: 4 },
    { nota: 'C2', paso: 10, pasos: 6 },
  ],
  { bpm: BPM_TRAP, saturado: true },
)

export const FUENTES_LLAVE = {
  house: { groove: [...BOMBOS, ...RESTO_HOUSE, ...PAD], tiempos: 4, bpm: BPM_HOUSE },
  /** Solo el bombo y los acordes. */
  duo: { groove: [...BOMBOS, ...PAD], tiempos: 4, bpm: BPM_HOUSE },
  /** Con la melodía sostenida encima. */
  melodia: { groove: [...BOMBOS, ...RESTO_HOUSE, ...PAD.map((e) => ({ ...e, velocity: 0.45 })), ...NOTAS], tiempos: 4, bpm: BPM_HOUSE },
  /** Trap: el 808 debajo de cada bombo. */
  trap: { groove: trap.groove.map((e) => (e.nota === 'kick' ? { ...e, velocity: 0.65 } : e)), tiempos: 4, bpm: BPM_TRAP },
  /** Un bajo limpio que no se corta nunca, debajo del bombo: ahí se oye el clic de un ataque en cero. */
  sub: { groove: [...BOMBOS, ...RESTO_HOUSE, { nota: 'A1', inicio: 2, duracion: 13.5, velocity: 0.6, inst: '808', limpio: true }], tiempos: 4, bpm: BPM_HOUSE },
  /** La voz sintética: dos compases con sus huecos. */
  voz: { groove: FRASE_VOZ, tiempos: 8, bpm: 90 },
}

/** Un loop como sonido de la app; `efectos` (por canal), `bus`, `solo`, `etiqueta`… pasan tal cual. */
export function loopLlave(fuente = 'house', { vueltas = fuente === 'voz' ? 1 : 2, ...resto } = {}) {
  return { ...FUENTES_LLAVE[fuente], porTiempo: 4, compases: vueltas, ...resto }
}
