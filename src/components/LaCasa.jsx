import { useRef } from 'react'
import { DO4, MODOS, nomBlanca, pasosDe } from '../theory/modos.js'
import { Atras } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'

const KW = 24.5
const KY = 28
const KH = 92
const x = (i) => i * KW
const TECLAS = Array.from({ length: 14 }, (_, i) => i)
const COLOR = { suena: ['var(--color-sky-200)', 'var(--color-sky-900)'], va: ['var(--color-armonia-suave)', 'var(--color-zinc-800)'], nada: ['var(--color-white)', 'var(--color-zinc-600)'] }
const CASA = { bien: 'var(--color-bien-relleno)', rojo: 'var(--color-mal-relleno)', oro: 'var(--color-fijate)', normal: 'var(--color-armonia-relleno)' }

/**
 * LA CASA (R19, A4.1; theory/modos.js): dos octavas de teclas blancas y una casa que se arrastra, se toca o se mueve con ◀ ▶. La melodía no cambia: cambia la nota del bajo.
 *  - casa: 0 (Do) … 6 (Si) · onPoner(n) → true si cambió · onSoltar()
 *  - tapada: suena el original (sería la respuesta) · sabe: dice el nombre del modo · suena: la tecla de la melodía que suena
 *  - oro · estado: 'bien' | 'rojo', con `fue` = la que elegiste · oidas: Set (los siete puntitos de explorar)
 */
