// OTRO ACORDE ABAJO (R17, A3.5; propuesta aprobada: https://claude.ai/artifact/AGD36y5bVqwMuT3JH2PwFX): la melodía se queda y el acorde sube o baja por los siete de la escala.
// Un acorde es su grado, 0–6. Una nota de la melodía es su renglón, contado por notas de la escala: 28 = la tónica (Do4 en Do, Sol3 en Sol).
// El roce es la regla de la A3.2 (medio tono arriba de una nota del acorde); T, S y D, las familias de la A2.1. Sin navegador.
import { ROMANOS, diatonicos, funcionDe } from './acordes.js'
import { notasTonalidad } from './escalas.js'
import { nombre, notaDesdeMidi } from './notas.js'
import { LOOPS } from './septimas.js'

const SEMIS = [0, 2, 4, 5, 7, 9, 11]
const BASE = { C: 0, G: -5 }
const mod = (n, m) => ((n % m) + m) % m
export const TIPO = ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7♭5']
export const GRADOS = [0, 1, 2, 3, 4, 5, 6]

const letras = Object.fromEntries(Object.keys(BASE).map((t) => [t, notasTonalidad(t)]))
const raices = Object.fromEntries(Object.keys(BASE).map((t) => [t, diatonicos(t).map((d) => d.raiz.replace(/\d/, '').replace('#', '♯').replace('b', '♭'))]))
/** Cmaj7, Am7… y con novena, Cmaj9, Am9. */
export const cifra = (t, g, nueve = false) => raices[t][g] + (nueve ? TIPO[g].replace('7', '9') : TIPO[g])
export const romano = (g) => ROMANOS[g]
export const funcion = (g) => funcionDe(ROMANOS[g])
export const alturaMel = (t, d) => 12 * Math.floor(d / 7) + SEMIS[mod(d, 7)] + 12 + BASE[t]
export const nombreMel = (t, d) => nombre(`${letras[t][mod(d, 7)]}4`, { octava: false })
/** Qué es la nota `d` para el acorde `g`: 1, 3, 5, 7, 9, 11 o 13. */
export const papel = (g, d) => [1, 9, 3, 11, 5, 13, 7][mod(d - g, 7)]
export const roza = (g, d) => papel(g, d) > 7 && [0, 2, 4, 6].some((x) => mod(SEMIS[mod(d, 7)] - SEMIS[(g + x) % 7], 12) === 1)
/** Lo que toca la mano: 3.ª, 5.ª y 7.ª (y la 9.ª) entre Do4 y Si4. La fundamental la lleva el bajo y la melodía va encima. */
export const mano = (t, g, nueve = false) =>
  [2, 4, 6, ...(nueve ? [1] : [])]
    .map((x) => 60 + mod(SEMIS[(g + x) % 7] + BASE[t], 12))
    .sort((a, b) => a - b)
    .map(notaDesdeMidi)
export function bajo(t, g) {
  const m = 36 + mod(SEMIS[g] + BASE[t], 12)
  return notaDesdeMidi(m < 40 ? m + 12 : m)
}
/** Lo que necesita un toque (toques.js) para sonar. */
export const acordeDe = (t, g, nueve = false) => ({ notas: mano(t, g, nueve), bajo: bajo(t, g) })

const cuales = (hay) => [0, 1, 2, 3].filter(hay)
/**
 * Qué falla en una ronda { t, mel, desde, fijos?, es? | pide: 'cabe' | 'familia' }: null, o { que, en: [acordes en oro], mas? }.
 * De oído (`es`), el acorde exacto; si no, vale cualquiera que cumpla.
 */
export function fallaRearmoniza({ mel, desde, fijos = [], es, pide }, ac) {
  const rozan = cuales((c) => roza(ac[c], mel[c]))
  if (es) {
    const en = cuales((c) => ac[c] !== es[c])
    return en.length ? { que: 'oido', en } : null
  }
  if (pide === 'familia') {
    const otra = cuales((c) => funcion(ac[c]) !== funcion(desde[c]))
    if (otra.length) return { que: 'familia', en: otra }
    const igual = cuales((c) => !fijos.includes(c) && ac[c] === desde[c])
    if (igual.length) return { que: 'igual', en: igual }
  }
  return rozan.length ? { que: 'roza', en: rozan } : null
}

// ——— El tuyo ———

/** Los loops de Armonía 3, con sus grados y una melodía de una nota por compás que cabe en todos sus acordes. Las melodías son nuestras. */
export const LIBRES = {
  do: { grados: [0, 5, 3, 4], mel: [39, 37, 35, 34] },
  sol: { grados: [0, 5, 3, 4], mel: [39, 37, 35, 34] },
  pop: { grados: [5, 3, 0, 4], mel: [39, 37, 36, 34] },
  noche: { grados: [1, 4, 0, 5], mel: [37, 36, 34, 35] },
}
export const tonicaDe = (loop) => LOOPS[loop].t
/** Lo guardado (localStorage) → { loop, ac: [grado] × 4 }, o null si no sirve. */
export function limpiarRearmonia(x) {
  const va = x && Object.hasOwn(LIBRES, x.loop) && Array.isArray(x.ac) && x.ac.length === 4 && x.ac.every((g) => GRADOS.includes(g))
  return va ? { loop: x.loop, ac: x.ac } : null
}
