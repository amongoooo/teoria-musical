// SATURACIÓN Y DISTORSIÓN (P2.9; propuesta aprobada: https://claude.ai/artifact/MAieeFGdeUt81c97faC1CB): las cuentas del
// efecto `color` (audio/color.js), sin navegador: las CURVAS (lo que entra → lo que sale), los ARMÓNICOS que agregan, los
// loops de los ejemplos y cómo se IGUALA EL VOLUMEN. Lo comparten la lección 14.9, el dibujo (components/DibujoColor.jsx) y
// el nivel 7 del modo Dinámica (theory/oidoDinamica.js).
//
// El Mix va DENTRO de la curva, muestra a muestra: lo seco y lo saturado nunca se desfasan ni se cancelan.
// El volumen se iguala sin medir en vivo: el efecto no tiene memoria, así que su volumen de salida solo depende de
// CUÁNTO TIEMPO pasa el sonido en cada altura. Ese PERFIL de cada fuente (theory/colorCalibrado.js, generado por
// scripts/calibrar-color.mjs) alcanza para calcular la ganancia exacta de cualquier ajuste.
import { BPM_DINAMICA, COMPAS_BOOMBAP, FUENTES_DINAMICA, loopDinamica } from './dinamica.js'
import { PERFILES } from './colorCalibrado.js'

/** Los colores: su nombre y qué hace su curva. */
export const FORMAS_COLOR = { cinta: 'Cinta', tubo: 'Tubo', clipper: 'Clipper', bits: 'Bits' }

/** El efecto (con sus valores por defecto). `perfil` = la fuente que entra, para igualar el volumen. */
export const color = (v = {}) => ({ tipo: 'color', forma: 'cinta', cantidad: 0.5, mezcla: 1, ...v })

/** El «celular»: su bocina casi no da nada debajo de ~300 Hz (24 dB/oct). */
export const CORTE_CELULAR = 300
export const celular = () => ({ tipo: 'filtro', modo: 'highpass', frecuencia: CORTE_CELULAR })

const db = (x) => 20 * Math.log10(Math.max(x, 1e-9))
const lineal = (d) => Math.pow(10, d / 20)
/** La altura (0–1) a la que se lleva el pico de la fuente antes de la curva. */
const PICO = 0.9
const SESGO = 0.5

/** Lo que sale de la curva para `x` (−1…1), con el Mix ya puesto. */
export function curvaColor(v, x) {
  const m = v.mezcla ?? 1
  return (1 - m) * x + m * saturar(v, x)
}

function saturar({ forma = 'cinta', cantidad = 0.5, umbral, bits = 16 }, x) {
  if (forma === 'bits') {
    const q = Math.pow(2, bits - 1)
    return Math.round(x * q) / q
  }
  if (forma === 'clipper') {
    if (umbral !== undefined) {
      const t = lineal(umbral)
      return Math.max(-t, Math.min(t, x))
    }
    return Math.max(-1, Math.min(1, Math.exp(cantidad * 3) * x))
  }
  const k = 0.3 * Math.exp(cantidad * 4.2)
  if (forma === 'tubo') return (Math.tanh(k * x + SESGO) - Math.tanh(SESGO)) / (Math.tanh(k + SESGO) - Math.tanh(SESGO))
  return Math.tanh(k * x) / Math.tanh(k)
}

/** Cuánto se sube la fuente antes de la curva: su pico a 0,9 (con `umbral` en dB no se toca: el umbral es el del medidor). */
export function preColor(v) {
  const p = PERFILES[v.perfil]
  return p && v.umbral === undefined ? PICO / p.pico : 1
}

/** La ganancia (lineal) de salida que deja el efecto con el mismo volumen (RMS) que lo seco; 1 si no hay perfil. */
export function gananciaColor(v) {
  const p = PERFILES[v.perfil]
  if (!p || v.umbral !== undefined) return 1
  const pre = preColor(v)
  let peso = 0
  let entra = 0
  let media = 0
  let sale = 0
  for (const [x, w] of p.h) {
    const y = curvaColor(v, x * pre)
    peso += w
    entra += w * x * x
    media += w * y
    sale += w * y * y
  }
  // Lo que se corre de cero (el tubo) se quita después de la curva: no cuenta.
  const potencia = sale / peso - (media / peso) ** 2
  return potencia > 1e-12 ? Math.sqrt(entra / peso / potencia) : 1
}

