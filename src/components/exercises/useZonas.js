import { useEffect, useRef, useState } from 'react'

/** Lo ya oído de un paso (P3.7 y P3.8): `contar(dt, cual)` suma tiempo a las zonas que cumplen; `hace` = ms para que cuente; `reinicia()`, para la ronda que sigue. */
export function useOidas(cuantas, hace) {
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(Array(cuantas).fill(0))
  const contar = (dt, cual) =>
    tiempo.current.forEach((_, i) => {
      if (!cual(i)) return
      tiempo.current[i] += dt
      if (tiempo.current[i] >= hace) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    })
  const reinicia = () => {
    tiempo.current.fill(0)
    setOidas([])
  }
  return [oidas, contar, reinicia]
}

/** El botón de un paso que no puntúa: listo al encontrar todo. `primero` = la ayuda antes de oír nada. */
export function useListo({ oidas, total, primero, objetivo, setAccion, siguiente }) {
  const listo = oidas.length === total
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Busca cada sonido (${oidas.length}/${total})` : primero,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: objetivo.plegable } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, total, primero, objetivo, setAccion, siguiente])
  return listo
}
