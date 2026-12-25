// EL LFO (P3.6) en el navegador, con las cuentas de theory/lfo.js. Cada nota lleva el suyo: una vuelta grabada en un búfer que se
// repite, así su fase es exacta (lo que se dibuja es lo que suena) y puede ir por nota o por su cuenta.
import * as Tone from 'tone'
import { SUELTA_LFO, aLosLados, entrada, haciaArriba, vuelta } from '../theory/lfo.js'

/** Muestras de una vuelta. */
const N = 4096
/** Lo que tarda en cruzar a otra velocidad o forma (constante de tiempo, s). */
const CRUCE = 0.01

let memoria = { ctx: null }
function vueltaDe(forma, lados) {
  const ctx = Tone.getContext()
  if (memoria.ctx !== ctx) memoria = { ctx }
  const clave = forma + lados
  if (!memoria[clave]) {
    const b = ctx.createBuffer(1, N, ctx.sampleRate)
    const d = b.getChannelData(0)
    for (let i = 0; i < N; i++) d[i] = (lados ? aLosLados : haciaArriba)(forma, i / N)
    memoria[clave] = b
  }
  return memoria[clave]
}

let origen = 0
/** Cuándo empezó el loop: de ahí cuenta el LFO que va por su cuenta. */
export const fijarOrigenLfo = (t) => (origen = t)
/** En qué parte de la vuelta encuentra a una nota que empieza en `t` (tiempo de audio). */
export const faseLfo = (l, t) => (l.porNota === false ? vuelta((t - origen) * l.hz) : 0)

const HONDO = [
  ['filtro', 0, (x) => x * 1200],
  ['altura', 1, (x) => x * 100],
  ['volumen', 0, (x) => -x],
  // La posición de una wavetable (P3.7) es una señal de −1 a 1.
  ['tabla', 0, (x) => 2 * x],
]

/**
 * El LFO de una nota que empieza en `t`. `a` = { filtro, altura, volumen, tabla }: listas de parámetros (o nodos) a los que se suma
 * (centésimas de semitono, centésimas, ganancia y posición). Devuelve { ajustar(lfo), parar(t) }.
 */
export function crearLfo(l, t, a) {
  const ctx = Tone.getContext()
  let actual = l
  let fin = null
  let vivas = []
  const E = [0, 1].map(() => ctx.createGain())
  const hondo = HONDO.map(([destino, lados, f]) => {
    const g = ctx.createGain()
    g.gain.value = f(l[destino] ?? 0)
    Tone.connect(E[lados], g)
    a[destino]?.forEach((p) => Tone.connect(g, p))
    return { g, destino, f }
  })
  /** Con `tramos` (P3.10), en cada uno vuelve a entrar: quedan puestos desde el principio. */
  const porTramos = (entra, tramos) =>
    E.forEach(({ gain }) =>
      tramos.forEach(([de, a]) => {
        const llega = Math.min(a, de + entra)
        const alto = entrada({ entra }, a - de)
        gain.setValueAtTime(0, t + de)
        gain.setValueAtTime(0, t + de + Math.min(entra / 2, a - de))
        gain.linearRampToValueAtTime(alto, t + llega + 0.001)
        gain.setValueAtTime(alto, t + a + 0.001)
        gain.linearRampToValueAtTime(0, t + a + SUELTA_LFO)
      }),
    )
  /** Lo que falta de la entrada desde `ya`. */
  const entrarDesde = (ya) => {
    const { entra = 0, tramos } = actual
    if (tramos) return porTramos(entra, tramos)
    E.forEach(({ gain }) => {
      if (entra < 0.02) return
      if (ya < t + entra / 2) gain.setValueAtTime(0, t + entra / 2)
      if (ya < t + entra) gain.linearRampToValueAtTime(1, t + entra)
    })
  }
  E.forEach(({ gain }) => gain.setValueAtTime(entrada(l, 0), t))
  entrarDesde(t)

  const girar = (ya, cruza) => {
    const viejas = vivas
    vivas = [0, 1].map((lados) => {
      const nodo = ctx.createBufferSource()
      nodo.buffer = vueltaDe(actual.forma, Boolean(lados))
      nodo.loop = true
      nodo.playbackRate.value = (actual.hz * N) / ctx.sampleRate
      const g = ctx.createGain()
      Tone.connect(nodo, g)
      Tone.connect(g, E[lados])
      if (cruza) {
        g.gain.value = 0
        g.gain.setValueAtTime(0, ya)
        g.gain.setTargetAtTime(1, ya, CRUCE)
      }
      nodo.start(ya, (vuelta(faseLfo(actual, t) + (ya - t) * actual.hz) * N) / ctx.sampleRate)
      if (fin !== null) nodo.stop(Math.max(ya, fin))
      return { nodo, g }
    })
    viejas.forEach(({ nodo, g }) => {
      g.gain.cancelAndHoldAtTime(ya)
      g.gain.setTargetAtTime(0, ya, CRUCE)
      nodo.stop(ya + CRUCE * 8)
    })
  }
  girar(t, false)

  return {
    /** Sin cortar: la cantidad se desliza; otra velocidad o forma se cruza con la de antes, ya en su lugar de la vuelta. */
    ajustar(otro) {
      const antes = actual
      const ahora = Tone.immediate()
      actual = { ...antes, ...(otro ?? { filtro: 0, altura: 0, volumen: 0, tabla: 0 }) }
      hondo.forEach(({ g, destino, f }) => g.gain.setTargetAtTime(f(actual[destino] ?? 0), Math.max(t, ahora), 0.015))
      const ya = Math.max(ahora, t)
      if (antes.hz !== actual.hz || antes.forma !== actual.forma || antes.porNota !== actual.porNota) girar(ya, true)
      if (antes.entra !== actual.entra && !actual.tramos) {
        E.forEach(({ gain }) => {
          gain.cancelScheduledValues(ya)
          gain.setValueAtTime(entrada(antes, ya - t), ya)
          gain.linearRampToValueAtTime(entrada(actual, ya + 0.02 - t), ya + 0.02)
        })
        entrarDesde(ya + 0.02)
      }
    },
    parar(cuando) {
      fin = cuando
      vivas.forEach(({ nodo }) => nodo.stop(cuando))
    },
  }
}
