import { useEffect, useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { cifradoBonito } from '../../theory/progresion.js'
import { acorde, deUnoAOtro, fallaJusto, nom, notaRenglon, renglon } from '../../theory/voces.js'
import { Justo } from '../Hilos.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const renglones = (texto) => texto.split(' ').map(renglon)
const CUANTAS = ['', 'una sola nota', 'dos notas', 'tres notas']

/**
 * Paso `justo` (P13 «Mueve lo justo», A3.4): llegar al acorde que sigue moviendo las menos notas. En Do mayor, solo teclas blancas.
 *  - objetivo { tipo: 'arreglar', rondas: [{ de: 'Cmaj7', a: 'Am7', desde: 'C4 E4 G4 B4', asi, min, explicacion }] }. PUNTÚA.
 */
export default function JustoEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const { de, a, min } = rondas[i]
  const desde = renglones(rondas[i].desde)
  const [v, setV] = useState(desde)
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidas, setCorregidas] = useState([])
  const [sonando, setSonando] = useState(false)
  useEffect(() => () => pararProgramado(), [])
  const tocar = () => {
    reproducir(deUnoAOtro([acorde(de).bajo, ...desde.map(notaRenglon)], [acorde(a).bajo, ...v.map(notaRenglon)]), { alParar: () => setSonando(false) })
    setSonando(true)
  }
  // Se toca con lo que acaba de quedar.
  const [suelto, setSuelto] = useState(0)
  useEffect(() => {
    if (suelto) tocar()
  }, [suelto]) // eslint-disable-line react-hooks/exhaustive-deps
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: 'Arrastra una nota de la derecha',
    falla: (y) => {
      const f = fallaJusto({ ...y, desde }, v)
      setOro(f?.en ?? [])
      return f
    },
    aviso: ({ que, falta, en }, y) => [
      ...{
        fuera: () => [`${en.length > 1 ? 'Las de oro no son' : 'La de oro no es'} de ${cifradoBonito(y.a)}.`, 'Llévala a **la más cercana** que sí sea.'],
        falta: () => [`Todavía falta ${nom(`${falta}4`)}.`, 'Una nota está **repetida**.'],
        demas: () => [`Ya es ${cifradoBonito(y.a)}, pero moviste ${en.length}.`, `Se puede con **${y.min}**: busca cuáles ya eran suyas.`],
      }[que](),
      true,
    ],
    respuesta: (res, y) => [res === 'bien' ? `¡${cifradoBonito(y.a)}!` : 'Era así:', y.explicacion, true],
    resolver: (y) => {
      const asi = renglones(y.asi)
      setCorregidas([0, 1, 2, 3].filter((k) => asi[k] !== v[k]))
      setOro([])
      setV(asi)
      setSuelto((k) => k + 1)
    },
    pasar: (y) => {
      pararProgramado()
      setI((k) => k + 1)
      setV(renglones(y.desde))
      setCambio(false)
      setOro([])
      setCorregidas([])
    },
  })
  const movidas = v.filter((x, k) => x !== desde[k]).length
  return (
    <div className="flex flex-col gap-3" data-justo-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={`Llega a **${cifradoBonito(a)}** moviendo **${CUANTAS[min]}**.`} />
      <div className="flex items-center gap-3">
        <BotonBucle sonando={sonando} onClick={() => (sonando ? pararProgramado() : tocar())} />
        <p className="ml-auto font-dato text-base font-medium text-zinc-700" data-movidas={movidas}>
          {movidas} de {min}
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex justify-between font-dato text-base font-medium text-zinc-900">
          <span className="w-24 text-center">{cifradoBonito(de)}</span>
          <span className="text-center">
            {cifradoBonito(a)} <span className="block text-sm text-zinc-600">{acorde(a).clases.map((n) => nom(`${n}4`)).join(' · ')}</span>
          </span>
        </div>
        <Justo
          desde={desde}
          v={v}
          onPoner={(k, x) => {
            setV((l) => l.map((y, j) => (j === k ? x : y)))
            setCambio(true)
            setOro((l) => l.filter((y) => y !== k))
            limpiar()
          }}
          onSoltar={() => setSuelto((k) => k + 1)}
          oro={oro}
          estado={resultado}
          corregidas={corregidas}
        />
      </div>
    </div>
  )
}
