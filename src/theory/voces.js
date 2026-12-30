// LAS VOCES (P13 «Mueve lo justo» y R16 «Los hilos», A3.4; propuesta aprobada: https://claude.ai/artifact/1uqLANbHY5m2YsUd3cy6a7).
// Un acorde se toca con cuatro voces seguidas (las que siguen hacia arriba desde la de abajo). Su «posición» es la altura (midi) de esa nota de abajo.
// Cada voz se une con la misma del acorde siguiente: se queda (0 semitonos), da un paso (1 o 2) o salta (3 o más). El bajo va aparte y sí salta.
import { Chord, Note } from 'tonal'
import { triada } from './acordes.js'
import { nombre } from './notas.js'
import { cifradoBonito } from './progresion.js'
import { LOOPS, cifra, notaAlta } from './septimas.js'

export const BPM_VOCES = 84
/** Entre qué notas caben las voces en Los hilos: de Sol3 a Fa5. */
export const RANGO = [55, 77]

const clase = (n) => Note.chroma(n)
export const nom = (n) => nombre(n, { octava: false })
/** La nota de esa altura, escrita como la escribe el acorde (Si♭, no La♯). */
function escrita(clases, m) {
  const pc = clases.find((n) => clase(n) === ((m % 12) + 12) % 12)
  if (pc === undefined) return null
  const o = Math.floor(m / 12) - 1
  return [o, o - 1, o + 1].map((x) => `${pc}${x}`).find((n) => Note.midi(n) === m)
}
const LETRAS = 'CDEFGAB'
/** El renglón de una nota: los nombres, sin contar sostenidos ni bemoles (Do4 = 28). */
export const renglon = (n) => 7 * Number(/\d+$/.exec(n)[0]) + LETRAS.indexOf(n[0])

/** «Cmaj7» → { cifrado, clases, bajo }. Con `clases` propias, las que se digan (el loop de la A3.1, la barra del Círculo). */
export function acorde(texto, { clases = Chord.get(texto).notes, bajo = clases[0], cifrado = cifradoBonito(texto) } = {}) {
  // El bajo, entre Mi2 y Re♯3.
  const m = 40 + ((((clase(bajo) - 40) % 12) + 12) % 12)
  return { cifrado, clases, bajo: escrita([Note.pitchClass(bajo)], m) }
}
export const acordes = (texto) => texto.split(' ').map((t) => acorde(t))

/** Las voces de un acorde desde la altura `m`: cuatro seguidas (con una tríada, una se repite; en la barra del Círculo, tres si solo tiene dos notas y cinco o más si las tiene). */
export function voces({ clases }, m, cuantas = clases.length < 3 ? clases.length + 1 : Math.max(4, clases.length)) {
  const l = []
  for (let x = m; l.length < cuantas && x < m + 48; x++) {
    const n = escrita(clases, x)
    if (n) l.push(n)
  }
  return l
}
/** Las posiciones que caben. */
export function lugares(ac, [de, a] = RANGO) {
  const l = []
  for (let m = de; m <= a; m++) if (escrita(ac.clases, m) && Note.midi(voces(ac, m).at(-1)) <= a) l.push(m)
  return l
}
const media = (vs) => vs.reduce((s, n) => s + renglon(n), 0) / vs.length
export const alturaMedia = (ac, m) => media(voces(ac, m))
/** La posición más cerca de una altura media (en renglones): a dónde salta el acorde al arrastrarlo. */
export const cercaDe = (ac, r, rango) => lugares(ac, rango).reduce((a, b) => (Math.abs(alturaMedia(ac, b) - r) < Math.abs(alturaMedia(ac, a) - r) ? b : a))
export const todas = (l, pos) => l.map((ac, c) => voces(ac, pos[c]))

