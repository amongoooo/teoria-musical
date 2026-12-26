import { useEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { LARGO, dB, medir, nube } from '../theory/ancho.js'
import { SR } from '../theory/cortes.js'

const [W, H, CX, CY, PISO, ANCHO] = [340, 134, 170, 54, 113, 140]
const N = 340
export const COLOR_MARCA = { oro: 'var(--color-fijate)', bien: 'var(--color-bien)', mal: 'var(--color-mal)' }
const entre = (v, a, b) => Math.max(a, Math.min(b, v))
const cincuentavos = (w) => Math.round(entre(w, 0, 1) * 50) / 50

/**
 * LA NUBE (S52, P4.5): un puntito por muestra; hacia arriba, lo que es igual en los dos lados, y de lado, lo que cambia. Una raya parada es el
 * mismo sonido en los dos oídos. Se arrastra desde cualquier parte para abrirla o cerrarla.
 *  - x: { que, manera, w } · una: en una sola bocina, todo cae en la raya · segundo: ref con por dónde va (null = callada)
 *  - onAbrir(w) (sin él, no se mueve) · marca: 'oro' | 'bien' | 'mal'
 */
export default function Nube({ x, una = false, segundo, sonando, onAbrir, marca }) {
  const puntos = useRef(null)
  const jala = useRef(null)
  const quieto = useReducedMotion()
  const { que, manera, w } = x
  const corre = sonando && !quieto
  useEffect(() => {
    const pintar = (seg) => {
      const quieta = seg == null
      const lista = nube({ que, manera, w }, N, quieta ? 0 : Math.floor(Math.max(0, seg) * SR) % LARGO, quieta ? Math.floor(LARGO / N) : 9)
      const d = lista.map(([s, m]) => `M${(CX + entre(una ? 0 : s * 250, -145, 145)).toFixed(1)} ${(CY - entre(m * 170, -48, 48)).toFixed(1)}h.01`)
      puntos.current?.setAttribute('d', d.join(''))
    }
    if (!corre) return pintar(null)
    let marco = 0
    const tic = () => {
      pintar(segundo.current)
      marco = requestAnimationFrame(tic)
    }
    tic()
    return () => cancelAnimationFrame(marco)
  }, [que, manera, w, una, corre, segundo])

  const color = COLOR_MARCA[marca] ?? 'var(--color-zinc-800)'
  const [a, b] = [CX - ANCHO * w, CX + ANCHO * w]
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block w-full cursor-ew-resize rounded-3xl border border-zinc-200 bg-white select-none"
      style={{ touchAction: onAbrir ? 'pan-y' : undefined }}
      role="slider"
      tabIndex={onAbrir ? 0 : -1}
      aria-label="Qué tan abierto"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(w * 100)}
      aria-valuetext={`${Math.round(w * 100)} % abierto`}
      aria-disabled={!onAbrir}
      data-nube={w}
      data-marca={marca}
      onPointerDown={(e) => {
        if (!onAbrir) return
        const c = e.currentTarget.getBoundingClientRect()
        e.currentTarget.setPointerCapture(e.pointerId)
        jala.current = { x: e.clientX, w, z: (W / c.width / ANCHO) * (e.clientX < c.left + c.width / 2 ? -1 : 1) }
      }}
      onPointerMove={(e) => {
        const j = jala.current
        if (!j || !onAbrir) return
        const nuevo = cincuentavos(j.w + (e.clientX - j.x) * j.z)
        if (nuevo !== w) onAbrir(nuevo)
      }}
      onPointerUp={() => (jala.current = null)}
      onPointerCancel={() => (jala.current = null)}
      onKeyDown={(e) => {
        const d = { ArrowRight: 0.04, ArrowUp: 0.04, ArrowLeft: -0.04, ArrowDown: -0.04 }[e.key]
        if (!d || !onAbrir) return
        e.preventDefault()
        onAbrir(cincuentavos(w + d))
      }}
    >
      <path d={`M${CX} 8V${PISO - 14}M20 ${PISO}H320`} strokeWidth="2" style={{ stroke: 'var(--color-zinc-200)' }} />
      <path ref={puntos} fill="none" strokeWidth="3.4" strokeLinecap="round" opacity="0.7" style={{ stroke: 'var(--color-produccion)' }} />
      <g opacity={una ? 0.3 : 1} style={{ stroke: color, fill: color, transition: 'opacity 200ms' }}>
        <path d={`M${a} ${PISO}H${b}`} strokeWidth="4" />
        {[a, b].map((cx, i) => (
          <circle key={i} cx={cx} cy={PISO} r="11" strokeWidth="3" style={{ stroke: 'var(--color-white)' }} />
        ))}
      </g>
      <g fontSize="14" fontWeight="600" style={{ fill: 'var(--color-zinc-500)' }}>
        <text x="14" y="22">
          Izq.
        </text>
        <text x={W - 14} y="22" textAnchor="end">
          Der.
        </text>
      </g>
    </svg>
  )
}

const alto = 46
/** De grave a agudo, lo que queda en una bocina (a color) y lo que se pierde (en oro). */
export function LoQueQueda({ x }) {
  const { que, manera, w } = x
  const { barras, pierde } = useMemo(() => medir({ que, manera, w }), [que, manera, w])
  const db = Math.round(pierde * 10) / 10
  return (
    <div className="flex flex-col gap-1" data-queda={db}>
      <p className="flex justify-between gap-2 text-sm font-medium text-zinc-500">
        <span>Grave</span>
        <span className="text-zinc-700">
          En una bocina: <span className="font-dato text-zinc-900">{db > 15 ? 'casi nada' : db ? `−${String(db).replace('.', ',')} dB` : '0 dB'}</span>
        </span>
        <span>Agudo</span>
      </p>
      <svg viewBox={`0 0 340 ${alto + 2}`} className="block w-full" role="img" aria-label={`En una bocina pierde ${db} decibeles`}>
        {barras.map((b, i) => {
          const h = Math.max(2, b.alto * alto)
          const k = h * entre(1 + dB(b.queda) / 24, 0, 1)
          return (
            <g key={i}>
              <rect x={5 + i * 11} y={alto + 1 - h} width="8" height={h} rx="3" opacity="0.4" style={{ fill: 'var(--color-fijate)' }} />
              <rect x={5 + i * 11} y={alto + 1 - k} width="8" height={k} rx="3" style={{ fill: 'var(--color-produccion)' }} />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
