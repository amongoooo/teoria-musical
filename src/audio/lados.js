// LOS LADOS (P3.10): una copia de una nota que sale más de una bocina que de la otra.
import * as Tone from 'tone'

/** Conecta `nodo` a `destino` pasando por su lado (−1 izquierda … 1 derecha). Devuelve su paneo, o null si va al centro. */
export function alLado(nodo, lado, destino) {
  if (!lado) {
    Tone.connect(nodo, destino)
    return null
  }
  const pan = Tone.getContext().createStereoPanner()
  pan.channelCount = 1 // una voz es mono: como estéreo, el paneo la sube de volumen
  pan.pan.value = lado
  Tone.connect(nodo, pan)
  Tone.connect(pan, destino)
  return pan
}
/** El paneo reparte la energía entre los dos lados: se compensa para que suene igual que al centro. */
export const deLado = (pan) => (pan ? Math.SQRT2 : 1)
