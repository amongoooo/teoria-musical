// AFINAR, ESTIRAR Y ENCIMAR (P3.12, propuesta aprobada: https://claude.ai/artifact/KMV7ZxgubkWJs3oYj3a63z). Un sample se cambia de dos maneras:
// como una CINTA (más lento = más grave, todo junto) o ESTIRADO (la nota por un lado y el largo por otro, con granos que se enciman). Y dos
// golpes juntos pueden sumarse o borrarse, según cuándo entra cada uno y hacia dónde empuja su onda. Aquí van las cuentas y los sonidos
// `{ bufer: { id: 'cambio' | 'antes' | 'porPedazos' | 'capas', … } }`. Sin navegador: se prueba en node (docs/pruebas/afinar.mjs).
import { SR, azar, registrar } from './cortes.js'
import { COMPAS, PASO, cinta, disco, duraDisco, finDe, pegar, pon, ponerBeat, suelto, sumarDiscos, tecla, vacio, vocal } from './samples.js'

const TAU = 2 * Math.PI
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
/** El tempo de los loops de la app. */
export const SUYO = 90

// ---------------------------------------------------------------------------
// Cinta y estirado
// ---------------------------------------------------------------------------

/** El tempo al que queda en cinta si se mueve `semis` semitonos. */
export const enCinta = (semis, suyo = SUYO) => suyo * 2 ** (semis / 12)

/** Un grano (~93 ms), cada cuánto entra otro y cuánto se busca, hacia cada lado, dónde empata mejor (muestras). */
const GRANO = 4096
const SALTO = GRANO / 2
const BUSCA = 900
const VENTANA = Float32Array.from({ length: GRANO }, (_, i) => 0.5 - 0.5 * Math.cos((TAU * i) / GRANO))
/** El mismo sonido, `k` veces más largo y en la misma nota: granos encimados donde mejor empatan (WSOLA). Lo que se pasa del final da la vuelta. A ratos: descansa cada pocos granos (P4.4). */
export function* estirando(d, k) {
  const L = d.length
  const M = Math.round(L * k)
  const y = new Float32Array(M + GRANO)
  const en = (i) => d[((i % L) + L) % L]
  let antes = 0
  for (let j = 0; j * SALTO < M; j++) {
    if (j % 4 === 3) yield
    const ideal = Math.round((j * SALTO) / k)
    let a = ideal
    if (j) {
      // Se parece más a lo que seguía: primero a saltos y luego muestra por muestra.
      const sigue = antes + SALTO
      const parecido = (o, paso) => {
        let [s, e] = [0, 1e-9]
        for (let i = 0; i < SALTO; i += paso) {
          const x = en(ideal + o + i)
          s += x * en(sigue + i)
          e += x * x
        }
        return s / Math.sqrt(e)
      }
      const mejor = (de, hasta, salta, paso) => {
        let [m, cual] = [-Infinity, de]
        for (let o = de; o <= hasta; o += salta) {
          const v = parecido(o, paso)
          if (v > m) [m, cual] = [v, o]
        }
        return cual
      }
      const cerca = mejor(-BUSCA, BUSCA, 10, 12)
      a = ideal + mejor(cerca - 9, cerca + 9, 1, 5)
    }
    for (let i = 0; i < GRANO; i++) y[j * SALTO + i] += en(a + i) * (!j && i < SALTO ? 1 : VENTANA[i])
    antes = a
  }
  return y.subarray(0, M)
}
/** Lo mismo, de una vez. */
export function estirar(d, k) {
  const g = estirando(d, k)
  let x = g.next()
  while (!x.done) x = g.next()
  return x.value
}
/** Como un disco a otra velocidad: `v` veces más rápido y más agudo. */
export function aVelocidad(d, v) {
  if (Math.abs(v - 1) < 1e-6) return d
  const L = d.length
  return Float32Array.from({ length: Math.round(L / v) }, (_, i) => {
    const x = i * v
    const j = Math.floor(x)
    return d[j % L] + (d[(j + 1) % L] - d[j % L]) * (x - j)
  })
}
/** Cuánto hay que estirar para llegar a esa nota y ese tempo (1 = basta la cinta). */
export const cuantoEstira = (semis, bpm, suyo = SUYO) => (suyo / bpm) * 2 ** (semis / 12)
/** Un disco `semis` semitonos más arriba y al tempo `bpm`. */
export function cambiado(d, semis, bpm, suyo = SUYO) {
  const k = cuantoEstira(semis, bpm, suyo)
  return aVelocidad(Math.abs(k - 1) < 0.002 ? d : estirar(d, k), 2 ** (semis / 12))
}

