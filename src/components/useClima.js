import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { bucleClima } from '../audio/clima.js'

/**
 * La frase de la P5.4 en bucle con el `ajuste` de ahora (cambia sin cortarse). `alOir(dt)` = ms que ya se oyeron en este cuadro.
 * `punto` = ref de algo que late en cada tiempo. Devuelve { sonando, tocar, parar, alternar, punto }.
 */
export function useClima(ajuste, alOir) {
  const [sonando, setSonando] = useState(false)
  const suena = useRef(null)
  const punto = useRef(null)
  const quieto = useReducedMotion()
  const f = useRef({})
  f.current = { ajuste, alOir, quieto }
  useEffect(() => () => suena.current?.parar(), [])
  const tocar = () => {
    if (suena.current) return
    let ultimo = null
    const yo = bucleClima({
      ajustes: () => f.current.ajuste,
      alCuadro: (dt, paso) => {
        f.current.alOir?.(dt)
        if (paso === ultimo) return
        ultimo = paso
        if (paso % 2 === 0 && !f.current.quieto) punto.current?.animate([{ transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' })
      },
      alParar: () => {
        if (suena.current !== yo) return
        suena.current = null
        setSonando(false)
      },
    })
    suena.current = yo
    setSonando(true)
  }
  const parar = () => suena.current?.parar()
  return { sonando, punto, tocar, parar, alternar: () => (suena.current ? parar() : tocar()) }
}
