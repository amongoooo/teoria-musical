import { useEffect, useMemo, useRef } from 'react'
import { SUYO, conSigno, enCinta } from '../theory/afinar.js'
import { COMPAS, disco, duraDisco } from '../theory/samples.js'
import { claro, oscuro, tinta } from '../ui/color.js'
import { picos } from './OndaSample.jsx'

const [W, H] = [300, 184]
const [M, ARRIBA, ABAJO] = [22, 24, 24]
const tope = (v, a, b) => Math.max(a, Math.min(b, v))

/**
 * EL MAPA DE NOTA Y TEMPO (S41, P3.12, theory/afinar.js): de lado, el tempo; hacia arriba, la nota (semitonos). La línea es la cinta: lo que
 * pasa al cambiar la velocidad de un disco.
 *  - semis, bpm: dónde está el punto · modo: 'cinta' (el punto no sale de la línea) | 'estirar' · alto: hasta cuántos semitonos se ve
 *  - suyo: el tempo del sample · meta: { semis, bpm } en oro (tu canción) · onMover({ semis, bpm }): si se puede mover
 */
export default function MapaAfinar({ semis, bpm, modo, alto = 6, suyo = SUYO, meta = null, onMover, color = 'var(--color-produccion)', linea = color }) {
  const svg = useRef(null)
  const dedo = useRef(false)
  const [b0, b1] = [enCinta(-alto, suyo), enCinta(alto, suyo)]
  const X = (b) => M + (Math.log2(b / b0) / Math.log2(b1 / b0)) * (W - 2 * M)
  const Y = (n) => ARRIBA + ((alto - n) / (2 * alto)) * (H - ARRIBA - ABAJO)
  const cinta = modo === 'cinta'
  const mover = (n, b) => {
    const s = tope(Math.round(n), -alto, alto)
    // Las decenas (y su propio tempo) jalan un poco.
    const redondo = Math.round(b / 10) * 10
    const nuevo = { semis: s, bpm: cinta ? enCinta(s, suyo) : tope(Math.abs(b - redondo) <= 1.5 ? redondo : Math.round(b), Math.ceil(b0), Math.floor(b1)) }
    if (nuevo.semis !== semis || nuevo.bpm !== bpm) onMover(nuevo)
  }
  const llevar = (e) => {
    const r = svg.current.getBoundingClientRect()
    const ux = tope((((e.clientX - r.left) / r.width) * W - M) / (W - 2 * M), 0, 1)
    const uy = tope((((e.clientY - r.top) / r.height) * H - ARRIBA) / (H - ARRIBA - ABAJO), 0, 1)
    const n = alto - uy * 2 * alto
    mover(cinta ? (n + ux * 2 * alto - alto) / 2 : n, b0 * (b1 / b0) ** ux)
  }
  const [px, py] = [X(bpm), Y(semis)]
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className={`h-auto w-full select-none rounded-2xl bg-zinc-50 ${onMover ? 'cursor-pointer' : ''}`}
      style={onMover ? { touchAction: 'none' } : undefined}
      role={onMover ? 'slider' : 'img'}
      tabIndex={onMover ? 0 : undefined}
      aria-label="Nota y tempo"
      aria-valuemin={onMover ? -alto : undefined}
      aria-valuemax={onMover ? alto : undefined}
      aria-valuenow={onMover ? semis : undefined}
      aria-valuetext={`${conSigno(semis)} semitonos, a ${Math.round(bpm)}`}
      data-mapa={`${semis},${Math.round(bpm)}`}
      onPointerDown={
        onMover &&
        ((e) => {
          dedo.current = true
          e.currentTarget.setPointerCapture?.(e.pointerId)
          llevar(e)
        })
      }
      onPointerMove={onMover && ((e) => dedo.current && llevar(e))}
      onPointerUp={() => (dedo.current = false)}
      onPointerCancel={() => (dedo.current = false)}
      onKeyDown={
        onMover &&
        ((e) => {
          const k = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }[e.key]
          if (!k) return
          e.preventDefault()
          const s = tope(semis + k[0] + (cinta ? k[1] : 0), -alto, alto)
          onMover({ semis: s, bpm: cinta ? enCinta(s, suyo) : tope(Math.round(bpm) + k[1], Math.ceil(b0), Math.floor(b1)) })
        })
      }
    >
      <path d={Array.from({ length: 2 * alto + 1 }, (_, i) => `M${M} ${Y(i - alto).toFixed(1)}H${W - M}`).join('')} strokeWidth="1" style={{ stroke: 'var(--color-zinc-200)' }} />
      <path d={`M${M} ${Y(0)}H${W - M}M${X(suyo)} ${ARRIBA}V${H - ABAJO}`} strokeWidth="1.500" style={{ stroke: 'var(--color-zinc-300)' }} />
      {meta && <path data-meta d={`M${M - 6} ${Y(meta.semis)}H${W - M + 6}M${X(meta.bpm)} ${ARRIBA - 4}V${H - ABAJO + 4}`} strokeWidth="3" strokeLinecap="round" style={{ stroke: 'var(--color-fijate)' }} />}
      <path d={`M${X(b0)} ${Y(-alto)}L${X(b1)} ${Y(alto)}`} strokeWidth={cinta ? 4 : 2} strokeDasharray={cinta ? undefined : '2 7'} strokeLinecap="round" style={{ stroke: linea, opacity: cinta ? 1 : 0.7 }} data-linea-cinta />
      <g className="font-sans" fontSize="12.500" style={{ fill: 'var(--color-zinc-600)' }}>
        <text x={W / 2} y="16" textAnchor="middle">más agudo</text>
        <text x={M - 8} y={H - 7}>más lento</text>
        <text x={W - M + 8} y={H - 7} textAnchor="end">más rápido</text>
      </g>
      <circle cx={X(suyo)} cy={Y(0)} r="5" style={{ fill: 'var(--color-zinc-400)' }} />
      <circle cx={px} cy={py} r="13" strokeWidth="3" style={{ fill: oscuro(color), stroke: 'var(--color-white)' }} data-punto />
    </svg>
  )
}

