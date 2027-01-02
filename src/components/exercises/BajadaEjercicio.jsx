import { useState } from 'react'
import { BPM_BAJADA, fallaBajada, fraseCadena, porMitad } from '../../theory/cadenas.js'
import LaBajada from '../LaBajada.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useMitades } from './useMitades.js'

/** Al empezar, las voces que se dibujan van planas desde su primer punto. */
const planas = ({ sol, mueve }) => sol.map((l, i) => (mueve.includes(i) ? l.map(() => l[0]) : l))
const frase = (compases, voces) => fraseCadena(compases, { bpm: BPM_BAJADA, voces: porMitad(voces) })

/**
 * Paso `bajada` (R30 «La bajada», A5.2): dos voces sobre una cadena; cada punto debe ser la 3.ª o la 7.ª de su acorde, sin saltar más de un tono. PUNTÚA.
 *  - objetivo { rondas: [{ idea, compases: ['Em7 A7', 'Dm7 G7', 'Cmaj7'], sol: [[midi × 5] arriba, [midi × 5] abajo], mueve: [0 | 1], bien, explicacion }] }
 */
export default function BajadaEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [voces, setVoces] = useState(() => planas(rondas[0]))
  const [toco, setToco] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const { idea, compases, sol, mueve } = rondas[i]
  const suena = useMitades(frase(compases, voces))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: toco,
    ayuda: 'Toca una altura o dibuja la línea',
    falla: () => {
      const f = fallaBajada(voces, compases, mueve)
      setOro(f?.en ?? [])
      return f
    },
    aviso: (f) => (f.que === 'nota' ? [`En ${f.acorde}, busca su 3.ª o su 7.ª.`, 'Y que cada voz lleve **una distinta**.', true] : ['Son sus notas, pero salta.', 'Que baje **de cerca**: un tono o menos.', true]),
    respuesta: (_res, y) => [y.bien, y.explicacion, true],
    resolver: (y) => {
      setCorregidos(y.sol.flatMap((l, v) => l.flatMap((m, c) => (m === voces[v][c] ? [] : [[v, c]]))))
      setOro([])
      setVoces(y.sol)
    },
    pasar: (y) => {
      suena.parar()
      setI((k) => k + 1)
      setVoces(planas(y))
      setToco(false)
      setOro([])
      setCorregidos([])
    },
  })
  const con = (l, [v, c, m]) => l.map((x, k) => (k === v ? x.map((n, j) => (j === c ? m : n)) : x))
  return (
    <div className="flex flex-col gap-3" data-bajada-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <div className="flex items-center justify-between gap-3">
        <Instruccion texto={idea} />
        <div className="shrink-0">
          <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        </div>
      </div>
      <LaBajada
        compases={compases}
        voces={voces}
        mueve={mueve}
        techo={sol[0][0]}
        piso={sol[1].at(-1)}
        va={suena.mitad === null ? null : Math.min(4, suena.mitad)}
        oro={oro}
        estado={resultado}
        corregidos={corregidos}
        onPunto={(v, c, m) => {
          setVoces((l) => con(l, [v, c, m]))
          setToco(true)
          setOro([])
          limpiar()
        }}
        onSoltar={(c, punto) => suena.sonando || (c === null ? suena.tocar() : suena.tocar(Math.floor(c / 2), true, frase(compases, punto[1] ? con(voces, punto) : voces)))}
      />
    </div>
  )
}
