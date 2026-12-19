// DINÁMICA (P2.4–P2.5 y el modo Dinámica de Oído): los loops con golpes FUERTES y SUAVES que se comprimen y el compresor
// de los ejemplos. Los comparten la lección 14.5 «Compresión en la práctica» y theory/oidoDinamica.js.
//
// Todo a 90 BPM, 16 casillas por compás (semicorcheas). La batería está TOCADA A MANO: los golpes fuertes van a ~−5 dB y
// los suaves mucho más abajo; hay algo que emparejar. Sin piano (el sampler cambia de volumen según cargue): el 808 y el
// sinte de la melodía son sintetizados y suenan siempre igual (así el modo Dinámica puede igualar volúmenes de antemano).

export const BPM_DINAMICA = 90

const g = (nota, inicio, velocity) => ({ nota, inicio, velocity })
/** Un compás de boom bap tocado a mano (el de la P2.4). */
export const COMPAS_BOOMBAP = [
  g('kick', 0, 1),
  g('kick', 3, 0.35),
  g('kick', 7, 0.5),
  g('kick', 10, 0.95),
  g('snare', 4, 1),
  g('snare', 12, 0.45),
  g('snare', 15, 0.22),
  ...[
    [0, 0.9],
    [2, 0.3],
    [4, 0.7],
    [6, 0.25],
    [8, 0.9],
    [10, 0.35],
    [12, 0.6],
    [14, 0.45],
  ].map(([p, v]) => g('hat', p, v)),
].map((e) => ({ ...e, velocity: e.velocity * 0.7 }))

/** El 808 largo (La): suena bajo el bombo y SE QUEDA, para oír cómo respira (o bombea) el compresor. */
export const LINEA_808 = [
  { nota: 'A1', inicio: 0, duracion: 7, velocity: 0.3, inst: '808' },
  { nota: 'A1', inicio: 10, duracion: 6, velocity: 0.3, inst: '808' },
]

/** Una melodía de sinte cantada «a mano»: unas notas muy fuertes y otras que casi no se oyen (la línea por emparejar). */
export const MELODIA_DESIGUAL = [
  ['E5', 0, 2, 0.95],
  ['D5', 2, 2, 0.22],
  ['C5', 4, 3, 0.9],
  ['A4', 7, 1, 0.2],
  ['C5', 8, 2, 0.28],
  ['D5', 10, 2, 0.95],
  ['E5', 12, 3, 0.3],
  ['G5', 15, 1, 0.85],
].map(([nota, inicio, duracion, velocity]) => ({ nota, inicio, duracion, velocity, inst: 'melodia' }))

/** La misma lista con todo más bajito (×k). */
const bajar = (lista, k) => lista.map((e) => ({ ...e, velocity: e.velocity * k }))

/** Las fuentes: solo la batería, la batería con el 808 y todo (con la melodía). Con el 808, la batería baja un poco
 * para que el bombo + 808 no pasen del techo (picos ~−3 dB, como la batería sola). */
export const FUENTES_DINAMICA = {
  bateria: COMPAS_BOOMBAP,
  beat: [...bajar(COMPAS_BOOMBAP, 0.75), ...LINEA_808],
  entero: [...bajar(COMPAS_BOOMBAP, 0.75), ...LINEA_808, ...MELODIA_DESIGUAL],
}

/** Un compás de groove repetido `compases` veces dentro del mismo sonido. */
const repetir = (eventos, compases) => Array.from({ length: compases }, (_, c) => eventos.map((e) => ({ ...e, inicio: e.inicio + c * 16 }))).flat()

/**
 * Un loop como sonido de la app (audio/sonido.js): `fuente` ('bateria' | 'beat' | 'entero') o una lista de eventos;
 * `compases` = cuántos compases tiene el groove; `vueltas` = cuántas veces suena; `efectos` y `etiqueta` pasan tal cual.
 */
export function loopDinamica(fuente = 'bateria', { compases = 1, vueltas = 1, efectos, etiqueta, ...resto } = {}) {
  const eventos = Array.isArray(fuente) ? fuente : FUENTES_DINAMICA[fuente]
  return {
    groove: repetir(eventos, compases),
    tiempos: 4 * compases,
    porTiempo: 4,
    bpm: BPM_DINAMICA,
    compases: vueltas,
    ...(etiqueta ? { etiqueta } : {}),
    ...(efectos ? { efectos } : {}),
    ...resto,
  }
}

/** Lo que dura un compás (s). */
export const COMPAS_S = (4 * 60) / BPM_DINAMICA

/** Un compresor (siempre con `salida`: sin el makeup automático del navegador; ver audio/efectos.js). */
export const compresor = (v = {}) => ({ tipo: 'compresor', umbral: -24, ratio: 4, ataque: 0.02, release: 0.15, rodilla: 0, salida: 0, ...v })
