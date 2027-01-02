import { useEffect, useState } from 'react'
import { guardarPaso, leerPaso, leerSeptimas } from '../../progress/armonia.js'
import { CAMINOS, avisaHueco, cinco, fallaHueco, fraseBajo, fraseTuya, limpiarPaso, ocho, pasoNuevo } from '../../theory/dePaso.js'
import { LOOPS } from '../../theory/septimas.js'
import ElBajo from '../ElBajo.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useMitades } from './useMitades.js'

/**
 * Paso `bajoCamina` (R31 «El bajo camina», A5.3): un acorde de paso entre cada dos, con el bajo a medio tono.
 *  - objetivo { tipo: 'arreglar', rondas: [{ idea, fijos: [[s, tipo] × 3], con: [[s, '°7' | '7'] × 2], sol, bien, explicacion }] }: PUNTÚA. `s` = semitonos desde Do. Vale todo lo que cumple (`fallaHueco`).
 *  - { tipo: 'libre', mensaje }: tu bajo, sobre uno de los loops de la A3.1; se guarda (progress/armonia.js). No puntúa.
 */
export default function BajoCaminaEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'libre' ? Libre : Arreglar
  return <Modo {...props} />
}

const TIPOS = [
  ['°7', '°7', 'dis'],
  ['7', '7', 'siete'],
]

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [con, setCon] = useState(rondas[0].con)
  const [elegido, setElegido] = useState(0)
  const [tocado, setTocado] = useState(false)
  const [oro, setOro] = useState([])
  const [mal, setMal] = useState([])
  const { idea, fijos } = rondas[i]
  const acordes = cinco(fijos, con)
  const suena = useMitades(fraseBajo(acordes))
  const fallas = (y) => con.map((x, h) => fallaHueco(y.fijos, h, x))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: tocado,
    ayuda: 'Mueve los dos acordes morados',
    falla: (y) => {
      const f = fallas(y)
      const en = f.flatMap((x, h) => (x ? [h] : []))
      setOro(en)
      if (en.length) setElegido(en[0])
      return en.length ? { h: en[0], que: f[en[0]] } : null
    },
    aviso: ({ h, que }, y) => avisaHueco(y.fijos, h, que),
    respuesta: (res, y) => [res === 'bien' ? y.bien : 'Era así.', y.explicacion, true],
    resolver: (y) => {
      const f = fallas(y)
      setMal(f.flatMap((x, h) => (x ? [h] : [])))
      setCon(con.map((x, h) => (f[h] ? y.sol[h] : x)))
      setOro([])
    },
    pasar: (y) => {
      suena.parar()
      setI((k) => k + 1)
      setCon(y.con)
      setElegido(0)
      setTocado(false)
      setOro([])
      setMal([])
    },
  })
  const cambia = (h, x) => {
    setCon((l) => l.map((y, k) => (k === h ? x : y)))
    setElegido(h)
    setTocado(true)
    setOro((l) => l.filter((k) => k !== h))
    limpiar()
  }
  return (
    <div className="flex flex-col gap-3" data-bajo-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué acorde es"
            disabled={Boolean(resultado)}
            opciones={TIPOS}
            elegido={con[elegido][1]}
            onElegir={(t) => {
              cambia(elegido, [con[elegido][0], t])
              suena.empezar()
            }}
          />
        </div>
      </div>
      <ElBajo
        acordes={acordes}
        va={suena.mitad === null ? null : Math.min(4, suena.mitad)}
        elegido={elegido}
        onElegir={setElegido}
        oro={oro}
        estado={resultado}
        mal={mal}
        onMover={(h, s) => cambia(h, [s, con[h][1]])}
        onSoltar={suena.empezar}
      />
    </div>
  )
}

const IDS = Object.keys(LOOPS)

function Libre({ paso, setAccion, siguiente }) {
  const { mensaje } = paso.objetivo
  const [mio, setMio] = useState(() => leerPaso() ?? pasoNuevo(leerSeptimas()?.loop))
  const [septimas] = useState(leerSeptimas)
  const lugares = (x) => ocho(x, septimas?.loop === x.loop ? septimas.altos : undefined)
  const l = lugares(mio)
  const suena = useMitades(fraseTuya(l))
  const cuantos = mio.pasos.filter(Boolean).length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !cuantos,
      ayuda: cuantos ? null : 'Toca un + entre dos acordes',
      feedback: cuantos ? { tipo: 'bien', titulo: cuantos === 1 ? 'Un acorde de paso.' : `${cuantos} acordes de paso.`, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [cuantos, mensaje, setAccion, siguiente])
  const cambia = (x) => {
    const y = { ...mio, ...x }
    setMio(y)
    if (limpiarPaso(y)) guardarPaso(y)
  }
  return (
    <div className="flex flex-col gap-3" data-bajo-paso={cuantos ? 'listo' : 'jugando'} data-loop={mio.loop}>
      <Segmentado nombre="Qué loop" opciones={IDS.map((id) => [id, LOOPS[id].nombre, id])} elegido={mio.loop} onElegir={(loop) => cambia({ loop })} />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      <ElBajo
        acordes={l}
        va={suena.mitad}
        onTocar={(h) => {
          cambia({ pasos: mio.pasos.map((p, k) => (k === h ? CAMINOS[(CAMINOS.indexOf(p) + 1) % 3] : p)) })
          suena.empezar()
        }}
      />
    </div>
  )
}
