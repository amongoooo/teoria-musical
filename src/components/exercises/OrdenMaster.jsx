import { useDeferredValue, useState } from 'react'
import { AVISO_ORDEN, EFECTOS_MASTER, dibujoMuro, fallaOrden, medidas, preparar } from '../../theory/master.js'
import Cadena from '../Cadena.jsx'
import OndaMuro, { MedidorLufs } from '../Muro.jsx'
import Rich from '../Rich.jsx'
import { marcar } from './EscenarioEjercicio.jsx'
import { useMaster } from './MuroEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'

/** Los que se señalan en la respuesta. */
const FINAL = ['muro', 'medidor']

/**
 * La cadena del máster (S50 con `objetivo.tipo: 'master'`, P4.7): nada se asoma del techo si el muro va al final, y el medidor lee lo que de
 * verdad sale si va después. Vale cualquier orden en el que ya no pase nada (`fallaOrden` mide lo que suena).
 */
export default function OrdenMaster({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [orden, setOrden] = useState(rondas[0].desde)
  const [movido, setMovido] = useState(false)
  const [oido, setOido] = useState(false)
  const [tocado, setTocado] = useState(null)
  usePreparar(preparar(rondas.map((x) => ({ orden: x.desde }))))
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido && oido,
    ayuda: oido ? 'Arrastra una pieza a otro lugar' : 'Escúchalo primero',
    falla: () => fallaOrden(orden),
    aviso: (f) => ['Todavía no.', AVISO_ORDEN[f]],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Así queda.', x.explicacion],
    resolver: (x) => setOrden(Object.keys(EFECTOS_MASTER).filter((id) => x.desde.includes(id))),
    pasar: (x) => {
      setOrden(x.desde)
      setMovido(false)
      setTocado(null)
    },
  })
  const { sonando, alternar, empezar, donde } = useMaster({ orden }, () => oido || setOido(true))
  const x = { orden: useDeferredValue(orden.join()).split(',') }
  const { mide } = medidas(x)
  return (
    <div className="flex flex-col gap-3" data-orden-master={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Cadena
        piezas={EFECTOS_MASTER}
        orden={orden}
        elegido={tocado}
        onTocar={(id) => setTocado(id === tocado ? null : id)}
        marcas={resultado ? marcar(FINAL, resultado === 'bien' ? 'bien' : 'mal') : {}}
        onOrden={
          resultado
            ? undefined
            : (nuevo) => {
                setOrden(nuevo)
                setMovido(true)
                limpiar()
                empezar()
              }
        }
      />
      {mide != null && <MedidorLufs valor={mide} zona={null} />}
      <OndaMuro sale={dibujoMuro(x).sale} donde={donde} nombre="Lo que sale de la cadena; en oro, lo que se asoma del techo" />
      {tocado && !aviso && !resultado && (
        <p className="min-h-12 text-base leading-snug text-zinc-700" aria-live="polite" data-dice>
          <Rich>{EFECTOS_MASTER[tocado].hace}</Rich>
        </p>
      )}
    </div>
  )
}
