import { useRef, useState } from 'react'
import { PASOS, BPM_HUECO, conHueco, seEstorban } from '../../theory/hueco.js'
import ElHueco from '../ElHueco.jsx'
import { ponerLinea } from '../Silueta.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useBufer } from './useBufer.js'
import { useJuicio } from './useJuicio.js'

const DURA = (PASOS * 15) / BPM_HUECO
const empieza = ({ que, oct = 0, mov = 0 }) => ({ que, oct, mov })

/**
 * Paso `hueco` (S65 «El hueco», P5.3): algo estorba a la voz o al bajo y se arrastra a donde quepa (theory/hueco.js). PUNTÚA; vale cualquier lugar
 * libre.
 *  - objetivo { rondas: [{ idea, que: 'frase' | 'acordes', oct, mov, soloLado, sol: { oct, mov }, pista, bien, explicacion }] }
 */
export default function HuecoEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [x, setX] = useState(() => empieza(rondas[0]))
  const [movido, setMovido] = useState(false)
  const linea = useRef(null)
  const { sonando, alternar, empezar } = useBufer(conHueco([x]).bufer, (s) => ponerLinea(linea, s === null ? null : Math.max(0, s) / DURA))
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Óyelo y arrastra lo de color',
    falla: () => seEstorban(x),
    aviso: (_, y) => ['Todavía se enciman.', y.pista],
    respuesta: (res, y) => [res === 'bien' ? y.bien : 'Una salida:', y.explicacion],
    resolver: ({ sol }) => setX({ ...x, oct: 0, mov: 0, ...sol }),
    pasar: (y) => {
      setX(empieza(y))
      setMovido(false)
    },
  })
  return (
    <div className="flex flex-col gap-3" data-hueco={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <ElHueco
        x={x}
        soloLado={ronda.soloLado}
        estado={resultado}
        linea={linea}
        onMover={
          resultado
            ? undefined
            : (y) => {
                setX(y)
                setMovido(true)
                limpiar()
                empezar()
              }
        }
      />
    </div>
  )
}
