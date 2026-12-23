// EL DELAY (P2.8; propuesta aprobada: https://claude.ai/artifact/UgwsnPRH7MQAkPDK5azrcZ): las figuras de los ecos, los loops
// de la lección y las cuentas para dibujarlos. Lo que suena está en audio/eco.js (efecto `delay` de audio/efectos.js).
// Sin dependencias del navegador: se prueba en node (docs/pruebas/delay.mjs).
import { BPM_DINAMICA } from './dinamica.js'
import { FRASE_VOZ } from './dinamicaFina.js'
import { FUENTES_ESPACIO } from './espacios.js'

/** Las figuras del delay, de corta a larga: `pasos` = cuántos de los 16 pasos del compás dura. */
export const FIGURAS = [
  { id: 'semicorchea', nombre: 'Semicorchea', pasos: 1 },
  { id: 'tresillo', nombre: 'Tresillo', pasos: 4 / 3 },
  { id: 'corchea', nombre: 'Corchea', pasos: 2 },
  { id: 'puntillo', nombre: 'Corchea con puntillo', pasos: 3 },
  { id: 'negra', nombre: 'Negra', pasos: 4 },
]
export const FIGURA = Object.fromEntries(FIGURAS.map((f) => [f.id, f]))
/** La posición de una figura en FIGURAS (el valor de la perilla «Tiempo» cuando brinca de figura en figura). */
export const indiceFigura = (id) => FIGURAS.findIndex((f) => f.id === id)

/** Lo que dura uno de los 16 pasos (s): 60 / BPM = una negra; entre 4, una semicorchea. */
export const duracionPaso = (bpm = BPM_DINAMICA) => 60 / bpm / 4

/** El tiempo del eco (s): una figura ('puntillo') al tempo, o los segundos que se le den. */
export const tiempoEco = (t, bpm = BPM_DINAMICA) => (typeof t === 'string' ? FIGURA[t].pasos * duracionPaso(bpm) : t)

/** En qué pasos del compás (1–16) caen los primeros `cuantos` ecos de un golpe en el paso 1. */
export const pasosEco = (figura, cuantos = 3) => Array.from({ length: cuantos }, (_, k) => 1 + FIGURA[figura].pasos * (k + 1))

/** Lo que no se alcanza a oír ya no se dibuja (−40 dB). */
const PISO = 0.01

/** Los ecos de un golpe en un compás: [{ n, t (s), paso (0–16), alto (0–1, contra el primero), lado: -1 | 0 | 1 }]. */
export function ecosDe({ tiempo, feedback = 0, pingpong = false }, { bpm = BPM_DINAMICA, pasos = 16 } = {}) {
  const s = duracionPaso(bpm)
  const lista = []
  for (let n = 1, alto = 1; n * tiempo < pasos * s - 1e-6 && alto > PISO; n++, alto *= feedback) {
    lista.push({ n, t: n * tiempo, paso: (n * tiempo) / s, alto, lado: pingpong ? (n % 2 ? -1 : 1) : 0 })
  }
  return lista
}

/** El efecto `delay` con sus valores por defecto (audio/eco.js). `t`: una figura al tempo o segundos. */
export const delay = (t = 'puntillo', v = {}) => ({
  tipo: 'delay',
  tiempo: tiempoEco(t),
  feedback: 0.4,
  corteGraves: 150,
  corteAgudos: 7000,
  pingpong: false,
  mezcla: 0.35,
  ...v,
})

/** Un riff con huecos (La menor pentatónica): los ecos a tempo los rellenan; a destiempo, tropiezan. */
const RIFF = [['A4', 0, 1.6], ['C5', 2, 1.6], ['E5', 8, 1.6], ['D5', 10, 1.6]].map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: 0.75, inst: 'melodia' }))
/** «Si sales sola»… y un compás de silencio, para que se oigan los ecos. */
export const FRASE_CORTA = FRASE_VOZ.slice(0, 5)
const TIC = [0, 4, 8, 12].map((inicio) => ({ nota: 'hat', inicio, velocity: inicio ? 0.22 : 0.35 }))

export const FUENTES_ECO = {
  caja: { groove: FUENTES_ESPACIO.caja.groove, tiempos: 4 },
  golpe: { groove: [...FUENTES_ESPACIO.golpe.groove], tiempos: 4 },
  /** Un golpe por compás con el pulso bajito al lado: para contar dónde caen los ecos. */
  pulso: { groove: [...FUENTES_ESPACIO.golpe.groove, ...TIC], tiempos: 4 },
  melodia: { groove: RIFF, tiempos: 4 },
  /** El riff con el pulso: se oye si los ecos van con el beat. */
  riff: { groove: [...RIFF, ...FUENTES_ESPACIO.bateria.groove.map((e) => ({ ...e, velocity: e.velocity * 0.6 }))], tiempos: 4 },
  beat: { groove: [...FUENTES_ESPACIO.beat.groove.filter((e) => e.inst !== 'melodia'), ...RIFF.map((e) => ({ ...e, velocity: e.velocity * 0.85 }))], tiempos: 4 },
  voz: { groove: FRASE_CORTA, tiempos: 8 },
}

/** Un loop como sonido de la app; `efectos`, `bus`, `etiqueta`… pasan tal cual. `vueltas` = cuántas veces. */
export function loopEco(fuente = 'melodia', { vueltas = fuente === 'voz' ? 1 : 2, ...resto } = {}) {
  return { ...FUENTES_ECO[fuente], porTiempo: 4, bpm: BPM_DINAMICA, compases: vueltas, ...resto }
}
