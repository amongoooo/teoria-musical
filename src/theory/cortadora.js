// LA CORTADORA (#/cortadora, P3.11; propuesta aprobada: https://claude.ai/artifact/Mnigg69wY4WnQHTxFwfwn4): las cuentas de un CORTE =
// { id, nombre, fuente, cortes, modo, orden, bpm, beat }. `fuente` = un disco de la app o el id de un audio tuyo (progress/audios.js);
// `cortes` en segundos de la grabación tal como llegó (hasta 8, uno por pad); `orden` = qué pad entra en cada uno de los 16 pasos.
// Con la P3.12, además: `como` ('cinta' | 'estirar'), `semis` y `tempo` (null = el suyo) = todo el sample en otra nota y otro tempo;
// `copias` = pads de más, cada uno con el pedazo que repite; `pads` = por cada pad (primero los cortes y luego las copias), su nota y el
// golpe que lleva encima: { semis, golpe: null | { que, ms, voltea } }. Sin navegador: se prueba en node.
import { CORRE, aVelocidad, cambiado, enCinta } from './afinar.js'
import { SR, registrar } from './cortes.js'
import { alGolpe, cortesParejos, disco, duraDisco, finDe, golpesDe, ordenOriginal, pegar, ponerBeat, suelto, vacio } from './samples.js'

export const PADS = 8
export const MAX_CORTES = 6
/** Lo más largo y lo más corto que se puede cortar (s). */
export const LARGO = [0.3, 20]
export const BPM = [60, 180]
/** Los loops que trae la app. */
export const DE_LA_APP = [
  { id: 'bateria', nombre: 'Batería' },
  { id: 'acordes', nombre: 'Acordes' },
]
export const esDeLaApp = (fuente) => DE_LA_APP.some((x) => x.id === fuente)
/** Lo más juntos que pueden quedar dos cortes (s). */
const JUNTOS = 0.05
const PAREJOS = [2, 4, 8]

export const pasoDe = (bpm) => 15 / bpm
/** El tempo con el que una grabación de `dur` segundos mide 1, 2, 4 u 8 compases; 90 si es más corta que un compás. */
export function bpmDe(dur) {
  for (const n of [1, 2, 4, 8]) {
    const b = (240 * n) / dur
    if (b >= 70 && b < 140) return Math.round(b)
  }
  return 90
}

/** Los `n` cortes de los golpes más fuertes (el principio siempre cuenta como uno). */
export function cortesFuertes(d, n) {
  const golpes = golpesDe(d).filter((g) => g.t > JUNTOS && g.t < d.length / SR - JUNTOS)
  return [0, ...golpes.sort((a, b) => b.fuerza - a.fuerza).slice(0, n - 1).map((g) => g.t).sort((a, b) => a - b)]
}
/** Cuántos pedazos se pueden pedir: por golpes, los que haya; por tiempos, 2, 4 u 8. */
export function cuantosHay(fuente, modo) {
  if (modo === 'tiempos') return PAREJOS
  const n = cortesFuertes(disco(fuente), PADS).length
  return n < 2 ? [1] : Array.from({ length: n - 1 }, (_, i) => i + 2)
}

/** El tempo con el que llegó la grabación. */
export const suyoDe = (c) => bpmDe(duraDisco(c.fuente))
/** El tempo que tiene ahora. */
export const tempoDe = (c) => c.tempo ?? suyoDe(c)
/** Cuántas veces más largo quedó todo. */
const largoDe = (c) => suyoDe(c) / tempoDe(c)

/** Cómo suena el original escrito en pasos: cada pedazo en su lugar si mide un compás; si no, uno tras otro. */
export function enSuLugar(c) {
  const { fuente, cortes, bpm } = c
  const dur = duraDisco(fuente)
  if (Math.abs((dur * largoDe(c)) / (16 * pasoDe(bpm)) - 1) < 0.03) return ordenOriginal(cortes, dur)
  return Array.from({ length: 16 }, (_, p) => (p % 2 === 0 && p / 2 < cortes.length ? p / 2 : null))
}
const igual = (a, b) => a.every((x, i) => x === b[i])
const LIMPIO = { semis: 0, golpe: null }
/** Con otros cortes: si no habías movido nada, sigue el original; si no, se quedan los pads que todavía existen, cada uno con lo suyo. */
function conCortes(c, cortes, cambia = (x) => x) {
  const [antes, ahora] = [c.cortes.length, cortes.length]
  const pads = Array.from({ length: ahora }, () => null)
  const copias = []
  // A dónde fue a dar cada pad.
  const va = c.pads.map((pad, i) => {
    const pedazo = cambia(i < antes ? i : c.copias[i - antes])
    if (pedazo >= ahora) return null
    if (i < antes) {
      pads[pedazo] ??= pad
      return pedazo
    }
    if (ahora + copias.length >= PADS) return null
    copias.push(pedazo)
    return pads.push(pad) - 1
  })
  const nuevo = { ...c, cortes, copias, pads: pads.map((p) => p ?? LIMPIO) }
  return { ...nuevo, orden: igual(c.orden, enSuLugar(c)) ? enSuLugar(nuevo) : c.orden.map((x) => (x === null ? null : va[x])) }
}

