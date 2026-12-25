// LA FM (P3.8) en el navegador, con las cuentas de theory/fm.js. Cada pareja es un seno que pasa por un retraso de una vuelta exacta; la
// otra onda mueve ese retraso, y así mueve su fase. La cantidad es una señal (fija + envolvente) y una curva iguala el volumen.
import * as Tone from 'tone'
import { HONDO_FM, VIBRATO, cantTope, energiaFm, mueveDe, repartoFm } from '../theory/fm.js'
import { canal } from './canales.js'
import { programar } from './engine.js'
import { entrar, irse, recorrer } from './envolvente.js'
import { alLado, deLado } from './lados.js'

/** Las curvas reciben la cantidad (0–1) en la mitad derecha de su entrada (−1…1). */
const FINO = 64
const igualadas = {}
/** El volumen de cada cantidad: un seno solo tiene RMS 1. */
function curvaIgual(r) {
  igualadas[r] ??= Float32Array.from({ length: 2 * FINO + 1 }, (_, i) => Math.SQRT2 / energiaFm(r, Math.max(0, i / FINO - 1)))
  return igualadas[r]
}
const curvaCant = (tope) => Float32Array.from({ length: 4 * FINO + 1 }, (_, i) => Math.max(0, Math.min(tope, i / (2 * FINO) - 1)))

/** Lo más que se mueve una nota (centésimas): la caída entera y un glide de dos octavas. */
const LEJOS = 7200
const curvaVuelta = Float32Array.from({ length: 2049 }, (_, i) => 2 ** ((-LEJOS / 1200) * (i / 1024 - 1)))

/** Una sola voz, en su nota. */
const SOLA = [{ cents: 0, nivel: 1, fase: 0 }]

/**
 * Una pareja `p` = { r, cant, vol } en `hz`, con la envolvente `mueve` en su cantidad. `copias` (una capa del Sintetizador;
 * theory/capas.js → `vocesDe`): [{ cents, nivel, fase, lado }]; cada una lleva sus dos ondas y comparten la cantidad.
 * `sube` (audio/altura.js) = la señal que mueve la nota: el retraso es de una vuelta, así que se acorta con ella.
 */
