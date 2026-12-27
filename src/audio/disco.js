// El clic del disco (Rueda de acordes): un golpecito seco y muy corto en cada tope, como el trinquete de un teléfono.
// En Android, además, vibra un instante (Safari en iPhone no deja que las páginas vibren).
import * as Tone from 'tone'
import { isAudioRunning } from './engine.js'

let salida = null

export function clicDisco() {
  try {
    navigator.vibrate?.(8)
  } catch {
    // sin vibración
  }
  if (!isAudioRunning()) return
  const ctx = Tone.getContext()
  salida ??= new Tone.Gain(0.16).toDestination()
  const t = Tone.immediate()
  const osc = ctx.createOscillator()
  const vol = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(1500, t)
  osc.frequency.exponentialRampToValueAtTime(260, t + 0.02)
  vol.gain.setValueAtTime(1, t)
  vol.gain.exponentialRampToValueAtTime(0.003, t + 0.035)
  osc.connect(vol)
  Tone.connect(vol, salida)
  osc.start(t)
  osc.stop(t + 0.04)
}
