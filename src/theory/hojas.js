// LAS HOJAS DE UNA WAVETABLE (P3.7): los armónicos de cada una, las tablas y cuánto suena cada hoja en una posición. Aparte de
// theory/tabla.js (que las reexporta) para que también las usen capas.js y filtro.js.
import { coeficiente } from './ondas.js'

export const entre = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
/** Armónicos de cada hoja: a 110 Hz llegan a 17 kHz (los que no caben, los quita el navegador). */
export const PARCIALES_HOJA = 160

// --- Las hojas: cada armónico, [coseno, seno] ---
const forma = (f) => (k) => [0, coeficiente({ forma: f }, k)]
const pulso = (w) => (k) => [Math.sin(2 * Math.PI * k * w) / k, (1 - Math.cos(2 * Math.PI * k * w)) / k]
/** Las montañas de una vocal ([Hz, fuerza, ancho]), medidas sobre un La grave: con otra nota se corren, como en cualquier wavetable. */
const HZ_VOZ = 110
const vocal = (...montanas) => (k) => [0, montanas.reduce((s, [hz, g, w]) => s + g / (1 + ((k * HZ_VOZ - hz) / w) ** 2), 0) + 0.03 / k]
const peldano = (h) => (k) => [0, (k === 1 ? 0.6 : 0) + (k === h ? 1 : 0) + (k === h + 1 ? 0.25 : 0)]

export const HOJAS = {
  seno: ['Seno', forma('seno')],
  triangulo: ['Triángulo', forma('triangulo')],
  cuadrada: ['Cuadrada', forma('cuadrada')],
  sierra: ['Sierra', forma('sierra')],
  ...Object.fromEntries([50, 35, 22, 12, 6].map((w) => [`p${w}`, [`Pulso ${w} %`, pulso(w / 100)]])),
  U: ['U', vocal([310, 1, 70], [690, 0.35, 80], [2300, 0.02, 150])],
  O: ['O', vocal([450, 1, 80], [850, 0.7, 90], [2500, 0.04, 150])],
  A: ['A', vocal([780, 1, 100], [1250, 0.8, 110], [2600, 0.2, 170])],
  E: ['E', vocal([450, 1, 80], [1950, 0.6, 130], [2600, 0.35, 170])],
  I: ['I', vocal([290, 1, 60], [2300, 0.55, 140], [3050, 0.4, 180])],
  h1: ['Solo la nota', peldano(1)],
  ...Object.fromEntries([2, 3, 4, 6, 8].map((h) => [`h${h}`, [`Armónico ${h}`, peldano(h)]])),
}
export const TABLAS = {
  basica: ['Básica', ['seno', 'triangulo', 'cuadrada', 'sierra']],
  pulso: ['Pulso', ['p50', 'p35', 'p22', 'p12', 'p6']],
  voz: ['Voz', ['U', 'O', 'A', 'E', 'I']],
  escalera: ['Escalera', ['h1', 'h2', 'h3', 'h4', 'h6', 'h8']],
}
export const hojasDe = (hojas) => (typeof hojas === 'string' ? TABLAS[hojas][1] : hojas)
export const nombreHoja = (id) => HOJAS[id][0]
/** Para las orillas de un dibujo: «La nota», «Arm. 8», «22 %». */
export const nombreCorto = (id) => nombreHoja(id).replace('Solo la nota', 'La nota').replace('Armónico', 'Arm.').replace('Pulso ', '')

const hechas = {}
/** Los armónicos de una hoja, con RMS 1: { re, im } (el índice es el armónico; el 0, vacío). */
export function parcialesHoja(id) {
  if (!hechas[id]) {
    const re = new Float32Array(PARCIALES_HOJA + 1)
    const im = new Float32Array(PARCIALES_HOJA + 1)
    let e = 0
    for (let k = 1; k <= PARCIALES_HOJA; k++) {
      ;[re[k], im[k]] = HOJAS[id][1](k)
      e += (re[k] ** 2 + im[k] ** 2) / 2
    }
    const r = Math.sqrt(e)
    hechas[id] = { re: re.map((x) => x / r), im: im.map((x) => x / r) }
  }
  return hechas[id]
}

const parecidos = {}
/** Cuánto se parecen dos hojas (1 = iguales): de ahí sale el volumen de su mezcla. */
function parecido(a, b) {
  const clave = `${a}|${b}`
  if (parecidos[clave] === undefined) {
    const [x, y] = [parcialesHoja(a), parcialesHoja(b)]
    parecidos[clave] = x.re.reduce((s, v, k) => s + (v * y.re[k] + x.im[k] * y.im[k]) / 2, 0)
  }
  return parecidos[clave]
}

/** A saltos: lo que dura el cruce entre dos hojas (en hojas). De golpe tronaría. */
const CRUCE = 0.08
/** Cuánto suena cada hoja en la posición `p`: juntas dan siempre el mismo volumen. */
export function pesos({ hojas, saltos = false }, p) {
  const lista = hojasDe(hojas)
  const x = entre(p) * (lista.length - 1)
  const i = Math.min(lista.length - 2, Math.floor(x))
  const f = saltos ? entre((x - i - 0.5) / CRUCE + 0.5) : x - i
  const r = Math.sqrt((1 - f) ** 2 + f ** 2 + 2 * f * (1 - f) * parecido(lista[i], lista[i + 1]))
  return lista.map((_, j) => (j === i ? (1 - f) / r : j === i + 1 ? f / r : 0))
}

/** Los armónicos de la mezcla que suena en `p`: { re, im }, con RMS 1. */
export function parcialesEn(tabla, p) {
  const w = pesos(tabla, p)
  const suenan = hojasDe(tabla.hojas).map((id, i) => [w[i], parcialesHoja(id)]).filter(([x]) => x)
  const suma = (c) => Float32Array.from({ length: PARCIALES_HOJA + 1 }, (_, k) => suenan.reduce((s, [x, h]) => s + x * h[c][k], 0))
  return { re: suma('re'), im: suma('im') }
}
