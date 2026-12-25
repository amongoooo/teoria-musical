import { useRef } from 'react'
import { DESTINOS, enRiel } from '../theory/macro.js'
import { oscuro, tinta } from '../ui/color.js'
import { Bombilla, Check, Repaso } from '../ui/Iconos.jsx'

const entre = (x) => Math.max(0, Math.min(1, x))
const FLECHA = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }
const polar = (v, r) => {
  const a = ((-225 + 270 * v) * Math.PI) / 180
  return `${(66 + r * Math.cos(a)).toFixed(1)} ${(66 + r * Math.sin(a)).toFixed(1)}`
}
const arco = (v, r) => `M${polar(0, r)}A${r} ${r} 0 ${v * 270 > 180 ? 1 : 0} 1 ${polar(v, r)}`

/** La perilla grande de una macro (S44, P3.13): se arrastra hacia arriba o a la derecha; ← → la mueven de 5 en 5. */
export function PerillaGrande({ valor, onValor, color, className = 'w-36' }) {
  const jala = useRef(null)
  const num = Math.round(valor * 100)
  return (
    <svg
      viewBox="0 0 132 118"
      className={`${className} cursor-pointer touch-none select-none self-center rounded-full`}
      role="slider"
      tabIndex={0}
      aria-label="Tu perilla"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={num}
      data-macro={num}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId)
        jala.current = { x: e.clientX, y: e.clientY, v: valor }
      }}
      onPointerMove={(e) => {
        const j = jala.current
        if (j) onValor(entre(j.v + (e.clientX - j.x + j.y - e.clientY) / 180))
      }}
      onPointerUp={() => (jala.current = null)}
      onPointerCancel={() => (jala.current = null)}
      onKeyDown={(e) => {
        const d = { Home: -1, End: 1 }[e.key] ?? FLECHA[e.key]
        if (!d) return
        e.preventDefault()
        onValor(entre(valor + d))
      }}
    >
      <path d={arco(1, 58)} fill="none" strokeWidth="10" strokeLinecap="round" style={{ stroke: 'var(--color-zinc-200)' }} />
      {valor > 0.004 && <path d={arco(valor, 58)} fill="none" strokeWidth="10" strokeLinecap="round" style={{ stroke: oscuro(color) }} />}
      <circle cx="66" cy="66" r="44" strokeWidth="2" style={{ fill: 'var(--color-white)', stroke: 'var(--color-zinc-200)' }} />
      <path d={`M${polar(valor, 28)}L${polar(valor, 40)}`} strokeWidth="5" strokeLinecap="round" style={{ stroke: 'var(--color-zinc-900)' }} />
      <text x="66" y="73" textAnchor="middle" className="font-dato text-xl font-medium" style={{ fill: 'var(--color-zinc-900)' }}>
        {num}
      </text>
    </svg>
  )
}

const MARCAS = { bien: [Check, 'text-bien-tinta', 'var(--color-bien-relleno)'], oro: [Bombilla, 'text-fijate-tinta', 'var(--color-fijate)'], mal: [Repaso, 'text-mal-tinta', 'var(--color-mal-relleno)'] }

/**
 * Los rieles de una macro: de dónde sale cada cosa (0, en contorno) y a dónde llega (100, llena); la rayita es donde va ahora.
 *  - juntos: en un renglón cada uno, sin sus orillas (Sintetizador)
 *  - rieles: [{ que, de, a }] · valor: la perilla · onRiel(que, { de } | { a }) (sin ella, quietos) · marcas: { brillo: 'bien' | 'oro' | 'mal' }
 */
export function Rieles({ rieles, valor, onRiel, marcas = {}, color, juntos }) {
  return rieles.map((r) => <Riel key={r.que} junto={juntos} riel={r} valor={valor} onMover={onRiel && ((n) => onRiel(r.que, n))} marca={marcas[r.que]} color={color} />)
}

function Riel({ riel, valor, onMover, marca, color, junto = false }) {
  const { nombre, corto, lados } = DESTINOS[riel.que]
  const via = useRef(null)
  const cual = useRef(null)
  const [Icono, letra, suyo] = MARCAS[marca] ?? [null, '', null]
  const tono = suyo ?? oscuro(color)
  const en = (e) => {
    const c = via.current.getBoundingClientRect()
    return entre((e.clientX - c.left) / c.width)
  }
  const pc = (x) => `${x * 100}%`
  return (
    <div className={junto ? 'grid select-none grid-cols-[5rem_1fr] items-center' : 'flex select-none flex-col'} data-riel={riel.que} data-marca={marca} data-de={Math.round(riel.de * 100)} data-a={Math.round(riel.a * 100)}>
      <p className={junto ? '' : 'grid grid-cols-[1fr_auto_1fr] items-center text-sm text-zinc-600'}>
        {!junto && <span>{lados[0]}</span>}
        <span className="flex items-center gap-1 text-base font-semibold text-zinc-900">
          {Icono && <Icono className={`size-4 ${letra}`} />}
          {junto ? (corto ?? nombre) : nombre}
        </span>
        {!junto && <span className="text-right">{lados[1]}</span>}
      </p>
      <div
        className={`relative mx-4 h-11 ${onMover ? 'cursor-pointer touch-none' : ''}`}
        onPointerDown={
          onMover &&
          ((e) => {
            const x = en(e)
            // La manija más cercana; si están encimadas, la del lado al que vas.
            const [d, a] = [Math.abs(x - riel.de), Math.abs(x - riel.a)]
            cual.current = Math.abs(d - a) < 0.001 ? (x > riel.a ? 'a' : 'de') : d < a ? 'de' : 'a'
            e.currentTarget.setPointerCapture?.(e.pointerId)
            onMover({ [cual.current]: x })
          })
        }
        onPointerMove={onMover && ((e) => cual.current && onMover({ [cual.current]: en(e) }))}
        onPointerUp={() => (cual.current = null)}
        onPointerCancel={() => (cual.current = null)}
      >
        <div ref={via} className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-zinc-200" />
        <div className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full" style={{ left: pc(Math.min(riel.de, riel.a)), width: pc(Math.abs(riel.a - riel.de)), background: tono }} />
        <span className="absolute top-1/2 h-9 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-900" style={{ left: pc(enRiel(riel, valor)) }} aria-hidden data-va={Math.round(enRiel(riel, valor) * 100)} />
        {['de', 'a'].map((k) => (
          <span
            key={k}
            role="slider"
            tabIndex={onMover ? 0 : -1}
            aria-disabled={!onMover || undefined}
            data-manija={k}
            aria-label={`${nombre} con la perilla en ${k === 'a' ? 100 : 0}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(riel[k] * 100)}
            onKeyDown={(e) => {
              if (!onMover || !FLECHA[e.key]) return
              e.preventDefault()
              onMover({ [k]: entre(riel[k] + FLECHA[e.key]) })
            }}
            className="absolute top-1/2 z-1 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-dato text-xs font-medium"
            style={{ left: pc(riel[k]), borderColor: suyo ?? tinta(color), background: k === 'de' ? 'var(--color-white)' : marca === 'oro' ? 'var(--color-fijate-suave)' : tono, color: k === 'a' && marca !== 'oro' ? 'var(--color-blanco)' : 'var(--color-zinc-900)' }}
          >
            {k === 'a' ? 100 : 0}
          </span>
        ))}
      </div>
    </div>
  )
}
