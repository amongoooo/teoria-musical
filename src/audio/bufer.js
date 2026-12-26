// SONIDOS YA CALCULADOS (P2.11, theory/cortes.js): una transición entera, un platillo al revés… Suenan una vez
// (`tocarBufer`) o en bucle (`bucleBufer`), siempre como LA reproducción del momento: otro sonido los para.
import * as Tone from 'tone'
import { SR, muestrasDe } from '../theory/cortes.js'
import { latenciaAudio, programar, tiempoAudio } from './engine.js'

const VOLUMEN = 0.6
const CRUCE = 0.03

function fuente(bufer, t, desde, bucle) {
  const datos = muestrasDe(bufer)
  // Con `derecha` (P4.5, theory/ancho.js), un sonido de dos lados.
  const b = Tone.getContext().createBuffer(datos.derecha ? 2 : 1, datos.length, SR)
  b.copyToChannel(datos, 0)
  if (datos.derecha) b.copyToChannel(datos.derecha, 1)
  const salida = new Tone.Gain(0).toDestination()
  const s = new Tone.ToneBufferSource({ url: new Tone.ToneAudioBuffer(b), loop: bucle }).connect(salida)
  salida.gain.setValueAtTime(0, t)
  salida.gain.linearRampToValueAtTime(VOLUMEN, t + (desde ? CRUCE : 0.003))
  s.start(t, desde)
  let viva = true
  return {
    duracion: b.duration,
    /** Lo apaga en 30 ms desde `en`. */
    callar(en) {
      if (!viva) return
      viva = false
      salida.gain.cancelAndHoldAtTime(en)
      salida.gain.linearRampToValueAtTime(0, en + CRUCE)
      s.stop(en + CRUCE + 0.02)
      setTimeout(() => (s.dispose(), salida.dispose()), (en - Tone.immediate() + 0.3) * 1000)
    },
  }
}

/** Toca un sonido calculado una vez. Devuelve cuánto dura (s). */
export function tocarBufer(bufer, { retraso = 0, alParar } = {}) {
  const duracion = muestrasDe(bufer).length / SR
  let f = null
  programar([{ t: retraso, nota: [], duracion }], {
    alParar: () => {
      f?.callar(Tone.immediate())
      alParar?.()
    },
  })
  f = fuente(bufer, Tone.now() + 0.05 + retraso, 0, false)
  return retraso + duracion
}

/**
 * Un sonido calculado en bucle. `cambiar(bufer)` pone otro sin perder el lugar (si
 * el nuevo es más corto y el lugar ya no existe, vuelve al principio); con `proporcion`, sigue en la misma parte del compás aunque dure
 * otra cosa (P3.12); `segundo()` =
 * por dónde va lo que se oye (negativo antes de empezar).
 */
export function bucleBufer(bufer, { alParar } = {}) {
  let f = null
  let vivo = true
  const sesion = programar([{ t: 0, nota: [], duracion: 86400 }], {
    alParar: () => {
      vivo = false
      f?.callar(Tone.immediate())
      alParar?.()
    },
  })
  const t0 = Tone.now() + 0.05
  f = fuente(bufer, t0, 0, true)
  // Desde cuándo y desde qué segundo suena el de ahora.
  let ancla = { t: t0, s: 0 }
  return {
    get duracion() {
      return f.duracion
    },
    cambiar(otro, proporcion = false) {
      if (!vivo) return
      const t = Math.max(t0, Tone.immediate() + 0.04)
      const iba = (ancla.s + t - ancla.t) % f.duracion
      f.callar(t)
      const dura = muestrasDe(otro).length / SR
      ancla = { t, s: proporcion ? (iba / f.duracion) * dura : iba < dura ? iba : 0 }
      f = fuente(otro, t, ancla.s, true)
    },
    segundo() {
      const ya = tiempoAudio() - latenciaAudio()
      if (ya < t0) return ya - t0
      return Math.max(0, ancla.s + ya - ancla.t) % f.duracion
    },
    parar: sesion.parar,
  }
}