export const mueve = (a, b) => Math.abs(Note.midi(b) - Note.midi(a))
/** 'queda' | 'paso' | 'salto' */
export const hilo = (a, b) => (mueve(a, b) > 2 ? 'salto' : mueve(a, b) ? 'paso' : 'queda')
/** Los hilos que saltan: [[acorde de donde sale, voz]]. */
export const saltos = (vs) => vs.slice(1).flatMap((l, c) => l.flatMap((n, v) => (vs[c][v] && hilo(vs[c][v], n) === 'salto' ? [[c, v]] : [])))
/** La voz de arriba, en renglones desde Do4: lo que pinta `LineaChica`. */
export const arriba = (vs) => vs.map((l) => renglon(l.at(-1)) - 28)

/**
 * Qué falla en una ronda de Los hilos: null, o { que, hilos: [[c, v]], altas: [c] } (lo que va en oro).
 *  - pide: 'nadie' (que nadie salte) · 'baja' (la de arriba nunca sube, y nadie salta) · 'canta' (la de arriba dice `mel`)
 */
export function fallaHilos({ pide, mel }, vs) {
  const tope = vs.map((l) => Note.midi(l.at(-1)))
  if (pide === 'canta') {
    const altas = tope.flatMap((m, c) => (m === Note.midi(mel[c]) ? [] : [c]))
    return altas.length ? { que: 'canta', hilos: [], altas } : null
  }
  if (pide === 'baja') {
    const suben = [1, 2, 3].filter((c) => tope[c] > tope[c - 1])
    if (suben.length) return { que: 'sube', hilos: suben.map((c) => [c - 1, 3]), altas: suben }
  }
  const s = saltos(vs)
  return s.length ? { que: 'salta', hilos: s, altas: [] } : null
}

/**
 * Mueve lo justo: `v` = tus cuatro notas en renglones de Do mayor; la ronda, { de, a, desde: [renglón] × 4, min }.
 * null, o { que: 'fuera' | 'falta' | 'demas', en: [voces], … }.
 */
export const notaRenglon = (r) => `${LETRAS[r % 7]}${Math.floor(r / 7)}`
export function fallaJusto({ a, desde, min }, v) {
  const suyas = Chord.get(a).notes
  const pc = v.map((r) => LETRAS[r % 7])
  const fuera = [0, 1, 2, 3].filter((i) => !suyas.includes(pc[i]))
  if (fuera.length) return { que: 'fuera', en: fuera }
  const falta = suyas.find((n) => !pc.includes(n))
  if (falta) return { que: 'falta', falta, en: [0, 1, 2, 3].filter((i) => pc.filter((n) => n === pc[i]).length > 1) }
  const en = [0, 1, 2, 3].filter((i) => v[i] !== desde[i])
  return en.length > min ? { que: 'demas', en } : null
}

// ——— Lo que suena ———

