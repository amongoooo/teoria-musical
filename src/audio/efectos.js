// EFECTOS (Producción 2 «Efectos»; plan aprobado: https://claude.ai/artifact/QjZjc3snSWkmUaxRknYbgE).
// Una CADENA de efectos que se pone en la salida general de Tone.js: todo lo que suena (batería, 808, piano) pasa por
// ella mientras está puesta. Como solo suena una cosa a la vez (engine.js → `programar`), hay UNA cadena a la vez:
// poner otra quita la anterior. Desde la P2.3 también va en UN CANAL (audio/canales.js, como un insert del Mixer de FL):
// `ponerCadena(efectos, { canal: '808' })`; cada canal tiene la suya y la general sigue aparte. La usan el Panel de efecto (components/PanelEfecto.jsx, paso `efecto`) y los sonidos de
// las lecciones con `efectos` (audio/sonido.js → reproducir).
//
//   entrada ─┬─ seco ──────────────────────────┬─ suma ─┬─ techo (0 dBFS) ─ salida
//            └─ efecto 1 → … → efecto N ─ mojado ┘        └─ medidor de picos (antes del techo)
//
// «Con efecto» = mojado; «Sin efecto» = seco. `igualar` ajusta el mojado para que los dos suenen igual de fuerte (más
// fuerte siempre parece mejor: se compara al mismo volumen). El TECHO es el de un DAW: lo que pasa de 0 dB se recorta
// (clipping) y suena roto.
import * as Tone from 'tone'
import { copiaCanal, entradaDe, puntoCanal, salidaCanal } from './canales.js'
import { crearColor } from './color.js'
import { crearDinamicaFina } from './dinamicaFina.js'
import { crearEco } from './eco.js'
import { crearEspacio } from './espacio.js'
import { FIGURAS } from '../theory/ecos.js'
import { MS_MAX, MS_MIN, ajustesModula } from '../theory/modulacion.js'

/** dB ↔ ganancia. */
export const dbAGanancia = (db) => Math.pow(10, db / 20)
export const gananciaADb = (g) => (g > 0 ? 20 * Math.log10(g) : -Infinity)

