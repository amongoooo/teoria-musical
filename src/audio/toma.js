// UNA TOMA DE VOZ (P4.4 «La cadena de voz»; propuesta aprobada: https://claude.ai/artifact/8CQwA9aDruESRCuHjbFDPK): la voz ya calculada (theory/voz.js), o la tuya en la Caja de ritmos,
// tocada en rebanadas de un paso. Cada una lee la toma de ESE momento, así que un cambio se oye en el paso que sigue y sin perder el
// lugar. Las rebanadas se cruzan: dos seguidas de la misma toma suenan como una sola.
import * as Tone from 'tone'
import { PASO_VOZ, SR_VOZ, muestrasToma } from '../theory/voz.js'
import { canal } from './canales.js'

/** Lo que se cruza una rebanada con la siguiente (s). */
const CRUCE = 0.006
const buferes = new WeakMap()
function buferDe(datos) {
  if (!buferes.has(datos)) {
    const b = new AudioBuffer({ length: datos.length, sampleRate: SR_VOZ })
    b.copyToChannel(datos, 0)
    buferes.set(datos, b)
  }
  return buferes.get(datos)
}
const vivas = new Set()

/** Una rebanada en el instante `t`. toma: { voz (una toma o una función que la da), paso, canal, dura (s por paso) }. */
export function tocarToma({ voz, paso, canal: donde, dura = PASO_VOZ }, t, fuerza = 1) {
  const datos = typeof voz === 'function' ? voz() : voz
  if (!datos) return
  const ctx = Tone.getContext()
  const f = ctx.createBufferSource()
  const g = ctx.createGain()
  f.buffer = buferDe(datos instanceof Float32Array ? datos : muestrasToma(datos))
  f.loop = true
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(fuerza, t + CRUCE)
  g.gain.setValueAtTime(fuerza, t + dura)
  g.gain.linearRampToValueAtTime(0, t + dura + CRUCE)
  f.connect(g)
  Tone.connect(g, canal(donde))
  f.start(t, paso * dura)
  f.stop(t + dura + CRUCE + 0.01)
  const yo = { f, g }
  vivas.add(yo)
  f.onended = () => {
    vivas.delete(yo)
    g.disconnect()
  }
}

/** Calla lo que esté sonando o por sonar. */
export function callarTomas() {
  const t = Tone.immediate()
  for (const { f, g } of vivas) {
    g.gain.cancelScheduledValues(t)
    g.gain.setTargetAtTime(0, t, 0.008)
    f.stop(t + 0.05)
  }
  vivas.clear()
}
