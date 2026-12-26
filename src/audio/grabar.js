// TUS AUDIOS (Cortadora, P3.11): abrir un archivo del teléfono o grabar con el micrófono. Todo pasa en el dispositivo; sale en mono, a la
// frecuencia de los sonidos calculados y con el pico en 0,9. `grabarATiempo` (P4.4, tu voz en la Caja de ritmos) sabe además cuándo entró cada muestra. Los errores llevan `que`: 'permiso' | 'micro' | 'mudo' | 'largo' | 'formato'.
import * as Tone from 'tone'
import { LARGO, nivelar } from '../theory/cortadora.js'
import { SR } from '../theory/cortes.js'
import { latenciaAudio } from './engine.js'

/** Lo más que se abre (se recorta después): 10 minutos o 60 MB. */
const TOPE = { segundos: 600, bytes: 60e6 }
const error = (que) => Object.assign(new Error(que), { que })

async function muestras(datos) {
  let b
  try {
    b = await new OfflineAudioContext(1, 1, SR).decodeAudioData(datos)
  } catch {
    throw error('formato')
  }
  const d = new Float32Array(b.length)
  for (let c = 0; c < b.numberOfChannels; c++) {
    const x = b.getChannelData(c)
    for (let i = 0; i < d.length; i++) d[i] += x[i]
  }
  if (d.length < LARGO[0] * SR) throw error('mudo')
  if (!nivelar(d)) throw error('mudo')
  return d
}

/** Cuánto dura un archivo sin decodificarlo entero (null si no se sabe). */
const cuantoDura = (archivo) =>
  new Promise((listo) => {
    const url = URL.createObjectURL(archivo)
    const a = new Audio()
    const fin = (x) => {
      clearTimeout(reloj)
      URL.revokeObjectURL(url)
      listo(x)
    }
    const reloj = setTimeout(() => fin(null), 3000)
    a.onloadedmetadata = () => fin(Number.isFinite(a.duration) ? a.duration : null)
    a.onerror = () => fin(null)
    a.preload = 'metadata'
    a.src = url
  })

export async function abrirAudio(archivo) {
  if (archivo.size > TOPE.bytes || (await cuantoDura(archivo)) > TOPE.segundos) throw error('largo')
  return muestras(await archivo.arrayBuffer())
}

/** En iPhone, la app suena como «reproducción» (engine.js) y así no hay micrófono: mientras graba, las dos cosas. */
const sesion = (tipo) => {
  try {
    if (navigator.audioSession) navigator.audioSession.type = tipo
  } catch {
    // Navegadores sin audioSession: no hace falta nada.
  }
}

/** Pide el micrófono, sin los arreglos para llamadas (se comen los golpes). */
async function pedirMicro() {
  if (!navigator.mediaDevices?.getUserMedia) throw error('micro')
  sesion('play-and-record')
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
  } catch (e) {
    sesion('playback')
    throw error(e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'permiso' : 'micro')
  }
}

/** El que copia lo que entra, con la hora de cada trozo. Se convierte a texto para el AudioWorklet: no usa nada de fuera. */
const copiador = (registrar, Base, tasa) =>
  registrar(
    'teoria-copia',
    class extends Base {
      constructor() {
        super()
        this.b = new Float32Array(2048)
        this.n = 0
      }
      process([entrada]) {
        const x = entrada[0]
        if (!x) return true
        // currentTime es global en el worklet: el principio de estas 128 muestras.
        if (!this.n) this.t = currentTime // eslint-disable-line no-undef
        this.b.set(x, this.n)
        this.n += x.length
        if (this.n >= this.b.length) {
          this.port.postMessage({ t: this.t, tasa, d: this.b.slice() })
          this.n = 0
        }
        return true
      }
    },
  )
const copias = new WeakMap()
function cargarCopiador(ctx) {
  const { rawContext } = ctx
  if (!rawContext.audioWorklet) throw error('micro')
  if (!copias.has(rawContext)) {
    const url = URL.createObjectURL(new Blob([`(${copiador})(registerProcessor, AudioWorkletProcessor, sampleRate)`], { type: 'text/javascript' }))
    copias.set(rawContext, rawContext.audioWorklet.addModule(url))
  }
  return copias.get(rawContext)
}

