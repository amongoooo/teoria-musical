// LA BATERÍA QUE SE MOLDEA (P4.3 «Mezclar la batería»; propuesta aprobada: https://claude.ai/artifact/V5dY5qkyF4PobZXUH9u8Cq): un bombo, una caja y unos
// hats a los que se les decide el golpe, la cola y el tono. Un evento con `inst: 'golpe'` y su `forma` suena aquí; los golpes de
// siempre (audio/bateria.js) no cambian. Cada uno son dos partes calculadas: el cuerpo, sin apagarse (su cola la pone la envolvente),
// y el chasquido del principio.
import * as Tone from 'tone'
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
const CANAL = { kick: 'bombo', snare: 'caja', hat: 'hats' }
const hechos = {}
const partes = (nota) =>
  (hechos[nota] ??= HACER[nota]().map((d) => {
    const b = new AudioBuffer({ length: d.length, sampleRate: SR })
    b.copyToChannel(d, 0)
    return b
  }))

const vivos = new Set()

/**
 * Un golpe en el instante `t`. nota: 'kick' | 'snare' | 'hat' · forma: { golpe (0 … 1), cola (s), semis (0), cuerpo (1) }, o una función
 * que la da: así un bucle suena siempre con la del momento.
 */
export function golpeMoldeado(nota, t, velocidad = 0.8, forma = {}) {
  const { golpe = 0.6, cola = 0.25, semis = 0, cuerpo = 1 } = typeof forma === 'function' ? forma() : forma
  const ctx = Tone.getContext()
  const sale = ctx.createGain()
  sale.gain.value = velocidad
  Tone.connect(sale, canal(CANAL[nota]))
  const [a, b] = partes(nota).map((buffer) => {
    const f = ctx.createBufferSource()
    f.buffer = buffer
    f.playbackRate.value = 2 ** (semis / 12)
    return f
  })
  // Con poco golpe, el cuerpo entra más despacio.
  const entra = 0.001 + 0.014 * (1 - golpe)
  const fin = t + Math.max(cola, entra + 0.01)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  if (cuerpo > 0) {
    g.gain.linearRampToValueAtTime(cuerpo, t + entra)
    g.gain.exponentialRampToValueAtTime(cuerpo * CAE, fin)
    g.gain.linearRampToValueAtTime(0, fin + 0.03)
  }
  const k = ctx.createGain()
  k.gain.value = golpe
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
}

/** Calla enseguida lo que esté sonando. */
export function callarGolpes() {
  const t = Tone.immediate()
  for (const { sale, fuentes } of vivos) {
    sale.gain.setTargetAtTime(0, t, 0.008)
    fuentes.forEach((f) => f.stop(t + 0.05))
  }
}
