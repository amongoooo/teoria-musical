import { useEffect, useState } from 'react'
import { guardarVoces, leerSeptimas, leerVoces } from '../../progress/armonia.js'
import { LOOPS } from '../../theory/septimas.js'
import { acordes, deSeptimas, fallaHilos, fraseVoces, saltos, sinAcomodar, todas } from '../../theory/voces.js'
import { midi } from '../../theory/notas.js'
import Pulsable from '../../ui/Pulsable.jsx'
import Hilos from '../Hilos.jsx'
import { useMotivo } from '../Motivo.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `hilos` (R16 «Los hilos», A3.4): cuatro acordes girando, unidos voz por voz; cada acorde sube o baja entero.
 *  - objetivo { tipo: 'arreglar', rondas: [{ idea, acordes: 'Cmaj7 Am7 …', pide: 'nadie' | 'baja' | 'canta', mel?, desde: 'C4 A3 …', asi, bien, explicacion }] }:
 *    PUNTÚA; vale cualquiera que cumpla (`fallaHilos`). `desde` y `asi` = la nota de abajo de cada acorde.
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: el tuyo, que empieza con el de la A3.1 y se guarda (progress/armonia.js). No puntúa.
 */
export default function HilosEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'libre' ? Libre : Rondar
  return <Modo {...props} />
}

const AVISOS = {
  salta: ({ hilos }) => [hilos.length > 1 ? `${hilos.length} hilos saltan.` : 'Un hilo salta.', 'Son los de oro: **acerca** uno de sus dos acordes.'],
  sube: () => ['Ahí la de arriba sube.', 'Baja ese acorde, o sube **el de antes**.'],
  canta: ({ altas }) => [altas.length > 1 ? `${altas.length} no caen en su aro.` : 'Uno no cae en su aro.', 'Mueve los que tienen la de arriba **en oro**.'],
}
const alturas = (texto) => texto.split(' ').map(midi)

/** El bucle y las dos versiones: cómo estaba y cómo va. */
function Cabeza({ suena, antes, setAntes, children }) {
  return (
    <div className="flex items-center gap-2">
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      {setAntes && (
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Antes', 'antes'],
              [false, 'Ahora', 'ahora'],
            ]}
            elegido={antes}
            onElegir={(x) => {
              setAntes(x)
              suena.empezar()
            }}
          />
        </div>
      )}
      {children}
    </div>
  )
}

function Rondar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [pos, setPos] = useState(() => alturas(rondas[0].desde))
  const [antes, setAntes] = useState(false)
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState(null)
  const [corregidos, setCorregidos] = useState([])
  const { idea, mel } = rondas[i]
  const ac = acordes(rondas[i].acordes)
  const vista = antes ? alturas(rondas[i].desde) : pos
  const suena = useMotivo(fraseVoces(ac, vista))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: 'Sube o baja un acorde',
    falla: (y) => {
      const f = fallaHilos(y, todas(ac, pos))
      setAntes(false)
      setOro(f)
      return f
    },
    aviso: (f) => [...AVISOS[f.que](f), true],
    respuesta: (res, y) => [res === 'bien' ? y.bien : 'Una salida: óyela.', y.explicacion, true],
    resolver: (y) => {
      const asi = alturas(y.asi)
      setCorregidos([0, 1, 2, 3].filter((c) => asi[c] !== pos[c]))
      setOro(null)
      setPos(asi)
    },
    pasar: ({ desde }) => {
      suena.parar()
      setI((k) => k + 1)
      setPos(alturas(desde))
      setAntes(false)
      setCambio(false)
      setOro(null)
      setCorregidos([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-hilos-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <Cabeza suena={suena} antes={antes} setAntes={setAntes} />
      <Hilos
        ac={ac}
        pos={vista}
        mel={mel}
        onPoner={(c, m) => {
          setPos((l) => l.map((x, k) => (k === c ? m : x)))
          setCambio(true)
          setOro(null)
          limpiar()
        }}
        onSoltar={suena.empezar}
        va={suena.va}
        quieto={antes}
        oro={oro}
        estado={resultado}
        corregidos={corregidos}
      />
    </div>
  )
}

/** El loop de la A3.1 (o uno con sus séptimas), sin acomodar. */
const nuevo = (x) => ({ ...x, pos: sinAcomodar(deSeptimas(x)) })

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previo] = useState(leerVoces)
  const [x, setX] = useState(() => previo ?? nuevo(leerSeptimas() ?? { loop: 'do', altos: LOOPS.do.suyas }))
  const [tuyo, setTuyo] = useState(Boolean(previo))
  const [antes, setAntes] = useState(false)
  const ac = deSeptimas(x)
  const vista = antes ? sinAcomodar(ac) : x.pos
  const suena = useMotivo(fraseVoces(ac, vista))
  useEffect(() => {
    if (tuyo) guardarVoces(x)
  }, [tuyo, x])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tuyo,
      ayuda: tuyo ? null : 'Mueve un acorde por lo menos',
      feedback: tuyo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [tuyo, objetivo, setAccion, siguiente])
  const ids = Object.keys(LOOPS)
  const otro = ids[(ids.indexOf(x.loop) + 1) % ids.length]
  const n = saltos(todas(ac, x.pos)).length
  return (
    <div className="flex flex-col gap-3" data-hilos-paso={tuyo ? 'listo' : 'jugando'}>
      <div className="flex min-h-12 items-center gap-2">
        <p className="min-w-0 flex-1 text-lg leading-snug text-zinc-700" aria-live="polite" data-cuantos-saltan={n}>
          {n ? `${n} ${n > 1 ? 'hilos saltan' : 'hilo salta'}. Si te gusta, se queda.` : 'Nadie salta.'}
        </p>
        <Pulsable
          onClick={() => {
            setX(nuevo({ loop: otro, altos: LOOPS[otro].suyas }))
            setAntes(false)
            setTuyo(false)
            suena.empezar()
          }}
          data-otro-loop
          className="min-h-12 shrink-0 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-900"
        >
          Otro loop
        </Pulsable>
      </div>
      <Cabeza suena={suena} antes={antes} setAntes={setAntes} />
      <Hilos
        ac={ac}
        pos={vista}
        onPoner={(c, m) => {
          setX((y) => ({ ...y, pos: y.pos.map((z, k) => (k === c ? m : z)) }))
          setTuyo(true)
        }}
        onSoltar={suena.empezar}
        va={suena.va}
        quieto={antes}
      />
    </div>
  )
}
