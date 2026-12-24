import { useEffect, useRef } from 'react'
import { textoHz } from '../audio/efectos.js'
import { textoEnv } from '../theory/envolvente.js'
import { HZ_BOMBO, RANGO_CAIDA, alturaEn } from '../theory/mueve.js'
import { claro, tinta } from '../ui/color.js'

const LARGO = RANGO_CAIDA.t[1]
const entre = (x, [a, b]) => Math.max(a, Math.min(b, x))

/**
 * LA ALTURA QUE CAE (P3.5, theory/mueve.js): la nota empieza arriba y baja hasta su lugar, la línea de oro.
 *  - caida: { semis, t } · onCaida(caida): un solo punto; arriba y abajo, desde qué tan agudo; de lado, cuánto tarda
 *  - otra: otra caída detrás, punteada · vivo(): la nota que se oye, { x } en segundos, o null
 *  - chica: para respuestas; ahí la escala se acomoda a la caída
 */
export default function DibujoCaida({ caida, color = 'var(--color-produccion)', onCaida, otra, vivo, chica = false }) {
  const [W, H, base, cielo, m] = chica ? [120, 66, 58, 8, 6] : [300, 172, 132, 20, 16]
  const largo = chica ? Math.max(LARGO, caida.t * 1.4) : LARGO
  const alto = chica ? Math.max(12, caida.semis * 1.15) : RANGO_CAIDA.semis[1]
  const x = (t) => m + (t / largo) * (W - 2 * m)
  const y = (semis) => base - (semis / alto) * (base - cielo)
  const trazo = (c) => Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${x((i / 100) * largo).toFixed(1)} ${y(alturaEn(c, (i / 100) * largo)).toFixed(1)}`).join('')
  const jala = useRef(false)
  const oro = useRef(null)
  const estado = useRef({})
  estado.current = { caida, vivo, x, y }

  const conVivo = Boolean(vivo)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    const tic = () => {
      const { caida: c, vivo: v, x: ex, y: ye } = estado.current
      const nota = v?.()
      if (oro.current) {
        const seVe = nota && nota.x <= LARGO
        oro.current.style.opacity = seVe ? 1 : 0
        if (seVe) oro.current.setAttribute('transform', `translate(${ex(nota.x).toFixed(1)} ${ye(alturaEn(c, nota.x)).toFixed(1)})`)
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo])

  const poner = (px, py) => onCaida({ semis: Math.round(entre(((base - py) / (base - cielo)) * alto, RANGO_CAIDA.semis)), t: entre(((px - m) / (W - 2 * m)) * largo, RANGO_CAIDA.t) })
  const mover = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    poner(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H)
  }
  const desde = textoHz(HZ_BOMBO * 2 ** (caida.semis / 12))
  const gestos = onCaida
    ? {
        role: 'slider',
        tabIndex: 0,
        'aria-label': 'Desde qué altura cae y cuánto tarda',
        'aria-valuemin': 0,
        'aria-valuemax': RANGO_CAIDA.semis[1],
        'aria-valuenow': caida.semis,
        'aria-valuetext': `cae desde ${desde}, tarda ${textoEnv('d', caida.t)}`,
        onPointerDown: (e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          jala.current = true
          mover(e)
        },
        onPointerMove: (e) => jala.current && mover(e),
        onPointerUp: () => (jala.current = false),
        onPointerCancel: () => (jala.current = false),
        onKeyDown: (e) => {
          const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key] ?? []
          if (dx === undefined) return
          e.preventDefault()
          onCaida({ semis: entre(caida.semis + dy * (e.shiftKey ? 6 : 1), RANGO_CAIDA.semis), t: entre(caida.t + dx * (e.shiftKey ? 0.05 : 0.01), RANGO_CAIDA.t) })
        },
      }
    : { role: 'img', 'aria-label': `La altura cae ${caida.semis} semitonos en ${textoEnv('d', caida.t)}` }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${onCaida ? 'cursor-grab' : ''}`}
      style={onCaida ? { touchAction: 'none' } : undefined}
      data-dibujo-onda="caida"
      data-caida={`${caida.semis},${+caida.t.toFixed(3)}`}
      {...gestos}
    >
      <path d={`${trazo(caida)}L${W - m} ${base}L${m} ${base}Z`} style={{ fill: claro(color) }} />
      <line x1={m} x2={W - m} y1={base} y2={base} strokeWidth={chica ? 1.8 : 2.5} strokeDasharray="5 4" style={{ stroke: 'var(--color-fijate)' }} />
      {otra && <path d={trazo(otra)} fill="none" strokeWidth="2.5" strokeDasharray="4 5" style={{ stroke: 'var(--color-zinc-400)' }} />}
      <path d={trazo(caida)} data-trazo fill="none" strokeWidth={chica ? 2.5 : 3} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: tinta(color) }} />
      {!chica && (
        <g className="font-dato" style={{ fontSize: 13 }}>
          <text x={W - m} y="15" textAnchor="end" style={{ fill: 'var(--color-fijate-tinta)' }}>
            su nota: {textoHz(HZ_BOMBO)}
          </text>
          <text x={m} y={H - 12} style={{ fill: 'var(--color-zinc-600)' }}>
            cae desde {desde}
          </text>
          <text x={W - m} y={H - 12} textAnchor="end" style={{ fill: 'var(--color-zinc-600)' }}>
            tarda {textoEnv('d', caida.t)}
          </text>
        </g>
      )}
      {onCaida && (
        <>
          <path d={`M${m} ${y(caida.semis)}H${x(caida.t)}V${base}`} fill="none" strokeWidth="1.5" strokeDasharray="2 4" style={{ stroke: 'var(--color-zinc-500)' }} />
          <circle data-punto-caida cx={x(caida.t)} cy={y(caida.semis)} r="12" strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />
        </>
      )}
      {conVivo && <circle ref={oro} data-vivo r="6" strokeWidth="2" style={{ opacity: 0, fill: 'var(--color-fijate)', stroke: 'var(--color-zinc-900)', pointerEvents: 'none' }} />}
    </svg>
  )
}
