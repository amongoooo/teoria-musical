// SAMPLEAR Y CORTAR (P3.11, propuesta aprobada: https://claude.ai/artifact/Mnigg69wY4WnQHTxFwfwn4). Un DISCO es una grabación (muestras) y un
// PEDAZO, un tramo suyo { de, a } en segundos. Aquí se calculan los discos de la app (nunca grabaciones de otros), se encuentran sus golpes
// y se arman los sonidos hechos con pedazos: `{ bufer: { id: 'corte' | 'vuelta' | 'sostenida' | 'separados' | 'orden', … } }`, que toca
// audio/bufer.js. Sin dependencias del navegador: se prueba en node (docs/pruebas/samplear.mjs).
import { SR, azar, registrar } from './cortes.js'

/** Un paso (semicorchea) a 90 BPM y un compás, en segundos. */
export const PASO = 60 / 90 / 4
export const COMPAS = PASO * 16
const TAU = 2 * Math.PI
const tope = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))

// ---------------------------------------------------------------------------
// Con qué se hacen los discos
// ---------------------------------------------------------------------------

/** Suma `fn(t)` desde `t0`; lo que se pasa del final da la vuelta (un loop no tiene costura). */
export function pon(d, t0, dur, fn) {
  const i0 = Math.round(t0 * SR)
  const L = Math.round(dur * SR)
  for (let i = 0; i < L; i++) d[(i0 + i) % d.length] += fn(i / SR) * Math.min(1, i / 30, (L - i) / 400)
}
const bombo = (d, t, v, r) => pon(d, t, 0.34, (s) => v * (Math.sin(TAU * (52 * s + 2.2 * (1 - Math.exp(-s * 45)))) * Math.exp(-s / 0.11) + 0.25 * r() * Math.exp(-s / 0.004)))
const caja = (d, t, v, r) => pon(d, t, 0.32, (s) => v * (0.75 * r() * Math.exp(-s / 0.065) + 0.7 * Math.sin(TAU * 188 * s) * Math.exp(-s / 0.05)))
function hat(d, t, v, cae, r) {
  let b = 0
  pon(d, t, cae * 6, (s) => {
    const x = r()
    const y = x - b
    b = x
    return v * y * Math.exp(-s / cae)
  })
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
/** Un piano eléctrico: una onda que mueve a la otra (P3.8). */
export const tecla = (d, t, m, v, dur) =>
  pon(d, t, dur + 0.25, (s) => v * Math.sin(TAU * hz(m) * s + 1.3 * Math.exp(-s / 0.25) * Math.sin(TAU * hz(m) * s)) * (0.12 + 0.88 * Math.exp(-s / 0.16)) * Math.exp(-s / 0.7) * (s > dur ? Math.exp(-(s - dur) / 0.06) : 1))
/** Una vocal: pulsos por tres resonancias (los formantes de audio/voz.js). */
export function vocal(d, t, m, dur, formantes, v) {
  const pulso = new Float32Array(Math.round(dur * SR))
  let fase = 0
  for (let i = 0; i < pulso.length; i++) {
    fase += (hz(m) * (1 + 0.012 * Math.sin((TAU * 5.4 * i) / SR))) / SR
    pulso[i] = 1 - 2 * (fase % 1)
  }
  const boca = new Float32Array(pulso.length)
  formantes.forEach((f, k) => {
    const w = (TAU * f) / SR
    const a = Math.sin(w) / (2 * [8, 10, 12][k])
    let [x1, x2, y1, y2] = [0, 0, 0, 0]
    for (let i = 0; i < pulso.length; i++) {
      const y = (a * (pulso[i] - x2) + 2 * Math.cos(w) * y1 - (1 - a) * y2) / (1 + a)
      ;[x2, x1, y2, y1] = [x1, pulso[i], y1, y]
      boca[i] += y * [1, 0.6, 0.3][k]
    }
  })
  pon(d, t, dur, (s) => v * boca[Math.min(boca.length - 1, Math.round(s * SR))] * Math.min(1, s / 0.04, (dur - s) / 0.09))
}
/** Redondea lo que se dispara y deja el pico en 0,9. */
export function cinta(d, fuerza) {
  let p = 0
  for (let i = 0; i < d.length; i++) {
    d[i] = Math.tanh(d[i] * fuerza)
    p = Math.max(p, Math.abs(d[i]))
  }
  for (let i = 0; i < d.length; i++) d[i] *= 0.9 / p
  return d
}
export const vacio = (dur) => new Float32Array(Math.round(dur * SR))
function polvo(d, cuanto, semilla) {
  const r = azar(semilla)
  let b = 0
  for (let i = 0; i < d.length; i++) {
    b += 0.3 * (r() - b)
    d[i] += cuanto * b
  }
  const n = Math.round((d.length / SR) * 6)
  for (let k = 0; k < n; k++) pon(d, ((r() + 1) / 2) * (d.length / SR - 0.1), 0.004, () => 5 * cuanto * r())
}

// ---------------------------------------------------------------------------
// Los discos
// ---------------------------------------------------------------------------

/** Dónde cae cada golpe: el paso y cuánto se adelanta o se atrasa el que toca (s). */
const HUMANO = {
  bateria: [[0, 0], [2, 0.012], [4, 0.008], [7, 0.014], [8, 0.006], [10, 0.012], [12, -0.026], [14, 0.01]],
  acordes: [[0, 0], [3, 0.01], [4, 0.006], [7, 0.012], [8, -0.012], [11, 0.01], [12, 0.008], [14, 0.012]],
}
/** Los golpes escritos de un disco (s). */
export const GOLPES = Object.fromEntries(Object.entries(HUMANO).map(([id, l]) => [id, l.map(([p, x]) => p * PASO + x)]))

function bateria() {
  const d = vacio(COMPAS)
  const r = azar(77)
  const t = GOLPES.bateria
  for (let i = 0; i < d.length; i++) d[i] += 0.002 * r()
  // La baqueta que roza y el pedal que rechina: no son golpes, pero con mucha sensibilidad lo parecen.
  for (const x of [1.45, 6.1, 9.1, 13.3, 15.2]) pon(d, x * PASO, 0.03, (s) => 0.035 * r() * Math.exp(-s / 0.008))
  bombo(d, t[0], 1, r)
  hat(d, t[0], 0.16, 0.02, r)
  hat(d, t[1], 0.24, 0.02, r)
  caja(d, t[2], 0.8, r)
  hat(d, t[2], 0.12, 0.02, r)
  bombo(d, t[3], 0.7, r)
  hat(d, t[4], 0.3, 0.022, r)
  bombo(d, t[5], 0.95, r)
  caja(d, t[6], 0.85, r)
  hat(d, t[7], 0.24, 0.09, r)
  return cinta(d, 1.5)
}
function acordes() {
  const d = vacio(COMPAS)
  const t = GOLPES.acordes
  const voces = [[45, 60, 64, 67], [50, 60, 65, 69], [43, 59, 62, 65], [48, 59, 64, 67]]
  const donde = [0, 2, 4, 6]
  donde.forEach((g, i) => voces[i].forEach((m, j) => tecla(d, t[g] + j * 0.004, m, j ? 0.2 : 0.3, (t[donde[i + 1]] ?? COMPAS) - t[g] - 0.03)))
  for (const [g, m, dur] of [[1, 76, 0.14], [3, 74, 0.14], [5, 72, 0.14], [7, 71, 0.3]]) tecla(d, t[g], m, 0.34, dur)
  let b = 0
  for (let i = 0; i < d.length; i++) {
    b += 0.35 * (d[i] - b)
    d[i] = b
  }
  polvo(d, 0.012, 5)
  return cinta(d, 0.9)
}
/** Dónde cambia «la canción» (s): el puro ruido del disco, los acordes, la batería y la voz. */
export const PARTES_CANCION = [0, 0.9, 0.9 + COMPAS, 0.9 + 2 * COMPAS]
function cancion() {
  const d = vacio(PARTES_CANCION[3])
  const [ac, ba] = [disco('acordes'), disco('bateria')]
  const mete = (x, t0, v) => x.forEach((y, i) => (d[Math.round(t0 * SR) + i] += y * v))
  mete(ac, PARTES_CANCION[1], 0.6)
  mete(ac, PARTES_CANCION[2], 0.5)
  mete(ba, PARTES_CANCION[2], 0.55)
  vocal(d, PARTES_CANCION[2] + 0.03, 57, 0.75, [730, 1090, 2440], 0.5)
  vocal(d, PARTES_CANCION[2] + 1.35, 60, 0.6, [530, 1840, 2480], 0.5)
  polvo(d, 0.07, 9)
  return cinta(d, 1)
}
/** La misma batería dos veces: para cerrar el loop hay que encontrar dónde termina el compás. */
function dosCompases() {
  const b = disco('bateria')
  const d = new Float32Array(b.length * 2)
  d.set(b)
  d.set(b, b.length)
  return d
}
/** Una caja con aire antes; `GOLPE_CAJA` = dónde pega. */
export const GOLPE_CAJA = 0.16
function unaCaja() {
  const d = vacio(0.55)
  const r = azar(31)
  for (let i = 0; i < d.length; i++) d[i] += 0.006 * r()
  caja(d, GOLPE_CAJA, 0.9, r)
  return cinta(d, 1.6)
}
/** Una nota de piano eléctrico que se apaga despacio y late un poco. */
const NOTA_HZ = 220
function nota() {
  const d = vacio(2.6)
  pon(d, 0.01, 2.55, (s) => {
    const a = Math.exp(-s / 1.9)
    return a * (0.6 * Math.sin(TAU * NOTA_HZ * s + 1.6 * Math.exp(-s / 0.5) * Math.sin(TAU * NOTA_HZ * s)) + 0.25 * Math.sin(TAU * NOTA_HZ * 1.0035 * s) + 0.16 * Math.sin(TAU * NOTA_HZ * 2.004 * s))
  })
  return cinta(d, 1)
}
/** Tres samples con ataque y cuerpo, para oír qué le pasa a un corte; pegan en `GOLPE_STAB`. */
export const GOLPE_STAB = 0.12
const STABS = { stabGrave: [[45, 57], 0.5], stabAcorde: [[57, 60, 64, 67], 0.3], stabAgudo: [[52, 64, 71], 0.38] }
const stab = ([notas, v]) => () => {
  const d = vacio(0.9)
  const r = azar(13)
  for (let i = 0; i < d.length; i++) d[i] += 0.003 * r()
  // El ataque: un golpe seco y brillante, para que se note cuando falta.
  pon(d, GOLPE_STAB, 0.06, (s) => 0.9 * r() * Math.exp(-s / 0.009))
  for (const m of notas) pon(d, GOLPE_STAB, 0.77, (s) => v * Math.sin(TAU * hz(m) * s + 1.8 * Math.exp(-s / 0.1) * Math.sin(TAU * hz(m) * s)) * (0.55 + 0.45 * Math.exp(-s / 0.05)) * Math.exp(-s / 0.9))
  return cinta(d, 1)
}

const HACER_DISCO = { bateria, acordes, cancion, dosCompases, caja: unaCaja, nota, ...Object.fromEntries(Object.entries(STABS).map(([id, x]) => [id, stab(x)])) }
const discos = new Map()
/** Las muestras de un disco (se calcula una vez). */
export function disco(id) {
  if (!discos.has(id)) discos.set(id, HACER_DISCO[id]())
  return discos.get(id)
}
/** Más discos de la app, que se calculan al pedirlos (theory/afinar.js, P3.12): { id: () => Float32Array }. */
export const sumarDiscos = (mas) => Object.assign(HACER_DISCO, mas)
/** Un disco que no es de la app (algo grabado o abierto en la Cortadora). Cada uno con su id. */
export const ponerDisco = (id, muestras) => void discos.set(id, muestras)
export const duraDisco = (id) => disco(id).length / SR

// ---------------------------------------------------------------------------
// Encontrar los golpes
// ---------------------------------------------------------------------------

const encontrados = new WeakMap()
const HOP = 128
/**
 * Los golpes de una grabación: [{ t, fuerza }], en orden. `fuerza` = cuánto sube el volumen ahí, en dB contra lo más fuerte del disco
 * (0 = el más fuerte). Se mira por separado lo grave y lo agudo: un hat casi no sube el volumen, pero sí el brillo.
 */
export function golpesDe(d) {
  let lista = encontrados.get(d)
  if (lista) return lista
  const n = Math.floor(d.length / HOP)
  const bandas = [new Float32Array(n), new Float32Array(n)]
  let [b, ant] = [0, 0]
  for (let k = 0; k < n; k++) {
    let [g, a] = [0, 0]
    for (let i = k * HOP; i < (k + 1) * HOP; i++) {
      b += 0.12 * (d[i] - b)
      const x = d[i] - ant
      ant = d[i]
      g += b * b
      a += x * x
    }
    bandas[0][k] = Math.sqrt(g / HOP)
    bandas[1][k] = Math.sqrt(a / HOP)
  }
  const maximos = bandas.map((x) => x.reduce((m, y) => Math.max(m, y), 1e-6))
  const media = (x, i, j) => {
    let s = 0
    for (let k = Math.max(0, i); k < Math.min(n, j); k++) s += x[k]
    return s / (j - i)
  }
  const sube = Array.from({ length: n }, (_, k) => {
    let m = 0
    bandas.forEach((x, q) => {
      const antes = media(x, k - 7, k)
      const ya = media(x, k, k + 4)
      // Tiene que crecer de verdad, no solo temblar.
      if (ya > antes * 1.35) m = Math.max(m, ((ya - antes) / maximos[q]) * (q ? 0.35 : 1))
    })
    return m
  })
  lista = []
  for (let k = 0; k < n; k++) {
    if (sube[k] < 0.004) continue
    // El mayor de su alrededor (unos 45 ms a cada lado).
    let esMayor = true
    for (let j = Math.max(0, k - 15); j < Math.min(n, k + 16) && esMayor; j++) if (sube[j] > sube[k] || (sube[j] === sube[k] && j < k)) esMayor = false
    if (esMayor) lista.push({ t: arranque(d, k * HOP) / SR, fuerza: 20 * Math.log10(sube[k]) })
  }
  const techo = Math.max(...lista.map((x) => x.fuerza), -99)
  lista = lista.map((x) => ({ ...x, fuerza: x.fuerza - techo }))
  encontrados.set(d, lista)
  return lista
}
/** La muestra exacta donde arranca un golpe cerca de `i`: la primera que brinca por encima de lo que ya sonaba. */
function arranque(d, i) {
  const [i0, i1] = [Math.max(0, i - 3 * HOP), Math.min(d.length, i + 4 * HOP)]
  const salto = (j) => Math.abs(d[j] - d[j - 1])
  let [antes, mayor] = [0, 0]
  for (let j = Math.max(1, i0 - 6 * HOP); j < i0; j++) antes = Math.max(antes, salto(j))
  for (let j = Math.max(1, i0); j < i1; j++) mayor = Math.max(mayor, salto(j))
  const pasa = Math.min(mayor * 0.6, Math.max(antes * 1.15, mayor * 0.12))
  for (let j = Math.max(1, i0); j < i1; j++) if (salto(j) >= pasa) return Math.max(0, j - 20)
  return i
}

/** La sensibilidad (0–1) y desde qué fuerza corta (dB). */
const UMBRAL = [-4, -42]
/** Dónde se corta: siempre en el principio y en cada golpe que alcance con esa sensibilidad. */
export function cortesDe(d, sens) {
  const minimo = UMBRAL[0] + (UMBRAL[1] - UMBRAL[0]) * tope(sens)
  return [0, ...golpesDe(d).filter((g) => g.t > 0.03 && g.fuerza >= minimo).map((g) => g.t)]
}
/** Cortes parejos, por tiempos. */
export const cortesParejos = (dur, cuantos) => Array.from({ length: cuantos }, (_, i) => (i * dur) / cuantos)
/** El golpe más cercano a `t`, si está a menos de `cerca` segundos; si no, `t`. */
export function alGolpe(d, t, cerca = 0.045, minimo = -30) {
  const g = golpesDe(d).filter((x) => x.fuerza >= minimo && Math.abs(x.t - t) <= cerca).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]
  return g ? g.t : t
}
/** Dónde termina el pedazo `i`. */
export const finDe = (cortes, i, dur) => cortes[i + 1] ?? dur
/** El pedazo que hay en el segundo `t`. */
export const pedazoEn = (cortes, t) => Math.max(0, cortes.findLastIndex((c) => c <= t))

