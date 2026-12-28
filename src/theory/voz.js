// LA CADENA DE VOZ (P4.4; propuesta aprobada: https://claude.ai/artifact/8CQwA9aDruESRCuHjbFDPK): una voz calculada muestra a muestra, para poder
// mover el volumen y la nota de cada sílaba, ponerle una fila de efectos en cualquier orden y MEDIR lo que se oye. Una toma = {
//   notas, real, tau,          la nota de cada sílaba; real = como sale de la garganta; tau = lo que tarda el afinador (s; null = sin él)
//   soplo,                     el aire de la «p» en el micrófono
//   gan, luego,                dB de cada sílaba (0 = todas parejas), antes o después de los efectos
//   orden, cuanto,             los efectos, de izquierda a derecha, y cuánto de cada uno (0 … 1; NORMAL si no se dice)
//   doble, solo,               otra toma de la misma persona (1 | 2) · solo estas sílabas
// }. Las cuentas, sin navegador: la toca audio/toma.js (`inst: 'toma'`) y la dibujan components/Cadena.jsx y components/Silabas.jsx.
import { aMixer, mapa as unMapa, EN_GRUPOS } from './buses.js'
import { BIEN, loopKit } from './kit.js'
import { BPM_MEZCLA, PASOS_MEZCLA, SEIS, enSitio } from './mezcla.js'

export const SR_VOZ = 44100
/** Lo que dura un paso (s) y la frase (muestras). */
export const PASO_VOZ = 15 / BPM_MEZCLA
export const LARGO_VOZ = Math.round(PASOS_MEZCLA * PASO_VOZ * SR_VOZ)
const TAU = 2 * Math.PI
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
const aDb = (x) => 20 * Math.log10(Math.max(x, 1e-6))
const deDb = (d) => 10 ** (d / 20)

/** Lo que dura una ese y el silencio antes de una «p» o una «k» (s). */
const ESE = 0.1
const CORTE_P = 0.035
/** La frase, en La menor: sílaba, paso, pasos que dura, nota, consonante del principio, vocal, ¿acaba en ese? */
export const FRASE = [
  ['pa', 0, 2, 57, 'p', 'a'], ['sas', 2, 3.6, 60, 's', 'a', true], ['por', 6, 2, 59, 'p', 'o'], ['mi', 8, 2, 57, 'm', 'i'], ['ca', 10, 2, 60, 'k', 'a'], ['lle', 12, 2.6, 57, 'l', 'e'],
  ['y', 17, 1, 55, '', 'i'], ['no', 18, 2, 57, 'n', 'o'], ['di', 20, 2, 60, 'd', 'i'], ['ces', 22, 2.8, 62, 's', 'e', true], ['na', 25, 2, 60, 'n', 'a'], ['da', 27, 3.2, 57, 'd', 'a'],
].map(([texto, paso, largo, nota, ini, vocal, ese]) => ({ texto, paso, largo, nota, ini, vocal, ese, a: paso * PASO_VOZ, z: (paso + largo) * PASO_VOZ }))
export const NOTAS = FRASE.map((s) => s.nota)
/** Dónde hay eses (s). */
export const ESES = FRASE.flatMap((s) => [...(s.ini === 's' ? [[s.a, s.a + ESE]] : []), ...(s.ese ? [[s.z - ESE, s.z]] : [])])

// ---------------------------------------------------------------------------
// Cantar
// ---------------------------------------------------------------------------
const FORMANTES = { a: [760, 1150, 2500], e: [500, 1800, 2500], i: [300, 2200, 3000], o: [520, 900, 2450], m: [280, 1000, 2300], n: [280, 1300, 2400], l: [340, 1700, 2600], d: [300, 1600, 2600] }

/** Un filtro de segundo orden, como función de una muestra. */
function biquad(tipo, f, q = 0.707, g = 0) {
  const w = (TAU * f) / SR_VOZ
  const c = Math.cos(w)
  const al = Math.sin(w) / (2 * q)
  const A = 10 ** (g / 40)
  const r = 2 * Math.sqrt(A) * al
  const [b0, b1, b2, a0, a1, a2] = {
    hp: () => [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al],
    lp: () => [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al],
    hs: () => [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r), A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r],
  }[tipo]()
  let [x1, x2, y1, y2] = [0, 0, 0, 0]
  return (x) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    return y
  }
}

