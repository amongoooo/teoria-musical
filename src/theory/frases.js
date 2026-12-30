// LAS FRASES (R9 «Contéstale» y R10 «Corta la cinta», M3.4; propuesta aprobada: https://claude.ai/artifact/HaGDYkpPfx7UGSSmtTL8pj).
// Una frase = dos compases de notas [p, d, e], como en motivo.js: semicorcheas (0 … 31) y escalones de la escala mayor (0 = la tónica).
// Cómo termina lo dicen la NOTA y el ACORDE juntos. «A medias» es la 3.ª o la 5.ª sobre el I.
// Que la segunda frase cierre más que la primera sale de Open Music Theory (el «periodo»). Que la respuesta tenga que empezar igual es regla nuestra, para calificar.
import { COMPAS, enCompases } from './motivo.js'
import { GRADOS_DE, nom } from './sobreAcorde.js'

export const LARGO = 2 * COMPAS
export const BPM_FRASES = 100
/** Hasta dónde se mueve una nota, y las filas del dibujo. */
export const [MINIMA, MAXIMA] = [-1, 8]
export const [ABAJO_FRASE, ARRIBA_FRASE] = [-2, 9]

/** La de la lección: la respuesta es igual y da un paso más, hasta la tónica. */
export const PREGUNTA = [[0, 4, 2], [4, 4, 4], [8, 6, 5], [14, 2, 4], [16, 4, 3], [20, 8, 1]]
export const RESPUESTA = [[0, 4, 2], [4, 4, 4], [8, 6, 5], [14, 2, 4], [16, 4, 3], [20, 4, 1], [24, 6, 0]]
/** Otra, que cierra subiendo. */
export const PREGUNTA_2 = [[0, 4, 4], [4, 4, 3], [8, 4, 2], [12, 4, 4], [16, 4, 5], [20, 8, 6]]
export const RESPUESTA_2 = [[0, 4, 4], [4, 4, 3], [8, 4, 2], [12, 4, 4], [16, 4, 5], [20, 4, 6], [24, 6, 7]]

/** Cambia la altura de unas notas: con(RESPUESTA, { 6: 1 }). */
export const con = (notas, cambios) => notas.map(([p, d, e], i) => [p, d, cambios[i] ?? e])
export const nombreDe = (e) => nom(((e % 7) + 7) % 7)
const grado = (notas) => ((notas.at(-1)[2] % 7) + 7) % 7

/** Cómo termina una frase sobre su último acorde (C o G): 'abierta' | 'medias' | 'cerrada'. */
export function termina(notas, acorde) {
  const g = grado(notas)
  return acorde !== 'C' || !GRADOS_DE.C.includes(g) ? 'abierta' : g ? 'medias' : 'cerrada'
}
export const TERMINA = { abierta: 'queda abierta', medias: 'cierra a medias', cerrada: 'cierra' }

/** Los acordes de las dos frases; `ac` = el último de cada una. La respuesta pasa por el V antes de llegar. */
export const acordesDe = ([a, b]) => ['C', a, 'C', ['G', b]]
export const acordesSola = (acorde) => ['C', ['G', acorde]]
export const compasesDe = (...frases) => frases.flatMap((l) => enCompases(l, 2))

/**
 * Qué falla en una ronda de «Contéstale» (`pide`: lo que se revisa, en orden): null, o { que, en: ['06' = frase y nota, 'ac0' = el acorde de esa frase] }.
 *  - 'cierra': la respuesta llega a la tónica sobre el I · 'abre': la pregunta deja la duda
 *  - 'retoma': las primeras notas que se mueven dibujan lo mismo que la pregunta, ahí o en otro lugar
 */
export function fallaFrases({ pide, mueve, acorde = [] }, { frases: [a, b], ac }) {
  for (const x of pide) {
    if (x === 'cierra') {
      const t = termina(b, ac[1])
      if (t !== 'cerrada') return { que: t === 'medias' ? 'medias' : 'pide', en: [`1${b.length - 1}`], nota: nombreDe(b.at(-1)[2]) }
    } else if (x === 'abre') {
      if (termina(a, ac[0]) !== 'abierta') return { que: acorde.includes(0) ? 'casa' : 'cerro', en: [acorde.includes(0) ? 'ac0' : `0${a.length - 1}`], nota: nombreDe(a.at(-1)[2]) }
      if (ac[0] === 'G' && !GRADOS_DE.G.includes(grado(a))) return { que: 'ajena', en: [`0${a.length - 1}`], nota: nombreDe(a.at(-1)[2]) }
    } else {
      const suyas = mueve.filter(([f, i]) => f === 1 && i < b.length - 1).map(([, i]) => i)
      const va = suyas.map((i) => b[i][2] - a[i][2])
      if (va.some((v) => v !== va[0])) return { que: 'otra', en: suyas.filter((_, k) => va[k]).map((i) => `1${i}`) }
    }
  }
  return null
}

/** Los cortes de una melodía por compases: después de cuáles hay aire. */
export const cortesDe = (compases) => compases.slice(0, -1).flatMap((l, c) => (l.length && l.at(-1)[0] + l.at(-1)[1] < COMPAS ? [c + 1] : []))

/** Tu motivo de la M3.3 (un compás), hecho pregunta y respuesta. */
export const conMotivo = (idea) => ({
  frases: [[...idea, [16, 4, 3], [20, 8, 1]], [...idea, [16, 4, 3], [20, 4, 1], [24, 6, 0]]],
  ac: ['G', 'C'],
})
/** Lo guardado (localStorage) → { frases, ac }, o null si no sirve. */
export function limpiarFrase(x) {
  const va = (l) =>
    Array.isArray(l) && l.length > 1 && l.length <= 12 &&
    l.every((z, i) => Array.isArray(z) && z.length === 3 && z.every(Number.isInteger) && z[0] >= (i ? l[i - 1][0] + l[i - 1][1] : 0) && z[1] > 0 && z[0] + z[1] <= LARGO && z[2] >= MINIMA && z[2] <= MAXIMA)
  if (!Array.isArray(x?.frases) || x.frases.length !== 2 || !x.frases.every(va)) return null
  if (!Array.isArray(x.ac) || x.ac.length !== 2 || !x.ac.every((a) => a === 'C' || a === 'G')) return null
  return { frases: x.frases, ac: x.ac }
}
