import { useEffect, useRef } from 'react'
import { CAIDA, PARTES, dePerilla, enPerilla, nivelNota, textoEnv } from '../theory/envolvente.js'
import { claro, tinta } from '../ui/color.js'

/** Lo que mide cada parte (fracción del ancho útil) cuando va al máximo, y lo que siempre se deja para el sustain. */
const ANCHO = { a: 0.25, d: 0.22, s: 0.17, r: 0.26 }

/** Los lugares del dibujo: x de cada punto y la altura de un nivel. */
function lugares(env, chica) {
  const [W, H, base, cielo, m] = chica ? [120, 66, 60, 6, 6] : [300, 172, 136, 20, 16]
  const u = W - 2 * m
  const [mA, mD, mR] = chica ? [1, 4, 3] : [3, 12, 10]
  const xA = m + mA + enPerilla('a', env.a) * u * ANCHO.a
  const xD = xA + mD + enPerilla('d', env.d) * u * ANCHO.d
  const xS = xD + u * ANCHO.s
  const xR = xS + mR + enPerilla('r', env.r) * u * ANCHO.r
  return { W, H, base, cielo, m, u, mA, mD, mR, xA, xD, xS, xR, y: (l) => base - l * (base - cielo) }
}

function trazo(env, g) {
  const caida = (de, a, l0, l1) => Array.from({ length: 24 }, (_, i) => `L${(de + ((a - de) * (i + 1)) / 24).toFixed(1)} ${g.y(l1 + (l0 - l1) * Math.exp((-CAIDA * (i + 1)) / 24)).toFixed(1)}`).join('')
  return `M${g.m} ${g.base}L${g.xA.toFixed(1)} ${g.cielo}${caida(g.xA, g.xD, 1, env.s)}L${g.xS.toFixed(1)} ${g.y(env.s).toFixed(1)}${caida(g.xS, g.xR, env.s, 0)}`
}

/** Dónde va el punto de oro `x` segundos después de presionar (se soltó a los `dura`). null = ya se fue. */
function lugarVivo(env, g, { x, dura = Infinity }) {
  const l = nivelNota(env, x, dura)
  if (x > dura) {
    const u = (x - dura) / env.r
    return u > 1 ? null : [g.xS + u * (g.xR - g.xS), g.y(l)]
  }
  if (x < env.a) return [g.m + (x / env.a) * (g.xA - g.m), g.y(l)]
  if (x < env.a + env.d) return [g.xA + ((x - env.a) / env.d) * (g.xD - g.xA), g.y(l)]
  return [g.xD + Math.min(1, (x - env.a - env.d) / 1.5) * (g.xS - g.xD), g.y(l)]
}

/**
 * LA ENVOLVENTE dibujada (P3.4, theory/envolvente.js): sube por el ataque, baja al sustain mientras la tecla está abajo y se va
 * con el release al soltarla. Los tiempos van en escala logarítmica: se distinguen 2 ms y 2 s.
 *  - partes: las que se arrastran (['a'], ['d', 's'], ['r']…) con onEnv({ a | d, s | r }); las demás, puntos quietos
 *  - vivo(): la nota que se oye, { x, dura } en segundos, o null: el punto de oro la recorre
 *  - otra: otra envolvente detrás, punteada · chica: para respuestas y opciones
 */