/** Lo que se desafina en cada sílaba (semitonos) al salir de la garganta. */
const DESVIO = [0.35, -0.45, 0.5, -0.3, 0.45, -0.5, 0.3, -0.4, 0.45, -0.55, 0.4, -0.35]
/** Las muestras que dura cada punto de la altura. */
const SALTO = 64
/** Cuánto desafina y cuándo tiembla una segunda toma. */
const DOBLES = { 1: { semis: 0.13, fase: 1.9, tarde: 0.017 }, 2: { semis: -0.15, fase: 4.1, tarde: 0.026 } }
/**
 * La nota que canta en cada momento, en semitonos: { sale (la que se oye), natural (sin afinador), salto (muestras por punto) }.
 * `real` = entra por abajo, tiembla y se pasa.
 */
export function altura({ notas = NOTAS, real = false, tau = 0, doble } = {}) {
  const puntos = Math.ceil(LARGO_VOZ / SALTO)
  const [sale, natural] = [new Float32Array(puntos), new Float32Array(puntos)]
  const otra = DOBLES[doble] ?? { semis: 0, fase: 0 }
  let [k, v, corrige] = [0, notas[0], 0]
  for (let i = 0; i < puntos; i++) {
    const t = (i * SALTO) / SR_VOZ
    while (k + 1 < FRASE.length && t >= FRASE[k + 1].a - 0.01) k++
    const desde = Math.max(0, t - FRASE[k].a)
    const meta = notas[k] + (real ? DESVIO[k] - 1.6 * Math.exp(-desde / 0.05) : 0)
    v += (meta - v) * (1 - Math.exp(-SALTO / SR_VOZ / 0.018))
    const n = v + otra.semis + (real ? 0.42 : 0.2) * Math.sin(TAU * 5.6 * t + otra.fase) * Math.min(1, desde * 5)
    natural[i] = n
    if (real && tau !== null) {
      const falta = notas[k] - n
      corrige = tau ? corrige + (falta - corrige) * (1 - Math.exp(-SALTO / SR_VOZ / tau)) : falta
      sale[i] = n + corrige
    } else sale[i] = n
  }
  return { sale, natural, salto: SALTO }
}

/** Cada cuántas muestras descansa un cálculo largo: así la pantalla y el beat no se detienen. */
const TROZO = 6000

/** La voz cantada: una garganta con tres resonancias, eses de ruido y el aire de la «p». */
function* cantar({ notas, real, tau, soplo = 0, doble }) {
  let semilla = 7 + (doble ?? 0)
  const azar = () => {
    semilla = (semilla * 16807) % 2147483647
    return semilla / 1073741823.5 - 1
  }
  const d = new Float32Array(LARGO_VOZ)
  const { sale } = altura({ notas, real, tau, doble })
  const f = [...FORMANTES.a]
  const Q = [7, 9, 11]
  const G = [1, 0.62, 0.34]
  const [banda, baja, g] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
  const [ese1, ese2, golpe] = [biquad('hp', 4600), biquad('hp', 5200), biquad('hp', 1500)]
  let [fase, amp, k, garganta] = [0, 0, 0, 0]
  const seda = (x, largo) => (x < 0 || x > largo ? 0 : Math.min(1, x / 0.018, (largo - x) / 0.03))
  for (let i = 0; i < LARGO_VOZ; i++) {
    if (i % TROZO === 0) yield
    const t = i / SR_VOZ
    while (k + 1 < FRASE.length && t >= FRASE[k + 1].a) k++
    const s = FRASE[k]
    const u = t - s.a
    const fin = s.z - (s.ese ? ESE : 0)
    const seca = s.ini === 'p' || s.ini === 'k'
    const empieza = s.ini === 's' ? ESE : seca ? CORTE_P + 0.012 : 0
    const suave = s.ini && 'mnld'.includes(s.ini) && u < 0.055
    if (i % 32 === 0) {
      const meta = FORMANTES[suave ? s.ini : s.vocal]
      for (let j = 0; j < 3; j++) {
        f[j] += (meta[j] - f[j]) * 0.05
        g[j] = 2 * Math.sin((Math.PI * f[j]) / SR_VOZ)
      }
    }
    const meta = u < empieza || t > fin ? 0 : suave ? 0.5 : 1
    amp += (meta - amp) * (meta > amp ? 0.0025 : 0.0016)
    const paso = hz(sale[(i / SALTO) | 0]) / SR_VOZ
    fase += paso
    if (fase >= 1) fase -= 1
    let sierra = 2 * fase - 1
    // La esquina de la sierra, redondeada: sin ella rechina.
    if (fase < paso) {
      const z = fase / paso
      sierra -= z + z - z * z - 1
    } else if (fase > 1 - paso) {
      const z = (fase - 1) / paso
      sierra -= z * z + z + z + 1
    }
    garganta += 0.35 * (sierra - garganta)
    const r = azar()
    const aire = amp * (garganta + 0.05 * r)
    let boca = 0
    for (let j = 0; j < 3; j++) {
      const h = aire - baja[j] - banda[j] / Q[j]
      banda[j] += g[j] * h
      baja[j] += g[j] * banda[j]
      boca += ((G[j] * banda[j]) / Q[j]) * 3
    }
    const cuantaEse = (s.ini === 's' ? seda(u, ESE + 0.02) : 0) + (s.ese ? seda(t - fin, ESE) : 0)
    const siseo = ese2(ese1(r)) * cuantaEse * 0.2
    const chasquido = seca ? golpe(r) * Math.exp(-Math.abs(u - 0.01) / 0.008) * 0.2 : 0
    const viento = soplo && s.ini === 'p' ? soplo * Math.sin(TAU * 46 * u) * Math.min(1, u / 0.01) * Math.exp(-u / 0.12) : 0
    d[i] = 0.55 * boca + siseo + chasquido + viento
  }
  return d
}

