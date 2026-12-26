import { useRef } from 'react'
import { ZONAS, queQueda, reparto } from '../theory/ancho.js'
import { EN_ESCENA } from '../theory/mezcla.js'
import { COLOR_MARCA } from './Nube.jsx'

const [W, ALTO_FILA] = [340, 60]
const entre = (v, a, b) => Math.max(a, Math.min(b, v))

/**
 * EL ANCHO POR ZONAS (S53, P4.5): una franja por zona, que se estira desde el centro. Una parte, o el verso y el coro lado a lado.
 *  - partes: [{ graves, medios, agudos }] (0 … 1) · onMover(q, zona, valor) (sin él, no se mueven)
 *  - una: en una sola bocina solo queda el centro, más pálido cuanto menos queda · marcas: { '0-graves': 'oro' | 'bien' | 'mal' }
 *  - suena: la parte que va sonando
 */
export default function Franjas({ partes, onMover, una = false, marcas = {}, suena = null }) {
  const jala = useRef(null)
  const dos = partes.length > 1
  const arriba = dos ? 24 : 4
  const caja = (q) => (dos ? [84 + q * 172, 78] : [W / 2, 160])
  return (
    <svg viewBox={`0 0 ${W} ${arriba + 3 * ALTO_FILA + 4}`} className="block w-full overflow-visible select-none" data-franjas={partes.length}>
      {partes.map((p, q) => {
        const [cx, an] = caja(q)
        return (
          <g key={q}>
            {dos && (
              <text x={cx} y="16" textAnchor="middle" fontSize="17" fontWeight="700" data-parte={q} data-suena={suena === q || undefined} style={{ fill: suena === q ? 'var(--color-produccion-tinta)' : 'var(--color-zinc-700)' }}>
                {q ? 'Coro' : 'Verso'}
              </text>
            )}
            {ZONAS.map(({ id, nombre }, i) => {
              const y = arriba + i * ALTO_FILA
              const medio = una ? 7 : Math.max(7, an * p[id])
              const marca = marcas[`${q}-${id}`]
              const poner = (v) => onMover(q, id, Math.round(entre(v, 0, 1) * 100) / 100)
              return (
                <g
                  key={id}
                  role="slider"
                  tabIndex={onMover ? 0 : -1}
                  aria-label={`${nombre}${dos ? (q ? ' del coro' : ' del verso') : ''}: qué tan anchos`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(p[id] * 100)}
                  aria-disabled={!onMover}
                  data-franja={`${q}-${id}`}
                  data-marca={marca}
                  className={onMover ? 'cursor-ew-resize' : undefined}
                  style={{ touchAction: onMover ? 'pan-y' : undefined }}
                  onPointerDown={(e) => {
                    if (!onMover) return
                    const c = e.currentTarget.ownerSVGElement.getBoundingClientRect()
                    const e1 = W / c.width
                    e.currentTarget.setPointerCapture(e.pointerId)
                    jala.current = { x: e.clientX, v: p[id], z: (e1 / an) * ((e.clientX - c.left) * e1 < cx ? -1 : 1) }
                  }}
                  onPointerMove={(e) => jala.current && onMover && e.clientX !== jala.current.x && poner(jala.current.v + (e.clientX - jala.current.x) * jala.current.z)}
                  onPointerUp={() => (jala.current = null)}
                  onPointerCancel={() => (jala.current = null)}
                  onKeyDown={(e) => {
                    const d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key]
                    if (!d || !onMover) return
                    e.preventDefault()
                    poner(p[id] + d)
                  }}
                >
                  <rect x={cx - an - 4} y={y} width={2 * an + 8} height={ALTO_FILA} fill="transparent" />
                  <text x={cx - an + 2} y={y + 14} fontSize="14" fontWeight="600" style={{ fill: 'var(--color-zinc-600)' }}>
                    {nombre}
                  </text>
                  <rect x={cx - an} y={y + 20} width={2 * an} height="36" rx="12" style={{ fill: 'var(--color-zinc-100)' }} />
                  <rect
                    x={cx - medio}
                    y={y + 20}
                    width={2 * medio}
                    height="36"
                    rx={Math.min(12, medio)}
                    strokeWidth={marca ? 4 : 0}
                    opacity={una ? Math.max(0.08, reparto(p[id])[0] ** 1.5) : 1}
                    style={{ fill: 'var(--color-produccion)', stroke: COLOR_MARCA[marca] }}
                  />
                  {!una && onMover && <path d={`M${cx - medio + 5} ${y + 31}v14M${cx + medio - 5} ${y + 31}v14`} strokeWidth="3" strokeLinecap="round" opacity={medio > 9 ? 0.9 : 0} style={{ stroke: 'var(--color-blanco)' }} />}
                </g>
              )
            })}
            <path d={`M${cx} ${arriba + 18}V${arriba + 3 * ALTO_FILA}`} strokeWidth="1.5" strokeDasharray="2 5" pointerEvents="none" style={{ stroke: 'var(--color-zinc-500)' }} />
          </g>
        )
      })}
    </svg>
  )
}

/** Una canción de lado: cada tramo, tan ancho como se abre (opciones de «¿Cuándo se abre?»). */
export function DibujoTramos({ tramos, color = 'var(--color-produccion)' }) {
  const paso = 112 / tramos.length
  return (
    <svg viewBox="0 0 120 60" className="block w-full rounded-xl bg-zinc-50" data-tramos={tramos.join()} aria-hidden>
      {tramos.map((w, i) => {
        const h = Math.max(4, w * 50)
        return <rect key={i} x={4 + i * paso + 1} y={30 - h / 2} width={paso - 2} height={h} rx="3" style={{ fill: color }} />
      })}
    </svg>
  )
}

const DE = { melodia: 'melodia', acordes: 'acordes', bajo: '808' }
/** Para la respuesta: lo que queda de cada sonido en una bocina (a color) y lo que se fue (en oro). */
export function QuedaChico({ valores: { falla, dif } }) {
  return (
    <svg viewBox="0 0 90 96" className="block w-full" data-queda-chico={falla} aria-hidden>
      {queQueda(falla, dif).map(({ que, pierde }, i) => {
        const { nombre, color } = EN_ESCENA[DE[que]]
        return (
          <g key={que}>
            <text x="4" y={13 + i * 32} fontSize="12" fontWeight="600" style={{ fill: 'var(--color-zinc-700)' }}>
              {nombre}
            </text>
            <rect x="3" y={18 + i * 32} width="84" height="10" rx="5" style={{ fill: 'var(--color-fijate)' }} opacity="0.55" />
            <rect x="3" y={18 + i * 32} width={Math.max(6, 84 * entre(1 - pierde / 20, 0, 1))} height="10" rx="5" style={{ fill: color }} />
          </g>
        )
      })}
    </svg>
  )
}
