// LA FUERZA DE LA BATERÍA (P5.2, «Partes» en la Caja de ritmos): cada parte de la canción suena más llena o más tapada, y puede callarse al final. Va en
// los canales de la batería, a la entrada: antes de la mezcla, del bus y de su reverb, así la cola de un hueco sigue sonando. La voz tiene su propio
// canal y no baja. Mientras todo esté en 5 no se pone nada: suena como siempre.
import * as Tone from 'tone'
import { FUERZAS, LLENA } from '../theory/cancionCaja.js'
import { puntoCanal } from './canales.js'

const BATERIA = ['bombo', 'caja', 'hats', 'perc']
/** Lo que tarda en cambiar, justo antes del paso (s), y cuánto espera para volver a lo de siempre al parar (que se acaben las colas). */
const [CAMBIA, ESPERA] = [0.006, 0.3]
/** Desde dónde se tapa (Hz). */
const TAPA = 2500
let puesta = null

function poner() {
  const ctx = Tone.getContext()
  const canales = BATERIA.map((id) => {
    const { desde, hacia, restaurar } = puntoCanal(id)
    const filtro = ctx.createBiquadFilter()
    const nivel = ctx.createGain()
    filtro.type = 'highshelf' // con 0 dB no toca nada
    filtro.frequency.value = TAPA
    desde.disconnect()
    Tone.connect(desde, filtro)
    filtro.connect(nivel)
    Tone.connect(nivel, hacia)
    return { filtro, nivel, restaurar }
  })
  puesta = { canales, agudos: 0, nivel: 1, alto: LLENA, suelta: null }
}
const llevar = (param, de, a, t) => {
  if (de === a) return
  param.setValueAtTime(de, t - CAMBIA)
  param.linearRampToValueAtTime(a, t)
}
function cambiar(alto, t) {
  const { nivel: n, agudos: a } = puesta
  const { db = 0, agudos = 0 } = FUERZAS[alto] ?? {}
  // Un hueco solo calla: el filtro se queda donde iba.
  const va = alto ? { nivel: 10 ** (db / 20), agudos } : { nivel: 0, agudos: a }
  for (const { filtro, nivel } of puesta.canales) {
    llevar(nivel.gain, n, va.nivel, t)
    llevar(filtro.gain, a, va.agudos, t)
  }
  Object.assign(puesta, va, { alto })
}

/** Desde el instante `t`, la batería suena a esa altura (1–5; 0 = callada). */
export function tocarFuerza(alto, t) {
  if (!puesta) {
    if (alto === LLENA) return
    poner()
  }
  if (puesta.suelta) olvidar()
  if (alto !== puesta.alto) cambiar(alto, t)
}
/** Lo que estaba por venir ya no llega; se queda llena desde ya. */
function olvidar() {
  const t = Tone.immediate()
  for (const { filtro, nivel } of puesta.canales) {
    for (const p of [filtro.gain, nivel.gain]) p.cancelScheduledValues(t)
    nivel.gain.setValueAtTime(1, t)
    filtro.gain.setValueAtTime(0, t)
  }
  clearTimeout(puesta.suelta)
  Object.assign(puesta, { agudos: 0, nivel: 1, alto: LLENA, suelta: null })
}
/** Al parar: cuando se acaben las colas, todo vuelve a sonar como siempre (tocar un paso, otra vista…). */
export function soltarFuerza() {
  if (!puesta || puesta.suelta) return
  puesta.suelta = setTimeout(olvidar, ESPERA * 1000)
}
/** Al salir de la Caja. */
export function quitarFuerza() {
  if (!puesta) return
  clearTimeout(puesta.suelta)
  for (const { filtro, nivel, restaurar } of puesta.canales) {
    restaurar()
    filtro.disconnect()
    nivel.disconnect()
  }
  puesta = null
}