/** Cambia el volumen de cada sílaba (dB), sin brincos entre una y otra. */
function conVolumen(d, dbs) {
  const o = new Float32Array(LARGO_VOZ)
  let [k, g] = [0, deDb(dbs[0])]
  for (let i = 0; i < LARGO_VOZ; i++) {
    while (k + 1 < FRASE.length && i / SR_VOZ >= FRASE[k + 1].a - 0.008) k++
    g += (deDb(dbs[k]) - g) * 0.003
    o[i] = d[i] * g
  }
  return o
}

// ---------------------------------------------------------------------------
// Los efectos
// ---------------------------------------------------------------------------
/** Lo que se pone de cada uno en la lección. */
export const NORMAL = 0.7
/** En el orden en que suelen ir. */
export const CADENA = ['corte', 'compresor', 'brillo', 'eses', 'cuarto']
const tope = (v, a, b) => Math.max(a, Math.min(b, v))

/** Un compresor: umbral (dB), cuánto de lo que pasa se quita, ataque y release (s) y lo que se sube al salir (dB). */
function comprime(umbral, quita, ataque, release, sube) {
  let [e, g] = [0, 0]
  const [baja, vuelve] = [ataque, release].map((s) => 1 - Math.exp(-1 / (s * SR_VOZ)))
  return (x) => {
    e = Math.max(Math.abs(x), e * 0.9994)
    const m = Math.max(0, aDb(e) - umbral) * quita
    g += (m - g) * (m > g ? baja : vuelve)
    return x * deDb(sube - g)
  }
}
/** Cada efecto, como función de una muestra. `k` = 1 es lo normal. */
const HACE = {
  corte: (k) => {
    const f = 40 * (130 / 40) ** k
    const [a, b] = [biquad('hp', f), biquad('hp', f)]
    return (x) => b(a(x))
  },
  compresor: (k) => comprime(-22, Math.min(0.95, 0.82 * k), 0.002, 0.16, 9 * k),
  brillo: (k) => biquad('hs', 4500, 0.707, 9 * k),
  eses: (k) => {
    const [a, b, abajo] = [biquad('hp', 5000), biquad('hp', 5000), biquad('lp', 3400)]
    let [e, g] = [0, 0]
    return (x) => {
      const cuerpo = abajo(x)
      e = Math.max(Math.abs(b(a(x))), e * 0.998)
      const m = k * tope((aDb(e) + 20) * 0.9, 0, 16)
      g += (m - g) * (m > g ? 0.02 : 0.0012)
      return cuerpo + (x - cuerpo) * deDb(-g)
    }
  },
  cuarto: (k) => {
    const lineas = [1557, 1789, 2011, 2357].map((n) => ({ z: new Float32Array(n), p: 0, vuelve: 10 ** ((-3 * n) / SR_VOZ / 1.3), suave: 0 }))
    const difusores = [347, 113].map((n) => ({ z: new Float32Array(n), p: 0 }))
    return (x) => {
      let s = 0
      for (const l of lineas) {
        const y = l.z[l.p]
        l.suave += 0.45 * (y - l.suave)
        l.z[l.p] = x + l.vuelve * l.suave
        l.p = (l.p + 1) % l.z.length
        s += y
      }
      for (const a of difusores) {
        const y = a.z[a.p]
        const v = s + 0.6 * y
        a.z[a.p] = v
        a.p = (a.p + 1) % a.z.length
        s = y - 0.6 * v
      }
      return x + 0.085 * k * s
    }
  },
  // Los de las preguntas: uno que baja unos 17 dB de golpe, otro que baja la mitad (van dos) y una manta sobre el micrófono.
  fuerte: () => comprime(-25.7, 0.92, 0.001, 0.03, 12),
  suave: () => comprime(-25, 0.55, 0.012, 0.2, 5),
  manta: (k) => biquad('hs', 1800, 0.707, -14 * k),
}

