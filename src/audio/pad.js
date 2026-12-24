// EL PAD (P2.10 «Sidechain»): unos acordes sostenidos de sierra suave, sin ataque ni caída, por el canal «acordes». Con el
// piano no se oiría al sidechain: el piano ya se apaga solo; esto se queda quieto y lo único que se mueve es el efecto.
// Un evento con `inst: 'pad'` suena en él.
import * as Tone from 'tone'
import { canal } from './canales.js'

let pad = null

function crearPad() {
  const filtro = new Tone.Filter(2200, 'lowpass').connect(canal('acordes'))
  const s = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsawtooth', count: 2, spread: 14 },
    envelope: { attack: 0.02, decay: 0.05, sustain: 1, release: 0.06 },
  }).connect(filtro)
  s.volume.value = -17
  return s
}

/** Un acorde (o una nota) sostenido en el instante `t`. */
export function acordePad(notas, t, duracion, velocidad = 0.8) {
  pad ??= crearPad()
  pad.triggerAttackRelease(notas, duracion, t, velocidad)
}

/** Lo calla enseguida (al parar una reproducción). */
export function callarPad() {
  pad?.releaseAll(Tone.immediate())
}
