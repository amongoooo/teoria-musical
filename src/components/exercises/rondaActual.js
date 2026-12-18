// La pregunta (ronda) que se ve ahora en un ejercicio, para la BANDERA del visor de lecciones (progress/banderas.js):
// el visor da `RondaActual` y cada ejercicio con rondas avisa la suya con `useAvisarRonda(r)`. Fuera del visor (la
// prueba rápida) no hay nadie escuchando y no pasa nada.
import { createContext, useContext, useEffect } from 'react'

export const RondaActual = createContext(null)

export function useAvisarRonda(r) {
  const avisar = useContext(RondaActual)
  useEffect(() => {
    avisar?.(r)
  }, [avisar, r])
}