export default function DibujoEnvolvente({ env, color = 'var(--color-produccion)', partes = [], onEnv, vivo, otra, chica = false }) {
  const g = lugares(env, chica)
  const jala = useRef(null)
  const oro = useRef(null)
  const estado = useRef({})
  estado.current = { env, vivo, g }

  // El punto de oro se mueve por fuera de React: un cuadro no vuelve a pintar el ejercicio.
  const conVivo = Boolean(vivo)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    const tic = () => {
      const { env: e, vivo: v, g: lugar } = estado.current
      const nota = v?.()
      const p = nota && lugarVivo(e, lugar, nota)
      const nodo = oro.current
      if (nodo) {
        nodo.style.opacity = p ? 1 : 0
        if (p) {
          nodo.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`)
          nodo.firstChild.setAttribute('y2', (lugar.base - p[1]).toFixed(1))
        }
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo])

  const puntos = [
    { id: 'a', partes: ['a'], x: g.xA, y: g.cielo },
    { id: 'd', partes: ['d', 's'], x: g.xD, y: g.y(env.s) },
    { id: 'r', partes: ['r'], x: g.xR, y: g.base },
  ].map((p) => ({ ...p, suelto: Boolean(onEnv) && p.partes.some((k) => partes.includes(k)) }))
  const sueltos = puntos.filter((p) => p.suelto)

  const enDibujo = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * g.W, ((e.clientY - r.top) / r.height) * g.H]
  }
  /** Lleva un punto a (x, y): solo lo que se puede mover. */
  const llevar = (id, x, y) => {
    const n = {}
    if (id === 'a') n.a = dePerilla('a', (x - g.m - g.mA) / (g.u * ANCHO.a))
    if (id === 'r') n.r = dePerilla('r', (x - g.xS - g.mR) / (g.u * ANCHO.r))
    if (id === 'd') {
      if (partes.includes('d')) n.d = dePerilla('d', (x - g.xA - g.mD) / (g.u * ANCHO.d))
      if (partes.includes('s')) {
        const s = Math.max(0, Math.min(1, (g.base - y) / (g.base - g.cielo)))
        n.s = s < 0.03 ? 0 : s > 0.97 ? 1 : s
      }
    }
    onEnv(n)
  }
  const gestos = sueltos.length
    ? {
        onPointerDown: (e) => {
          const [x, y] = enDibujo(e)
          const p = sueltos.map((q) => ({ ...q, lejos: Math.hypot(x - q.x, (y - q.y) * 0.6) })).sort((q, w) => q.lejos - w.lejos)[0]
          e.currentTarget.setPointerCapture?.(e.pointerId)
          jala.current = { id: p.id, dx: x - p.x, dy: y - p.y }
        },
        onPointerMove: (e) => {
          const j = jala.current
          if (!j) return
          const [x, y] = enDibujo(e)
          llevar(j.id, x - j.dx, y - j.dy)
        },
        onPointerUp: () => (jala.current = null),
        onPointerCancel: () => (jala.current = null),
      }
    : {}
  const R = 12

  return (
    <svg
      viewBox={`0 0 ${g.W} ${g.H}`}
      className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${sueltos.length ? 'cursor-grab' : ''}`}
      style={sueltos.length ? { touchAction: partes.includes('s') ? 'none' : 'pan-y' } : undefined}
      role={sueltos.length ? 'group' : 'img'}
      aria-label={`Envolvente: ${Object.keys(PARTES).map((k) => `${PARTES[k].toLowerCase()} ${textoEnv(k, env[k])}`).join(', ')}`}
      data-dibujo-onda="envolvente"
      data-env={['a', 'd', 's', 'r'].map((k) => +env[k].toFixed(4)).join()}
      {...gestos}
    >
      {!chica && (
        <g className="font-dato" style={{ fontSize: 13 }}>
          <rect x={g.m} y={g.H - 26} width={g.xS - g.m} height="19" rx="6" style={{ fill: claro(color) }} />
          <text x={(g.m + g.xS) / 2} y={g.H - 12} textAnchor="middle" style={{ fill: tinta(color) }}>
            {g.xS - g.m > 92 ? 'tecla abajo' : 'abajo'}
          </text>
          <text x={g.xS + 8} y={g.H - 12} style={{ fill: 'var(--color-zinc-600)' }}>
            sueltas
          </text>
        </g>
      )}
      <line x1={g.xS} x2={g.xS} y1={g.cielo} y2={chica ? g.base : g.H - 7} strokeWidth={chica ? 1.2 : 2} strokeDasharray="3 4" style={{ stroke: 'var(--color-zinc-300)' }} />
      <path d={`${trazo(env, g)}L${g.xR} ${g.base}Z`} style={{ fill: claro(color) }} />
      {otra && <path d={trazo(otra, lugares(otra, chica))} fill="none" strokeWidth="2.5" strokeDasharray="4 5" style={{ stroke: 'var(--color-zinc-400)' }} />}
      <path d={trazo(env, g)} data-trazo fill="none" strokeWidth={chica ? 2.5 : 3} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: tinta(color) }} />
      {!chica &&
        puntos.map((p) =>
          p.suelto ? (
            <g
              key={p.id}
              role="slider"
              tabIndex={0}
              data-punto-env={p.id}
              aria-label={p.partes.filter((k) => partes.includes(k)).map((k) => PARTES[k]).join(' y ')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(enPerilla(p.id, env[p.id]) * 100)}
              aria-valuetext={p.partes.filter((k) => partes.includes(k)).map((k) => textoEnv(k, env[k])).join(', ')}
              className="outline-offset-2"
              onKeyDown={(e) => {
                const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key] ?? []
                if (dx === undefined) return
                e.preventDefault()
                const lado = dx || (p.id === 'd' ? 0 : dy)
                llevar(p.id, p.x + lado * (e.shiftKey ? 10 : 2), p.y - (p.id === 'd' ? dy * 6 : 0))
              }}
            >
              <circle cx={p.x} cy={p.y} r={R} strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />
              <text x={p.x} y={p.y + 4.6} textAnchor="middle" style={{ fill: tinta(color), fontSize: 13, fontWeight: 700 }}>
                {{ a: 'A', d: partes.includes('d') ? 'D' : 'S', r: 'R' }[p.id]}
              </text>
            </g>
          ) : (
            <circle key={p.id} cx={p.x} cy={p.y} r="4" style={{ fill: tinta(color) }} />
          ),
        )}
      {conVivo && (
        <g ref={oro} data-vivo style={{ opacity: 0, pointerEvents: 'none' }}>
          <line x1="0" x2="0" y1="0" y2="0" strokeWidth="3" style={{ stroke: 'var(--color-fijate)' }} />
          <circle r="7" strokeWidth="2" style={{ fill: 'var(--color-fijate)', stroke: 'var(--color-zinc-900)' }} />
        </g>
      )}
    </svg>
  )
}