// ---------------------------------------------------------------------------
// Más discos
// ---------------------------------------------------------------------------

const BOCAS = { a: [730, 1090, 2440], e: [530, 1840, 2480], o: [570, 840, 2410] }
const CANTA = [[57, 'a', 0, 5], [60, 'e', 5, 3], [62, 'o', 8, 3], [57, 'a', 11, 5]]
const voz = (semis) => () => {
  const d = vacio(COMPAS)
  for (const [m, boca, p, largo] of CANTA) vocal(d, p * PASO, m + semis, largo * PASO, BOCAS[boca], 0.5)
  return cinta(d, 0.9)
}
const FRASES = [
  [[69, 0, 3], [72, 3, 1], [76, 4, 4], [74, 8, 2], [72, 10, 2], [69, 12, 4]],
  [[64, 0, 2], [69, 2, 2], [71, 4, 2], [72, 6, 4], [71, 10, 2], [67, 12, 4]],
  [[72, 0, 2], [71, 2, 1], [69, 3, 3], [64, 6, 2], [67, 8, 4], [69, 12, 4]],
]
const frase = (l) => () => {
  const d = vacio(COMPAS)
  for (const [m, p, largo] of l) tecla(d, p * PASO, m, 0.5, largo * PASO - 0.04)
  return cinta(d, 1)
}
/** El intervalo que sube la voz de la ardilla. */
export const ARDILLA = 8
sumarDiscos({
  /** Una voz que canta cuatro vocales, y la misma más aguda sin achicar la boca. */
  voz: voz(0),
  vozAlta: voz(ARDILLA),
  /** Los acordes con su batería: una canción completa en chiquito. */
  loop: () => {
    const [a, b] = [disco('acordes'), disco('bateria')]
    return cinta(Float32Array.from(a, (x, i) => 0.6 * x + 0.55 * b[i]), 1)
  },
  /** Para buscar su nota: un piano eléctrico en Re y un golpe de bajo en Sol. */
  notaRe: () => aVelocidad(disco('nota'), 2 ** (5 / 12)),
  bajoSol: () => aVelocidad(disco('stabGrave'), 2 ** (-2 / 12)),
  frase0: frase(FRASES[0]),
  frase1: frase(FRASES[1]),
  frase2: frase(FRASES[2]),
})

// ---------------------------------------------------------------------------
// Dos cajas y sus capas
// ---------------------------------------------------------------------------

