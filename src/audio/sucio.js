// LA SUCIEDAD de una nota (P3.9): la curva de theory/ocho.js en el navegador. Cada nota lleva la suya, así un acorde sucio no se
// vuelve lodo, y el volumen se iguala solo.
import * as Tone from 'tone'
import { ensucia, iguala } from '../theory/ocho.js'

/** Hasta dónde llega la curva: una sierra con la misma energía que un seno es más alta que él. */
const ALTO = 2
const PUNTOS = 2049
const curvas = new Map()
function curvaDe(c) {
  const k = Math.round(c * 200)
  if (!curvas.has(k)) curvas.set(k, Float32Array.from({ length: PUNTOS }, (_, i) => ensucia(k / 200, ALTO * ((2 * i) / (PUNTOS - 1) - 1))))
  return curvas.get(k)
}

/**
 * Ensucia lo que entra y lo manda a `destino`. `pico` = lo más alto que llega un seno a la entrada (a cualquier volumen se ensucia
 * igual); `pareja` = antes del volumen: todo el tiempo a tope. Devuelve la entrada.
 */
export function crearSucio(c, pico, destino, pareja = false) {
  const ctx = Tone.getContext()
  const [entrada, forma, salida] = [ctx.createGain(), ctx.createWaveShaper(), ctx.createGain()]
  entrada.gain.value = 1 / (pico * ALTO)
  forma.curve = curvaDe(c)
  forma.oversample = '4x'
  salida.gain.value = pico * iguala(c, pareja)
  Tone.connect(entrada, forma)
  Tone.connect(forma, salida)
  Tone.connect(salida, destino)
  return entrada
}
