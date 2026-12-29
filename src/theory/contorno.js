// EL CONTORNO de una melodía (R5 «La línea» y R6 «El elástico», M3.2; propuesta aprobada: https://claude.ai/artifact/C72S7AShNt27b1Uzb4Rauu).
// Una línea = una lista de filas `g` (escalones de Do mayor: 0 = Do4 … 9 = Mi5), siempre con el mismo ritmo de ocho notas en dos compases.
// Paso = a la nota vecina de la escala; salto = se brinca al menos una; salto grande = una cuarta o más (3 escalones).
import { nombre } from './notas.js'
import { BPM_SOBRE, CASILLAS, VOCES, enTono } from './sobreAcorde.js'

export const N_FILAS = 10
/** El ritmo, en corcheas: dónde empieza y cuánto dura cada nota. */
const EMPIEZA = [0, 2, 3, 4, 6, 8, 10, 12]
const DURA = [2, 1, 1, 2, 2, 2, 2, 3.5]
/** Lo que suena debajo: [corchea, cuántas, acorde]. */
const DEBAJO = [[0, 8, 'C'], [8, 4, 'F'], [12, 4, 'C']]

const NOTA = Array.from({ length: N_FILAS }, (_, g) => enTono('C4', g))
export const nomFila = (g) => nombre(NOTA[g], { octava: false })

/** Una línea con el ritmo de la lección, como una frase: { acordes: [[p, d, acorde]], notas: [{ p, d, g }], total en corcheas }. */
export const fraseDe = (gs) => ({ acordes: DEBAJO, notas: gs.map((g, i) => ({ p: EMPIEZA[i], d: DURA[i], g })), total: 2 * CASILLAS })
/** Una melodía sobre un acorde por compás (la tuya, de la M3.1 o de esta lección). */
export const fraseTuya = ({ acordes, notas }) => ({ acordes: acordes.map((a, c) => [c * CASILLAS, CASILLAS, a]), notas, total: acordes.length * CASILLAS })

/** Lo que suena en el tiempo `k` del bucle (dos corcheas), para `bucleCompases` de un tiempo: así lo que se dibuja entra enseguida. */
export function eventosTiempo({ acordes, notas, total }, k, bpm = BPM_SOBRE) {
  const de = (2 * k) % total
  const seg = 30 / bpm
  const aqui = (p) => p >= de && p < de + 2
  return [
    ...acordes.filter(([p]) => aqui(p)).map(([p, d, a]) => ({ nota: VOCES[a], t: (p - de) / 2, duracion: d * seg * 0.97, velocity: 0.42 })),
    ...notas.filter((z) => !z.callada && aqui(z.p)).map((z) => ({ nota: NOTA[z.g], t: (z.p - de) / 2, duracion: z.d * seg * 0.94, velocity: 0.8, inst: 'melodia' })),
  ]
}
/** La nota que se oye en la corchea `x`: su lugar en la lista. */
export const notaEn = ({ notas }, x) => notas.findLastIndex((z) => z.p <= x)

/** Una línea como un sonido (`groove`) para preguntas y Emparejar. */
export function linea(gs, etiqueta = 'Escuchar') {
  const { acordes, notas, total } = fraseDe(gs)
  return {
    etiqueta,
    bpm: BPM_SOBRE,
    compases: 1,
    tiempos: total / 2,
    porTiempo: 2,
    groove: [
      ...acordes.map(([p, d, a]) => ({ nota: VOCES[a], inicio: p, duracion: d, velocity: 0.42 })),
      ...notas.map(({ p, d, g }) => ({ nota: NOTA[g], inicio: p, duracion: d, velocity: 0.8, inst: 'melodia' })),
    ],
  }
}

// ——— Lo que se le mide a una línea ———

/** Cuánto se mueve de cada nota a la siguiente. */
export const tramos = (gs) => gs.slice(1).map((g, i) => g - gs[i])
export const esSalto = (d) => Math.abs(d) > 1
export function cuenta(gs) {
  const d = tramos(gs)
  const [p, s] = [d.filter((x) => Math.abs(x) === 1).length, d.filter(esSalto).length]
  return `${p} ${p === 1 ? 'paso' : 'pasos'} · ${s} ${s === 1 ? 'salto' : 'saltos'}`
}
/** Los lugares de la nota más alta. */
export const cimas = (gs) => gs.flatMap((g, i) => (g === Math.max(...gs) ? [i] : []))
/** Cuántas notas de la escala abarca. */
export const abarca = (gs) => Math.max(...gs) - Math.min(...gs) + 1

