import { useEffect, useMemo, useRef } from 'react'
import { SR } from '../theory/cortes.js'
import { GOLPE_STAB, disco, duraDisco, finDe } from '../theory/samples.js'
import { claro, oscuro, tinta } from '../ui/color.js'

const W = 300
const M = 8
/** Hasta dónde (en unidades del dibujo) el dedo agarra un corte o una manija, desde dónde un toque ya no es para el corte (si no, no se podría
 *  poner otro junto) y cuánto se mueve para que ya sea arrastrar. */
const AGARRA = 15
const TOCA = 9
const ARRASTRA = 3

/** El contorno (0–1) de un tramo de un disco en `n` barras. */
export function picos(d, de, a, n) {
  return Array.from({ length: n }, (_, k) => {
    let m = 0
    const fin = Math.min(d.length, Math.ceil((de + ((a - de) * (k + 1)) / n) * SR))
    for (let i = Math.max(0, Math.floor((de + ((a - de) * k) / n) * SR)); i < fin; i += 2) m = Math.max(m, Math.abs(d[i]))
    return m
  })
}
const barras = (l, x0, x1, medio, alto) => {
  const w = (x1 - x0) / l.length
  return l.map((p, i) => `M${(x0 + (i + 0.5) * w).toFixed(1)} ${(medio - Math.max(0.8, p * alto)).toFixed(1)}V${(medio + Math.max(0.8, p * alto)).toFixed(1)}`).join('')
}

