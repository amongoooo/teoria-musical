// LA FM (P3.8) en el navegador, con las cuentas de theory/fm.js. Cada pareja es un seno que pasa por un retraso de una vuelta exacta; la
// otra onda mueve ese retraso, y así mueve su fase. La cantidad es una señal (fija + envolvente) y una curva iguala el volumen.
import * as Tone from 'tone'
import { HONDO_FM, VIBRATO, cantTope, energiaFm, mueveDe, repartoFm } from '../theory/fm.js'
import { canal } from './canales.js'
import { programar } from './engine.js'
import { entrar, irse, recorrer } from './envolvente.js'

/** Las curvas reciben la cantidad (0–1) en la mitad derecha de su entrada (−1…1). */
const FINO = 64
const igualadas = {}
/** El volumen de cada cantidad: un seno solo tiene RMS 1. */
function curvaIgual(r) {
  igualadas[r] ??= Float32Array.from({ length: 2 * FINO + 1 }, (_, i) => Math.SQRT2 / energiaFm(r, Math.max(0, i / FINO - 1)))
  return igualadas[r]
}
const curvaCant = (tope) => Float32Array.from({ length: 4 * FINO + 1 }, (_, i) => Math.max(0, Math.min(tope, i / (2 * FINO) - 1)))

function crearPareja(p, fm, hz, destino, t) {
  const ctx = Tone.getContext()
  const mueve = mueveDe(fm, p)
  const nodo = (tipo, ...a) => ctx[`create${tipo}`](...a)
  const suena = nodo('Oscillator')
  suena.frequency.value = hz
  const retraso = nodo('Delay', 1)
  retraso.delayTime.value = 1 / hz
  const cantidad = nodo('Gain')
  const fija = nodo('ConstantSource')
  fija.offset.value = p.cant
  Tone.connect(fija, cantidad)
  const env = nodo('ConstantSource')
  env.offset.value = 0
  Tone.connect(env, cantidad)

  const parejo = nodo('Gain')
  parejo.gain.value = 0
  const suVolumen = nodo('Gain')
  suVolumen.gain.value = p.vol ? 0 : 1
  const nivel = nodo('Gain')
  nivel.gain.value = p.nivel * repartoFm(fm.parejas)
  Tone.connect(suena, retraso)
  Tone.connect(retraso, parejo)
  Tone.connect(parejo, suVolumen)
  Tone.connect(suVolumen, nivel)
  Tone.connect(nivel, destino)

  let fin = null
  let r = p.r
  const mueven = [] // la de ahora y las que se están yendo
  /** La que mueve, con su cantidad y su volumen parejo. Al cambiar de proporción entra otra: una curva solo se puede poner una vez. */
  const poner = (cuando, entra) => {
    const o = nodo('Oscillator')
    o.frequency.value = hz * r
    const topada = nodo('WaveShaper')
    topada.curve = curvaCant(cantTope(r, hz))
    const escala = nodo('Gain')
    escala.gain.value = -HONDO_FM / (2 * Math.PI * hz)
    const honda = nodo('Gain')
    honda.gain.value = 0
    Tone.connect(cantidad, topada)
    Tone.connect(topada, escala)
    Tone.connect(escala, honda.gain)
    Tone.connect(o, honda)
    const igual = nodo('WaveShaper')
    igual.curve = curvaIgual(r)
    Tone.connect(topada, igual)
    const puertas = [
      [honda, retraso.delayTime],
      [igual, parejo.gain],
    ].map(([de, a]) => {
      const g = nodo('Gain')
      g.gain.value = entra ? 0 : 1
      if (entra) {
        g.gain.setValueAtTime(0, cuando)
        g.gain.linearRampToValueAtTime(1, cuando + entra)
      }
      Tone.connect(de, g)
      Tone.connect(g, a)
      return g
    })
    o.onended = () => puertas.forEach((g) => g.disconnect())
    o.start(cuando)
    if (fin !== null) o.stop(Math.max(fin, cuando + 0.01))
    mueven.push({ o, puertas })
  }
  poner(t)
  for (const x of [fija, env, suena]) x.start(t)
  const con = (f, ...a) => {
    if (mueve) f(env.offset, mueve, ...a, mueve.cant)
    if (p.vol) f(suVolumen.gain, p.vol, ...a, 1)
  }
  return {
    nodos: [
      {
        stop(cuando) {
          fin = cuando
          mueven.forEach(({ o }) => o.stop(cuando))
        },
      },
      fija,
      env,
      suena,
    ],
    detunes: [suena.detune, mueven[0].o.detune],
    entrar: (cuando) => con(entrar, cuando),
    irse(cuando, dura) {
      env.offset.cancelScheduledValues(cuando)
      suVolumen.gain.cancelScheduledValues(cuando)
      con(irse, cuando, dura)
    },
    recorrer: (cuando, dura) => con(recorrer, cuando, dura),
    ajustar(otra, reparto) {
      const ya = Tone.immediate()
      fija.offset.setTargetAtTime(otra.cant, ya, 0.015)
      nivel.gain.setTargetAtTime(otra.nivel * reparto, ya, 0.015)
      if (otra.r === r) return
      r = otra.r
      // La nueva entra cuando la nota empieza una vuelta: el timbre depende de que arranquen juntas.
      const cuando = t + Math.ceil(Math.max(0, ya + 0.02 - t) * hz) / hz
      for (const { o, puertas } of mueven.splice(0)) {
        for (const { gain } of puertas) {
          gain.cancelScheduledValues(ya)
          gain.setValueAtTime(1, cuando)
          gain.linearRampToValueAtTime(0, cuando + 0.01)
        }
        o.stop(cuando + 0.02)
      }
      poner(cuando, 0.01)
    },
  }
}

