// LOS ESPACIOS DE LA REVERB (P2.7 «Reverb»; propuesta aprobada: https://claude.ai/artifact/Y6GieAvbQzLjcoffgxkA23): sala,
// hall, plate y spring CALCULADOS (no grabados). Aquí solo la matemática (sin Tone, se prueba en node):
//  - `respuestaEspacio(lugar, decay, sr)` = lo que contesta ese lugar a un golpecito (su respuesta al impulso), en
//    estéreo: los PRIMEROS REBOTES (sueltos; dicen qué tan grande es) y la COLA (miles de rebotes juntos). audio/espacio.js
//    la mete en un convolver.
//  - `perfilEspacio(lugar, decay)` = lo mismo como alturas en el tiempo, para dibujarla (components/DibujoEspacio.jsx).
//  - los loops de la lección 14.7 y del modo Espacio (theory/oidoEspacio.js).
import { BPM_DINAMICA, LINEA_808 } from './dinamica.js'
import { FRASE_VOZ } from './dinamicaFina.js'

export const LUGARES = [
  { id: 'sala', nombre: 'Sala', detalle: 'corta y cercana', decay: 0.6 },
  { id: 'hall', nombre: 'Hall', detalle: 'grande, crece despacio', decay: 2.8 },
  { id: 'plate', nombre: 'Plate', detalle: 'densa y brillante', decay: 1.6 },
  { id: 'spring', nombre: 'Spring', detalle: 'el «boing» de un resorte', decay: 1.8 },
]
export const LUGAR = Object.fromEntries(LUGARES.map((l) => [l.id, l]))

/**
 * Cómo es cada lugar: `sube` = lo que tarda la cola en crecer (s), `espera` = cuándo empieza, `brillo` → `fin` = hasta qué
 * Hz llega al principio y al final (los agudos se apagan antes, como en un cuarto), `rebotes` = cuándo llegan los primeros
 * (s) y `fuerza` la de cada uno. `nivel`: ajuste medido para que los cuatro suenen igual de fuerte.
 */
const FORMAS = {
  sala: { sube: 0.012, espera: 0.01, brillo: 7000, fin: 2200, rebotes: [0.004, 0.009, 0.013, 0.019, 0.026, 0.034], fuerza: 5, nivel: 0.62 },
  hall: { sube: 0.09, espera: 0.03, brillo: 6000, fin: 1300, rebotes: [0.018, 0.029, 0.041, 0.057, 0.072, 0.09], fuerza: 3.3, nivel: 0.55 },
  plate: { sube: 0.001, espera: 0, brillo: 15000, fin: 6500, rebotes: [], fuerza: 0, nivel: 0.88 },
  spring: { nivel: 0.36 },
}

/** Ruido siempre igual (−1…1): el mismo lugar suena igual cada vez. */
function ruido(semilla) {
  let x = semilla
  return () => {
    x = (x * 16807) % 2147483647
    return x / 1073741823.5 - 1
  }
}
/** Cuánto queda a los `t` segundos: a los `decay` segundos bajó 60 dB. */
const apaga = (t, decay) => Math.exp((-6.91 * t) / decay)

/** El resorte: el sonido va y viene; en cada vuelta los agudos llegan más tarde (un «boing» que sube). */
function resorte(d, decay, sr, canal) {
  const vuelta = 0.043 + canal * 0.0021
  const r = ruido(11 + canal * 97)
  for (let k = 1; k < 90 && (k - 0.6) * vuelta * sr < d.length; k++) {
    const amp = (apaga(k * vuelta, decay) / Math.sqrt(1 + k * 0.6)) * (k % 2 ? 1 : -1)
    if (Math.abs(amp) < 2e-4) break
    const desde = Math.floor((k - 0.6) * vuelta * sr)
    const n = Math.floor(Math.min(0.16, 0.022 * k) * sr)
    let fase = 0
    for (let i = 0; i < n && desde + i < d.length; i++) {
      const p = i / n
      fase += (2 * Math.PI * (120 + 3600 * p * p)) / sr
      d[desde + i] += Math.sin(fase) * amp * Math.sin(Math.PI * p)
    }
  }
  for (let i = 0; i < d.length; i++) d[i] += r() * 0.02 * apaga(i / sr, decay)
}

