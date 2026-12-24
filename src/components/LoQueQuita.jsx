import { useMemo, useState } from 'react'
import { dibujoFiltrada } from '../theory/filtro.js'
import { tinta } from '../ui/color.js'
import Pulsable from '../ui/Pulsable.jsx'
import DibujoFiltro from './DibujoFiltro.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'
import { useOscilador } from './useOscilador.js'

const HZ = 220
const OPCIONES = [
  { id: 'abierto', nombre: 'Abierto', corte: 12000 },
  { id: 'medias', nombre: 'A medias', corte: 1000 },
  { id: 'cerrado', nombre: 'Cerrado', corte: 230 },
]
const ondaDe = (o) => ({ forma: 'sierra', filtro: { corte: o.corte, reso: 0, pend: 24 } })
const [W, H] = [300, 96]

/**
 * LO QUE EL FILTRO QUITA (L23, P3.3; paso `texto` con `quita: true`): la onda arriba y sus armónicos abajo. Al cerrar el
 * filtro se van las barras de la derecha y los picos de la sierra se redondean, hasta parecer un seno. No puntúa.
 */
export default function LoQueQuita({ color }) {
  const [id, setId] = useState('abierto')
  const onda = ondaDe(OPCIONES.find((o) => o.id === id))
  const { sonando, alternar, empezar } = useOscilador(onda, 'A3')
  const trazo = useMemo(
    () => dibujoFiltrada(ondaDe(OPCIONES.find((o) => o.id === id)), HZ, 2, 300).map((y, i) => `${i ? 'L' : 'M'}${(6 + (i * (W - 12)) / 300).toFixed(1)} ${(H / 2 - y * (H / 2 - 8)).toFixed(1)}`).join(''),
    [id],
  )
  return (
    <section className="flex flex-col gap-3" data-quita={id}>
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Filtro">
        {OPCIONES.map((o) => (
          <Pulsable
            key={o.id}
            data-abre={o.id}
            aria-pressed={id === o.id}
            onClick={() => {
              setId(o.id)
              empezar({ onda: ondaDe(o) })
            }}
            className={`min-h-11 rounded-xl px-0.5 text-base font-semibold transition-colors duration-200 ${id === o.id ? 'bg-white shadow-sm' : 'text-zinc-600'}`}
            style={id === o.id ? { color: tinta(color) } : undefined}
          >
            {o.nombre}
          </Pulsable>
        ))}
      </div>
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-xl bg-zinc-50" role="img" aria-label="La onda que sale del filtro">
          <line x1="6" x2={W - 6} y1={H / 2} y2={H / 2} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-200)' }} />
          <path d={trazo} fill="none" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: color }} />
        </svg>
        <DibujoFiltro valores={onda} hz={HZ} color={color} />
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </section>
  )
}