/** Un corte nuevo de una grabación. */
export function corteDe(fuente, nombre) {
  const base = { id: fuente, nombre, fuente, modo: 'golpes', cortes: cortesFuertes(disco(fuente), PADS), bpm: bpmDe(duraDisco(fuente)), beat: false, como: 'cinta', semis: 0, tempo: null, copias: [] }
  base.pads = base.cortes.map(() => LIMPIO)
  return { ...base, orden: enSuLugar(base) }
}
export function cortar(c, modo, cuantos) {
  return conCortes({ ...c, modo }, modo === 'tiempos' ? cortesParejos(duraDisco(c.fuente), cuantos) : cortesFuertes(disco(c.fuente), cuantos))
}
/** Pone un corte en `t` (pegado al golpe cercano); null si no cabe. Los pasos siguen con el pedazo que tenían. */
export function ponerCorte(c, x) {
  const dur = duraDisco(c.fuente)
  const t = alGolpe(disco(c.fuente), x, Math.max(0.03, dur / 80), -42)
  if (c.pads.length >= PADS || t < JUNTOS || t > dur - JUNTOS || c.cortes.some((y) => Math.abs(y - t) < JUNTOS)) return null
  const i = c.cortes.filter((y) => y < t).length
  return conCortes(c, [...c.cortes.slice(0, i), t, ...c.cortes.slice(i)], (k) => (k >= i ? k + 1 : k))
}
/** Quita el corte `i`: su pedazo se junta con el de antes. */
export const quitarCorte = (c, i) => (i ? conCortes(c, c.cortes.filter((_, k) => k !== i), (k) => (k >= i ? k - 1 : k)) : c)
/** Mueve el corte `i` sin pasar de sus vecinos. */
export function moverCorte(c, i, x) {
  const dur = duraDisco(c.fuente)
  const t = Math.max(c.cortes[i - 1] + JUNTOS, Math.min(finDe(c.cortes, i, dur) - JUNTOS, alGolpe(disco(c.fuente), x, dur / 160, -42)))
  return { ...c, cortes: c.cortes.map((y, k) => (k === i ? t : y)) }
}

// ---------------------------------------------------------------------------
// Afinar (P3.12)
// ---------------------------------------------------------------------------

/** Hasta dónde se mueve la nota de un pad (semitonos). */
export const NOTA_PAD = 12
/** Todo el sample en otra nota y otro tempo. Tu orden toma ese tempo, para que los pedazos sigan cayendo a tiempo. */
export function afinar(c, { semis = c.semis, bpm = tempoDe(c), como = c.como }) {
  const suyo = suyoDe(c)
  const t = como === 'cinta' ? enCinta(semis, suyo) : bpm
  const tempo = Math.abs(t - suyo) < 0.01 ? null : t
  const mueve = tempo !== c.tempo
  return { ...c, como, semis, tempo, bpm: mueve ? enRango(Math.round(tempo ?? suyo), BPM) : c.bpm }
}
/** Cambia un pad: { semis } o { golpe }. */
export const ponerPad = (c, i, n) => ({ ...c, pads: c.pads.map((p, k) => (k === i ? { ...p, ...n } : p)) })
/** El pedazo que toca un pad. */
export const pedazoDe = (c, i) => (i < c.cortes.length ? i : c.copias[i - c.cortes.length])
/** Un pad más con el mismo pedazo que `i` (y su nota y su golpe); null si no cabe. */
export const repetirPad = (c, i) => (c.pads.length >= PADS ? null : { ...c, copias: [...c.copias, pedazoDe(c, i)], pads: [...c.pads, c.pads[i]] })
/** Quita una copia; sus pasos quedan vacíos. */
export const quitarCopia = (c, i) => ({
  ...c,
  copias: c.copias.filter((_, k) => k !== i - c.cortes.length),
  pads: c.pads.filter((_, k) => k !== i),
  orden: c.orden.map((x) => (x === i ? null : x > i ? x - 1 : x)),
})

