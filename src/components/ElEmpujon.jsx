import { EMPUJA, sensible, sigue } from '../theory/dominantes.js'
import Pulsable from '../ui/Pulsable.jsx'

const ORILLA = { bien: 'border-bien', rojo: 'border-mal', oro: 'border-fijate' }

/**
 * EL EMPUJÓN (R28, A5.1; theory/dominantes.js): cuatro compases partidos en dos. Tocar uno pone en su segunda mitad el V7 del que sigue, y una flecha dice qué nota sube a él.
 * El último empuja al primero: su flecha sale por la orilla. El que va a la casa (G7 → C) va en gris: ya era de Do mayor.
 *  - loop: ['C', 'Am', 'Dm', 'G'] · con: [compases con empujón] · onTocar(c)
 *  - va: el compás que suena · oro: el de la pista · estado: 'bien' | 'rojo', con `es`: los que eran
 */
export default function ElEmpujon({ loop, con, onTocar, va = null, oro = null, estado = null, es = [] }) {
  return (
    <div className="-mx-1.5 flex flex-col" data-aire data-empujon={[...con].sort().join('') || 'nada'}>
      <svg viewBox="0 0 348 60" className="w-full overflow-visible" aria-hidden>
        {con.map((c) => {
          const [de, a] = sensible(sigue(loop, c))
          const casa = sigue(loop, c) === 'C'
          const fin = c === 3
          const x = 88 * c + 63
          const x2 = x + 47
          return (
            <g key={c} data-flecha={c} style={{ stroke: casa ? 'var(--color-zinc-500)' : 'var(--color-fijate)', fill: casa ? 'var(--color-zinc-600)' : 'var(--color-fijate-tinta)' }}>
              <path
                d={fin ? `M${x} 57Q${x} 39 345 39M339 33l7 6-7 6` : `M${x} 57C${x} 27 ${x2} 27 ${x2} 54M${x2 - 6} 48l6 7 6-7`}
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text x={fin ? 347 : (x + x2) / 2} y="19" textAnchor={fin ? 'end' : 'middle'} stroke="none" className="font-dato" style={{ fontSize: 13, fontWeight: 500 }}>
                {de}→{a}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="grid grid-cols-4 gap-1.5">
        {loop.map((a, c) => {
          const si = con.includes(c)
          const v7 = EMPUJA[sigue(loop, c)]
          const marca = estado && es.includes(c) ? estado : oro === c ? 'oro' : null
          return (
            <Pulsable
              key={c}
              disabled={Boolean(estado)}
              aria-pressed={si}
              aria-label={`Compás ${c + 1}: ${a}${si ? `, y ${v7} empuja a ${sigue(loop, c)}` : ''}`}
              data-compas={c}
              data-marca={marca ?? undefined}
              onClick={() => onTocar(c)}
              className={`grid h-24 grid-cols-2 items-center rounded-2xl border-2 p-0.5 font-dato font-medium transition-colors duration-150 ${marca === 'oro' ? 'bg-fijate-suave' : va === c ? 'bg-sky-100' : 'bg-white'} ${ORILLA[marca] ?? (va === c ? 'border-sky-400' : 'border-zinc-200')}`}
            >
              <span className="text-center text-xl text-zinc-900">{a}</span>
              <span className={`grid h-full place-items-center rounded-xl text-lg ${si ? 'bg-armonia-relleno text-blanco' : 'border-2 border-dashed border-zinc-200'}`} data-mitad={si ? v7 : undefined}>
                {si ? v7 : ''}
              </span>
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}
