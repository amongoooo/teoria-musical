import { useRef } from 'react'
import { SEMIS, TOPE, comunes, notasDe, raizA } from '../theory/mediantes.js'

const [W, ALTO, AIRE, BOLA] = [343, 13, 14, 18]
const H = (2 * TOPE + 8) * ALTO + 2 * AIRE
const [X0, X1] = [96, 236]
const y = (s) => AIRE + (TOPE + 7 - s + 0.5) * ALTO
const TONO = { bien: 'var(--color-bien-relleno)', rojo: 'var(--color-mal-relleno)' }

/**
 * UNA SE QUEDA (P17, A5.4; theory/mediantes.js): un acorde quieto y al lado el mismo, que se desliza entero por las 12 notas. La que no se mueve, en oro con su línea. Se arrastra la columna morada (también con las flechas).
 *  - raiz: la del quieto ('G') · tipo: '' | 'm' · d: cuánto se movió, en semitonos · onPoner(d), onSoltar() · sin onPoner, quieto · tope: hasta dónde llega
 *  - ve: si se dicen todas las notas y la línea; si no, solo la fundamental · estado: 'bien' | 'rojo'
 */
export default function UnaSeQueda({ raiz, tipo = '', d, onPoner, onSoltar, tope = TOPE, ve = true, estado = null }) {
  const svg = useRef(null)
  const mano = useRef(null)
  const nueva = raizA(raiz, d, tipo)
  const quedan = ve && d ? comunes(d, tipo) : []
  const color = TONO[estado] ?? 'var(--color-armonia-relleno)'
  const pon = (x) => {
    const z = Math.max(-tope, Math.min(tope, x))
    if (z !== d) onPoner(z)
  }
  const suelta = () => {
    if (mano.current && mano.current.d !== d) onSoltar?.()
    mano.current = null
  }
  const columna = (x, s0, notas, lado, suya) =>
    SEMIS[tipo].map((v, i) => {
      const oro = quedan.some((k) => k[lado] === i)
      return (
        <g key={i} data-oro={oro || undefined}>
          <circle cx={x} cy={y(s0 + v)} r={BOLA} strokeWidth={2} style={{ fill: oro ? 'var(--color-fijate)' : suya ? color : 'var(--color-white)', stroke: oro ? 'var(--color-fijate)' : suya ? color : 'var(--color-zinc-400)' }} />
          <text x={x} y={y(s0 + v) + 5} textAnchor="middle" style={{ fontSize: 14, fontWeight: 700, fill: oro ? 'var(--color-negro)' : suya ? 'var(--color-blanco)' : 'var(--color-zinc-800)' }}>
            {ve || !i ? notas[i] : '?'}
          </text>
        </g>
      )
    })
  const capsula = (x, s0) => ({ x: x - 34, y: y(s0 + 7) - 24, width: 68, height: 7 * ALTO + 48, rx: 32 })
  const nombre = (x, s0, t) => (
    <text x={x} y={y(s0 + 3.5) + 9} textAnchor="middle" className="font-dato" style={{ fontSize: 24, fontWeight: 500, fill: 'var(--color-zinc-900)' }}>
      {t}
    </text>
  )
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto block w-full max-w-80 select-none rounded-3xl"
      style={{ touchAction: 'pan-y' }}
      role="slider"
      tabIndex={0}
      aria-label="Mover el acorde"
      aria-orientation="vertical"
      aria-valuemin={-tope}
      aria-valuemax={tope}
      aria-valuenow={d}
      aria-valuetext={nueva + tipo}
      aria-disabled={!onPoner}
      data-aire
      data-una-se-queda={nueva + tipo}
      onPointerMove={(e) => mano.current && pon(mano.current.d + Math.round(((mano.current.y - e.clientY) * W) / svg.current.getBoundingClientRect().width / ALTO))}
      onPointerUp={suelta}
      onPointerCancel={suelta}
      onKeyDown={(e) => {
        const paso = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
        if (!paso || !onPoner) return
        e.preventDefault()
        pon(d + paso)
        onSoltar?.()
      }}
    >
      {Array.from({ length: 2 * TOPE + 8 }, (_, i) => i - TOPE).map((s) => (
        <rect key={s} x={0} y={y(s) - ALTO / 2 + 0.5} width={W} height={ALTO - 1} rx={3} style={{ fill: 'var(--color-zinc-100)', opacity: s % 2 ? 0.35 : 1 }} />
      ))}
      {quedan.map(([i]) => (
        <line key={i} x1={X0} x2={X1} y1={y(SEMIS[tipo][i])} y2={y(SEMIS[tipo][i])} strokeWidth={6} strokeLinecap="round" style={{ stroke: 'var(--color-fijate)' }} data-queda={notasDe(raiz, tipo)[i]} />
      ))}
      <rect {...capsula(X0, 0)} style={{ fill: 'var(--color-zinc-300)', fillOpacity: 0.55 }} />
      {columna(X0, 0, notasDe(raiz, tipo), 0, false)}
      {nombre(31, 0, raiz + tipo)}
      <g style={{ transform: `translateY(${-d * ALTO}px)` }}>
        <rect
          {...capsula(X1, 0)}
          strokeWidth={2.5}
          className={onPoner ? 'cursor-grab' : ''}
          style={{ fill: color, fillOpacity: 0.18, stroke: color, touchAction: onPoner ? 'none' : undefined }}
          data-columna
          onPointerDown={(e) => {
            if (!onPoner) return
            mano.current = { y: e.clientY, d }
            svg.current.setPointerCapture(e.pointerId)
          }}
        />
        <g pointerEvents="none">{columna(X1, 0, notasDe(nueva, tipo), 1, true)}</g>
        {nombre(304, 0, nueva + tipo)}
      </g>
    </svg>
  )
}
