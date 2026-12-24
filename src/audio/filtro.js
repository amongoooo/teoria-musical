// EL FILTRO DEL SINTE (P3.3): los biquads del navegador, con las cuentas de theory/filtro.js. Lo usa audio/ondas.js en cada
// nota (y en el tono vivo): cada nota lleva el suyo, así el corte puede seguirla.
import * as Tone from 'tone'
import { corteEn, etapasDe, nivelSalida } from '../theory/filtro.js'
import { salidaLfo } from '../theory/lfo.js'
import { curvaSalida, salidasMueve } from '../theory/mueve.js'
import { entrar, irse, recorrer } from './envolvente.js'

const TIPO = { bajos: 'lowpass', altos: 'highpass', banda: 'bandpass', hueco: 'notch' }
/** En el pasa-bajos y el pasa-altos, el navegador pide la Q en decibeles. */
const qNodo = (tipo, q) => (tipo === 'bajos' || tipo === 'altos' ? 20 * Math.log10(q) : q)

/** Lo que no se puede mover sin cruzar: el tipo y la pendiente. */
export const mismoFiltro = (a, b) => Boolean(a) === Boolean(b) && (!a || ((a.tipo ?? 'bajos') === (b.tipo ?? 'bajos') && (a.pend ?? 12) === (b.pend ?? 12)))

/** El volumen de salida, quieto (con un filtro que se mueve, donde empieza). */
const quieto = (onda, hz) => (onda.lfo?.filtro ? salidaLfo(onda, hz) : onda.filtro.mueve?.cant ? salidasMueve(onda, hz)[0] : nivelSalida(onda, hz))

/**
 * El filtro de una onda hacia `destino`: { entrada, ajustar(onda), nota(hz) }. Con `filtro.mueve` (P3.5), su envolvente mueve el
 * corte: `recorrer(t, dura)` = una nota entera; `entrar(t)` e `irse(t, dura)` = una tecla. Cada nota se queda con la suya.
 */
export function crearFiltro(onda, hz, destino) {
  const ctx = Tone.getContext()
  let [actual, altura] = [onda, hz]
  const { tipo = 'bajos' } = onda.filtro
  const nodos = etapasDe(onda.filtro).map((q) => {
    const n = ctx.createBiquadFilter()
    n.type = TIPO[tipo]
    n.frequency.value = corteEn(onda.filtro, hz)
    n.Q.value = qNodo(tipo, q)
    return n
  })
  const salida = ctx.createGain()
  salida.gain.value = quieto(onda, hz)
  ;[...nodos, salida].reduce((a, b) => (Tone.connect(a, b), b))
  Tone.connect(salida, destino)
  const mover = () => {
    const t = Tone.immediate()
    const qs = etapasDe(actual.filtro)
    nodos.forEach((n, i) => {
      n.frequency.setTargetAtTime(corteEn(actual.filtro, altura), t, 0.012)
      n.Q.setTargetAtTime(qNodo(tipo, qs[i]), t, 0.012)
    })
    salida.gain.setTargetAtTime(quieto(actual, altura), t, 0.012)
  }
  const { mueve } = onda.filtro
  // En centésimas de semitono: así se suma a las perillas sin estorbarse.
  const mueveCon = (f, ...x) => mueve?.cant && nodos.forEach((n) => f(n.detune, mueve, ...x, mueve.cant * 1200))
  return {
    entrada: nodos[0],
    /** Por donde se mueve el corte (en centésimas de semitono): ahí se suma el LFO (P3.6). */
    detunes: nodos.map((n) => n.detune),
    entrar: (t) => mueveCon(entrar, t),
    irse(t, dura) {
      if (mueve?.cant) nodos.forEach((n) => n.detune.cancelScheduledValues(t))
      mueveCon(irse, t, dura)
    },
    recorrer(t, dura) {
      mueveCon(recorrer, t, dura)
      if (!mueve?.cant || !onda.filtro.igual || onda.lfo?.filtro) return
      const [primero, ...resto] = curvaSalida(onda, hz, dura)
      salida.gain.setValueAtTime(primero[1], t)
      resto.forEach(([x, v]) => salida.gain.linearRampToValueAtTime(v, t + x))
    },
    ajustar(otra) {
      actual = otra
      mover()
    },
    nota(h) {
      altura = h
      mover()
    },
  }
}
