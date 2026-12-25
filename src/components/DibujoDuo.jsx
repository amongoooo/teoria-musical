import { useEffect, useMemo, useRef } from 'react'
import { textoHz } from '../audio/efectos.js'
import { COMPAS_DUO, LINEA_DUO, RANGO_LEAD, RANGO_PAD, nivelPad, quePad, seVa, textoPad, trazosCanto } from '../theory/duo.js'
import { claro, oscuro, tinta } from '../ui/color.js'

const [W, M, N] = [300, 10, 200]
const entre = (x, [a, b]) => Math.max(a, Math.min(b, x))
const enLog = (x, [a, b]) => Math.log(x / a) / Math.log(b / a)
const LETRERO = { paintOrder: 'stroke', stroke: 'var(--color-zinc-50)', strokeWidth: 5, strokeLinejoin: 'round', pointerEvents: 'none' }
const PUNTO = { entra: 'Entra', seva: 'Se va' }

/**
 * FONDO Y FRENTE (P3.10, theory/duo.js): los acordes del pad como olas —donde dos suenan a la vez, en oro— y arriba la línea del lead.
 *  - pad: { a, r, corte, lados } (más brillo = olas más altas) · nombres: los acordes que se ven
 *  - lead: { corte, ondas } o null: su línea, más gruesa cuanto más brillo · calla: 'pad' | 'lead' (se atenúa)
 *  - onPad(cambio): los puntos «Entra» (de lado, cuándo; hacia arriba, el brillo) y «Se va»
 *  - donde(): por dónde va el loop (useBucleOnda)
 */
