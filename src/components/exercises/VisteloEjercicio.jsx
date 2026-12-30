import { useEffect, useState } from 'react'
import { guardarSeptimas, leerSeptimas } from '../../progress/armonia.js'
import { LOOPS, MINIMAS, cifra, fallaViste, fraseViste, fuera, tonalidadDe } from '../../theory/septimas.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { useMotivo } from '../Motivo.jsx'
import Vistelo from '../Vistelo.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `vistelo` (R13 «Vístelo», A3.1): cuatro acordes girando; en cada uno solo se mueve la nota de arriba: octava, 7.ª o ♭7.
 *  - objetivo { tipo: 'oido', rondas: [{ idea, loop, desde, es, pista, bien, explicacion }] }: PUNTÚA
 *  - { tipo: 'arreglar', rondas: [{ idea, loop, desde, sol, mel?, bien, explicacion }] }: PUNTÚA; vale cualquiera que cumpla (`fallaViste`)
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: el tuyo, que se guarda (progress/armonia.js). No puntúa.
 */
export default function VisteloEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'libre' ? Libre : Rondar
  return <Modo {...props} />
}

const AVISOS = {
  oido: (n, y) => [n > 1 ? `${n} no suenan como el original.` : 'Solo te falta uno.', y.pista],
  fuera: (n, y) => [n > 1 ? `${n} se salen de ${tonalidadDe(y.loop)} mayor.` : `Uno se sale de ${tonalidadDe(y.loop)} mayor.`, `Mueve **medio tono** ${n > 1 ? 'las que están' : 'la que está'} en oro.`],
  roza: () => ['Una le estorba a la melodía.', 'La de oro queda a **medio tono** de lo que se canta.'],
  pocas: () => ['Quitaste de más.', `Deja al menos **${MINIMAS === 3 ? 'tres' : MINIMAS}** con séptima.`],
}

function Rondar({ paso, ...visor }) {
  const { rondas, tipo } = paso.objetivo
  const deOido = tipo === 'oido'
  const [i, setI] = useState(0)
  const [altos, setAltos] = useState(rondas[0].desde)
  const [original, setOriginal] = useState(deOido)
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const { loop, mel, es, idea } = rondas[i]
  const suena = useMotivo(fraseViste({ loop, mel, altos: original ? es : altos }))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: deOido ? 'Oye el original y viste el tuyo' : 'Arrastra una nota de arriba',
    falla: (y) => {
      const f = fallaViste(y, altos)
      setOro(f?.en ?? [])
      return f
    },
    aviso: ({ que, en }, y) => [...AVISOS[que](en.length, y), true],
    respuesta: (res, y) => [res === 'bien' ? y.bien : deOido ? 'Era así:' : 'Una salida: óyela.', y.explicacion, true],
    resolver: (y) => {
      const asi = y.es ?? y.sol
      setCorregidos(asi.flatMap((a, c) => (a === altos[c] ? [] : [c])))
      setOro([])
      setAltos(asi)
      setOriginal(false)
    },
    pasar: ({ desde }) => {
      suena.parar()
      setI((k) => k + 1)
      setAltos(desde)
      setOriginal(deOido)
      setCambio(false)
      setOro([])
      setCorregidos([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-vistelo-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        {deOido && (
          <div className="min-w-0 flex-1">
            <Segmentado
              nombre="Qué suena"
              opciones={[
                [true, 'Original', 'original'],
                [false, 'El tuyo', 'tuyo'],
              ]}
              elegido={original}
              onElegir={(x) => {
                setOriginal(x)
                suena.empezar()
              }}
            />
          </div>
        )}
      </div>
      <Vistelo
        loop={loop}
        altos={altos}
        mel={mel}
        onPoner={(c, a) => {
          setAltos((l) => l.map((x, k) => (k === c ? a : x)))
          setOriginal(false)
          setCambio(true)
          setOro((l) => l.filter((x) => x !== c))
          limpiar()
          suena.empezar()
        }}
        va={suena.va}
        oro={oro}
        estado={resultado}
        corregidos={corregidos}
      />
    </div>
  )
}

const SIN = [12, 12, 12, 12]

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previo] = useState(leerSeptimas)
  const [x, setX] = useState(previo ?? { loop: 'do', altos: SIN })
  const [tuyo, setTuyo] = useState(Boolean(previo))
  const suena = useMotivo(fraseViste(x))
  const pon = (y) => {
    setX((antes) => ({ ...antes, ...y }))
    setTuyo(true)
    suena.empezar()
  }
  useEffect(() => {
    if (tuyo) guardarSeptimas(x)
  }, [tuyo, x])
  const listo = tuyo && x.altos.some((a) => a !== 12)
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Ponle una séptima por lo menos',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, objetivo, setAccion, siguiente])
  const ids = Object.keys(LOOPS)
  const otro = ids[(ids.indexOf(x.loop) + 1) % ids.length]
  const seSalen = x.altos.flatMap((a, c) => (fuera(x.loop, c, a) ? [cifra(x.loop, c, a)] : []))
  return (
    <div className="flex flex-col gap-3" data-vistelo-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex items-center gap-3">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <Pulsable onClick={() => pon({ loop: otro })} data-otro-loop className="min-h-12 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-900">
          Otro loop
        </Pulsable>
      </div>
      <Vistelo {...x} onPoner={(c, a) => pon({ altos: x.altos.map((y, k) => (k === c ? a : y)) })} va={suena.va} />
      <p className="text-base leading-snug text-zinc-600" aria-live="polite" data-se-salen>
        {seSalen.length > 0 && `${seSalen.join(' y ')} ${seSalen.length > 1 ? 'se salen' : 'se sale'} de la escala. Si te gusta, se queda.`}
      </p>
    </div>
  )
}