const media = (l) => l.reduce((a, b) => a + b, 0) / l.length
function energia(d, a, z) {
  let [s, n] = [0, 0]
  for (let i = Math.max(0, Math.round(a * SR_VOZ)); i < Math.min(d.length, z * SR_VOZ); i++) [s, n] = [s + d[i] * d[i], n + 1]
  return aDb(Math.sqrt(s / Math.max(1, n)))
}
/**
 * Lo que se oye de verdad en una toma (dB): `m` = el cuerpo medio; lo demás, contra él: `cuerpo` de cada sílaba, sus `eses`, lo que queda
 * en la `pausa` y cuánto pierden las sílabas con «p» (`soplo`).
 */
export function medir(d) {
  const c = FRASE.map((s) => energia(d, s.a + (s.ini === 's' ? ESE + 0.03 : 0.06), s.z - (s.ese ? ESE + 0.02 : 0.05)))
  const m = media(c)
  return {
    cuerpo: c.map((x) => x - m),
    m,
    eses: media(ESES.map(([a, z]) => energia(d, a + 0.02, z - 0.015))) - m,
    pausa: energia(d, 15.2 * PASO_VOZ, 16.9 * PASO_VOZ) - m,
    soplo: media([c[0], c[2]]) - media([c[1], c[3], c[4], c[5]]),
  }
}

/** A cuánto queda el cuerpo de una toma (dB): todas al mismo volumen. */
const CUERPO = -19
function nivelar(d, m = medir(d).m) {
  const g = deDb(CUERPO - m) * 1.05
  for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * g) / 1.05
  return d
}
/** Pasa unas muestras por la fila de efectos, dos vueltas seguidas: el final cae en el principio. */
function* pasar(d, orden, cuanto = {}) {
  const f = orden.filter((id) => (cuanto[id] ?? NORMAL) > 0).map((id) => HACE[id]((cuanto[id] ?? NORMAL) / NORMAL))
  const o = new Float32Array(d.length)
  for (let v = 0; v < 2; v++)
    for (let i = 0; i < d.length; i++) {
      if (i % TROZO === 0) yield
      let x = d[i]
      for (const h of f) x = h(x)
      if (v) o[i] = x
    }
  return o
}

const crudas = new Map()
let pareja = null
/** Los dB que dejan parejas las sílabas (la garganta no las hace iguales) y el cuerpo que queda. */
function* parejas() {
  if (!pareja) {
    const base = yield* cruda({})
    const dbs = medir(base).cuerpo.map((x) => -x)
    pareja = { dbs, m: medir(conVolumen(base, dbs)).m }
  }
  return pareja
}
function* cruda({ notas = NOTAS, real = false, tau = 0, soplo = 0, doble }) {
  const clave = JSON.stringify([notas, real, tau, soplo, doble])
  if (!crudas.has(clave)) recordar(crudas, clave, yield* cantar({ notas, real, tau, soplo, doble }), 6)
  return crudas.get(clave)
}
function recordar(donde, clave, valor, cuantas) {
  if (donde.size >= cuantas) donde.delete(donde.keys().next().value)
  donde.set(clave, valor)
}

function* hacer(v) {
  let d = yield* cruda(v)
  let m
  if (v.gan) {
    const p = yield* parejas()
    d = conVolumen(d, v.gan.map((g, i) => g + p.dbs[i]))
    m = p.m
  }
  // Con efectos, se nivela por lo que sale. Sin ellos, siempre igual: mover una sílaba no cambia a las demás.
  if (v.orden) {
    d = yield* pasar(d, v.orden, v.cuanto)
    m = undefined
  } else d = d.slice()
  nivelar(d, m)
  if (v.luego) d = conVolumen(d, v.luego)
  if (v.solo) d = conVolumen(d, FRASE.map((_, i) => (v.solo.includes(i) ? 0 : -90)))
  const tarde = Math.round((DOBLES[v.doble]?.tarde ?? 0) * SR_VOZ) + Math.round((v.corre ?? 0) * PASO_VOZ * SR_VOZ)
  return tarde ? Float32Array.from(d, (_, i) => d[(i - tarde + LARGO_VOZ) % LARGO_VOZ]) : d
}

