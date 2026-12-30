// «FINAL» EN EL CÍRCULO DE QUINTAS (A4.4, segunda entrega): la progresión suena una vez y acaba en un compás más, la casa.
// Es una capa: solo cambia el último compás, y al quitarla regresa lo que había. Cada toque cambia cómo llega.
import { acordeDeRomano, conNovena, romanoEn, vestir } from './progresion.js'

/** Cómo llega: los números del último compás, en mayor y en menor. Dos acordes = medio compás cada uno. */
const LLEGA = { mayor: [['V'], ['IV'], ['♭VI', '♭VII']], menor: [['V'], ['iv'], ['VI', 'VII']] }
export const N_FINALES = LLEGA.mayor.length

/**
 * El final `k` (1–3) en una tonalidad: { va: [cifrados], casa } o null con 0. `luz`: en menor, la casa se vuelve mayor (Picardía).
 * `vestido` (1 séptimas, 2 novenas) viste a los de la tonalidad; los de medio compás se quedan en tríada, que así caben.
 */
export function finalDe(k, t, { luz = false, vestido = 0 } = {}) {
  if (!k) return null
  const lleva = (a) => (vestido === 2 ? conNovena(a, t) : vestido ? vestir(a, t) : a)
  const va = LLEGA[t.menor ? 'menor' : 'mayor'][k - 1].map((r) => acordeDeRomano(r, t))
  return { va: va.length > 1 ? va : va.map(lleva), casa: lleva(acordeDeRomano(t.menor && !luz ? 'i' : 'I', t)) }
}
/** Cómo se lee: «V–I», «♭VI–♭VII–I», «iv–i». */
export const nombreFinal = (f, t) => [...f.va, f.casa].map((a) => romanoEn(a, t).romano.replace(/maj9|maj7|9|7/, '')).join('–')
/** El acorde del final que suena en el tiempo `p` (0–3) del último compás. */
export const enElFinal = (f, p) => f.va[f.va.length > 1 && p >= 2 ? 1 : 0]
