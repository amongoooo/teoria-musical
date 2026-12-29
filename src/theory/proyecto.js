// EL PROYECTO FINAL (P5.5; propuesta aprobada: https://claude.ai/artifact/TP8ZcXXjx9aMAKFAGncHzb): canciones cortas y completas, hechas con las pistas de
// theory/arreglo.js, a las que les puede pasar una de cuatro cosas. Una canción es { partes: [[parte, quién, compases, volumen], …], corte }: `corte`
// = se corta de tajo en esa fracción de su última parte. Aquí también, las cuentas de «Las notas» (S68) y «La hoja» (S69). Sin navegador; la toca
// audio/cancion.js, y `{ bufer: { id: 'cancion', … } }` es un pedazo ya armado.
import { TODOS, VUELTA, pista, pistaDe } from './arreglo.js'
import { SR, registrar } from './cortes.js'
import { COMPAS, filtro, hz, pon, sierra } from './partes.js'

const DOS = 2
/** Las partes con las que se arman, cada una con su letra: V es el verso casi solo y W el segundo, con acordes; en X se estorban; L ya lo trae todo, y K es el coro que no le agrega nada. */
const LETRAS = {
  I: ['I', 'a'],
  V: ['V', 'mbd'],
  W: ['V', 'mabd'],
  X: ['V', 'mabdx'],
  L: ['V', 'mabhd'],
  C: ['C', TODOS],
  K: ['C', 'mabhd'],
  P: ['P', 'ka'],
  F: ['F', 'f'],
}
/** arma('IVCWCPCF') = la canción de esas letras, dos compases cada una ('V4' = cuatro). */
export const arma = (letras, corte) => ({ partes: [...letras.matchAll(/([A-Z])(\d*)/g)].map(([, l, n]) => [...LETRAS[l], Number(n) || DOS]), ...(corte ? { corte } : {}) })
export const SANA = arma('IVCWCPCF')

const compasesDe = ([, , n = DOS]) => n
/** En qué compás empieza la parte i. */
export const empieza = ({ partes }, i) => partes.slice(0, i).reduce((s, p) => s + compasesDe(p), 0)
/** Los segundos en los que empieza y acaba la parte i. */
export function tramoDe(cancion, i) {
  const a = empieza(cancion, i)
  const n = compasesDe(cancion.partes[i])
  return [a * COMPAS, (a + n * (cancion.corte && i === cancion.partes.length - 1 ? cancion.corte : 1)) * COMPAS]
}
export const duraCancion = (cancion) => tramoDe(cancion, cancion.partes.length - 1)[1]
/** Qué parte suena en el segundo s. */
export const parteEn = (cancion, s) => Math.max(0, cancion.partes.findLastIndex((_, i) => tramoDe(cancion, i)[0] <= s + 1e-6))

/** El acorde con el que se acaba: cae cada dos compases y se apaga solo. */
let cierre = null
function elCierre() {
  if (cierre) return cierre
  const d = new Float32Array(Math.round(VUELTA * SR))
  const media = VUELTA / 2
  for (const t of [0, media])
    [45, 57, 60, 64, 69].forEach((m, i) => {
      const voces = [sierra(hz(m) * 0.997, i * 0.19), sierra(hz(m) * 1.003, i * 0.37)]
      const pasa = filtro('lp', 1800)
      pon(d, t, { sube: 0.01, pico: 0.05, dura: 0.5, baja: 0.65, fn: () => pasa(voces[0]() + voces[1]()) })
    })
  // Lo que quedara sonando no se encima con el siguiente.
  const medio = Math.round(media * SR)
  for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (medio - (i % medio)) / 2205)
  return (cierre = d)
}
/** Los cuatro compases de una pista, o los del cierre. */
export const pistaCancion = (id) => (id === 'f' ? elCierre() : pista(id))
/** Qué pistas suenan en una parte. */
export const pistasDe = ([parte, quien]) => [...quien].map((q) => pistaDe(q, parte))

const ORILLA = 0.006 * SR
/**
 * Un pedazo ya armado, para el contenido y la práctica: { partes, corte, sube: { pista: volumen }, fuerza }. `fuerza` = el nivel de todo el pedazo
 * (dos versiones se comparan igual de fuertes). Tras un corte quedan 0.8 s de silencio.
 */
function cancion({ partes, corte, sube = {}, fuerza }) {
  const c = { partes, corte }
  const n = Math.round(duraCancion(c) * SR)
  const d = new Float32Array(n + Math.round((corte ? 0.8 : 0.05) * SR))
  partes.forEach((p, i) => {
    const [a, b] = tramoDe(c, i).map((s) => Math.round(s * SR))
    for (const id of pistasDe(p)) {
      const x = pistaCancion(id)
      const v = (p[3] ?? 1) * (sube[id] ?? 1)
      for (let j = a; j < b; j++) d[j] += v * x[j % x.length] * Math.min(1, (j - a) / ORILLA, (b - j) / ORILLA)
    }
  })
  if (fuerza) {
    const f = fuerza / Math.sqrt(d.reduce((s, x) => s + x * x, 0) / n)
    for (let i = 0; i < d.length; i++) d[i] *= f
  }
  return d
}
registrar({ cancion })
/** Un sonido para el contenido: oir(arma('VC'), {}, 'Escuchar'). */
export const oir = (c, opciones = {}, etiqueta) => ({ bufer: { id: 'cancion', ...c, ...opciones }, ...(etiqueta ? { etiqueta } : {}) })