export default function DibujoDuo({ pad, lead = null, nombres, color = 'var(--color-produccion)', calla, onPad, donde }) {
  const [H, PISO] = lead ? [206, 180] : [178, 152]
  const largo = nombres.length * COMPAS_DUO
  const X = (t) => M + (t / largo) * (W - 2 * M)
  const [bajo, alto] = lead ? [22, 62] : [34, 84]
  const cima = bajo + enLog(pad.corte, RANGO_PAD.corte) * alto
  const cuantos = nombres.length
  const { a, r } = pad
  const [olas, oro] = useMemo(() => {
    const ts = Array.from({ length: N + 1 }, (_, k) => (k / N) * largo * 0.9999)
    const niveles = nombres.map((_, i) => ts.map((t) => nivelPad({ a, r }, i, t, cuantos)))
    const area = (f) => `M${M} ${PISO}${ts.map((t, k) => `L${(M + (k / N) * (W - 2 * M)).toFixed(1)} ${(PISO - f(k) * cima).toFixed(1)}`).join('')}L${W - M} ${PISO}Z`
    return [niveles.map((l) => area((k) => l[k])), area((k) => niveles.map((l) => l[k]).sort((x, y) => y - x)[1])]
  }, [a, r, cima, largo, cuantos, nombres, PISO])
  const lineas = useMemo(() => (lead ? trazosCanto(LINEA_DUO, lead.ondas).map((l) => l.map(([t, m, v], i) => `${i ? 'L' : 'M'}${(M + (t / largo) * (W - 2 * M)).toFixed(1)} ${(66 - ((m - 72) / 9) * 38 - v * 9).toFixed(1)}`).join('')) : []), [lead, largo])

  const aguja = useRef(null)
  const va = useRef(donde)
  va.current = donde
  const conVivo = Boolean(donde)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    const tic = () => {
      const d = va.current?.()
      if (aguja.current) {
        aguja.current.style.opacity = d ? 1 : 0
        if (d) aguja.current.setAttribute('transform', `translate(${(M + ((d.t % largo) / largo) * (W - 2 * M)).toFixed(1)} 0)`)
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo, largo])

  const [tVa, nVa] = seVa.punto(pad)
  const puntos = { entra: [X(Math.min(a, COMPAS_DUO)), PISO - cima], seva: [X(tVa), PISO - nVa * cima] }
  const jala = useRef(null)
  const poner = (cual, x, y) => {
    const t = ((x - M) / (W - 2 * M)) * largo
    if (cual === 'seva') return onPad({ r: seVa.de(t) })
    const p = entre((PISO - y - bajo) / alto, [0, 1])
    onPad({ a: entre(t, RANGO_PAD.a), corte: RANGO_PAD.corte[0] * (RANGO_PAD.corte[1] / RANGO_PAD.corte[0]) ** p })
  }
  const lugarDe = (e) => {
    const c = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - c.left) / c.width) * W, ((e.clientY - c.top) / c.height) * H]
  }
  const gestos = onPad && {
    onPointerDown: (e) => {
      const [x, y] = lugarDe(e)
      const lejos = (k) => Math.hypot(puntos[k][0] - x, puntos[k][1] - y)
      const cual = lejos('entra') <= lejos('seva') ? 'entra' : 'seva'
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
    if (cual === 'seva') poner(cual, x + (dx + dy) * 4, y)
    else poner(cual, x + dx * 4, y - dy * 5)
  }
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${onPad ? 'cursor-grab' : ''}`}
      style={onPad ? { touchAction: 'none' } : undefined}
      data-dibujo-duo={[+a.toFixed(2), +r.toFixed(2), Math.round(pad.corte)].join()}
      {...(onPad ? {} : { role: 'img', 'aria-label': `Pad: ${textoPad(pad)}, brillo ${textoHz(pad.corte)}` })}
      {...gestos}
    >
      <g style={{ opacity: calla === 'pad' ? 0.2 : 1, transition: 'opacity 200ms' }}>
        {olas.map((d, i) => (
          <path key={i} d={d} strokeWidth="1.8" strokeLinejoin="round" style={{ fill: claro(color), fillOpacity: 0.75, stroke: tinta(color) }} />
        ))}
        <path d={oro} data-encimado style={{ fill: 'var(--color-fijate)', fillOpacity: 0.7 }} />
      </g>
      <line x1={M} x2={W - M} y1={PISO} y2={PISO} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-300)' }} />
      {nombres.map((x, i) => (
        <text key={i} x={X(i * COMPAS_DUO) + 3} y={PISO + 18} fontSize="14" fontWeight="600" style={{ fill: 'var(--color-zinc-600)' }}>
          {x}
        </text>
      ))}
      {lead && (
        <g data-linea-lead style={{ opacity: calla === 'lead' ? 0.15 : 1, transition: 'opacity 200ms' }}>
          {lineas.map((d, i) => (
            <path key={i} d={d} fill="none" strokeWidth={2 + enLog(lead.corte, RANGO_LEAD) * 4} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: oscuro(color) }} />
          ))}
        </g>
      )}
      {conVivo && <line ref={aguja} data-vivo y1="22" y2={PISO} strokeWidth="3" strokeLinecap="round" style={{ opacity: 0, stroke: 'var(--color-fijate)', pointerEvents: 'none' }} />}
      {onPad && (
        <text x={W - 10} y="17" textAnchor="end" className="font-dato" fontSize="13" data-que style={{ ...LETRERO, fill: 'var(--color-zinc-800)' }}>
          {quePad(pad)}
        </text>
      )}
      {onPad &&
        Object.entries(puntos).map(([k, [x, y]]) => (
          <g
            key={k}
            data-punto-pad={k}
            style={{ outline: 'none' }}
            role="slider"
            tabIndex={0}
            aria-label={k === 'entra' ? 'Cuándo entra y su brillo' : 'Cuándo se va'}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((k === 'entra' ? a / RANGO_PAD.a[1] : r / RANGO_PAD.r[1]) * 100)}
            aria-valuetext={k === 'entra' ? `${a.toFixed(2)} s, brillo ${textoHz(pad.corte)}` : `${r.toFixed(1)} s`}
            onKeyDown={teclas(k)}
          >
            <circle cx={x} cy={y} r="12" strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />
            <text x={x + 17} y={y + (k === 'entra' ? -6 : 5)} fontSize="14" fontWeight="600" style={{ ...LETRERO, fill: 'var(--color-zinc-800)' }}>
              {PUNTO[k]}
            </text>
          </g>
        ))}
    </svg>
  )
}
