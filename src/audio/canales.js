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

/** Los canales, en el orden del Mixer: la batería, el 808 y el piano (acordes), el sinte de la melodía, la voz (P2.6) y las que la acompañan (P4.4). */
export const CANALES = ['bombo', 'caja', 'hats', 'perc', '808', 'acordes', 'melodia', 'voz', 'dobleA', 'dobleB', 'adlibs']

/** De qué canal es cada golpe de batería (audio/bateria.js). */
export const CANAL_GOLPE = { kick: 'bombo', snare: 'caja', clap: 'caja', hat: 'hats', ohat: 'hats', click: 'perc', tom: 'perc', toque: 'perc', cencerro: 'perc' }

const canales = new Map()
let solos = null
let mezcla = null

function crear(id) {
  const entrada = new Tone.Gain()
  const salida = new Tone.Gain()
  const fader = new Tone.Gain(solos && !solos.includes(id) ? 0 : 1).toDestination()
  // De aquí salen las copias (audio/efectos.js → ponerBus): de `salida` o, con una mezcla puesta, después de su volumen.
  const copia = new Tone.Gain()
  entrada.connect(salida)
  salida.connect(fader)
  salida.connect(copia)
  const c = { id, entrada, salida, fader, copia }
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

/** De donde un canal manda su copia: después de su fader (con una mezcla puesta, P4.2) o, con `antes`, antes. */
export const copiaCanal = (id, antes = false) => (antes ? obtener(id).salida : obtener(id).copia)

/**
 * El punto del canal (o del bus) donde se mete una cadena de efectos (audio/efectos.js): { desde, hacia, restaurar }. La cadena
 * desconecta `desde`, se pone entre `desde` y `hacia` y, al quitarla, `restaurar()` vuelve a unirlos.
 */
export function puntoCanal(id) {
  const { entrada, salida } = BUSES.includes(id) ? obtenerBus(id) : obtener(id)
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
// LOS BUSES (P4.2 «Buses y envíos»; propuesta aprobada: https://claude.ai/artifact/2SQ9ecR3eNy8i99o3E9D4o): en una mezcla, un
// canal puede ir al Máster o a un bus (`a`: ['bateria']; con dos caminos, suena dos veces). Cada bus tiene su fader y sus
// efectos (`ponerCadena(efectos, { canal: 'bateria' })`).
export const BUSES = ['bateria', 'musica']
const buses = new Map()
function obtenerBus(id) {
  if (!buses.has(id)) {
    const [entrada, salida, fader] = [new Tone.Gain(), new Tone.Gain(), new Tone.Gain()]
    entrada.connect(salida)
    salida.connect(fader)
    Tone.connect(fader, haciaMezcla())
    buses.set(id, { entrada, salida, fader })
  }
  return buses.get(id)
}
/** Por dónde se entra a un destino: 'master' o un bus. */
export const entradaDe = (id) => (BUSES.includes(id) ? obtenerBus(id).entrada : haciaMezcla())
const AL_MASTER = ['master']
const deBus = (db) => (db <= -40 ? 0 : 10 ** (db / 20))
/** Abre los caminos de un canal y cierra los demás. */
function rutear(c, destinos, t) {
  for (const d of new Set([...destinos, ...Object.keys(c.rutas)])) {
    const abre = destinos.includes(d)
    if (!c.rutas[d]) {
      c.rutas[d] = Tone.getContext().createGain()
      c.rutas[d].gain.value = 0
      c.sale.connect(c.rutas[d])
      Tone.connect(c.rutas[d], entradaDe(d))
    }
    c.rutas[d].gain.setTargetAtTime(abre ? 1 : 0, t, 0.015)
  }
}
/**
 * El ANCHO de un canal (P4.5, la Caja de ritmos): una copia suya, 11 ms tarde, se suma en un lado y se resta en el otro. Los
 * dos lados quedan distintos e igual de fuertes y, al juntarlos en una bocina, la copia se borra sola y queda el sonido entero.
 */
const TARDE = 0.011
function ensanchar(c, w, t) {
  if (w && !c.abre) {
    const ctx = Tone.getContext()
    const [tarde, lados, menos] = [ctx.createDelay(0.05), ctx.createChannelMerger(2), ctx.createGain()]
    c.abre = ctx.createGain()
    // La misma suma en mono que entra al paneo.
    tarde.channelCount = 1
    tarde.channelCountMode = 'explicit'
    tarde.delayTime.value = TARDE
    menos.gain.value = -1
    c.abre.gain.value = 0
    c.nivel.connect(tarde)
    tarde.connect(c.abre)
    c.abre.connect(lados, 0, 0)
    c.abre.connect(menos)
    menos.connect(lados, 0, 1)
    lados.connect(c.sale)
  }
  if (!c.abre) return
  // Abrir reparte la energía, no la suma.
  const n = 1 / Math.hypot(1, w)
  c.centro.gain.setTargetAtTime(n, t, 0.015)
  c.abre.gain.setTargetAtTime((w * n) / Math.SQRT2, t, 0.015)
}
const soltarRutas = (c) => Object.values(c.rutas ?? {}).forEach((g) => g.disconnect())

function conectarMezcla(c, { db, lado, ancho = 0, a = AL_MASTER }, t = Tone.immediate()) {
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
  c.centro = Tone.getContext().createGain()
  c.sale = Tone.getContext().createGain()
  c.pan.connect(c.centro)
  c.centro.connect(c.sale)
  ensanchar(c, ancho, t)
  c.rutas = {}
  for (const d of a) {
    c.rutas[d] = Tone.getContext().createGain()
    c.sale.connect(c.rutas[d])
    Tone.connect(c.rutas[d], entradaDe(d))
  }
  c.salida.disconnect(c.copia)
  Tone.connect(c.sale, c.copia)
}
/** Lo que pierden al hacerse mono (dB): su ruido es estéreo, distinto en cada lado. Medido con Tone.Offline. */
const POR_MONO = { hats: 3, caja: 1.9 }
/** El paneo reparte la energía entre los dos lados (−3 dB en el centro): se compensa para que en el centro suene igual que sin él. */
const aGanancia = (id, db) => (db <= -80 ? 0 : Math.SQRT2 * 10 ** ((db + (POR_MONO[id] ?? 0)) / 20))

/**
 * Pone una mezcla: { canal: { db, lado (−1 … 1), ancho? (0 … 1), a: ['master'] } } (o null para quitarla); `losBuses` = los dB de sus faders
 * { bateria: −6 } (−40 = nada). Devuelve { mover(canales, en, losBuses), quitar() }: `mover` la cambia sin cortes (`en` = dentro de cuántos segundos) y `quitar` no toca la que otro sonido haya puesto después.
 */
export function ponerMezcla(nuevos, losBuses = {}) {
  for (const c of canales.values()) {
    if (!c.pan) continue
    c.fader.disconnect()
    c.nivel.disconnect()
    c.pan.disconnect()
    c.sale.disconnect()
    soltarRutas(c)
    c.nivel = c.pan = c.centro = c.sale = c.abre = c.rutas = null
    c.fader.toDestination()
    c.salida.connect(c.copia)
  }
  mezcla = null
  if (!nuevos) return null
  for (const id of new Set([...buses.keys(), ...Object.keys(losBuses)])) {
    const { gain } = obtenerBus(id).fader
    gain.cancelScheduledValues(Tone.immediate())
    gain.setValueAtTime(deBus(losBuses[id] ?? 0), Tone.immediate())
  }
  const yo = {
    canales: { ...nuevos },
    mover(otros, en = 0, faders = {}) {
      if (mezcla !== yo) return
      const venian = yo.canales
      yo.canales = { ...venian, ...otros }
      const t = Tone.immediate() + en
      for (const [id, db] of Object.entries(faders)) obtenerBus(id).fader.gain.setTargetAtTime(deBus(db), t, 0.015)
      for (const [id, { db, lado, ancho = 0, a = AL_MASTER }] of Object.entries(otros)) {
        const era = venian[id]
        const c = obtener(id)
        if (String(era?.a ?? AL_MASTER) !== String(a)) rutear(c, a, t)
        if ((era?.ancho ?? 0) !== ancho) ensanchar(c, ancho, t)
        if (era?.db === db && era.lado === lado) continue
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

// UNA BOCINA (P4.5): los dos lados de todo lo que suena se juntan, como en la bocina de un celular.
let juntos = null
/** Junta los dos lados (o los vuelve a separar), sin cortes. */
export function unaBocina(si) {
  const t = Tone.immediate()
  if (!juntos) {
    if (!si) return
    const { input, output } = Tone.getDestination()
    const [dos, una] = [new Tone.Gain(1), new Tone.Gain(0)]
    una.channelCount = 1
    una.channelCountMode = 'explicit'
    input.disconnect(output)
    input.fan(dos, una)
    dos.connect(output)
    una.connect(output)
    juntos = { dos, una }
  }
  juntos.dos.gain.linearRampTo(si ? 0 : 1, 0.02, t)
  juntos.una.gain.linearRampTo(si ? 1 : 0, 0.02, t)
}
/** Deja la salida como estaba. */
export function quitarBocina() {
  if (!juntos) return
  const { input, output } = Tone.getDestination()
  input.disconnect(juntos.dos)
  input.disconnect(juntos.una)
  input.connect(output)
  juntos.dos.dispose()
  juntos.una.dispose()
  juntos = null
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