/**
 * Los armónicos que salen de un tono puro que pega a `amplitud`: [1.º, 2.º, …] en amplitud, el 1.º = 1.
 * (El 1.º es el tono; los demás los agrega la curva.)
 */
export function armonicos(v, { amplitud = PICO, cuantos = 8 } = {}) {
  const N = 512
  const y = Array.from({ length: N }, (_, i) => curvaColor(v, amplitud * Math.sin((2 * Math.PI * i) / N)))
  const nivel = Array.from({ length: cuantos }, (_, j) => {
    const k = j + 1
    let re = 0
    let im = 0
    for (let i = 0; i < N; i++) {
      re += y[i] * Math.cos((2 * Math.PI * k * i) / N)
      im += y[i] * Math.sin((2 * Math.PI * k * i) / N)
    }
    return Math.hypot(re, im)
  })
  return nivel.map((a) => a / nivel[0])
}

/** El piso del dibujo de los armónicos (dB debajo del 1.º). */
export const PISO_ARMONICOS = -50
/** La altura (0–1) de la barra de un armónico. */
export const altoArmonico = (a) => Math.max(0, Math.min(1, 1 - db(a) / PISO_ARMONICOS))

/** Los semitonos de cada armónico sobre el 1.º (redondeados a la tecla más cercana). */
export const SEMITONOS_ARMONICO = [0, 12, 19, 24, 28, 31, 34, 36]
/** Sus nombres cuando el 1.º es Do. */
export const NOTAS_ARMONICO = ['Do', 'Do', 'Sol', 'Do', 'Mi', 'Sol', 'Si♭', 'Do']

/** Un sonido hecho de tonos puros: `parciales` = { n (armónico), nivel, desde (s) }. */
export const tonos = (base, parciales, { duracion = 1.4, etiqueta } = {}) => ({ tonos: { base, parciales, duracion }, ...(etiqueta ? { etiqueta } : {}) })

// ---------------------------------------------------------------------------
// Los loops (1 compás a 90 BPM). Sin piano: todo sintetizado, así suena siempre igual de fuerte.
// ---------------------------------------------------------------------------

/** Un 808 LIMPIO: casi un tono puro, sin el poquito de saturación que siempre lleva la voz del 808. */
export const LINEA_LIMPIA = [
  ['A1', 0, 6],
  ['A1', 7, 3],
  ['C2', 10, 3],
  ['G1', 13, 3],
].map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: 0.45, inst: '808', limpio: true }))

const bajar = (lista, k) => lista.map((e) => ({ ...e, velocity: e.velocity * k }))
const sinte = (lista, velocity) => lista.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity, inst: 'melodia' }))

export const FUENTES_COLOR = {
  808: LINEA_LIMPIA,
  bateria: COMPAS_BOOMBAP,
  // El beat del modo Dinámica (batería y 808).
  beat: FUENTES_DINAMICA.beat,
  // La batería bajita con el 808 limpio encima: para oír si el 808 se pierde.
  con808: [...bajar(COMPAS_BOOMBAP, 0.6), ...LINEA_LIMPIA],
  melodia: sinte([['A4', 0, 3], ['C5', 3, 3], ['E5', 6, 2], ['D5', 8, 3], ['C5', 11, 2], ['A4', 13, 3]], 0.7),
  quinta: sinte([[['A2', 'E3'], 0, 6], [['A2', 'E3'], 8, 6]], 0.7),
  acorde: sinte([[['A2', 'C#3', 'E3'], 0, 6], [['A2', 'C#3', 'E3'], 8, 6]], 0.7),
}

/** Un loop de FUENTES_COLOR como sonido (`efectos`, `etiqueta`, `vueltas`… como loopDinamica). */
export const loopColor = (fuente, opciones) => loopDinamica(FUENTES_COLOR[fuente], opciones)

/** La duración de una semicorchea (s). */
export const PASO_S = 60 / BPM_DINAMICA / 4
