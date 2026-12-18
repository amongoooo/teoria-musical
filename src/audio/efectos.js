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
import { puntoCanal, salidaCanal } from './canales.js'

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
}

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
 *  - compresor   { umbral, ratio, ataque, release } (dB, x:1, segundos)
 *  - saturacion  { cantidad } (0–1)
 *  - reverb      { mezcla, decay }
 *  - delay       { tiempo, feedback, mezcla } (tiempo en segundos o '8n')
 *  - ganancia    { ganancia } en dB · fader { fader } en dB (el volumen del canal: lo que pasa de 0 dB, al techo)
 */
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
    crear: (v) => new Tone.Compressor({ threshold: v.umbral ?? -24, ratio: v.ratio ?? 4, attack: v.ataque ?? 0.01, release: v.release ?? 0.2, knee: 6 }),
    poner: (n, v) => {
      if (v.umbral !== undefined) n.threshold.rampTo(v.umbral, 0.05)
      if (v.ratio !== undefined) n.ratio.rampTo(v.ratio, 0.05)
      if (v.ataque !== undefined) n.attack.rampTo(v.ataque, 0.05)
      if (v.release !== undefined) n.release.rampTo(v.release, 0.05)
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
  delay: {
    crear: (v) => new Tone.FeedbackDelay({ delayTime: v.tiempo ?? '8n', feedback: v.feedback ?? 0.35, wet: v.mezcla ?? 0.3 }),
    poner: (n, v) => {
      if (v.mezcla !== undefined) n.wet.rampTo(v.mezcla, 0.05)
      if (v.feedback !== undefined) n.feedback.rampTo(v.feedback, 0.05)
    },
  },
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

  entrada.connect(seco)
  entrada.connect(medidorEntrada)
  seco.connect(suma)
  let previo = entrada
  for (const n of nodos) {
    previo.connect(n)
    previo = n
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
      for (const n of [entrada, seco, mojado, suma, techo, analizador, medidorEntrada, medidorEfecto, ...extras, ...nodos]) n?.dispose()
    },
  }
  cadenas.set(clave, cadena)
  return cadena
}

/** Quita la cadena de la salida general (la salida vuelve a ir directo). */
export function quitarCadena() {
  cadenas.get('')?.quitar()
}

/** Quita TODAS las cadenas: la de la salida general y las de los canales. */
export function quitarCadenas() {
  for (const c of [...cadenas.values()]) c.quitar()
}

/**
 * Los `efectos` de un sonido, de una vez (quita los que hubiera antes):
 *  - una lista [{ tipo, … }] = una cadena en la salida general (toda la mezcla), como en la P2.1 y la P2.2;
 *  - un objeto por canal { '808': [campana(100, −5)], acordes: [pasaAltos(150)] } = una cadena en cada canal (P2.3).
 * Devuelve un grupo { cadenas, conEfecto(sí, en), quitar() } o null si no hay efectos.
 */
export function ponerEfectos(efectos) {
  quitarCadenas()
  if (!efectos) return null
  const lista = Array.isArray(efectos)
    ? [ponerCadena(efectos.map((e) => ({ ...e })))]
    : Object.entries(efectos).map(([canal, l]) => ponerCadena(l.map((e) => ({ ...e })), { canal }))
  const cadenasGrupo = lista.filter(Boolean)
  if (!cadenasGrupo.length) return null
  return {
    cadenas: cadenasGrupo,
    conEfecto: (si, en) => cadenasGrupo.forEach((c) => c.conEfecto(si, en)),
    quitar: () => cadenasGrupo.forEach((c) => c.quitar()),
    /** ¿Sigue puesta alguna? (otro sonido pudo cambiarlas). */
    vigente: () => cadenasGrupo.some((c) => cadenas.get(c.canal ?? '') === c),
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
