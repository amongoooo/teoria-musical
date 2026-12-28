import { useRef, useState } from 'react'
import { NIVELES_ALTURA, enSalto, fallaSalto, pedazoSalto, saltoDb } from '../../theory/arco.js'
import { parteDe } from '../../theory/partes.js'
import ElSalto from '../ElSalto.jsx'
import { ponerLinea } from '../Silueta.jsx'
import { usePartes } from '../usePartes.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto coro hay que oír tras cada manera de llegar (ms). */
const OIR = 1000
/** Lo que se busca al explorar. */
const LLEGA = [
  { nombre: 'Igual de lleno', es: ({ alto, hueco }) => alto === 4 && !hueco },
  { nombre: 'Casi vacío', es: ({ alto }) => alto <= 2 },
  { nombre: 'Con silencio', es: ({ hueco }) => hueco === 1 || hueco === 2 },
]
const DESDE = { alto: 4, hueco: 0 }

/**
 * Paso `salto` (S63 «El salto», P5.2): el coro tiene candado y solo se mueve lo que va antes: cuánto baja y cuánto silencio deja (theory/arco.js).
 *  - objetivo { tipo: 'explorar', instruccion, tituloBien, mensaje }: acaba al oír el coro después de cada manera de llegar. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, meta: { alto, hueco }, bien, explicacion }] }: «Original · El tuyo». PUNTÚA: el silencio, exacto; lo lleno, a un escalón.
 */
export default function SaltoEjercicio(props) {
  return props.paso.objetivo.tipo === 'oido' ? <DeOido {...props} /> : <Explorar {...props} />
}

/** El bucle: dos compases de antes y dos de coro. `alCoro(dt)`: mientras suena el coro. */
function useSalto(valor, alCoro) {
  const linea = useRef(null)
  usePreparar([() => parteDe({ id: 'C', alto: NIVELES_ALTURA }), ...[4, 3, 2, 1].map((alto) => () => parteDe({ id: 'R', alto }))])
  const suena = usePartes(
    (i) => pedazoSalto(valor, i),
    (i, x, dt) => {
      ponerLinea(linea, i === null ? null : ((i % 2) + x) / 2)
      if (i !== null && i % 2) alCoro?.(dt)
    },
  )
  return { ...suena, linea }
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [valor, setValor] = useState(DESDE)
  const [oidas, contar] = useOidas(LLEGA.length, OIR)
  // Lo que cuenta es lo que ya sonó antes de este coro: al mover, la canción empieza otra vez.
  const salto = useSalto(valor, (dt) => contar(dt, (i) => LLEGA[i].es(valor)))
  const listo = useListo({ oidas, total: LLEGA.length, primero: 'Óyelo así y luego mueve el punto', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-salto={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={salto.sonando} onClick={salto.alternar} />
      <ElSalto valor={valor} linea={salto.linea} onMover={(v) => (salto.parar(), setValor(v))} onSoltar={() => salto.tocar(0)} />
      <p className="text-center text-base text-zinc-600" data-db>
        El coro entra <strong className="font-dato text-zinc-900">{Math.round(saltoDb(valor.alto))} dB</strong> más fuerte que lo de antes
      </p>
      <CasillasZona zonas={LLEGA} oidas={oidas} />
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [valor, setValor] = useState(DESDE)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [movido, setMovido] = useState(false)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && movido,
    ayuda: oido ? 'Deja el tuyo igual' : 'Oye el original',
    falla: ({ meta }) => fallaSalto(valor, meta),
    aviso: ({ que, mas }) =>
      que === 'hueco'
        ? ['Todavía no.', `Tu silencio es más **${mas ? 'largo' : 'corto'}**. Cuenta los tiempos.`]
        : ['Casi.', `El silencio ya está. Lo de antes sonaba más **${mas ? 'vacío' : 'lleno'}**.`],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Era así.', x.explicacion],
    resolver: ({ meta }) => {
      salto.parar()
      setValor(enSalto(meta))
    },
    pasar: () => {
      salto.parar()
      setValor(DESDE)
      setOriginal(true)
      setOido(false)
      setMovido(false)
    },
  })
  const salto = useSalto(original && !resultado ? ronda.meta : valor, () => original && !oido && setOido(true))
  return (
    <div className="flex flex-col gap-3" data-salto={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={salto.sonando} onClick={salto.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            disabled={Boolean(resultado)}
            opciones={[
              [true, 'Original', 'original'],
              [false, 'El tuyo', 'tuyo'],
            ]}
            elegido={original && !resultado}
            onElegir={(si) => {
              setOriginal(si)
              salto.tocar(0)
            }}
          />
        </div>
      </div>
      <ElSalto
        valor={valor}
        estado={resultado}
        linea={salto.linea}
        onMover={
          resultado
            ? undefined
            : (v) => {
                salto.parar()
                setOriginal(false)
                setMovido(true)
                setValor(v)
                limpiar()
              }
        }
        onSoltar={() => salto.tocar(0)}
      />
    </div>
  )
}
