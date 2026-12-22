// LA REVERB CON ESPACIOS (P2.7 «Reverb»; propuesta aprobada: https://claude.ai/artifact/Y6GieAvbQzLjcoffgxkA23): el efecto
// `espacio` de audio/efectos.js. El lugar (sala, hall, plate, spring) lo calcula theory/espacios.js. La `reverb` de antes
// (Tone.Reverb) se queda en la P2.1 y la P2.6, que están medidas con ella (decisión del usuario).
//
//   entrada ─┬─ seco ─────────────────────────────────────────────────────┬─ salida
//            └─ pre-delay ─ lugar (convolver) ─ corte graves ─ corte agudos ─ mojado ┘
//
// Al girar el Decay (o cambiar de lugar) el lugar nuevo ENTRA mientras el viejo SALE (80 ms): sin cortes.
import * as Tone from 'tone'
import { respuestaEspacio } from '../theory/espacios.js'

/** Lo que se espera a que la perilla se quede quieta para calcular el lugar nuevo (ms). */
const ESPERA_MS = 90
const CRUCE = 0.08

const guardadas = new Map()
/** La respuesta de un lugar como buffer de audio (se guardan las últimas: calcular una tarda unos milisegundos). */
function buffer(lugar, decay, parte) {
  const ctx = Tone.getContext()
  const d = Math.max(0.1, Math.round(decay * 10) / 10)
  const clave = `${lugar}|${d}|${parte}|${ctx.sampleRate}`
  let canales = guardadas.get(clave)
  if (!canales) {
    canales = respuestaEspacio(lugar, d, ctx.sampleRate, parte)
    guardadas.set(clave, canales)
    if (guardadas.size > 12) guardadas.delete(guardadas.keys().next().value)
  }
  const b = ctx.createBuffer(2, canales[0].length, ctx.sampleRate)
  canales.forEach((c, i) => b.copyToChannel(c, i))
  return { b, clave }
}

/**
 * Seco y mojado para un Mix `m` (0–1), con la misma fuerza en todo el recorrido (los dos no se parecen: sumados a la
 * mitad se perderían 3 dB). Con `soloCola`, solo lo mojado.
 */
export function mezclaEspacio(m, soloCola = false) {
  if (soloCola) return [0, 1]
  const k = 1 / Math.hypot(1 - m, m)
  return [(1 - m) * k, m * k]
}

/** Crea la reverb: { entrada, salida, poner(valores), soloQuita(sí), dispose() }. */
export function crearEspacio(inicial) {
  let v = { lugar: 'sala', decay: 0.6, preDelay: 0, corteGraves: 20, corteAgudos: 18000, mezcla: 0.35, parte: 'todo', ...inicial }
  let soloCola = false
  let cerrado = false
  let espera = 0
  let puesto = null // { convolver, ganancia, clave }
  const viejos = new Set()
  const [s, m] = mezclaEspacio(v.mezcla)
  const entrada = new Tone.Gain()
  const salida = new Tone.Gain()
  const seco = new Tone.Gain(s)
  const mojado = new Tone.Gain(m)
  const pre = new Tone.Delay(v.preDelay, 0.5)
  const graves = new Tone.Filter({ type: 'highpass', frequency: v.corteGraves, rolloff: -12 })
  const agudos = new Tone.Filter({ type: 'lowpass', frequency: v.corteAgudos, rolloff: -12 })
  entrada.connect(seco)
  seco.connect(salida)
  entrada.connect(pre)
  graves.chain(agudos, mojado, salida)

  const soltar = (l) => {
    viejos.delete(l)
    try {
      pre.disconnect(l.convolver)
    } catch {
      // ya desconectado
    }
    l.convolver.disconnect()
    l.ganancia.dispose()
  }
  const ponerLugar = () => {
    if (cerrado) return
    const { b, clave } = buffer(v.lugar, v.decay, v.parte)
    if (puesto?.clave === clave) return
    const convolver = Tone.getContext().createConvolver()
    convolver.normalize = false // el nivel ya viene medido
    convolver.buffer = b
    const ganancia = new Tone.Gain(puesto ? 0 : 1)
    Tone.connect(pre, convolver)
    Tone.connect(convolver, ganancia)
    ganancia.connect(graves)
    const viejo = puesto
    puesto = { convolver, ganancia, clave }
    if (!viejo) return
    ganancia.gain.rampTo(1, CRUCE)
    viejo.ganancia.gain.rampTo(0, CRUCE)
    viejos.add(viejo)
    setTimeout(() => !cerrado && soltar(viejo), 400)
  }
  ponerLugar()

  const mezclar = () => {
    const [a, b] = mezclaEspacio(v.mezcla, soloCola)
    seco.gain.rampTo(a, 0.04)
    mojado.gain.rampTo(b, 0.04)
  }
  return {
    entrada,
    salida,
    poner(nuevos) {
      const antes = v
      v = { ...v, ...nuevos }
      if (v.lugar !== antes.lugar || v.decay !== antes.decay || v.parte !== antes.parte) {
        clearTimeout(espera)
        espera = setTimeout(ponerLugar, ESPERA_MS)
      }
      if (v.preDelay !== antes.preDelay) pre.delayTime.rampTo(v.preDelay, 0.05)
      if (v.corteGraves !== antes.corteGraves) graves.frequency.rampTo(v.corteGraves, 0.05)
      if (v.corteAgudos !== antes.corteAgudos) agudos.frequency.rampTo(v.corteAgudos, 0.05)
      if (v.mezcla !== antes.mezcla) mezclar()
    },
    /** «Solo la cola»: lo mojado sin lo seco (el botón de la P2.6 «Lo que quita»). */
    soloQuita(si) {
      soloCola = si
      mezclar()
    },
    dispose() {
      if (cerrado) return
      clearTimeout(espera)
      for (const l of [...viejos, puesto]) if (l) soltar(l)
      cerrado = true
      for (const n of [entrada, salida, seco, mojado, pre, graves, agudos]) n.dispose()
    },
  }
}