/**
 * Graba en el reloj del audio, para que lo que cantas caiga donde lo oíste. Devuelve { nivel(): 0–1, sacar(desde, dura): Promise<muestras>
 * (segundos del reloj; ya sin lo que tarda en salir y en entrar), cancelar() }.
 */
export async function grabarATiempo() {
  const flujo = await pedirMicro()
  const ctx = Tone.getContext()
  let [entrada, nodo, mudo, tope] = [null, null, null, 0]
  const partes = []
  const soltar = () => {
    flujo.getTracks().forEach((t) => t.stop())
    entrada?.disconnect()
    nodo?.disconnect()
    mudo?.disconnect()
    sesion('playback')
  }
  try {
    await cargarCopiador(ctx)
    entrada = ctx.createMediaStreamSource(flujo)
    nodo = ctx.createAudioWorkletNode('teoria-copia', { numberOfInputs: 1, numberOfOutputs: 1 })
    nodo.port.onmessage = ({ data }) => {
      partes.push(data)
      tope = data.d.reduce((a, x) => Math.max(a, Math.abs(x)), 0)
    }
    // Conectado a la salida, en silencio: si no, algunos navegadores no lo mueven.
    mudo = ctx.createGain()
    mudo.gain.value = 0
    Tone.connect(entrada, nodo)
    Tone.connect(nodo, mudo)
    Tone.connect(mudo, ctx.rawContext.destination)
  } catch {
    soltar()
    throw error('micro')
  }
  const tarda = latenciaAudio() + (flujo.getAudioTracks()[0]?.getSettings?.().latency || 0.01)
  return {
    nivel: () => Math.min(1, tope * 1.6),
    async sacar(desde, dura) {
      const de = desde + tarda
      // Lo último tarda un poco en llegar.
      for (let i = 0; i < 40 && !(partes.length && partes.at(-1).t + 2048 / partes.at(-1).tasa >= de + dura); i++) await new Promise((r) => setTimeout(r, 50))
      soltar()
      if (!partes.length) throw error('mudo')
      const { tasa } = partes[0]
      const cruda = new Float32Array(Math.ceil(dura * tasa))
      for (const { t, d } of partes) {
        const en = Math.round((t - de) * tasa)
        if (en + d.length <= 0 || en >= cruda.length) continue
        cruda.set(d.subarray(Math.max(0, -en), Math.min(d.length, cruda.length - en)), Math.max(0, en))
      }
      const fuera = new OfflineAudioContext(1, Math.round(dura * SR), SR)
      const b = fuera.createBuffer(1, cruda.length, tasa)
      b.copyToChannel(cruda, 0)
      const f = fuera.createBufferSource()
      f.buffer = b
      f.connect(fuera.destination)
      f.start()
      const o = (await fuera.startRendering()).getChannelData(0)
      if (!nivelar(o)) throw error('mudo')
      return o
    },
    cancelar: soltar,
  }
}

/**
 * Empieza a grabar. Devuelve { nivel(): 0–1, parar(): Promise<muestras>, cancelar() }.
 */
export async function grabar() {
  if (typeof MediaRecorder === 'undefined') throw error('micro')
  const flujo = await pedirMicro()
  let [entrada, oido] = [null, null]
  const soltar = () => {
    flujo.getTracks().forEach((t) => t.stop())
    entrada?.disconnect()
    sesion('playback')
  }
  try {
    try {
      const ctx = Tone.getContext()
      oido = ctx.createAnalyser()
      oido.fftSize = 1024
      entrada = ctx.createMediaStreamSource(flujo)
      Tone.connect(entrada, oido)
    } catch {
      oido = null // Solo se pierde el medidor.
    }
    const m = new MediaRecorder(flujo)
    const partes = []
    m.ondataavailable = (e) => e.data.size && partes.push(e.data)
    const acaba = new Promise((bien) => (m.onstop = bien))
    m.start()
    const v = new Float32Array(1024)
    return {
      nivel() {
        if (!oido) return 0
        oido.getFloatTimeDomainData(v)
        return Math.min(1, v.reduce((a, x) => Math.max(a, Math.abs(x)), 0) * 1.6)
      },
      async parar() {
        if (m.state !== 'inactive') m.stop()
        await acaba
        soltar()
        return muestras(await new Blob(partes, { type: m.mimeType }).arrayBuffer())
      },
      cancelar() {
        if (m.state !== 'inactive') m.stop()
        soltar()
      },
    }
  } catch {
    soltar()
    throw error('micro')
  }
}
