// EL CLIMA (P5.4, theory/clima.js): una frase que se toca nota por nota, así que el tempo, el modo o el brillo cambian en la nota que sigue, sin
// cortarla. `tocarPaso` toca una corchea (también desde el contenido: eventos con `inst: 'clima'`); `bucleClima` la repite leyendo los ajustes en vivo.
import * as Tone from 'tone'
import { PASOS, corchea, notasPaso, timbre } from '../theory/clima.js'
import { soloCanales } from './canales.js'
import { quitarCadenas } from './efectos.js'
import { latenciaAudio, programar, tiempoAudio } from './engine.js'

const VOLUMEN = 0.62
/** Con cuánta anticipación se escribe cada corchea (s): lo que tarda en oírse un cambio. */
const ANTES = 0.14
const hz = (m) => 440 * 2 ** ((m - 69) / 12)

let ruido = null
function soplo(c) {
  if (ruido?.sampleRate === c.sampleRate) return ruido
  ruido = c.createBuffer(1, c.sampleRate, c.sampleRate)
  const d = ruido.getChannelData(0)
  let s = 7
  for (let i = 0; i < d.length; i++) {
    s = (s * 16807) % 2147483647
    d[i] = s / 1073741823.5 - 1
  }
  return ruido
}

/** La salida de una reproducción; al parar se apaga entera. */
let salida = null
function salidaDe() {
  const c = Tone.getContext()
  if (salida?.c === c) return salida.g
  const g = new Tone.Gain(VOLUMEN).toDestination()
  const techo = c.createDynamicsCompressor()
  techo.threshold.value = -4
  techo.ratio.value = 12
  techo.attack.value = 0.002
  techo.release.value = 0.1
  Tone.connect(techo, g)
  salida = { c, g: techo, fin: g }
  return techo
}
/** Calla lo que esté sonando (lo llama `releaseAll` de engine.js). */
export function callarClima() {
  if (!salida) return
  const { g, fin, c } = salida
  salida = null
  if (c !== Tone.getContext()) return
  fin.gain.setTargetAtTime(0, Tone.immediate(), 0.015)
  setTimeout(() => {
    g.disconnect()
    fin.dispose()
  }, 250)
}

/** Lo que empieza en la corchea `paso`, en el instante `t`. `dura` = lo más que puede durar una nota (corcheas), si la frase se corta. */
export function tocarPaso({ paso, ajuste, dura: tope = 4 }, t) {
  const c = Tone.getContext()
  const fin = salidaDe()
  const oc = corchea(ajuste)
  const { corte, vol, dura, ataque, cola, bateria, hats } = timbre(ajuste)
  const nota = (m, corcheas, v, tipo, tapa, cents = [0]) => {
    const [g, f] = [c.createGain(), c.createBiquadFilter()]
    const largo = Math.max(0.05, Math.min(corcheas, tope) * oc * dura)
    f.type = 'lowpass'
    f.frequency.value = tapa
    f.connect(g)
    g.connect(fin)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v * vol, t + Math.min(ataque, largo * 0.6))
    g.gain.setValueAtTime(v * vol, t + largo)
    g.gain.setTargetAtTime(0, t + largo, cola)
    for (const k of cents) {
      const o = c.createOscillator()
      o.type = tipo
      o.frequency.value = hz(m)
      o.detune.value = k
      o.connect(f)
      o.start(t)
      o.stop(t + largo + cola * 8)
    }
  }
  const { melodia, acorde, bajo } = notasPaso(paso, ajuste)
  if (melodia) nota(melodia.midis[0], melodia.dura, 0.13, 'sawtooth', corte * 1.6, [-5, 5])
  if (acorde) for (const m of acorde.midis) nota(m, acorde.dura, 0.045, 'sawtooth', corte, [-7, 7])
  if (bajo) nota(bajo.midis[0], bajo.dura, 0.2, 'triangle', 700)
  const p = paso % 8
  if (p % 2 === 0) {
    const [o, g] = [c.createOscillator(), c.createGain()]
    o.frequency.setValueAtTime(130, t)
    o.frequency.setTargetAtTime(48, t, 0.02)
    g.gain.setValueAtTime(0.55 * bateria, t)
    g.gain.setTargetAtTime(0, t + 0.04, 0.05)
    o.connect(g)
    g.connect(fin)
    o.start(t)
    o.stop(t + 0.5)
  }
  const [b, f, g] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()]
  b.buffer = soplo(c)
  f.type = 'bandpass'
  f.frequency.value = hats
  g.gain.setValueAtTime((p % 2 ? 0.16 : 0.08) * bateria, t)
  g.gain.setTargetAtTime(0, t + 0.004, 0.02)
  b.connect(f)
  f.connect(g)
  g.connect(fin)
  b.start(t)
  b.stop(t + 0.2)
  return oc
}

/**
 * La frase en bucle, como LA reproducción del momento; `ajustes()` se lee en cada corchea. `alCuadro(dt, paso)` en cada cuadro (dt = ms que ya se
 * oyeron; paso = la corchea que se oye). Devuelve { parar }.
 */
export function bucleClima({ ajustes, alCuadro, alParar }) {
  quitarCadenas()
  soloCanales(null)
  let vivo = true
  let cuadro = 0
  let reloj = 0
  const sesion = programar([{ t: 0, nota: [], duracion: 86400 }], {
    alParar: () => {
      if (!vivo) return
      vivo = false
      clearInterval(reloj)
      cancelAnimationFrame(cuadro)
      alParar?.()
    },
  })
  const t0 = Tone.immediate() + 0.08
  const sigue = { t: t0, paso: 0 }
  /** Las que ya se escribieron y aún no se oyen. */
  const cola = []
  const llenar = () => {
    const ya = Tone.immediate()
    // Tras un rato dormido (la pantalla apagada), sigue desde ahora.
    if (sigue.t < ya) sigue.t = ya + 0.05
    while (sigue.t < ya + ANTES) {
      cola.push({ ...sigue })
      sigue.t += tocarPaso({ paso: sigue.paso, ajuste: ajustes() }, sigue.t)
      sigue.paso = (sigue.paso + 1) % PASOS
    }
  }
  llenar()
  reloj = setInterval(llenar, 30)
  let antes = performance.now()
  let paso = null
  const late = () => {
    if (!vivo) return
    const ya = tiempoAudio() - latenciaAudio()
    while (cola.length && cola[0].t <= ya) paso = cola.shift().paso
    const ms = performance.now()
    alCuadro?.(ya < t0 ? 0 : Math.min(100, ms - antes), paso)
    antes = ms
    cuadro = requestAnimationFrame(late)
  }
  cuadro = requestAnimationFrame(late)
  return { parar: sesion.parar }
}
