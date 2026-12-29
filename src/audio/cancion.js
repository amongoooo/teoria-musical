// UNA CANCIÓN CORTA, DE PRINCIPIO A FIN (P5.5, theory/proyecto.js): todas sus pistas giran a la vez y cada parte dice cuáles se oyen, así que se puede
// empezar en cualquier segundo. Es LA reproducción del momento: otro sonido la para.
import * as Tone from 'tone'
import { SR } from '../theory/cortes.js'
import { VUELTA } from '../theory/arreglo.js'
import { duraCancion, parteEn, pistaCancion, pistasDe, tramoDe } from '../theory/proyecto.js'
import { latenciaAudio, programar, tiempoAudio } from './engine.js'
import { quitarCadenas } from './efectos.js'
import { soloCanales } from './canales.js'

const VOLUMEN = 0.6

/** Toca `cancion` desde el segundo `desde`. `alCuadro(s)` = por dónde va lo que se oye; `alParar(s, acabo)`. Devuelve { parar, segundo }. */
export function tocarCancion(cancion, { desde = 0, alCuadro, alParar }) {
  quitarCadenas()
  soloCanales(null)
  const { partes } = cancion
  const dura = duraCancion(cancion)
  const suyas = partes.map((p) => new Set(pistasDe(p)))
  const c0 = parteEn(cancion, desde)
  const ids = [...new Set(suyas.slice(c0).flatMap((s) => [...s]))]
  // Se calculan antes de poner la hora: si no, el principio llega tarde.
  const datos = ids.map(pistaCancion)
  let vivo = true
  let acabo = false
  let cuadro = 0
  const salida = new Tone.Gain(VOLUMEN).toDestination()
  const fuentes = []
  const sesion = programar([{ t: 0, nota: [], duracion: 86400 }], {
    alParar: () => {
      if (!vivo) return
      const s = segundo()
      vivo = false
      cancelAnimationFrame(cuadro)
      const ya = Tone.immediate()
      salida.gain.cancelScheduledValues(ya)
      salida.gain.setTargetAtTime(0, ya, 0.012)
      setTimeout(() => {
        for (const { f, g } of fuentes) (f.dispose(), g.dispose())
        salida.dispose()
      }, 200)
      alParar?.(acabo ? dura : s, acabo)
    },
  })
  const t0 = Tone.now() + 0.05
  const segundo = () => Math.min(dura, desde + Math.max(0, tiempoAudio() - latenciaAudio() - t0))
  const nivel = (id, c) => (suyas[c].has(id) ? (partes[c][3] ?? 1) : 0)
  ids.forEach((id, i) => {
    const b = Tone.getContext().createBuffer(1, datos[i].length, SR)
    b.copyToChannel(datos[i], 0)
    const g = new Tone.Gain(nivel(id, c0)).connect(salida)
    const f = new Tone.ToneBufferSource({ url: new Tone.ToneAudioBuffer(b), loop: true }).connect(g)
    for (let c = c0 + 1; c < partes.length; c++)
      if (nivel(id, c) !== nivel(id, c - 1)) g.gain.setTargetAtTime(nivel(id, c), t0 + tramoDe(cancion, c)[0] - desde - 0.004, 0.003)
    f.start(t0, desde % VUELTA)
    fuentes.push({ f, g })
  })
  // El final es de tajo: si le falta su último acorde, se tiene que notar.
  salida.gain.setTargetAtTime(0, t0 + dura - desde, 0.004)
  const late = () => {
    if (!vivo) return
    const s = segundo()
    if (s >= dura) {
      acabo = true
      return sesion.parar()
    }
    alCuadro?.(s)
    cuadro = requestAnimationFrame(late)
  }
  cuadro = requestAnimationFrame(late)
  return { parar: sesion.parar, segundo }
}
