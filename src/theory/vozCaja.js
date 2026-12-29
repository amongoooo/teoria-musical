// TU VOZ EN LA CAJA DE RITMOS (P4.4; propuesta aprobada: https://claude.ai/artifact/8CQwA9aDruESRCuHjbFDPK): cuatro compases grabados sobre tu ritmo, que
// siguen al tempo y pasan por la cadena de la lección (theory/voz.js). `voz` = { bpm (el tempo al que se grabó), mueve (ms, + = después),
// cuanto: { corte, compresor, brillo, eses, cuarto } (0 … 1), suena }. El audio va aparte (progress/audios.js) y trae un margen a cada lado.
import { estirando } from './afinar.js'
import { CADENA, NORMAL, SR_VOZ, aRatos, grabada, picos } from './voz.js'

export const COMPASES_VOZ = 4
export const PASOS_VOZ = 16 * COMPASES_VOZ
/** Lo que se graba de más a cada lado (s): para poder moverla. */
export const MARGEN_VOZ = 0.15
/** Hasta dónde se mueve (ms). */
export const MUEVE_MAX = 120
/** Lo que hay de cada efecto al prenderlo: el cuarto, poquito. */
export const PRENDE = { ...Object.fromEntries(CADENA.map((id) => [id, NORMAL])), cuarto: 0.35 }
export const vozNueva = (bpm) => ({ bpm, mueve: 0, cuanto: PRENDE, suena: true })

const entre = (v, a, b, si) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : si)
/** Una voz guardada, revisada; null si no hay. */
export function limpiarVoz(v) {
  if (!v || typeof v !== 'object' || !Number.isFinite(v.bpm)) return null
  return {
    bpm: entre(v.bpm, 40, 240),
    mueve: entre(v.mueve, -MUEVE_MAX, MUEVE_MAX, 0),
    cuanto: Object.fromEntries(CADENA.map((id) => [id, entre(v.cuanto?.[id], 0, 1, PRENDE[id])])),
    suena: v.suena !== false,
    ...(typeof v.audio === 'string' && v.audio.startsWith('caja-') ? { audio: v.audio } : {}),
  }
}

/** Lo que duran sus compases a un tempo (muestras). */
export const largoVoz = (bpm) => Math.round((PASOS_VOZ * 15 * SR_VOZ) / bpm)
const estiradas = new WeakMap()
/** Los compases justos, al tempo de ahora (más lento o más rápido, en la misma nota) y ya movidos. A ratos; el último tempo se queda hecho. */
export function* alTempo(audio, { bpm, mueve }, ahora) {
  const k = bpm / ahora
  let entera = audio
  if (k !== 1) {
    if (estiradas.get(audio)?.k !== k) estiradas.set(audio, { k, d: yield* estirando(audio, k) })
    entera = estiradas.get(audio).d
  }
  const desde = Math.max(0, Math.round((MARGEN_VOZ * k - mueve / 1000) * SR_VOZ))
  const justa = new Float32Array(largoVoz(ahora))
  justa.set(entera.subarray(desde, desde + justa.length))
  return justa
}
/** Tu voz al tempo de ahora y por su cadena, a ratos. null si `sigue()` dice que ya no hace falta. */
export const prepararVoz = (audio, voz, ahora, sigue) =>
  aRatos(
    (function* () {
      return yield* grabada(yield* alTempo(audio, voz, ahora), voz.cuanto)
    })(),
    sigue,
  )
/** Los pasos del compás en los que se oye (en dos o más de los cuatro): lo que late en el escenario. */
export function latidosVoz(d) {
  const p = picos(d, PASOS_VOZ)
  const alto = Math.max(...p) * 0.35
  return Array.from({ length: 16 }, (_, i) => i).filter((i) => Array.from({ length: COMPASES_VOZ }, (_, c) => p[16 * c + i]).filter((x) => x > alto).length > 1)
}
