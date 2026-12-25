// EL FILTRO DEL SINTE (P3.3; propuesta aprobada: https://claude.ai/artifact/D41kBjMhD1kK1tJdvhpLJw): sus cuentas, sin
// navegador. Lo toca audio/filtro.js (con los mismos biquads del navegador) y lo dibuja components/DibujoFiltro.jsx: lo que se
// ve es lo que suena.
//
// Cualquier `onda` (theory/ondas.js, theory/capas.js) puede llevar { filtro: { tipo, corte, reso, pend, sigue, igual } }:
//  - tipo: 'bajos' (pasa-bajos) | 'altos' (pasa-altos) | 'banda' (pasa-banda) | 'hueco' (rechaza-banda)
//  - corte: Hz (con la nota La3) · reso: 0–1 · pend: 12 o 24 dB por octava
//  - sigue: cuánto sube el corte con la nota (0 = quieto, 1 = igual que la nota)
//  - igual: suena con la misma energía que sin filtro (en las preguntas: que no se adivine por el volumen);
//    un número = esa parte de la energía
import { parcialesDe } from './ondas.js'
import { armonicosVoz, posturas, todasLasVoces } from './capas.js'
import { nombre, notaDesdeMidi } from './notas.js'

export const TIPOS_FILTRO = { bajos: 'Pasa-bajos', altos: 'Pasa-altos', banda: 'Pasa-banda', hueco: 'Rechaza-banda' }
/** Lo que se puede arrastrar (Hz). */
export const RANGO_CORTE = [80, 12000]
const SR = 48000
/** La nota de referencia de «Sigue a la nota»: La3. */
const REFERENCIA = 220
/** De plano (sin pico) a un pico de unos 21 dB: más, lastima. */
const [Q_MIN, Q_MAX] = [Math.SQRT1_2, 11]
/** Con mucha resonancia, el sonido no pasa de aquí (veces la energía de la onda sin filtro). */
const TOPE = 1.4
/** En el Sintetizador (`onda.tope`) se tocan varias notas a la vez con la resonancia al máximo: el tope es más bajo. */
const TOPE_SINTE = 1
const TOPE_IGUAL = 4

export const qDe = (reso = 0) => Q_MIN * (Q_MAX / Q_MIN) ** reso
/** Las etapas (biquads) de un filtro: la segunda, de 24 dB, nunca lleva pico. `qs` = las Q escritas a mano. */
export const etapasDe = ({ reso = 0, pend = 12, qs }) => qs ?? (pend === 24 ? [qDe(reso), Q_MIN] : [qDe(reso)])
/** El corte cuando suena una nota de `hz`. */
export const corteEn = ({ corte, sigue = 0 }, hz = REFERENCIA) => Math.max(40, Math.min(18000, corte * (hz / REFERENCIA) ** sigue))

/** Una etapa en `f` Hz: [parte real, parte imaginaria] (fórmulas RBJ, las del navegador). */
function etapa(tipo, corte, q, f) {
  const w0 = (2 * Math.PI * corte) / SR
  const cos = Math.cos(w0)
  const alfa = Math.sin(w0) / (2 * q)
  const [b0, b1, b2] = {
    bajos: [(1 - cos) / 2, 1 - cos, (1 - cos) / 2],
    altos: [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2],
    banda: [alfa, 0, -alfa],
    hueco: [1, -2 * cos, 1],
  }[tipo]
  const w = (2 * Math.PI * f) / SR
  const en = (c0, c1, c2) => [c0 + c1 * Math.cos(w) + c2 * Math.cos(2 * w), -c1 * Math.sin(w) - c2 * Math.sin(2 * w)]
  const [a, b] = en(b0, b1, b2)
  const [c, d] = en(1 + alfa, -2 * cos, 1 - alfa)
  const m = c * c + d * d
  return [(a * c + b * d) / m, (b * c - a * d) / m]
}

/** Lo que el filtro le hace a la frecuencia `f` cuando suena la nota `hz`: { ganancia, fase }. */
export function respuesta(filtro, f, hz) {
  const { tipo = 'bajos' } = filtro
  const corte = corteEn(filtro, hz)
  let [re, im] = [1, 0]
  for (const q of etapasDe(filtro)) {
    const [x, y] = etapa(tipo, corte, q, f)
    ;[re, im] = [re * x - im * y, re * y + im * x]
  }
  return { ganancia: Math.hypot(re, im), fase: Math.atan2(im, re) }
}
export const enDb = (x) => 20 * Math.log10(Math.max(1e-6, x))

/** Los armónicos de una onda en `hz`: [{ f, a }]. */
function espectro(onda, hz) {
  const voces = onda.capas ? todasLasVoces(onda).filter((v) => v.nivel) : [{ ...onda, nivel: 1, semis: 0, cents: 0 }]
  return voces.flatMap((v) => {
    const { sen, cos } = armonicosVoz(v)
    const base = hz * 2 ** ((v.semis + v.cents / 100) / 12)
    return Array.from(sen, (x, i) => ({ f: base * (i + 1), a: Math.hypot(x, cos[i]) * v.nivel })).filter((x) => x.f < SR / 2)
  })
}

