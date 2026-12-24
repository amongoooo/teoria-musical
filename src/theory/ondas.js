// ONDAS Y TIMBRE (P3.1; propuesta aprobada: https://claude.ai/artifact/7SGCcR1hUhSCLAiAc7Y1sf): las cuentas de las formas de
// onda, sin navegador. Una onda es una SUMA de armónicos: aquí están sus recetas, el pulso con ancho, el ruido, el dibujo y
// qué le falta a una onda armada a mano (S18). Las toca audio/ondas.js y las dibuja components/DibujoOnda.jsx.
//
// Una onda se describe con { forma: 'seno' | 'triangulo' | 'cuadrada' | 'sierra' | 'pulso' | 'blanco' | 'rosa', ancho } o con
// { barras: [a1, a2, …] } (la amplitud de cada armónico). Todas suenan con la misma energía (RMS): se comparan por su
// timbre, no por su volumen.

/** Las barras que se ven y se pintan. */
export const BARRAS = 16
/** Los armónicos que suenan en una forma con nombre (el navegador quita los que no caben). */
export const PARCIALES = 512

export const NOMBRES_ONDA = { seno: 'Seno', triangulo: 'Triángulo', cuadrada: 'Cuadrada', sierra: 'Sierra', pulso: 'Pulso angosto', blanco: 'Ruido blanco', rosa: 'Ruido rosa' }
/** Las cuatro de siempre. */
export const FORMAS_ONDA = ['seno', 'triangulo', 'cuadrada', 'sierra']

export const esRuido = (v) => v?.forma === 'blanco' || v?.forma === 'rosa'
const impar = (k) => k % 2 === 1

/** La amplitud, con su signo, del armónico `k`. */
export function coeficiente({ forma = 'seno', ancho = 0.5 }, k) {
  if (forma === 'triangulo') return impar(k) ? (k % 4 === 3 ? -1 : 1) / (k * k) : 0
  if (forma === 'cuadrada') return impar(k) ? 1 / k : 0
  if (forma === 'sierra') return 1 / k
  if (forma === 'pulso') return Math.sin(Math.PI * k * ancho) / k
  return k === 1 ? 1 : 0
}

/** Los armónicos que suenan (con signo). El pulso va en cosenos (está centrado en 0); los demás, en senos. */
export const parcialesDe = (v, cuantos = PARCIALES) => (v.barras ? [...v.barras] : Array.from({ length: cuantos }, (_, i) => coeficiente(v, i + 1)))
export const enCosenos = (v) => !v.barras && v.forma === 'pulso'

/** La energía (RMS) de unos armónicos. */
export const rmsDe = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / 2)

/** La receta: 16 barras (0–1), la más alta = 1. El ruido no tiene. */
export function recetaDe(v) {
  if (esRuido(v)) return null
  const a = parcialesDe(v, BARRAS).map(Math.abs)
  const tope = v.barras ? 1 : Math.max(...a, 1e-9)
  return a.map((x) => (x / tope < 1e-6 ? 0 : x / tope))
}

/** La altura de la barra de una amplitud: la raíz deja ver los armónicos débiles. Y al revés. */
export const altoBarra = (a) => Math.sqrt(Math.max(0, Math.min(1, a)))
export const amplitudDe = (alto) => alto * alto

/** Ruido repetible, −1…1 (para dibujarlo siempre igual). */
const azarFijo = (i) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return 2 * (x - Math.floor(x)) - 1
}

/** El dibujo: `n` + 1 alturas (−1…1) de `vueltas` vueltas. Las formas con nombre, ideales; las armadas, la suma de sus barras. */
export function dibujoOnda(v, vueltas = 2, n = 240) {
  if (esRuido(v)) {
    let b = 0
    return Array.from({ length: n + 1 }, (_, i) => (v.forma === 'rosa' ? (b = 0.75 * b + 0.45 * azarFijo(i)) : azarFijo(i)))
  }
  const fase = (i) => (i / n) * vueltas
  if (!v.barras) {
    const { ancho = 0.5 } = v
    return Array.from({ length: n + 1 }, (_, i) => {
      const f = fase(i) % 1
      if (v.forma === 'triangulo') return f < 0.25 ? 4 * f : f < 0.75 ? 2 - 4 * f : 4 * f - 4
      if (v.forma === 'cuadrada') return f < 0.5 ? 1 : -1
      if (v.forma === 'pulso') return f < ancho ? 1 : -1
      if (v.forma === 'sierra') return 1 - 2 * f
      return Math.sin(2 * Math.PI * f)
    })
  }
  const y = Array.from({ length: n + 1 }, (_, i) => v.barras.reduce((s, a, k) => s + (a ? a * Math.sin(2 * Math.PI * (k + 1) * fase(i)) : 0), 0))
  const pico = Math.max(...y.map(Math.abs))
  return pico < 1e-6 ? y.map(() => 0) : y.map((x) => x / pico)
}

/** Qué tan arriba está el sonido: el armónico «de en medio» (1 = solo la nota). */
export function brillo(a) {
  const total = a.reduce((s, x) => s + x, 0)
  return total < 1e-6 ? 0 : a.reduce((s, x, i) => s + (i + 1) * x, 0) / total
}

/** A cuál de las cuatro se parecen unas barras (o null). */
export function cualOnda(a) {
  if (!(a[0] > 0.02)) return null
  return FORMAS_ONDA.find((forma) => recetaDe({ forma }).every((x, i) => Math.abs(altoBarra(x) - altoBarra(a[i] / a[0])) < 0.09)) ?? null
}