/** La forma de una línea: 'plana' | 'sube' | 'baja' | 'arco' | 'valle' | 'olas'. Los vaivenes de una sola fila no cuentan: el dedo tiembla. */
export function claseDe(gs) {
  const van = []
  let punta = gs[0] // lo más lejos que ha llegado en la dirección en la que va
  let desde = [gs[0], gs[0]]
  for (const g of gs) {
    const va = van.at(-1)
    if (!va) {
      desde = [Math.min(desde[0], g), Math.max(desde[1], g)]
      if (g - desde[0] > 1) van.push(1)
      else if (desde[1] - g > 1) van.push(-1)
      punta = g
    } else if ((g - punta) * va > 0) punta = g
    else if ((punta - g) * va > 1) {
      van.push(-va)
      punta = g
    }
  }
  if (van.length > 2) return 'olas'
  return { '': 'plana', 1: 'sube', '-1': 'baja', '1,-1': 'arco', '-1,1': 'valle' }[van.join()]
}

/** Las cinco formas de la lección (y las respuestas del nivel 5 de «Melodía»). */
export const FORMAS = {
  sube: { nombre: 'Sube', texto: 'Empuja: algo está por pasar.', linea: [0, 1, 2, 2, 4, 5, 6, 7] },
  baja: { nombre: 'Baja', texto: 'Suelta: va llegando a casa.', linea: [7, 6, 5, 5, 4, 2, 1, 0] },
  arco: { nombre: 'Arco', texto: 'Va y regresa: sale de casa y vuelve.', linea: [0, 2, 4, 5, 7, 5, 4, 2] },
  valle: { nombre: 'Valle', texto: 'Se agacha y se levanta.', linea: [7, 5, 4, 2, 0, 2, 4, 5] },
  olas: { nombre: 'Olas', texto: 'Sube y baja más de una vez.', linea: [1, 3, 5, 3, 1, 3, 5, 2] },
}

const alto = (d) => Math.abs(d) >= 3

/**
 * Qué falla en una ronda de «Arreglar»: null, o { que, p?: [notas en oro], t?: [tramos en oro] }.
 *  - pide 'cima': una sola nota hasta arriba, y no la última; con `entre: [a, b]`, en ese pedazo
 *  - pide 'salta': un salto de cuarta o más (`rumbo` 1 o −1, si importa) y, después de cada uno, un paso de regreso
 *  - pide 'palabra': la cima, en la sílaba `fuerte`
 */
export function fallaLinea(ronda, gs) {
  if (ronda.pide === 'salta') {
    const d = tramos(gs)
    const grandes = d.flatMap((x, i) => (alto(x) && (!ronda.rumbo || Math.sign(x) === ronda.rumbo) ? [i] : []))
    if (!grandes.length) return { que: d.some(alto) ? 'rumbo' : 'falta', t: d.flatMap((x, i) => (alto(x) ? [i] : [])) }
    const sueltos = grandes.filter((i) => d[i + 1] !== -Math.sign(d[i]))
    return sueltos.length ? { que: 'regresa', t: sueltos } : null
  }
  const p = cimas(gs)
  if (p.length > 1) return { que: 'varias', p }
  if (ronda.pide === 'palabra') return p[0] === ronda.fuerte ? null : { que: ronda.palabra.includes(p[0]) ? 'acento' : 'otra', p }
  if (p[0] === gs.length - 1) return { que: 'final', p }
  const [a, b] = ronda.entre ?? [0, gs.length - 1]
  return p[0] >= a && p[0] <= b ? null : { que: 'lugar', p }
}
/** De oído cuenta la forma: los tramos que no van hacia donde va la original. */
export const noVan = (gs, original) => {
  const van = tramos(original).map(Math.sign)
  return tramos(gs).flatMap((d, i) => (Math.sign(d) === van[i] ? [] : [i]))
}

/** Dibujar rápido: las notas que el dedo se brincó siguen la recta entre las dos que sí tocó. → [[i, g], …] */
export function entreDedos(antes, [i, g]) {
  if (!antes) return [[i, g]]
  const n = Math.abs(i - antes[0])
  return Array.from({ length: Math.max(1, n) }, (_, k) => (n ? [antes[0] + Math.sign(i - antes[0]) * (k + 1), Math.round(antes[1] + ((g - antes[1]) * (k + 1)) / n)] : [i, g]))
}
export const conPuntos = (gs, puntos) => {
  const l = [...gs]
  for (const [i, g] of puntos) l[i] = g
  return l
}

// ——— El elástico (R6): la misma forma, de una sola nota a puro salto ———
export const ESTIRA = ['Una sola nota', 'Por pasos', 'Pasos y saltos', 'Puro salto']
export const ELASTICO = {
  arco: [[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 2, 3, 2, 1, 0], [0, 0, 2, 4, 5, 4, 2, 0], [0, 0, 4, 7, 9, 7, 4, 0]],
  valle: [[4, 4, 4, 4, 4, 4, 4, 4], [4, 4, 3, 2, 1, 2, 3, 4], [5, 5, 4, 2, 0, 2, 4, 5], [9, 9, 7, 4, 0, 4, 7, 9]],
}
