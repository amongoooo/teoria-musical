import { useEffect, useState } from 'react'
import { guardarEmpujon, leerEmpujon, leerSeptimas } from '../../progress/armonia.js'
import { cantaEmpujones, conEmpujones, dice, fallaEmpujon, fraseEmpujon, sigue } from '../../theory/dominantes.js'
import { LOOPS_CASAS, loopDe } from '../../theory/prestamo.js'
import ElEmpujon from '../ElEmpujon.jsx'
import { useMotivo } from '../Motivo.jsx'
import Rich from '../Rich.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `empujon` (R28 «El empujón», A5.1): un loop de Do mayor; la segunda mitad de un compás se vuelve el V7 del que sigue.
 *  - objetivo { tipo: 'explorar', loop, tituloBien, mensaje }: probar los cuatro. No puntúa. Una voz canta la nota que sube.
 *  - { tipo: 'oido', rondas: [{ idea, loop, es: [compases], bien, explicacion }] }: PUNTÚA. «Original · Tuyo».
 *  - { tipo: 'libre', tituloBien, mensaje }: los tuyos, en uno de tres loops; se guardan (progress/armonia.js). No puntúa.
 */
export default function EmpujonEjercicio(props) {
  const Modo = { oido: DeOido, libre: Libre }[props.paso.objetivo.tipo] ?? Explorar
  return <Modo {...props} />
}

const fraseDe = (loop, con, canta) => fraseEmpujon({ acordes: conEmpujones(loop, con), mel: canta ? cantaEmpujones(loop, con) : [] })
const cambia = (con, c) => (con.includes(c) ? con.filter((x) => x !== c) : [...con, c])

/** Tocar un compás: si no suena nada, empieza justo ahí. */
function useEmpujon(loop, con, canta = false) {
  const suena = useMotivo(fraseDe(loop, con, canta))
  return { ...suena, desde: (c, nuevo) => suena.sonando || suena.tocar(c, false, fraseDe(loop, nuevo, canta)) }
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
/** Lo que se dice del último compás tocado. */
const diceDe = (loop, con, ultimo) => (ultimo === null ? 'Toca un compás para empujar al que sigue.' : con.includes(ultimo) ? dice(sigue(loop, ultimo)) : `Sin empujón hacia **${sigue(loop, ultimo)}**.`)

function Explorar({ paso, setAccion, siguiente }) {
  const { loop, tituloBien, mensaje } = paso.objetivo
  const [con, setCon] = useState([])
  const [ultimo, setUltimo] = useState(null)
  const [oidos, setOidos] = useState(() => new Set())
  const suena = useEmpujon(loop, con, true)
  const listo = oidos.size === loop.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : `Prueba los cuatro (${oidos.size} de 4)`,
      feedback: listo ? { tipo: 'bien', titulo: tituloBien, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, oidos.size, tituloBien, mensaje, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-empujon-paso={listo ? 'listo' : 'jugando'}>
      <ElEmpujon
        loop={loop}
        con={con}
        va={suena.va}
        onTocar={(c) => {
          const nuevo = cambia(con, c)
          setCon(nuevo)
          setUltimo(c)
          setOidos((l) => new Set([...l, c]))
          suena.desde(c, nuevo)
        }}
      />
      <Pie suena={suena}>{diceDe(loop, con, ultimo)}</Pie>
    </div>
  )
}

const AVISOS = {
  sobra: ['Ahí no hay empujón.', 'Quita **el de oro** y oye otra vez la original.', true],
  falta: ['Bien, pero falta uno.', 'Prueba con **el compás de oro**.', true],
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [con, setCon] = useState([])
  const [tuyo, setTuyo] = useState(false)
  const [oro, setOro] = useState(null)
  const { loop, es, idea } = rondas[i]
  const suena = useEmpujon(loop, tuyo ? con : es)
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: con.length > 0,
    ayuda: 'Toca el compás que empuja',
    falla: (y) => {
      setTuyo(true)
      const f = fallaEmpujon(y.es, con)
      setOro(f?.en ?? null)
      return f
    },
    aviso: (f) => AVISOS[f.que],
    respuesta: (_res, y) => [y.bien, y.explicacion, true],
    resolver: (y) => {
      setOro(null)
      setCon(y.es)
    },
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setCon([])
      setTuyo(false)
      setOro(null)
    },
  })
  return (
    <div className="flex flex-col gap-3" data-empujon-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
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
      <ElEmpujon
        loop={loop}
        con={con}
        va={suena.va}
        oro={oro}
        estado={resultado}
        es={es}
        onTocar={(c) => {
          const nuevo = cambia(con, c)
          setTuyo(true)
          setCon(nuevo)
          setOro(null)
          limpiar()
          suena.desde(c, nuevo)
        }}
      />
    </div>
  )
}

const NOMBRES = Object.entries(LOOPS_CASAS).map(([id, l]) => [id, l.join(' '), id])

function Libre({ paso, setAccion, siguiente }) {
  const { tituloBien, mensaje } = paso.objetivo
  const [{ loop, con }, setMio] = useState(() => leerEmpujon() ?? { loop: loopDe(leerSeptimas()?.loop), con: [] })
  const [ultimo, setUltimo] = useState(null)
  const acordes = LOOPS_CASAS[loop]
  const suena = useEmpujon(acordes, con)
  const listo = con.length > 0
  const pon = (x) => {
    setMio(x)
    if (x.con.length) guardarEmpujon(x)
  }
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Pon al menos uno',
      feedback: listo && ultimo !== null ? { tipo: 'bien', titulo: tituloBien, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, ultimo, tituloBien, mensaje, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-empujon-paso={listo ? 'listo' : 'jugando'} data-loop={loop}>
      <Segmentado nombre="Qué loop" columnas={3} opciones={NOMBRES} elegido={loop} onElegir={(id) => (pon({ loop: id, con: [] }), setUltimo(null), suena.parar())} />
      <ElEmpujon
        loop={acordes}
        con={con}
        va={suena.va}
        onTocar={(c) => {
          const nuevo = cambia(con, c)
          pon({ loop, con: nuevo })
          setUltimo(c)
          suena.desde(c, nuevo)
        }}
      />
      <Pie suena={suena}>{diceDe(acordes, con, ultimo)}</Pie>
    </div>
  )
}
