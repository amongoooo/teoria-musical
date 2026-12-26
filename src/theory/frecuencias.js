// LAS BANDAS DE FRECUENCIA (Producción 2 «Efectos», P2.2; propuesta aprobada: https://claude.ai/artifact/724T3ChfD1KW6sncAhjj2P).
// Las usan el MAPA DE BANDAS de las lecciones (components/MapaBandas.jsx) y la práctica FRECUENCIAS de Oído
// (modoFrecuencias en theory/oido.js): el nombre que usan los productores, su rango en Hz, su color (del grave, oscuro,
// al agudo, claro) y para qué sirve.
import { GENEROS, con808 } from './rack.js'

/**
 * Las 6 bandas con nombre. `q` = la del pasa-banda que la deja sola (cubre su rango); `centro` = dónde se sube o se
 * baja en la práctica.
 */
export const BANDAS = [
  { id: 'sub', nombre: 'Sub', desde: 20, hasta: 60, centro: 45, q: 0.9, color: '#3b2a8c', rol: 'Se siente más que se oye: el 808 y el golpe del bombo.' },
  { id: 'graves', nombre: 'Graves', desde: 60, hasta: 200, centro: 110, q: 0.8, color: '#5b3fb0', rol: 'El cuerpo: el bajo, el bombo, la mano izquierda del piano.' },
  { id: 'barro', nombre: 'Barro', desde: 200, hasta: 500, centro: 320, q: 1, color: '#a2408c', rol: 'Calidez… y si sobra, todo suena turbio y tapado.' },
  { id: 'medios', nombre: 'Medios', desde: 500, hasta: 2000, centro: 1000, q: 0.7, color: '#d0464f', rol: 'Donde vive casi todo: voces, guitarras, la caja. Si sobra, suena a teléfono.' },
  { id: 'presencia', nombre: 'Presencia', desde: 2000, hasta: 6000, centro: 3500, q: 0.9, color: '#e0703a', rol: 'Lo que pone el sonido al frente: la claridad de la voz. Si sobra, chilla.' },
  { id: 'aire', nombre: 'Aire', desde: 6000, hasta: 20000, centro: 10000, q: 0.8, color: '#c8962e', rol: 'Brillo y espacio: platillos, respiraciones, el «aire» de una voz.' },
]
export const BANDA = Object.fromEntries(BANDAS.map((b) => [b.id, b]))

/** Rango escrito corto: «200–500», «2–6k». */
export function rangoBanda(b) {
  const k = (hz) => (hz >= 1000 ? `${hz / 1000}k` : `${hz}`)
  return b.desde >= 1000 ? `${b.desde / 1000}–${k(b.hasta)}` : `${b.desde}–${k(b.hasta)}`
}

/** Una banda sola: el sonido por un pasa-banda que deja solo su rango. */
export const efectosBanda = (b) => [{ tipo: 'filtro', modo: 'bandpass', frecuencia: b.centro, q: b.q }]

// ---------------------------------------------------------------------------
// Fuentes de la práctica (ruido rosa → batería → el beat entero)
// ---------------------------------------------------------------------------

/** Ruido rosa: todas las frecuencias por igual (al oído), dos veces: igual y con el cambio. */
export const RUIDO = { ruido: 'rosa', duracion: 1.2, veces: 2, pausa: 0.35 }
/** Dónde empieza la segunda vez del ruido (s). */
export const CAMBIO_RUIDO = RUIDO.duracion + RUIDO.pausa

/** La batería del pop (bombo, caja y hats) a 120: un compás igual y uno con el cambio. */
export const BATERIA = { ...con808(GENEROS.pop.patron, [], { bpm: 120, vueltas: 2 }) }
/** El beat entero: el trap de la P2.1 con su 808 y el acorde. */
export const BEAT = {
  ...con808(
    GENEROS.trap.patron,
    [
      { nota: 'A2', paso: 0, pasos: 7 },
      { nota: 'A2', paso: 7, pasos: 4 },
      { nota: 'A2', paso: 11, pasos: 5 },
    ],
    { bpm: GENEROS.trap.bpm, vueltas: 2, acordes: [{ notas: ['A3', 'C4', 'E4'], paso: 0, pasos: 16 }] },
  ),
}
/** Lo que dura un compás de un loop (s): ahí empieza la segunda vuelta. */
export const compasDe = (f) => ((f.tiempos ?? 4) * 60) / f.bpm

