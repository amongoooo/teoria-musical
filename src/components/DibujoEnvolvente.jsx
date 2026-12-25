import { useEffect, useRef } from 'react'
import { CAIDA, PARTES, dePerilla, enPerilla, nivelNota, textoEnv } from '../theory/envolvente.js'
import { textoHz } from '../audio/efectos.js'
import { CANTIDAD } from '../theory/lfo.js'
import { VISTA_HZ, llegaA, redondaCant, textoCant } from '../theory/mueve.js'
import { hojasDe, nombreCorto } from '../theory/hojas.js'
import { claro, tinta } from '../ui/color.js'

/** Lo que mide cada parte (fracción del ancho útil) cuando va al máximo, y lo que siempre se deja para el sustain. */
const ANCHO = { a: 0.25, d: 0.22, s: 0.17, r: 0.26 }

/** Las alturas de la cantidad de la FM. */
const PISOS_FM = ['Redonda', 'Brilla', 'Áspera']
/** La cantidad de una tabla, con su imán en cero. */
export const redondaTabla = (c) => (Math.abs(c) < 0.04 ? 0 : Math.round(Math.max(-1, Math.min(1, c)) * 100) / 100)

/** Los lugares del dibujo: x de cada punto y la altura de un nivel. Con `corte` (Hz), la altura es el corte del filtro. */
function lugares(env, chica, corte = null, pisos = null) {
  const [W, H, base, cielo, m] = chica ? [120, 66, 60, 6, 6] : [300, 172, 136, 20, 16]
  // Con pisos (una tabla o la FM), a la izquierda van sus nombres.
  const mi = pisos && !chica ? 86 : m
  const u = W - mi - m
  const [mA, mD, mR] = chica ? [1, 4, 3] : [3, 12, 10]
  const xA = mi + mA + enPerilla('a', env.a) * u * ANCHO.a
  const xD = xA + mD + enPerilla('d', env.d) * u * ANCHO.d
  const xS = xD + u * ANCHO.s
  const xR = xS + mR + enPerilla('r', env.r) * u * ANCHO.r
  const g = { W, H, base, cielo, m: mi, derecha: m, u, mA, mD, mR, xA, xD, xS, xR, y: (l) => base - l * (base - cielo) }
  if (pisos) {
    const yPos = (p) => base - Math.max(0, Math.min(1, p)) * (base - cielo)
    return { ...g, curva: true, posEn: (y) => (base - y) / (base - cielo), yPos, y: (l) => yPos(pisos.pos + env.cant * l) }
  }
  if (corte === null) return g
  const octavas = Math.log2(VISTA_HZ[1] / VISTA_HZ[0])
  const yHz = (f) => base - (Math.log2(f / VISTA_HZ[0]) / octavas) * (base - cielo)
  return { ...g, curva: true, yHz, hzEn: (y) => VISTA_HZ[0] * 2 ** (((base - y) / (base - cielo)) * octavas), y: (l) => yHz(llegaA(corte, env.cant, l)) }
}

