// LA SALIDA DE TODO (P4.5 y P4.6): una sola bocina, otros lugares y una referencia que toma el turno de lo que suena. Se pone entre la salida
// general y las bocinas solo cuando hace falta, y `quitarSalida` la deja como estaba:
//   lo tuyo ─ (turno) ┐
//   la referencia ────┴ dos bocinas o una ─ el lugar ─ las bocinas
import * as Tone from 'tone'
import { LUGARES } from '../theory/referencias.js'

const SUAVE = 0.02
const ORILLA = 441 // 10 ms: para que la referencia dé la vuelta sin tronar
let puesta = null

function poner() {
  if (puesta) return puesta
  const { input, output } = Tone.getDestination()
  const [turno, ref, dos, una, reparte] = [1, 0, 1, 0, 1].map((g) => new Tone.Gain(g))
  una.channelCount = 1
  una.channelCountMode = 'explicit'
  input.disconnect(output)
  input.connect(turno)
  turno.fan(dos, una)
  ref.fan(dos, una)
  dos.connect(reparte)
  una.connect(reparte)
  puesta = { turno, ref, dos, una, reparte, lugares: {}, suena: null, oido: null }
  lugar('audifonos').sale.gain.value = 1
  return puesta
}
/** El camino de un lugar: sus filtros y qué tan fuerte llega. */
function lugar(id) {
  const { lugares, reparte } = puesta
  return (lugares[id] ??= (() => {
    const filtros = LUGARES[id].filtros.map(([type, frequency, gain, q]) => new Tone.BiquadFilter({ type, frequency, gain, ...(q ? { Q: type === 'highpass' ? 20 * Math.log10(q) : q } : {}) }))
    const sale = new Tone.Gain(0)
    reparte.chain(...filtros, sale, Tone.getDestination().output)
    return { sale, filtros }
  })())
}
const llevar = (nodo, a) => nodo.gain.linearRampTo(a, SUAVE, Tone.immediate())

/** Junta los dos lados, como en la bocina de un celular (o los vuelve a separar), sin cortes. */
export function unaBocina(si) {
  if (!puesta && !si) return
  const { dos, una } = poner()
  llevar(dos, si ? 0 : 1)
  llevar(una, si ? 1 : 0)
}
/** Lleva todo lo que suena a un lugar de theory/referencias.js, sin cortes. */
export function probarEn(id) {
  if (!puesta && id === 'audifonos') return
  poner()
  lugar(id)
  for (const [cual, { sale }] of Object.entries(puesta.lugares)) llevar(sale, cual === id ? LUGARES[id].vol : 0)
}

/** La referencia empieza a dar vueltas, callada: así no pierde el lugar al cambiar entre las dos. */
export function rodarReferencia(muestras, sr) {
  const p = poner()
  pararReferencia()
  const b = Tone.getContext().createBuffer(1, muestras.length, sr)
  const n = muestras.length
  b.copyToChannel(muestras.map((x, i) => x * Math.min(1, i / ORILLA, (n - i) / ORILLA)), 0)
  p.suena = new Tone.ToneBufferSource({ url: new Tone.ToneAudioBuffer(b), loop: true }).connect(p.ref)
  p.suena.start(Tone.immediate())
}
export function pararReferencia() {
  const s = puesta?.suena
  if (!s) return
  puesta.suena = null
  s.stop(Tone.immediate())
  setTimeout(() => s.dispose(), 200)
}
/** Quién se oye: lo tuyo (null) o la referencia con esa ganancia. Lo tuyo sigue corriendo, callado. */
export function turno(ganancia) {
  if (!puesta && ganancia === null) return
  const p = poner()
  llevar(p.turno, ganancia === null ? 1 : 0)
  llevar(p.ref, ganancia ?? 0)
}

/** Lo que sale ahora mismo de lo tuyo, antes de cambiar de turno o de lugar: { d: n muestras, sr }. */
export function escucharSalida(n) {
  const p = poner()
  if (!p.oido) {
    p.oido = Tone.getContext().createAnalyser()
    p.oido.fftSize = n
    Tone.connect(Tone.getDestination().input, p.oido)
  }
  const d = new Float32Array(n)
  p.oido.getFloatTimeDomainData(d)
  return { d, sr: Tone.getContext().sampleRate }
}

/** Deja la salida como estaba. */
export function quitarSalida() {
  if (!puesta) return
  const p = puesta
  pararReferencia()
  puesta = null
  const { input, output } = Tone.getDestination()
  input.disconnect(p.turno)
  if (p.oido) Tone.disconnect(input, p.oido)
  input.connect(output)
  for (const n of [p.turno, p.ref, p.dos, p.una, p.reparte]) n.dispose()
  for (const { sale, filtros } of Object.values(p.lugares)) for (const n of [...filtros, sale]) n.dispose()
}
