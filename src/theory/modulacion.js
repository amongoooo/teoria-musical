// LA MODULACIÓN (P2.11; propuesta aprobada: https://claude.ai/artifact/QdWBKiWMLwvRaJuSkPf3Vq): un LFO que mueve algo solo,
// una y otra vez. Aquí están las cuentas (las MISMAS que suenan y que se dibujan) y los loops de la lección. Lo que suena
// está en el modo `modula` de audio/dinamicaFina.js (efecto `modula` de audio/efectos.js).
// Sin dependencias del navegador: se prueba en node (docs/pruebas/modulacion.mjs).

export const BPM_MODULA = 120

/**
 * Las FORMAS: qué mueve la mano. `clase` = lo que hace el procesador; lo demás, sus valores por defecto.
 *  - copia: una copia retrasada `ms` que va y viene (`vaiven` ms a cada lado con la profundidad al máximo; en el flanger,
 *    una parte de `ms`). flanger, chorus y eco son lo mismo a otra distancia.
 */
export const FORMAS = {
  tremolo: { nombre: 'Trémolo', clase: 'volumen', velocidad: 4, profundidad: 0.8 },
  vibrato: { nombre: 'Vibrato', clase: 'copia', velocidad: 5, profundidad: 0.6 },
  filtro: { nombre: 'Filtro', clase: 'filtro', velocidad: 0.5, profundidad: 0.9 },
  lado: { nombre: 'Autopan', clase: 'lado', velocidad: 0.5, profundidad: 1 },
  flanger: { nombre: 'Flanger', clase: 'copia', ms: 2.6, feedback: 0.72, mezcla: 0.5, velocidad: 0.25, profundidad: 0.9 },
  chorus: { nombre: 'Chorus', clase: 'copia', ms: 18, feedback: 0, mezcla: 0.5, velocidad: 0.7, profundidad: 0.45 },
  eco: { nombre: 'Eco', clase: 'copia', ms: 150, feedback: 0.4, mezcla: 0.35, velocidad: 0.25, profundidad: 0.3 },
  phaser: { nombre: 'Phaser', clase: 'phaser', feedback: 0.55, mezcla: 0.5, velocidad: 0.4, profundidad: 0.8 },
}

/** Hasta dónde llega cada nombre (ms de retraso de la copia). */
export const HASTA_FLANGER = 7
export const HASTA_CHORUS = 45
export const MS_MIN = 1
export const MS_MAX = 300
/** Cómo se llama una copia a esa distancia. */
export const formaCopia = (ms) => (ms < HASTA_FLANGER ? 'flanger' : ms < HASTA_CHORUS ? 'chorus' : 'eco')

/** El phaser: 6 pasa-todo de primer orden (3 huecos) alrededor de este centro, ± octavas. El filtro del LFO, igual. */
export const ETAPAS_PHASER = 6
const CENTRO = { phaser: 700, filtro: 900 }
const OCTAVAS = { phaser: 1.8, filtro: 1.7 }

/** El efecto `modula`: `forma` = una de FORMAS, o 'copia' (la que toque según `ms`). */
export const modula = (forma, v = {}) => {
  const { velocidad, profundidad } = FORMAS[forma === 'copia' ? 'chorus' : forma]
  return { tipo: 'modula', forma, velocidad, profundidad, ...(forma === 'copia' ? { ms: 18 } : {}), ...v }
}

/**
 * Los valores de un efecto `modula` → los números que usan el procesador y el dibujo: { clase, velocidad (Hz), prof, ms,
 * vaiven (ms), feedback, seco, mojado, salida, desfase (vueltas entre un lado y otro), graves (Hz que no se tocan), centro,
 * octavas }. `salida` compensa el volumen: con o sin efecto suena igual de fuerte (no se gana por volumen).
 */
export function ajustesModula(v) {
  const forma = v.forma === 'copia' ? formaCopia(v.ms) : v.forma
  const f = FORMAS[forma]
  const { clase } = f
  const velocidad = v.velocidad ?? f.velocidad
  const prof = Math.max(0, Math.min(1, v.profundidad ?? f.profundidad))
  const base = { clase, velocidad, prof, ms: 0, vaiven: 0, feedback: 0, seco: 0, mojado: 1, salida: 1, desfase: 0, graves: v.graves ?? 0, centro: CENTRO[clase] ?? 0, octavas: (OCTAVAS[clase] ?? 0) * prof }
  if (clase === 'volumen') return { ...base, salida: 1 / Math.sqrt((1 - prof / 2) ** 2 + (prof * prof) / 8) }
  if (forma === 'vibrato') {
    // Los cents no dependen de la velocidad: a más lento, más viaje. 70 cents a cada lado con la profundidad al máximo.
    const vaiven = Math.min(20, ((2 ** ((70 * prof) / 1200) - 1) / (2 * Math.PI * velocidad)) * 1000)
    return { ...base, ms: vaiven + 1, vaiven }
  }
  if (clase !== 'copia' && clase !== 'phaser') return base
  // El Mix cruza sin que baje el volumen (coseno y seno): a 50 %, lo seco y lo mojado van iguales.
  const mezcla = v.mezcla ?? f.mezcla
  const seco = Math.cos((mezcla * Math.PI) / 2)
  const mojado = Math.sin((mezcla * Math.PI) / 2)
  const feedback = v.feedback ?? f.feedback
  const salida = 1 / Math.sqrt(seco * seco + (mojado * mojado) / (1 - feedback * feedback))
  const ms = v.ms ?? f.ms ?? 0
  const vaiven = clase === 'phaser' ? 0 : (forma === 'flanger' ? ms * 0.85 : forma === 'chorus' ? Math.min(ms * 0.85, 6) : 3) * prof
  return { ...base, ms, vaiven, feedback, seco, mojado, salida, desfase: forma === 'chorus' ? 0.25 : 0 }
}

