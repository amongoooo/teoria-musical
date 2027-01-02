import { chocanArriba, notaNueva, subir } from '../theory/dominantes.js'
import { bajar, chocan, letras } from '../theory/prestamo.js'
import { midi, nombre } from '../theory/notas.js'

const COL = 43
const ALTO = 232
const y = (nota) => 218 - (midi(nota) - 60) * 11.6
const PINTA = {
  nada: ['var(--color-melodia-relleno)', 'var(--color-blanco)'],
  mia: ['var(--color-fijate)', 'var(--color-negro)'],
  suena: ['var(--color-sky-200)', 'var(--color-sky-900)'],
  bien: ['var(--color-bien-relleno)', 'var(--color-blanco)'],
  rojo: ['var(--color-mal-relleno)', 'var(--color-blanco)'],
}

/**
 * TAMBIÉN BAJA (R23, A4.3; theory/prestamo.js): cuatro compases con dos notas cada uno y, encima, sus acordes; el prestado, con las notas que trae bajadas.
 * Tocar una nota la baja medio tono (punteado, de dónde salió) o la regresa. Toda la columna se puede tocar.
 * Con `sube` (A5.1) es al revés: un compás partido, ['Am', 'A7'], trae en su segunda mitad una nota medio tono más arriba.
 *  - acordes, prestado: compás · mel: [nota] × 8 · abajo: [bool] × 8 · onTocar(i) · va: la nota que suena · oro: [i] · estado: 'bien' | 'rojo'
 */
export default function TambienBaja({ acordes, prestado, mel, abajo, onTocar, va = null, oro = [], estado = null, sube = false }) {
  const si = (sube ? chocanArriba : chocan)({ acordes, mel })
  const mueve = sube ? subir : bajar
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-2" data-aire data-tambien-baja={abajo.map(Number).join('')} data-sube={sube || undefined}>
      <svg
        viewBox={`0 0 344 ${ALTO}`}
        className="block w-full select-none"
        style={{ touchAction: 'manipulation' }}
        role="group"
        aria-label="La melodía"
        onClick={(e) => {
          if (estado) return
          const b = e.currentTarget.getBoundingClientRect()
          onTocar(Math.max(0, Math.min(7, Math.floor(((e.clientX - b.left) / b.width) * 8))))
        }}
      >
        {acordes.map((a, c) => Array.isArray(a) ? (
          <Partido key={c} acordes={a} x={c * 86} />
        ) : (
          <g key={c}>
            <rect x={c * 86 + 2} y={1} width={82} height={ALTO - 2} rx={14} strokeWidth={c === prestado ? 2 : 0} style={{ fill: c === prestado ? 'var(--color-fijate-suave)' : 'var(--color-zinc-100)', stroke: 'var(--color-fijate)' }} />
            <text x={c * 86 + 43} y={24} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-900)', fontSize: 19, fontWeight: 500 }}>
              {a}
            </text>
            {c === prestado && (
              <text x={c * 86 + 43} y={41} textAnchor="middle" style={{ fill: 'var(--color-fijate-tinta)', fontSize: 13, fontWeight: 700 }} data-trae>
                {letras(a).flatMap((z) => (z.baja ? [z.n] : [])).join(' · ')}
              </text>
            )}
          </g>
        ))}
        {mel.map((n, i) => {
          const es = abajo[i] ? mueve(n) : n
          const x = i * COL + 2.5
          const clase = estado === 'rojo' && si[i] ? 'rojo' : estado && abajo[i] ? 'bien' : va === i ? 'suena' : abajo[i] ? 'mia' : 'nada'
          const [fondo, letra] = PINTA[clase]
          const nom = nombre(es, { octava: false })
          return (
            <g
              key={i}
              role="button"
              tabIndex={estado ? -1 : 0}
              aria-pressed={abajo[i]}
              aria-label={`${nom}, compás ${Math.floor(i / 2) + 1}`}
              data-nota={i}
              data-clase={clase}
              style={{ cursor: estado ? undefined : 'pointer' }}
              onKeyDown={(e) => {
                if (estado || (e.key !== 'Enter' && e.key !== ' ')) return
                e.preventDefault()
                e.stopPropagation()
                onTocar(i)
              }}
            >
              {abajo[i] && <rect x={x} y={y(n) - 11} width={38} height={22} rx={11} fill="none" strokeWidth={1.8} strokeDasharray="4 3" style={{ stroke: 'var(--color-zinc-500)' }} data-antes />}
              {oro.includes(i) && <rect x={x - 3} y={y(es) - 14} width={44} height={28} rx={14} fill="none" strokeWidth={3} style={{ stroke: 'var(--color-fijate)' }} data-oro={i} />}
              <rect x={x} width={38} height={22} rx={11} style={{ y: y(es) - 11, fill: fondo, transition: 'y .14s, fill .12s' }} />
              <text x={x + 19} y={y(es) + 5} textAnchor="middle" style={{ fill: letra, fontSize: 14, fontWeight: 700 }}>
                {nom}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/** Un compás en dos mitades: el acorde y su empujón, en oro, con la nota nueva que trae. */
const Partido = ({ acordes: [a, b], x }) => (
  <g data-partido={b}>
    <rect x={x + 2} y={1} width={82} height={ALTO - 2} rx={14} style={{ fill: 'var(--color-zinc-100)' }} />
    <rect x={x + 44} y={2} width={39} height={ALTO - 4} rx={12} strokeWidth={2} style={{ fill: 'var(--color-fijate-suave)', stroke: 'var(--color-fijate)' }} />
    {[a, b].map((n, i) => (
      <text key={n} x={x + 23 + i * 40.5} y={24} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-900)', fontSize: 17, fontWeight: 500 }}>
        {n}
      </text>
    ))}
    <text x={x + 63.5} y={41} textAnchor="middle" style={{ fill: 'var(--color-fijate-tinta)', fontSize: 13, fontWeight: 700 }} data-trae>
      {notaNueva(b)}
    </text>
  </g>
)