export default function LaCasa({ casa, onPoner, onSoltar, tapada = false, sabe = false, suena = null, oro = false, estado = null, fue = null, oidas = null }) {
  const jala = useRef(null)
  const quieta = Boolean(estado)
  const pon = (n) => onPoner(Math.max(0, Math.min(6, n)))
  const mueve = (d) => pon(casa + d) && onSoltar()
  const esCasa = (i) => !tapada && (i === casa || i === casa + 7)
  const pinta = CASA[estado ?? (oro ? 'oro' : 'normal')]
  const nombre = tapada ? '¿?' : sabe ? `${nomBlanca(casa)} ${MODOS[casa].nombre}` : nomBlanca(casa)
  return (
    <div className="flex flex-col gap-2" data-la-casa={tapada ? '?' : casa}>
      <div className="rounded-3xl border border-zinc-200 bg-white p-2" data-aire>
        <svg
          viewBox="0 0 343 150"
          className="block w-full select-none"
          style={{ touchAction: quieta ? undefined : 'pan-y', cursor: quieta ? undefined : 'grab', outlineOffset: 4 }}
          role="slider"
          tabIndex={quieta ? -1 : 0}
          aria-label="La casa"
          aria-valuemin={1}
          aria-valuemax={7}
          aria-valuenow={casa + 1}
          aria-valuetext={tapada ? 'Suena el original' : nombre}
          onKeyDown={(e) => {
            const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
            if (!d || quieta) return
            e.preventDefault()
            mueve(d)
          }}
          onPointerDown={(e) => {
            if (quieta) return
            const b = e.currentTarget.getBoundingClientRect()
            e.currentTarget.setPointerCapture(e.pointerId)
            jala.current = { x: e.clientX, casa, tecla: Math.max(0, Math.min(13, Math.floor((((e.clientX - b.left) / b.width) * 343) / KW))), px: (KW * b.width) / 343, arrastra: false, movio: false }
          }}
          onPointerMove={(e) => {
            const j = jala.current
            if (!j || (!j.arrastra && Math.abs(e.clientX - j.x) < 6)) return
            j.arrastra = true
            if (pon(j.casa + Math.round((e.clientX - j.x) / j.px))) j.movio = true
          }}
          onPointerUp={() => {
            const j = jala.current
            jala.current = null
            if (j && ((!j.arrastra && pon(j.tecla % 7)) || j.movio)) onSoltar()
          }}
          onPointerCancel={() => (jala.current = null)}
        >
          <g className="tema-claro">
            <rect x={0} y={KY - 1} width={343} height={KH + 2} rx={6} style={{ fill: 'var(--color-zinc-300)' }} />
            {TECLAS.map((i) => {
              const dentro = !tapada && i >= casa && i <= casa + 7
              const [fondo, letra] = suena === DO4 + i ? COLOR.suena : esCasa(i) ? [pinta, oro && !estado ? 'var(--color-zinc-900)' : 'var(--color-blanco)'] : COLOR[dentro ? 'va' : 'nada']
              return (
                <g key={i} data-tecla-casa={i} data-suena={suena === DO4 + i || undefined}>
                  <rect x={x(i) + 0.75} y={KY} width={KW - 1.5} height={KH} rx={4} style={{ fill: fondo, transition: 'fill .15s' }} />
                  <text x={x(i) + KW / 2} y={KY + KH - 10} textAnchor="middle" style={{ fill: letra, fontSize: 13, fontWeight: 700 }}>
                    {nomBlanca(i)}
                  </text>
                </g>
              )
            })}
            {TECLAS.filter((i) => i < 13 && ![2, 6].includes(i % 7)).map((i) => (
              <rect key={i} x={x(i + 1) - 7} y={KY} width={14} height={52} rx={3} style={{ fill: 'var(--color-zinc-800)' }} />
            ))}
            {fue !== null && <rect x={x(fue) + 2} y={KY + 2} width={KW - 4} height={KH - 4} rx={4} fill="none" strokeWidth={2.5} strokeDasharray="5 4" style={{ stroke: 'var(--color-zinc-600)' }} data-fue={fue} />}
          </g>
          {!tapada && (
            <g>
              <path d={`M${x(casa) + KW / 2 - 14} 15 L${x(casa) + KW / 2} 2 L${x(casa) + KW / 2 + 14} 15 H${x(casa) + KW / 2 + 9} V25 H${x(casa) + KW / 2 - 9} V15Z`} strokeLinejoin="round" strokeWidth={2} style={{ fill: pinta, stroke: pinta }} />
              {pasosDe(casa).map((p, i) => (
                <g key={i}>
                  <circle cx={x(casa + i + 1)} cy={136} r={11} style={{ fill: p === 'S' ? 'var(--color-zinc-900)' : 'var(--color-zinc-100)' }} />
                  <text x={x(casa + i + 1)} y={140.5} textAnchor="middle" className="font-dato" style={{ fill: p === 'S' ? 'var(--color-white)' : 'var(--color-zinc-700)', fontSize: 13, fontWeight: 600 }}>
                    {p}
                  </text>
                </g>
              ))}
            </g>
          )}
        </svg>
      </div>
      <div className="flex items-center gap-2">
        {[-1, 1].map((d) => (
          <Pulsable
            key={d}
            disabled={quieta || casa + d < 0 || casa + d > 6}
            onClick={() => mueve(d)}
            aria-label={d < 0 ? 'Casa a la izquierda' : 'Casa a la derecha'}
            data-casa-mueve={d}
            className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-zinc-100 text-zinc-900 disabled:opacity-30 ${d > 0 ? 'order-3' : ''}`}
          >
            <Atras className={`size-6 ${d > 0 ? 'rotate-180' : ''}`} />
          </Pulsable>
        ))}
        <div className="order-2 min-w-0 flex-1 text-center" data-nombre-casa>
          <p className="font-titulo text-2xl font-bold leading-7 text-armonia-tinta">{nombre}</p>
          <p className="text-base leading-5 text-zinc-600">{tapada ? 'Suena el original' : sabe ? MODOS[casa].apodo : pasosDe(casa).join(' ')}</p>
        </div>
      </div>
      {oidas && (
        <div className="flex justify-center gap-2" role="img" aria-label={`${oidas.size} de 7`} data-oidas={oidas.size}>
          {TECLAS.slice(0, 7).map((i) => (
            <span key={i} className={`size-3 rounded-full transition-colors ${oidas.has(i) ? 'bg-armonia-relleno' : 'bg-zinc-200'}`} />
          ))}
        </div>
      )}
    </div>
  )
}
