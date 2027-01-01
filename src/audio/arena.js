// La arena que cae en el jarrón (#/jarron): un siseo suave de segundo y medio, con granitos que se oyen sueltos.
import * as Tone from 'tone'
import { startAudio } from './engine.js'

let bufer = null
let salida = null

function calcular(ctx, segundos = 1.5) {
  const n = Math.floor(ctx.sampleRate * segundos)
  const b = ctx.createBuffer(1, n, ctx.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < n; i++) {
    const t = i / n
    d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.02 ? 1 : 0.25) * Math.min(1, t * 12) * (1 - t) ** 1.2
  }
  return b
}

/** Llamar dentro de un gesto. */
export function sonarArena() {
  startAudio()
    .then(() => {
      const ctx = Tone.getContext()
      bufer ??= calcular(ctx)
      salida ??= new Tone.Gain(0.22).toDestination()
      const fuente = ctx.createBufferSource()
      const filtro = ctx.createBiquadFilter()
      fuente.buffer = bufer
      filtro.type = 'bandpass'
      filtro.frequency.value = 5200
      filtro.Q.value = 0.6
      fuente.connect(filtro)
      Tone.connect(filtro, salida)
      fuente.start(Tone.immediate())
    })
    .catch(() => {})
}