/** Una nota de `v.fm` en `hz` hacia `destino`, sonando desde `t` (como audio/tabla.js). */
export function crearFm(v, hz, destino, t) {
  const lista = v.fm.parejas.map((p) => crearPareja(p, v.fm, hz, destino, t))
  const cada = (f) => (...a) => lista.forEach((x) => x[f](...a))
  return {
    nodos: lista.flatMap((x) => x.nodos),
    detunes: lista.flatMap((x) => x.detunes),
    entrar: cada('entrar'),
    irse: cada('irse'),
    recorrer: cada('recorrer'),
    /** Proporción, cantidad y volumen de lo que está sonando; las envolventes entran con la siguiente nota. */
    ajustar({ fm }) {
      const reparto = repartoFm(fm.parejas)
      lista.forEach((x, i) => fm.parejas[i] && x.ajustar(fm.parejas[i], reparto))
    },
  }
}

/** L28: una nota con un vibrato que se acelera (aquí sí se mueve la altura). LA reproducción del momento. { cambiar(hz), parar() } */
export function vibratoVivo(hz, { alParar } = {}) {
  const ctx = Tone.getContext()
  const [suena, mueve, hondo, g] = [ctx.createOscillator(), ctx.createOscillator(), ctx.createGain(), new Tone.Gain(0)]
  suena.frequency.value = VIBRATO.hz
  mueve.frequency.value = hz
  hondo.gain.value = VIBRATO.hondo
  Tone.connect(mueve, hondo)
  Tone.connect(hondo, suena.frequency)
  Tone.connect(suena, g)
  Tone.connect(g, canal('melodia'))
  let vivo = true
  const sesion = programar([{ t: 0, nota: [], duracion: 86400 }], {
    alParar: () => {
      if (!vivo) return
      vivo = false
      const ya = Tone.immediate()
      g.gain.cancelAndHoldAtTime(ya)
      g.gain.linearRampToValueAtTime(0, ya + 0.03)
      suena.stop(ya + 0.04)
      mueve.stop(ya + 0.04)
      suena.onended = () => g.dispose()
      alParar?.()
    },
  })
  const t = Tone.immediate()
  suena.start(t)
  mueve.start(t)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.2, t + 0.03)
  return {
    cambiar(otro) {
      if (vivo) mueve.frequency.setTargetAtTime(otro, Tone.immediate(), 0.02)
    },
    parar: sesion.parar,
  }
}
