import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../../audio/canales.js'
import { bucleBufer } from '../../audio/bufer.js'
import { quitarCadenas } from '../../audio/efectos.js'

/** Tiempo sonando antes de poder comprobar (ms). */
const OIR = 1500

/**
 * El bucle de un sonido calculado (S16 y S17, P2.11): `bufer` cambia al dibujar o arrastrar y se oye enseguida, sin perder
 * el compás. `alCuadro(segundo | null)` en cada cuadro mientras suena (null al parar). `proporcion`: al cambiar de largo
 * sigue en la misma parte del compás (P3.12). `espera` = cuánto (ms) debe descansar el dedo antes de calcular. `oido` = ya sonó un momento.
 */
export function useBufer(bufer, alCuadro, { proporcion = false, espera = 90 } = {}) {
  const [sonando, setSonando] = useState(false)
  const [oido, setOido] = useState(false)
  const bucle = useRef(null)
  const cuadroRef = useRef(alCuadro)
  cuadroRef.current = alCuadro
  const clave = JSON.stringify(bufer)
  useEffect(() => () => bucle.current?.parar(), [])
  useEffect(() => {
    if (!bucle.current) return
    // Espera a que el dedo descanse un instante: calcular el sonido en cada píxel trabaría el dibujo.
    const t = setTimeout(() => bucle.current?.cambiar(JSON.parse(clave), proporcion), espera)
    return () => clearTimeout(t)
  }, [clave, proporcion, espera])

  const alternar = () => {
    if (bucle.current) return bucle.current.parar()
    quitarCadenas()
    soloCanales(null)
    let reloj = 0
    const b = bucleBufer(bufer, {
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj)
        cuadroRef.current?.(null)
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
    const desde = performance.now()
    const cuadro = () => {
      cuadroRef.current?.(b.segundo())
      if (performance.now() - desde > OIR) setOido(true)
      reloj = requestAnimationFrame(cuadro)
    }
    reloj = requestAnimationFrame(cuadro)
  }
  // `empezar`: solo si estaba callado (al arrastrar).
  return { sonando, oido, alternar, empezar: () => bucle.current || alternar() }
}