/** Lo mismo en un sonido de `separados`: { pedazo, t }, a los `s` segundos. */
export function dondeSeparados(cortes, s, dur, hueco = HUECO) {
  const i = cortes.findLastIndex((c, k) => c + k * hueco <= s)
  const t = s - i * hueco
  return t < finDe(cortes, i, dur) ? { pedazo: i, t } : { pedazo: null, t: null }
}

/** Lo que falla en unos cortes contra los golpes buenos: { faltan, sobran } (listas de segundos). `margen` en segundos. */
export function fallaCortes(cortes, golpes, margen = 0.03) {
  const cerca = (t, l) => l.some((x) => Math.abs(x - t) <= margen)
  return { faltan: golpes.filter((g) => !cerca(g, cortes)), sobran: cortes.filter((c) => !cerca(c, golpes)) }
}
/** Cómo quedó el corte: 'juntos' (falta alguno), 'uno' (uno por golpe) o 'demas'. */
export function quedaronCortes(cortes, golpes) {
  const { faltan, sobran } = fallaCortes(cortes, golpes)
  return faltan.length ? 'juntos' : sobran.length ? 'demas' : 'uno'
}

/** Cada pedazo en el paso que le toca (0–15): así «tu orden» empieza igual que el original. */
export function ordenOriginal(cortes, dur, pasos = 16) {
  const orden = Array(pasos).fill(null)
  cortes.forEach((t, i) => (orden[Math.min(pasos - 1, Math.round((t / dur) * pasos))] = i))
  return orden
}
/** Los pasos donde cae algo al revolver: los tiempos siempre; los demás, a veces. */
const LUGARES = [0, 2, 4, 6, 7, 8, 10, 12, 14]
export function revolver(cuantos, azarDe = Math.random, pasos = 16) {
  const orden = Array(pasos).fill(null)
  for (const p of LUGARES) if (p < pasos && (p % 4 === 0 || azarDe() < 0.65)) orden[p] = p ? Math.floor(azarDe() * cuantos) : 0
  // Que no salga siempre el mismo.
  if (cuantos > 1 && new Set(orden.filter((x) => x !== null)).size < 2) orden[4] = 1
  return orden
}