const ultimos = (cuantos) => {
  const m = new Map()
  return (clave, hacer) => {
    if (!m.has(clave)) {
      if (m.size >= cuantos) m.delete(m.keys().next().value)
      m.set(clave, hacer())
    }
    return m.get(clave)
  }
}
const cambiados = ultimos(3)
/** La grabación entera como suena ahora. */
function entero(c) {
  const d = disco(c.fuente)
  if (!c.semis && c.tempo === null) return d
  return cambiados(`${c.fuente} ${c.semis} ${c.tempo}`, () => {
    if (esDeLaApp(c.fuente)) return cambiado(d, c.semis, tempoDe(c), suyoDe(c))
    // Lo tuyo no siempre es un loop: con silencio al final, su principio no se cuela en el último grano.
    const largo = new Float32Array(d.length + 8192)
    largo.set(d)
    return cambiado(largo, c.semis, tempoDe(c), suyoDe(c)).subarray(0, Math.round(d.length * largoDe(c)))
  })
}
const pedazos = ultimos(32)
/** El pedazo de un pad en su nota, sin nada encima (el fundido del final lo pone quien lo toca). Aquí la nota va como en la cinta: más aguda, más corto. */
function soloPedazo(c, i) {
  const k = pedazoDe(c, i)
  const [de, a] = [c.cortes[k], finDe(c.cortes, k, duraDisco(c.fuente))].map((t) => Math.round(t * largoDe(c) * SR))
  return pedazos(`${c.fuente} ${c.semis} ${c.tempo} ${de} ${a} ${c.pads[i].semis}`, () => {
    const d = aVelocidad(entero(c).subarray(de, a), 2 ** (c.pads[i].semis / 12))
    const y = vacio(d.length / SR)
    pegar(y, 0, d, 0, d.length / SR, { sale: 0 })
    return y
  })
}
/** Las dos ondas de un pad en el segundo `t` (0 = donde entra el pedazo), para dibujarlas: { pedazo, golpe }. */
export function ondasPad(c, i) {
  const d = soloPedazo(c, i)
  const { golpe } = c.pads[i]
  const g = golpe && suelto(golpe.que)
  return {
    pedazo: (t) => d[Math.round(t * SR)] ?? 0,
    golpe: (t) => (g ? (g[Math.round((t - golpe.ms / 1000) * SR)] ?? 0) * (golpe.voltea ? -1 : 1) : 0),
  }
}
/** Lo que suena al tocar un pad. Si su golpe entra antes, el pedazo lo espera. */
export function muestrasPad(c, i) {
  const d = soloPedazo(c, i)
  const { golpe } = c.pads[i]
  if (!golpe) return d
  const g = suelto(golpe.que)
  const [espera, tarde] = [Math.max(0, -golpe.ms) / 1000, Math.max(0, golpe.ms) / 1000]
  const y = vacio(Math.max(espera + d.length / SR, tarde + g.length / SR))
  pegar(y, espera, d, 0, d.length / SR, { entra: 0 })
  pegar(y, tarde, g, 0, g.length / SR, { entra: 0, v: golpe.voltea ? -1 : 1 })
  return y
}

registrar({
  /** La grabación entera, en su nota y su tempo de ahora. */
  entero: ({ c }) => entero(c),
  /** Tu orden: cada pad con su nota y su golpe, en su paso; cada uno calla al anterior. */
  mesa: ({ c }) => {
    const p = pasoDe(c.bpm)
    const n = c.orden.length
    const y = vacio(p * n)
    const cuando = c.orden.flatMap((x, i) => (x === null ? [] : [i]))
    cuando.forEach((i, k) => {
      const d = muestrasPad(c, c.orden[i])
      pegar(y, i * p, d, 0, d.length / SR, { entra: 0, gira: true, hasta: (cuando[k + 1] ?? n + cuando[0]) * p })
    })
    if (c.beat) ponerBeat(y, p)
    for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * 0.95)
    return y
  },
})

