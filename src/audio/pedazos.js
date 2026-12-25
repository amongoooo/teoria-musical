// UN PEDAZO DE UN DISCO, YA (P3.11, theory/samples.js): el pad o la onda que se tocan con el dedo. Sale al momento (Tone.immediate()), con
// un fundido tan corto que no se oye, y cada uno calla al anterior, salvo con `encima`.
import * as Tone from 'tone'
import { SR } from '../theory/cortes.js'
import { FUNDIDO, disco } from '../theory/samples.js'
import { soloCanales } from './canales.js'
import { startAudio } from './engine.js'

const VOLUMEN = 0.6
const vivos = new Set()
const listos = new WeakMap()

/** Las muestras de un disco, en un búfer del navegador (uno por disco y por contexto). */
export function buferDe(id) {
  const d = disco(id)
  const ctx = Tone.getContext()
  const ya = listos.get(d)
  if (ya?.ctx === ctx) return ya.b
  const b = ctx.createBuffer(1, d.length, SR)
  b.copyToChannel(d, 0)
  listos.set(d, { ctx, b })
  return b
}

function callar(v, t) {
  // Nunca antes de que haya terminado de entrar; y si ya se está yendo solo, se le deja.
  const en = Math.max(t, v.desde + FUNDIDO.entra)
  if (v.callado || en >= v.fin - FUNDIDO.sale) return
  v.callado = true
  v.salida.gain.cancelScheduledValues(en)
  v.salida.gain.setValueAtTime(VOLUMEN, en)
  v.salida.gain.linearRampToValueAtTime(0, en + FUNDIDO.sale)
  v.fuente.stop(en + FUNDIDO.sale + 0.005)
}
/** Calla lo que se tocó con el dedo. */
export const callarPedazos = () => vivos.forEach((v) => callar(v, Tone.immediate()))

/**
 * Toca el tramo [de, a) de un disco ahora mismo. Devuelve { callar, desde } (`desde` = tiempo de audio en que empezó).
 */
export function tocarPedazo(id, de, a, { encima = false } = {}) {
  startAudio()
  soloCanales(null)
  const t = Tone.immediate()
  if (!encima) callarPedazos()
  const ctx = Tone.getContext().rawContext
  const fuente = ctx.createBufferSource()
  fuente.buffer = buferDe(id)
  const salida = ctx.createGain()
  salida.gain.setValueAtTime(0, t)
  salida.gain.linearRampToValueAtTime(VOLUMEN, t + FUNDIDO.entra)
  fuente.connect(salida)
  Tone.connect(salida, Tone.getDestination())
  const dura = Math.max(0.02, a - de)
  const v = { fuente, salida, desde: t, fin: t + dura }
  vivos.add(v)
  fuente.onended = () => {
    vivos.delete(v)
    salida.disconnect()
  }
  salida.gain.setValueAtTime(VOLUMEN, t + dura - FUNDIDO.sale)
  salida.gain.linearRampToValueAtTime(0, t + dura)
  fuente.start(t, de, dura + 0.01)
  return { desde: t, callar: () => callar(v, Tone.immediate()) }
}
