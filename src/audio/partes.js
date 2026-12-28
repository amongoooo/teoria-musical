// UNA CANCIÓN POR PARTES (P5.1, theory/partes.js): las toca seguidas, sin perder el pulso, y se puede empezar en cualquiera. Es LA reproducción
// del momento: otro sonido la para.
import * as Tone from 'tone'
import { SR } from '../theory/cortes.js'
import { COLA, COMPAS, compasesDe, parteDe } from '../theory/partes.js'
import { latenciaAudio, programar, tiempoAudio } from './engine.js'
import { quitarCadenas } from './efectos.js'
import { soloCanales } from './canales.js'

const VOLUMEN = 0.6
/** Con cuánto se manda cada pedazo (s) y lo que tarda en fundirse uno que se corta. */
const ANTICIPO = 0.5
const CORTE = 0.008

const buferes = new WeakMap()
function aBufer(datos) {
  let b = buferes.get(datos)
  if (!b) {
    b = Tone.getContext().createBuffer(1, datos.length, SR)
    b.copyToChannel(datos, 0)
    buferes.set(datos, b)
  }
  return b
}

const sigueDe = (a, b) => b && a.id === b.id && a.cancion === b.cancion && (a.letra ?? 0) === (b.letra ?? 0) && a.alto === b.alto && !a.hueco && b.compas === a.compas + a.compases

/**
 * Toca pedazos desde el número `desde`. `pide(i)` = { cancion, id, letra, compas, compases, alto, hueco } (compás dentro de la parte; `hueco` =
 * tiempos de silencio al final) o null al final; se
 * pregunta medio segundo antes, así que lo que se cambia mientras suena ya se oye. `alCuadro(i, x)` = por dónde va lo que se oye (x de 0 a 1).
 * Devuelve { parar }.
 */
export function tocarPartes({ desde = 0, pide, alCuadro, alParar }) {
  quitarCadenas()
  soloCanales(null)
  const primero = pide(desde)
  // La primera se calcula antes de poner la hora: si no, el principio llega tarde.
  if (primero) parteDe(primero)
  let vivo = true
  let cuadro = 0
  let reloj = 0
  const fuentes = new Set()
  const cola = []
  const sesion = programar([{ t: 0, nota: [], duracion: 86400 }], {
    alParar: () => {
      vivo = false
      clearInterval(reloj)
      cancelAnimationFrame(cuadro)
      const ya = Tone.immediate()
      for (const { s, g } of fuentes) {
        g.gain.cancelAndHoldAtTime(ya)
        g.gain.linearRampToValueAtTime(0, ya + 0.03)
        s.stop(ya + 0.1)
      }
      alParar?.()
    },
  })
  let t = Tone.now() + 0.05
  let i = desde
  let fin = null
  let seguido = false

  const mandar = () => {
    while (vivo && fin === null && t < Tone.immediate() + ANTICIPO) {
      const x = pide(i)
      if (!x) {
        fin = t
        break
      }
      const datos = parteDe(x)
      // Si calcularla tomó tiempo, entra un poco después en vez de encimarse.
      t = Math.max(t, Tone.immediate() + 0.02)
      const sigue = sigueDe(x, pide(i + 1))
      const dura = x.compases * COMPAS
      const suena = dura - ((x.hueco ?? 0) * COMPAS) / 4
      const entera = !x.hueco && x.compas + x.compases === compasesDe(x)
      const g = new Tone.Gain(seguido ? VOLUMEN : 0).toDestination()
      const s = new Tone.ToneBufferSource({ url: new Tone.ToneAudioBuffer(aBufer(datos)) }).connect(g)
      if (!seguido) {
        g.gain.setValueAtTime(0, t)
        g.gain.linearRampToValueAtTime(VOLUMEN, t + 0.004)
      }
      // La parte entera deja su cola encima de la que entra; la que se corta a medias se funde.
      if (!entera) {
        g.gain.setValueAtTime(VOLUMEN, t + suena)
        if (!sigue) g.gain.linearRampToValueAtTime(0, t + suena + CORTE)
      }
      s.start(t, x.compas * COMPAS, suena + (entera ? COLA : sigue ? 0 : CORTE))
      const f = { s, g }
      fuentes.add(f)
      s.onended = () => {
        fuentes.delete(f)
        s.dispose()
        g.dispose()
      }
      cola.push({ i, t, dura })
      seguido = Boolean(sigue)
      t += dura
      i++
    }
  }
  mandar()
  reloj = setInterval(mandar, 120)
  const late = () => {
    if (!vivo) return
    const ya = tiempoAudio() - latenciaAudio()
    while (cola.length > 1 && cola[1].t <= ya) cola.shift()
    if (fin !== null && ya > fin + 0.4) return sesion.parar()
    const c = cola[0]
    if (c) alCuadro?.(c.i, Math.min(1, Math.max(0, (ya - c.t) / c.dura)))
    cuadro = requestAnimationFrame(late)
  }
  cuadro = requestAnimationFrame(late)
  return sesion
}
