import { useState } from 'react'
import { ESCALON, trazoBits } from '../theory/archivo.js'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'
import { Segmentado } from './exercises/PuntoFiltro.jsx'
import { useBufer } from './exercises/useBufer.js'

const MODOS = [
  ['completa', 'Completa', 'completa'],
  ['escalones', 'Pocos bits', 'escalones'],
  ['soplido', 'Con dither', 'soplido'],
]
const DICE = {
  completa: 'Se apaga suave hasta desaparecer.',
  escalones: 'Ya no caben alturas intermedias: raspa y se corta.',
  soplido: 'Un soplido parejo, y debajo la nota se apaga completa.',
}
const [W, H, MEDIO] = [340, 150, 75]
const ALTO = 420
const trazo = (modo) => trazoBits(modo, W).map((v, x) => `${x ? 'L' : 'M'}${x} ${(MEDIO - v * ALTO).toFixed(1)}`).join('')

/** ESCALONES O SOPLIDO (L32, P4.8; paso `texto` con `escalones: true`): una nota que se apaga con muy pocos bits, con dither y sin él. */
export default function Escalones({ color }) {
  const [modo, setModo] = useState('completa')
  const { sonando, alternar, empezar } = useBufer({ id: 'bits', modo })
  return (
    <section className="flex flex-col gap-3" data-escalones={modo}>
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Segmentado
        nombre="Cómo se guarda"
        columnas={3}
        opciones={MODOS}
        elegido={modo}
        onElegir={(m) => {
          setModo(m)
          empezar()
        }}
      />
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-hidden" role="img" aria-label={`El final de la nota, muy de cerca. ${DICE[modo]}`}>
          {[-2, -1, 0, 1, 2].map((k) => (
            <path key={k} d={`M0 ${MEDIO - k * ESCALON * ALTO}H${W}`} strokeWidth="1" strokeDasharray="3 4" style={{ stroke: 'var(--color-zinc-300)' }} />
          ))}
          {modo !== 'completa' && <path d={trazo('completa')} fill="none" strokeWidth="2" style={{ stroke: 'var(--color-zinc-400)' }} />}
          <path d={trazo(modo)} fill="none" strokeWidth="2.5" strokeLinejoin="round" style={{ stroke: color }} />
        </svg>
        <p className="min-h-12 text-base font-semibold leading-snug text-zinc-700" aria-live="polite">
          {DICE[modo]}
        </p>
      </div>
    </section>
  )
}