/** La nota del cuerpo de las cajas (Hz) y cuánto se puede mover la segunda (ms). */
const CUERPO = 190
export const CORRE = 10
const cuerpo = (t) => (t < 0 ? 0 : Math.sin(TAU * CUERPO * t) * Math.exp(-t / 0.055))
const LARGO_CAPA = 0.34
/** Ruido que se apaga en `cae` s; `suave` 0–1: más chico, más opaco. `sinGrave`: solo el brillo. */
function soplo(semilla, cae, suave, sinGrave = false) {
  const r = azar(semilla)
  const d = vacio(LARGO_CAPA)
  let [b, g] = [0, 0]
  for (let i = 0; i < d.length; i++) {
    b += suave * (r() - b)
    g += 0.3 * (b - g)
    d[i] = (sinGrave ? b - g : b) * Math.exp(-i / SR / cae)
  }
  return d
}
const HACER_CAPA = {
  golpe: () => soplo(17, 0.004, 0.9).map((x) => x * 0.9),
  cuerpo: () => vacio(LARGO_CAPA).map((_, i) => 0.62 * cuerpo(i / SR)),
  aire: () => soplo(23, 0.075, 1, true).map((x, i) => x * 0.42 * Math.min(1, i / 300)),
  // Dos cajas grabadas aparte: la B, con la onda al revés.
  a: () => soplo(31, 0.05, 0.25).map((x, i) => 0.3 * x + 0.5 * cuerpo(i / SR)),
  b: () => soplo(91, 0.05, 0.8).map((x, i) => 0.16 * x - 0.5 * cuerpo(i / SR)),
}
const capas = new Map()
/** Las muestras de una capa: 'golpe' | 'cuerpo' | 'aire' | 'a' | 'b'. */
export function capa(que) {
  if (!capas.has(que)) capas.set(que, HACER_CAPA[que]())
  return capas.get(que)
}
/** La suma de unas capas [{ que, ms, voltea }] en el segundo `t`. */
export const sumaEn = (l, t) => l.reduce((s, { que, ms = 0, voltea }) => s + (capa(que)[Math.round((t - ms / 1000) * SR)] ?? 0) * (voltea ? -1 : 1), 0)
/** Cuánto cuerpo queda al juntar A y B (0 = se borran, 1 = se suman del todo). */
export function queda(ms, voltea) {
  const g = voltea ? 1 : -1
  let [e, m] = [0, 0]
  for (let t = -CORRE / 1000; t < 0.15; t += 0.0002) {
    e += (cuerpo(t) + g * cuerpo(t - ms / 1000)) ** 2
    m += (2 * cuerpo(t)) ** 2
  }
  return Math.sqrt(e / m)
}
/** 'suman' | 'estorban' | 'borran' */
export const comoQuedan = (ms, voltea) => {
  const q = queda(ms, voltea)
  return q > 0.8 ? 'suman' : q < 0.32 ? 'borran' : 'estorban'
}
/** Qué falta para que sumen: null | 'voltear' (entran juntas, al revés) | 'doble' (suman, a destiempo) | 'mover'. */
export function fallaCapas({ ms, voltea }) {
  const juntas = Math.abs(ms) <= 0.6
  if (juntas) return voltea ? null : 'voltear'
  return queda(ms, voltea) >= 0.8 ? 'doble' : 'mover'
}

// ---------------------------------------------------------------------------
// Los sonidos
// ---------------------------------------------------------------------------

/** El bajo del beat: la raíz de cada acorde del loop, un tiempo cada una. */
const RAICES = [45, 50, 43, 48]
const bajo = (y, paso, semis) =>
  RAICES.forEach((m, i) => pon(y, i * 4 * paso, 3.6 * paso, (t) => 0.3 * Math.tanh(1.8 * (Math.sin(TAU * hz(m + semis) * t) + 0.45 * Math.sin(2 * TAU * hz(m + semis) * t))) * Math.exp(-t / 0.5)))