/** La cola de un cuarto o una lámina: ruido que se apaga y se va oscureciendo. */
function cola(d, f, decay, sr, canal) {
  const r = ruido(11 + canal * 97)
  let y = 0
  for (let i = Math.floor(f.espera * sr); i < d.length; i++) {
    const t = i / sr - f.espera
    const hz = f.fin + (f.brillo - f.fin) * Math.exp((-3 * t) / decay)
    y += (1 - Math.exp((-2 * Math.PI * hz) / sr)) * (r() * apaga(t, decay) * (1 - Math.exp(-t / f.sube)) - y)
    d[i] = y
  }
}

/** Los primeros rebotes, sueltos (distintos en cada oído). */
function rebotes(d, f, sr, canal) {
  f.rebotes.forEach((t, k) => {
    const i = Math.floor((t + canal * 0.0013 * (k % 2 ? 1 : -1)) * sr)
    if (i > 0 && i < d.length) d[i] += f.fuerza * Math.pow(0.82, k) * (k % 2 ? -1 : 1)
  })
}

/**
 * La respuesta del lugar: [izquierda, derecha] (Float32Array). `parte`: 'todo' | 'rebotes' | 'cola' (L17: cada parte
 * sola, al mismo nivel que en el todo). La energía es siempre la misma: cambia el espacio y no el volumen.
 */
export function respuestaEspacio(lugar = 'sala', decay = 1, sr = 44100, parte = 'todo') {
  const f = FORMAS[lugar] ?? FORMAS.sala
  const n = Math.ceil(sr * Math.min(7, decay * 1.1 + 0.15))
  let energia = 0
  const canales = [0, 1].map((c) => {
    const tardia = new Float32Array(n)
    if (lugar === 'spring') resorte(tardia, decay, sr, c)
    else cola(tardia, f, decay, sr, c)
    const primeros = new Float32Array(n)
    if (f.rebotes) rebotes(primeros, f, sr, c)
    for (let i = 0; i < n; i++) energia += (tardia[i] + primeros[i]) ** 2
    if (parte === 'cola') return tardia
    if (parte === 'todo') for (let i = 0; i < n; i++) primeros[i] += tardia[i]
    return primeros
  })
  const k = f.nivel / Math.sqrt(energia / 2 || 1)
  const fin = Math.min(n, Math.floor(sr * 0.04))
  for (const d of canales) {
    // Los últimos 40 ms bajan a cero: sin clic al final.
    for (let i = 0; i < n; i++) d[i] *= k * (i >= n - fin ? (n - i) / fin : 1)
  }
  return canales
}

// ——— El dibujo ———

/** Hasta dónde llega el eje del tiempo (s). Va con raíz cuadrada: se ven los milisegundos y también los segundos. */
export const TIEMPO_MAX = 6.5
export const xTiempo = (t) => Math.sqrt(Math.max(0, t) / TIEMPO_MAX)
const tiempoX = (x) => x * x * TIEMPO_MAX
const SR_DIBUJO = 8000
const PISO_DB = -72

const perfiles = new Map()
const picos = (lugar, decay, parte) => {
  const clave = `${lugar}|${decay.toFixed(1)}|${parte}`
  if (!perfiles.has(clave)) {
    if (perfiles.size > 60) perfiles.clear()
    perfiles.set(clave, respuestaEspacio(lugar, Math.round(decay * 10) / 10 || 0.1, SR_DIBUJO, parte)[0])
  }
  return perfiles.get(clave)
}

