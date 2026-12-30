// EL HOOK (R11 «Púlelo» y R12 «¿Cuál era?», M3.5; propuesta aprobada: https://claude.ai/artifact/GkoD2ybPt9YGqF3UFCndUS).
// Un hook = dos compases de notas [p, d, e], como en motivo.js: semicorcheas (0 … 31) y escalones de la escala mayor (0 = la tónica),
// y `callan`: cuáles están calladas. Da dos vueltas sobre cuatro acordes, así que cada compás suena sobre dos.
// Las cuatro señas (corto, aire, un salto, descansa) son reglas nuestras, para calificar: muchos hooks famosos rompen alguna.
import { analizar } from '../letras/analisis.js'
import { silabasFlow } from '../letras/flow.js'
import { COMPAS, enCompases, suena } from './motivo.js'
import { nom } from './sobreAcorde.js'

export const LARGO_HOOK = 2 * COMPAS
export const BPM_HOOK = 100
export const ACORDES_HOOK = ['Am', 'G', 'F', 'C']
/** Hasta dónde se mueve una nota, y las filas del dibujo. */
export const [MINIMA, MAXIMA] = [0, 10]
export const [ABAJO_HOOK, ARRIBA_HOOK] = [-1, 11]

/** El de la lección: siete notas, aire y un salto al final. */
export const HOOK = [[0, 2, 5], [2, 2, 5], [4, 4, 7], [10, 2, 7], [12, 4, 8], [16, 4, 8], [22, 6, 4]]
/** Otro, que empieza después del 1. */
export const HOOK_2 = [[2, 2, 9], [4, 2, 8], [6, 2, 9], [8, 6, 7], [18, 2, 8], [20, 2, 7], [22, 8, 4]]

const mod7 = (e) => ((e % 7) + 7) % 7
export const nombreDe = (e) => nom(mod7(e))
export const vivas = ({ notas, callan = [] }) => notas.filter((_, i) => !callan.includes(i))
/** Lo que suena: el hook dos veces, sobre sus cuatro acordes. */
export const fraseHook = (x) => {
  const dos = enCompases(vivas(x), 2)
  return { compases: [...dos, ...dos], acordes: ACORDES_HOOK, bpm: BPM_HOOK, bateria: true }
}

/** El silencio más largo, en semicorcheas (también antes de empezar y al final). */
export function aire(notas) {
  let [fin, mejor] = [0, 0]
  for (const [p, d] of notas) {
    mejor = Math.max(mejor, p - fin)
    fin = p + d
  }
  return Math.max(mejor, LARGO_HOOK - fin)
}
/** De una nota a otra, cuántas veces se mueve una 4.ª o más. */
export const saltos = (notas) => notas.slice(1).filter(([, , e], i) => Math.abs(e - notas[i][2]) >= 3).length
/** El segundo compás suena sobre G y sobre C: solo Sol es de los dos. */
export const descansa = (notas) => notas.length > 0 && mod7(notas.at(-1)[2]) === 4

export const CORTO = 9
export const SENAS = [
  ['Corto', (n) => n.length > 1 && n.length <= CORTO],
  ['Aire', (n) => n.length > 1 && aire(n) >= 4],
  ['Un salto', (n) => saltos(n) > 0 && saltos(n) < 3],
  ['Descansa', (n) => n.length > 1 && descansa(n)],
]

/**
 * Qué falla en una ronda de «Púlelo»: null, o { que, n?, en: [notas en oro] }. `x` = { notas, callan }.
 *  - pide 'original': callar justo las de `sobran` · 'aire': `maximo` notas o menos, un tiempo de silencio y terminar en Sol
 *  - 'salto': mover una sola nota hasta que salte, sin perder el descanso
 */
export function fallaHook({ pide, desde, sobran = [], maximo = CORTO }, x) {
  const van = vivas(x)
  if (pide === 'original') {
    const mal = x.notas.flatMap((z, i) => (x.callan.includes(i) === sobran.includes(i) ? [] : [Math.floor(z[0] / COMPAS)]))
    const cuales = [...new Set(mal)].sort()
    return cuales.length ? { que: cuales.length > 1 ? 'dos' : `compas${cuales[0]}`, en: [] } : null
  }
  const ultima = x.notas.indexOf(van.at(-1))
  if (pide === 'aire') {
    if (van.length > maximo) return { que: 'notas', n: van.length, en: [] }
    if (enCompases(van, 2).some((l) => l.length < 2)) return { que: 'vacio', en: [] }
    if (aire(van) < 4) return { que: 'aire', en: [] }
    return descansa(van) ? null : { que: 'cae', en: [ultima] }
  }
  const movidas = x.notas.flatMap((z, i) => (z[2] !== desde[i][2] ? [i] : []))
  if (movidas.length > 1) return { que: 'varias', n: movidas.length, en: movidas }
  if (!saltos(van)) return { que: 'paso', en: movidas }
  return descansa(van) ? null : { que: 'pierde', en: [ultima] }
}