const GOLPES = [['kick', 0, 0.5], ['hat', 4, 0.28], ['kick', 8, 0.45], ['hat', 12, 0.28]]
/** Un compás: el acorde entra en el 1 y vuelve en la y del 3; un sinte canta con la voz de arriba. `solo`: 'voces' | 'bajo'. */
const compas = ({ ac, vs, solo }, c) => [
  ...[[0, 9], [10, 5]].flatMap(([p, d]) => [
    ...(solo === 'bajo' ? [] : [{ nota: vs[c], p, d, velocity: 0.5 }]),
    ...(solo === 'voces' ? [] : [{ nota: ac[c].bajo, p, d, velocity: 0.6 }]),
  ]),
  ...(solo ? [] : [{ nota: vs[c].at(-1), p: 0, d: 14, velocity: 0.5, inst: 'melodia' }]),
  ...GOLPES.map(([nota, p, velocity]) => ({ nota, p, d: 1, velocity })),
]
/** Lo que suena en el tiempo `k`, para `useMotivo`: lo que se cambia entra en el siguiente golpe. */
function eventos(x, k) {
  const seg = 15 / BPM_VOCES
  const de = 4 * (k % 4)
  return compas(x, Math.floor(k / 4) % 4)
    .filter((z) => z.p >= de && z.p < de + 4)
    .map(({ p, d, ...z }) => ({ ...z, t: (p - de) / 4, duracion: d * seg * 0.95 }))
}
export const fraseVoces = (ac, pos) => ({ ac, vs: todas(ac, pos), compases: [0, 1, 2, 3], bpm: BPM_VOCES, eventos })
/** Una progresión como un sonido (`groove`), para textos y preguntas. `pos`: la nota de abajo de cada acorde, escrita ('C4'). */
export function suenaVoces(texto, pos, { etiqueta = 'Escuchar', solo } = {}) {
  const ac = acordes(texto)
  const vs = todas(ac, pos.split(' ').map(Note.midi))
  return {
    etiqueta,
    bpm: BPM_VOCES,
    compases: 1,
    tiempos: 4 * ac.length,
    metro: 4,
    porTiempo: 4,
    groove: ac.flatMap((_, c) => compas({ ac, vs, solo }, c).map(({ p, d, ...z }) => ({ ...z, inicio: 16 * c + p, duracion: d }))),
  }
}
/** Un acorde y luego el otro, solos: para oír cuánto cambia. `desde` y `hasta`: listas de notas. */
export const deUnoAOtro = (desde, hasta, etiqueta = 'Escuchar') => ({ etiqueta, notas: [desde, hasta], intervalo: 1.2, duracion: 1.3 })

// ——— ¿Qué voz se movió? (el nivel 10 de Melodía) ———

/** Dos séptimas de la escala a una tercera: comparten tres notas y una sola da un paso. `cual`: qué voz (0 abajo … 3 arriba). Devuelve [antes, después] en escalones desde la tónica. */
export function unaVoz(grado, cual, alReves = false) {
  // La 7.ª del primero baja un paso y es la fundamental del segundo.
  const [baja, ...otras] = [grado + 6, grado, grado + 2, grado + 4]
  // Las otras tres se acomodan: `cual` por debajo de la que se mueve.
  const cerca = otras.map((g) => baja - ((((baja - g) % 7) + 7) % 7)).sort((x, y) => y - x)
  const debajo = cerca.slice(0, cual)
  const encima = cerca.slice(cual).map((g) => g + 7)
  const de = [...debajo, baja, ...encima].sort((x, y) => x - y)
  const a = [...debajo, baja - 1, ...encima].sort((x, y) => x - y)
  return alReves ? [a, de] : [de, a]
}

// ——— El tuyo ———

/** Los acordes del loop que se vistió en la A3.1: sin séptima, repite su fundamental. */
export const deSeptimas = ({ loop, altos }) =>
  LOOPS[loop].acordes.map(([raiz, tipo, bajo], c) => {
    const suyas = triada(raiz, tipo).map(Note.pitchClass)
    return acorde('', { clases: altos[c] === 12 ? suyas : [...suyas, Note.pitchClass(notaAlta(loop, c, altos[c]))], bajo, cifrado: cifra(loop, c, altos[c]) })
  })
/** Para empezar: cada uno con su fundamental abajo, sin acomodar. */
export const sinAcomodar = (ac) => ac.map((a) => lugares(a).find((m) => clase(a.clases[0]) === m % 12) ?? lugares(a)[0])
/** Lo guardado (localStorage) → { loop, altos, pos }, o null si no sirve. */
export function limpiarVoces(x) {
  const va = x && Object.hasOwn(LOOPS, x.loop) && [x.altos, x.pos].every((l) => Array.isArray(l) && l.length === 4) && x.altos.every((a) => [12, 11, 10].includes(a))
  if (!va || !deSeptimas(x).every((ac, c) => lugares(ac).includes(x.pos[c]))) return null
  return { loop: x.loop, altos: x.altos, pos: x.pos }
}
