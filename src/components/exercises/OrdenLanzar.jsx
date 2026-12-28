import { useState } from 'react'
import { LANZAR, fallaLanzar } from '../../theory/lanzar.js'
import Cadena from '../Cadena.jsx'
import Rich from '../Rich.jsx'
import { marcar } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import { useJuicio } from './useJuicio.js'

/** Lo que va primero (S50 con `objetivo.tipo: 'lanzar'`, P4.8): los pasos para publicar una canción, que se arrastran a su orden. PUNTÚA. */
export default function OrdenLanzar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [orden, setOrden] = useState(rondas[0].desde)
  const [movido, setMovido] = useState(false)
  const [tocado, setTocado] = useState(null)
  const { ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Arrastra uno a su lugar',
    falla: () => fallaLanzar(orden),
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Este es el orden.', x.explicacion],
    resolver: () => setOrden(Object.keys(LANZAR)),
  })
  return (
    <div className="flex flex-col gap-4" data-lanzar={resultado ?? (aviso ? 'aviso' : 'jugando')}>
      <Instruccion texto={ronda.idea} />
      <Cadena
        piezas={LANZAR}
        orden={orden}
        elegido={tocado}
        nombre="Los pasos, del primero al último"
        onTocar={(id) => setTocado(id === tocado ? null : id)}
        marcas={resultado ? marcar(orden, resultado === 'bien' ? 'bien' : 'mal') : {}}
        onOrden={
          resultado
            ? undefined
            : (nuevo) => {
                setOrden(nuevo)
                setMovido(true)
                limpiar()
              }
        }
      />
      {tocado && !aviso && !resultado && (
        <p className="min-h-12 text-base leading-snug text-zinc-700" aria-live="polite" data-dice>
          <Rich>{LANZAR[tocado].hace}</Rich>
        </p>
      )}
    </div>
  )
}
