// LOS TOQUES (A3.5; propuesta aprobada: https://claude.ai/artifact/AGD36y5bVqwMuT3JH2PwFX): cuándo cae un acorde, con qué sonido y sobre qué batería.
// Los usan «La mano» (R18), «Otro acorde abajo» (R17), el rack que cambia de género (L11) y «Toque» en la barra de acordes del Círculo.
// Ningún género es una receta: estos tres toques y sus milisegundos son nuestros. Sin navegador.
import { retrasoSwing } from './rack.js'
import { SONIDO, ondaSinte } from './sinte.js'

export const BPM_TOQUE = 80
const voz = (id, cambios = {}) => ({ inst: 'onda', onda: { ...ondaSinte({ ...SONIDO[id], ...cambios }), canal: 'acordes' } })
const capa = (forma, octava, nivel, voces = 1, sep = 12) => ({ forma, octava, nivel, voces, sep, lado: 0, tabla: null, pos: 0, fm: null })
const filtro = (corte) => ({ tipo: 'bajos', corte, reso: 0, sigue: 0, pend: 12 })
/** Con qué suena la mano: tapado (lo-fi), piano eléctrico (neo-soul) y un pad (R&B). Sin `inst`, el piano de siempre. */
export const VOCES = {
  piano: {},
  tapado: voz('piano', { capas: [capa('triangulo', 0, 1, 2, 10), capa('sierra', 0, 0.25)], filtro: filtro(800), env: { a: 0.012, d: 1.6, s: 0.25, r: 0.25 } }),
  electrico: voz('piano'),
  pad: voz('pad', { env: { a: 0.09, d: 1, s: 0.85, r: 0.35 } }),
  bajo: voz('piano', { capas: [capa('triangulo', 0, 1), capa('seno', 0, 0.5)], filtro: filtro(700), env: { a: 0.006, d: 0.9, s: 0.6, r: 0.08 } }),
}
/** Lo fuerte que va cada voz para que las cuatro suenen parejas (medido: docs/pruebas/toques.mjs). */
const FUERZA = { piano: 0.42, tapado: 0.34, electrico: 0.36, pad: 0.2, bajo: 0.5 }

const CORCHEAS = [0, 2, 4, 6, 8, 10, 12, 14]
const TODAS = Array.from({ length: 16 }, (_, i) => i)
/**
 * Un toque, en semicorcheas: `caen` y `bajo` = [paso, cuánto dura]; `tarde` = cuánto tarda la primera nota y `abre` = cuánto hay de la primera a la última (ms);
 * `patron` = su batería (theory/rack.js) y `swing`, el de los hi-hats (0–1, como la perilla).
 */
export const TOQUES = {
  llano: { nombre: 'Sostenido', voz: 'piano', suBajo: 'piano', caen: [[0, 15]], bajo: [[0, 14]], tarde: 0, abre: 0, patron: { kick: [0, 8], hat: [4, 12] }, swing: 0 },
  lofi: {
    nombre: 'Lo-fi', voz: 'tapado', suBajo: 'bajo', caen: [[0, 9], [10, 5]], bajo: [[0, 9], [10, 5]], tarde: 40, abre: 20, patron: { kick: [0, 10], snare: [4, 12], hat: TODAS }, swing: 0.6,
    huella: 'Un sonido **tapado**, hi-hats con swing y acordes que llegan un poco **tarde**. No pide atención.',
  },
  soul: {
    nombre: 'Neo-soul', voz: 'electrico', suBajo: 'bajo', caen: [[0, 5], [7, 2], [11, 4]], bajo: [[0, 5], [7, 2], [10, 5]], tarde: 40, abre: 80, patron: { kick: [0, 7, 10], snare: [4, 12], hat: CORCHEAS }, swing: 0,
    huella: 'Piano eléctrico, notas que caen **una por una** y golpes **fuera del tiempo**. Mueve la cabeza.',
  },
  rnb: {
    nombre: 'R&B', voz: 'pad', suBajo: 'bajo', caen: [[0, 15.5]], bajo: [[0, 6], [11, 4]], tarde: 0, abre: 0, patron: { kick: [0, 6, 11], clap: [4, 12], hat: [0, 2, 3, 4, 6, 8, 10, 11, 12, 14] }, swing: 0,
    huella: 'Acordes **largos** y a tiempo; lo que se mueve es la **batería**. Deja todo el lugar para cantar.',
  },
}
/** Los tres géneros, en su orden. */
export const GENEROS_TOQUE = ['lofi', 'soul', 'rnb']
const FUERTE = { kick: 0.55, snare: 0.4, clap: 0.4, hat: 0.25 }