/**
 * Las barras del dibujo: [{ x (0–1), alto (0–1) }] con `n` barras en todo el eje; empiezan tras `preDelay` (s). Cada una es
 * el pico de verdad de su pedacito de respuesta (en dB, de 0 a −72). `parte` como en `respuestaEspacio`.
 */
export function perfilEspacio(lugar, decay, { preDelay = 0, parte = 'todo', n = 70 } = {}) {
  const d = picos(lugar, decay, parte)
  const todo = parte === 'todo' ? d : picos(lugar, decay, 'todo')
  let tope = 1e-9
  for (const v of todo) tope = Math.max(tope, Math.abs(v))
  const barras = []
  for (let k = Math.ceil(xTiempo(preDelay) * n); k < n; k++) {
    const a = Math.max(0, Math.floor((tiempoX(k / n) - preDelay) * SR_DIBUJO))
    const b = Math.min(d.length, Math.max(a + 12, Math.floor((tiempoX((k + 1) / n) - preDelay) * SR_DIBUJO)))
    let m = 0
    for (let i = a; i < b; i++) m = Math.max(m, Math.abs(d[i]))
    const alto = m ? 1 - Math.min(1, (20 * Math.log10(m / tope)) / PISO_DB) : 0
    if (alto > 0.01) barras.push({ x: k / n, alto })
  }
  return barras
}

// ——— Los efectos y los loops ———

/** El efecto `espacio` con sus valores por defecto (audio/espacio.js). Tiempos en segundos. */
export const espacio = (lugar = 'sala', v = {}) => ({ tipo: 'espacio', lugar, decay: LUGAR[lugar].decay, preDelay: 0.02, corteGraves: 150, corteAgudos: 14000, mezcla: 0.35, ...v })

const g = (nota, inicio, velocity) => ({ nota, inicio, velocity: velocity * 0.7 })
const HATS = [[0, 0.8], [2, 0.3], [4, 0.6], [6, 0.25], [8, 0.8], [10, 0.35], [12, 0.6], [14, 0.4]].map(([p, v]) => g('hat', p, v))
const CAJA = [g('snare', 4, 1), g('snare', 12, 0.95)]
const BATERIA = [g('kick', 0, 1), g('kick', 7, 0.6), g('kick', 10, 0.9), ...CAJA, ...HATS]
/** Un compás de melodía con huecos (La menor pentatónica): en los huecos se oye la cola. */
const MELODIA = [['A4', 0, 2], ['C5', 3, 2], ['D5', 6, 1], ['E5', 8, 3]].map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: 0.75, inst: 'melodia' }))
const suave = (lista, k) => lista.map((e) => ({ ...e, velocity: e.velocity * k }))

export const FUENTES_ESPACIO = {
  // Un solo golpe de caja y silencio: la cola entera a la vista.
  golpe: { groove: [g('snare', 0, 1)], tiempos: 4 },
  caja: { groove: CAJA, tiempos: 4 },
  bateria: { groove: BATERIA, tiempos: 4 },
  melodia: { groove: MELODIA, tiempos: 4 },
  beat: { groove: [...suave(BATERIA, 0.75), ...LINEA_808, ...suave(MELODIA, 0.8)], tiempos: 4 },
  voz: { groove: FRASE_VOZ, tiempos: 8 },
}

/** Un loop como sonido de la app; `efectos`, `bus`, `etiqueta`, `cambio`… pasan tal cual. `vueltas` = cuántas veces. */
export function loopEspacio(fuente = 'bateria', { vueltas = fuente === 'voz' ? 1 : 2, ...resto } = {}) {
  return { ...FUENTES_ESPACIO[fuente], porTiempo: 4, bpm: BPM_DINAMICA, compases: vueltas, ...resto }
}

/** El `bus` de un sonido: una sola reverb a la que cada canal manda su parte (audio/efectos.js → ponerBus). */
export const busEspacio = (efecto, envios) => ({ efecto, envios })