// ---------------------------------------------------------------------------
// CANALES Y ESPACIO (P2.3 «EQ: carácter y espacio»; propuesta: https://claude.ai/artifact/H6T2RnBtTx45GZyC2zYzY1)
// ---------------------------------------------------------------------------

const gauss = (hz, centro, ancho, pico = 0) => pico - 12 * (Math.log2(hz / centro) / ancho) ** 2
const PISO = -40

/**
 * Los SONIDOS de la mezcla, cada uno en su canal (audio/canales.js): nombre, color (para distinguirlos en el mapa y en el
 * espectro), sus FRANJAS (dónde vive, en Hz: lo que dibuja el mapa de canales, L14) y su HUELLA = cuánto tiene en cada
 * frecuencia (dB, 0 = lo más fuerte; un modelo para dibujar, no una medida). Con un EQ encima, la huella se mueve con la
 * curva real del filtro (respuestaFiltro).
 */
export const SONIDOS_MEZCLA = [
  { id: 'bombo', nombre: 'Bombo', color: '#ec6a3f', franjas: [[50, 120], [3000, 5000]], papel: 'El golpe (~100 Hz) y el clic (3–5 kHz).', huella: (hz) => Math.max(gauss(hz, 85, 0.75), gauss(hz, 4000, 0.5, -14), PISO) },
  { id: '808', nombre: '808', color: '#8b6cf0', franjas: [[35, 200]], papel: 'El sub (40–60 Hz) y sus armónicos.', huella: (hz) => Math.max(gauss(hz, 52, 0.85), gauss(hz, 110, 0.9, -6) - (hz > 250 ? 10 * Math.log2(hz / 250) : 0), PISO) },
  { id: 'caja', nombre: 'Caja', color: '#3f9fd8', franjas: [[150, 250], [1000, 5000]], papel: 'El cuerpo (200 Hz) y el chasquido.', huella: (hz) => Math.max(gauss(hz, 200, 0.6, -6), gauss(hz, 2200, 1.2, -4), PISO) },
  { id: 'hats', nombre: 'Hats', color: '#c8962e', franjas: [[6000, 16000]], papel: 'Puro aire y brillo.', huella: (hz) => Math.max(gauss(hz, 10000, 0.9, -6), PISO) },
  { id: 'acordes', nombre: 'Acordes', color: '#2fa58a', franjas: [[150, 3000]], papel: 'Llenan los medios: cuerpo y presencia.', huella: (hz) => Math.max(gauss(hz, 500, 1.6, -3), gauss(hz, 2800, 0.9, -8), PISO) },
  { id: 'melodia', nombre: 'Melodía', color: '#d94f8a', franjas: [[500, 5000]], papel: 'Vive en los medios y la presencia (2–4 kHz).', huella: (hz) => Math.max(gauss(hz, 1600, 1.4, -2), PISO) },
]
/** La voz (P4.4) no está en el beat de siempre: su cuerpo, lo que la hace entenderse y sus eses. */
const VOZ = { id: 'voz', nombre: 'Voz', color: '#d94f8a', franjas: [[200, 5000]], papel: 'Se entiende entre 1 y 4 kHz.', huella: (hz) => Math.max(gauss(hz, 650, 1.1, -3), gauss(hz, 2300, 0.8, -2), PISO) }
export const SONIDO_MEZCLA = Object.fromEntries([...SONIDOS_MEZCLA, VOZ].map((s) => [s.id, s]))

/** Las frecuencias (Hz) con las que se dibuja y se mide un espectro: de `desde` a `hasta`, repartidas en escala log. */
export const rejillaHz = (n = 120, desde = 25, hasta = 12000) => Array.from({ length: n }, (_, i) => desde * (hasta / desde) ** (i / (n - 1)))

/**
 * Cuánto se TAPAN dos huellas (0–1, relativo a sin EQ): suma, en las frecuencias de `hz`, la parte donde las dos están
 * fuertes (el mínimo de las dos, sobre −20 dB). `eqA` / `eqB`: (hz) → dB que el EQ le suma a cada una.
 */
