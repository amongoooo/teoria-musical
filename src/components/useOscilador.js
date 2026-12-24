import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../audio/canales.js'
import { quitarCadenas } from '../audio/efectos.js'
import { osciladorVivo } from '../audio/ondas.js'

/** Tiempo sonando antes de poder comprobar (ms). */
const OIR = 1200

/**
 * Un tono que sigue a la pantalla (P3.1: L21, S18 y el ancho del pulso): `onda` y `nota` cambian y se oye al momento.
 * `alCuadro(ms)` en cada cuadro mientras suena (ms desde el anterior). `oido` = ya sonó un momento.
 */
export function useOscilador(onda, nota, alCuadro) {
  const [sonando, setSonando] = useState(false)
  const [oido, setOido] = useState(false)
  const voz = useRef(null)
  const cuadro = useRef(alCuadro)
  cuadro.current = alCuadro
  const ultima = useRef({ onda, nota })
  ultima.current = { onda, nota }
  const clave = JSON.stringify(onda)
  const puesta = useRef(clave)
  useEffect(() => () => voz.current?.parar(), [])
  useEffect(() => {
    if (!voz.current || puesta.current === clave) return
    // Al pintar, un cambio cada 40 ms basta.
    const t = setTimeout(() => {
      puesta.current = clave
      voz.current?.cambiar(JSON.parse(clave))
    }, 40)
    return () => clearTimeout(t)
  }, [clave])
  useEffect(() => voz.current?.nota(nota), [nota])

  const empezar = (primera = {}) => {
    if (voz.current) return
    quitarCadenas()
    soloCanales(null)
    const { onda: o, nota: n } = { ...ultima.current, ...primera }
    let reloj = 0
    const v = osciladorVivo(o, n, {
      alParar: () => {
        if (voz.current === v) voz.current = null
        cancelAnimationFrame(reloj)
        setSonando(false)
      },
    })
    voz.current = v
    puesta.current = JSON.stringify(o)
    setSonando(true)
    const desde = performance.now()
    let antes = desde
    const paso = () => {
      const ahora = performance.now()
      cuadro.current?.(Math.min(100, ahora - antes))
      antes = ahora
      if (ahora - desde > OIR) setOido(true)
      reloj = requestAnimationFrame(paso)
    }
    reloj = requestAnimationFrame(paso)
  }
  return { sonando, oido, setOido, empezar, alternar: () => (voz.current ? voz.current.parar() : empezar()) }
}
