// CANALES (P2.3 «EQ: carácter y espacio»; propuesta aprobada: https://claude.ai/artifact/H6T2RnBtTx45GZyC2zYzY1).
// Como el MIXER de FL Studio: cada sonido entra a su propio canal y cada canal puede llevar sus efectos. Sin efectos, todo
// suena igual que antes (cada canal va directo a la salida general).
//
//   voz ─ entrada ─[ cadena del canal (audio/efectos.js → ponerCadena(efectos, { canal })) ]─ salida ─ fader ─ salida general
//                                                                              └─ espectro, seguidor del EQ dinámico
//
// `salida` es lo que el canal SUENA (después de sus efectos, antes del fader): ahí se mide el espectro y de ahí escucha
// el EQ dinámico de otro canal. El `fader` solo sirve para «Solo 808», «Solo bombo»… (silenciar sin que cambie nada más).
import * as Tone from 'tone'

/** Los canales, en el orden del Mixer: la batería, el 808 y el piano (acordes), el sinte de la melodía y la voz (P2.6). */
export const CANALES = ['bombo', 'caja', 'hats', 'perc', '808', 'acordes', 'melodia', 'voz']

/** De qué canal es cada golpe de batería (audio/bateria.js). */
export const CANAL_GOLPE = { kick: 'bombo', snare: 'caja', clap: 'caja', hat: 'hats', ohat: 'hats', click: 'perc', tom: 'perc', toque: 'perc', cencerro: 'perc' }

const canales = new Map()
let solos = null
let mezcla = null

function crear(id) {
  const entrada = new Tone.Gain()
  const salida = new Tone.Gain()
  const fader = new Tone.Gain(solos && !solos.includes(id) ? 0 : 1).toDestination()
  entrada.connect(salida)
  salida.connect(fader)
  const c = { id, entrada, salida, fader }
  canales.set(id, c)
  if (mezcla?.canales[id]) conectarMezcla(c, mezcla.canales[id])
  return c
}

const obtener = (id) => {
  if (!CANALES.includes(id)) throw new Error(`Canal desconocido: ${id}`)
  return canales.get(id) ?? crear(id)
}

/** La ENTRADA del canal: las voces se conectan aquí en vez de `toDestination()`. */
export const canal = (id) => obtener(id).entrada

/** Lo que suena del canal tras sus efectos (antes del fader): para medirlo o escucharlo desde otro canal. */
export const salidaCanal = (id) => obtener(id).salida

/**
 * El punto del canal donde se mete una cadena de efectos (audio/efectos.js): { desde, hacia, restaurar }. La cadena
 * desconecta `desde`, se pone entre `desde` y `hacia` y, al quitarla, `restaurar()` vuelve a unirlos.
 */
export function puntoCanal(id) {
  const { entrada, salida } = obtener(id)
  return {
    desde: entrada,
    hacia: salida,
    restaurar: () => {
      entrada.disconnect()
      entrada.connect(salida)
    },
  }
}

/**
 * Solo de canales: con una lista, suenan solo esos (los demás, en silencio); con null, todos. Tiene una rampa corta para
 * que no truene. Lo que mide el espectro no cambia (va antes del fader).
 */
export function soloCanales(ids) {
  solos = ids?.length ? [...ids] : null
  const t = Tone.immediate()
  for (const [id, c] of canales) c.fader.gain.rampTo(!solos || solos.includes(id) ? 1 : 0, 0.02, t)
}

/** ¿Hay algún canal en solo? */
export const haySolo = () => solos !== null

/** Los canales en solo (o null). */
export const canalesSolo = () => solos

