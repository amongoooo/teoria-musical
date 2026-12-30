import { useRef } from 'react'
import { nom } from '../theory/septimas.js'
import { MANO_MAX, MANO_PASO, SIGUIENTE, VUELTA, caeEn } from '../theory/toques.js'

const [W, X0, MS, FILA, Y0] = [343, 62, 0.98, 36, 26]
const H = Y0 + 4 * FILA + 6
const x = (ms) => X0 + ms * MS
const COLOR = {
  normal: ['var(--color-white)', 'var(--color-zinc-400)', 'var(--color-zinc-900)'],
  alta: ['var(--color-armonia-relleno)', 'transparent', 'var(--color-blanco)'],
  oro: ['var(--color-fijate)', 'var(--color-negro)', 'var(--color-negro)'],
  bien: ['var(--color-bien-relleno)', 'transparent', 'var(--color-blanco)'],
  mal: ['var(--color-mal-relleno)', 'transparent', 'var(--color-blanco)'],
}

/**
 * LA MANO (R18, A3.5; theory/toques.js): las cuatro notas de un acorde en una línea de tiempo muy ampliada, del bombo al siguiente hi-hat.
 * Arrastrar abajo = cuánto tarda la primera nota; arrastrar arriba = qué tan separadas caen.
 *  - v: { tarde, abre } (ms) · onPoner(v) · onSoltar() · acorde: { cifrado, notas: [4] }, el que suena · sigue: cuándo cae el siguiente hi-hat (ms), o null si está lejos
 *  - quieto: no se mueve (se ve «Antes») · tapado: suena el original · oro: ['tarde' | 'abre'] · estado: 'bien' | 'rojo', con `corregidas`
 */
export default function LaMano({ v, onPoner, onSoltar, acorde = VUELTA[0], sigue = SIGUIENTE, quieto = false, tapado = false, oro = [], estado = null, corregidas = [] }) {
  const jala = useRef(null)
  const activo = !estado && !quieto && !tapado
  const { cifrado, notas } = acorde
  const pon = (que, ms) => {
    const n = Math.max(0, Math.min(MANO_MAX, Math.round(ms / MANO_PASO) * MANO_PASO))
    return n !== v[que] && (onPoner({ ...v, [que]: n }), true)
  }
  /** La nota de abajo dice cuánto tarda; la de arriba, qué tan separadas caen. */
  const asa = (i) => (i === 0 ? 'tarde' : i === 3 ? 'abre' : null)
  const pinta = (i) => {
    const a = asa(i)
    if (quieto) return 'normal'
    if (estado) return a && corregidas.includes(a) ? 'mal' : 'bien'
    return a ? (oro.includes(a) ? 'oro' : 'alta') : 'normal'
  }
  const y = (i) => Y0 + (3 - i) * FILA + FILA / 2
  return (
    <div className="flex flex-col gap-2" data-la-mano={tapado ? '?' : `${v.tarde},${v.abre}`} data-aire>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full select-none overflow-hidden rounded-2xl bg-zinc-100"
        style={{ touchAction: activo ? 'none' : undefined, cursor: activo ? 'grab' : undefined }}
        role="group"
        aria-label="Cuándo cae cada nota del acorde"
        onPointerDown={(e) => {
          if (!activo) return
          const b = e.currentTarget.getBoundingClientRect()
          const que = ((e.clientY - b.top) * W) / b.width < Y0 + 2 * FILA ? 'abre' : 'tarde'
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = { que, x: e.clientX, v: v[que], ms: W / b.width / MS, movio: false }
        }}
        onPointerMove={(e) => {
          const j = jala.current
          if (j && pon(j.que, j.v + (e.clientX - j.x) * j.ms)) j.movio = true
        }}
        onPointerUp={() => {
          if (jala.current?.movio) onSoltar()
          jala.current = null
        }}
        onPointerCancel={() => (jala.current = null)}
      >
        <line x1={x(0)} x2={x(0)} y1={Y0} y2={H} strokeWidth="4" style={{ stroke: 'var(--color-zinc-900)' }} />
        {sigue && <line x1={x(sigue)} x2={x(sigue)} y1={Y0} y2={H} strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 8" style={{ stroke: 'var(--color-zinc-500)' }} />}
        {[
          [0, 'bombo'],
          ...(sigue ? [[sigue, 'hi-hat']] : []),
        ].map(([ms, texto]) => (
          <text key={texto} x={x(ms)} y={18} textAnchor="middle" style={{ fill: 'var(--color-zinc-600)', fontSize: 13, fontWeight: 600 }}>
            {texto}
          </text>
        ))}
        {tapado ? (
          <text x={W / 2 + 10} y={Y0 + 2 * FILA + 14} textAnchor="middle" style={{ fill: 'var(--color-zinc-500)', fontSize: 40, fontWeight: 700 }}>
            ?
          </text>
        ) : (
          notas.map((n, i) => {
            const a = asa(i)
            const [fondo, borde, tinta] = COLOR[pinta(i)]
            const desliza = a
              ? {
                  role: 'slider',
                  tabIndex: activo ? 0 : -1,
                  'aria-label': a === 'tarde' ? 'Cuánto tarda' : 'Qué tan separadas',
                  'aria-valuemin': 0,
                  'aria-valuemax': MANO_MAX,
                  'aria-valuenow': v[a],
                  'aria-valuetext': `${v[a]} milésimas${oro.includes(a) ? ', por revisar' : ''}`,
                  'aria-disabled': !activo,
                  'data-asa': a,
                  onKeyDown: (e) => {
                    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
                    if (!d || !activo) return
                    e.preventDefault()
                    if (pon(a, v[a] + d * MANO_PASO)) onSoltar()
                  },
                }
              : {}
            return (
              <g key={i} {...desliza} data-pinta={pinta(i)} style={{ transform: `translate(${x(caeEn(v, i))}px, ${y(i)}px)`, transition: 'transform .1s' }}>
                <rect x={0} y={-14} width={W} height={28} rx={9} strokeWidth="1.5" style={{ fill: fondo, stroke: borde }} />
                <text x={12} y={5} style={{ fill: tinta, fontSize: 15, fontWeight: 700 }}>
                  {nom(n)}
                </text>
              </g>
            )
          })
        )}
      </svg>
      <div className="grid grid-cols-3 text-center">
        {[
          ['tarde', 'tarda'],
          [null, cifrado],
          ['abre', 'separadas'],
        ].map(([que, texto]) =>
          que ? (
            <p key={texto} className="flex flex-col">
              <span className="font-dato text-xl font-medium tabular-nums leading-6 text-zinc-900" data-lee={que}>
                {tapado ? '?' : `${v[que]} ms`}
              </span>
              <span className="text-sm text-zinc-600">{texto}</span>
            </p>
          ) : (
            <p key="acorde" className="self-center font-dato text-base font-medium text-zinc-600">
              {texto}
            </p>
          ),
        )}
      </div>
    </div>
  )
}
