// LA WAVETABLE (P3.7; propuesta aprobada: https://claude.ai/artifact/XK2fZndUGUpEKwv4dDHFYt): una onda que son muchas («hojas») y una
// posición que dice en cuál va. Sin navegador: la toca audio/tabla.js y la dibuja components/DibujoTabla.jsx con estas mismas cuentas.
//
// Una `onda` puede llevar { tabla: { hojas, pos, mueve, saltos }, env, lfo }:
//  - hojas: el nombre de una tabla de TABLAS ('basica' | 'pulso' | 'voz' | 'escalera') o una lista de hojas de HOJAS (dos o más)
//  - pos: 0 (la primera) a 1 (la última); entre dos hojas suena la mezcla de las dos, siempre con el mismo volumen
//  - mueve: { a, d, s, r, cant }: una envolvente que suma `cant` (−1…1) a la posición en cada nota · lfo.tabla: lo que le suma el LFO
//  - saltos: pasa de una hoja a otra de golpe, sin mezclarlas
// En el Sintetizador, la tabla va dentro de una capa (theory/capas.js): `capas: [{ tabla, nivel, octava, voces, sep }]`.
import { nivelNota } from './envolvente.js'
import { lfo, loopLfo, nivelLfo } from './lfo.js'
import { TABLAS, entre, hojasDe, nombreHoja, parcialesHoja, pesos } from './hojas.js'
import { BARRAS } from './ondas.js'

export { HOJAS, PARCIALES_HOJA, TABLAS, hojasDe, nombreHoja, parcialesHoja, pesos } from './hojas.js'

/** En qué posición va, `x` segundos después de empezar la nota (`dura` = el dedo en la tecla; `f0` = la fase del LFO). */
export const posEn = ({ tabla, lfo: l }, x, dura = Infinity, f0 = 0) =>
  entre(tabla.pos + (tabla.mueve?.cant ? tabla.mueve.cant * nivelNota(tabla.mueve, x, dura) : 0) + (l?.tabla ? l.tabla * nivelLfo(l, x, 'filtro', f0) : 0))
/** De dónde a dónde la lleva lo que la mueve: [de, a]; iguales si está quieta. */
export function viajeDe({ tabla, lfo: l }) {
  if (tabla.mueve?.cant) return [entre(tabla.pos + tabla.mueve.cant), entre(tabla.pos + tabla.mueve.cant * tabla.mueve.s)]
  return [tabla.pos, entre(tabla.pos + (l?.tabla ?? 0))]
}

// --- Dibujos ---
/** Puntos de una vuelta y media. */
export const PUNTOS = 120
const VUELTA = 80
const dibujos = {}
function alturas(id) {
  dibujos[id] ??= Array.from({ length: PUNTOS + 1 }, (_, i) => {
    const { re, im } = parcialesHoja(id)
    const x = (i / PUNTOS) * 3 * Math.PI
    let y = 0
    // Lanczos: sin los rizos que deja cortar la suma.
    for (let k = 1; k <= 48; k++) y += ((re[k] * Math.cos(k * x) + im[k] * Math.sin(k * x)) * Math.sin((Math.PI * k) / 49)) / ((Math.PI * k) / 49)
    return y
  })
  return dibujos[id]
}
/** La altura de la onda en `p`, con la vuelta en `fase` (0–1). */
export function alturaTabla(tabla, p, fase) {
  const w = pesos(tabla, p)
  const j = (fase - Math.floor(fase)) * VUELTA
  const i = Math.floor(j)
  return hojasDe(tabla.hojas).reduce((s, id, k) => (w[k] ? s + w[k] * (alturas(id)[i] + (alturas(id)[i + 1] - alturas(id)[i]) * (j - i)) : s), 0)
}
/** La onda en la posición `p`: PUNTOS + 1 alturas (la energía es 1: una sierra llega a ±1,7). */
export function dibujoEn(tabla, p) {
  const w = pesos(tabla, p)
  const lista = hojasDe(tabla.hojas)
  return Array.from({ length: PUNTOS + 1 }, (_, j) => lista.reduce((s, id, i) => (w[i] ? s + w[i] * alturas(id)[j] : s), 0))
}
/** Su receta: 16 barras (0–1), la más alta = 1. */
export function recetaEn(tabla, p) {
  const w = pesos(tabla, p)
  const lista = hojasDe(tabla.hojas).map(parcialesHoja)
  const a = Array.from({ length: BARRAS }, (_, i) => Math.hypot(...['re', 'im'].map((c) => lista.reduce((s, h, j) => s + w[j] * h[c][i + 1], 0))))
  const tope = Math.max(...a)
  return a.map((x) => (x / tope < 1e-3 ? 0 : x / tope))
}
/** Dónde va, escrito: «Seno» o «Seno → Triángulo». */
export function lugarEn({ hojas }, p) {
  const lista = hojasDe(hojas)
  const x = entre(p) * (lista.length - 1)
  const cerca = Math.round(x)
  if (Math.abs(x - cerca) < 0.15) return nombreHoja(lista[cerca])
  return `${nombreHoja(lista[Math.floor(x)])} → ${nombreHoja(lista[Math.floor(x) + 1])}`
}

