import { useRef } from 'react'
import { enEspanol, letra, notasDe } from '../theory/dePaso.js'

const W = 343
const [CX, CY, R] = [W / 2, 156, 124]
const punto = (pc) => {
  const a = ((pc * 30 - 90) * Math.PI) / 180
  return [CX + R * Math.cos(a), CY + R * Math.sin(a)]
}
const figura = (l) => l.map((p) => punto(p).map((v) => v.toFixed(1)).join()).join(' ')
const TONO = { bien: 'var(--color-bien-relleno)', rojo: 'var(--color-mal-relleno)' }

/**
 * LA PAREJA (P16, A5.3; theory/dePaso.js): las 12 notas en un reloj de medios tonos y un acorde que gira. La morada es su bajo: se arrastra o se toca otra (también con las flechas).
 *  - bajo, tipo: 7 | '°7' · onPoner(pc): sin él, quieta · par: las dos notas en oro, con su eje
 *  - dado: el acorde que se compara (su figura, en gris) · ve: si se dibuja el acorde · oro: el intento que no toca las dos · estado: 'bien' | 'rojo'
 */
export default function LaPareja({ bajo, tipo = 7, onPoner, par = [], dado = null, ve = true, oro = false, estado = null }) {
  const mano = useRef(false)
  const svg = useRef(null)
  const conSost = tipo !== 7
  const suyas = ve ? notasDe(bajo, tipo) : [bajo]
  const color = TONO[estado] ?? 'var(--color-armonia-relleno)'
  const nombre = letra(bajo, conSost) + tipo
  const pon = (pc) => onPoner && pc !== bajo && onPoner(pc)
  const cerca = (e) => {
    const b = svg.current.getBoundingClientRect()
    const a = Math.atan2(((e.clientY - b.top) / b.height) * 312 - CY, ((e.clientX - b.left) / b.width) * W - CX)
    return (((Math.round((a * 180) / Math.PI / 30) + 3) % 12) + 12) % 12
  }
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} 312`}
      className="mx-auto block w-full max-w-80 select-none rounded-3xl"
      style={{ touchAction: 'pan-y' }}
      role="slider"
      tabIndex={0}
      aria-label="El bajo del acorde"
      aria-valuemin={0}
      aria-valuemax={11}
      aria-valuenow={bajo}
      aria-valuetext={`${enEspanol(bajo, conSost)}, ${nombre}`}
      aria-disabled={!onPoner}
      data-aire
      data-la-pareja={nombre}
      onPointerMove={(e) => mano.current && pon(cerca(e))}
      onPointerUp={() => (mano.current = false)}
      onPointerCancel={() => (mano.current = false)}
      onKeyDown={(e) => {
        const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: 11, ArrowDown: 11 }[e.key]
        if (!d) return
        e.preventDefault()
        pon((bajo + d) % 12)
      }}
    >
      <circle cx={CX} cy={CY} r={R} fill="none" strokeWidth={2} style={{ stroke: 'var(--color-zinc-300)' }} />
      {dado !== null && <polygon points={figura(notasDe(dado, tipo))} strokeWidth={2.5} strokeLinejoin="round" style={{ fill: 'var(--color-zinc-200)', fillOpacity: 0.6, stroke: 'var(--color-zinc-400)' }} data-dado />}
      {ve && (
        <polygon
          points={figura(suyas)}
          strokeWidth={3}
          strokeLinejoin="round"
          strokeDasharray={oro ? '6 6' : undefined}
          style={{ fill: oro ? 'var(--color-fijate)' : color, fillOpacity: 0.16, stroke: oro ? 'var(--color-fijate)' : color }}
          data-figura
        />
      )}
      {par.length > 0 && <line x1={punto(par[0])[0]} y1={punto(par[0])[1]} x2={punto(par[1])[0]} y2={punto(par[1])[1]} strokeWidth={5} strokeLinecap="round" style={{ stroke: 'var(--color-fijate)' }} />}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = punto(i)
        const [es, doro, en] = [i === bajo, par.includes(i), suyas.includes(i)]
        return (
          <g
            key={i}
            data-nota={i}
            data-par={doro || undefined}
            className={onPoner ? (es ? 'cursor-grab' : 'cursor-pointer') : ''}
            style={{ touchAction: es && onPoner ? 'none' : undefined }}
            onPointerDown={(e) => {
              if (!es || !onPoner) return
              mano.current = true
              svg.current.setPointerCapture(e.pointerId)
            }}
            onClick={() => pon(i)}
          >
            <circle cx={x} cy={y} r={31} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={es ? 25 : 21}
              strokeWidth={es && doro ? 4 : 2.5}
              style={{
                fill: es ? color : doro ? 'var(--color-fijate)' : 'var(--color-white)',
                stroke: es && doro ? 'var(--color-fijate)' : en ? color : doro ? 'var(--color-fijate)' : i === dado ? 'var(--color-zinc-800)' : 'var(--color-zinc-300)',
              }}
            />
            <text x={x} y={y + 5} textAnchor="middle" style={{ fontSize: 15, fontWeight: 700, fill: es ? 'var(--color-blanco)' : doro ? 'var(--color-negro)' : 'var(--color-zinc-800)' }}>
              {enEspanol(i, conSost)}
            </text>
          </g>
        )
      })}
      <rect x={CX - 52} y={CY - 27} width={104} height={54} rx={18} style={{ fill: 'var(--color-white)' }} pointerEvents="none" />
      <text x={CX} y={CY + 10} textAnchor="middle" className="font-dato" style={{ fontSize: 28, fontWeight: 500, fill: 'var(--color-zinc-900)' }} pointerEvents="none">
        {nombre}
      </text>
    </svg>
  )
}
