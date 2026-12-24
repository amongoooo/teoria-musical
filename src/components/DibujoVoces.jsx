import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef } from 'react'
import { desvios, fuerza, vocesDe } from '../theory/capas.js'

/**
 * LAS VOCES de una onda con capas (P3.2): una fila por oscilador, de aguda a grave («+1» = una octava arriba, «5.ª»), y en
 * cada fila sus voces como líneas, más separadas cuanto más desafinadas (±50 cents de orilla a orilla).
 * `chica` = para la tarjeta de la respuesta.
 */
export default function DibujoVoces({ valores, color = 'var(--color-produccion)', chica = false }) {
  const W = chica ? 88 : 300
  const alto = chica ? 24 : 34
  const filas = [...valores.capas].sort((a, b) => altura(b) - altura(a))
  const izq = filas.some(altura) ? (chica ? 26 : 44) : 8
  const [medio, medida] = [(izq + W - 8) / 2, (W - 8 - izq) / 2 - 4]
  // Capas en la misma altura (dos osciladores desafinados entre sí) comparten fila.
  const grupos = []
  for (const f of filas) {
    const g = grupos.find((x) => altura(x[0]) === altura(f))
    if (g) g.push(f)
    else grupos.push([f])
  }
  const H = grupos.length * alto + 8
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-xl bg-zinc-50" data-dibujo-onda="capas" data-voces={filas.reduce((n, f) => n + (f.voces ?? 1), 0)} aria-hidden>
      {grupos.map((g, i) => {
        const y = 4 + i * alto
        const nombre = etiqueta(g[0])
        return (
          <g key={i}>
            {nombre && (
              <text x={izq - 6} y={y + alto / 2 + 4.5} textAnchor="end" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: chica ? 12 : 14 }}>
                {nombre}
              </text>
            )}
            <line x1={izq} x2={W - 8} y1={y + alto / 2} y2={y + alto / 2} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-200)' }} />
            {g.flatMap(vocesDe).filter((v) => v.nivel).map((v, k) => {
              const x = medio + (Math.max(-50, Math.min(50, v.cents)) / 50) * medida
              return <line key={k} x1={x} x2={x} y1={y + 4} y2={y + alto - 4} strokeWidth={chica ? 2.5 : 4} strokeLinecap="round" style={{ stroke: color }} />
            })}
          </g>
        )
      })}
    </svg>
  )
}
const altura = (c) => (c.octava ?? 0) * 12 + (c.semis ?? 0)
const etiqueta = (c) => (c.semis === 7 ? '5.ª' : c.octava ? `${c.octava > 0 ? '+' : '−'}${Math.abs(c.octava)}` : '')

const N = 120
/** Lo que cabe en el dibujo (s). */
const VENTANA = 2

/**
 * EL LATIDO: la fuerza de la nota base de una capa en los próximos 2 segundos. Mientras suena, corre con lo que se oye
 * (quieto con reducir movimiento).
 */
export function DibujoLatido({ capa, hz, sonando = false, color = 'var(--color-produccion)', alto = 64 }) {
  const trazo = useRef(null)
  const quieto = useReducedMotion()
  const clave = JSON.stringify([capa, hz])
  const voces = useMemo(() => {
    const [c, h] = JSON.parse(clave)
    return desvios(c, h)
  }, [clave])
  const ahora = useRef(voces)
  ahora.current = voces
  const fases = useRef([])
  const d = (inicio) => {
    const v = ahora.current
    const y = Array.from({ length: N + 1 }, (_, i) => fuerza(v.map((x, k) => (inicio[k] ?? -x.fase) + (x.hz * VENTANA * i) / N)) * (alto / 2 - 6) + 1.5)
    const x = (i) => (6 + (288 * i) / N).toFixed(1)
    return `${y.map((a, i) => `${i ? 'L' : 'M'}${x(i)} ${(alto / 2 - a).toFixed(1)}`).join('')}${y.map((_, i) => `L${x(N - i)} ${(alto / 2 + y[N - i]).toFixed(1)}`).join('')}Z`
  }
  useEffect(() => {
    if (!sonando || quieto) return
    fases.current = []
    let antes = performance.now()
    let id = 0
    const paso = () => {
      const t = performance.now()
      const dt = Math.min(0.1, (t - antes) / 1000)
      antes = t
      const v = ahora.current
      fases.current = v.map((x, k) => (fases.current.length === v.length ? fases.current[k] : -x.fase) + x.hz * dt)
      trazo.current?.setAttribute('d', d(fases.current))
      id = requestAnimationFrame(paso)
    }
    id = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sonando, quieto, alto])
  return (
    <svg viewBox={`0 0 300 ${alto}`} className="h-auto w-full rounded-xl bg-zinc-50" data-latido aria-hidden>
      <path ref={trazo} d={d(sonando && !quieto && fases.current.length === voces.length ? fases.current : [])} style={{ fill: color }} />
    </svg>
  )
}
