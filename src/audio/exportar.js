// GRABAR LO TUYO (P4.8, «Exportar» en la Caja de ritmos): copia muestra a muestra lo que sale de tu mezcla, después del muro si hay máster y antes
// de todo lo que es para oír (una bocina, otros lugares, la referencia: audio/salida.js). Va en el reloj del audio, así el archivo empieza en el
// primer golpe.
import * as Tone from 'tone'
import { salidaTuya } from './salida.js'

/** El que copia los dos lados, con el número de su primera muestra. Se convierte a texto para el AudioWorklet: no usa nada de fuera. */
const copiador = (registrar, Base) =>
  registrar(
    'teoria-exporta',
    class extends Base {
      constructor() {
        super()
        this.vivo = true
        this.port.onmessage = () => (this.vivo = false)
        this.nuevo()
      }
      nuevo() {
        this.d = [new Float32Array(4096), new Float32Array(4096)]
        this.n = 0
      }
      process([entra], [sale]) {
        // currentFrame es global en el worklet: la primera de estas muestras. Sin nada conectado también se cuenta (silencio).
        if (!this.n) this.t = currentFrame // eslint-disable-line no-undef
        for (let l = 0; l < 2; l++) if (entra[l]) this.d[l].set(entra[l], this.n)
        this.n += sale[0].length
        if (this.n >= 4096) {
          this.port.postMessage({ t: this.t, d: this.d }, this.d.map((x) => x.buffer))
          this.nuevo()
        }
        return this.vivo
      }
    },
  )
const cargas = new WeakMap()
function cargar({ rawContext }) {
  if (!cargas.has(rawContext)) {
    const url = URL.createObjectURL(new Blob([`(${copiador})(registerProcessor, AudioWorkletProcessor)`], { type: 'text/javascript' }))
    cargas.set(rawContext, rawContext.audioWorklet.addModule(url))
  }
  return cargas.get(rawContext)
}

/**
 * Empieza a copiar. Devuelve { sr, sacar(desde, dura, alAvanzar): Promise<[izquierda, derecha]> (segundos del reloj; espera a que termine y suelta;
 * `alAvanzar(0–1)` mientras tanto), cancelar() }. Falla si el navegador no puede.
 */
export async function grabarSalida() {
  const ctx = Tone.getContext()
  await cargar(ctx)
  const { nodo: tuya, tarda } = await salidaTuya()
  const sr = ctx.sampleRate
  const copia = ctx.createAudioWorkletNode('teoria-exporta', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 2, channelCountMode: 'explicit' })
  let partes = []
  let alLlegar = () => {}
  copia.port.onmessage = ({ data }) => {
    partes.push(data)
    alLlegar()
  }
  // Conectado a la salida, en silencio: si no, algunos navegadores no lo mueven.
  const mudo = ctx.createGain()
  mudo.gain.value = 0
  Tone.connect(tuya, copia)
  Tone.connect(copia, mudo)
  Tone.connect(mudo, ctx.rawContext.destination)
  let suelto = false
  const cancelar = () => {
    if (suelto) return
    suelto = true
    alLlegar = () => {}
    copia.port.postMessage('fin')
    Tone.disconnect(tuya, copia)
    copia.disconnect()
    mudo.disconnect()
  }
  return {
    sr,
    cancelar,
    async sacar(desde, dura, alAvanzar) {
      const [de, n] = [Math.round(desde * sr) + tarda, Math.round(dura * sr)]
      const lados = [new Float32Array(n), new Float32Array(n)]
      // Cada pedazo se acomoda al llegar y se suelta: así una canción completa cabe en la memoria de un teléfono.
      await new Promise((listo) => {
        alLlegar = () => {
          let va = 0
          for (const { t, d } of partes) {
            const en = t - de
            va = en + 4096
            if (va > 0 && en < n) lados.forEach((l, i) => l.set(d[i].subarray(Math.max(0, -en), Math.min(4096, n - en)), Math.max(0, en)))
          }
          partes = []
          alAvanzar?.(Math.max(0, Math.min(1, va / n)))
          if (va >= n) listo()
        }
      })
      cancelar()
      return lados
    },
  }
}
