import { useEffect, useState } from 'react'
import { guardarPrestamo, leerPrestamo, leerSeptimas } from '../../progress/armonia.js'
import { DICE, LOOPS_CASAS, cantaDe, conPrestado, frasePrestamo, loopDe } from '../../theory/prestamo.js'
import LasDosCasas from '../LasDosCasas.jsx'
import { useMotivo } from '../Motivo.jsx'
import Rich from '../Rich.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `dosCasas` (R22 «Las dos casas», A4.3): un loop de Do mayor y un solo acorde que se cambia por el de Do menor.
 *  - objetivo { tipo: 'explorar', loop, tituloBien, mensaje }: oír los cuatro bajados. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, loop, es: compás, bien, explicacion }] }: PUNTÚA. «Original · Tuyo».
 *  - { tipo: 'libre', tituloBien, mensaje }: el tuyo, en uno de tres loops; se guarda (progress/armonia.js). No puntúa.
 */
export default function CasasEjercicio(props) {
  const Modo = { oido: DeOido, libre: Libre }[props.paso.objetivo.tipo] ?? Explorar
  return <Modo {...props} />
}

const fraseDe = (loop, baja) => frasePrestamo({ acordes: conPrestado(loop, baja), mel: cantaDe(loop) })

/** Tocar un compás: baja o regresa, y si no suena nada empieza justo ahí. */
function useCasas(loop, baja) {
  const suena = useMotivo(fraseDe(loop, baja))
  return { ...suena, desde: (c, nueva) => suena.sonando || suena.tocar(c, false, fraseDe(loop, nueva)) }
}

const Pie = ({ suena, children }) => (
  <div className="flex min-h-18 items-center gap-3">
    <div className="shrink-0">
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    </div>
    <p className="min-w-0 text-base leading-6 text-zinc-700" aria-live="polite" data-dice>
      <Rich>{children}</Rich>
    </p>
  </div>
)

function Explorar({ paso, setAccion, siguiente }) {
  const { loop, tituloBien, mensaje } = paso.objetivo
  const [baja, setBaja] = useState(null)
  const [oidos, setOidos] = useState(() => new Set())
  const suena = useCasas(loop, baja)
  const listo = oidos.size === loop.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : `Baja los cuatro (${oidos.size} de 4)`,
      feedback: listo ? { tipo: 'bien', titulo: tituloBien, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, oidos.size, tituloBien, mensaje, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-casas-paso={listo ? 'listo' : 'jugando'}>
      <LasDosCasas
        loop={loop}
        baja={baja}
        va={suena.va}
        onBajar={(c) => {
          const nueva = c === baja ? null : c
          setBaja(nueva)
          if (nueva !== null) setOidos((l) => new Set([...l, c]))
          suena.desde(c, nueva)
        }}
      />
      <Pie suena={suena}>{baja === null ? 'Toca un acorde para bajarlo.' : DICE[loop[baja]]}</Pie>
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [baja, setBaja] = useState(null)
  const [tuyo, setTuyo] = useState(false)
  const [oro, setOro] = useState(null)
  const { loop, es, idea } = rondas[i]
  const suena = useCasas(loop, tuyo ? baja : es)
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: baja !== null,
    ayuda: 'Baja el que suena distinto',
    falla: (y) => {
      setTuyo(true)
      if (baja === y.es) return null
      setOro(y.es)
      return 'otro'
    },
    aviso: () => ['Ese no es.', 'Prueba con **la columna de oro**.', true],
    respuesta: (_res, y) => [y.bien, y.explicacion, true],
    resolver: (y) => {
      setOro(null)
      setBaja(y.es)
    },
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setBaja(null)
      setTuyo(false)
      setOro(null)
    },
  })
  return (
    <div className="flex flex-col gap-3" data-casas-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [false, 'Original', 'original'],
              [true, 'Tuyo', 'tuyo'],
            ]}
            elegido={tuyo}
            onElegir={(x) => {
              setTuyo(x)
              suena.empezar()
            }}
          />
        </div>
      </div>
      <LasDosCasas
        loop={loop}
        baja={baja}
        va={suena.va}
        tapada={!tuyo && !resultado}
        oro={oro}
        estado={resultado}
        onBajar={(c) => {
          // Mientras suena el original no se ve lo tuyo: tocar siempre baja.
          const nueva = tuyo && c === baja ? null : c
          setTuyo(true)
          setBaja(nueva)
          if (nueva === oro) setOro(null)
          limpiar()
          suena.desde(c, nueva)
        }}
      />
    </div>
  )
}

const NOMBRES = Object.entries(LOOPS_CASAS).map(([id, l]) => [id, l.join(' '), id])

function Libre({ paso, setAccion, siguiente }) {
  const { tituloBien, mensaje } = paso.objetivo
  const [{ loop, baja }, setMio] = useState(() => leerPrestamo() ?? { loop: loopDe(leerSeptimas()?.loop), baja: null })
  const [tocado, setTocado] = useState(false)
  const acordes = LOOPS_CASAS[loop]
  const suena = useCasas(acordes, baja)
  const listo = baja !== null
  const pon = (x) => {
    setMio(x)
    setTocado(true)
    if (x.baja !== null) guardarPrestamo(x)
  }
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Baja el que quieras',
      feedback: listo && tocado ? { tipo: 'bien', titulo: tituloBien, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, tocado, tituloBien, mensaje, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-casas-paso={listo ? 'listo' : 'jugando'} data-loop={loop}>
      <Segmentado nombre="Qué loop" columnas={3} opciones={NOMBRES} elegido={loop} onElegir={(id) => (pon({ loop: id, baja: null }), suena.parar())} />
      <LasDosCasas
        loop={acordes}
        baja={baja}
        va={suena.va}
        onBajar={(c) => {
          const nueva = c === baja ? null : c
          pon({ loop, baja: nueva })
          suena.desde(c, nueva)
        }}
      />
      <Pie suena={suena}>{baja === null ? 'Toca un acorde para bajarlo.' : DICE[acordes[baja]]}</Pie>
    </div>
  )
}