export function solape(a, b, { eqA = () => 0, eqB = () => 0, hz = rejillaHz(80, 30, 8000) } = {}) {
  const fuerte = (x) => Math.max(0, x + 20)
  let con = 0
  let sin = 0
  for (const f of hz) {
    con += fuerte(Math.min(a.huella(f) + eqA(f), b.huella(f) + eqB(f)))
    sin += fuerte(Math.min(a.huella(f), b.huella(f)))
  }
  return sin ? con / sin : 0
}

/** ¿Dónde se enciman dos franjas? [[desde, hasta], …] */
export function encimadas(a, b) {
  const out = []
  for (const [x0, x1] of a.franjas) for (const [y0, y1] of b.franjas) if (Math.min(x1, y1) > Math.max(x0, y0)) out.push([Math.max(x0, y0), Math.min(x1, y1)])
  return out
}

// El BEAT DE LA MEZCLA (P2.3): trap a 140 con bombo, caja, hats y 808 (saturado: llena 100–300 Hz y tapa el golpe del
// bombo), acordes de piano en el registro medio y una MELODÍA de sinte (`inst: 'melodia'`, su propio canal) en la
// presencia. Dos compases: La menor y Fa.
const MELODIA = [
  ['E5', 0, 2], ['C5', 2, 2], ['D5', 4, 3], ['E5', 7, 1], ['G5', 8, 4], ['E5', 12, 4],
  ['A5', 16, 2], ['G5', 18, 2], ['E5', 20, 3], ['D5', 23, 1], ['C5', 24, 4], ['D5', 28, 4],
]

/**
 * El beat de la mezcla. `velMelodia`: fuerza de la melodía (bajita = la tapan los acordes); `velAcordes`: la de los
 * acordes; `saturado`: el 808 sucio que tapa al bombo; `melodia: false` = sin melodía; `acordesGraves`: acordes con
 * graves de sobra; `compases`: vueltas. `efectos` (por canal) y `solo` pasan tal cual al sonido.
 */
export function beatMezcla({ saturado = true, velMelodia = 0.55, velAcordes = 0.5, melodia = true, acordesGraves = false, compases = 2, etiqueta, efectos, solo } = {}) {
  const base = con808(
    GENEROS.trap.patron,
    [
      { nota: 'A1', paso: 0, pasos: 7 },
      { nota: 'A1', paso: 7, pasos: 3 },
      { nota: 'A1', paso: 10, pasos: 6 },
      { nota: 'F1', paso: 16, pasos: 7 },
      { nota: 'F1', paso: 23, pasos: 3 },
      { nota: 'F1', paso: 26, pasos: 6 },
    ],
    {
      bpm: 140,
      vueltas: compases,
      saturado,
      velocidadAcordes: velAcordes,
      // Con `acordesGraves`, la mano izquierda baja dos octavas: barro y graves que chocan con el 808.
      acordes: [
        { notas: [...(acordesGraves ? ['A1', 'A2', 'E3'] : []), 'A3', 'C4', 'E4', 'A4', 'C5'], paso: 0, pasos: 16 },
        { notas: [...(acordesGraves ? ['F1', 'F2', 'C3'] : []), 'F3', 'A3', 'C4', 'F4', 'A4'], paso: 16, pasos: 16 },
      ],
    },
  )
  const groove = melodia ? [...base.groove, ...MELODIA.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: velMelodia, inst: 'melodia' }))] : base.groove
  return { ...base, groove, ...(etiqueta ? { etiqueta } : {}), ...(efectos ? { efectos } : {}), ...(solo ? { solo } : {}) }
}

/** Solo los ACORDES de la mezcla (sin batería): para darles carácter con un EQ en la salida general. */
export const acordesMezcla = ({ etiqueta, efectos } = {}) => ({
  ...con808(null, [], {
    bpm: 140,
    vueltas: 2,
    velocidadAcordes: 0.5,
    acordes: [
      { notas: ['A3', 'C4', 'E4', 'A4', 'C5'], paso: 0, pasos: 16 },
      { notas: ['F3', 'A3', 'C4', 'F4', 'A4'], paso: 16, pasos: 16 },
    ],
  }),
  ...(etiqueta ? { etiqueta } : {}),
  ...(efectos ? { efectos } : {}),
})