/**
 * EL LARGO del sample (S41): su onda, tan ancha como dura. Con `compas` (s), las líneas de oro son los tiempos de tu canción: lo que se sale,
 * en gris. `dura` = lo que dura ahora · `cabe` = segundos que entran en el dibujo · donde() = el segundo que suena, o null.
 */
export function TiraLargo({ id, dura, cabe, compas = null, donde, color }) {
  const d = disco(id)
  const n = 110
  const l = useMemo(() => picos(d, 0, duraDisco(id), n), [d, id])
  const X = (t) => 8 + (t / cabe) * (W - 16)
  const dentro = compas ?? dura
  const trazo = (si) => l.map((p, i) => [((i + 0.5) / n) * dura, Math.max(0.8, p * 18)]).filter(([t]) => t <= dentro === si).map(([t, h]) => `M${X(t).toFixed(1)} ${(24 - h).toFixed(1)}V${(24 + h).toFixed(1)}`).join('')
  const aguja = useRef(null)
  const va = useRef(donde)
  va.current = donde
  useEffect(() => {
    let reloj = 0
    const tic = () => {
      const t = va.current?.()
      const si = t !== null && t !== undefined && t >= 0
      if (aguja.current) {
        aguja.current.style.opacity = si ? 1 : 0
        if (si) aguja.current.setAttribute('transform', `translate(${(8 + (t / cabe) * (W - 16)).toFixed(1)} 0)`)
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [cabe])
  return (
    <svg viewBox={`0 0 ${W} 48`} className="h-auto w-full rounded-2xl bg-zinc-50" data-largo={dura.toFixed(2)} aria-hidden>
      <rect x={X(0)} y="4" width={X(dentro) - X(0)} height="40" rx="5" style={{ fill: claro(color) }} />
      <path d={trazo(false)} strokeWidth={Math.max(1, (X(dura) - 8) / n - 0.5)} style={{ stroke: 'var(--color-zinc-300)' }} />
      <path d={trazo(true)} strokeWidth={Math.max(1, (X(dura) - 8) / n - 0.5)} style={{ stroke: tinta(color) }} />
      {compas && [0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${X((compas * k) / 4)} 5V43`} strokeWidth={k % 4 ? 1.5 : 3} strokeLinecap="round" style={{ stroke: 'var(--color-fijate)' }} />)}
      <path ref={aguja} d="M0 4V44" strokeWidth="2.500" strokeLinecap="round" style={{ opacity: 0, stroke: 'var(--color-zinc-900)' }} />
    </svg>
  )
}

/** Cuánto cambió un sample (respuestas del paso 7 y del nivel 14 de Timbre): de dónde salió, en gris, y a dónde llegó. */
export function DibujoCambio({ cambio, color = 'var(--color-produccion)' }) {
  const { semis, bpm, id } = cambio
  const [w, h] = [120, 76]
  const X = (b) => w / 2 + Math.log2(b / SUYO) * 78
  const Y = (n) => h / 2 - n * 5
  const [x, y] = [X(bpm), Y(semis)]
  const quieto = semis === 0 && Math.abs(bpm / SUYO - 1) < 0.01
  return (
    <div className="flex flex-col gap-1" data-dibujo-cambio={id ?? `${semis},${Math.round(bpm)}`}>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full rounded-xl bg-zinc-50" aria-hidden>
        <path d={`M4 ${h / 2}H${w - 4}M${w / 2} 4V${h - 4}`} strokeWidth="1" style={{ stroke: 'var(--color-zinc-300)' }} />
        <path d={`M${X(enCinta(-6))} ${Y(-6)}L${X(enCinta(6))} ${Y(6)}`} strokeWidth="1.500" strokeDasharray="2 5" strokeLinecap="round" style={{ stroke: color }} />
        {!quieto && <path d={`M${w / 2} ${h / 2}L${x} ${y}`} strokeWidth="2.500" style={{ stroke: tinta(color) }} />}
        <circle cx={w / 2} cy={h / 2} r="4" style={{ fill: 'var(--color-zinc-500)' }} />
        <circle cx={x} cy={y} r="7" strokeWidth="2" style={{ fill: oscuro(color), stroke: 'var(--color-white)' }} />
      </svg>
      <p className="text-center font-dato text-xs text-zinc-700">
        {conSigno(semis)} · {Math.round(bpm)} BPM
      </p>
    </div>
  )
}

/** Cuánto entra en la tira cuando el mapa llega a `alto` semitonos (s). */
export const cabeEn = (alto, id = null) => (id ? duraDisco(id) : COMPAS) * 2 ** (alto / 12)
