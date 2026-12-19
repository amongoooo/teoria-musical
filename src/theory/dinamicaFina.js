// DINÁMICA FINA (P2.6 «Dinámica fina»; propuesta aprobada: https://claude.ai/artifact/2n4R1ju2wxwcQRqBFHqVoT): los loops y
// los efectos de los ejemplos. Los comparten la lección 14.6 y el nivel 6 del modo Dinámica (theory/oidoDinamica.js).
//  - la batería tocada a mano de la P2.4 (con golpes FANTASMA, muy suaves), a veces con un SOPLIDO de fondo (el gate);
//  - la VOZ SINTÉTICA cantando «Si sales sola, sé que sigues así» (audio/voz.js): las eses, para el de-esser.
import { BPM_DINAMICA, COMPAS_BOOMBAP, LINEA_808 } from './dinamica.js'

/** El soplido de fondo: un evento por compás que dura un poco más que el compás (así no hay hueco). */
const SOPLIDO = { nota: 'soplido', inicio: 0, duracion: 17, velocity: 0.5, inst: 'soplido' }

const repetir = (eventos, compases) => Array.from({ length: compases }, (_, c) => eventos.map((e) => ({ ...e, inicio: e.inicio + c * 16 }))).flat()

/** La frase de la voz: 2 compases, una sílaba por evento (nota y duración en semicorcheas). */
export const FRASE_VOZ = [
  ['si', 0, 2, 'A3'],
  ['sa', 2, 2, 'A3'],
  ['les', 4, 3, 'C4'],
  ['so', 8, 2, 'A3'],
  ['la', 10, 4, 'G3'],
  ['sé', 16, 3, 'C4'],
  ['que', 19, 1, 'C4'],
  ['si', 20, 2, 'D4'],
  ['gues', 22, 2, 'C4'],
  ['a', 24, 2, 'A3'],
  ['sí', 26, 4, 'G3'],
].map(([silaba, inicio, duracion, nota]) => ({ nota, inicio, duracion, silaba, velocity: 0.85, inst: 'voz' }))

/** La frase escrita (para mostrarla). */
export const TEXTO_FRASE = 'Si sales sola, sé que sigues así'

/** Las fuentes (2 compases cada una). */
export const FUENTES_FINAS = {
  // La batería de la P2.4 (golpes fuertes y fantasmas).
  bateria: repetir(COMPAS_BOOMBAP, 2),
  // La misma con el soplido de fondo (el gate).
  soplido: [...repetir(COMPAS_BOOMBAP, 2), ...repetir([SOPLIDO], 2)],
  // Con el 808: para la cola (sustain) del nivel 6 de Dinámica.
  beat: repetir([...COMPAS_BOOMBAP.map((e) => ({ ...e, velocity: e.velocity * 0.75 })), ...LINEA_808], 2),
  // La voz sola.
  voz: FRASE_VOZ,
}

/** Un loop de 2 compases como sonido de la app (`fuente` de FUENTES_FINAS o una lista); `efectos`, `etiqueta`… pasan tal cual. */
export function loopFino(fuente = 'bateria', { vueltas = 1, efectos, etiqueta, ...resto } = {}) {
  const groove = Array.isArray(fuente) ? fuente : FUENTES_FINAS[fuente]
  return {
    groove,
    tiempos: 8,
    porTiempo: 4,
    bpm: BPM_DINAMICA,
    compases: vueltas,
    ...(etiqueta ? { etiqueta } : {}),
    ...(efectos ? { efectos } : {}),
    ...resto,
  }
}

/** Lo que duran los 2 compases (s). */
export const LOOP_S = (8 * 60) / BPM_DINAMICA

/** Los efectos de la lección (con sus valores por defecto). */
export const transitorio = (v = {}) => ({ tipo: 'transitorio', ataque: 0, sustain: 0, ...v })
export const puerta = (v = {}) => ({ tipo: 'puerta', umbral: -70, rango: -80, release: 0.08, hold: 0.03, ...v })
export const deesser = (v = {}) => ({ tipo: 'deesser', frecuencia: 6000, umbral: 0, ratio: 6, ...v })
/** La sala de la caja: una reverb corta y bastante mojada (para que el sustain tenga qué quitar). */
export const SALA = { tipo: 'reverb', mezcla: 0.4, decay: 1.4 }
/**
 * El brillo que hace raspar las eses: una estantería de agudos (+6 dB desde 5 kHz) y 3 dB menos de volumen (para que no
 * gane por fuerte). Medido: las eses quedan ~10 dB encima de las vocales (−7 dB contra −17 dB).
 */
export const BRILLO = [
  { tipo: 'filtro', modo: 'highshelf', frecuencia: 5000, realce: 6 },
  { tipo: 'ganancia', ganancia: -3 },
]
