import { useEffect } from 'react'

/** Calcula unos sonidos pesados uno por uno (`tareas` = funciones), sin trabar la pantalla, para que el primer toque suene al instante. */
export function usePreparar(tareas) {
  useEffect(() => {
    let turno = 0
    const seguir = (i) => {
      if (i >= tareas.length) return
      turno = setTimeout(() => {
        tareas[i]()
        seguir(i + 1)
      }, 30)
    }
    seguir(0)
    return () => clearTimeout(turno)
    // Una sola vez: cada tarea recuerda lo que ya calculó.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