/** Lo que suena: la grabación entera, o tu orden (con su tempo y su beat). */
export function suenaCorte(c, original) {
  const { fuente, cortes, semis, tempo, copias, pads, orden, bpm, beat } = c
  return original ? { id: 'entero', c: { fuente, semis, tempo } } : { id: 'mesa', c: { fuente, cortes, semis, tempo, copias, pads, orden, bpm, beat } }
}
/** Qué se oye a los `s` segundos: { paso, pad, t } (`t` = en qué segundo de la grabación tal como llegó va; null si ya se calló). */
export function dondeVa(c, s, original) {
  const largo = largoDe(c)
  if (original) {
    const t = s / largo
    return { paso: -1, pad: Math.max(0, c.cortes.findLastIndex((x) => x <= t)), t }
  }
  const p = pasoDe(c.bpm)
  const n = c.orden.length
  const paso = Math.floor(s / p)
  for (let k = 0; k < n; k++) {
    const pad = c.orden[(paso - k + n) % n]
    if (pad === null) continue
    const pedazo = pedazoDe(c, pad)
    const t = c.cortes[pedazo] + ((s - (paso - k) * p) * 2 ** (c.pads[pad].semis / 12)) / largo
    return t < finDe(c.cortes, pedazo, duraDisco(c.fuente)) ? { paso, pad, t } : { paso, pad: null, t: null }
  }
  return { paso, pad: null, t: null }
}

const enRango = (x, [a, b]) => Math.max(a, Math.min(b, x))
const numero = (x, si = 0) => (Number.isFinite(x) ? x : si)
function limpiarPad(p) {
  const g = p?.golpe
  return {
    semis: enRango(Math.round(numero(p?.semis)), [-NOTA_PAD, NOTA_PAD]),
    golpe: g && ['bombo', 'caja', 'hat'].includes(g.que) ? { que: g.que, ms: enRango(numero(g.ms), [-CORRE, CORRE]), voltea: Boolean(g.voltea) } : null,
  }
}

/** Lo guardado, revisado: null si no sirve. No comprueba los cortes contra el audio (`ajustar`, cuando ya está). */
export function limpiarCorte(c) {
  if (!c || typeof c.id !== 'string' || typeof c.fuente !== 'string' || !Array.isArray(c.cortes) || !Array.isArray(c.orden)) return null
  const cortes = c.cortes.filter((x) => Number.isFinite(x) && x >= 0).sort((a, b) => a - b).slice(0, PADS)
  if (!cortes.length) return null
  const copias = (Array.isArray(c.copias) ? c.copias : []).filter((x) => Number.isInteger(x) && x >= 0 && x < cortes.length).slice(0, PADS - cortes.length)
  const cuantos = cortes.length + copias.length
  return {
    id: c.id,
    nombre: String(c.nombre || 'Mi corte').slice(0, 20),
    fuente: c.fuente,
    modo: c.modo === 'tiempos' ? 'tiempos' : 'golpes',
    cortes: [0, ...cortes.slice(1)],
    orden: Array.from({ length: 16 }, (_, i) => (Number.isInteger(c.orden[i]) && c.orden[i] >= 0 && c.orden[i] < cuantos ? c.orden[i] : null)),
    bpm: enRango(Math.round(Number(c.bpm)) || 90, BPM),
    beat: Boolean(c.beat),
    como: c.como === 'estirar' ? 'estirar' : 'cinta',
    semis: enRango(Math.round(numero(c.semis)), [-6, 6]),
    tempo: Number.isFinite(c.tempo) && c.tempo > 0 ? enRango(c.tempo, [40, 240]) : null,
    copias,
    pads: Array.from({ length: cuantos }, (_, i) => limpiarPad(c.pads?.[i])),
  }
}

/** Deja el pico en 0,9; null si está en silencio. */
export function nivelar(d) {
  let p = 0
  for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i]))
  if (p < 0.004) return null
  for (let i = 0; i < d.length; i++) d[i] *= 0.9 / p
  return d
}
/** Lo que se oye de una grabación: sin el silencio de antes y de después. [de, a] en segundos. */
export function tramoUtil(d) {
  const oye = (x) => Math.abs(x) > 0.07
  const [i, j] = [d.findIndex(oye), d.findLastIndex(oye)]
  const dur = d.length / SR
  const de = Math.max(0, i / SR - 0.01)
  return [de, Math.min(dur, de + LARGO[1], Math.max(j / SR + 0.15, de + LARGO[0]))]
}
