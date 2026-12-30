import { useRef } from 'react'
import { PELDANOS, salto } from '../theory/llegada.js'

const CW = 86
const PASO = 14
const alto = (s) => 24 + (12 - s) * PASO
const H = alto(0) + 44
const cx = (c) => c * CW + CW / 2
const PINTA = {
  casa: ['var(--color-zinc-800)', 'var(--color-zinc-50)'],
  mio: ['var(--color-armonia-relleno)', 'var(--color-blanco)'],
  bien: ['var(--color-bien-relleno)', 'var(--color-blanco)'],
  rojo: ['var(--color-mal-relleno)', 'var(--color-blanco)'],
  tapado: ['var(--color-zinc-200)', 'var(--color-zinc-700)'],
}

/**
 * LA SUBIDA (R24, A4.4; theory/llegada.js): de una casa a la de arriba pasando por dos acordes. La altura es el bajo.
 * Los dos de en medio se tocan o se arrastran arriba y abajo (también con ↑ ↓); entre columnas, cuánto se mueve el bajo.
 *  - acordes: los cuatro de `acordesDe` · onMover(i, semitonos), onSoltar() · va: la columna que suena
 *  - tapada: suena la original (sería la respuesta) · oro: [0 | 1] · estado: 'bien' | 'rojo'
 *  - onCasa: tocar la última casa (en «Tu final», cambia entre mayor y menor)
 */
export default function LaSubida({ acordes, onMover, onSoltar, onCasa, va = null, tapada = false, oro = [], estado = null }) {
  const mano = useRef(null)
  const quieta = tapada || Boolean(estado)
  const mueve = (i, y, caja) => {
    const s = 12 - (((y - caja.top) * H) / caja.height - 24) / PASO
    const cerca = PELDANOS.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a))
    if (cerca === acordes[i + 1].s) return
    mano.current = true
    onMover(i, cerca)
  }
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-2" data-aire data-la-subida={tapada ? '?' : acordes.map((a) => a.cifra).join(' ')}>
      <div className="relative">
        <svg viewBox={`0 0 344 ${H}`} className="block w-full select-none" role="img" aria-label={tapada ? 'La original' : acordes.map((a) => a.cifra).join(', ')}>
          {acordes.map((_, c) => (
            <rect key={c} x={c * CW + 3} y={0} width={CW - 6} height={H} rx={16} style={{ fill: va === c ? 'var(--color-sky-100)' : 'var(--color-zinc-100)', transition: 'fill .12s' }} />
          ))}
          {[1, 2].flatMap((c) => PELDANOS.map((s) => <circle key={`${c}-${s}`} cx={cx(c)} cy={alto(s)} r={3.5} style={{ fill: 'var(--color-zinc-400)' }} />))}
          {!tapada && <polyline points={acordes.map((a, c) => `${cx(c)},${alto(a.s)}`).join(' ')} fill="none" strokeWidth={3} strokeLinejoin="round" style={{ stroke: 'var(--color-zinc-400)' }} />}
          {acordes.map((a, c) => {
            const mio = c === 1 || c === 2
            const [fondo, tinta] = PINTA[mio ? (tapada ? 'tapado' : (estado ?? 'mio')) : 'casa']
            const y = alto(tapada && mio ? 6 : a.s)
            return (
              <g key={c}>
                {oro.includes(c - 1) && mio && !tapada && <rect x={cx(c) - 38} y={y - 24} width={76} height={48} rx={18} fill="none" strokeWidth={3.5} style={{ stroke: 'var(--color-fijate)' }} data-oro={c - 1} />}
                <rect x={cx(c) - 34} width={68} height={40} rx={14} style={{ y: y - 20, fill: fondo, transition: 'y .14s, fill .12s' }} />
                <text x={cx(c)} y={y + 7} textAnchor="middle" className="font-dato" style={{ fill: tinta, fontSize: 20, fontWeight: 500 }}>
                  {tapada && mio ? '?' : a.cifra}
                </text>
                <text x={cx(c)} y={H - 7} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-700)', fontSize: 15 }}>
                  {tapada && mio ? '' : a.num}
                </text>
              </g>
            )
          })}
        </svg>
        {!quieta &&
          [0, 1].map((i) => (
            <div
              key={i}
              role="slider"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label={`Acorde ${i + 2}`}
              aria-valuemin={0}
              aria-valuemax={PELDANOS.length - 1}
              aria-valuenow={PELDANOS.indexOf(acordes[i + 1].s)}
              aria-valuetext={acordes[i + 1].cifra}
              data-mueve={i}
              className="absolute inset-y-0 cursor-grab rounded-2xl"
              style={{ left: `${25 * (i + 1)}%`, width: '25%', touchAction: 'none' }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                mano.current = false
                mueve(i, e.clientY, e.currentTarget.getBoundingClientRect())
              }}
              onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && mueve(i, e.clientY, e.currentTarget.getBoundingClientRect())}
              onPointerUp={() => mano.current && onSoltar()}
              onKeyDown={(e) => {
                const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
                const s = d && PELDANOS[PELDANOS.indexOf(acordes[i + 1].s) + d]
                if (!d) return
                e.preventDefault()
                if (s === undefined) return
                onMover(i, s)
                onSoltar()
              }}
            />
          ))}
        {!quieta && onCasa && (
          <button type="button" className="absolute inset-y-0 right-0 w-1/4 cursor-pointer rounded-2xl" aria-label={`La casa del final: ${acordes[3].cifra}. Cambiar`} data-casa={acordes[3].cifra} onClick={onCasa}>
            <span className="absolute inset-x-0 flex justify-center text-zinc-600" style={{ top: `${(100 * (alto(12) + 26)) / H}%` }} aria-hidden>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 16V4M3 7l3-3 3 3M14 4v12M11 13l3 3 3-3" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <p className="mt-1 flex justify-around px-[12.5%] text-center text-[13px] font-semibold leading-5 text-zinc-600" data-saltos>
        {[0, 1, 2].map((c) => (
          <span key={c} className="flex-1 whitespace-nowrap">
            {tapada ? '\u00a0' : salto(acordes[c].s, acordes[c + 1].s)}
          </span>
        ))}
      </p>
    </div>
  )
}