// LA MEZCLA (P4.1): el volumen y el lado de cada canal, después del fader. Solo mientras una mezcla está puesta: sin ella,
// cada canal va derecho a la salida y suena como siempre.
let salidaMezcla = null
function haciaMezcla() {
  const ctx = Tone.getContext()
  if (salidaMezcla?.ctx !== ctx) {
    // Techo suave: si algo se acerca demasiado, se aplasta en vez de tronar. Hasta 0,7 no toca nada.
    const entra = ctx.createGain()
    const techo = ctx.createWaveShaper()
    const TOPE = 4
    entra.gain.value = 1 / TOPE
    techo.curve = Float32Array.from({ length: 8193 }, (_, i) => {
      const v = TOPE * (i / 4096 - 1)
      const a = Math.abs(v)
      return a < 0.7 ? v : Math.sign(v) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28))
    })
    Tone.connect(entra, techo)
    Tone.connect(techo, Tone.getDestination())
    salidaMezcla = { ctx, entra }
  }
  return salidaMezcla.entra
}
function conectarMezcla(c, { db, lado }, t = Tone.immediate()) {
  const { id } = c
  c.nivel = Tone.getContext().createGain()
  c.pan = Tone.getContext().createStereoPanner()
  // Cada canal es mono: como estéreo, el paneo cambia de regla y de volumen.
  c.pan.channelCount = 1
  c.pan.channelCountMode = 'explicit'
  c.nivel.gain.setValueAtTime(aGanancia(id, db), t)
  c.pan.pan.setValueAtTime(lado, t)
  c.fader.disconnect()
  Tone.connect(c.fader, c.nivel)
  Tone.connect(c.nivel, c.pan)
  Tone.connect(c.pan, haciaMezcla())
}
/** Lo que pierden al hacerse mono (dB): su ruido es estéreo, distinto en cada lado. Medido con Tone.Offline. */
const POR_MONO = { hats: 3, caja: 1.9 }
/** El paneo reparte la energía entre los dos lados (−3 dB en el centro): se compensa para que en el centro suene igual que sin él. */
const aGanancia = (id, db) => (db <= -80 ? 0 : Math.SQRT2 * 10 ** ((db + (POR_MONO[id] ?? 0)) / 20))

/**
 * Pone una mezcla: { canal: { db, lado (−1 … 1) } } (o null para quitarla). Devuelve { mover(canales, en), quitar() }: `mover`
 * la cambia sin cortes (`en` = dentro de cuántos segundos) y `quitar` no toca la que otro sonido haya puesto después.
 */
export function ponerMezcla(nuevos) {
  for (const c of canales.values()) {
    if (!c.pan) continue
    c.fader.disconnect()
    c.nivel.disconnect()
    c.pan.disconnect()
    c.nivel = c.pan = null
    c.fader.toDestination()
  }
  mezcla = null
  if (!nuevos) return null
  const yo = {
    canales: { ...nuevos },
    mover(otros, en = 0) {
      if (mezcla !== yo) return
      const venian = yo.canales
      yo.canales = { ...venian, ...otros }
      const t = Tone.immediate() + en
      for (const [id, { db, lado }] of Object.entries(otros)) {
        if (venian[id]?.db === db && venian[id].lado === lado) continue
        const c = obtener(id)
        c.nivel.gain.setTargetAtTime(aGanancia(id, db), t, 0.015)
        c.pan.pan.setTargetAtTime(lado, t, 0.015)
      }
    },
    quitar: () => {
      if (mezcla === yo) ponerMezcla(null)
    },
  }
  mezcla = yo
  for (const [id, v] of Object.entries(nuevos)) {
    if (canales.has(id)) conectarMezcla(canales.get(id), v)
    else obtener(id)
  }
  return yo
}

/**
 * El ESPECTRO de un canal mientras se dibuja: pide un analizador (solo mientras se usa, para no gastar batería) y lo
 * devuelve con `valores()` = dB por banda de `bandas` (frecuencias en Hz, de grave a agudo) y `quitar()`.
 */
export function espectro(id, bandas) {
  const { salida } = obtener(id)
  const analizador = new Tone.Analyser({ type: 'fft', size: 2048, smoothing: 0.75 })
  salida.connect(analizador)
  const sr = Tone.getContext().sampleRate
  const ancho = sr / 2 / 2048
  let vivo = true
  return {
    valores() {
      if (!vivo) return bandas.map(() => -Infinity)
      const fft = analizador.getValue()
      // Cada banda toma el máximo de los bins que caen entre ella y la siguiente (en los graves, el bin más cercano).
      return bandas.map((hz, i) => {
        const a = Math.max(1, Math.floor((i ? Math.sqrt(hz * bandas[i - 1]) : hz) / ancho))
        const b = Math.max(a, Math.ceil((i < bandas.length - 1 ? Math.sqrt(hz * bandas[i + 1]) : hz) / ancho))
        let m = -Infinity
        for (let k = a; k <= b && k < fft.length; k++) m = Math.max(m, fft[k])
        return m
      })
    },
    quitar() {
      if (!vivo) return
      vivo = false
      try {
        salida.disconnect(analizador)
      } catch {
        // ya desconectado
      }
      analizador.dispose()
    },
  }
}
