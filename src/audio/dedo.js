// EL DEDO QUE CANTA (P3.10): una tecla que, al subir el dedo, tiembla y brilla sin volver a golpear (como la rueda de modulación de un
// teclado). Dos señales que se suman a la altura y al corte de esa voz.
import * as Tone from 'tone'
import { DEDO_LLENO, HZ_CANTO } from '../theory/duo.js'

/** `hasta` = cuánto obedece (0–1). `a` = { altura, filtro }: los parámetros, en centésimas de semitono. Devuelve { nodos, mover(cuanto) }. */
export function crearDedo(hasta, t, a) {
  const ctx = Tone.getContext()
  const temblor = ctx.createOscillator()
  temblor.frequency.value = HZ_CANTO
  const hondo = ctx.createGain()
  hondo.gain.value = 0
  Tone.connect(temblor, hondo)
  a.altura.forEach((p) => Tone.connect(hondo, p))
  const brillo = ctx.createConstantSource()
  brillo.offset.value = 0
  a.filtro?.forEach((p) => Tone.connect(brillo, p))
  temblor.start(t)
  brillo.start(t)
  return {
    nodos: [temblor, brillo],
    mover(cuanto) {
      const x = Math.max(0, Math.min(1, cuanto)) * hasta
      const ya = Tone.immediate()
      hondo.gain.setTargetAtTime(x * DEDO_LLENO.altura * 100, ya, 0.04)
      brillo.offset.setTargetAtTime(x * DEDO_LLENO.brillo * 1200, ya, 0.04)
    },
  }
}
