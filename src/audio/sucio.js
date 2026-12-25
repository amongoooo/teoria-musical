// LA SUCIEDAD de una nota (P3.9): la curva de theory/ocho.js en el navegador. Cada nota lleva la suya, así un acorde sucio no se
// vuelve lodo, y el volumen se iguala solo.
import * as Tone from 'tone'
import { ensucia, iguala } from '../theory/ocho.js'

/** Hasta dónde llega la curva: una sierra con la misma energía que un seno es más alta que él. */
const ALTO = 2
const PUNTOS = 2049
/** Lo que tarda en cruzar a otra curva (s). */
const CRUCE = 0.02
const curvas = new Map()
const paso = (c) => Math.round(c * 50) / 50
function curvaDe(c) {
  if (!curvas.has(c)) curvas.set(c, Float32Array.from({ length: PUNTOS }, (_, i) => ensucia(c, ALTO * ((2 * i) / (PUNTOS - 1) - 1))))
  return curvas.get(c)
}

/**
 * Ensucia lo que entra y lo manda a `destino`: { entrada, ajustar(c) }. `pico` = lo más alto que llega un seno a la entrada (a cualquier
 * volumen se ensucia igual); `s` = el sustain de la nota (1 = todo el tiempo a tope). En 0 pasa tal cual.
 */
export function crearSucio(c, pico, destino, s = 0) {
  const ctx = Tone.getContext()
  const entrada = ctx.createGain()
  let puesta = null
  /** Una curva solo se puede poner una vez: al cambiar entra otra y la de antes se va. */
  const poner = (x, ya) => {
    const de = ctx.createGain()
    const a = ctx.createGain()
    if (x) {
      const forma = ctx.createWaveShaper()
      forma.curve = curvaDe(x)
      forma.oversample = '4x'
      de.gain.value = 1 / (pico * ALTO)
      Tone.connect(de, forma)
      Tone.connect(forma, a)
    } else Tone.connect(de, a)
    const g = x ? pico * iguala(x, s) : 1
    a.gain.value = ya === undefined ? g : 0
    if (ya !== undefined) {
      a.gain.setValueAtTime(0, ya)
      a.gain.linearRampToValueAtTime(g, ya + CRUCE)
    }
    Tone.connect(entrada, de)
    Tone.connect(a, destino)
    puesta = { x, de, a, g }
  }
  poner(paso(c))
  return {
    entrada,
    ajustar(otra) {
      const x = paso(otra)
      if (x === puesta.x) return
      const [vieja, ya] = [puesta, Tone.immediate()]
      vieja.a.gain.cancelAndHoldAtTime(ya)
      vieja.a.gain.linearRampToValueAtTime(0, ya + CRUCE)
      poner(x, ya)
      setTimeout(() => {
        entrada.disconnect(vieja.de)
        vieja.a.disconnect()
      }, 200)
    },
  }
}