// ——— Copias parecidas ———

/** Las mismas notas con otro ritmo: `veces` parejas de vecinas cambian su lugar en el tiempo. Si todas duran igual, unas se adelantan. */
export function otroRitmo(notas, veces = 2) {
  const l = notas.map((z) => [...z])
  const hueco = (i) => (l[i + 1]?.[0] ?? LARGO_HOOK) - l[i][0]
  const ya = new Set()
  let faltan = veces
  // Primero sin tocar la última, que es la que descansa. Lo que ya cambió no se toca otra vez: regresaría a su lugar.
  for (const tope of [l.length - 2, l.length - 1])
    for (let i = 0; i < tope && faltan; i++) {
      const [a, b] = [hueco(i), hueco(i + 1)]
      if (a === b || ya.has(i) || ya.has(i + 1)) continue
      ya.add(i).add(i + 1)
      ;[l[i][1], l[i + 1][1]] = [l[i + 1][1], l[i][1]]
      l[i + 1][0] = l[i][0] + b
      faltan--
      i++
    }
  if (faltan < veces) return l
  for (let i = 1; i < l.length && faltan; i += 2) {
    if (l[i][1] < 2) continue
    l[i][0]--
    l[i][1]++
    l[i - 1][1] = Math.max(1, Math.min(l[i - 1][1], l[i][0] - l[i - 1][0]))
    faltan--
  }
  return l
}
/** El mismo ritmo con `veces` notas en otro lugar; ni la primera ni la última. */
export function otrasNotas(notas, veces = 2) {
  const l = notas.map((z) => [...z])
  const n = l.length
  const cuales = [...new Set(Array.from({ length: veces }, (_, k) => Math.max(1, Math.min(n - 2, Math.round(((k + 1) * (n - 1)) / (veces + 1))))))]
  for (const i of cuales) l[i][2] += l[i][2] + 2 <= MAXIMA && l[i][2] <= l[i - 1][2] ? 2 : l[i][2] >= 2 ? -2 : 2
  return l
}

// ——— La letra ———

export const MAX_LETRA = 40
/** Una frase → sus sílabas como se cantan: [{ texto, tonica }]. */
export const silabasDe = (texto) => analizar(texto ?? '').estrofas.flatMap((e) => e.versos.flatMap((v) => silabasFlow(v)))
/** Las notas donde una sílaba fuerte quedó corta, si el hook tiene notas más largas. */
export const fuertesCortas = (notas, silabas) => (notas.some(([, d]) => d > 2) ? notas.flatMap(([, d], i) => (silabas[i]?.tonica && d <= 2 ? [i] : [])) : [])

// ——— El tuyo ———

export const MINIMAS = 3
/** Tu motivo de la M3.3 (un compás), dicho dos veces: la segunda termina en Sol. */
export const deMotivo = (idea) => [...idea, ...idea.map(([p, d, e], i) => [p + COMPAS, d, i === idea.length - 1 ? 4 : e])]

/** Lo guardado (localStorage) → { notas, callan, letra }, o null si no sirve. */
export function limpiarHook(x) {
  const l = x?.notas
  const va = (z, i) => Array.isArray(z) && z.length === 3 && z.every(Number.isInteger) && z[0] >= (i ? l[i - 1][0] + l[i - 1][1] : 0) && z[1] > 0 && z[0] + z[1] <= LARGO_HOOK && z[2] >= MINIMA && z[2] <= MAXIMA
  if (!Array.isArray(l) || l.length > 16 || !l.every(va)) return null
  const callan = Array.isArray(x.callan) ? [...new Set(x.callan)].filter((i) => Number.isInteger(i) && l[i]) : []
  if (l.length - callan.length < MINIMAS) return null
  return { notas: l, callan, letra: typeof x.letra === 'string' ? x.letra.slice(0, MAX_LETRA) : '' }
}

// ——— En la Caja de ritmos ———

/** Lo que suena de tu hook en cada uno de sus 64 pasos: sus dos vueltas con los cuatro acordes, sin batería (la pone la Caja). */
export function pasosHook(x) {
  const l = Array.from({ length: 2 * LARGO_HOOK }, () => [])
  for (const { inicio, ...e } of suena({ ...fraseHook(x), bateria: false }).groove) l[inicio].push(e)
  return l
}