function crearPareja(p, mueve, hz, destino, t, copias = SOLA, sube = null) {
  const ctx = Tone.getContext()
  const nodo = (tipo, ...a) => ctx[`create${tipo}`](...a)
  const cantidad = nodo('Gain')
  const fija = nodo('ConstantSource')
  fija.offset.value = p.cant
  Tone.connect(fija, cantidad)
  const env = nodo('ConstantSource')
  env.offset.value = 0
  const hondo = nodo('Gain')
  hondo.gain.value = mueve?.cant ?? 0
  Tone.connect(env, hondo)
  Tone.connect(hondo, cantidad)

  const parejo = nodo('Gain')
  parejo.gain.value = 0
  const suVolumen = nodo('Gain')
  suVolumen.gain.value = p.vol ? 0 : 1
  Tone.connect(parejo, suVolumen)
  Tone.connect(suVolumen, destino)
  let vuelta = null // cuánto dura la vuelta de ahora frente a la de su nota
  if (sube) {
    const chica = nodo('Gain')
    chica.gain.value = 1 / LEJOS
    vuelta = nodo('WaveShaper')
    vuelta.curve = curvaVuelta
    Tone.connect(sube, chica)
    Tone.connect(chica, vuelta)
  }
  // El LFO mueve la altura de las dos ondas a la vez: también la de una que entre después.
  const altura = nodo('Gain')
  const voces = copias.map((x) => {
    const suena = nodo('Oscillator')
    suena.frequency.value = hz
    suena.detune.value = x.cents
    const retraso = nodo('Delay', 1)
    retraso.delayTime.value = vuelta ? 0 : 1 / hz
    if (vuelta) {
      const una = nodo('Gain')
      una.gain.value = 1 / hz
      Tone.connect(vuelta, una)
      Tone.connect(una, retraso.delayTime)
    }
    const nivel = nodo('Gain')
    Tone.connect(altura, suena.detune)
    Tone.connect(suena, retraso)
    Tone.connect(retraso, nivel)
    const pan = alLado(nivel, x.lado, parejo)
    nivel.gain.value = x.nivel * deLado(pan)
    return { suena, retraso, nivel, pan, cents: x.cents, desde: t + x.fase / hz }
  })

  let fin = null
  let r = p.r
  const mueven = [] // las de ahora y las que se están yendo
  /** Las que mueven, con su cantidad y su volumen parejo. Al cambiar de proporción entran otras: una curva solo se puede poner una vez. */
  const poner = (cuando, entra) => {
    const topada = nodo('WaveShaper')
    topada.curve = curvaCant(cantTope(r, hz))
    Tone.connect(cantidad, topada)
    const escala = nodo('Gain')
    escala.gain.value = -HONDO_FM / (2 * Math.PI * hz)
    Tone.connect(topada, escala)
    let honda = escala
    if (vuelta) {
      honda = nodo('Gain')
      honda.gain.value = 0
      Tone.connect(vuelta, honda.gain)
      Tone.connect(escala, honda)
    }
    const igual = nodo('WaveShaper')
    igual.curve = curvaIgual(r)
    Tone.connect(topada, igual)
    const puerta = (de, a) => {
      const g = nodo('Gain')
      g.gain.value = entra ? 0 : 1
      if (entra) {
        g.gain.setValueAtTime(0, cuando)
        g.gain.linearRampToValueAtTime(1, cuando + entra)
      }
      Tone.connect(de, g)
      Tone.connect(g, a)
      return g
    }
    const puertas = [puerta(igual, parejo.gain)]
    const osc = voces.map((x) => {
      const o = nodo('Oscillator')
      o.frequency.value = hz * r
      o.detune.value = x.cents
      Tone.connect(altura, o.detune)
      const suya = nodo('Gain')
      suya.gain.value = 0
      Tone.connect(honda, suya.gain)
      Tone.connect(o, suya)
      puertas.push(puerta(suya, x.retraso.delayTime))
      o.start(cuando + x.desde - t)
      if (fin !== null) o.stop(Math.max(fin, cuando + x.desde - t + 0.01))
      return o
    })
    osc.at(-1).onended = () => {
      puertas.forEach((g) => g.disconnect())
      cantidad.disconnect(topada)
    }
    mueven.push({ osc, puertas })
  }
  poner(t)
  fija.start(t)
  env.start(t)
  voces.forEach((x) => x.suena.start(x.desde))
  const con = (f, ...a) => {
    if (mueve) f(env.offset, mueve, ...a, 1)
    if (p.vol) f(suVolumen.gain, p.vol, ...a, 1)
  }
  return {
    /** Las que se oyen van al final: con la última se acaba la nota. */
    nodos: [
      {
        stop(cuando) {
          fin = cuando
          mueven.forEach(({ osc }) => osc.forEach((o) => o.stop(cuando)))
        },
      },
      fija,
      env,
      ...voces.map((x) => x.suena),
    ],
    altura,
    entrar: (cuando) => con(entrar, cuando),
    irse(cuando, dura) {
      env.offset.cancelScheduledValues(cuando)
      suVolumen.gain.cancelScheduledValues(cuando)
      con(irse, cuando, dura)
    },
    recorrer: (cuando, dura) => con(recorrer, cuando, dura),
    ajustar(otra, suEnv, copiasNuevas) {
      const ya = Tone.immediate()
      fija.offset.setTargetAtTime(otra.cant, ya, 0.015)
      hondo.gain.setTargetAtTime(suEnv?.cant ?? 0, ya, 0.015)
      copiasNuevas.forEach(({ cents, nivel, lado }, i) => {
        const x = voces[i]
        x.nivel.gain.setTargetAtTime(nivel * deLado(x.pan), ya, 0.015)
        x.pan?.pan.setTargetAtTime(lado, ya, 0.015)
        if (cents === x.cents) return
        x.cents = cents
        for (const o of [x.suena, ...mueven.map((y) => y.osc[i])]) o.detune.setTargetAtTime(cents, ya, 0.008)
      })
      if (otra.r === r) return
      r = otra.r
      // La nueva entra cuando la nota empieza una vuelta: el timbre depende de que arranquen juntas.
      const cuando = t + Math.ceil(Math.max(0, ya + 0.02 - t) * hz) / hz
      for (const { osc, puertas } of mueven.splice(0)) {
        for (const { gain } of puertas) {
          gain.cancelScheduledValues(ya)
          gain.setValueAtTime(1, cuando)
          gain.linearRampToValueAtTime(0, cuando + 0.01)
        }
        osc.forEach((o) => o.stop(cuando + 0.02))
      }
      poner(cuando, 0.01)
    },
  }
}

/** Varias parejas de la misma nota, tratadas como una sola cosa. */
function juntas(lista) {
  const cada = (f) => (...a) => lista.forEach((x) => x[f](...a))
  return { nodos: lista.flatMap((x) => x.nodos), detunes: lista.map((x) => x.altura), entrar: cada('entrar'), irse: cada('irse'), recorrer: cada('recorrer') }
}

/** Una nota de `v.fm` en `hz` hacia `destino`, sonando desde `t` (como audio/tabla.js). */
export function crearFm(v, hz, destino, t, sube) {
  const copias = (fm) => fm.parejas.map((p) => [{ cents: 0, nivel: p.nivel * repartoFm(fm.parejas), fase: 0 }])
  const suyas = copias(v.fm)
  const lista = v.fm.parejas.map((p, i) => crearPareja(p, mueveDe(v.fm, p), hz, destino, t, suyas[i], sube))
  return {
    ...juntas(lista),
    /** Proporción, cantidad y volumen de lo que está sonando; la forma de las envolventes entra con la siguiente nota. */
    ajustar({ fm }) {
      const otras = copias(fm)
      lista.forEach((x, i) => fm.parejas[i] && x.ajustar(fm.parejas[i], mueveDe(fm, fm.parejas[i]), otras[i]))
    },
  }
}

/** Las capas de un sonido que son una pareja (Sintetizador): `copiasDe(i)` = las voces de la capa `i`. null = ninguna lo es. */
export function crearCapasFm(capas, copiasDe, hz, destino, t, sube) {
  const lista = capas.map((c, i) => (c.fm ? crearPareja(c.fm, c.fm.mueve, hz * 2 ** (c.octava ?? 0), destino, t, copiasDe(i), sube) : null))
  const parejas = lista.filter(Boolean)
  if (!parejas.length) return null
  return {
    ...juntas(parejas),
    ajustar: (otras, copiasNuevas) => lista.forEach((x, i) => x?.ajustar(otras[i].fm, otras[i].fm.mueve, copiasNuevas(i))),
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
