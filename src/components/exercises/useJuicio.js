import { useEffect, useRef, useState } from 'react'
import { useAvisarRonda } from './rondaActual.js'

/**
 * Las rondas de un ejercicio que se ajusta y se comprueba (S21, P3.3), con sus dos intentos: el 1.er error, en oro; el 2.º, la
 * respuesta en rojo y al repaso.
 *  - listo / ayuda: si ya se puede comprobar, y qué falta
 *  - falla(ronda): null si está bien, o el nombre de lo que falla
 *  - aviso(falla, ronda): [título, texto] en oro · respuesta(resultado, ronda): [título, texto]; con un tercero en true,
 *    la tarjeta sale plegada (dibujos altos que no debe tapar)
 *  - resolver(ronda): pone la respuesta (tras el 2.º error) · pasar(ronda): prepara la siguiente
 *  - unico: un solo intento (dos opciones)
 * Devuelve { r, ronda, aviso, resultado, limpiar }.
 */
export function useJuicio({ rondas, listo, ayuda, unico = false, setAccion, siguiente, completar, fallo, ...funciones }) {
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const [aviso, setAviso] = useState(null)
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null) // 'bien' | 'rojo'
  const [aciertos, setAciertos] = useState(0)
  const ronda = rondas[r]
  // Siempre las del último dibujo: así el botón no se vuelve a armar mientras se arrastra.
  const f = useRef(funciones)
  f.current = funciones

  useEffect(() => {
    if (resultado) {
      const ultima = r === rondas.length - 1
      const [titulo, texto, plegable] = f.current.respuesta(resultado, ronda)
      return setAccion({
        label: 'Continuar',
        avanza: ultima,
        feedback: { tipo: resultado === 'bien' ? 'bien' : 'error', titulo, texto, plegable },
        onClick: () => {
          if (ultima) {
            completar?.({ aciertos, total: rondas.length })
            return siguiente()
          }
          f.current.pasar?.(rondas[r + 1])
          setR(r + 1)
          setIntentos(0)
          setResultado(null)
        },
      })
    }
    const [titulo, texto, plegable] = aviso ? f.current.aviso(aviso, ronda) : []
    setAccion({
      label: 'Comprobar',
      disabled: !listo,
      ayuda: listo || aviso ? null : ayuda,
      flotante: listo && !aviso,
      feedback: aviso ? { tipo: 'mal', titulo, texto, plegable } : null,
      onClick: () => {
        const falla = f.current.falla(ronda)
        setIntentos(intentos + 1)
        if (falla && intentos === 0 && !unico) return setAviso(falla)
        setAviso(null)
        if (falla) {
          fallo?.(r)
          f.current.resolver(ronda)
        } else if (intentos === 0) setAciertos(aciertos + 1)
        setResultado(falla ? 'rojo' : 'bien')
      },
    })
  }, [r, ronda, rondas, aviso, intentos, resultado, aciertos, listo, ayuda, unico, setAccion, siguiente, completar, fallo])

  return { r, ronda, aviso, resultado, limpiar: () => setAviso(null) }
}
