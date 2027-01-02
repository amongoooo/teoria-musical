import { useState } from 'react'
import { useMotivo } from '../Motivo.jsx'

/** `useMotivo`, y además qué medio compás suena: `mitad` = 0, 1, 2… o null (A5.2: dos acordes por compás). */
export function useMitades(frase) {
  const [mitad, setMitad] = useState(null)
  const suena = useMotivo(frase, (_ms, _c, x) => setMitad(Math.floor(2 * x)))
  return { ...suena, mitad: suena.sonando ? mitad : null }
}