/** Lo que se nota de unas barras, en una línea (S18). */
export function loQueSuena(a) {
  if (rmsDe(a) < 0.01) return 'Sin barras no hay sonido.'
  if (a[0] < 0.02) return 'Sin la primera barra: aun así, el oído suele adivinar la misma nota.'
  const f = cualOnda(a)
  if (f) return `**${NOMBRES_ONDA[f]}**: ${{ seno: 'solo la nota.', triangulo: 'impares, y muy débiles.', cuadrada: 'impares, y fuertes.', sierra: 'todos los armónicos.' }[f]}`
  const suma = (p) => a.reduce((s, x, i) => s + (i && p(i + 1) ? x : 0), 0)
  if (suma((k) => !impar(k)) < 0.03) return '**Solo impares**: por eso suena hueca.'
  if (suma((k) => k > 6) < 0.05) return '**Pocas barras a la derecha**: suena oscura.'
  return brillo(a) > 6 ? '**Mucho a la derecha**: brillante y filosa.' : '**Tu propia onda.**'
}

/** Las barras que sobran o faltan para llegar a `meta`: [índices]. */
const MARGEN = 0.2
/**
 * Qué le falla a una onda armada (S18): { falla, barras: [índices] } o null.
 * Hacia la cuadrada: 'pares' (todavía lleva pares) | 'vacia' (se fueron también los impares) | 'chueca'.
 * Hacia el triángulo: 'pares' | 'fuerte' (los impares siguen altos) | 'seno' (no quedó ninguno) .
 */
export function fallaOnda(a, meta) {
  if (a[0] < 0.3) return { falla: 'nota', barras: [0] }
  const alto = a.map((x) => altoBarra(Math.min(1, x / a[0])))
  const otros = alto.map((_, i) => i).slice(1)
  const pares = otros.filter((i) => i % 2 && alto[i] > 0.12)
  if (pares.length) return { falla: 'pares', barras: pares }
  const buena = recetaDe({ forma: meta }).map(altoBarra)
  const impares = otros.filter((i) => i % 2 === 0)
  if (meta === 'triangulo') {
    const altas = impares.filter((i) => alto[i] > buena[i] + 0.12)
    if (altas.length) return { falla: 'fuerte', barras: altas }
    return alto[2] < 0.15 ? { falla: 'seno', barras: [2] } : null
  }
  const bajas = impares.filter((i) => alto[i] < buena[i] - MARGEN)
  if (bajas.length) return { falla: 'vacia', barras: bajas }
  const altas = impares.filter((i) => alto[i] > buena[i] + MARGEN)
  return altas.length ? { falla: 'chueca', barras: altas } : null
}

// El ancho del pulso en su perilla: 5–50 %, en escala logarítmica (de 10 a 20 % se nota tanto como de 25 a 50 %).
const [MIN, MAX] = [0.05, 0.5]
export const anchoAPerilla = (x) => Math.log(x / MIN) / Math.log(MAX / MIN)
export const perillaAAncho = (p) => MIN * Math.pow(MAX / MIN, Math.max(0, Math.min(1, p)))
export const textoAncho = (x) => `${Math.round(x * 100)} %`

// ---------------------------------------------------------------------------
// Sonidos para las lecciones y el modo Timbre
// ---------------------------------------------------------------------------

const onda = (v) => (typeof v === 'string' ? { forma: v } : v)

/** Una nota larga con una onda. `receta` = que salga también su receta. */
export const notaOnda = (v, { nota = 'A3', duracion = 1.4, etiqueta, receta } = {}) => ({ notas: [].concat(nota), modo: 'acorde', duracion, onda: onda(v), ...(etiqueta ? { etiqueta } : {}), ...(receta ? { receta } : {}) })

/** Dos notas seguidas, cada una con su onda: [['A3', 'seno'], ['C4', 'sierra']]. */
export const dosOndas = (lista, etiqueta = 'Escuchar') => ({
  etiqueta,
  groove: lista.map(([nota, v], i) => ({ nota, inicio: i * 5, duracion: 4, velocity: 0.8, inst: 'onda', onda: onda(v) })),
  tiempos: lista.length * 5,
  porTiempo: 1,
  bpm: 240,
  compases: 1,
})

/** Una melodía corta en La menor (casillas de semicorchea). */
export const LINEA = [['A3', 0, 3], ['C4', 3, 3], ['E4', 6, 2], ['D4', 8, 3], ['C4', 11, 2], ['A3', 13, 3]]
const BEAT = [
  ...[0, 7, 10].map((inicio) => ({ nota: 'kick', inicio, duracion: 1, velocity: 0.75 })),
  ...[4, 12].map((inicio) => ({ nota: 'snare', inicio, duracion: 1, velocity: 0.6 })),
  ...[0, 2, 4, 6, 8, 10, 12, 14].map((inicio) => ({ nota: 'hat', inicio, duracion: 1, velocity: 0.35 })),
]
/** La línea con una onda, sola o sobre un beat. */
export const lineaOnda = (v, { beat = false, linea = LINEA, vueltas = 1, etiqueta } = {}) => ({
  groove: [...linea.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: beat ? 0.55 : 0.8, inst: 'onda', onda: onda(v) })), ...(beat ? BEAT : [])],
  tiempos: 4,
  porTiempo: 4,
  bpm: 90,
  compases: vueltas,
  onda: onda(v),
  ...(etiqueta ? { etiqueta } : {}),
})