// ---------------------------------------------------------------------------
// Los sonidos hechos con pedazos
// ---------------------------------------------------------------------------

/** El aire entre pedazo y pedazo de `separados` (s). */
const HUECO = 0.14
/** El fundido con el que entra y sale un pedazo (s): tan corto que no se oye, y ya no truena. */
export const FUNDIDO = { entra: 0.002, sale: 0.008 }
/** Copia el tramo [de, a) de `d` en `y` desde `t0`, sin pasar de `hasta`; lo que se pasa del final da la vuelta si `gira`. */
export function pegar(y, t0, d, de, a, { entra = FUNDIDO.entra, sale = FUNDIDO.sale, v = 1, hasta = Infinity, gira = false } = {}) {
  const i0 = Math.round(t0 * SR)
  const j0 = Math.round(de * SR)
  const L = Math.min(Math.round(a * SR), d.length) - j0
  const n = Math.min(L, Math.round((hasta - t0) * SR))
  const [e, s] = [entra * SR, sale * SR]
  for (let i = 0; i < n; i++) {
    const k = i0 + i
    if (!gira && k >= y.length) break
    y[k % y.length] += d[j0 + i] * v * Math.min(1, e ? i / e : 1, s ? (n - i) / s : 1)
  }
}
const sueltos = new Map()
export function suelto(id) {
  if (!sueltos.has(id)) {
    const d = vacio(0.4)
    const r = azar(51)
    if (id === 'bombo') bombo(d, 0, 0.6, r)
    else if (id === 'caja') caja(d, 0, 0.3, r)
    else hat(d, 0, 0.1, 0.02, r)
    sueltos.set(id, d)
  }
  return sueltos.get(id)
}
/** Un beat sencillo debajo: bombo en el 1 y dos más, caja en 2 y 4 y hats en corcheas. */
const BEAT = [['bombo', [0, 7, 10]], ['caja', [4, 12]], ['hat', [0, 2, 4, 6, 8, 10, 12, 14]]]
export const ponerBeat = (y, paso, v = 0.75, sin = null) =>
  BEAT.forEach(([id, pasos]) => id !== sin && pasos.forEach((p) => pegar(y, p * paso, suelto(id), 0, 0.4, { v, gira: true })))

