import { useEffect, useState } from 'react'
import { BASES, COLORES, IDS, MEL_COLOR, con, escalaDe, fraseColor, idDe, nomDo, nombreEscala } from '../../theory/colorModos.js'
import ElColor from '../ElColor.jsx'
import { useMotivo } from '../Motivo.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `colorModo` (R20 «El color», A4.2): la casa quieta en Do y una sola nota que se mueve medio tono, mientras la melodía sigue sonando.
 *  - objetivo { tipo: 'explorar', tituloBien, mensaje }: hallar los cuatro modos, desde la mayor y desde la menor. No puntúa.
 *  - { tipo: 'igualar', rondas: [{ idea, es: 'dorico', bien, explicacion }] }: PUNTÚA. De oído, «Original · Tuyo».
 */
export default function ColorEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'igualar' ? Igualar : Explorar
  return <Modo {...props} />
}

/** El bucle y el escalón de la melodía que suena. */
function useColor(esc) {
  const [k, setK] = useState(null)
  const suena = useMotivo(fraseColor({ esc, mel: MEL_COLOR }), (_ms, _c, donde) => {
    const p = donde * 16
    setK(MEL_COLOR.find(([de, dura]) => p >= de && p < de + dura)?.[2] % 7)
  })
  return { ...suena, k: suena.sonando ? k : null }
}

const Cabina = ({ suena, ...que }) => (
  <div className="flex items-center gap-2">
    <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    <div className="min-w-0 flex-1">
      <Segmentado {...que} onElegir={(x) => (que.onElegir(x), suena.empezar())} />
    </div>
  </div>
)

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [base, setBase] = useState('menor')
  const [[g, d], setNota] = useState([1, 0])
  const [hallados, setHallados] = useState(() => new Set())
  const esc = con(BASES[base], g, d)
  const id = idDe(esc)
  const suena = useColor(esc)
  const listo = hallados.size === IDS.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Mueve una sola nota',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-color-paso={listo ? 'listo' : 'jugando'}>
      <Cabina
        suena={suena}
        nombre="Desde cuál"
        opciones={[
          ['mayor', 'Mayor', 'mayor'],
          ['menor', 'Menor', 'menor'],
        ]}
        elegido={base}
        onElegir={(x) => {
          setBase(x)
          setNota([1, 0])
        }}
      />
      <ul className="grid grid-cols-4 gap-1.5" data-hallados={hallados.size}>
        {IDS.map((x) => (
          <li key={x} className={`rounded-xl py-1 text-center text-sm font-semibold transition-colors ${id === x ? 'bg-armonia-relleno text-blanco' : hallados.has(x) ? 'bg-armonia-suave text-armonia-tinta' : 'bg-zinc-100 text-zinc-600'}`}>
            {hallados.has(x) ? COLORES[x].nombre : '?'}
          </li>
        ))}
      </ul>
      <ElColor
        base={BASES[base]}
        g={g}
        d={d}
        suena={suena.k}
        onPoner={(k, x) => {
          setNota([k, x])
          const nuevo = idDe(con(BASES[base], k, x))
          if (nuevo) setHallados((l) => new Set([...l, nuevo]))
          return true
        }}
        onSoltar={suena.empezar}
      />
      <p className="text-center font-titulo text-xl font-bold leading-6 text-armonia-tinta" data-nombre-color aria-live="polite">
        {nombreEscala(esc)}
        {id && <span className="font-sans text-base font-medium text-zinc-600"> · {COLORES[id].base} con {nomDo(esc, g)}</span>}
      </p>
    </div>
  )
}

function Igualar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const y = rondas[i]
  const color = COLORES[y.es]
  const [[g, d], setNota] = useState([1, 0])
  const [tuyo, setTuyo] = useState(false)
  const [oro, setOro] = useState(null)
  const base = BASES[color.base]
  const suena = useColor(tuyo ? con(base, g, d) : escalaDe(y.es))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: d !== 0,
    ayuda: 'Mueve la nota que cambió',
    falla: (z) => {
      const suya = COLORES[z.es]
      setTuyo(true)
      if (g === suya.g && d === suya.d) return null
      setOro(suya.g)
      return 'otra'
    },
    aviso: () => ['Esa no es.', 'Prueba con **la de oro**.', true],
    respuesta: (res, z) => [res === 'bien' ? z.bien : `Era ${COLORES[z.es].nombre.toLowerCase()}.`, z.explicacion, true],
    resolver: (z) => {
      setOro(null)
      setNota([COLORES[z.es].g, COLORES[z.es].d])
    },
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setNota([1, 0])
      setTuyo(false)
      setOro(null)
    },
  })
  return (
    <div className="flex flex-col gap-3" data-color-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={y.idea} />
      <Cabina
        suena={suena}
        nombre="Qué suena"
        opciones={[
          [false, 'Original', 'original'],
          [true, 'Tuyo', 'tuyo'],
        ]}
        elegido={tuyo}
        onElegir={setTuyo}
      />
      <ElColor
        base={base}
        g={g}
        d={d}
        tapada={!tuyo && !resultado}
        suena={suena.k}
        oro={oro}
        estado={resultado}
        onPoner={(k, x) => {
          setTuyo(true)
          setNota([k, x])
          if (oro !== null && k === oro) setOro(null)
          limpiar()
          return true
        }}
        onSoltar={suena.empezar}
      />
    </div>
  )
}