/** Lo que se oye de una grabación (dB): su volumen medio sin contar las pausas. */
function cuerpoGrabado(d) {
  const n = Math.round(0.04 * SR_VOZ)
  const l = Array.from({ length: Math.floor(d.length / n) }, (_, i) => energia(d, (i * n) / SR_VOZ, ((i + 1) * n) / SR_VOZ))
  const tope = [...l].sort((a, b) => b - a)[Math.floor(l.length * 0.03)]
  return media(l.filter((x) => x > tope - 18))
}
/** Una grabación por la cadena (tu voz en la Caja de ritmos: theory/vozCaja.js). */
export function* grabada(d, cuanto) {
  // Entra al volumen de la voz de la lección: los umbrales de la cadena son los mismos.
  const g = deDb(CUERPO - cuerpoGrabado(d))
  const o = yield* pasar(d.map((x) => x * g), CADENA, cuanto)
  return nivelar(o, cuerpoGrabado(o))
}
const hechas = new Map()
const claveToma = (v) => JSON.stringify(v)
/** Las muestras de una toma, ya. */
export function muestrasToma(v) {
  const clave = claveToma(v)
  if (!hechas.has(clave)) {
    const g = hacer(v)
    let x = g.next()
    while (!x.done) x = g.next()
    recordar(hechas, clave, x.value, 16)
  }
  return hechas.get(clave)
}
export const estaLista = (v) => hechas.has(claveToma(v))
const respira = () => new Promise((r) => setTimeout(r, 0))
/** Hace un cálculo largo sin detener la pantalla; null si `sigue()` dice que ya no hace falta. */
export async function aRatos(g, sigue = () => true) {
  let x = g.next()
  let desde = performance.now()
  while (!x.done) {
    if (performance.now() - desde > 12) {
      await respira()
      if (!sigue()) return null
      desde = performance.now()
    }
    x = g.next()
  }
  return x.value
}
/** Lo mismo, a ratos: sin detener la pantalla ni el beat. null si `sigue()` dice que ya no hace falta. */
export async function prepararToma(v, sigue) {
  const clave = claveToma(v)
  if (!hechas.has(clave)) {
    const d = await aRatos(hacer(v), sigue)
    if (!d) return null
    if (!hechas.has(clave)) recordar(hechas, clave, d, 16)
  }
  return hechas.get(clave)
}

// ---------------------------------------------------------------------------
// La cadena (S50)
// ---------------------------------------------------------------------------
/** Lo que hace cada efecto. */
export const EFECTOS_VOZ = {
  corte: { nombre: 'Corte', hace: 'Quita lo muy grave: ruidos y soplos del micrófono.' },
  compresor: { nombre: 'Compresor', hace: 'Baja lo que sobresale. Todo queda más parejo.' },
  brillo: { nombre: 'Brillo', hace: 'Sube los agudos. También sube las eses.' },
  eses: { nombre: 'Eses', hace: 'Un de-esser: baja solo las eses que pasan de su límite.' },
  cuarto: { nombre: 'Cuarto', hace: 'Una reverb: lo que sigue sonando cuando la voz calla.' },
}
/** La toma de la lección, sin efectos. */
export const CRUDA = { soplo: 1.6 }
export const conCadena = (orden, cuanto) => ({ ...CRUDA, orden, ...(cuanto ? { cuanto } : {}) })
export const TERMINADA = conCadena(CADENA)

