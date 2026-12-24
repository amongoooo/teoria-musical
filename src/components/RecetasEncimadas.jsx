import { motion } from 'motion/react'
import { useState } from 'react'
import { con, encimadas } from '../theory/capas.js'
import { altoBarra } from '../theory/ondas.js'
import { tinta } from '../ui/color.js'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'
import { useOscilador } from './useOscilador.js'

const OPCIONES = [
  { id: 'sola', nombre: 'Sola' },
  { id: 'octava', nombre: '+ Octava', capa: { octava: 1 }, semis: 12 },
  { id: 'quinta', nombre: '+ Quinta', capa: { semis: 7 }, semis: 7 },
]
const HASTA = 8
const [W, H, BASE] = [300, 150, 126]
const PASO = (W - 16) / HASTA

/**
 * RECETAS ENCIMADAS (L22, P3.2; paso `texto` con `encimadas: true`): las barras de una sierra (oscuras) y las de otra que se
 * le suma (del color del área). Donde caen juntas, ORO: por eso la octava no se oye como otra nota. No puntúa.
 */
export default function RecetasEncimadas({ color }) {
  const [id, setId] = useState('sola')
  const o = OPCIONES.find((x) => x.id === id)
  const onda = (x) => (x.capa ? con(x.capa) : { capas: [{ forma: 'sierra' }] })
  const { sonando, alternar, empezar } = useOscilador(onda(o), 'A3')
  const barras = o.capa ? encimadas(o.semis, HASTA) : encimadas(0, HASTA).map((b) => ({ ...b, de: 1 }))
  return (
    <section className="flex flex-col gap-3" data-encimadas={id}>
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Qué se le suma">
        {OPCIONES.map((x) => (
          <Pulsable
            key={x.id}
            data-suma={x.id}
            aria-pressed={id === x.id}
            onClick={() => {
              setId(x.id)
              empezar({ onda: onda(x) })
            }}
            className={`min-h-11 rounded-xl px-0.5 text-base font-semibold transition-colors duration-200 ${id === x.id ? 'bg-white shadow-sm' : 'text-zinc-600'}`}
            style={id === x.id ? { color: tinta(color) } : undefined}
          >
            {x.nombre}
          </Pulsable>
        ))}
      </div>
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${barras.filter((b) => b.de === 'las dos').length} barras caen juntas`}>
          {barras.map((b) => {
            const h = altoBarra(Math.min(1, b.alto)) * (BASE - 8)
            const x = 8 + (b.en - 0.5) * PASO
            const ancho = b.de === 2 ? 11 : 17
            return (
              <motion.rect
                key={b.en}
                data-barra={b.de}
                x={x - ancho / 2}
                width={ancho}
                rx="4"
                initial={{ height: 0, y: BASE }}
                animate={{ height: h, y: BASE - h }}
                transition={RESORTE.suave}
                style={{ fill: b.de === 'las dos' ? 'var(--color-fijate)' : b.de === 2 ? color : 'var(--color-zinc-900)', transition: 'fill 200ms' }}
              />
            )
          })}
          {Array.from({ length: HASTA }, (_, i) => (
            <text key={i} x={8 + (i + 0.5) * PASO} y={H - 7} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: 13 }}>
              {i + 1}
            </text>
          ))}
        </svg>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-zinc-600">
          {[
            ['La primera', 'var(--color-zinc-900)', true],
            ['La que sumas', color, id !== 'sola'],
            ['Caen juntas', 'var(--color-fijate)', id !== 'sola'],
          ].map(([texto, fondo, si]) => (
            <li key={texto} className="flex items-center gap-1.5 transition-opacity duration-200" style={{ opacity: si ? 1 : 0 }}>
              <span className="size-3 rounded-[4px]" style={{ background: fondo }} />
              {texto}
            </li>
          ))}
        </ul>
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </section>
  )
}