export const conMano = (q, { tarde, abre }) => ({ ...q, tarde, abre })
/** Una nota de cada voz de un toque, lista para tocar: { inst?, onda?, velocity }. */
export const suVoz = (id) => ({ ...VOCES[id], velocity: FUERZA[id] })

/** Lo que toca la mano en un compás de 16 pasos: [{ nota, p, d (pasos), ms (cuánto tarda), velocity, inst?, onda? }]. `ac` = { notas, bajo }. */
export const acordesDe = (q, { notas, bajo }) => [
  ...q.caen.flatMap(([p, d]) => notas.map((nota, i) => ({ nota, p, d, ms: q.tarde + (q.abre * i) / Math.max(1, notas.length - 1), ...suVoz(q.voz) }))),
  ...q.bajo.map(([p, d]) => ({ nota: bajo, p, d, ms: 0, ...suVoz(q.suBajo) })),
]
/** Y su batería. */
export const bateriaDe = (q, bpm = BPM_TOQUE) =>
  Object.entries(q.patron).flatMap(([nota, l]) => l.map((p) => ({ nota, p, d: 1, ms: nota === 'hat' ? (retrasoSwing(p, q.swing) * 15000) / bpm : 0, velocity: nota === 'hat' && p % 4 ? FUERTE.hat * 0.65 : FUERTE[nota] })))
/** La melodía de un compás: una nota que lo sostiene completo. */
export const cantaDe = (nota) => ({ nota, p: 0, d: 14, ms: 0, velocity: 0.95, inst: 'melodia' })

const compas = ({ toque, acordes, mel, sin }, c, bpm) => [
  ...acordesDe(toque, acordes[c % acordes.length]),
  ...(sin ? [] : bateriaDe(toque, bpm)),
  ...(mel ? [cantaDe(mel[c % mel.length])] : []),
]
/** De pasos a tiempos, para un bucle que pregunta por tiempo: lo que empieza en el tiempo `k` del compás (0–3). */
export function enTiempo(eventos, k, bpm) {
  const paso = 15 / bpm
  return eventos.filter((z) => z.p >= 4 * k && z.p < 4 * k + 4).map(({ p, d, ms, ...z }) => ({ ...z, t: (p - 4 * k + ms / 1000 / paso) / 4, duracion: Math.max(0.06, d * paso * 0.95 - ms / 1000) }))
}
const eventos = (x, k) => enTiempo(compas(x, Math.floor(k / 4) % x.compases.length, x.bpm), k % 4, x.bpm)
/** Para `useMotivo`: { toque, acordes: [{ notas, bajo }], mel?: [nota] }; un compás por acorde. */
export const fraseToque = (x) => ({ bpm: BPM_TOQUE, ...x, compases: x.acordes.map((_, i) => i), eventos })
/** Lo mismo como un sonido (`groove`), para textos y preguntas. */
export function suenaToque({ etiqueta = 'Escuchar', bpm = BPM_TOQUE, ...x }) {
  const paso = 15000 / bpm
  return {
    etiqueta,
    bpm,
    compases: 1,
    tiempos: 4 * x.acordes.length,
    metro: 4,
    porTiempo: 4,
    groove: x.acordes.flatMap((_, c) => compas(x, c, bpm).map(({ p, d, ms, ...z }) => ({ ...z, inicio: 16 * c + p + ms / paso, duracion: Math.max(0.25, d - ms / paso) }))),
  }
}

/** Para el Channel rack (`capa`): a la batería de un género se le suma su mano. `n` = paso desde que empezó; `paso`, en segundos. */
export const capaToque = (q, acordes) => (golpes, n, paso) => {
  const p = n % 16
  const casilla = paso * 1000
  return [
    ...golpes.map((g) => ({ ...g, velocity: FUERTE[g.nota] * (g.nota === 'hat' && p % 4 ? 0.65 : 1), dentro: g.nota === 'hat' ? retrasoSwing(p, q.swing) : 0 })),
    ...acordesDe(q, acordes[Math.floor(n / 16) % acordes.length])
      .filter((z) => z.p === p)
      .map(({ p: _, d, ms, ...z }) => ({ ...z, dentro: ms / casilla, duracion: Math.max(0.06, d * paso * 0.95 - ms / 1000) })),
  ]
}

