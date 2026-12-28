import { useEffect, useRef, useState } from 'react'
import { tocarCapas } from '../audio/capas.js'
import { FILAS, pista, pistaDe } from '../theory/arreglo.js'
import { usePreparar } from './exercises/usePreparar.js'
import { ponerLinea } from './Silueta.jsx'

/**
 * Una canción por capas (P5.3) que se prende y se apaga mientras suena: `partes` = sus letras, `quien` = quién toca en cada una.
 * `alOir(c, dt)` en cada cuadro. Devuelve { sonando, va, linea, tocar(c), alternar, parar }.
 */
export function useCapas(partes, quien, alOir) {
  const [sonando, setSonando] = useState(false)
  const [va, setVa] = useState(null)
  const linea = useRef(null)
  const suena = useRef(null)
  const f = useRef({})
  f.current = { quien, alOir }
  usePreparar([...new Set([...partes].flatMap((p) => FILAS.map((x) => pistaDe(x.id, p))))].map((id) => () => pista(id)))
  useEffect(() => () => suena.current?.parar(), [])
  const clave = quien.join()
  useEffect(() => suena.current?.escribir(), [clave])
  const parar = () => suena.current?.parar()
  const tocar = (desde = 0) => {
    const yo = {}
    const lista = [...partes]
    yo.sesion = tocarCapas({
      partes: lista,
      desde,
      quien: (c) => f.current.quien[c],
      alCuadro: (c, x, dt) => {
        setVa(c)
        ponerLinea(linea, (c + x) / lista.length)
        f.current.alOir?.(c, dt)
      },
      alParar: () => {
        if (yo.sesion !== suena.current) return
        suena.current = null
        setSonando(false)
        setVa(null)
        ponerLinea(linea, null)
      },
    })
    suena.current = yo.sesion
    setSonando(true)
  }
  return { sonando, va, linea, tocar, parar, alternar: () => (sonando ? parar() : tocar(0)) }
}
