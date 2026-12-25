// LA WAVETABLE (P3.7; propuesta aprobada: https://claude.ai/artifact/XK2fZndUGUpEKwv4dDHFYt): una onda que son muchas («hojas») y una
// posición que dice en cuál va. Sin navegador: la toca audio/tabla.js y la dibuja components/DibujoTabla.jsx con estas mismas cuentas.
//
// Una `onda` puede llevar { tabla: { hojas, pos, mueve, saltos }, env, lfo }:
//  - hojas: el nombre de una tabla de TABLAS ('basica' | 'pulso' | 'voz' | 'escalera') o una lista de hojas de HOJAS (dos o más)
//  - pos: 0 (la primera) a 1 (la última); entre dos hojas suena la mezcla de las dos, siempre con el mismo volumen
//  - mueve: { a, d, s, r, cant }: una envolvente que suma `cant` (−1…1) a la posición en cada nota · lfo.tabla: lo que le suma el LFO
//  - saltos: pasa de una hoja a otra de golpe, sin mezclarlas
import { nivelNota } from './envolvente.js'
import { lfo, loopLfo, nivelLfo } from './lfo.js'
import { BARRAS, coeficiente } from './ondas.js'

const entre = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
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