/** Cómo se muestra una frecuencia: 250 Hz, 1.2 kHz, 12 kHz. */
export function textoHz(hz) {
  if (hz >= 10000) return `${Math.round(hz / 1000)} kHz`
  if (hz >= 1000) return `${(hz / 1000).toFixed(1).replace('.0', '')} kHz`
  return `${Math.round(hz)} Hz`
}
const textoDb = (db) => `${db > 0 ? '+' : db < 0 ? '−' : ''}${Math.abs(Math.round(db))} dB`
/** Un tiempo en milisegundos: «0,5 ms», «3,2 ms», «40 ms», «1000 ms». */
export function textoMs(s) {
  const ms = s * 1000
  return `${ms < 10 ? ms.toFixed(1).replace('.0', '').replace('.', ',') : Math.round(ms)} ms`
}
/** Un porcentaje con signo: «+60 %», «−40 %», «0 %». */
const textoPorciento = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v))} %`
/** Un ratio: «1:1», «2,5:1», «20:1». */
export const textoRatio = (r) => `${r < 9.95 ? r.toFixed(1).replace('.0', '').replace('.', ',') : Math.round(r)}:1`

/**
 * Las PERILLAS: su nombre (el de casi todos los plugins), su recorrido y cómo se escribe su valor. La perilla siempre va
 * de 0 a 1 (components/Perilla.jsx); `aValor` / `aPerilla` la pasan a Hz, dB, segundos… (`escala: 'log'` para Hz y tiempos).
 */
export const PERILLAS = {
  frecuencia: { nombre: 'Frecuencia', min: 80, max: 18000, escala: 'log', texto: textoHz },
  fader: { nombre: 'Volumen', min: -24, max: 12, paso: 1, texto: textoDb },
  ganancia: { nombre: 'Ganancia', min: -24, max: 12, paso: 1, texto: textoDb },
  mezcla: { nombre: 'Mix', min: 0, max: 1, texto: (v) => `${Math.round(v * 100)} %` },
  decay: { nombre: 'Decay', min: 0.3, max: 8, escala: 'log', texto: (s) => `${s.toFixed(1)} s` },
  cantidad: { nombre: 'Drive', min: 0, max: 1, texto: (v) => `${Math.round(v * 100)} %` },
  // EQ (P2.2): la ganancia de una campana o una estantería y su Q (ancho: baja = ancha, alta = angosta).
  realce: { nombre: 'Ganancia', min: -15, max: 15, paso: 1, texto: textoDb },
  q: { nombre: 'Q', min: 0.3, max: 12, escala: 'log', texto: (v) => v.toFixed(1).replace('.', ',') },
  // Compresor (P2.4): los cuatro controles, la rodilla y la ganancia de salida.
  umbral: { nombre: 'Umbral', min: -40, max: 0, paso: 1, texto: textoDb },
  ratio: { nombre: 'Ratio', min: 1, max: 20, escala: 'log', texto: textoRatio },
  ataque: { nombre: 'Ataque', min: 0.0005, max: 0.2, escala: 'log', texto: textoMs },
  release: { nombre: 'Release', min: 0.02, max: 1, escala: 'log', texto: textoMs },
  rodilla: { nombre: 'Rodilla', min: 0, max: 24, paso: 1, texto: (v) => `${Math.round(v)} dB` },
  salida: { nombre: 'Salida', min: 0, max: 24, paso: 0.5, texto: (v) => `+${v.toFixed(1).replace('.0', '').replace('.', ',')} dB` },
  // DINÁMICA FINA (P2.6): perillas con el mismo nombre que otras pero otro recorrido van como «efecto.clave»
  // (`idPerilla`): el Ataque del transient shaper es un %, no un tiempo; el umbral de la puerta baja hasta −70 dB.
  'transitorio.ataque': { nombre: 'Ataque', min: -100, max: 100, paso: 5, texto: textoPorciento },
  'transitorio.sustain': { nombre: 'Sustain', min: -100, max: 100, paso: 5, texto: textoPorciento },
  'puerta.umbral': { nombre: 'Umbral', min: -70, max: 0, paso: 1, texto: textoDb },
  'puerta.release': { nombre: 'Release', min: 0.005, max: 1, escala: 'log', texto: textoMs },
  'puerta.rango': { nombre: 'Rango', min: -80, max: 0, paso: 1, texto: (v) => (v <= -79.5 ? '−∞' : textoDb(v)) },
  'deesser.frecuencia': { nombre: 'Frecuencia', min: 2000, max: 12000, escala: 'log', texto: textoHz },
  'deesser.umbral': { nombre: 'Umbral', min: -60, max: 0, paso: 1, texto: textoDb },
  // La reverb con espacios (P2.7).
  'espacio.decay': { nombre: 'Decay', min: 0.2, max: 6, escala: 'log', texto: (s) => `${s.toFixed(1).replace('.', ',')} s` },
  'espacio.preDelay': { nombre: 'Pre-delay', min: 0, max: 0.2, paso: 0.005, texto: (s) => `${Math.round(s * 1000)} ms` },
  'espacio.corteGraves': { nombre: 'Corte graves', min: 20, max: 2000, escala: 'log', texto: textoHz },
  'espacio.corteAgudos': { nombre: 'Corte agudos', min: 1000, max: 18000, escala: 'log', texto: textoHz },
  // El delay (P2.8): el Tiempo libre en ms (`tiempo`) o brincando de figura en figura (`figura`).
  'delay.tiempo': { nombre: 'Tiempo', min: 0.01, max: 0.7, escala: 'log', texto: (s) => `${Math.round(s * 1000)} ms` },
  'delay.figura': { nombre: 'Tiempo', min: 0, max: FIGURAS.length - 1, paso: 1, texto: (i) => FIGURAS[Math.round(i)].nombre },
  'delay.feedback': { nombre: 'Feedback', min: 0, max: 0.95, paso: 0.05, texto: (v) => `${Math.round(v * 100)} %` },
  // El sidechain (P2.10): el Ataque es el general.
  'sidechain.umbral': { nombre: 'Umbral', min: -40, max: 0, paso: 1, texto: textoDb },
  'sidechain.baja': { nombre: 'Baja', min: 0, max: 24, paso: 1, texto: (v) => (v ? `−${Math.round(v)} dB` : '0 dB') },
  'sidechain.release': { nombre: 'Release', min: 0.03, max: 1.2, escala: 'log', texto: (s) => `${Math.round(s * 1000)} ms` },
  // La saturación (P2.9). Sus otras dos perillas, Drive (`cantidad`) y Mix (`mezcla`), son las generales.
  'color.umbral': { nombre: 'Umbral', min: -24, max: 0, paso: 1, texto: textoDb },
  'color.bits': { nombre: 'Bits', min: 2, max: 16, paso: 1, texto: (v) => `${Math.round(v)}` },
  'color.muestreo': { nombre: 'Muestreo', min: 1500, max: 48000, escala: 'log', texto: textoHz },
  // La modulación (P2.11).
  'modula.velocidad': { nombre: 'Velocidad', min: 0.1, max: 10, escala: 'log', texto: (hz) => `${(hz < 9.95 ? hz.toFixed(1) : Math.round(hz)).toString().replace('.', ',')} Hz` },
  'modula.profundidad': { nombre: 'Profundidad', min: 0, max: 1, texto: (v) => `${Math.round(v * 100)} %` },
  'modula.ms': { nombre: 'Distancia', min: MS_MIN, max: MS_MAX, escala: 'log', texto: (ms) => textoMs(ms / 1000) },
  'delay.corteAgudos': { nombre: 'Corte agudos', min: 400, max: 18000, escala: 'log', texto: textoHz },
}

/** El id de la perilla `clave` de un efecto: la propia del efecto si la tiene ('puerta.umbral'), o la general. */
export const idPerilla = (tipo, clave) => (PERILLAS[`${tipo}.${clave}`] ? `${tipo}.${clave}` : clave)

/** Perilla (0–1) → valor real. */
export function aValor(id, x) {
  const p = PERILLAS[id]
  const v = Math.max(0, Math.min(1, x))
  const r = p.escala === 'log' ? p.min * Math.pow(p.max / p.min, v) : p.min + (p.max - p.min) * v
  return p.paso ? Math.round(r / p.paso) * p.paso : r
}

/** Valor real → perilla (0–1). */
export function aPerilla(id, valor) {
  const p = PERILLAS[id]
  const v = Math.max(p.min, Math.min(p.max, valor))
  return p.escala === 'log' ? Math.log(v / p.min) / Math.log(p.max / p.min) : (v - p.min) / (p.max - p.min)
}

/**
 * Los EFECTOS que sabe hacer la app. Cada uno: { tipo, …sus valores } → nodo de Tone.js; `perillas` = los valores que
 * se pueden girar (ids de PERILLAS) y `poner(nodo, valores)` los aplica en vivo.
 *  - filtro      { modo, frecuencia, q, realce }: modo 'lowpass' | 'highpass' (24 dB/oct), 'peaking' (campana),
 *                'lowshelf' | 'highshelf' (estanterías) o 'bandpass' (una banda sola); `realce` = la ganancia en dB de
 *                la campana o la estantería (P2.2)
 *  - eq          { graves, medios, agudos } en dB (EQ de 3 bandas)
 *  - compresor   { umbral, ratio, ataque, release, rodilla, salida, mezcla, caracter } (dB, x:1, segundos, dB, dB,
 *                0–1, 'fet'). El compresor del navegador SUBE EL VOLUMEN SOLO (makeup automático): con `salida` (P2.4) se
 *                quita y la ganancia de salida es la que dice la perilla; sin `salida`, se deja (así sonaban la P2.1–P2.3:
 *                como un «auto gain»). `mezcla` (P2.5) = el Mix: 1 = solo comprimido, 0,4 = paralelo (seco + comprimido)
 *  - saturacion  { cantidad } (0–1)
 *  - reverb      { mezcla, decay }
 *  - delay       { tiempo | figura, feedback, corteGraves, corteAgudos, pingpong, mezcla } (P2.8, audio/eco.js: s o posición
 *                en FIGURAS de theory/ecos.js, 0–0,95, Hz, Hz, sí/no, 0–1): los filtros van dentro del feedback
 *  - ganancia    { ganancia } en dB · fader { fader } en dB (el volumen del canal: lo que pasa de 0 dB, al techo)
 *  - DINÁMICA FINA (P2.6, audio/dinamicaFina.js, en un AudioWorklet):
 *    transitorio { ataque, sustain } (−100…100 %; `profundidad` = dB al 100 %, 15; `salida` en dB)
 *    puerta      { umbral, rango, release, hold, ataque } (dB, dB: −80 = gate, −10 = expansor, segundos)
 *    deesser     { frecuencia, umbral, ratio, maximo } (Hz desde donde escucha, dB, x:1, dB que baja como mucho)
 *  - espacio     { lugar, decay, preDelay, corteGraves, corteAgudos, mezcla } (P2.7, audio/espacio.js: 'sala' | 'hall' |
 *                'plate' | 'spring', s, s, Hz, Hz, 0–1): la reverb con cuatro lugares calculados
 *  - color       { forma, cantidad | umbral | bits y muestreo, mezcla, perfil } (P2.9, audio/color.js: 'cinta' | 'tubo' |
 *                'clipper' | 'bits', 0–1, dB, bits, Hz, 0–1): saturar y romper; con `perfil` (la fuente que entra, de
 *                theory/colorCalibrado.js) sale siempre igual de fuerte que lo seco
 *  - sidechain   { canal, umbral y ratio | baja, ataque, release, sigue, salida } (P2.10, audio/dinamicaFina.js: el canal al
 *                que escucha, dB, x:1, dB, s, s, sí/no, dB): un compresor con llave
 *  - modula      { forma, velocidad, profundidad, ms, mezcla, feedback, graves } (P2.11, theory/modulacion.js: 'tremolo' |
 *                'vibrato' | 'filtro' | 'lado' | 'flanger' | 'chorus' | 'eco' | 'phaser' | 'copia' = lo que toque según sus
 *                ms; Hz, 0–1, ms, 0–1, 0–1, Hz de los que no toca hacia abajo): un LFO que mueve algo
 */
/** Lo que el compresor del navegador mira adelante (s): lo seco del Mix va así de retrasado (medido: 6 ms). */
export const RETRASO_COMPRESOR = 0.006
/** Cuánto empuja la saturación del carácter FET: tanh(k·x)/k (lo bajito pasa igual; los picos se redondean). */
const FET = 1.4

const qInicial = (modo) => (modo === 'peaking' ? 1 : modo === 'bandpass' ? 1.4 : 0.8)

const EFECTOS = {
  filtro: {
    crear: (v) => {
      const modo = v.modo ?? 'lowpass'
      // Los pasa-bajos y pasa-altos, de 24 dB/oct (dos biquads); los demás, de uno (si no, la campana subiría el doble).
      const corte = modo === 'lowpass' || modo === 'highpass'
      return new Tone.Filter({ type: modo, frequency: v.frecuencia ?? 18000, Q: v.q ?? qInicial(modo), gain: v.realce ?? 0, rolloff: corte ? -24 : -12 })
    },
    poner: (n, v) => {
      if (v.frecuencia !== undefined) n.frequency.rampTo(v.frecuencia, 0.05)
      if (v.q !== undefined) n.Q.rampTo(v.q, 0.05)
      // Lineal: la rampa en dB de Tone (exponencial) da NaN al cruzar 0 dB mientras se arrastra.
      if (v.realce !== undefined) n.gain.linearRampTo(v.realce, 0.05)
    },
  },
  eq: {
    crear: (v) => new Tone.EQ3({ low: v.graves ?? 0, mid: v.medios ?? 0, high: v.agudos ?? 0, lowFrequency: 250, highFrequency: 3500 }),
    poner: (n, v) => {
      if (v.graves !== undefined) n.low.rampTo(v.graves, 0.05)
      if (v.medios !== undefined) n.mid.rampTo(v.medios, 0.05)
      if (v.agudos !== undefined) n.high.rampTo(v.agudos, 0.05)
    },
  },
  compresor: {
    // Un compresor + la ganancia de salida: { entrada, salida } (ponerCadena los encadena así). Desde la P2.5, con
    // `mezcla` (el Mix, 0–1) junta lo seco y lo comprimido = COMPRESIÓN EN PARALELO; lo seco va retrasado lo mismo que
    // el compresor del navegador (mira 6 ms adelante), para que no se cancelen. Con `caracter: 'fet'`, un poco de
    // saturación después del compresor (el color de un FET, como el 1176; aproximado).
    crear: (v) => {
      const comp = new Tone.Compressor({ threshold: v.umbral ?? -24, ratio: v.ratio ?? 4, attack: v.ataque ?? 0.01, release: v.release ?? 0.2, knee: v.rodilla ?? 6 })
      const gan = new Tone.Gain(gananciaSalida(v))
      const entrada = new Tone.Gain()
      const salida = new Tone.Gain()
      const retraso = new Tone.Delay(RETRASO_COMPRESOR, 0.05)
      const seco = new Tone.Gain(1 - (v.mezcla ?? 1))
      const mojado = new Tone.Gain(v.mezcla ?? 1)
      const color = v.caracter === 'fet' ? new Tone.WaveShaper((x) => Math.tanh(FET * x) / FET, 2048) : null
      entrada.connect(comp)
      if (color) comp.chain(color, gan)
      else comp.connect(gan)
      gan.connect(mojado)
      mojado.connect(salida)
      entrada.connect(retraso)
      retraso.connect(seco)
      seco.connect(salida)
      const todos = [comp, gan, entrada, salida, retraso, seco, mojado, color]
      return { entrada, salida, comp, gan, seco, mojado, valores: { ...v }, dispose: () => todos.forEach((n) => n?.dispose()) }
    },
    poner: (n, v) => {
      const c = n.comp
      // setValueAtTime y no una rampa: la perilla se arrastra y cada valor nuevo pisa al anterior.
      const ahora = Tone.now()
      if (v.umbral !== undefined) c.threshold.setTargetAtTime(v.umbral, ahora, 0.02)
      if (v.ratio !== undefined) c.ratio.setTargetAtTime(v.ratio, ahora, 0.02)
      if (v.ataque !== undefined) c.attack.setTargetAtTime(v.ataque, ahora, 0.01)
      if (v.release !== undefined) c.release.setTargetAtTime(v.release, ahora, 0.01)
      if (v.rodilla !== undefined) c.knee.setTargetAtTime(v.rodilla, ahora, 0.02)
      if (v.mezcla !== undefined) {
        n.mojado.gain.setTargetAtTime(v.mezcla, ahora, 0.02)
        n.seco.gain.setTargetAtTime(1 - v.mezcla, ahora, 0.02)
      }
      n.valores = { ...n.valores, ...v }
      n.gan.gain.setTargetAtTime(gananciaSalida(n.valores), ahora, 0.02)
    },
  },
  saturacion: {
    crear: (v) => new Tone.Distortion({ distortion: v.cantidad ?? 0.4, oversample: '2x' }),
    poner: (n, v) => {
      if (v.cantidad !== undefined) n.distortion = v.cantidad
    },
  },
  reverb: {
    crear: (v) => new Tone.Reverb({ decay: v.decay ?? 2.5, preDelay: 0.02, wet: v.mezcla ?? 0.3 }),
    poner: (n, v) => {
      if (v.mezcla !== undefined) n.wet.rampTo(v.mezcla, 0.05)
      if (v.decay !== undefined && Math.abs(n.decay - v.decay) > 0.05) n.decay = v.decay
    },
  },
  delay: { crear: crearEco, poner: (n, v) => n.poner(v) },
  transitorio: { crear: (v) => crearDinamicaFina('transitorio', v), poner: (n, v) => n.poner(v) },
  puerta: { crear: (v) => crearDinamicaFina('puerta', v), poner: (n, v) => n.poner(v) },
  deesser: { crear: (v) => crearDinamicaFina('deesser', v), poner: (n, v) => n.poner(v) },
  color: { crear: crearColor, poner: (n, v) => n.poner(v) },
  // Escucha lo que SUENA en el canal llave antes de su fader: con el bombo en silencio (`soloCanales`), la llave sigue.
  sidechain: { crear: (v) => crearDinamicaFina('llave', v, salidaCanal(v.canal ?? 'bombo')), poner: (n, v) => n.poner(v) },
  modula: {
    crear: (v) => {
      const n = crearDinamicaFina('modula', ajustesModula(v))
      let actuales = { ...v }
      return {
        ...n,
        poner(x) {
          actuales = { ...actuales, ...x }
          n.poner(ajustesModula(actuales))
        },
      }
    },
    poner: (n, v) => n.poner(v),
  },
  espacio: { crear: crearEspacio, poner: (n, v) => n.poner(v) },
  ganancia: {
    crear: (v) => new Tone.Gain(dbAGanancia(v.ganancia ?? 0)),
    poner: (n, v) => v.ganancia !== undefined && n.gain.rampTo(dbAGanancia(v.ganancia), 0.05),
  },
  fader: {
    crear: (v) => new Tone.Gain(dbAGanancia(v.fader ?? 0)),
    poner: (n, v) => v.fader !== undefined && n.gain.rampTo(dbAGanancia(v.fader), 0.05),
  },
}

export const TIPOS_EFECTO = Object.keys(EFECTOS)

// ---------------------------------------------------------------------------
// COMPRESOR (P2.4): la curva del compresor del navegador (DynamicsCompressorNode, la misma cuenta que Chrome, Firefox y
// Safari) para DIBUJARLA tal como suena, y su makeup automático para QUITARLO. Medido con OfflineAudioContext: coincide
// al centésimo de dB (docs/pruebas/compresion.mjs).
// ---------------------------------------------------------------------------

const aLineal = (db) => Math.pow(10, db / 20)

/** Lo que hace el compresor con un nivel que entra (dB) → lo que sale (dB), sin la ganancia de salida. */
export function curvaCompresor(entradaDb, { umbral = -24, ratio = 4, rodilla = 6 } = {}) {
  const m = modelo(umbral, ratio, rodilla)
  return m.salida(entradaDb)
}

/** El makeup automático del navegador (dB) para esos ajustes: 0,6 × lo que baja un sonido a 0 dBFS. */
export function makeupNavegador({ umbral = -24, ratio = 4, rodilla = 6 } = {}) {
  return -0.6 * modelo(umbral, ratio, rodilla).salida(0)
}

/** La ganancia (lineal) a la salida del compresor: con `salida`, la de la perilla sin el makeup del navegador. */
function gananciaSalida(v) {
  if (v.salida === undefined) return 1
  return dbAGanancia(v.salida - makeupNavegador(v))
}

const modelos = new Map()
/** La curva estática del compresor del navegador: rodilla exponencial entre el umbral y umbral + rodilla. */
function modelo(umbral, ratio, rodilla) {
  const clave = `${umbral}|${ratio}|${rodilla}`
  if (modelos.has(clave)) return modelos.get(clave)
  const pendiente = 1 / Math.max(1, ratio)
  let salida
  if (rodilla <= 0) salida = (x) => (x <= umbral ? x : umbral + (x - umbral) * pendiente)
  else {
    const lt = aLineal(umbral)
    const kneeDb = umbral + rodilla
    const xk = aLineal(kneeDb)
    const curva = (x, k) => (x < lt ? x : lt + (1 - Math.exp(-k * (x - lt))) / k)
    const pend = (x, k) => {
      const x1 = x * 1.001
      return (gananciaADb(curva(x1, k)) - gananciaADb(curva(x, k))) / (gananciaADb(x1) - gananciaADb(x))
    }
    // El mismo k que busca el navegador: la pendiente al final de la rodilla = 1 / ratio.
    let lo = 0.1
    let hi = 10000
    let k = 5
    for (let i = 0; i < 15; i++) {
      if (pend(xk, k) < pendiente) hi = k
      else lo = k
      k = Math.sqrt(lo * hi)
    }
    const yk = gananciaADb(curva(xk, k))
    salida = (x) => (x <= kneeDb ? gananciaADb(curva(aLineal(x), k)) : yk + (x - kneeDb) * pendiente)
  }
  const m = { salida }
  if (modelos.size > 200) modelos.clear()
  modelos.set(clave, m)
  return m
}

/**
 * EQ DINÁMICO (P2.3): un filtro con `dinamico: { canal: 'bombo', rango: -8 }` escucha ese canal y baja su ganancia
 * (hasta `rango` dB) mientras suena: la campana del 808 se hunde en cada golpe del bombo y vuelve. Es el sidechain de la
 * P2.10 hecho con un EQ. Su `realce` fijo no cuenta: la ganancia la manda el canal que escucha.
 */
function hacerDinamico(nodo, { canal, rango = -8 }) {
  const seguidor = new Tone.Follower(0.04)
  // El bombo pega con amplitud ~0,6: así, en el golpe, la campana llega más o menos a `rango`.
  const escala = new Tone.Multiply(rango * 1.6)
  salidaCanal(canal).connect(seguidor)
  seguidor.connect(escala)
  escala.connect(nodo.gain)
  return [seguidor, escala]
}

/** Las cadenas puestas: '' = la de la salida general; si no, la del canal con ese id (audio/canales.js). */
const cadenas = new Map()

/** La cadena que está puesta ahora en la salida general (o en `canal`), o null. */
export const cadenaActual = (canal = '') => cadenas.get(canal) ?? null

/**
 * Pone una cadena de efectos en la salida general (y quita la que hubiera ahí). Con `{ canal: '808' }`, la pone solo en
 * ese canal (audio/canales.js), entre lo que entra al canal y su salida: puede haber varios canales con efectos a la
 * vez, y la de la salida general sigue aparte (solo ella tiene el TECHO de 0 dB, como el máster de un DAW).
 * `efectos`: [{ tipo, …valores }]. Con `efectos` vacío o null, solo quita la que hubiera. Devuelve la cadena:
 * { poner(i, valores), conEfecto(sí), pico(), igualar(), quitar() }.
 */
export function ponerCadena(efectos, { canal } = {}) {
  const clave = canal ?? ''
  cadenas.get(clave)?.quitar()
  if (!efectos?.length) return null
  const destino = Tone.getDestination()
  const punto = canal ? puntoCanal(canal) : { desde: destino.input, hacia: destino.output, restaurar: () => destino.chain() }
  const entrada = new Tone.Gain()
  const seco = new Tone.Gain(0)
  const mojado = new Tone.Gain(1)
  const suma = new Tone.Gain()
  // El techo digital: lo que pasa de ±1 (0 dBFS) se recorta, como en un DAW (solo en la salida general).
  const techo = canal ? null : new Tone.WaveShaper((x) => Math.max(-1, Math.min(1, x)), 4096)
  const analizador = new Tone.Analyser('waveform', 1024)
  const medidorEntrada = new Tone.Meter({ smoothing: 0.92 })
  const medidorEfecto = new Tone.Meter({ smoothing: 0.92 })
  const nodos = efectos.map((e) => EFECTOS[e.tipo].crear(e))
  const extras = efectos.flatMap((e, i) => (e.dinamico ? hacerDinamico(nodos[i], e.dinamico) : []))
  // Con un compresor, el pico de lo que ENTRA cada cuadro (para la bolita de su curva y la vista Tiempo).
  const compresor = nodos.find((n) => n.comp) ?? null
  // Un efecto de dinámica fina (P2.6): informa de lo que hace (estadoDinamica) y puede sonar «Lo que quita».
  const fina = nodos.find((n) => n.dinamica) ?? null
  // El que sabe sonar solo: «Lo que quita» (dinámica fina) o «Solo la cola» (la reverb, P2.7).
  const aparte = nodos.find((n) => n.soloQuita) ?? null
  const analizadorEntrada = compresor ? new Tone.Analyser('waveform', 1024) : null

  entrada.connect(seco)
  entrada.connect(medidorEntrada)
  if (analizadorEntrada) entrada.connect(analizadorEntrada)
  seco.connect(suma)
  let previo = entrada
  for (const n of nodos) {
    // Un efecto puede ser un nodo o un par { entrada, salida } (el compresor con su ganancia de salida).
    previo.connect(n.entrada ?? n)
    previo = n.salida ?? n
  }
  previo.connect(mojado)
  previo.connect(medidorEfecto)
  mojado.connect(suma)
  suma.connect(analizador)
  // Lo que entraba directo (al altavoz, o a la salida del canal) ahora pasa por la cadena.
  punto.desde.disconnect()
  punto.desde.connect(entrada)
  if (techo) {
    suma.connect(techo)
    techo.connect(punto.hacia)
  } else suma.connect(punto.hacia)

  let quitada = false
  const cadena = {
    efectos,
    canal: canal ?? null,
    /** Cambia los valores del efecto i (en vivo). */
    poner(i, valores) {
      if (quitada) return
      efectos[i] = { ...efectos[i], ...valores }
      EFECTOS[efectos[i].tipo].poner(nodos[i], valores)
    },
    /** Con o sin efecto (A/B). `en`: dentro de cuántos segundos (para «normal → cambiado» en un mismo sonido). */
    conEfecto(si, en = 0) {
      if (quitada) return
      const cuando = Tone.now() + en
      seco.gain.rampTo(si ? 0 : 1, en ? 0.015 : 0.03, cuando)
      mojado.gain.rampTo(si ? cadena.compensa : 0, en ? 0.015 : 0.03, cuando)
      cadena.activo = si
    },
    activo: true,
    compensa: 1,
    /** El pico de lo que sale ahora (antes del techo), en dB: 0 = el techo. */
    pico() {
      if (quitada) return -Infinity
      let m = 0
      for (const x of analizador.getValue()) m = Math.max(m, Math.abs(x))
      return gananciaADb(m)
    },
    /** Cuánto está bajando el compresor de la cadena AHORA (dB, positivo; 0 sin compresor o con «Sin efecto»). */
    reduccion() {
      if (quitada || !compresor) return 0
      return Math.max(0, -(compresor.comp.reduction ?? 0))
    },
    /** Lo que hace el efecto de dinámica fina ahora ({ entra, sale, ganancia, abierta, reduccion }) o null. */
    estadoDinamica() {
      if (quitada || !fina) return null
      return fina.estado()
    },
    /** Que suene solo lo que quita el efecto (dinámica fina) o solo la cola (reverb), o todo otra vez. */
    soloQuita(si) {
      if (!quitada) aparte?.soloQuita(si)
    },
    /** El pico de lo que entra a la cadena ahora (dB; solo con compresor). */
    picoEntrada() {
      if (quitada || !analizadorEntrada) return -Infinity
      let m = 0
      for (const x of analizadorEntrada.getValue()) m = Math.max(m, Math.abs(x))
      return gananciaADb(m)
    },
    /** El volumen (promedio, dB) de lo que entra y de lo que sale del efecto: para igualarlos a mano. */
    niveles() {
      if (quitada) return { entrada: -Infinity, efecto: -Infinity }
      const a = medidorEntrada.getValue()
      const b = medidorEfecto.getValue()
      return { entrada: typeof a === 'number' ? a : -Infinity, efecto: typeof b === 'number' ? b : -Infinity }
    },
    /** Iguala el volumen del efecto con el de la entrada (llamar seguido mientras suena). */
    igualar() {
      if (quitada || !cadena.activo) return
      const a = medidorEntrada.getValue()
      const b = medidorEfecto.getValue()
      if (typeof a !== 'number' || typeof b !== 'number' || a < -50 || b < -70) return
      const objetivo = dbAGanancia(Math.max(-12, Math.min(12, a - b)))
      cadena.compensa = cadena.compensa + (objetivo - cadena.compensa) * 0.08
      mojado.gain.rampTo(cadena.compensa, 0.05)
    },
    quitar() {
      if (quitada) return
      quitada = true
      if (cadenas.get(clave) === cadena) cadenas.delete(clave)
      // Vuelve a ir directo (al altavoz, o a la salida del canal).
      punto.restaurar()
      for (const n of [entrada, seco, mojado, suma, techo, analizador, analizadorEntrada, medidorEntrada, medidorEfecto, ...extras, ...nodos]) n?.dispose()
    },
  }
  cadenas.set(clave, cadena)
  return cadena
}

/** Quita la cadena de la salida general (la salida vuelve a ir directo). */
export function quitarCadena() {
  cadenas.get('')?.quitar()
}

/** El BUS DE ENVÍO puesto (P2.7): una sola reverb a la que cada canal manda su parte, o null. */
let bus = null

/**
 * Pone un BUS DE ENVÍO (como un canal del Mixer de FL con la reverb): `efecto` (p. ej. `espacio('sala')`) al 100 % mojado y
 * `envios` = cuánto le manda cada canal { caja: 0.5, melodia: 0.4 } (0–1; los que no están, 0). Lo seco sigue saliendo de
 * cada canal. `despues` (P2.10) = más efectos detrás, en el mismo bus: [sidechain({ canal: 'voz', … })] = la reverb que se
 * aparta mientras alguien canta. La copia sale DESPUÉS del fader de cada canal, como en FL (P4.2: solo se nota con una mezcla
 * puesta). Devuelve { enviar(canal, nivel), enviarEn(canal, nivel, t), poner(valores), conEfecto(sí), quitar() }.
 */
export function ponerBus(datos) {
  bus?.quitar()
  const yo = crearEnvio(datos, () => bus === yo && (bus = null))
  bus = yo
  return yo
}

/**
 * Un canal de envío suelto (lo usan `ponerBus` y el Mixer de audio/mixer.js). Además de lo de `ponerBus`: `antes` = la copia
 * sale antes del fader; `a` = a dónde regresa ('master', un bus o null = la salida de siempre), y da `mandarA(destinos, en)`
 * (nombres, o la `entrada` de otro envío) y `entrada`.
 */
export function crearEnvio({ efecto, envios = {}, despues = [], antes = false, a = null }, alQuitar) {
  const nodo = EFECTOS[efecto.tipo].crear({ ...efecto, mezcla: 1 })
  const regreso = new Tone.Gain(1)
  if (!a) regreso.toDestination()
  const caminos = new Map()
  const detras = despues.map((e) => EFECTOS[e.tipo].crear(e))
  let previo = nodo
  for (const n of detras) {
    ;(previo.salida ?? previo).connect(n.entrada ?? n)
    previo = n
  }
  ;(previo.salida ?? previo).connect(regreso)
  const tomas = new Map()
  let quitado = false
  const yo = {
    enviar(canal, nivel) {
      if (quitado) return
      const toma = tomas.get(canal)
      if (toma) toma.gain.rampTo(nivel, 0.04)
      else {
        const nueva = new Tone.Gain(nivel)
        copiaCanal(canal, antes).connect(nueva)
        nueva.connect(nodo.entrada ?? nodo)
        tomas.set(canal, nueva)
      }
    },
    /** Abre o cierra el envío de un canal en el instante `t` del reloj de audio (P2.8: el eco de una sola sílaba). */
    enviarEn(canal, nivel, t) {
      if (!quitado) tomas.get(canal)?.gain.setTargetAtTime(nivel, t, 0.006)
    },
    entrada: nodo.entrada ?? nodo,
    /** A dónde regresa: [destino, …] o [[destino, cuánto], …]; lo que ya no está se cierra. */
    mandarA(destinos, en = 0) {
      if (quitado) return
      const nuevos = new Map(destinos.map((d) => (Array.isArray(d) ? d : [d, 1])))
      const t = Tone.immediate() + en
      for (const d of new Set([...nuevos.keys(), ...caminos.keys()])) {
        if (!caminos.has(d)) {
          const g = new Tone.Gain(0)
          regreso.connect(g)
          Tone.connect(g, typeof d === 'string' ? entradaDe(d) : d)
          caminos.set(d, g)
        }
        caminos.get(d).gain.setTargetAtTime(nuevos.get(d) ?? 0, t, 0.015)
      }
    },
    poner: (valores) => !quitado && EFECTOS[efecto.tipo].poner(nodo, valores),
    conEfecto: (si) => !quitado && regreso.gain.rampTo(si ? 1 : 0, 0.04),
    quitar() {
      if (quitado) return
      quitado = true
      alQuitar?.()
      for (const [canal, toma] of tomas) {
        copiaCanal(canal, antes).disconnect(toma)
        toma.dispose()
      }
      nodo.dispose()
      detras.forEach((n) => n.dispose())
      regreso.dispose()
      caminos.forEach((g) => g.dispose())
    },
  }
  if (a) yo.mandarA([a])
  for (const [canal, nivel] of Object.entries(envios)) yo.enviar(canal, nivel)
  return yo
}

/** Quita TODAS las cadenas: la de la salida general, las de los canales y el bus de envío. */
export function quitarCadenas() {
  bus?.quitar()
  for (const c of [...cadenas.values()]) c.quitar()
}

/**
 * Los `efectos` de un sonido, de una vez (quita los que hubiera antes):
 *  - una lista [{ tipo, … }] = una cadena en la salida general (toda la mezcla), como en la P2.1 y la P2.2;
 *  - un objeto por canal { '808': [campana(100, −5)], acordes: [pasaAltos(150)] } = una cadena en cada canal (P2.3).
 * `envio` = { efecto, envios }: además, un bus de envío (P2.7, `ponerBus`).
 * Devuelve un grupo { cadenas, conEfecto(sí, en), quitar() } o null si no hay efectos.
 */
export function ponerEfectos(efectos, envio = null) {
  quitarCadenas()
  if (!efectos && !envio) return null
  const elBus = envio ? ponerBus(envio) : null
  const lista = !efectos ? [] : Array.isArray(efectos)
    ? [ponerCadena(efectos.map((e) => ({ ...e })))]
    : Object.entries(efectos).map(([canal, l]) => ponerCadena(l.map((e) => ({ ...e })), { canal }))
  const cadenasGrupo = lista.filter(Boolean)
  if (!cadenasGrupo.length && !elBus) return null
  return {
    cadenas: cadenasGrupo,
    conEfecto: (si, en) => cadenasGrupo.forEach((c) => c.conEfecto(si, en)),
    quitar: () => {
      cadenasGrupo.forEach((c) => c.quitar())
      elBus?.quitar()
    },
    /** ¿Sigue puesta alguna? (otro sonido pudo cambiarlas). */
    vigente: () => cadenasGrupo.some((c) => cadenas.get(c.canal ?? '') === c) || (elBus !== null && bus === elBus),
  }
}

/**
 * La respuesta en frecuencia de un filtro del motor, en dB, calculada como la de un biquad (fórmulas RBJ; el pasa-bajos y
 * el pasa-altos van dos veces, como en `filtro`). Para dibujar la curva sin que tenga que estar sonando.
 *  respuestaFiltro({ modo, frecuencia, q, realce }, hz) → dB
 */
export function respuestaFiltro({ modo = 'lowpass', frecuencia = 1000, q, realce = 0 }, hz, sampleRate = 48000) {
  const Q = q ?? qInicial(modo)
  const w0 = (2 * Math.PI * Math.min(frecuencia, sampleRate * 0.49)) / sampleRate
  const cos = Math.cos(w0)
  const alfa = Math.sin(w0) / (2 * Q)
  const A = Math.pow(10, realce / 40)
  let b0, b1, b2, a0, a1, a2
  if (modo === 'lowpass') [b0, b1, b2, a0, a1, a2] = [(1 - cos) / 2, 1 - cos, (1 - cos) / 2, 1 + alfa, -2 * cos, 1 - alfa]
  else if (modo === 'highpass') [b0, b1, b2, a0, a1, a2] = [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2, 1 + alfa, -2 * cos, 1 - alfa]
  else if (modo === 'bandpass') [b0, b1, b2, a0, a1, a2] = [alfa, 0, -alfa, 1 + alfa, -2 * cos, 1 - alfa]
  else if (modo === 'peaking') [b0, b1, b2, a0, a1, a2] = [1 + alfa * A, -2 * cos, 1 - alfa * A, 1 + alfa / A, -2 * cos, 1 - alfa / A]
  else {
    const raiz = 2 * Math.sqrt(A) * alfa
    if (modo === 'lowshelf')
      [b0, b1, b2, a0, a1, a2] = [
        A * (A + 1 - (A - 1) * cos + raiz), 2 * A * (A - 1 - (A + 1) * cos), A * (A + 1 - (A - 1) * cos - raiz),
        A + 1 + (A - 1) * cos + raiz, -2 * (A - 1 + (A + 1) * cos), A + 1 + (A - 1) * cos - raiz,
      ]
    else
      [b0, b1, b2, a0, a1, a2] = [
        A * (A + 1 + (A - 1) * cos + raiz), -2 * A * (A - 1 + (A + 1) * cos), A * (A + 1 + (A - 1) * cos - raiz),
        A + 1 - (A - 1) * cos + raiz, 2 * (A - 1 - (A + 1) * cos), A + 1 - (A - 1) * cos - raiz,
      ]
  }
  const w = (2 * Math.PI * hz) / sampleRate
  // |H(e^jw)| con números complejos a mano.
  const parte = (c0, c1, c2) => {
    const re = c0 + c1 * Math.cos(w) + c2 * Math.cos(2 * w)
    const im = -(c1 * Math.sin(w) + c2 * Math.sin(2 * w))
    return Math.hypot(re, im)
  }
  const db = 20 * Math.log10(parte(b0, b1, b2) / parte(a0, a1, a2))
  return modo === 'lowpass' || modo === 'highpass' ? 2 * db : db
}
