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
