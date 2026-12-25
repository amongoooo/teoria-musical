// LA BATERÍA QUE SE MOLDEA (P4.3 «Mezclar la batería»; propuesta aprobada: https://claude.ai/artifact/V5dY5qkyF4PobZXUH9u8Cq): un bombo, una caja y unos
// hats a los que se les decide el golpe, la cola y el tono. Un evento con `inst: 'golpe'` y su `forma` suena aquí; los golpes de
// siempre (audio/bateria.js) no cambian. Cada uno son dos partes calculadas: el cuerpo, sin apagarse (su cola la pone la envolvente),
// y el chasquido del principio.
import * as Tone from 'tone'
import { callarHatAbierto } from './bateria.js'
import { canal } from './canales.js'

const SR = 44100
const TAU = 2 * Math.PI
/** Un poco más que la cola más larga con el tono más agudo. */
const LARGO = 1.35
/** La cola termina 30 dB abajo. */
const CAE = 10 ** (-30 / 20)

function ruido() {
  let semilla = 77
  return () => {
    semilla = (semilla * 16807) % 2147483647
    return semilla / 1073741823.5 - 1
  }
}
const llenar = (seg, f) => Float32Array.from({ length: Math.round(seg * SR) }, (_, i) => f(i / SR))
/** Ruido sin graves: cuanto más `k`, más agudo. */
const agudo = (azar, k) => {
  let antes = 0
  return () => {
    const r = azar()
    const y = r - k * antes
    antes = r
    return y
  }
}
const apagado = (azar, k) => {
  let l = 0
  return () => (l += k * (azar() - l))
}
/** El tono del bombo (Hz) cuando ya cayó. */
export const HZ_BOMBO = 48

const HACER = {
  kick: () => {
    const azar = ruido()
    return [
      llenar(LARGO, (t) => 0.62 * Math.sin(TAU * (HZ_BOMBO * t + 5.5 * (1 - Math.exp(-t / 0.028))))),
      llenar(0.06, (t) => 0.75 * (0.5 * azar() + 0.5 * Math.sin(TAU * 1900 * t)) * Math.exp(-t / 0.006)),
    ]
  },
  snare: () => {
    const [cuerpo, chasquido] = [apagado(ruido(), 0.45), agudo(ruido(), 0.6)]
    return [
      llenar(LARGO, (t) => 0.34 * cuerpo() + 0.2 * Math.sin(TAU * 190 * t) * Math.exp(-t / 0.09)),
      llenar(0.06, (t) => 0.75 * chasquido() * Math.exp(-t / 0.009)),
    ]
  },
  hat: () => {
    const [cuerpo, chasquido] = [agudo(ruido(), 1), agudo(ruido(), 1)]
    return [llenar(LARGO, () => 0.055 * cuerpo()), llenar(0.03, (t) => 0.16 * chasquido() * Math.exp(-t / 0.004))]
  },
}
/**
 * LOS GOLPES DE LA CAJA DE RITMOS (P4.3, 2.ª entrega): los de audio/bateria.js, calculados sin apagarse, para poder alargarlos. En su
 * sitio (golpe al 50 % y la cola de `GOLPES_CAJA`, theory/kit.js) suenan como los de siempre. [cuerpo, chasquido, canal].
 */
const VOL = (db) => 10 ** (db / 20)
/** Un tono que cae desde `veces` más arriba en `cae` s (el MembraneSynth de Tone). */
const membrana = (hz, veces, cae) => (t) => {
  const k = Math.log(veces) / cae
  const vueltas = t < cae ? (hz * veces * (1 - Math.exp(-k * t))) / k : (hz * veces * (1 - 1 / veces)) / k + hz * (t - cae)
  return Math.sin(TAU * vueltas)
}
/** Un filtro de segundo orden, como el del navegador. Lo que entra, muestra a muestra. */
function biquad(modo, hz, Q, entra) {
  const w = (TAU * hz) / SR
  // En el pasa-altos, la Q del navegador va en dB.
  const alfa = Math.sin(w) / (2 * (modo === 'highpass' ? 10 ** (Q / 20) : Q))
  const c = Math.cos(w)
  const [b0, b1, b2] = modo === 'highpass' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [alfa, 0, -alfa]
  let [x1, x2, y1, y2] = [0, 0, 0, 0]
  return (t) => {
    const x = entra(t)
    const y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - alfa) * y2) / (1 + alfa)
    ;[x2, x1, y2, y1] = [x1, x, y1, y]
    return y
  }
}
const cuadrada = (hz) => (t) => (Math.sin(TAU * hz * t) >= 0 ? 1 : -1)
const [clic, chasca, brilla] = [() => HACER.kick()[1], () => HACER.snare()[1], () => HACER.hat()[1]]
const HACER_CAJA = {
  kick: () => [llenar(LARGO, (t) => VOL(-2) * membrana(32.7, 6, 0.04)(t)), clic(), 'bombo'],
  snare: () => {
    const [soplo, tono] = [biquad('bandpass', 1800, 1, ruido()), membrana(98, 2, 0.02)]
    return [llenar(LARGO, (t) => VOL(0.4) * soplo(t) + VOL(-12) * tono(t) * Math.exp(-t / 0.05)), chasca(), 'caja']
  },
  clap: () => {
    const [soplo, rosa] = [ruido(), [0, 0, 0]]
    const palma = biquad('bandpass', 1200, 1, () => {
      const r = soplo()
      rosa[0] = 0.99765 * rosa[0] + 0.099046 * r
      rosa[1] = 0.963 * rosa[1] + 0.2965164 * r
      rosa[2] = 0.57 * rosa[2] + 1.0526913 * r
      return (rosa[0] + rosa[1] + rosa[2] + 0.1848 * r) / 4
    })
    return [llenar(LARGO, (t) => VOL(-9) * palma(t)), chasca(), 'caja']
  },
  hat: () => [llenar(LARGO, ((f) => (t) => VOL(-12.7) * f(t))(biquad('highpass', 8000, 1, ruido()))), brilla(), 'hats'],
  ohat: () => [llenar(LARGO, ((f) => (t) => VOL(-14) * f(t))(biquad('highpass', 7000, 1, ruido()))), brilla(), 'hats'],
  tom: () => [llenar(LARGO, (t) => VOL(-3) * membrana(220, 2.5, 0.015)(t)), clic(), 'perc'],
  cencerro: () => {
    const [a, b] = [cuadrada(540), cuadrada(800)]
    const pasa = biquad('bandpass', 2600, 1.2, (t) => 0.35 * (a(t) + b(t)))
    return [llenar(LARGO, pasa), clic(), 'perc']
  },
}