// ---------- Las notas (S68) ----------
/** Lo que le puede pasar a una canción. */
export const CAUSAS = [
  { id: 'tarda', nombre: 'Tarda en llegar' },
  { id: 'crece', nombre: 'No crece' },
  { id: 'estorba', nombre: 'Algo se estorba' },
  { id: 'termina', nombre: 'No termina' },
]
/** Cuánto antes y cuánto después de la parte vale una nota (s): se toca el botón un poco tarde. */
const ANTES = 0.3
const DESPUES = 1.5
const cae = (cancion, s, { en }) => en.some((i) => s >= tramoDe(cancion, i)[0] - ANTES && s <= tramoDe(cancion, i)[1] + DESPUES)

/**
 * Las notas que no van: null, o { malas: [números], texto }. `notas` = [{ s, causa }] · `fallas` = [{ causa, en: [partes donde vale] }].
 */
export function fallaNotas({ cancion, fallas, pista: ayuda }, notas) {
  const da = (n, f) => n.causa === f.causa && cae(cancion, n.s, f)
  const libres = [...fallas]
  const malas = notas.flatMap((n, i) => {
    const j = libres.findIndex((f) => da(n, f))
    if (j < 0) return [i]
    libres.splice(j, 1)
    return []
  })
  if (!libres.length) return null
  const n = notas[malas[0]]
  const texto = fallas.some((f) => da(n, f))
    ? 'Dos notas dicen lo mismo. **Falta otra cosa.**'
    : libres.some((f) => cae(cancion, n.s, f))
      ? 'Ahí es. **Pero no fue eso.**'
      : libres.some((f) => f.causa === n.causa)
        ? 'Eso sí pasa, **pero en otro momento**.'
        : ayuda
  return { malas, texto }
}
/** Las notas de la respuesta: a media parte (`pin`, o la primera donde vale); si no termina, al final. */
export const notasDe = ({ cancion, fallas }) =>
  fallas.map(({ causa, en, pin }) => {
    const [a, b] = tramoDe(cancion, pin ?? en[0])
    return { causa, s: causa === 'termina' ? b : (a + b) / 2 }
  })

// ---------- La hoja (S69) ----------
/** Una decisión por cada lección del módulo; `suena` = desde qué parte se nota. */
export const DECIDE = [
  { id: 'forma', nombre: 'El coro', opciones: ['Llega pronto', 'Se hace esperar'], suena: 1 },
  { id: 'verso', nombre: 'El verso', opciones: ['Casi solo', 'Acompañado'], suena: 1 },
  { id: 'voz', nombre: 'La melodía', opciones: ['Clara', 'Tapada'], suena: 1 },
  { id: 'fin', nombre: 'El último coro', opciones: ['Con todos', 'Casi solo'], suena: 6 },
]
/** La canción de cuatro decisiones: { forma, verso, voz, fin }, cada una 0 o 1. */
export function cancionDe({ forma, verso, voz, fin }) {
  const m = voz ? 't' : 'm'
  const v = ['V', `${m}${verso ? 'a' : ''}b${verso ? 'd' : ''}`, DOS]
  const c = ['C', `k${m}abhd`, DOS]
  const [i, p, f] = ['I', 'P', 'F'].map((l) => [...LETRAS[l], DOS])
  const u = fin ? ['C', `${m}a`, DOS] : c
  return { partes: forma ? [i, v, v, c, v, p, u, f] : [i, v, c, v, c, p, u, f] }
}
/** Lo que se decidió, dicho. */
export function diceHoja(e) {
  const c = cancionDe(e)
  return `El coro llega a los **${Math.round(tramoDe(c, c.partes.findIndex(([p]) => p === 'C'))[0])} segundos**. Al final ${e.fin ? 'casi todos **se fueron**' : '**siguen todos**'}.`
}

/** Cuánto suena cada altura del arco en tu hoja. */
const VOLUMEN = [0.5, 0.62, 0.75, 0.87, 1]
/** Tu canción, de paseo: un compás por cada bloque de tu mapa, con quien toca en cada parte y tan fuerte como dice tu arco. */
export const tuya = (mapa, capas, altos) => ({ partes: mapa.map(([p, n], i) => [p, capas[i], n, altos ? VOLUMEN[altos[i] - 1] : 1]) })
/** Lo que cabe en tu frase. */
export const LARGO_FRASE = 70
export const limpiarFrase = (x) => (typeof x === 'string' ? x.slice(0, LARGO_FRASE) : '')

/** Qué se arregla primero (S50 con `tipo: 'arreglos'`), en su orden. `trazo`: su dibujo, en 30 × 30. */
export const ARREGLOS = {
  forma: { nombre: 'La forma', hace: 'Qué partes hay y **cuánto duran**.', trazo: 'M4 20H10V12H18V20H26M4 25H26' },
  quien: { nombre: 'Quién toca', hace: 'Qué sonidos entran y salen en **cada parte**.', trazo: 'M4 8H13M4 15H26M4 22H18' },
  mezcla: { nombre: 'La mezcla', hace: 'Cuánto suena cada uno **junto a los demás**.', trazo: 'M8 5V25M15 5V25M22 5V25M5 17H11M12 10H18M19 20H25' },
  master: { nombre: 'El máster', hace: 'El volumen y el color de **la canción completa**.', trazo: 'M4 7H26M5 22V16M10 22V11M15 22V13M20 22V10M25 22V17' },
}
/** Lo primero que está fuera de su lugar, sin dar el orden completo; null si está bien. */
export function fallaArreglos(orden) {
  const va = (a, b) => orden.indexOf(a) < orden.indexOf(b)
  if (!va('mezcla', 'master')) return 'El máster trabaja con **la mezcla ya terminada**.'
  if (!va('forma', 'mezcla')) return 'Vas a mezclar un verso que quizá **termines quitando**.'
  if (!va('quien', 'mezcla')) return 'Mezclas algo que luego **vas a callar**.'
  return va('forma', 'quien') ? null : 'Decides quién toca en una parte que quizá **ya no exista**.'
}
