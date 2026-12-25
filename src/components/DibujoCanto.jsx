import { useEffect, useMemo, useRef } from 'react'
import { MODOS, PASO_DUO, ondasCanto, trazosCanto } from '../theory/duo.js'
import { midi, nombre } from '../theory/notas.js'
import { tinta } from '../ui/color.js'

/** Cómo se dibuja cada modo, para un botón. */
const ICONO = ['M3 12H29', 'M3 19C15 19 15 5 29 5', 'M3 12H9C11 4 14 4 16 12S21 20 23 12S27 6 29 12', 'M3 19C10 19 9 9 15 9C17 3 19 3 21 9S25 15 29 7']
export function IconoCanto({ modo, className = 'h-6 w-8' }) {
  return (
    <svg viewBox="0 0 32 24" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONO[modo]} />
    </svg>
  )
}

/**
 * UNA LÍNEA CANTADA (P3.10, theory/duo.js): la altura de cada voz en el tiempo: recta, doblándose hacia la que sigue o temblando.
 *  - canto: { notas, modos, lead } · donde(): por dónde va el loop · largo: segundos que se ven (si no, lo que dura)
 *  - mal: índices de las notas en oro · chica: para sonidos y respuestas
 */
export default function DibujoCanto({ canto, color = 'var(--color-produccion)', donde, largo, mal = [], chica = false }) {
  const { notas, modos, lead } = canto
  const [W, H, m] = chica ? [120, 56, 8] : [300, 118, 14]
  const alturas = notas.map(([n]) => midi(n))
  const [grave, agudo] = [Math.min(...alturas), Math.max(...alturas)]
  const fin = largo ?? Math.max(...notas.map(([, i, d]) => i + d)) * PASO_DUO
  const X = (t) => m + (t / fin) * (W - 2 * m)
  const Y = (n) => (chica ? H / 2 : 60) - ((n - (grave + agudo) / 2) / Math.max(4, agudo - grave)) * (chica ? 24 : 46)
  const clave = JSON.stringify(canto)
  const trazos = useMemo(() => {
    const c = JSON.parse(clave)
    return trazosCanto(c.notas, ondasCanto(c.notas, c.modos, c.lead))
  }, [clave])
  const aguja = useRef(null)
  const va = useRef(donde)
  va.current = donde
  const conVivo = Boolean(donde)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    const tic = () => {
      const d = va.current?.()
      const t = d ? d.t % d.vuelta : -1
      if (aguja.current) {
        aguja.current.style.opacity = t >= 0 && t <= fin ? 1 : 0
        if (t >= 0) aguja.current.setAttribute('transform', `translate(${(m + (t / fin) * (W - 2 * m)).toFixed(1)} 0)`)
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo, fin, W, m])
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-xl bg-zinc-50" role="img" aria-label={notas.map(([n], i) => `${nombre(n, { octava: false })}: ${MODOS[modos[i]].toLowerCase()}`).join(', ')} data-dibujo-onda="canto" data-canto={modos.join('')}>
      {trazos.map((l, i) => (
        <path
          key={i}
          data-trazo
          // El temblor, más hondo de lo que es: medio semitono casi no se vería.
          d={l.map(([t, n, v], k) => `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${(Y(n) - (v / lead.vib) * (chica ? 5 : 9)).toFixed(1)}`).join('')}
          fill="none"
          strokeWidth={chica ? 3 : 5}
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ stroke: tinta(color) }}
        />
      ))}
      {!chica &&
        notas.length < 5 &&
        notas.map(([n, i, d], k) => (
          <text key={k} x={X((i + Math.min(d, 6) / 2) * PASO_DUO)} y={Y(midi(n)) + (midi(n) - grave < (agudo - grave) / 2 ? 23 : -14)} textAnchor="middle" fontSize="14" fontWeight="600" style={{ fill: mal.includes(k) ? 'var(--color-fijate-tinta)' : 'var(--color-zinc-700)' }}>
            {nombre(n, { octava: false })}
          </text>
        ))}
      {conVivo && <line ref={aguja} data-vivo y1="8" y2={H - 8} strokeWidth="3" strokeLinecap="round" style={{ opacity: 0, stroke: 'var(--color-fijate)' }} />}
    </svg>
  )
}