/** Cuánta energía deja pasar (1 = toda), en amplitud. */
export function queda(onda, hz) {
  let [antes, despues] = [0, 0]
  for (const { f, a } of espectro(onda, hz)) {
    antes += a * a
    despues += (a * respuesta(onda.filtro, f, hz).ganancia) ** 2
  }
  return antes < 1e-9 ? 1 : Math.sqrt(despues / antes)
}
/** El volumen a la salida del filtro: igualado, o tal cual pero con tope (la resonancia puede lastimar). */
export function nivelSalida(onda, hz) {
  // Con wavetables (Sintetizador): el que aguanta en todo su viaje.
  return Math.min(...posturas(onda, true).map((o) => nivelEn(o, hz)))
}
function nivelEn(onda, hz) {
  const q = queda(onda, hz)
  return onda.filtro.igual ? Math.min(TOPE_IGUAL, Number(onda.filtro.igual) / Math.max(q, 1e-3)) : Math.min(1, (onda.tope ? TOPE_SINTE : TOPE) / q)
}

/** El dibujo de la onda ya filtrada: `n` + 1 alturas de `vueltas` vueltas, con la sierra entera = ±1. */
export function dibujoFiltrada({ filtro, ...onda }, hz, vueltas = 2, n = 240, armonicos = 48) {
  const partes = parcialesDe(onda, armonicos).map((a, i) => {
    const r = respuesta(filtro, hz * (i + 1), hz)
    // Lanczos: sin los rizos que deja cortar la suma en unos cuantos armónicos.
    const x = (Math.PI * (i + 1)) / (armonicos + 1)
    return { k: i + 1, a: (a * r.ganancia * Math.sin(x)) / x, fase: r.fase }
  })
  return Array.from({ length: n + 1 }, (_, i) => partes.reduce((s, p) => s + p.a * Math.sin(2 * Math.PI * p.k * ((i / n) * vueltas) + p.fase), 0) / (Math.PI / 2))
}

// --- Lo que se comprueba ---
/** El armónico que resalta un pico en `corte` (o null si cae en medio de dos). */
export function armonicoEn(corte, hz) {
  const k = Math.round(corte / hz)
  return k >= 2 && Math.abs(corte / hz / k - 1) < 0.04 ? k : null
}
/** El nombre de la nota de un armónico: el 3 de La es Mi. */
export const notaArmonico = (k, hz) => nombre(notaDesdeMidi(Math.round(69 + 12 * Math.log2((k * hz) / 440))), { octava: false })

const [TOL_CORTE, TOL_RESO] = [Math.log(1.35), 0.15]
/** Cómo es el original frente al tuyo (S7): 'tapado' | 'abierto' | 'suave' | 'pico' (lo que anda más lejos), o null = igual. */
export function fallaPunto(tuyo, original) {
  const c = Math.log(tuyo.corte / original.corte) / TOL_CORTE
  const r = (tuyo.reso - original.reso) / TOL_RESO
  if (Math.abs(c) <= 1 && Math.abs(r) <= 1) return null
  return Math.abs(c) >= Math.abs(r) ? (c > 0 ? 'tapado' : 'abierto') : r > 0 ? 'suave' : 'pico'
}
/** «Que siga a la nota»: 'apaga' (las agudas se tapan) | 'grita' (brillan de más) | null. */
export const fallaSigue = (sigue) => (sigue < 0.8 ? 'apaga' : sigue > 1.2 ? 'grita' : null)
/** «Hazle sitio»: 'tapa' (el acorde sigue encima) | 'perdido' (ya no se oye) | null. */
export const SITIO = [220, 700]
export const fallaSitio = (corte) => (corte > SITIO[1] ? 'tapa' : corte < SITIO[0] ? 'perdido' : null)

// --- Sonidos ---
/** Una sierra (u otra forma) por un filtro. En las lecciones suena igual de fuerte que sin él. */
export const filtrada = (filtro, forma = 'sierra') => ({ forma, filtro: { igual: true, ...filtro } })

const ACORDE = { forma: 'sierra', canal: 'acordes' }
/** Un acorde de sierra encima de una melodía: el acorde va en el canal «acordes», para filtrarlo aparte. */
/** El filtro del acorde: el del efecto `filtro` (audio/efectos.js) con Q = 0 dB, dos etapas iguales. */
export const filtroSitio = (corte) => ({ corte, pend: 24, qs: [1, 1] })
export const TAPADA = {
  groove: [
    ...[[['A3', 'C4', 'E4', 'A4'], 0], [['F3', 'A3', 'C4', 'F4'], 8]].map(([nota, inicio]) => ({ nota, inicio, duracion: 8, velocity: 1, inst: 'onda', onda: ACORDE })),
    ...[['E5', 0, 3], ['D5', 3, 3], ['C5', 6, 2], ['A4', 8, 3], ['C5', 11, 2], ['D5', 13, 3]].map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: 0.4, inst: 'onda', onda: { forma: 'cuadrada' } })),
  ],
  tiempos: 4,
  porTiempo: 4,
  bpm: 90,
  compases: 1,
}
