import { useEffect, useMemo, useRef } from 'react'
import { textoEnv } from '../theory/envolvente.js'
import { PIEZAS, RANGO_808, que808, trazo808 } from '../theory/ocho.js'
import { tinta } from '../ui/color.js'

const W = 300
/** Sus alturas: el dibujo, el centro de la onda, cuánto sube, el piso, el golpe (en 0 y cuánto sube) y la barra de la suciedad (de abajo a arriba). */
const NORMAL = { H: 194, medio: 96, onda: 58, piso: 168, golpe: 90, sube: 66, bajo: 150, alto: 114 }
const BAJA = { H: 140, medio: 68, onda: 42, piso: 118, golpe: 64, sube: 48, bajo: 104, alto: 80 }
const LARGO = RANGO_808.cola[1]
/** La barra de la suciedad. */
const BARRA = W - 22
const entre = (x, [a, b]) => Math.max(a, Math.min(b, x))
// El principio va más ancho que el final: ahí pasa casi todo.
const X = (t) => 12 + Math.sqrt(entre(t, [0, LARGO]) / LARGO) * (W - 64)
const aSegundos = (x) => entre((x - 12) / (W - 64), [0, 1]) ** 2 * LARGO
const LETRERO = { paintOrder: 'stroke', stroke: 'var(--color-zinc-50)', strokeWidth: 5, strokeLinejoin: 'round' }

const lugares = ({ semis, t, cola, sucio }, m) => ({ golpe: [X(t), m.golpe - (semis / 48) * m.sube], cola: [X(cola), m.medio], sucio: [BARRA, m.bajo - sucio * m.alto] })
const TEXTO = { golpe: (o) => `desde ${o.semis} semitonos arriba, tarda ${textoEnv('d', o.t)}`, cola: (o) => textoEnv('d', o.cola), sucio: (o) => `${Math.round(o.sucio * 100)} %` }

/**
 * LA ONDA DE UN 808 (P3.9, theory/ocho.js), de principio a fin, con hasta tres puntos que se arrastran.
 *  - ocho: { semis, t, cola, sucio, antes, dedo } · mover: los puntos que se ven ('golpe', 'cola', 'sucio') · onOcho(cambio)
 *  - marca: { t, nombre }: en oro, cuándo llega lo que sigue · vivo(): la nota que se oye, { x } en segundos, o null
 *  - nombre: cómo se llama ese sonido · `ocho` puede llevar `a` y `s` (ataque y sustain; Sintetizador)
 *  - baja: con menos alto (P3.13: Sintetizador, con el selector encima)
 *  - chica: para sonidos, opciones y respuestas
 */
