import { useRef, useState } from 'react'
import { ELASTICO, ESTIRA, abarca, fraseDe } from '../../theory/contorno.js'
import Pulsable from '../../ui/Pulsable.jsx'
import LaLinea, { useLinea } from '../LaLinea.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const OIR = 2200
/** Cuánto se arrastra para pasar al siguiente tamaño (px). */
const JALON = 48
const ULTIMO = ESTIRA.length - 1

/**
 * Paso `elastico` (R6 «El elástico», M3.2): la forma no cambia, solo cuánto se estira: de una sola nota a puro salto.
 *  - objetivo { tipo: 'explorar', forma: 'arco', desde, instruccion, tituloBien, mensaje }: acaba al oír los cuatro tamaños. No puntúa.
 *  - { tipo: 'igualar', rondas: [{ idea, forma: 'arco' | 'valle', desde, es, bien, explicacion }] }: igualar la original. PUNTÚA.
 */
export default function ElasticoEjercicio({ paso, ...visor }) {
  return paso.objetivo.tipo === 'explorar' ? <Explorar paso={paso} {...visor} /> : <Igualar paso={paso} {...visor} />
}

/** El dibujo que se estira arrastrando arriba o abajo, y sus dos botones. */
function Elastico({ forma, k, onPoner, va, estado }) {
  const jala = useRef(null)
  const gs = ELASTICO[forma][k]
  const pon = (x) => {
    const y = Math.max(0, Math.min(ULTIMO, x))
    if (y !== k) onPoner(y)
  }
  const notas = abarca(gs)
  return (
    <>
      <div
        role="slider"
        tabIndex={onPoner ? 0 : -1}
        aria-label="Cuánto se estira"
        aria-valuemin={0}
        aria-valuemax={ULTIMO}
        aria-valuenow={k}
        aria-valuetext={ESTIRA[k]}
        aria-disabled={!onPoner}
        data-elastico={k}
        className={`rounded-3xl ${onPoner ? 'cursor-ns-resize' : ''}`}
        style={{ touchAction: onPoner ? 'none' : undefined }}
        onPointerDown={(e) => {
          if (!onPoner) return
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = { y: e.clientY, k }
        }}
        onPointerMove={(e) => jala.current && onPoner && pon(jala.current.k + Math.round((jala.current.y - e.clientY) / JALON))}
        onPointerUp={() => (jala.current = null)}
        onPointerCancel={() => (jala.current = null)}
        onKeyDown={(e) => {
          const mas = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
          if (!mas || !onPoner) return
          e.preventDefault()
          pon(k + mas)
        }}
      >
        <LaLinea gs={gs} va={va} estado={estado} etiqueta="El elástico" />
      </div>
      <div className="flex items-center gap-2">
        <Boton disabled={!onPoner || k === 0} onClick={() => pon(k - 1)}>
          Encoger
        </Boton>
        <p className="min-w-0 flex-1 text-center leading-tight">
          <span className="block text-base font-bold" data-tamano>
            {ESTIRA[k]}
          </span>
          <span className="text-sm text-zinc-600">{notas === 1 ? 'Abarca 1 nota' : `Abarca ${notas} notas`}</span>
        </p>
        <Boton disabled={!onPoner || k === ULTIMO} onClick={() => pon(k + 1)}>
          Estirar
        </Boton>
      </div>
    </>
  )
}
const Boton = (props) => <Pulsable {...props} className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-800 disabled:opacity-40" />

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [k, setK] = useState(objetivo.desde)
  const [oidas, contar] = useOidas(ESTIRA.length, OIR)
  const suena = useLinea(fraseDe(ELASTICO[objetivo.forma][k]), (dt) => contar(dt, (i) => i === k))
  const listo = useListo({ oidas, total: ESTIRA.length, primero: 'Estírala mientras suena', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-elastico-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      <Elastico
        forma={objetivo.forma}
        k={k}
        va={suena.va}
        onPoner={(x) => {
          setK(x)
          suena.empezar()
        }}
      />
      <CasillasZona zonas={ESTIRA.map((nombre) => ({ nombre }))} oidas={oidas} columnas={2} />
    </div>
  )
}

function Igualar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i0, setI0] = useState(0)
  const { forma, es } = rondas[i0]
  const [k, setK] = useState(rondas[0].desde)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const ms = useRef(0)
  const suena = useLinea(fraseDe(ELASTICO[forma][original ? es : k]), (dt) => {
    if (!original || oido) return
    ms.current += dt
    if (ms.current > OIR) setOido(true)
  })
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido,
    ayuda: 'Oye la original',
    falla: (x) => (k === x.es ? null : k < x.es ? 'poco' : 'mucho'),
    aviso: (f) => (f === 'poco' ? ['Le falta.', 'La original **se mueve más**.'] : ['Te pasaste.', 'La original **se mueve menos**.']),
    respuesta: (res, x) => [res === 'bien' ? x.bien : `Era «${ESTIRA[x.es]}».`, x.explicacion],
    resolver: (x) => {
      setK(x.es)
      setOriginal(false)
    },
    pasar: ({ desde }) => {
      suena.parar()
      ms.current = 0
      setI0((i) => i + 1)
      setK(desde)
      setOriginal(true)
      setOido(false)
    },
  })
  return (
    <div className="flex flex-col gap-3" data-elastico-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Original', 'original'],
              [false, 'La tuya', 'tuya'],
            ]}
            elegido={original}
            onElegir={(x) => {
              setOriginal(x)
              suena.empezar()
            }}
          />
        </div>
      </div>
      <Elastico
        forma={forma}
        k={k}
        va={suena.va}
        estado={resultado}
        onPoner={
          resultado
            ? undefined
            : (x) => {
                setK(x)
                // Al estirar se oye la tuya.
                setOriginal(false)
                suena.empezar()
                limpiar()
              }
        }
      />
    </div>
  )
}
