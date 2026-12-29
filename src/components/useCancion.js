import { useEffect, useRef, useState } from 'react'
import { tocarCancion } from '../audio/cancion.js'
import { duraCancion, pistaCancion, pistasDe } from '../theory/proyecto.js'
import { usePreparar } from './exercises/usePreparar.js'
import { ponerLinea } from './Silueta.jsx'

/**
 * Una canción que se oye desde donde sea (P5.5, theory/proyecto.js), sonando o en pausa. Devuelve { sonando, segundo (entero, para el reloj),
 * acabo, linea, donde(), ir(s), tocar(s, otra), alternar, parar }: `ir` mueve la línea sin ponerla a sonar; `tocar` con `otra` = una canción que
 * todavía no se dibuja.
 */
export function useCancion(cancion) {
  const [sonando, setSonando] = useState(false)
  const [segundo, setSegundo] = useState(0)
  const [acabo, setAcabo] = useState(false)
  const linea = useRef(null)
  const suena = useRef(null)
  const sitio = useRef(0)
  const actual = useRef(cancion)
  actual.current = cancion
  usePreparar([...new Set(cancion.partes.flatMap(pistasDe))].map((id) => () => pistaCancion(id)))
  useEffect(() => () => suena.current?.parar(), [])
  const poner = (s, c = actual.current) => {
    sitio.current = s
    ponerLinea(linea, s / duraCancion(c))
    setSegundo(Math.floor(s + 0.01))
  }
  const donde = () => suena.current?.segundo() ?? sitio.current
  const parar = () => suena.current?.parar()
  const tocar = (s = donde(), otra) => {
    const c = otra ?? actual.current
    // Al final, otra vez desde el principio.
    const desde = s >= duraCancion(c) - 0.05 ? 0 : Math.max(0, s)
    const yo = {}
    yo.sesion = tocarCancion(c, {
      desde,
      alCuadro: (x) => poner(x, c),
      alParar: (x, fin) => {
        if (yo.sesion !== suena.current) return
        suena.current = null
        poner(x, c)
        setSonando(false)
        if (fin) setAcabo(true)
      },
    })
    suena.current = yo.sesion
    setSonando(true)
  }
  const ir = (s) => {
    const x = Math.max(0, Math.min(duraCancion(actual.current), s))
    if (suena.current) tocar(x)
    else poner(x)
  }
  return { sonando, segundo, acabo, linea, donde, ir, tocar, parar, alternar: () => (sonando ? parar() : tocar()) }
}