const [PA, , POR] = FRASE
const FALLAS = [
  {
    id: 'soplo',
    mal: (m) => m.soplo < -2.5,
    ids: ['corte', 'compresor'],
    texto: 'El compresor oye el **soplo de la «p»** y baja la voz entera. Que alguien se lo quite antes.',
    donde: [PA, POR].map((s) => [s.a, s.z]),
  },
  {
    id: 'eses',
    mal: (m) => m.eses > -5,
    ids: ['brillo', 'eses'],
    texto: 'Las eses ya estaban en calma y alguien **las volvió a subir**. ¿Quién sube los agudos?',
    donde: ESES,
  },
  {
    id: 'pausa',
    mal: (m) => m.pausa > -16,
    ids: ['cuarto', 'compresor'],
    texto: 'En las pausas el compresor sube **lo que quede sonando**, y ahora queda el cuarto.',
    donde: [[14.6 * PASO_VOZ, 17 * PASO_VOZ]],
  },
]
export const fallaDe = (id) => FALLAS.find((f) => f.id === id)
/** Lo primero que se oye mal en unas muestras: la falla `primero`, si está; o cualquiera; o null. */
export function fallaCadena(d, primero) {
  const m = medir(d)
  return [fallaDe(primero), ...FALLAS].find((f) => f?.mal(m)) ?? null
}
/** Lo que se avisa en «Tu cadena», donde también se puede poner de más. */
const DE_MAS = {
  soplo: { ids: ['corte'], texto: 'El soplo de la «p» **hunde** la voz: ponle Corte, antes del compresor.' },
  eses: { ids: ['brillo', 'eses'], texto: 'Las **eses raspan**: menos Brillo, o el de-esser después de él.' },
  pausa: { ids: ['cuarto'], texto: 'Las pausas ya **no callan**: menos Cuarto, o ponlo al final.' },
}
export function avisoCadena(d) {
  const f = fallaCadena(d)
  return f && { ...DE_MAS[f.id], donde: f.donde }
}
export const esEse = (t) => ESES.some(([a, z]) => t >= a && t <= z)
/** El pico de cada pedacito, para dibujar la onda. */
export const picos = (d, cuantos, a = 0, z = d.length) =>
  Array.from({ length: cuantos }, (_, i) => {
    let p = 0
    for (let j = Math.floor(a + (i * (z - a)) / cuantos), fin = Math.floor(a + ((i + 1) * (z - a)) / cuantos); j < fin; j += 3) p = Math.max(p, Math.abs(d[j]))
    return p
  })