const HACE = {
  /**
   * Un disco en otra nota y otro tempo. Con `beat` (BPM), encima de un beat a ese tempo con su bajo `tono` semitonos arriba de La: el sample
   * entra en el 1 y se corta si le sobra.
   */
  cambio: ({ disco: id, semis = 0, bpm = SUYO, beat = null, tono = 0 }) => {
    const d = cambiado(disco(id), semis, bpm)
    if (!beat) return Float32Array.from(d)
    const y = vacio(240 / beat)
    pegar(y, 0, d, 0, y.length / SR, { v: 0.62 })
    ponerBeat(y, 15 / beat, 0.7)
    bajo(y, 15 / beat, tono)
    for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * 0.95)
    return y
  },
  /** El original y luego el cambiado, con un silencio en medio. `sale`: los dos, esos semitonos más arriba y al mismo tempo que el disco. */
  antes: ({ disco: id, semis, bpm, sale = 0, hueco = 0.45 }) => {
    const d = cambiado(disco(id), sale, SUYO)
    const c = cambiado(d, semis, bpm)
    const y = vacio((d.length + c.length) / SR + hueco)
    pegar(y, 0, d, 0, d.length / SR)
    pegar(y, d.length / SR + hueco, c, 0, c.length / SR)
    return y
  },
  /** Más lento o más rápido sin estirar nada: cada pedazo suena igual, en su nuevo lugar. */
  porPedazos: ({ disco: id, cortes, bpm }) => {
    const k = SUYO / bpm
    const dur = duraDisco(id)
    const y = vacio(dur * k)
    cortes.forEach((c, i) => pegar(y, c * k, disco(id), c, finDe(cortes, i, dur), { hasta: finDe(cortes, i, dur) * k }))
    return y
  },
  /** Unas capas juntas en cada uno de `pasos`; `con`: bombo y hats debajo. */
  capas: ({ capas: l, pasos = [0, 4, 8, 12], con = false }) => {
    const y = vacio(16 * PASO)
    for (const p of pasos)
      for (const { que, ms = 0, voltea } of l) {
        const d = capa(que)
        pegar(y, (p * PASO + ms / 1000 + 16 * PASO) % (16 * PASO), d, 0, d.length / SR, { v: voltea ? -1 : 1, entra: 0, gira: true })
      }
    if (con) {
      ;[0, 7, 10].forEach((p) => pegar(y, p * PASO, suelto('bombo'), 0, 0.4, { v: 0.8 }))
      ;[0, 2, 4, 6, 8, 10, 12, 14].forEach((p) => pegar(y, p * PASO, suelto('hat'), 0, 0.2, { v: 0.5 }))
    }
    for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * 0.85)
    return y
  },
}
registrar(HACE)

// ---------------------------------------------------------------------------
// Las cuentas de los pasos
// ---------------------------------------------------------------------------

const NOTAS = ['La', 'La♯', 'Si', 'Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯']
/** El nombre de La movida `semis` semitonos. */
export const notaA = (semis) => NOTAS[((semis % 12) + 12) % 12]
/** «+3», «−2», «0» */
export const conSigno = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')

/** Qué falta para entrar en la canción { semis, bpm }: null | 'lejos' (es la nota, por el camino largo) | 'nota' | 'tempo' | 'ambos'. */
export function fallaEntrar({ semis, bpm }, meta) {
  if (semis !== meta.semis && (semis - meta.semis) % 12 === 0) return 'lejos'
  const nota = semis === meta.semis
  const tempo = Math.abs(bpm / meta.bpm - 1) < 0.012
  return nota ? (tempo ? null : 'tempo') : tempo ? 'nota' : 'ambos'
}
/** Dónde anda el punto del mapa: para lo que hay que encontrar al explorar. */
export const DONDE = {
  lento: ({ semis }) => semis <= -3,
  igual: ({ semis, bpm }) => semis === 0 && Math.abs(bpm / SUYO - 1) < 0.02,
  rapido: ({ semis }) => semis >= 3,
  soloNota: ({ semis, bpm }) => Math.abs(semis) >= 2 && Math.abs(bpm / SUYO - 1) < 0.03,
  soloLargo: ({ semis, bpm }) => semis === 0 && Math.abs(bpm / SUYO - 1) > 0.1,
  demas: ({ semis, bpm }) => Math.abs(Math.log2(cuantoEstira(semis, bpm))) > 0.6,
}

/** Lo que se le pudo hacer a un loop (nivel 14 de Timbre): { semis, bpm } para `cuanto` semitonos y el tempo de `lado`. */
export const CAMBIOS = ['soloNota', 'soloTempo', 'cinta', 'intacto']
export const cambioDe = (id, cuanto, lado = Math.sign(cuanto)) =>
  ({ soloNota: { semis: cuanto, bpm: SUYO }, soloTempo: { semis: 0, bpm: enCinta(Math.abs(cuanto) * lado) }, cinta: { semis: cuanto, bpm: enCinta(cuanto) }, intacto: { semis: 0, bpm: SUYO } })[id]
