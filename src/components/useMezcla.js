import { useEffect, useRef, useState } from 'react'
import { ponerMezcla, soloCanales } from '../audio/canales.js'
import { quitarCadenas } from '../audio/efectos.js'
import { latenciaAudio, tiempoAudio } from '../audio/engine.js'
import { bucleSonido } from '../audio/sonido.js'
import { aCanales, loopMezcla } from '../theory/mezcla.js'

/**
 * El beat del escenario en bucle (P4.1), con la mezcla de cada momento: moverla se oye en el instante.
 * `alCuadro(ms)` = en cada cuadro mientras suena. Devuelve { sonando, empezar, alternar, donde }; `donde()` = la vuelta que va
 * sonando (0 … 1), o null.
 */
export function useMezcla(mezcla, alCuadro) {
  const [sonando, setSonando] = useState(false)
  const bucle = useRef(null)
  const cuadro = useRef(alCuadro)
  cuadro.current = alCuadro
  useEffect(() => bucle.current?.puesta.mover(aCanales(mezcla)), [mezcla])
  useEffect(() => () => bucle.current?.parar(), [])

  const empezar = () => {
    if (bucle.current) return
    quitarCadenas()
    soloCanales(null)
    const puesta = ponerMezcla(aCanales(mezcla))
    let reloj = 0
    const b = bucleSonido(loopMezcla(), {
      alParar: () => {
        bucle.current = null
        cancelAnimationFrame(reloj)
        setTimeout(puesta.quitar, 300)
        setSonando(false)
      },
    })
    bucle.current = { ...b, puesta }
    setSonando(true)
    let antes = performance.now()
    const tic = () => {
      const ahora = performance.now()
      cuadro.current?.(Math.min(100, ahora - antes))
      antes = ahora
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
  }
  const donde = () => {
    const b = bucle.current
    const t = b ? tiempoAudio() - latenciaAudio() - b.inicio : -1
    return t < 0 ? null : (t % b.compas) / b.compas
  }
  return { sonando, empezar, donde, alternar: () => (bucle.current ? bucle.current.parar() : empezar()) }
}
