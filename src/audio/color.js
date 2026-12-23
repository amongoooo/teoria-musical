// COLOR (P2.9 «Saturación y distorsión»; propuesta aprobada: https://claude.ai/artifact/MAieeFGdeUt81c97faC1CB): el efecto
// `color` { forma: 'cinta' | 'tubo' | 'clipper' | 'bits', cantidad, umbral, bits, muestreo, mezcla, perfil }.
//
//   entrada ─ pre ─┬─ curva (WaveShaper) ─ sin corriente continua (tubo) ─┬─ ganancia ─ salida
//                  └─ bits y muestreo (AudioWorklet) ─────────────────────┘
//
// Las curvas y la ganancia que iguala el volumen están en theory/color.js. El Mix va dentro de la curva. El navegador
// solo admite entradas de −1 a 1 en la curva: por eso `pre` baja todo ×¼ y la curva lo cuenta.
import * as Tone from 'tone'
import { curvaColor, gananciaColor, preColor } from '../theory/color.js'
import { crearDinamicaFina } from './dinamicaFina.js'

const RANGO = 4
const PUNTOS = 16385

function tabla(v) {
  const t = new Float32Array(PUNTOS)
  for (let i = 0; i < PUNTOS; i++) t[i] = curvaColor(v, ((2 * i) / (PUNTOS - 1) - 1) * RANGO)
  return t
}
const deBits = (v) => ({ bits: v.bits ?? 16, muestreo: v.muestreo ?? 48000, mezcla: v.mezcla ?? 1, pre: preColor(v) })

/** El efecto como { entrada, salida, poner, dispose } para la cadena (audio/efectos.js). `forma` no cambia en vivo. */
export function crearColor(v) {
  let valores = { ...v }
  const ganancia = new Tone.Gain(gananciaColor(valores))
  if (valores.forma === 'bits') {
    const reductor = crearDinamicaFina('bits', deBits(valores))
    reductor.salida.connect(ganancia)
    return {
      entrada: reductor.entrada,
      salida: ganancia,
      poner(n) {
        valores = { ...valores, ...n }
        reductor.poner(deBits(valores))
        ganancia.gain.setTargetAtTime(gananciaColor(valores), Tone.now(), 0.015)
      },
      dispose() {
        reductor.dispose()
        ganancia.dispose()
      },
    }
  }
  const pre = new Tone.Gain(preColor(valores) / RANGO)
  const curva = new Tone.WaveShaper()
  // Con umbral (recortar picos) sin sobremuestreo: su filtro redondea y los picos se pasarían del umbral.
  curva.oversample = valores.umbral === undefined ? '4x' : 'none'
  curva.curve = tabla(valores)
  const continua = valores.forma === 'tubo' ? new Tone.Filter({ type: 'highpass', frequency: 12, rolloff: -12 }) : null
  if (continua) pre.chain(curva, continua, ganancia)
  else pre.chain(curva, ganancia)
  return {
    entrada: pre,
    salida: ganancia,
    poner(n) {
      valores = { ...valores, ...n }
      curva.curve = tabla(valores)
      ganancia.gain.setTargetAtTime(gananciaColor(valores), Tone.now(), 0.015)
    },
    dispose() {
      for (const x of [pre, curva, continua, ganancia]) x?.dispose()
    },
  }
}