// ---------------------------------------------------------------------------
// Sílaba por sílaba (S51)
// ---------------------------------------------------------------------------
export const DB_SILABA = [-14, 12]
export const NOTA_SILABA = [54, 63]
const ESCALA = [9, 11, 0, 2, 4, 5, 7]
export const enEscala = (m) => ESCALA.includes(m % 12)
const NOMBRES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si']
export const nombreNota = (m) => NOMBRES[m % 12]
export const PAREJAS = FRASE.map(() => 0)
const lista = (ids) => {
  const l = ids.map((k) => `«${FRASE[k].texto}»`)
  return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`
}

/** Las sílabas que se salen (dB contra la de en medio): { ids, texto } de la peor, o null. */
export function fallaVolumen(v) {
  const enMedio = [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]
  const peor = v.map((g, k) => ({ k, sale: g - enMedio })).sort((a, b) => Math.abs(b.sale) - Math.abs(a.sale))[0]
  if (Math.abs(peor.sale) <= 3.2) return null
  return { ids: [peor.k], texto: `**${lista([peor.k])}** todavía ${peor.sale < 0 ? 'se pierde' : 'salta'}.` }
}
/** Las notas que no caben en la escala o que ya son otra melodía. */
export function fallaNota(v) {
  const fuera = v.flatMap((m, k) => (enEscala(m) ? [] : [k]))
  if (fuera.length) return { ids: fuera, texto: `**${lista(fuera)}**: ${fuera.length > 1 ? 'caen' : 'cae'} entre dos notas de la escala.` }
  const lejos = v.flatMap((m, k) => (Math.abs(m - NOTAS[k]) > 2 ? [k] : []))
  return lejos.length ? { ids: lejos, texto: `**${lista(lejos)}** ya cabe, pero cambió la melodía. Llévala a la **más cercana**.` } : null
}
export const FALLA_SILABAS = { volumen: fallaVolumen, nota: fallaNota }
export const tomaSilabas = { volumen: (v) => ({ gan: v }), nota: (v) => ({ notas: v, gan: PAREJAS }), velocidad: (tau) => ({ real: true, tau, gan: PAREJAS }) }

/** Lo que tarda el afinador (s) con su perilla en `x` (0 … 100): arriba de 97, nada. */
export const tauDe = (x) => (x >= 97 ? 0 : Math.round(0.6 * (0.012 / 0.6) ** (x / 100) * 1000) / 1000)

// ---------------------------------------------------------------------------
// La voz con el beat
// ---------------------------------------------------------------------------
/** El beat que la acompaña: el de la P4.3, sin su melodía. */
export const BEAT_VOZ = SEIS.filter((id) => id !== 'melodia')
/** Las fuerzas con las que cada voz queda bien en su sitio (medidas: docs/pruebas/voz.mjs): la principal, delante del beat. */
export const FUERZA_VOZ = { voz: 1.15, dobleA: 0.42, dobleB: 0.42, adlibs: 0.4 }
/** Los eventos de una toma: una rebanada por paso, así lo que cambia se oye en el paso que sigue. `voz` = una toma o una función que la da. */
export const eventosToma = (voz, { canal = 'voz', pasos = [0, PASOS_MEZCLA], en = 0 } = {}) =>
  Array.from({ length: pasos[1] - pasos[0] }, (_, i) => ({ nota: 'voz', inicio: en + i, duracion: 1, velocity: FUERZA_VOZ[canal], inst: 'toma', toma: { voz, paso: pasos[0] + i, canal } }))

const DE_APOYO = ['dobleA', 'dobleB', 'adlibs']
const conVoz = (m) => unMapa({ ...m, sale: { ...EN_GRUPOS, ...Object.fromEntries(['voz', ...DE_APOYO].map((id) => [id, ['master']])), ...m?.sale } })
/** El Mixer de la voz con su beat. `beat: false` = ella sola (los demás, callados). `escena` = el lugar de las voces (theory/mezcla.js); la que falte, callada. */
export function mixerVoz({ beat = true, mapa, escena } = {}) {
  const ids = [...BEAT_VOZ, 'voz', ...(escena ? DE_APOYO : [])]
  const m = aMixer(conVoz(mapa), { mezcla: { ...enSitio({}, BEAT_VOZ), ...(escena ?? enSitio({}, ['voz'])) }, ids })
  if (!beat) for (const id of BEAT_VOZ) m.canales[id].db = -90
  return m
}

/**
 * La voz con su beat, dos compases. Con `despues`, el primer compás con una toma y luego el mismo con la otra. `voces` = { canal: toma },
 * más voces · `mapa` y `despuesMapa`: theory/buses.js.
 */
export function loopVoz(voz, { despues, beat = true, mapa, despuesMapa, voces = {}, escena, efectos, etiqueta, vueltas = 1 } = {}) {
  const dos = Boolean(despues || despuesMapa)
  const loop = loopKit(BIEN, { cual: beat ? BEAT_VOZ : [], ...(dos ? { despues: BIEN } : {}), vueltas, etiqueta, efectos })
  const suya = dos ? [...eventosToma(voz, { pasos: [0, 16] }), ...eventosToma(despues ?? voz, { pasos: [0, 16], en: 16 })] : eventosToma(voz)
  return {
    ...loop,
    groove: [...loop.groove, ...suya, ...Object.entries(voces).flatMap(([canal, v]) => eventosToma(v, { canal }))],
    mixer: mixerVoz({ beat, mapa, escena }),
    ...(despuesMapa ? { mixerDespues: mixerVoz({ beat, mapa: despuesMapa, escena }), cambio: 16 * PASO_VOZ } : {}),
  }
}
/** Las tomas que van a sonar en un sonido. */
export const tomasDe = ({ groove }) => (Array.isArray(groove) ? [...new Set(groove.filter((e) => e.toma).map((e) => e.toma.voz))].filter((v) => typeof v !== 'function') : [])
/** Prepara, a ratos, todas las tomas de los sonidos de un paso, para que el primer toque no espere. */
export async function prepararPaso(paso, sigue) {
  const sonidos = [...(paso.rondas ?? []).flatMap((r) => r.sonidos ?? []), ...(paso.lados ?? []).flatMap((l) => l.sonido ?? [])]
  for (const v of sonidos.flatMap(tomasDe)) if (sigue()) await prepararToma(v, sigue)
}

/** Como sale del micrófono: unas sílabas fuertes, otras flojas, y el aire de la «p». */
export const DESPAREJA = [0, 4, -4, 2, 5, -6, -2, 3, -5, 4, -4, 1]
/** Los cuatro problemas de «¿Qué efecto falla?»: la misma toma, sin uno de sus efectos. */
const SIN = {
  corte: { ...CRUDA, soplo: 3, orden: ['compresor', 'brillo', 'eses', 'cuarto'] },
  compresor: { gan: DESPAREJA.map((g) => g * 1.8), orden: ['corte', 'brillo', 'eses', 'cuarto'] },
  brillo: { ...CRUDA, orden: ['corte', 'compresor', 'manta', 'eses', 'cuarto'] },
  eses: conCadena(['corte', 'compresor', 'brillo', 'cuarto'], { brillo: 0.9 }),
}
/** Un compás con la cadena completa y el mismo sin ese efecto; y su dibujo para la respuesta. */
export const sinEfecto = (id) => ({ sonidos: [loopVoz(TERMINADA, { despues: SIN[id], beat: false, etiqueta: 'Bien y mal' })], mezcla: { voz: { antes: TERMINADA, ahora: SIN[id] } } })

// ---------------------------------------------------------------------------
// Principal, dobles y adlibs (S45)
// ---------------------------------------------------------------------------
const VOZ_LISTA = { real: true, tau: 0.08, gan: PAREJAS, orden: CADENA.slice(0, 4) }
export const VOCES = {
  voz: VOZ_LISTA,
  dobleA: { ...VOZ_LISTA, tau: 0.2, doble: 1 },
  dobleB: { ...VOZ_LISTA, tau: 0.2, doble: 2 },
  adlibs: { ...VOZ_LISTA, notas: NOTAS.map((m) => m + 12), solo: [4, 5], corre: 5, orden: CADENA },
}
/** Los pasos en que canta cada una: lo que late en el escenario. */
export const GOLPES_VOCES = { ...Object.fromEntries(['voz', 'dobleA', 'dobleB'].map((id) => [id, FRASE.map((s) => s.paso)])), adlibs: [15, 17] }
/** Lo primero que falla en el lugar de las voces: { ids, texto }, o null. */
export function fallaVoces(m) {
  const x = (id) => m[id][0]
  const y = (id) => m[id][1]
  if (Math.abs(x('voz')) > 0.18) return { ids: ['voz'], texto: 'La **principal** cuenta la historia: déjala en el **centro**.' }
  if (y('voz') < 0.55) return { ids: ['voz'], texto: 'La **principal** se fue lejos. Tráela hacia ti.' }
  const dobles = ['dobleA', 'dobleB'].filter((id) => m[id])
  const encima = dobles.filter((id) => y(id) > y('voz') - 0.15)
  if (encima.length) return { ids: encima, texto: 'Los **dobles** compiten con la principal. Aléjalos.' }
  if (dobles.length === 2 && !(x('dobleA') * x('dobleB') < 0 && Math.min(Math.abs(x('dobleA')), Math.abs(x('dobleB'))) > 0.4))
    return { ids: dobles, texto: 'Un doble a **cada lado**: así abrazan a la principal en vez de taparla.' }
  if (m.adlibs && (Math.abs(x('adlibs')) < 0.25 || y('adlibs') > y('voz') - 0.15)) return { ids: ['adlibs'], texto: 'Los **adlibs** contestan desde otro lugar: más lejos y a un lado.' }
  return null
}

// ---------------------------------------------------------------------------
// Mezcla, nivel 8: ¿Qué le pasa a la voz?
// ---------------------------------------------------------------------------
/** Cuánto del problema se oye, según la dificultad. */
const CUANTO = [1, 0.8, 0.64, 0.5, 0.4]
/** Lo que hace cada problema con su tamaño `p`: { voz, mapa }. */
const MALES = {
  raspan: (p) => ({ voz: conCadena(CADENA, { eses: NORMAL * (1 - p), brillo: NORMAL + 0.4 * p }) }),
  pierden: (p) => ({ voz: { ...TERMINADA, luego: FRASE.map((_, k) => (k === 2 || k === 4 ? -15 * p : 0)) } }),
  tapa: (p) => ({ mapa: { sube: Object.fromEntries(BEAT_VOZ.map((id) => [id, (id === 'acordes' ? 13 : 7) * p])) } }),
  lejos: (p) => ({ voz: conCadena(CADENA, { cuarto: NORMAL * (1 + 9 * p), brillo: NORMAL * (1 - 0.5 * p), eses: 1 }) }),
  nada: () => ({}),
}
export const vozCon = (mal, dif = 1) => MALES[mal](CUANTO[dif - 1])
/** La voz bien puesta y, al siguiente compás, con ese problema. */
export function loopQueLePasa(mal, dif) {
  const { voz = TERMINADA, mapa = {} } = vozCon(mal, dif)
  return loopVoz(TERMINADA, { despues: voz, despuesMapa: mapa })
}