function trazo(env, g) {
  const caida = (de, a, l0, l1) => Array.from({ length: 24 }, (_, i) => `L${(de + ((a - de) * (i + 1)) / 24).toFixed(1)} ${g.y(l1 + (l0 - l1) * Math.exp((-CAIDA * (i + 1)) / 24)).toFixed(1)}`).join('')
  return `M${g.m} ${g.y(0).toFixed(1)}${g.curva ? Array.from({ length: 8 }, (_, i) => `L${(g.m + ((g.xA - g.m) * (i + 1)) / 8).toFixed(1)} ${g.y((i + 1) / 8).toFixed(1)}`).join('') : `L${g.xA.toFixed(1)} ${g.cielo}`}${caida(g.xA, g.xD, 1, env.s)}L${g.xS.toFixed(1)} ${g.y(env.s).toFixed(1)}${caida(g.xS, g.xR, env.s, 0)}`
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
 *  - corte (P3.5): la envolvente mueve el FILTRO; la altura son los Hz del corte y la línea de oro, de dónde sale y a dónde vuelve
 *    (`env.cant` = octavas). La A, arriba y abajo, cambia la cantidad (`cant` en `partes`).
 *  - tabla (P3.7): { hojas, pos }: la envolvente pasa las HOJAS; la altura es la posición, con sus nombres (`env.cant` = −1…1)
 *  - fm (P3.8): la cantidad de donde sale la FM (0–1): la altura es la cantidad, de «Redonda» a «Áspera»
 *  - vol: la envolvente del volumen: el punto de oro se apaga con ella
 */
export default function DibujoEnvolvente({ env, color = 'var(--color-produccion)', partes = [], onEnv, vivo, otra, chica = false, corte = null, tabla = null, fm = null, vol = null }) {
  // Lo que marca cada altura cuando no son Hz: { pos: de dónde sale, nombres }.
  const pisos = tabla ? { pos: tabla.pos, nombres: hojasDe(tabla.hojas).map(nombreCorto) } : fm !== null ? { pos: fm, nombres: PISOS_FM } : null
  const g = lugares(env, chica, corte, pisos)
  const camino = corte !== null || pisos !== null
  const jala = useRef(null)
  const oro = useRef(null)
  const estado = useRef({})
  estado.current = { env, vivo, g, vol }

  // El punto de oro se mueve por fuera de React: un cuadro no vuelve a pintar el ejercicio.
  const conVivo = Boolean(vivo)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    const tic = () => {
      const { env: e, vivo: v, g: lugar, vol: fuerza } = estado.current
      const nota = v?.()
      const p = nota && lugarVivo(e, lugar, nota)
      const nodo = oro.current
      if (nodo) {
        nodo.style.opacity = p ? (fuerza ? 0.12 + 0.88 * nivelNota(fuerza, nota.x, nota.dura) : 1) : 0
        if (p) {
          nodo.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`)
          nodo.firstChild.setAttribute('y2', ((lugar.curva ? lugar.y(0) : lugar.base) - p[1]).toFixed(1))
        }
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo])

  const puntos = [
    { id: 'a', partes: camino ? ['a', 'cant'] : ['a'], x: g.xA, y: g.y(1) },
    { id: 'd', partes: ['d', 's'], x: g.xD, y: g.y(env.s) },
    { id: 'r', partes: ['r'], x: g.xR, y: g.y(0) },
  ].map((p) => ({ ...p, suelto: Boolean(onEnv) && p.partes.some((k) => partes.includes(k)) }))
  const sueltos = puntos.filter((p) => p.suelto)

  const enDibujo = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * g.W, ((e.clientY - r.top) / r.height) * g.H]
  }
  /** Lleva un punto a (x, y): solo lo que se puede mover. */
  const llevar = (id, x, y) => {
    const n = {}
    /** Cuántas octavas arriba del corte está esa altura. */
    const octavas = () => (pisos ? g.posEn(y) - pisos.pos : Math.log2(g.hzEn(y) / corte))
    if (id === 'a') {
      if (partes.includes('a')) n.a = dePerilla('a', (x - g.m - g.mA) / (g.u * ANCHO.a))
      if (partes.includes('cant')) n.cant = pisos ? redondaTabla(octavas()) : redondaCant(octavas())
    }
    if (id === 'r') n.r = dePerilla('r', (x - g.xS - g.mR) / (g.u * ANCHO.r))
    if (id === 'd') {
      if (partes.includes('d')) n.d = dePerilla('d', (x - g.xA - g.mD) / (g.u * ANCHO.d))
      if (partes.includes('s')) {
        const s = Math.max(0, Math.min(1, camino ? (env.cant ? octavas() / env.cant : env.s) : (g.base - y) / (g.base - g.cielo)))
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
  const cantidad = pisos ? CANTIDAD.tabla.texto(env.cant) : textoCant(env.cant ?? 0)

  return (
    <svg
      viewBox={`0 0 ${g.W} ${g.H}`}
      className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${sueltos.length ? 'cursor-grab' : ''}`}
      style={sueltos.length ? { touchAction: partes.includes('s') || partes.includes('cant') ? 'none' : 'pan-y' } : undefined}
      role={sueltos.length ? 'group' : 'img'}
      aria-label={`${tabla ? `Envolvente de la tabla, ${cantidad}` : pisos ? `Envolvente de la FM, ${cantidad}` : camino ? `Envolvente del filtro, desde ${textoHz(corte)}, ${cantidad}` : 'Envolvente'}: ${Object.keys(PARTES).map((k) => `${PARTES[k].toLowerCase()} ${textoEnv(k, env[k])}`).join(', ')}`}
      data-dibujo-onda="envolvente"
      data-env={['a', 'd', 's', 'r', ...(camino ? ['cant'] : [])].map((k) => +env[k].toFixed(4)).join()}
      data-camino={tabla ? 'tabla' : pisos ? 'fm' : camino ? Math.round(corte) : undefined}
      {...gestos}
    >
      {pisos && !chica &&
        pisos.nombres.map((nombre, i, l) => (
          <g key={nombre} className="font-dato" style={{ fontSize: 13 }}>
            <line x1={g.m} x2={g.W - g.derecha} y1={g.yPos(i / (l.length - 1))} y2={g.yPos(i / (l.length - 1))} strokeWidth="1.2" style={{ stroke: 'var(--color-zinc-200)' }} />
            <text x={g.m - 8} y={g.yPos(i / (l.length - 1)) + 4.5} textAnchor="end" style={{ fill: 'var(--color-zinc-600)' }}>
              {nombre}
            </text>
          </g>
        ))}
      {camino && !pisos && !chica && (
        <g className="font-dato" style={{ fontSize: 13 }}>
          {[100, 1000, 10000].map((f) => (
            <g key={f}>
              <line x1={g.m} x2={g.W - 32} y1={g.yHz(f)} y2={g.yHz(f)} strokeWidth="1.2" style={{ stroke: 'var(--color-zinc-200)' }} />
              <text x={g.W - 5} y={g.yHz(f) + 4.5} textAnchor="end" style={{ fill: 'var(--color-zinc-600)' }}>
                {f >= 1000 ? `${f / 1000}k` : f}
              </text>
            </g>
          ))}
          <text x={g.W - 6} y="14" textAnchor="end" data-llega style={{ fill: 'var(--color-fijate-tinta)' }}>
            {textoHz(corte)}
            {env.cant ? ` → ${textoHz(llegaA(corte, env.cant))}` : ''}
          </text>
        </g>
      )}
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
      <path d={`${trazo(env, g)}L${g.xR} ${camino ? g.y(0) : g.base}Z`} style={{ fill: claro(color) }} />
      {camino && <line x1={g.m} x2={g.W - (chica || pisos ? g.derecha : 32)} y1={g.y(0)} y2={g.y(0)} strokeWidth={chica ? 1.8 : 2.5} strokeDasharray="5 4" data-base style={{ stroke: 'var(--color-fijate)' }} />}
      {otra && <path d={trazo(otra, lugares(otra, chica, camino ? (otra.corte ?? corte) : null, pisos))} fill="none" strokeWidth="2.5" strokeDasharray="4 5" style={{ stroke: 'var(--color-zinc-400)' }} />}
      <path d={trazo(env, g)} data-trazo fill="none" strokeWidth={chica ? 2.5 : 3} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: tinta(color) }} />
      {!chica &&
        puntos.map((p) =>
          p.suelto ? (
            <g
              key={p.id}
              role="slider"
              tabIndex={0}
              data-punto-env={p.id}
              aria-label={p.partes.filter((k) => partes.includes(k)).map((k) => PARTES[k] ?? 'Cantidad').join(' y ')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(enPerilla(p.id, env[p.id]) * 100)}
              aria-valuetext={p.partes.filter((k) => partes.includes(k)).map((k) => (k === 'cant' ? cantidad : textoEnv(k, env[k]))).join(', ')}
              className="outline-offset-2"
              onKeyDown={(e) => {
                const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key] ?? []
                if (dx === undefined) return
                e.preventDefault()
                const vertical = p.id === 'd' || (camino && p.id === 'a')
                const lado = dx || (vertical ? 0 : dy)
                llevar(p.id, p.x + lado * (e.shiftKey ? 10 : 2), p.y - (vertical ? dy * 6 : 0))
              }}
            >
              <circle cx={p.x} cy={p.y} r={R} strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />
              <text x={p.x} y={p.y + 4.6} textAnchor="middle" style={{ fill: tinta(color), fontSize: 13, fontWeight: 700 }}>
                {{ a: partes.includes('a') || !camino ? 'A' : '↕', d: partes.includes('d') ? 'D' : 'S', r: 'R' }[p.id]}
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
