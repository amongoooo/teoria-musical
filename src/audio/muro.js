// EL MURO EN VIVO (P4.7): el limitador de theory/master.js (mira 2 ms adelante, pico real, suelta en 60 ms) en un AudioWorklet, para la Caja de
// ritmos. Es la misma cuenta, muestra a muestra (docs/pruebas/master.mjs compara las dos), con los dos lados amarrados. Mientras pasa el sonido
// informa cada 512 muestras: { n, entra, sale (energía K, para los LUFS), pico (lo más alto que sale), real (pico real que entra), baja (dB) }.
import * as Tone from 'tone'
import { ENTRE, TECHO, filtrosK } from '../theory/master.js'

const NOMBRE = 'muro'

/** Define el procesador. Va sin nada de fuera: se convierte en texto para el worklet, y las pruebas de node la llaman tal cual. */
export function definirMuro(registrar, Base, sr) {
  const MIRA = Math.round(0.002 * sr)
  const CADA = 512
  class Muro extends Base {
    constructor({ processorOptions: o }) {
      super()
      this.o = o
      this.k = 10 ** (o.empuje / 20)
      this.techo = 10 ** (o.techo / 20)
      this.pasa = o.pasa ? 1 : 0
      this.vuelve = 1 - Math.exp(-1 / (0.06 * sr))
      const taps = o.entre[0].length
      this.medio = taps / 2
      // El sonido, guardado: lo que mira adelante, lo que promedia y media ventana del pico real.
      this.largo = 1024
      this.x = [new Float32Array(this.largo), new Float32Array(this.largo)]
      this.i = 0
      this.cola = { i: new Float64Array(MIRA + 2), v: new Float32Array(MIRA + 2), a: 0, n: 0 }
      this.linea = new Float32Array(MIRA + 1).fill(1)
      this.suma = MIRA + 1
      this.r = 1
      this.filtros = [0, 1, 2, 3].map(() => o.k.map(() => [0, 0, 0, 0]))
      this.cuenta = { n: 0, entra: 0, sale: 0, pico: 0, real: 0, menor: 1 }
      this.vivo = true
      this.port.onmessage = ({ data }) => {
        if (data.fin) this.vivo = false
        if (data.empuje !== undefined) this.k = 10 ** (data.empuje / 20)
        if (data.pasa !== undefined) this.pasa = data.pasa ? 1 : 0
      }
    }
    pesa(cual, x) {
      this.o.k.forEach(([b0, b1, b2, a1, a2], j) => {
        const e = this.filtros[cual][j]
        const y = b0 * x + b1 * e[0] + b2 * e[1] - a1 * e[2] - a2 * e[3]
        e[1] = e[0]
        e[0] = x
        e[3] = e[2]
        e[2] = y
        x = y
      })
      return x * x
    }
    /** El pico real alrededor de la muestra que quedó en medio de la ventana. */
    real() {
      const { x, i, medio, largo, o } = this
      const a = i - medio
      let m = 0
      for (const c of x) {
        const [uno, dos] = [Math.abs(c[(a + largo) % largo]), Math.abs(c[(a + 1 + largo) % largo])]
        if (uno > m) m = uno
        // Solo lo que está cerca del techo puede asomarse.
        if (Math.max(uno, dos) * this.k < 0.3 * this.techo) continue
        for (const h of o.entre) {
          let s = 0
          for (let j = 0; j < h.length; j++) s += h[j] * c[(a - medio + 1 + j + largo) % largo]
          if (Math.abs(s) > m) m = Math.abs(s)
        }
      }
      return m
    }
    /** Cuánto baja: el menor de los próximos 2 ms, que vuelve despacio y se promedia. */
    ganancia(pide) {
      const { cola: q, i } = this
      const cabe = q.v.length
      while (q.n && q.v[(q.a + q.n - 1) % cabe] >= pide) q.n--
      q.i[(q.a + q.n) % cabe] = i
      q.v[(q.a + q.n) % cabe] = pide
      q.n++
      if (q.i[q.a] < i - MIRA) {
        q.a = (q.a + 1) % cabe
        q.n--
      }
      const menor = q.v[q.a]
      this.r = menor < this.r ? menor : this.r + (menor - this.r) * this.vuelve
      const j = i % (MIRA + 1)
      this.suma += this.r - this.linea[j]
      this.linea[j] = this.r
      return Math.min(1, this.suma / (MIRA + 1))
    }
    process([entra], [sale]) {
      const n = sale[0].length
      for (let t = 0; t < n; t++) {
        const c = this.cuenta
        const j = this.i % this.largo
        this.x[0][j] = entra[0] ? entra[0][t] : 0
        this.x[1][j] = entra[1] ? entra[1][t] : this.x[0][j]
        const real = this.real()
        const alto = this.k * real
        const g = this.ganancia(alto > this.techo ? this.techo / alto : 1)
        if (real > c.real) c.real = real
        if (g < c.menor) c.menor = g
        // Las dos salidas llevan el mismo retraso: cambiar entre ellas no pierde el lugar.
        const antes = (this.i - MIRA - this.medio + 2 * this.largo) % this.largo
        for (let l = 0; l < 2; l++) {
          const seco = this.x[l][antes]
          const y = this.pasa ? seco : seco * this.k * g
          if (sale[l]) sale[l][t] = y
          if (Math.abs(y) > c.pico) c.pico = Math.abs(y)
          c.entra += this.pesa(l, seco)
          c.sale += this.pesa(2 + l, y)
        }
        this.i++
        if (++c.n === CADA) {
          this.port.postMessage({ n: c.n, entra: c.entra, sale: c.sale, pico: c.pico, real: c.real, baja: -20 * Math.log10(c.menor) })
          this.cuenta = { n: 0, entra: 0, sale: 0, pico: 0, real: 0, menor: 1 }
        }
      }
      return this.vivo
    }
  }
  registrar('muro', Muro) // = NOMBRE
  return Muro
}

/** Lo que tarda en salir lo que entra al muro (muestras): lo que mira adelante y media ventana del pico real. */
export const tardaMuro = (sr) => Math.round(0.002 * sr) + ENTRE[0].length / 2

const cargas = new WeakMap()
/** Lo carga una vez por contexto; false si el navegador no puede. */
export function cargarMuro(contexto = Tone.getContext()) {
  const raw = contexto.rawContext
  if (!cargas.has(raw)) {
    const cargar = async () => {
      const url = URL.createObjectURL(new Blob([`(${definirMuro.toString()})(registerProcessor, AudioWorkletProcessor, sampleRate)`], { type: 'text/javascript' }))
      await raw.audioWorklet.addModule(url)
      return true
    }
    cargas.set(
      raw,
      cargar().catch((e) => {
        console.warn('No se pudo cargar el muro', e)
        return false
      }),
    )
  }
  return cargas.get(raw)
}

export const opcionesMuro = (sr, { empuje = 0, pasa = false } = {}) => ({ empuje, pasa, techo: TECHO, entre: ENTRE.map((h) => [...h]), k: filtrosK(sr) })
export function crearMuro(valores, alMedir) {
  const contexto = Tone.getContext()
  const nodo = contexto.createAudioWorkletNode(NOMBRE, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: opcionesMuro(contexto.sampleRate, valores) })
  if (alMedir) nodo.port.onmessage = ({ data }) => alMedir(data, contexto.sampleRate)
  return nodo
}
