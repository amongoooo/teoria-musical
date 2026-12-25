import { useEffect, useMemo, useRef, useState } from 'react'
import { PROPORCIONES, alturaFm, barrasFm, comoSuena, mueveDe, veces } from '../theory/fm.js'
import { altoBarra } from '../theory/ondas.js'
import { tinta } from '../ui/color.js'
import DibujoEnvolvente from './DibujoEnvolvente.jsx'

const VUELTAS = 3
/** Hasta qué múltiplo de la nota llega el dibujo de las barras. */
const topeBarras = (r) => (r > 7 ? 30 : 16)
const entre = (x) => Math.max(0, Math.min(1, x))

function onda(r, cant, W, medio, alto) {
  const n = Math.round(W * 1.6)
  return Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${(8 + (i / n) * (W - 16)).toFixed(1)} ${(medio - alturaFm(r, cant, (VUELTAS * i) / n) * alto).toFixed(1)}`).join('')
}

/** Las barras: la nota oscura, las que caen en los armónicos en el color del área y las de en medio en oro. */
function Barras({ r, cant, color, W, y, alto, chica }) {
  const tope = topeBarras(r)
  const x = (f) => 12 + ((f - 0.5) / (tope - 0.2)) * (W - 24)
  const ancho = (chica ? 0.45 : 0.55) * (x(2) - x(1))
  return (
    <g data-barras>
      {barrasFm(r, cant)
        .filter(([f, a]) => f <= tope && a > 0.012)
        .map(([f, a]) => {
          const h = altoBarra(a) * alto
          return <rect key={f} data-barra={f} data-enmedio={!Number.isInteger(f) || undefined} x={x(f) - ancho / 2} y={y - h} width={ancho} height={h} rx={Math.min(1.5, ancho / 3)} style={{ fill: f === 1 ? 'var(--color-zinc-900)' : Number.isInteger(f) ? color : 'var(--color-fijate)' }} />
        })}
      <line x1="6" x2={W - 6} y1={y} y2={y} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-300)' }} />
      {!chica &&
        (tope > 16 ? [1, 5, 10, 15, 20, 25, 30] : [1, 2, 4, 6, 8, 10, 12, 14, 16]).map((f) => (
          <text key={f} x={x(f)} y={y + 14} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: 12 }}>
            {f}
          </text>
        ))}
    </g>
  )
}

/**
 * UNA PAREJA de la FM dibujada (P3.8, theory/fm.js): arriba, la onda que suena; abajo, sus barras.
 *  - r, cant: la proporción y la cantidad · onPunto({ r | cant }): se arrastra el punto; `mover` = ['r'] (de lado), ['cant'] (arriba) o las dos
 *  - vivo(): la cantidad que se oye en este momento, o null · otra: { r, cant } de antes, punteado
 *  - lista: las proporciones por las que pasa el punto · llega: la cantidad a la que lo lleva su envolvente, en oro
 *  - chica: para tarjetas y respuestas · baja: con menos alto (Sintetizador)
 */
export default function DibujoFm({ r, cant, onPunto, mover = ['r', 'cant'], vivo, otra = null, lista = PROPORCIONES, llega = null, color = 'var(--color-produccion)', chica = false, baja = false }) {
  const [W, H, medio, alto] = chica ? [120, 84, 25, 18] : baja ? [300, 178, 58, 30] : [300, 196, 66, 34]
  const jala = useRef(null)
  const [viva, setViva] = useState(null)
  const leer = useRef(vivo)
  leer.current = vivo
  const conVivo = Boolean(vivo)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    const tic = () => {
      const c = leer.current()
      setViva((v) => (c === null ? null : v !== null && Math.abs(v - c) < 0.006 ? v : c))
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo])
  const ahora = viva ?? cant
  const trazo = useMemo(() => onda(r, ahora, W, medio, alto), [r, ahora, W, medio, alto])

  // El punto: de lado, la proporción; hacia arriba, la cantidad.
  const [x0, x1, y0, y1] = [28, W - 28, baja ? 102 : 112, baja ? 20 : 24]
  const lugar = Math.max(0, lista.indexOf(r))
  const enX = (i) => x0 + (i / (lista.length - 1)) * (x1 - x0)
  const enY = (c) => y0 + c * (y1 - y0)
  const punto = [mover.includes('r') ? enX(lugar) : W / 2, enY(cant)]
  const llevar = (x, y) => {
    const n = {}
    if (mover.includes('r')) n.r = lista[Math.round(entre((x - x0) / (x1 - x0)) * (lista.length - 1))]
    if (mover.includes('cant')) n.cant = Math.round(entre((y - y0) / (y1 - y0)) * 100) / 100
    if ((n.r ?? r) !== r || (n.cant ?? cant) !== cant) onPunto(n)
  }
  const dedo = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H]
  }
  const nombre = `${veces(r)} · ${comoSuena(r)}`
  const gestos = onPunto
    ? {
        role: 'slider',
        tabIndex: 0,
        'aria-label': mover.length > 1 ? 'Proporción y cantidad' : mover[0] === 'r' ? 'Proporción' : 'Cantidad',
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': Math.round((mover.includes('cant') ? cant : lugar / (lista.length - 1)) * 100),
        'aria-valuetext': `${nombre}, cantidad ${Math.round(cant * 100)} %`,
        style: { touchAction: mover.includes('cant') ? 'none' : 'pan-y' },
        onPointerDown: (e) => {
          const [x, y] = dedo(e)
          e.currentTarget.setPointerCapture?.(e.pointerId)
          jala.current = [x - punto[0], y - punto[1]]
        },
        onPointerMove: (e) => {
          if (!jala.current) return
          const [x, y] = dedo(e)
          llevar(x - jala.current[0], y - jala.current[1])
        },
        onPointerUp: () => (jala.current = null),
        onPointerCancel: () => (jala.current = null),
        onKeyDown: (e) => {
          const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key] ?? []
          if (dx === undefined) return
          e.preventDefault()
          // Con un solo eje, cualquier flecha lo mueve.
          const [lado, sube] = mover.length > 1 ? [dx, dy] : mover[0] === 'r' ? [dx || dy, 0] : [0, dx || dy]
          llevar(enX(lugar + lado), enY(cant + sube * (e.shiftKey ? 0.15 : 0.03)))
        },
      }
    : { role: 'img', 'aria-label': nombre }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} data-dibujo-onda="fm" data-fm={`${r},${cant}`} {...gestos} className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${onPunto ? 'cursor-grab' : ''}`}>
      <line x1="6" x2={W - 6} y1={medio} y2={medio} strokeWidth="1.2" style={{ stroke: 'var(--color-zinc-200)' }} />
      {otra && <path d={onda(otra.r, otra.cant, W, medio, alto)} fill="none" strokeWidth="2" strokeDasharray="4 5" style={{ stroke: 'var(--color-zinc-400)' }} />}
      <path d={trazo} data-trazo fill="none" strokeWidth={chica ? 2 : 3} strokeLinejoin="round" style={{ stroke: tinta(color) }} />
      <Barras r={r} cant={ahora} color={color} W={W} y={chica ? H - 4 : H - 20} alto={chica ? 32 : baja ? 46 : 52} chica={chica} />
      {!chica && (
        <text x="10" y="18" className="font-dato" data-lugar style={{ fill: 'var(--color-zinc-900)', fontSize: 14, pointerEvents: 'none' }}>
          {nombre}
        </text>
      )}
      {llega !== null && (
        <g data-llega={llega}>
          <line x1={punto[0]} x2={punto[0]} y1={punto[1]} y2={enY(llega)} strokeWidth="2.5" strokeDasharray="4 4" style={{ stroke: 'var(--color-fijate)' }} />
          <circle cx={punto[0]} cy={enY(llega)} r="5" style={{ fill: 'var(--color-fijate)' }} />
        </g>
      )}
      {onPunto && (
        <g data-punto-fm transform={`translate(${punto[0].toFixed(1)} ${punto[1].toFixed(1)})`}>
          <circle r="12" strokeWidth="3.5" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />
          <path d={`${mover.includes('r') ? 'M-3 -3L-6 0L-3 3M3 -3L6 0L3 3' : ''}${mover.includes('cant') ? 'M-3 -3L0 -6L3 -3M-3 3L0 6L3 3' : ''}`} fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: tinta(color) }} />
        </g>
      )}
    </svg>
  )
}

/** Lo que hace una onda con FM, en chico: su camino si la cantidad se mueve, o cada una de sus parejas. */
export function ResumenFm({ valores, color, chica }) {
  const { parejas } = valores.fm
  const prendidas = parejas.filter((p) => p.nivel > 0.02)
  const mueve = mueveDe(valores.fm, prendidas[0] ?? parejas[0])
  if (prendidas.length === 1 && mueve) return <DibujoEnvolvente env={mueve} fm={prendidas[0].cant} color={color} chica={chica} />
  return (
    <div className={prendidas.length > 1 ? 'grid grid-cols-2 gap-1.5' : ''} data-dibujo-onda="fm">
      {prendidas.map((p) => (
        <DibujoFm key={p.r} r={p.r} cant={Math.min(1, p.cant + (mueveDe(valores.fm, p)?.cant ?? 0))} color={color} chica={chica || prendidas.length > 1} />
      ))}
    </div>
  )
}
