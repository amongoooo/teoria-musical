// EL ARREGLO POR CAPAS (P5.3, theory/arreglo.js): todas las pistas giran a la vez y lo que cambia es cuáles se oyen, así que prender o apagar una
// no corta a las demás. Es LA reproducción del momento: otro sonido la para.
import * as Tone from 'tone'
import { SR } from '../theory/cortes.js'
import { FILAS, VUELTA, pista, pistaDe } from '../theory/arreglo.js'
import { latenciaAudio, programar, tiempoAudio } from './engine.js'
import { quitarCadenas } from './efectos.js'
import { soloCanales } from './canales.js'

const VOLUMEN = 0.6
/** Lo que tarda en prenderse o apagarse algo a la mitad de una parte (constante de tiempo, s). */
const SUAVE = 0.008

/**
 * Toca una canción de `partes` (sus letras), cuatro compases cada una, desde la parte `desde`; una sola parte gira hasta que se pare. `quien(c)` = quién toca en la parte c; tras
 * cambiarlo, `escribir()`. `alCuadro(c, x, dt)` = por dónde va lo que se oye. Devuelve { parar, escribir }.
 */
export function tocarCapas({ partes, desde = 0, quien, alCuadro, alParar }) {
  quitarCadenas()
  soloCanales(null)
  const ids = [...new Set(partes.flatMap((p) => FILAS.map((f) => pistaDe(f.id, p))))]
  // Se calculan antes de poner la hora: si no, el principio llega tarde.
  const datos = ids.map(pista)
  let vivo = true
  let cuadro = 0
  const salida = new Tone.Gain(VOLUMEN).toDestination()
  const fuentes = []
  const sesion = programar([{ t: 0, nota: [], duracion: 86400 }], {
    alParar: () => {
      if (!vivo) return
      vivo = false
      cancelAnimationFrame(cuadro)
      const ya = Tone.immediate()
      salida.gain.setTargetAtTime(0, ya, 0.012)
      setTimeout(() => {
        for (const { s, g } of fuentes) (s.dispose(), g.dispose())
        salida.dispose()
      }, 200)
      alParar?.()
    },
  })
  const t0 = Tone.now() + 0.05
  const suena = (id, c) => (quien(c).split('').some((q) => pistaDe(q, partes[c]) === id) ? 1 : 0)
  ids.forEach((id, i) => {
    const b = Tone.getContext().createBuffer(1, datos[i].length, SR)
    b.copyToChannel(datos[i], 0)
    const g = new Tone.Gain(suena(id, desde)).connect(salida)
    const s = new Tone.ToneBufferSource({ url: new Tone.ToneAudioBuffer(b), loop: true }).connect(g)
    s.start(t0)
    fuentes.push({ id, s, g })
  })
  const fin = partes.length === 1 ? Infinity : t0 + (partes.length - desde) * VUELTA
  const parteEn = (t) => Math.min(partes.length - 1, desde + Math.max(0, Math.floor((t - t0) / VUELTA)))
  /** Quién se oye desde ahora y al empezar cada parte que falta. */
  const escribir = () => {
    if (!vivo) return
    const ya = Tone.immediate()
    const c = parteEn(ya)
    for (const { id, g } of fuentes) {
      g.gain.cancelScheduledValues(ya)
      g.gain.setTargetAtTime(suena(id, c), ya, SUAVE)
      for (let d = c + 1; d < partes.length; d++) g.gain.setTargetAtTime(suena(id, d), t0 + (d - desde) * VUELTA - 0.004, 0.003)
    }
    if (fin === Infinity) return
    salida.gain.cancelScheduledValues(ya)
    salida.gain.setTargetAtTime(0, fin, 0.03)
  }
  escribir()
  let antes = performance.now()
  const late = () => {
    if (!vivo) return
    const ya = tiempoAudio() - latenciaAudio()
    if (ya > fin) return sesion.parar()
    const v = Math.max(0, (ya - t0) / VUELTA)
    const reloj = performance.now()
    // Antes de que suene no cuenta como oído.
    alCuadro?.(parteEn(ya), v % 1, ya < t0 ? 0 : reloj - antes)
    antes = reloj
    cuadro = requestAnimationFrame(late)
  }
  cuadro = requestAnimationFrame(late)
  return { parar: sesion.parar, escribir }
}
