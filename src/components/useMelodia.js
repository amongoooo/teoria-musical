import { useEffect, useRef, useState } from 'react'
import { useOscilador } from './useOscilador.js'

/** Una casilla de la melodía a 90 BPM (ms). */
const PASO = 60000 / 90 / 4
const VUELTA = 16

/** Un tono que recorre una melodía ([[nota, casilla, …]]) en bucle, sin cortar la nota. `alSonar(dt)` en cada cuadro. */
export function useMelodia(onda, linea, alSonar) {
  const [nota, setNota] = useState(linea[0][0])
  const reloj = useRef(0)
  const osc = useOscilador(onda, nota, (dt) => {
    reloj.current += dt
    const casilla = (reloj.current / PASO) % VUELTA
    setNota(linea.findLast(([, inicio]) => inicio <= casilla)[0])
    alSonar?.(dt)
  })
  useEffect(() => {
    if (osc.sonando) return
    reloj.current = 0
    setNota(linea[0][0])
  }, [osc.sonando, linea])
  return { ...osc, nota }
}
