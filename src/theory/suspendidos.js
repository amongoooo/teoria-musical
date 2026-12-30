// sus2, sus4 y add9 (A3.3; propuesta aprobada: https://claude.ai/artifact/Rbdjr18pebZmk4exFvxqTJ): «La torre» (P11) con otras casillas y «La espera» (R15).
// En la espera, cada acorde tiene dos mitades y solo se mueve la nota de en medio: 4 = la 4.ª, 3 = su tercera (mayor o menor), 2 = la 2.ª.
import { Note } from 'tonal'
import { cifrado, triada } from './acordes.js'
import { notasTonalidad } from './escalas.js'
import { nombre, notaDesdeMidi } from './notas.js'
import { LOOPS } from './septimas.js'

// ——— La torre: Do y Sol quietos; se mueve la de en medio, y arriba va la octava o la 9.ª ———

const NOTA = { 14: 'Re', 12: 'Do', 5: 'Fa', 4: 'Mi', 3: 'Mi♭', 2: 'Re' }
const GRADO = { 14: '9.ª', 12: '8.ª', 5: '4.ª', 4: '3.ª', 3: '♭3', 2: '2.ª' }
const NOMBRES = { 5: ['Csus4', 'Csus4(add9)'], 4: ['C', 'Cadd9'], 3: ['Cm', 'Cm(add9)'], 2: ['Csus2', 'Csus2'] }
export const nombreSus = ({ med, arr }) => NOMBRES[med][arr === 14 ? 1 : 0]
export const CUATRO = { Csus4: 'Espera: el Fa quiere bajar.', Csus2: 'Abierto, sin decidirse.', Cadd9: 'Mayor, con más aire.', 'Cm(add9)': 'Triste, pero con brillo.' }
/** Lo que necesita Torre.jsx (misma forma que `TORRE_SEPTIMAS` de septimas.js). `fija` = la que no se mueve, en el lugar de la quinta. */
export const TORRE_SUS = {
  rieles: [
    { id: 'arr', nombre: 'La de arriba', casillas: [14, 12] },
    { id: 'med', nombre: 'La de en medio', casillas: [5, 4, 3, 2] },
  ],
  fija: 'Sol',
  nota: NOTA,
  grado: GRADO,
  nombre: nombreSus,
  lista: CUATRO,
  otra: ({ med }) => (med === 5 ? 'También existe, pero es raro. Quítale la 9.ª.' : `Este ya lo conoces: ${med === 4 ? 'mayor' : 'menor'}.`),
  empieza: 'Saca a Mi de su lugar',
  suena: ({ med, arr }) => {
    const notas = [0, med, 7, arr].map((s) => notaDesdeMidi(60 + s))
    return { notas: [...notas, ['C3', ...notas]], intervalo: 0.32, duracion: 1.3 }
  },
}

// ——— La espera ———

export const ALTURAS = [4, 3, 2]
export const MITADES = [0, 1, 2, 3, 4, 5, 6, 7]
export const A_TIEMPO = [3, 3, 3, 3, 3, 3, 3, 3]
export const SIN_NUEVES = [false, false, false, false]
export const BPM_ESPERA = 84
/** Las de la A3.1 y una con el iii, que en una escala mayor no tiene sus2. */
export const PROGRESIONES = {
  ...LOOPS,
  tercero: { t: 'C', nombre: 'C · Em · F · G', acordes: [['C4', 'mayor', 'C2'], ['E4', 'menor', 'E2'], ['F3', 'mayor', 'F2'], ['G3', 'mayor', 'G2']] },
}
export const nom = (n) => nombre(n, { octava: false })
const acorde = (loop, i) => PROGRESIONES[loop].acordes[i >> 1]
const sube = (raiz, iv) => Note.simplify(Note.transpose(raiz, iv))
/** La nota de en medio de la mitad `i`, a la altura `x`. */
export function media(loop, i, x) {
  const [raiz, tipo] = acorde(loop, i)
  return x === 3 ? triada(raiz, tipo)[1] : sube(raiz, x === 4 ? '4P' : '2M')
}
export const novena = (loop, c) => sube(PROGRESIONES[loop].acordes[c][0], '9M')
/** [letra, apellido] de una mitad: ['A', 'sus4'], ['Am', ''], ['F', 'add9']. Un sus de Am ya no lleva «m»: sin tercera no es menor. */
export function cifraMitad(loop, i, x, nueve = false) {
  const [raiz, tipo] = acorde(loop, i)
  if (x !== 3) return [cifrado(raiz), `sus${x}`]
  return [cifrado(raiz, tipo), nueve ? (tipo === 'menor' ? '(add9)' : 'add9') : '']
}
export const tonalidadDe = (loop) => nom(`${PROGRESIONES[loop].t}4`)
const enEscala = (loop, nota) => notasTonalidad(PROGRESIONES[loop].t).some((n) => Note.chroma(n) === Note.chroma(nota))
export const seSale = (loop, i, x) => !enEscala(loop, media(loop, i, x))
export const nueveSeSale = (loop, c) => !enEscala(loop, novena(loop, c))

