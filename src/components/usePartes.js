import { useEffect, useRef, useState } from 'react'
import { tocarPartes } from '../audio/partes.js'

/**
 * Una canción por partes que se oye desde cualquier bloque (P5.1): `pide(i)` = el pedazo i (theory/forma.js → `pedazo`), siempre el del último
 * dibujo. `alCuadro(i, x, dt)` en cada cuadro, para mover la línea y contar lo oído (null al parar). Devuelve { sonando, va, tocar, alternar, parar }.
 */
export function usePartes(pide, alCuadro) {
  const [sonando, setSonando] = useState(false)
  const [va, setVa] = useState(null)
  const suena = useRef(null)
  const f = useRef({})
  f.current = { pide, alCuadro }
  useEffect(() => () => suena.current?.parar(), [])
  const parar = () => suena.current?.parar()
  const tocar = (desde = 0) => {
    let antes = performance.now()
    const yo = {}
    const sesion = tocarPartes({
      desde,
      pide: (i) => f.current.pide(i),
      alCuadro: (i, x) => {
        const ya = performance.now()
        setVa(i)
        f.current.alCuadro?.(i, x, ya - antes)
        antes = ya
      },
      alParar: () => {
        if (yo.sesion !== suena.current) return
        suena.current = null
        setSonando(false)
        setVa(null)
        f.current.alCuadro?.(null, 0, 0)
      },
    })
    yo.sesion = sesion
    suena.current = sesion
    setSonando(true)
  }
  return { sonando, va, tocar, parar, alternar: () => (sonando ? parar() : tocar(0)) }
}
