import { useState } from 'react'
import { LANZAR, fallaLanzar } from '../../theory/lanzar.js'
import { ARREGLOS, fallaArreglos } from '../../theory/proyecto.js'
import Cadena from '../Cadena.jsx'
import Rich from '../Rich.jsx'
import { marcar } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import { useJuicio } from './useJuicio.js'

const LISTAS = {
  lanzar: { piezas: LANZAR, falla: fallaLanzar, nombre: 'Los pasos, del primero al último' },
  arreglos: { piezas: ARREGLOS, falla: fallaArreglos, nombre: 'Qué se arregla, del primero al último' },
}

/** Lo que va primero (S50): los pasos para publicar una canción (`objetivo.tipo: 'lanzar'`, P4.8) o qué se arregla antes (`'arreglos'`, P5.5), que se arrastran a su orden. PUNTÚA. */
export default function OrdenLanzar({ paso, ...visor }) {
  const { rondas, tipo } = paso.objetivo
  const { piezas, falla, nombre } = LISTAS[tipo]
  const [orden, setOrden] = useState(rondas[0].desde)
  const [movido, setMovido] = useState(false)
  const [tocado, setTocado] = useState(null)
  const { ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Arrastra uno a su lugar',
    falla: () => falla(orden),
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Este es el orden.', x.explicacion],
    resolver: () => setOrden(Object.keys(piezas)),
  })
  return (
    <div className="flex flex-col gap-4" data-lanzar={resultado ?? (aviso ? 'aviso' : 'jugando')}>
      <Instruccion texto={ronda.idea} />
      <Cadena
        piezas={piezas}
        orden={orden}
        elegido={tocado}
        nombre={nombre}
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
          <Rich>{piezas[tocado].hace}</Rich>
        </p>
      )}
    </div>
  )
}