const HACE = {
  /** Un tramo del disco tal cual. */
  disco: ({ disco: id, de = 0, a = duraDisco(id) }) => {
    const y = vacio(a - de)
    pegar(y, 0, disco(id), de, a)
    return y
  },
  /**
   * Un pedazo que se repite sobre un pulso: `pasos` donde cae, de `largo` pasos; con `beat`, un beat (`'sinCaja'`: solo
   * bombo y hats). `entra: 0` y `sale: 0` = sin fundidos (truena si se corta a media onda). `dura` = cuánto suena cada vez.
   */
  corte: ({ disco: id, de, a, pasos = [0, 4, 8, 12], largo = 16, beat = false, pulso = true, entra, sale, v = 0.75 }) => {
    const y = vacio(largo * PASO)
    pasos.forEach((p, i) => pegar(y, p * PASO, disco(id), de, a, { entra, sale, v, hasta: (pasos[i + 1] ?? largo) * PASO }))
    if (beat) ponerBeat(y, PASO, 0.7, beat === 'sinCaja' ? 'caja' : null)
    else if (pulso) for (let p = 0; p < largo; p += 2) pegar(y, p * PASO, suelto('hat'), 0, 0.2, { v: p % 4 ? 0.7 : 1.3 })
    return y
  },
  /** Desde el principio hasta `a`: lo que se repite. Su largo ES el sonido (el bucle lo da quien lo toca). */
  vuelta: ({ disco: id, a }) => HACE.disco({ disco: id, a }),
  /** Una nota que no se acaba: suena hasta `a`, brinca a `de` y repite; `cruce` = cuánto se funde el final con lo que hay antes de `de`. */
  sostenida: ({ disco: id, de, a, cruce = 0, dura = 4 }) => {
    const d = disco(id)
    const y = vacio(dura)
    const [i0, i1, c] = [de, a, Math.min(cruce, de)].map((x) => Math.round(x * SR))
    for (let k = 0; k < y.length; k++) {
      const j = k < i1 ? k : i0 + ((k - i1) % (i1 - i0))
      const queda = i1 - j
      const u = c && queda <= c ? 1 - queda / c : 0
      y[k] = (d[j] * (1 - u) + (u ? d[j - (i1 - i0)] * u : 0)) * Math.min(1, (y.length - k) / 2000)
    }
    return y
  },
  /** Los pedazos uno por uno, con aire en medio: se oye qué trae cada uno. */
  separados: ({ disco: id, cortes, hueco = HUECO }) => {
    const dur = duraDisco(id)
    const y = vacio(dur + cortes.length * hueco)
    cortes.forEach((c, i) => pegar(y, c + i * hueco, disco(id), c, finDe(cortes, i, dur)))
    return y
  },
  /**
   * Los pedazos en otro orden: `orden` = por cada paso, qué pedazo entra (o null). Cada uno calla al anterior, salvo con `encima`. `beat`: con
   * un beat debajo. `paso` = segundos por paso (si no, el disco entre los pasos).
   */
  orden: ({ disco: id, cortes, orden, encima = false, beat = false, paso, v = 1 }) => {
    const dur = duraDisco(id)
    const p = paso ?? dur / orden.length
    const y = vacio(p * orden.length)
    const cuando = orden.flatMap((x, i) => (x === null || x >= cortes.length ? [] : [i]))
    cuando.forEach((i, k) => {
      const c = cortes[orden[i]]
      // Encimados, además, cada pedazo se alarga: es lo que pasa si nadie lo calla.
      pegar(y, i * p, disco(id), c, encima ? Math.min(dur, c + 6 * p) : finDe(cortes, orden[i], dur), { v: encima ? v * 0.7 : v, gira: true, hasta: encima ? Infinity : (cuando[k + 1] ?? orden.length + cuando[0]) * p })
    })
    if (beat) ponerBeat(y, p)
    for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * 0.95)
    return y
  },
}
registrar(HACE)

