// EL FILTRO DEL SINTE (P3.3): los biquads del navegador, con las cuentas de theory/filtro.js. Lo usa audio/ondas.js en cada
// nota (y en el tono vivo): cada nota lleva el suyo, así el corte puede seguirla.
import * as Tone from 'tone'
import { corteEn, etapasDe, nivelSalida } from '../theory/filtro.js'

const TIPO = { bajos: 'lowpass', altos: 'highpass', banda: 'bandpass', hueco: 'notch' }
/** En el pasa-bajos y el pasa-altos, el navegador pide la Q en decibeles. */
const qNodo = (tipo, q) => (tipo === 'bajos' || tipo === 'altos' ? 20 * Math.log10(q) : q)

/** Lo que no se puede mover sin cruzar: el tipo y la pendiente. */
export const mismoFiltro = (a, b) => Boolean(a) === Boolean(b) && (!a || ((a.tipo ?? 'bajos') === (b.tipo ?? 'bajos') && (a.pend ?? 12) === (b.pend ?? 12)))

/** El filtro de una onda hacia `destino`: { entrada, ajustar(onda), nota(hz) }. */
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
  salida.gain.value = nivelSalida(onda, hz)
  ;[...nodos, salida].reduce((a, b) => (Tone.connect(a, b), b))
  Tone.connect(salida, destino)
  const mover = () => {
    const t = Tone.immediate()
    const qs = etapasDe(actual.filtro)
    nodos.forEach((n, i) => {
      n.frequency.setTargetAtTime(corteEn(actual.filtro, altura), t, 0.012)
      n.Q.setTargetAtTime(qNodo(tipo, qs[i]), t, 0.012)
    })
    salida.gain.setTargetAtTime(nivelSalida(actual, altura), t, 0.012)
  }
  return {
    entrada: nodos[0],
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
