// EL DELAY (P2.8; propuesta aprobada: https://claude.ai/artifact/UgwsnPRH7MQAkPDK5azrcZ): el efecto `delay` de
// audio/efectos.js. Dos líneas que se pasan el eco una a la otra: al centro suenan como una sola; con ping-pong, una sale
// por la izquierda y la otra por la derecha. Los filtros van DENTRO del camino: cada eco sale más oscuro que el anterior.
//
//   entrada ─┬─ seco ───────────────────────────────────────────────┬─ salida
//            └─ línea A ─ corte graves ─ corte agudos ─┬─ paneo A ─ mojado ┤
//                 ▲                                    └─ feedback ─▶ línea B ─ (igual) ─ paneo B ┘
//                 └──────────────── feedback ◀──────────────────────────┘
//
// Al mover el Tiempo mientras suena, los ecos cambian de tono un momento, como en una cinta.
import * as Tone from 'tone'
import { FIGURAS, tiempoEco } from '../theory/ecos.js'
import { mezclaEspacio } from './espacio.js'

/** El feedback nunca llega a 1: el eco siempre se apaga. */
export const FEEDBACK_MAX = 0.95
const LADO = 0.9
/** Q de un filtro sin pico (Butterworth, en dB): si realzara algo, el feedback alto crecería sin parar. */
const SIN_PICO = -3.01

const conTiempo = (v) => (v.figura === undefined ? v : { ...v, tiempo: tiempoEco(FIGURAS[v.figura].id, v.bpm) })

/** Crea el delay: { entrada, salida, poner(valores), soloQuita(sí), dispose() }. Con `figura` (posición en FIGURAS), al tempo. */
export function crearEco(inicial) {
  let v = conTiempo({ tiempo: 0.5, feedback: 0.4, corteGraves: 20, corteAgudos: 18000, pingpong: false, mezcla: 0.35, ...inicial })
  let soloEcos = false
  const ctx = Tone.getContext()
  const [s, m] = mezclaEspacio(v.mezcla)
  const entrada = new Tone.Gain()
  const salida = new Tone.Gain()
  const seco = new Tone.Gain(s)
  const mojado = new Tone.Gain(m)
  const filtro = (type, hz) => {
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = hz
    f.Q.value = SIN_PICO
    return f
  }
  const lineas = [-LADO, LADO].map((lado) => {
    const linea = {
      lado,
      retraso: new Tone.Delay(v.tiempo, 1),
      graves: filtro('highpass', v.corteGraves),
      agudos: filtro('lowpass', v.corteAgudos),
      feedback: new Tone.Gain(Math.min(FEEDBACK_MAX, v.feedback)),
      // Dos canales a la entrada del paneo: al centro no baja 3 dB.
      paneo: new Tone.Panner({ pan: v.pingpong ? lado : 0, channelCount: 2 }),
    }
    Tone.connectSeries(linea.retraso, linea.graves, linea.agudos, linea.feedback)
    Tone.connect(linea.agudos, linea.paneo)
    linea.paneo.connect(mojado)
    return linea
  })
  entrada.connect(seco)
  seco.connect(salida)
  mojado.connect(salida)
  entrada.connect(lineas[0].retraso)
  lineas[0].feedback.connect(lineas[1].retraso)
  lineas[1].feedback.connect(lineas[0].retraso)

  const mezclar = () => {
    const [a, b] = mezclaEspacio(v.mezcla, soloEcos)
    seco.gain.rampTo(a, 0.04)
    mojado.gain.rampTo(b, 0.04)
  }
  return {
    entrada,
    salida,
    poner(nuevos) {
      const antes = v
      v = conTiempo({ ...v, ...nuevos })
      const ahora = ctx.currentTime
      for (const l of lineas) {
        if (v.tiempo !== antes.tiempo) l.retraso.delayTime.rampTo(v.tiempo, 0.06)
        if (v.feedback !== antes.feedback) l.feedback.gain.rampTo(Math.min(FEEDBACK_MAX, v.feedback), 0.05)
        if (v.corteGraves !== antes.corteGraves) l.graves.frequency.setTargetAtTime(v.corteGraves, ahora, 0.02)
        if (v.corteAgudos !== antes.corteAgudos) l.agudos.frequency.setTargetAtTime(v.corteAgudos, ahora, 0.02)
        if (v.pingpong !== antes.pingpong) l.paneo.pan.rampTo(v.pingpong ? l.lado : 0, 0.05)
      }
      if (v.mezcla !== antes.mezcla) mezclar()
    },
    /** «Solo los ecos»: lo mojado sin lo seco (el botón de «Solo la cola»). */
    soloQuita(si) {
      soloEcos = si
      mezclar()
    },
    dispose() {
      for (const l of lineas) {
        l.graves.disconnect()
        l.agudos.disconnect()
        for (const n of [l.retraso, l.feedback, l.paneo]) n.dispose()
      }
      for (const n of [entrada, salida, seco, mojado]) n.dispose()
    },
  }
}
