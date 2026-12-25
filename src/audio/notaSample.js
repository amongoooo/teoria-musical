// UN SAMPLE EN EL TECLADO (P3.12): una sola nota grabada que se toca más rápido o más lento para llegar a cada tecla, como en un Sampler.
import * as Tone from 'tone'
import { FUNDIDO, duraDisco } from '../theory/samples.js'
import { midi } from '../theory/notas.js'
import { buferDe } from './pedazos.js'

const VOLUMEN = 0.42
/** Cuánto tarda en irse al soltar la tecla (s). */
const SALE = 0.09

/** Toca `disco`, grabado en `suya` ('A3'), en `nota`. Mismo trato que `notaSostenida` de ondas.js: { soltar, deslizar, expresar }. */
export function notaSample(disco, suya, nota) {
  const t = Tone.immediate()
  const v = 2 ** ((midi(nota) - midi(suya)) / 12)
  const ctx = Tone.getContext().rawContext
  const fuente = ctx.createBufferSource()
  fuente.buffer = buferDe(disco)
  fuente.playbackRate.value = v
  const salida = ctx.createGain()
  salida.gain.setValueAtTime(0, t)
  salida.gain.linearRampToValueAtTime(VOLUMEN, t + FUNDIDO.entra)
  fuente.connect(salida)
  Tone.connect(salida, Tone.getDestination())
  fuente.onended = () => salida.disconnect()
  fuente.start(t)
  const fin = t + duraDisco(disco) / v
  return {
    soltar() {
      const ya = Math.max(Tone.immediate(), t + FUNDIDO.entra)
      if (ya >= fin) return
      salida.gain.cancelScheduledValues(ya)
      salida.gain.setValueAtTime(VOLUMEN, ya)
      salida.gain.linearRampToValueAtTime(0, ya + SALE)
      fuente.stop(ya + SALE + 0.01)
    },
    deslizar: () => false,
    expresar() {},
  }
}
