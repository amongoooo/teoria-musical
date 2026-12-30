import { useEffect, useState } from 'react'
import { guardarFinal, leerFinal, leerRearmonia, leerSeptimas } from '../../progress/armonia.js'
import { acordesDe, columnaEn, comoSeLlama, fallaLlegada, finalNuevo, fraseLlegada, loopEn } from '../../theory/llegada.js'
import { LOOPS_CASAS } from '../../theory/prestamo.js'
import LaSubida from '../LaSubida.jsx'
import { useMotivo } from '../Motivo.jsx'
import Rich from '../Rich.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `llegada` (R24 «La subida», A4.4): una casa, dos acordes que se mueven y la casa de arriba.
 *  - objetivo { tipo: 'explorar', es: [8, 10], tituloBien, mensaje }: hasta que el bajo suba de tono en tono. No puntúa.
 *  - { tipo: 'igualar', rondas: [{ idea, tonica, es, oido?, bien, explicacion }] }: PUNTÚA. Con `oido`, «Original · Tuyo».
 *  - { tipo: 'libre', mensaje }: tu final, después de tu loop; la tarjeta dice cómo se llama y se guarda (progress/armonia.js). No puntúa.
 */
export default function LlegadaEjercicio(props) {
  const Modo = { igualar: Igualar, libre: Libre }[props.paso.objetivo.tipo] ?? Explorar
  return <Modo {...props} />
}

const INICIO = [5, 7]
const pon = (va, i, s) => va.map((x, k) => (k === i ? s : x))

/** El bucle de una llegada y qué columna suena. */
function useLlegada(x) {
  const [col, setCol] = useState(null)
  const frase = fraseLlegada(x)
  const n = frase.compases.length
  const suena = useMotivo(frase, (_ms, _c, c) => setCol(columnaEn(c, n)))
  return { ...suena, col: suena.sonando ? col : null }
}

const Pie = ({ suena, children }) => (
  <div className="flex min-h-14 items-center gap-3">
    <div className="shrink-0">
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    </div>
    <p className="min-w-0 text-base leading-6 text-zinc-700" aria-live="polite" data-dice>
      <Rich>{children}</Rich>
    </p>
  </div>
)

function Explorar({ paso, setAccion, siguiente }) {
  const { es, tituloBien, mensaje } = paso.objetivo
  const [va, setVa] = useState(INICIO)
  const [listo, setListo] = useState(false)
  const suena = useLlegada({ va })
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Haz que suba de tono en tono',
      feedback: listo ? { tipo: 'bien', titulo: tituloBien, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, tituloBien, mensaje, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-llegada-paso={listo ? 'listo' : 'jugando'}>
      <LaSubida
        acordes={acordesDe({ va })}
        va={suena.col}
        onMover={(i, s) => {
          const nueva = pon(va, i, s)
          setVa(nueva)
          if (!fallaLlegada(nueva, es).length) setListo(true)
        }}
        onSoltar={suena.empezar}
      />
      <Pie suena={suena}>{fallaLlegada(va, es).length ? 'Mueve los dos de en medio.' : 'Dos pasos iguales y llegas.'}</Pie>
    </div>
  )
}

function Igualar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [va, setVa] = useState(INICIO)
  const [tuyo, setTuyo] = useState(!rondas[0].oido)
  const [tocado, setTocado] = useState(false)
  const [oro, setOro] = useState([])
  const { idea, tonica, es, oido } = rondas[i]
  const suena = useLlegada({ tonica, va: tuyo ? va : es })
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: tocado,
    ayuda: oido && !tuyo ? 'Escucha y luego toca «Tuyo»' : 'Mueve los dos de en medio',
    falla: (y) => {
      setTuyo(true)
      const f = fallaLlegada(va, y.es)
      setOro(f)
      return f.length ? f : null
    },
    aviso: (f) => (f.length > 1 ? ['Todavía no.', 'Mueve **los dos de oro**.', true] : ['Casi.', 'Mueve **el de oro**.', true]),
    respuesta: (res, y) => [res === 'bien' ? y.bien : `Era ${acordesDe({ tonica: y.tonica, va: y.es }).slice(1).map((a) => a.cifra).join(' – ')}.`, y.explicacion, true],
    resolver: (y) => {
      setOro([])
      setVa(y.es)
    },
    pasar: (y) => {
      suena.parar()
      setI((k) => k + 1)
      setVa(INICIO)
      setTuyo(!y.oido)
      setTocado(false)
      setOro([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-llegada-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        {oido && (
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
        )}
      </div>
      <LaSubida
        acordes={acordesDe({ tonica, va: tuyo ? va : es })}
        va={suena.col}
        tapada={!tuyo && !resultado}
        oro={oro}
        estado={resultado}
        onMover={(k, s) => {
          setVa((v) => pon(v, k, s))
          setTocado(true)
          setOro((l) => l.filter((x) => x !== k))
          limpiar()
        }}
        onSoltar={suena.empezar}
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { mensaje } = paso.objetivo
  const [mio, setMio] = useState(() => leerFinal() ?? finalNuevo(leerSeptimas()?.loop ?? leerRearmonia()?.loop))
  const [tocado, setTocado] = useState(() => Boolean(leerFinal()))
  const suena = useLlegada(mio)
  const nombre = comoSeLlama(mio)
  const cambia = (x) => {
    const y = { ...mio, ...x }
    setMio(y)
    setTocado(true)
    guardarFinal(y)
  }
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tocado,
      ayuda: tocado ? null : 'Elige cómo llega',
      feedback: tocado ? { tipo: 'bien', titulo: nombre, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [tocado, nombre, mensaje, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-llegada-paso={tocado ? 'listo' : 'jugando'} data-loop={mio.loop} data-de={mio.deMenor ? 'menor' : 'mayor'}>
      <Segmentado nombre="Qué loop" columnas={3} opciones={Object.keys(LOOPS_CASAS).map((id) => [id, loopEn(id, mio.deMenor).join(' '), id])} elegido={mio.loop} onElegir={(loop) => cambia({ loop })} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="De dónde vienes"
            opciones={[
              [false, 'Do mayor', 'mayor'],
              [true, 'Do menor', 'menor'],
            ]}
            elegido={mio.deMenor}
            onElegir={(deMenor) => cambia({ deMenor })}
          />
        </div>
      </div>
      <LaSubida
        acordes={acordesDe(mio).slice(-4)}
        va={suena.col}
        onMover={(i, s) => cambia({ va: pon(mio.va, i, s) })}
        onSoltar={() => suena.sonando || suena.tocar(3)}
        onCasa={() => {
          cambia({ luz: !mio.luz })
          if (!suena.sonando) suena.tocar(4, false, fraseLlegada({ ...mio, luz: !mio.luz }))
        }}
      />
    </div>
  )
}
