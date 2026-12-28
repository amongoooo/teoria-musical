// UN WAV PARA LLEVARSE (P4.8, «Exportar» en la Caja de ritmos): dos lados a 24 bits, y las cuentas de un ritmo que se graba mientras suena.
// Sin nada de fuera: lo prueba node.

const compas = (bpm) => 240 / bpm
/** Lo más que dura la cola que se espera (s) y lo que ya cuenta como silencio (−66 dB). */
export const COLA = 3
const CALLADO = 0.0005
/** Lo que suena antes de grabar un bucle, para que el principio traiga la cola del final. */
const ANTES = 2.5
/** Lo que se graba de más en un bucle (s): se funde con el principio, y así la unión sigue de largo aunque suene ruido. */
const FUNDE = 0.005
const TOPE = 0.98

/**
 * Qué hay que tocar y qué se guarda: { antes, total (pasos: los que suenan antes y todos), desde, dura (s, desde que empieza) }.
 *  - bucle: el archivo mide justo sus compases (se graba un pelo más, para la unión); si no, después se deja sonar la cola.
 */
export function planExporta({ bpm, compases, bucle }) {
  const uno = compas(bpm)
  const previos = bucle ? Math.ceil(ANTES / uno) : 0
  return { antes: previos * 16, total: (previos + compases + (bucle ? 1 : 0)) * 16, desde: previos * uno, dura: compases * uno + (bucle ? FUNDE : COLA) }
}
/** Cuánto se tarda en grabar (s). */
export const cuantoTarda = (x) => {
  const { desde, dura } = planExporta(x)
  return desde + dura
}

const picoDe = (lados) => lados.reduce((m, d) => d.reduce((a, x) => Math.max(a, Math.abs(x)), m), 0)

/** Deja listos los dos lados: corta el silencio de la cola y, si algo pasa del techo, baja todo parejo. null = no suena nada. */
export function terminar(lados, { sr, bpm, compases, bucle }) {
  if (picoDe(lados) < CALLADO) return null
  let n = lados[0].length
  const minimo = Math.min(n, Math.round(compases * compas(bpm) * sr))
  if (bucle) {
    const sobra = n - minimo
    lados = lados.map((d) => d.map((x, i) => (i < sobra ? d[minimo + i] + ((x - d[minimo + i]) * i) / sobra : x)))
    n = minimo
  } else {
    while (n > minimo && lados.every((d) => Math.abs(d[n - 1]) < CALLADO)) n--
  }
  const pico = picoDe(lados)
  const baja = pico > TOPE ? TOPE / pico : 1
  const orilla = bucle ? 0 : Math.min(n, Math.round(0.01 * sr))
  // Una canción son decenas de megas: se copia una sola vez y se cambia ahí mismo.
  return lados.map((lado) => {
    const d = lado.slice(0, n)
    for (let i = 0; i < n; i++) d[i] *= baja * (n - i <= orilla ? (n - 1 - i) / orilla : 1)
    return d
  })
}

/** `n` barras (0–1) para dibujarlo. */
export function barras(lados, n) {
  const cada = lados[0].length / n
  return Array.from({ length: n }, (_, i) => picoDe(lados.map((d) => d.subarray(Math.floor(i * cada), Math.floor((i + 1) * cada)))))
}

export function escribirWav(lados, sr) {
  const [canales, largo] = [lados.length, lados[0].length]
  const datos = largo * canales * 3
  const b = new DataView(new ArrayBuffer(44 + datos + (datos % 2)))
  const texto = (en, t) => [...t].forEach((c, i) => b.setUint8(en + i, c.charCodeAt(0)))
  texto(0, 'RIFF')
  b.setUint32(4, b.byteLength - 8, true)
  texto(8, 'WAVEfmt ')
  b.setUint32(16, 16, true)
  b.setUint16(20, 1, true)
  b.setUint16(22, canales, true)
  b.setUint32(24, sr, true)
  b.setUint32(28, sr * canales * 3, true)
  b.setUint16(32, canales * 3, true)
  b.setUint16(34, 24, true)
  texto(36, 'data')
  b.setUint32(40, datos, true)
  let en = 44
  for (let i = 0; i < largo; i++) {
    for (const d of lados) {
      const v = Math.round(Math.max(-1, Math.min(1, d[i])) * 8388607)
      b.setInt16(en, v & 0xffff, true)
      b.setInt8(en + 2, v >> 16)
      en += 3
    }
  }
  return b.buffer
}

export const nombreWav = ({ bpm, compases, bucle, cancion }) => `${cancion ? 'cancion' : 'ritmo'}-${bpm}bpm-${compases}-compases${bucle ? '-bucle' : ''}.wav`
