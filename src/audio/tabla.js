// LA WAVETABLE (P3.7) en el navegador, con las cuentas de theory/tabla.js: cada hoja es un oscilador y todos dan la vuelta juntos; la
// posición es una señal, y una curva por hoja dice cuánto suena cada una. Así la mueven la envolvente y el LFO sin escalones.
import * as Tone from 'tone'
import { hojasDe, parcialesHoja, pesos } from '../theory/tabla.js'
import { entrar, irse, recorrer } from './envolvente.js'
import { alLado, deLado } from './lados.js'

/** Puntos de la curva entre dos hojas. */
const FINO = 64
let memoria = { ctx: null }
function guardada(clave, crear) {
  const ctx = Tone.getContext()
  if (memoria.ctx !== ctx) memoria = { ctx }
  return (memoria[clave] ??= crear(ctx))
}
const periodica = (id) =>
  guardada(id, (ctx) => {
    const { re, im } = parcialesHoja(id)
    return ctx.createPeriodicWave(re, im, { disableNormalization: true })
  })
const curvas = {}
function curvasDe(tabla) {
  const lista = hojasDe(tabla.hojas)
  const clave = [...lista, Boolean(tabla.saltos)].join()
  if (!curvas[clave]) {
    const n = (lista.length - 1) * FINO + 1
    const filas = Array.from({ length: n }, (_, j) => pesos(tabla, j / (n - 1)))
    curvas[clave] = lista.map((_, i) => Float32Array.from(filas, (f) => f[i]))
  }
  return curvas[clave]
}
/** Una sola voz, en su nota. */
const SOLA = [{ semis: 0, cents: 0, nivel: 1, fase: 0 }]
/** La señal va de −1 a 1. */
const señal = (p) => 2 * p - 1

/**
 * Una nota de `v.tabla` en `hz` hacia `destino`, sonando desde `t`: { nodos, detunes, posicion, … }. `posicion` = donde se suma el LFO.
 * `recorrer(t, dura)` = una nota entera; `entrar(t)` e `irse(t, dura)` = una tecla.
 * `copias` (una capa del Sintetizador; theory/capas.js → `vocesDe`): [{ semis, cents, nivel, fase, lado }]; cada una lleva todas sus hojas.
 */
export function crearTabla(v, hz, destino, t, copias = SOLA) {
  const ctx = Tone.getContext()
  const { tabla } = v
  const posicion = ctx.createGain()
  const fija = ctx.createConstantSource()
  fija.offset.value = señal(tabla.pos)
  fija.start(t)
  const nodos = [fija]
  Tone.connect(fija, posicion)
  let env = null
  let hondo = null
  if (tabla.mueve) {
    env = ctx.createConstantSource()
    env.offset.value = 0
    hondo = ctx.createGain()
    hondo.gain.value = 2 * tabla.mueve.cant
    Tone.connect(env, hondo)
    Tone.connect(hondo, posicion)
    env.start(t)
    nodos.push(env)
  }
  const forma = curvasDe(tabla)
  const hojas = hojasDe(tabla.hojas).map((id, i) => {
    const cuanto = ctx.createWaveShaper()
    cuanto.curve = forma[i]
    const g = ctx.createGain()
    g.gain.value = 0
    Tone.connect(posicion, cuanto)
    Tone.connect(cuanto, g.gain)
    Tone.connect(g, destino)
    return { onda: periodica(id), g }
  })
  const voces = copias.map((x) => {
    const f = hz * 2 ** (x.semis / 12)
    const osc = []
    const gs = []
    const panes = []
    for (const { onda, g } of hojas) {
      const o = ctx.createOscillator()
      o.setPeriodicWave(onda)
      o.frequency.value = f
      o.detune.value = x.cents
      const suya = ctx.createGain()
      Tone.connect(o, suya)
      const pan = alLado(suya, x.lado, g)
      suya.gain.value = x.nivel * deLado(pan)
      if (pan) panes.push(pan)
      o.start(t + x.fase / f)
      osc.push(o)
      gs.push(suya)
    }
    return { osc, gs, panes, semis: x.semis }
  })
  const osciladores = voces.flatMap((x) => x.osc)
  nodos.push(...osciladores)
  const con = (f, ...x) => env && f(env.offset, tabla.mueve, ...x, 1)
  return {
    nodos,
    voces,
    detunes: osciladores.map((o) => o.detune),
    posicion,
    entrar: (cuando) => con(entrar, cuando),
    irse(cuando, dura) {
      env?.offset.cancelScheduledValues(cuando)
      con(irse, cuando, dura)
    },
    recorrer: (cuando, dura) => con(recorrer, cuando, dura),
    /** Mueve la posición y la cantidad de lo que está sonando; otras hojas entran con la siguiente nota. */
    ajustar({ tabla: otra }) {
      const ya = Tone.immediate()
      fija.offset.setTargetAtTime(señal(otra.pos), ya, 0.015)
      hondo?.gain.setTargetAtTime(2 * (otra.mueve?.cant ?? 0), ya, 0.015)
    },
  }
}