/** Un pedazo en chiquito, para pads y botones: la onda sola, del color del texto. */
export function MiniOnda({ id, de, a, className = 'h-6 w-full' }) {
  const d = disco(id)
  const trazo = useMemo(() => barras(picos(d, de, a, 18), 0, 60, 12, 11), [d, de, a])
  return (
    <svg viewBox="0 0 60 24" preserveAspectRatio="none" className={className} aria-hidden>
      <path d={trazo} stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

/**
 * LA ONDA DE UN SAMPLE (P3.11, theory/samples.js), que se toca y se corta con el dedo.
 *  - id: el disco · ventana [de, a]: lo que se ve · region [de, a]: lo que suena (lo demás, en gris)
 *  - cortes: segundos; cada uno con su número · prendido: el pedazo que suena · mal: pedazos en oro
 *  - manijas: [{ id, t, nombre, min, max }] y onManija(id, t): líneas gruesas que se arrastran (con teclado, ← →)
 *  - onCorte(i): tocar un corte · onMover(i, t): arrastrarlo · onToca(t): tocar la onda (al soltar)
 *  - onBaja(t) / onSuelta(): al apoyar y al quitar el dedo (S38, tocar la grabación)
 *  - cruce: segundos del final de la región que se funden con su principio (en oro) · marca: un segundo que se señala en oro
 *  - donde(): el segundo del disco que suena, o null
 */
export default function OndaSample({ id, ventana, region, cortes, prendido = null, mal = [], manijas = [], onManija, onCorte, onMover, onToca, onBaja, onSuelta, cruce, marca = null, donde, color = 'var(--color-produccion)', chica = false, alto }) {
  const d = disco(id)
  const dur = duraDisco(id)
  const [v0, v1] = ventana ?? [0, dur]
  const H = alto ?? (chica ? 150 : 132)
  const arriba = cortes ? 24 : 6
  const medio = arriba + (H - arriba - 6) / 2
  const altura = (H - arriba - 12) / 2
  const X = (t) => M + ((t - v0) / (v1 - v0)) * (W - 2 * M)
  const T = (x) => Math.max(v0, Math.min(v1, v0 + ((x - M) / (W - 2 * M)) * (v1 - v0)))
  const trazo = useMemo(() => barras(picos(d, v0, v1, chica ? 34 : 96), M, W - M, medio, altura), [d, v0, v1, chica, medio, altura])
  const svg = useRef(null)
  const dedo = useRef(null)
  const aguja = useRef(null)
  const va = useRef(donde)
  va.current = donde
  const vivo = Boolean(donde)
  useEffect(() => {
    if (!vivo) return
    let reloj = 0
    const tic = () => {
      const t = va.current?.()
      const e = aguja.current
      if (e) {
        const si = t !== null && t !== undefined && t >= v0 && t <= v1
        e.style.opacity = si ? 1 : 0
        if (si) e.setAttribute('transform', `translate(${(M + ((t - v0) / (v1 - v0)) * (W - 2 * M)).toFixed(1)} 0)`)
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [vivo, v0, v1])

  const xDe = (e) => {
    const r = svg.current.getBoundingClientRect()
    return ((e.clientX - r.left) / r.width) * W
  }
  /** Lo que se puede agarrar cerca de `x`: una manija o un corte (el primero, el del principio, no se mueve). */
  const agarrado = (x) => {
    const todo = [...(onManija ? manijas.map((m) => ({ manija: m.id, t: m.t, min: m.min ?? v0, max: m.max ?? v1 })) : []), ...((onMover || onCorte) && cortes ? cortes.flatMap((t, i) => (i ? [{ corte: i, t }] : [])) : [])]
    const cerca = todo.map((o) => ({ ...o, lejos: Math.abs(X(o.t) - x) })).sort((a, b) => a.lejos - b.lejos)[0]
    return cerca && (cerca.lejos < AGARRA || (cerca.manija && todo.length === 1)) ? cerca : null
  }
  const tocable = onManija || onCorte || onMover || onToca || onBaja
  const eventos = tocable && {
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture?.(e.pointerId)
      const x = xDe(e)
      const que = agarrado(x)
      dedo.current = { x, que, desfase: que ? X(que.t) - x : 0, mueve: false }
      onBaja?.(T(x))
    },
    onPointerMove: (e) => {
      const p = dedo.current
      if (!p?.que) return
      const x = xDe(e)
      if (!p.mueve && Math.abs(x - p.x) < ARRASTRA) return
      p.mueve = true
      const t = T(x + p.desfase)
      if (p.que.manija) onManija(p.que.manija, Math.max(p.que.min, Math.min(p.que.max, t)))
      else onMover?.(p.que.corte, t)
    },
    onPointerUp: () => {
      const p = dedo.current
      dedo.current = null
      if (!p) return
      onSuelta?.()
      if (p.mueve) return
      if (p.que?.corte && p.que.lejos < TOCA) onCorte?.(p.que.corte)
      else if (!p.que?.manija) onToca?.(T(p.x))
    },
    onPointerCancel: () => {
      dedo.current = null
      onSuelta?.()
    },
  }
  const [r0, r1] = region ?? [v0, v1]
  const clip = `sample-${id}-${Math.round(r0 * 1000)}-${Math.round(r1 * 1000)}-${chica ? 'c' : 'g'}`
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className={`h-auto w-full select-none rounded-2xl bg-zinc-50 ${tocable ? 'cursor-pointer' : ''}`}
      style={tocable ? { touchAction: 'none' } : undefined}
      role="group"
      aria-label="La onda del sample"
      data-onda-sample={id}
      data-region={region?.map((x) => x.toFixed(3)).join()}
      data-cortes={cortes?.map((x) => x.toFixed(3)).join()}
      data-dibujo-onda="sample"
      {...eventos}
    >
      <clipPath id={clip}>
        <rect x={X(r0)} y="0" width={Math.max(0, X(r1) - X(r0))} height={H} />
      </clipPath>
      {cortes?.map((c, i) => {
        const [x0, x1] = [X(c), X(finDe(cortes, i, dur))]
        const [on, oro] = [i === prendido, mal.includes(i)]
        return <rect key={i} data-tramo={i} x={x0} y={arriba} width={Math.max(0, x1 - x0)} height={H - arriba - 6} rx="5" style={{ fill: oro ? 'var(--color-fijate-suave)' : on ? claro(color) : i % 2 ? 'transparent' : 'var(--color-zinc-100)' }} />
      })}
      {region && <rect x={X(r0)} y={arriba} width={Math.max(0, X(r1) - X(r0))} height={H - arriba - 6} rx="5" style={{ fill: claro(color) }} />}
      <path d={trazo} strokeWidth={chica ? 5 : 2} strokeLinecap="round" style={{ stroke: region ? 'var(--color-zinc-300)' : color }} />
      {region && <path d={trazo} clipPath={`url(#${clip})`} strokeWidth={chica ? 5 : 2} strokeLinecap="round" style={{ stroke: tinta(color) }} />}
      {cruce > 0 && <path d={`M${X(r1 - cruce)} ${arriba + 4}L${X(r1)} ${H - 10}M${X(r1 - cruce)} ${H - 10}L${X(r1)} ${arriba + 4}`} fill="none" strokeWidth="2.5" strokeLinecap="round" style={{ stroke: 'var(--color-fijate)' }} data-cruce />}
      {marca !== null && <path d={`M${X(marca)} 4V${H - 4}`} strokeWidth={chica ? 7 : 3} strokeLinecap="round" style={{ stroke: 'var(--color-fijate)' }} data-marca-corte />}
      {cortes?.map((c, i) => (
        <g key={i} data-corte={i} role={onCorte && i ? 'button' : undefined} tabIndex={onCorte && i ? 0 : undefined} aria-label={onCorte && i ? `Corte ${i + 1}` : undefined} onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return
          e.preventDefault()
          e.stopPropagation()
          if (i) onCorte?.(i)
        }}>
          {i > 0 && <path d={`M${X(c)} 18V${H - 5}`} strokeWidth="2" style={{ stroke: 'var(--color-zinc-900)' }} />}
          <circle cx={X(c) + (i ? 0 : 1)} cy="12" r="9" style={{ fill: i ? 'var(--color-zinc-900)' : 'var(--color-zinc-500)' }} />
          <text x={X(c) + (i ? 0 : 1)} y="16.300" textAnchor="middle" fontSize="12.500" fontWeight="500" className="font-dato" style={{ fill: 'var(--color-white)' }}>
            {i + 1}
          </text>
        </g>
      ))}
      {manijas.map((m) => (
        <g
          key={m.id}
          data-manija={m.id}
          role="slider"
          tabIndex={onManija ? 0 : -1}
          aria-label={m.nombre}
          aria-valuemin={Math.round((m.min ?? v0) * 1000)}
          aria-valuemax={Math.round((m.max ?? v1) * 1000)}
          aria-valuenow={Math.round(m.t * 1000)}
          aria-valuetext={`${Math.round(m.t * 1000)} milésimas`}
          onKeyDown={(e) => {
            const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
            if (!s || !onManija) return
            e.preventDefault()
            onManija(m.id, Math.max(m.min ?? v0, Math.min(m.max ?? v1, m.t + (s * (v1 - v0)) / 100)))
          }}
        >
          <path d={`M${X(m.t)} 6V${H - 6}`} strokeWidth="3" strokeLinecap="round" style={{ stroke: tinta(color) }} />
          <circle cx={X(m.t)} cy={medio} r="11" strokeWidth="3" style={{ fill: oscuro(color), stroke: 'var(--color-white)' }} />
          <path d={`M${X(m.t) - 2.5} ${medio - 3.5}l-3.500 3.500 3.500 3.500M${X(m.t) + 2.5} ${medio - 3.5}l3.500 3.500-3.500 3.500`} fill="none" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-blanco)' }} />
        </g>
      ))}
      {vivo && <path ref={aguja} data-vivo d={`M0 ${arriba}V${H - 6}`} strokeWidth="2.500" strokeLinecap="round" style={{ opacity: 0, stroke: 'var(--color-fijate)', pointerEvents: 'none' }} />}
    </svg>
  )
}

/** Un corte de un stab (P3.11): lo que suena y, en oro, dónde está el problema: el golpe (si llega tarde o se perdió) o el final (si truena). */
export function DibujoCorte({ corte, color }) {
  const { disco: id, de, a, falla } = corte
  return (
    <div data-dibujo-corte={falla}>
      <OndaSample id={id} chica color={color} ventana={[0, 0.5]} region={[de, a]} marca={falla === 'truena' ? a : falla === 'limpio' ? null : GOLPE_STAB} />
    </div>
  )
}