const CANAL = { kick: 'bombo', snare: 'caja', hat: 'hats' }
const hechos = {}
/** Los dos búferes de un golpe y su canal; se calculan la primera vez. */
function partes(nota, deLaCaja) {
  return (hechos[(deLaCaja ? 'caja-' : '') + nota] ??= (() => {
    const [cuerpo, chasquido, suCanal = CANAL[nota]] = (deLaCaja ? HACER_CAJA : HACER)[nota]()
    const buferes = [cuerpo, chasquido].map((d) => {
      const b = new AudioBuffer({ length: d.length, sampleRate: SR })
      b.copyToChannel(d, 0)
      return b
    })
    return { buferes, suCanal }
  })())
}
/** Deja listos los golpes de la Caja, para que el primero no llegue tarde. */
export const prepararGolpes = (filas) => filas.forEach((f) => partes(f, true))

const vivos = new Set()

/**
 * Un golpe en el instante `t`. nota: 'kick' | 'snare' | 'hat' · forma: { golpe (0 … 1), cola (s), semis (0), cuerpo (1) }, o una función
 * que la da: así un bucle suena siempre con la del momento.
 */
export function golpeMoldeado(nota, t, velocidad = 0.8, forma = {}) {
  const { golpe = 0.6, cola = 0.25, semis = 0, cuerpo = 1 } = typeof forma === 'function' ? forma() : forma
  // Con poco golpe, el cuerpo entra más despacio.
  sonar(partes(nota), t, velocidad, { chasquido: golpe, entra: 0.001 + 0.014 * (1 - golpe), cola, semis, cuerpo })
}

let abierto = null
/** Un golpe de la Caja de ritmos con su forma { golpe, cola, semis } (theory/kit.js → `GOLPES_CAJA`). */
export function golpeCaja(fila, t, velocidad, { golpe, cola, semis = 0 }) {
  const g = sonar(partes(fila, true), t, velocidad, { chasquido: Math.max(0, 2 * golpe - 1), entra: 0.001 + 0.03 * Math.max(0, 0.5 - golpe), cola, semis, cuerpo: 1 })
  if (fila === 'hat') {
    cerrarAbierto(t)
    callarHatAbierto(t)
  }
  if (fila === 'ohat') abierto = g
}
/** Un hat cerrado calla al abierto que se moldeó. */
export function cerrarAbierto(t) {
  if (!abierto) return
  abierto.gain.cancelAndHoldAtTime(t)
  abierto.gain.linearRampToValueAtTime(0, t + 0.02)
  abierto = null
}

function sonar({ buferes, suCanal }, t, velocidad, { chasquido, entra, cola, semis, cuerpo }) {
  const ctx = Tone.getContext()
  const sale = ctx.createGain()
  sale.gain.value = velocidad
  Tone.connect(sale, canal(suCanal))
  const [a, b] = buferes.map((buffer) => {
    const f = ctx.createBufferSource()
    f.buffer = buffer
    f.playbackRate.value = 2 ** (semis / 12)
    return f
  })
  const fin = t + Math.max(cola, entra + 0.01)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  if (cuerpo > 0) {
    g.gain.linearRampToValueAtTime(cuerpo, t + entra)
    g.gain.exponentialRampToValueAtTime(cuerpo * CAE, fin)
    g.gain.linearRampToValueAtTime(0, fin + 0.03)
  }
  const k = ctx.createGain()
  k.gain.value = chasquido
  Tone.connect(a, g)
  Tone.connect(g, sale)
  Tone.connect(b, k)
  Tone.connect(k, sale)
  a.start(t)
  a.stop(fin + 0.05)
  b.start(t)
  const yo = { sale, fuentes: [a, b] }
  vivos.add(yo)
  a.onended = () => {
    vivos.delete(yo)
    sale.disconnect()
  }
  return g
}

/** Calla enseguida lo que esté sonando. */
export function callarGolpes() {
  const t = Tone.immediate()
  for (const { sale, fuentes } of vivos) {
    sale.gain.setTargetAtTime(0, t, 0.008)
    fuentes.forEach((f) => f.stop(t + 0.05))
  }
}
