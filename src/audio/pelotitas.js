// Las pelotitas de Tu jarrón (#/jarron) al chocar: un «clic» de canica, calculado, más agudo o más grave al azar.
import * as Tone from 'tone'
import { startAudio } from './engine.js'

let bufer = null
let salida = null
let listo = false
let ultimo = 0

function calcular(ctx) {
  const n = Math.floor(ctx.sampleRate * 0.09)
  const b = ctx.createBuffer(1, n, ctx.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < n; i++) {
    const t = i / ctx.sampleRate
    const s = (f, c, v) => v * Math.sin(2 * Math.PI * f * t) * Math.exp(-t / c)
    d[i] = Math.min(1, t * 4000) * (s(2150, 0.014, 0.5) + s(3480, 0.009, 0.3) + s(5320, 0.005, 0.2)) * (1 - i / n)
  }
  return b
}

/** Llamar dentro de un gesto: a partir de ahí los choques suenan. */
export function prepararChoques() {
  startAudio()
    .then(() => {
      bufer ??= calcular(Tone.getContext())
      salida ??= new Tone.Gain(0.5).toDestination()
      listo = true
    })
    .catch(() => {})
}

/** Un choque de fuerza 0–1. Muchos a la vez no se amontonan. */
export function sonarChoque(fuerza) {
  const ahora = performance.now()
  if (!listo || ahora - ultimo < 38) return
  ultimo = ahora
  const ctx = Tone.getContext()
  const fuente = ctx.createBufferSource()
  const volumen = ctx.createGain()
  fuente.buffer = bufer
  fuente.playbackRate.value = 0.8 + Math.random() * 0.5
  volumen.gain.value = 0.12 + 0.6 * fuerza
  fuente.connect(volumen)
  Tone.connect(volumen, salida)
  fuente.start(Tone.immediate())
}