// --- Ondas ---
const VOL = { a: 0.01, d: 0.2, s: 0.95, r: 0.12 }
/** Una onda con tabla. `l` = su LFO ({ hz, tabla }). Siempre las mismas claves: el loop la cambia por dentro. */
export const conTabla = (hojas, pos = 0, { mueve = null, saltos = false, vol = VOL, l = {} } = {}) => ({
  tabla: { hojas, pos, saltos, mueve: mueve && { a: 0.002, d: 0.5, s: 0, r: 0.3, ...mueve } },
  env: vol,
  lfo: lfo({ tabla: 0, ...l }),
})
/** De una hoja a otra en cada nota: empieza en `de` y llega a `a` en `t` segundos. */
export const conViaje = (hojas, { de, a, t = 0.5 }, vol) => conTabla(hojas, a, { mueve: { d: t, cant: de - a }, vol })
/** De una a otra y de regreso, sin parar. */
export const conVaiven = (hojas, { de, a, hz }, vol) => conTabla(hojas, de, { l: { hz, tabla: a - de }, vol })

// --- Sonidos ---
const PLUCK = { a: 0.002, d: 1.1, s: 0, r: 0.35 }
export const FRASES_TABLA = {
  pluck: { bpm: 90, tiempos: 4, vol: PLUCK, notas: [['A3', 0, 2.6], ['E4', 3, 2.6], ['C4', 6, 1.8], ['D4', 8, 2.6], ['A3', 11, 1.8], ['G3', 13, 2.8]] },
  pad: { bpm: 80, tiempos: 8, vol: { a: 0.35, d: 0.5, s: 0.9, r: 0.5 }, notas: [[['A3', 'C4', 'E4'], 0, 15.4], [['F3', 'A3', 'C4'], 16, 15.4]] },
  notas: { bpm: 90, tiempos: 4, vol: VOL, notas: [['A2', 0, 7.4], ['C3', 8, 7.4]] },
}
export const volDe = (frase) => FRASES_TABLA[frase]?.vol ?? VOL
/** Una frase de aquí o de theory/lfo.js (`quieta`, `dos`, `larga`…). */
export function loopTabla(frase, onda, otra = {}) {
  const f = FRASES_TABLA[frase]
  if (!f) return loopLfo(frase, onda, otra)
  const { vueltas = 1, etiqueta } = otra
  return {
    groove: f.notas.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: 0.8, inst: 'onda', onda })),
    tiempos: f.tiempos,
    porTiempo: 4,
    bpm: f.bpm,
    compases: vueltas,
    onda,
    ...(etiqueta ? { etiqueta } : {}),
  }
}

// --- El viaje (S28) ---
/** Lo que tarda en llegar (s) y su perilla. */
export const RANGO_TARDA = [0.05, 3]
export const tardaEnPerilla = (t) => entre(Math.log(t / RANGO_TARDA[0]) / Math.log(RANGO_TARDA[1] / RANGO_TARDA[0]))
export const tardaDePerilla = (p) => RANGO_TARDA[0] * (RANGO_TARDA[1] / RANGO_TARDA[0]) ** entre(p)
/** Qué falla: el nombre del aviso, o null. */
export const FALLAS_VIAJE = {
  // Que empiece brillante y caiga rápido, como una cuerda.
  pluck: ({ de, a, t }) => (Math.abs(de - a) < 0.15 ? 'quieto' : a > de ? 'reves' : de < 0.7 ? 'opaco' : a > 0.3 ? 'brillante' : t > 0.8 ? 'lento' : null),
  // Lento y solo un pedacito.
  pad: ({ de, a, hz }) => (Math.abs(de - a) > 0.45 ? 'todo' : Math.abs(de - a) < 0.07 ? 'quieto' : hz > 0.65 ? 'rapido' : null),
}

// --- Escribe lo que dice (S29) ---
export const VOCALES = ['A', 'E', 'I', 'O', 'U']
export const BPM_HABLA = 70
const enVoz = (v) => TABLAS.voz[1].indexOf(v) / (TABLAS.voz[1].length - 1)
/** Una vocal que llega desde la de antes (como al hablar). Sin vocal: solo la nota, tapada. */
export function ondaVocal(v, antes = v) {
  const a = enVoz(v ?? 'U')
  return { ...conTabla('voz', a, { mueve: { d: 0.22, r: 0.1, cant: enVoz(antes ?? v ?? 'U') - a }, vol: { a: 0.012, d: 0.2, s: 0.95, r: 0.07 } }), nivel: v ? 1 : 0.35 }
}
/** Las cuatro ondas de un compás. */
export const ondasHabla = (l) => l.map((v, i) => ondaVocal(v, l[i - 1] ?? v))
const golpe = (nota, inicio, velocity) => ({ nota, inicio, duracion: 1, velocity })
export const loopHabla = (ondas) => ({
  groove: [...ondas.map((onda, i) => ({ nota: 'A2', inicio: i * 4, duracion: 4.1, velocity: 0.75, inst: 'onda', onda })), golpe('kick', 0, 0.6), golpe('snare', 8, 0.45), ...[0, 4, 8, 12].map((x) => golpe('hat', x, 0.3))],
  tiempos: 4,
  porTiempo: 4,
  bpm: BPM_HABLA,
})

// --- Ordena las hojas (S30) ---
/** Las que no están en su lugar: [índices]. */
export const lugaresMal = (tuyas, meta) => meta.map((x, i) => (tuyas[i] === x ? -1 : i)).filter((i) => i >= 0)
/** Recorre esas hojas de la primera a la última, y vuelve a empezar. */
export const ondaRecorre = (hojas) => conTabla(hojas, 0, { l: { forma: 'triangulo', hz: 0.25, tabla: 1 } })