/** Cuántos acordes siguen suspendidos por lo menos al arreglar un loop. Es regla nuestra, para calificar. */
export const MINIMOS = 2
/**
 * Qué falla en una ronda: null, o { que, en: [mitades en oro] }. Con `es`, de oído; si no, vale cualquiera que cumpla:
 * dentro de la escala, un sus4 que llega a su tercera, y al menos dos acordes suspendidos.
 */
export function fallaEspera({ loop, es }, l) {
  const son = (hay) => MITADES.filter((i) => hay(l[i], i))
  if (es) {
    const en = son((x, i) => x !== es[i])
    return en.length ? { que: 'oido', en } : null
  }
  const f = son((x, i) => seSale(loop, i, x))
  if (f.length) return { que: 'fuera', en: f }
  const no = son((x, i) => i % 2 && x !== 3 && (l[i - 1] === 4 || x === 4))
  if (no.length) return { que: 'llega', en: no }
  const quietas = [0, 2, 4, 6].filter((i) => l[i] === 3 && l[i + 1] === 3)
  return 4 - quietas.length < MINIMOS ? { que: 'pocos', en: quietas } : null
}

/** Un compás: cada mitad vuelve a tocar su acorde. La 9.ª solo suena mientras está la tercera. */
function compas({ loop, mitades, nueves = SIN_NUEVES }, c) {
  const [raiz, , bajo] = PROGRESIONES[loop].acordes[c]
  return [0, 1].flatMap((h) => {
    const x = mitades[2 * c + h]
    const notas = [raiz, media(loop, 2 * c, x), sube(raiz, '5P'), ...(nueves[c] && x === 3 ? [novena(loop, c)] : [])]
    const p = 8 * h
    return [
      { nota: notas, p, d: 7.6, velocity: 0.5 },
      { nota: bajo, p, d: 7.4, velocity: 0.6 },
      { nota: 'kick', p, d: 1, velocity: 0.5 },
      { nota: 'hat', p: p + 4, d: 1, velocity: 0.3 },
    ]
  })
}
/** Lo que suena en el tiempo `k`, para `useMotivo`: lo que se cambia entra en la siguiente mitad. */
function eventos(x, k) {
  const seg = 15 / BPM_ESPERA
  const de = 4 * (k % 4)
  return compas(x, Math.floor(k / 4) % 4)
    .filter((z) => z.p >= de && z.p < de + 4)
    .map(({ p, d, ...z }) => ({ ...z, t: (p - de) / 4, duracion: d * seg }))
}
export const fraseEspera = (x) => ({ ...x, compases: [0, 1, 2, 3], bpm: BPM_ESPERA, eventos })
/** El loop como un sonido (`groove`), para textos y preguntas. */
export const suenaEspera = (loop, mitades, nueves, etiqueta = 'Escuchar') => ({
  etiqueta,
  bpm: BPM_ESPERA,
  compases: 1,
  tiempos: 16,
  metro: 4,
  porTiempo: 4,
  groove: [0, 1, 2, 3].flatMap((c) => compas({ loop, mitades, nueves }, c).map(({ p, d, ...z }) => ({ ...z, inicio: 16 * c + p, duracion: d }))),
})

/** Lo guardado (localStorage) → { loop, mitades, nueves }, o null si no sirve. */
export function limpiarEspera(x) {
  const va =
    x &&
    Object.hasOwn(LOOPS, x.loop) &&
    Array.isArray(x.mitades) &&
    x.mitades.length === 8 &&
    x.mitades.every((a) => ALTURAS.includes(a)) &&
    Array.isArray(x.nueves) &&
    x.nueves.length === 4 &&
    x.nueves.every((n) => typeof n === 'boolean')
  return va ? { loop: x.loop, mitades: x.mitades, nueves: x.nueves } : null
}
