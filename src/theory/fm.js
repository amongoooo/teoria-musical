// LA FM (P3.8; propuesta aprobada: https://claude.ai/artifact/8GKRgtLKisXzKvhjtwG8ZD): una onda redonda que mueve a otra tan rápido que
// el vibrato se vuelve timbre. Sin navegador: la toca audio/fm.js y la dibuja components/DibujoFm.jsx con estas mismas cuentas.
//
// Una `onda` puede llevar { fm: { parejas: [{ r, cant, nivel, vol, mueve }], mueve }, env }:
//  - r: la proporción, cuántas veces más rápido va la que mueve. Entera = nota clara; partida (1.4, 3.5) = metal
//  - cant: la cantidad (0–1), qué tanto la mueve: 0 es un seno; más, más barras a los lados
//  - mueve: { a, d, s, r, cant }: una envolvente que suma `cant` (−1…1) a la cantidad en cada nota; `mueve` y `vol` (su volumen) de una
//    pareja mandan sobre los de todas
//  - nivel: el volumen de cada pareja (0 = apagada)
// Suena sin(w·t + β·sin(r·w·t)) con β = 6 · cantidad: mueve la fase, como el DX7. Siempre con la misma energía.
import { nivelNota } from './envolvente.js'
import { loopLfo } from './lfo.js'
import { entera, entre } from './parejas.js'

export * from './parejas.js'

/** La envolvente que mueve la cantidad de una pareja, o null. */
export const mueveDe = (fm, p) => {
  const m = p.mueve ?? fm.mueve
  return m?.cant ? m : null
}
/** La cantidad de una pareja `x` segundos después de empezar la nota. */
export function cantEn(fm, p, x, dura = Infinity) {
  const m = mueveDe(fm, p)
  return entre(p.cant + (m ? m.cant * nivelNota(m, x, dura) : 0))
}
/** Lo que baja el volumen de cada pareja para que el total sea siempre el mismo. */
export const repartoFm = (parejas) => 1 / Math.max(0.3, Math.hypot(...parejas.map((p) => p.nivel)))

// --- Ondas ---
const FIRME = { a: 0.01, d: 0.2, s: 0.95, r: 0.12 }
const QUIETA = { a: 0.002, d: 0.5, s: 0, r: 0.3, cant: 0 }
/** Una sola pareja. Siempre las mismas claves: el loop la cambia por dentro. */
export const conFm = (r, cant, { mueve, vol = FIRME } = {}) => ({ fm: { parejas: [{ r, cant, nivel: 1 }], mueve: { ...QUIETA, ...mueve } }, env: vol })
/** De una cantidad a otra en cada nota, en `t` segundos. */
export const conCaidaFm = (r, { de, a, t }, vol) => conFm(r, a, { mueve: { d: t, cant: de - a }, vol })

const PIANO = { a: 0.002, d: 2.4, s: 0, r: 0.3 }
/** Un piano eléctrico: el cuerpo se queda y el golpe se va enseguida. `golpe` 0 = nada. */
export const conReceta = ({ cuerpo, golpe }, { nCuerpo = 1, nGolpe = 0.5 } = {}) => ({
  fm: {
    parejas: [
      { r: cuerpo, cant: 0.05, nivel: nCuerpo, vol: PIANO, mueve: { a: 0.002, d: 1, s: 0, r: 0.3, cant: 0.24 } },
      { r: golpe || 1, cant: 0.02, nivel: golpe ? nGolpe : 0, vol: { a: 0.002, d: 0.9, s: 0, r: 0.2 }, mueve: { a: 0.002, d: 0.45, s: 0, r: 0.2, cant: 0.2 } },
    ],
    mueve: null,
  },
  env: { a: 0.001, d: 0.2, s: 1, r: 0.35 },
})
export const PIANO_FM = { cuerpo: 1, golpe: 14 }

// --- Sonidos ---
export const CAMPANA = { a: 0.002, d: 2.8, s: 0, r: 1.4 }
const ACORDES = [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4']]
export const FRASES_FM = {
  nota: { bpm: 60, tiempos: 4, notas: [['A3', 0, 15.6]] },
  campana: { bpm: 72, tiempos: 8, notas: [['A4', 0, 7], ['E4', 8, 7], ['G4', 16, 7], ['C4', 24, 7]] },
  piano: { bpm: 72, tiempos: 8, notas: [[ACORDES[0], 0, 9], ['E4', 11, 2], ['C4', 13, 2.6], [ACORDES[1], 16, 9], ['A4', 27, 2], ['G4', 29, 2.6]] },
  receta: { bpm: 72, tiempos: 4, notas: [['A3', 0, 3.6], ['E4', 4, 3.6], [['A3', 'C4', 'E4'], 8, 7]] },
}
/** Una sola nota (o un acorde), sin compás. */
export const notaFm = (onda, { nota = 'A3', duracion = 2, etiqueta } = {}) => ({ notas: [].concat(nota), modo: 'acorde', duracion, onda, ...(etiqueta ? { etiqueta } : {}) })
export function loopFm(frase, onda, otra = {}) {
  const f = FRASES_FM[frase]
  if (!f) return loopLfo(frase, onda, otra)
  const { vueltas = 1, etiqueta } = otra
  return {
    groove: f.notas.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: 0.8, inst: 'onda', onda })),
    tiempos: f.tiempos,
    porTiempo: 4,
    bpm: f.bpm,
    compases: vueltas,
    onda,
    ...(etiqueta ? { etiqueta } : {}),
  }
}

// --- El vibrato que se acelera (L28) ---
/** La nota y cuánto se mueve (Hz a cada lado): lo único que cambia es la rapidez. */
export const VIBRATO = { hz: 220, hondo: 150 }
const LENTO = 5
/** De 5 a 220 vueltas por segundo; el final se queda justo en la nota. */
export const rapidezDe = (p) => (p > 0.95 ? VIBRATO.hz : LENTO * (VIBRATO.hz / LENTO) ** entre(p / 0.97))

// --- Lo que se comprueba ---
/** La campana que se apaga: con `cant` arriba al golpe y casi nada al final. */
export const ondaCampana = ({ r, cant }) => conFm(r, cant * 0.08, { mueve: { d: 2.2, r: 1, cant: cant * 0.92 }, vol: CAMPANA })
export const FALLAS_FM = {
  // S31: que deje de ser una nota limpia, con metal que se oiga.
  campana: ({ r, cant }) => (entera(r) ? 'organo' : cant < 0.22 ? 'opaca' : cant > 0.8 ? 'ruido' : null),
  // S23: el brillo del golpe se apaga pronto.
  martillo: ({ d, s }) => (s > 0.3 ? 'queda' : d > 1 ? 'lento' : d < 0.07 ? 'corta' : null),
}
/** S32: qué parte de la receta no es: 'cuerpo' | 'golpe' | 'dos' | null. */
export const fallaReceta = (tuya, meta) => {
  const [c, g] = [tuya.cuerpo !== meta.cuerpo, tuya.golpe !== meta.golpe]
  return c && g ? 'dos' : c ? 'cuerpo' : g ? 'golpe' : null
}