/** Dónde va el loop: el pedazo que suena y en qué segundo del disco, a los `s` segundos de un `orden` (`p` = lo que dura un paso). */
export function dondeOrden({ cortes, orden }, s, dur, p = dur / orden.length) {
  const paso = Math.floor(s / p)
  for (let k = 0; k < orden.length; k++) {
    const i = (paso - k + orden.length) % orden.length
    if (orden[i] === null || orden[i] >= cortes.length) continue
    const t = cortes[orden[i]] + s - (paso - k) * p
    return { paso, pedazo: t < finDe(cortes, orden[i], dur) ? orden[i] : null, t }
  }
  return { paso, pedazo: null, t: null }
}

// ---------------------------------------------------------------------------
// Las cuentas de los pasos
// ---------------------------------------------------------------------------

/** Dónde quedó el inicio de un pedazo contra su golpe: 'tarde' (hay aire antes) | 'justo' | 'mocho' (se comió el ataque) | null (en medio). */
export function queInicio(de, golpe) {
  const x = de - golpe
  return x < -0.03 ? 'tarde' : x > 0.012 ? 'mocho' : Math.abs(x) < 0.006 ? 'justo' : null
}
/** ¿El loop mide un compás? null | 'corto' | 'largo'. */
export const fallaVuelta = (a, bueno = COMPAS, margen = 0.02) => (a < bueno - margen ? 'corto' : a > bueno + margen ? 'largo' : null)
/** El centro de la nota que se repite: vueltas enteras de la onda, para que el brinco sea de volumen y de timbre, no de fase. */
export const CENTRO = [0.01 + 110 / NOTA_HZ, 0.01 + 220 / NOTA_HZ]
/** Los cuatro pedazos del dictado: uno por tiempo, desde donde pega cada golpe. */
export const CUARTOS = [0, 2, 4, 6].map((i) => GOLPES.bateria[i])
/** Qué tiempos no son los de la meta. */
export const ordenMal = (tuyo, meta) => tuyo.flatMap((x, i) => (x === meta[i] ? [] : [i]))
/** Cuatro pedazos, uno por tiempo, como `orden` de 16 pasos. */
export const enPasos = (cuatro) => Array.from({ length: 16 }, (_, p) => (p % 4 ? null : cuatro[p / 4]))

/** Lo que le puede pasar a un corte de un stab (nivel 13 de Timbre y paso 4). Dura menos que medio tiempo: así el clic no cae junto con el pulso. */
export const FALLAS_CORTE = ['limpio', 'tarde', 'mocho', 'truena']
export function corteCon(falla, id = 'stabAcorde') {
  const de = GOLPE_STAB - 0.001
  if (falla === 'tarde') return { disco: id, de: de - 0.1, a: de + 0.25 }
  if (falla === 'mocho') return { disco: id, de: de + 0.045, a: de + 0.295 }
  if (falla === 'truena') return { disco: id, de, a: enCresta(disco(id), de + 0.25), sale: 0 }
  return { disco: id, de, a: de + 0.25 }
}
/** El segundo más cercano después de `t` donde la onda está en su punto más alto (en ~12 ms): el peor lugar para cortar. */
export function enCresta(d, t) {
  const i = Math.round(t * SR)
  let m = i
  for (let j = i; j < i + 530; j++) if (Math.abs(d[j]) > Math.abs(d[m])) m = j
  return (m + 1) / SR
}
