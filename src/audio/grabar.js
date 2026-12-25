// TUS AUDIOS (Cortadora, P3.11): abrir un archivo del teléfono o grabar con el micrófono. Todo pasa en el dispositivo; sale en mono, a la
// frecuencia de los sonidos calculados y con el pico en 0,9. Los errores llevan `que`: 'permiso' | 'micro' | 'mudo' | 'largo' | 'formato'.
import * as Tone from 'tone'
import { LARGO, nivelar } from '../theory/cortadora.js'
import { SR } from '../theory/cortes.js'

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

/**
 * Empieza a grabar. Devuelve { nivel(): 0–1, parar(): Promise<muestras>, cancelar() }.
 */
export async function grabar() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw error('micro')
  sesion('play-and-record')
  let flujo
  try {
    // Sin los arreglos para llamadas: se comen los golpes.
    flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
  } catch (e) {
    sesion('playback')
    throw error(e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'permiso' : 'micro')
  }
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