/** Un compás que espera (A3.3) llega a la mitad: lo que cruza el paso 8 se parte ahí y lo que caía justo antes, cae ahí. */
export const conLlegada = (caen) => caen.flatMap(([p, d]) => (p >= 8 || p + d <= 8 ? [[p, d]] : p >= 6 ? [[8, d]] : [[p, 8 - p], [8, p + d - 8]]))
/**
 * La barra de acordes del Círculo: lo que suena en el tiempo `k` de un compás con el toque `q`, a su tempo. `c` = { bajo, notas } o null (silencio: sigue la batería);
 * `antes` = el acorde con el que espera su primera mitad.
 */
export function toqueEnBarra(q, c, k, bpm, antes = null) {
  const suyos = !c ? [] : acordesDe(antes ? { ...q, caen: conLlegada(q.caen) } : q, c)
  const mano = antes ? [...acordesDe({ ...q, caen: conLlegada(q.caen) }, antes).filter((z) => z.p < 8), ...suyos.filter((z) => z.p >= 8)] : suyos
  return enTiempo([...mano, ...bateriaDe(q, bpm)], k, bpm)
}

// ——— La mano (R18) ———

export const MANO_MAX = 120
export const MANO_PASO = 20
/** El hi-hat que sigue al bombo, a 80 BPM: una semicorchea. */
export const SIGUIENTE = 15000 / BPM_TOQUE
/** Hasta dónde puede llegar la última nota sin chocar con él, y cuánto puede tardar la primera. Son reglas nuestras, para calificar. */
const TOPE = 160
const TARDE_TOPE = 80
/** Los dos acordes que giran debajo de la mano: [notas, bajo, cifrado]. */
export const VUELTA = [
  { cifrado: 'Fmaj9', notas: ['A3', 'C4', 'E4', 'G4'], bajo: 'F2' },
  { cifrado: 'Em7', notas: ['G3', 'B3', 'D4', 'E4'], bajo: 'E2' },
]
/** El piano eléctrico con el acorde en el 1 y en el 3, sobre hi-hats de semicorchea: así se oye cuánto tarda. */
export const TOQUE_MANO = { ...TOQUES.soul, caen: [[0, 7], [8, 7]], bajo: [[0, 7], [8, 7]], patron: { kick: [0, 8], snare: [4, 12], hat: TODAS }, swing: 0 }
/** Cuándo cae el hi-hat que sigue al primer bombo (ms), con su swing; null si no hay en la siguiente semicorchea. */
export const hatDespues = (q, bpm = BPM_TOQUE) => (q.patron.hat.includes(1) ? ((1 + retrasoSwing(1, q.swing)) * 15000) / bpm : null)
export const caeEn = ({ tarde, abre }, i, n = 4) => tarde + (abre * i) / (n - 1)
/** Qué falla: null, o { que, en: 'tarde' | 'abre' }. Con `es`, de oído (vale a un paso); si no, que llegue tarde sin sonar a error. */
export function fallaMano({ es }, { tarde, abre }) {
  if (es) {
    if (Math.abs(tarde - es.tarde) > MANO_PASO) return { que: tarde < es.tarde ? 'masTarde' : 'antes', en: 'tarde' }
    if (Math.abs(abre - es.abre) > MANO_PASO) return { que: abre < es.abre ? 'masSeparadas' : 'masJuntas', en: 'abre' }
    return null
  }
  if (tarde > TARDE_TOPE) return { que: 'error', en: 'tarde' }
  if (tarde + abre >= TOPE) return { que: 'choca', en: 'abre' }
  return tarde + abre < MANO_PASO ? { que: 'maquina', en: 'tarde' } : null
}
/** Lo guardado (localStorage) → { genero, tarde, abre }, o null si no sirve. */
export function limpiarToque(x) {
  const bien = (n) => Number.isInteger(n / MANO_PASO) && n >= 0 && n <= MANO_MAX
  return x && GENEROS_TOQUE.includes(x.genero) && bien(x.tarde) && bien(x.abre) ? { genero: x.genero, tarde: x.tarde, abre: x.abre } : null
}
