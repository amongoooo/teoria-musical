// LA ALTURA QUE SE MUEVE (P3.5: la caída; P3.9: el glide) en el navegador: una señal en centésimas de semitono que se suma a todos los
// osciladores de una nota. El filtro que sigue a la nota acompaña al glide, no a la caída.
import * as Tone from 'tone'
import { CAIDA } from '../theory/envolvente.js'
import { frecuencia } from '../theory/notas.js'

const cents = (de, a) => 1200 * Math.log2(frecuencia(a) / frecuencia(de))

/**
 * La altura de una nota que empieza en `t`, o null si no se mueve. De la onda: `caida` = { semis, t }, `glide` = segundos (la tecla se
 * puede ligar) y `desliza` = { seg, notas: [[nota, segundos]…] } (ya se sabe a dónde va). Devuelve
 * { salida, glide, nodos, hacia(nota, seg) }; `salida` se conecta a los `detune`.
 */
export function crearAltura({ caida, glide, desliza }, nota, t) {
  if (!caida?.semis && !glide && !desliza) return null
  const ctx = Tone.getContext()
  const salida = ctx.createGain()
  const nodos = []
  const fuente = () => {
    const n = ctx.createConstantSource()
    n.offset.value = 0
    Tone.connect(n, salida)
    n.start(t)
    nodos.push(n)
    return n
  }
  if (caida?.semis) {
    const { offset } = fuente()
    offset.setValueAtTime(caida.semis * 100, t)
    offset.setTargetAtTime(0, t, caida.t / CAIDA)
  }
  if (!glide && !desliza) return { salida, glide: null, nodos }
  const liga = fuente()
  let va = { de: 0, a: 0, t0: t, seg: 0.01 }
  const mover = (a, ya, seg) => {
    const x = Math.max(0, Math.min(1, (ya - va.t0) / va.seg))
    const de = va.de + (va.a - va.de) * x
    liga.offset.cancelScheduledValues(ya)
    liga.offset.setValueAtTime(de, ya)
    liga.offset.linearRampToValueAtTime(a, ya + seg)
    va = { de, a, t0: ya, seg }
  }
  desliza?.notas.forEach(([otra, dt]) => mover(cents(nota, otra), t + dt, Math.max(0.01, desliza.seg)))
  return { salida, glide: liga, nodos, hacia: (otra, seg) => mover(cents(nota, otra), Tone.immediate(), Math.max(0.01, seg)) }
}