export default function Dibujo808({ ocho, color = 'var(--color-produccion)', mover = [], onOcho, marca, vivo, chica = false, baja = false, nombre = que808(ocho) }) {
  const m = baja ? BAJA : NORMAL
  const clave = JSON.stringify(ocho)
  const linea = useMemo(() => {
    const [medio, alto, ancho] = chica ? [26, 21, 108 / Math.sqrt(LARGO)] : [m.medio, m.onda, 0]
    return trazo808(JSON.parse(clave), LARGO, chica ? 900 : 1500, chica ? 11 : 20)
      .map(([x, y], i) => `${i ? 'L' : 'M'}${(chica ? 6 + Math.sqrt(x) * ancho : X(x)).toFixed(1)} ${(medio - y * alto).toFixed(1)}`)
      .join('')
  }, [clave, chica, m])
  const oro = useRef(null)
  const vive = useRef(vivo)
  vive.current = vivo
  const conVivo = Boolean(vivo)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    const tic = () => {
      const nota = vive.current?.()
      const seVe = nota && nota.x < Math.min(LARGO, nota.dura ?? LARGO)
      if (oro.current) {
        oro.current.style.opacity = seVe ? 1 : 0
        if (seVe) oro.current.setAttribute('transform', `translate(${X(nota.x).toFixed(1)} 0)`)
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo])
  const jala = useRef(null)
  const datos = { 'data-dibujo-onda': '808', 'data-808': [ocho.semis, +ocho.t.toFixed(3), +ocho.cola.toFixed(2), +ocho.sucio.toFixed(2)].join() }

  if (chica)
    return (
      <svg viewBox="0 0 120 52" className="h-auto w-full rounded-xl bg-zinc-50" role="img" aria-label={que808(ocho)} {...datos}>
        <line x1="6" x2="114" y1="26" y2="26" strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-200)' }} />
        <path d={linea} data-trazo fill="none" strokeWidth="1.5" strokeLinejoin="round" style={{ stroke: tinta(color) }} />
      </svg>
    )

  const puntos = lugares(ocho, m)
  const poner = (cual, x, y) => {
    if (cual === 'golpe') onOcho({ t: entre(aSegundos(x), RANGO_808.t), semis: Math.round(entre(((m.golpe - y) / m.sube) * 48, RANGO_808.semis)) })
    else if (cual === 'cola') onOcho({ cola: entre(aSegundos(x), RANGO_808.cola) })
    else onOcho({ sucio: Math.round(entre((m.bajo - y) / m.alto, [0, 1]) * 100) / 100 })
  }
  const lugarDe = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * m.H]
  }
  // Se agarra el punto más cercano al dedo.
  const gestos = onOcho && {
    onPointerDown: (e) => {
      const [x, y] = lugarDe(e)
      const lejos = (k) => Math.hypot(puntos[k][0] - x, puntos[k][1] - y)
      const cual = [...mover].sort((a, b) => lejos(a) - lejos(b))[0]
      e.currentTarget.setPointerCapture?.(e.pointerId)
      jala.current = { cual, dx: puntos[cual][0] - x, dy: puntos[cual][1] - y }
    },
    onPointerMove: (e) => {
      if (!jala.current) return
      const [x, y] = lugarDe(e)
      poner(jala.current.cual, x + jala.current.dx, y + jala.current.dy)
    },
    onPointerUp: () => (jala.current = null),
    onPointerCancel: () => (jala.current = null),
  }
  const teclas = (cual) => (e) => {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key] ?? []
    if (dx === undefined) return
    e.preventDefault()
    const [x, y] = puntos[cual]
    if (cual === 'sucio') onOcho({ sucio: Math.round(entre(ocho.sucio + (dx + dy) * 0.05, [0, 1]) * 100) / 100 })
    else if (cual === 'cola') poner(cual, x + (dx + dy) * 6, y)
    else onOcho(dy ? { semis: entre(ocho.semis + dy * 2, RANGO_808.semis) } : { t: entre(aSegundos(x + dx * 4), RANGO_808.t) })
  }
  return (
    <svg viewBox={`0 0 ${W} ${m.H}`} className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${onOcho ? 'cursor-grab' : ''}`} style={onOcho ? { touchAction: 'none' } : undefined} {...datos} {...gestos}>
      <g className="font-dato" style={{ fontSize: 13, fill: 'var(--color-zinc-600)' }}>
        <line x1="12" x2={X(LARGO)} y1={m.piso} y2={m.piso} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-300)' }} />
        {[0.1, 0.5, 1, 2, 3].map((t) => (
          <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={m.piso} y2={m.piso + 5} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-300)' }} />
            <text x={X(t)} y={m.piso + 19} textAnchor="middle">
              {t}
              {t === LARGO && ' s'}
            </text>
          </g>
        ))}
      </g>
      <path d={linea} data-trazo fill="none" strokeWidth="2" strokeLinejoin="round" style={{ stroke: tinta(color) }} />
      {marca && (
        <g data-marca>
          <line x1={X(marca.t)} x2={X(marca.t)} y1="46" y2={m.piso} strokeWidth="2.5" strokeDasharray="5 4" style={{ stroke: 'var(--color-fijate)' }} />
          <text x={X(marca.t)} y="40" textAnchor="middle" fontSize="13" fontWeight="600" style={{ ...LETRERO, fill: 'var(--color-fijate-tinta)' }}>
            {marca.nombre}
          </text>
        </g>
      )}
      {conVivo && <line ref={oro} data-vivo y1="30" y2={m.piso - 4} strokeWidth="3" strokeLinecap="round" style={{ opacity: 0, stroke: 'var(--color-fijate)', pointerEvents: 'none' }} />}
      <text x={W - 10} y="17" textAnchor="end" className="font-dato" fontSize="13" data-que style={{ ...LETRERO, fill: 'var(--color-zinc-800)' }}>
        {nombre}
      </text>
      {mover.includes('sucio') && (
        <>
          <path d={`M${BARRA} ${m.bajo - m.alto}V${m.bajo}`} strokeWidth="6" strokeLinecap="round" style={{ stroke: 'var(--color-zinc-300)' }} />
          <path d={`M${BARRA} ${puntos.sucio[1]}V${m.bajo}`} strokeWidth="6" strokeLinecap="round" style={{ stroke: color }} />
        </>
      )}
      {mover.map((k) => {
        const [x, y] = puntos[k]
        const letrero = { golpe: [x + 17, y + 5, 'start'], cola: [entre(x, [26, W - 74]), y + 31, 'middle'], sucio: [W - 8, m.H - 6, 'end'] }[k]
        return (
          <g
            key={k}
            data-punto-808={k}
            style={{ outline: 'none' }}
            {...(onOcho && {
              role: 'slider',
              tabIndex: 0,
              'aria-label': PIEZAS[k],
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              'aria-valuenow': Math.round({ golpe: ocho.semis / 48, cola: ocho.cola / LARGO, sucio: ocho.sucio }[k] * 100),
              'aria-valuetext': TEXTO[k](ocho),
              onKeyDown: teclas(k),
            })}
          >
            <circle cx={x} cy={y} r="12" strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />
            <text x={letrero[0]} y={letrero[1]} textAnchor={letrero[2]} fontSize="14" fontWeight="600" style={{ ...LETRERO, fill: 'var(--color-zinc-800)', pointerEvents: 'none' }}>
              {PIEZAS[k]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