/** La onda del LFO (−1…1) en esa vuelta (`fase` 0–1). */
export const onda = (fase) => Math.sin(2 * Math.PI * fase)
/** Los ms de retraso de la copia en ese momento. */
export const msEn = (a, fase) => Math.max(0.3, a.ms + a.vaiven * onda(fase))
/** La frecuencia (Hz) del phaser o del filtro en ese momento. */
export const hzEn = (a, fase) => a.centro * 2 ** (a.octavas * onda(fase))

/** Cuánto sube o baja (dB) una frecuencia en ese momento del LFO: los huecos del flanger y del phaser. */
export function respuestaModula(a, fase, hz) {
  if (a.clase !== 'copia' && a.clase !== 'phaser') return 0
  // La copia gira la fase según su retraso; el phaser, con sus 6 pasa-todo.
  const giro = a.clase === 'copia' ? (-2 * Math.PI * hz * msEn(a, fase)) / 1000 : -2 * ETAPAS_PHASER * Math.atan(hz / hzEn(a, fase))
  const c = Math.cos(giro)
  const s = Math.sin(giro)
  // En el phaser, lo que regresa llega una muestra tarde (así lo hace el procesador): en los agudos ya se nota.
  const vuelta = giro - (a.clase === 'phaser' ? (2 * Math.PI * hz) / 44100 : 0)
  // seco + mojado · e^(j·giro) / (1 − feedback · e^(j·vuelta))
  const re = 1 - a.feedback * Math.cos(vuelta)
  const im = -a.feedback * Math.sin(vuelta)
  const q = re * re + im * im
  const R = a.seco + (a.mojado * (c * re + s * im)) / q
  const I = (a.mojado * (s * re - c * im)) / q
  return 10 * Math.log10((R * R + I * I) * a.salida * a.salida + 1e-5)
}

// ---------------------------------------------------------------------------
// Los loops (un compás a 120 BPM; el acorde sostenido es el PAD: quieto, para que solo se mueva el efecto)
// ---------------------------------------------------------------------------

const g = (nota, inicio, velocity) => ({ nota, inicio, velocity })
const PAD = [
  { nota: ['A2', 'A3', 'C4', 'E4', 'G4'], inicio: 0, duracion: 16.6, velocity: 0.9, inst: 'pad' },
  { nota: ['F2', 'A3', 'C4', 'E4', 'F4'], inicio: 16, duracion: 16.6, velocity: 0.9, inst: 'pad' },
]
const TIC = Array.from({ length: 8 }, (_, i) => g('hat', i * 4, i % 4 ? 0.2 : 0.32))
const bajo = (nota, inicio, duracion) => ({ nota, inicio, duracion, velocity: 0.7, inst: '808', saturado: true })

export const FUENTES_MODULA = {
  /** Dos acordes largos con el pulso bajito. */
  pad: { groove: [...PAD, ...TIC], tiempos: 8 },
  /** Un 808 largo debajo de una batería. */
  bajo: {
    groove: [g('kick', 0, 0.6), g('clap', 4, 0.4), g('kick', 8, 0.6), g('clap', 12, 0.4), ...[2, 6, 10, 14].map((p) => g('hat', p, 0.3)), bajo('A1', 0, 7.5), bajo('C2', 8, 7.5)],
    tiempos: 4,
  },
}

/** Un loop como sonido de la app: `efecto` va en su canal (los acordes o el 808). */
export function loopModula(fuente = 'pad', { efecto, vueltas = fuente === 'pad' ? 1 : 2, ...resto } = {}) {
  const canal = fuente === 'pad' ? 'acordes' : '808'
  return { ...FUENTES_MODULA[fuente], porTiempo: 4, bpm: BPM_MODULA, metro: 4, compases: vueltas, ...(efecto ? { efectos: { [canal]: [efecto] } } : {}), ...resto }
}
