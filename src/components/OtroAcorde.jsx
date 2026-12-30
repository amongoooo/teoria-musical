import { useRef } from 'react'
import { cifra, funcion, nombreMel, papel, romano, roza } from '../theory/rearmoniza.js'
import Pulsable from '../ui/Pulsable.jsx'
import { Pieza } from './Hilos.jsx'

const FILA = 20
const COL = 84
const PILA = 74
const TOPE = 54
const [W, H] = [COL * 4, TOPE + 7 * FILA + 6]
const x = (c) => (c + 0.5) * COL
const y = (g) => TOPE + (6 - g + 0.5) * FILA
/** La melodía, arriba: de la nota más aguda (39) a la más grave (32) que usan las rondas. */
const yMel = (d) => 13 + (39 - d) * 4

/**
 * OTRO ACORDE ABAJO (R17, A3.5; theory/rearmoniza.js): cuatro compases con una melodía quieta; el acorde de cada uno sube y baja por los siete de la escala.
 * Lo que la nota de arriba es para su acorde va escrito en ella (3.ª, 7.ª, 9.ª).
 *  - t: tónica · mel: [renglón] × 4 · ac: [grado] × 4 · onPoner(c, g) · onSoltar(c) · onFijo(): tocó uno que no se mueve
 *  - va: el que suena · fijos: [c] · quieto: no se mueve (se ve «Antes») · tapado: suena el original (sería la respuesta)
 *  - oro: [c] · estado: 'bien' | 'rojo', con `corregidos: [c]` · nueves: se escriben con novena
 */
export default function OtroAcorde({ t, mel, ac, onPoner, onSoltar, onFijo, va = null, fijos = [], quieto = false, tapado = false, oro = [], estado = null, corregidos = [], nueves = false }) {
  const jala = useRef(null)
  const activo = !estado && !quieto && !tapado
  const pinta = (c) => {
    if (quieto) return 'normal'
    if (estado) return corregidos.includes(c) ? 'mal' : 'bien'
    return oro.includes(c) ? 'oro' : fijos.includes(c) ? 'normal' : 'alta'
  }
  const pon = (c, g) => {
    const n = Math.max(0, Math.min(6, g))
    return n !== ac[c] && !fijos.includes(c) && (onPoner(c, n), true)
  }
  const dice = (g, c) => `${cifra(t, g, nueves)} con ${nombreMel(t, mel[c])}, su ${papel(g, mel[c])}.ª${roza(g, mel[c]) ? ' (roza)' : ''}`
  return (
    <div className="flex flex-col" data-otro-acorde={tapado ? '?' : ac.join()} data-aire>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full select-none rounded-2xl"
        style={{ touchAction: activo ? 'none' : undefined, cursor: activo ? 'grab' : undefined }}
        role="img"
        aria-label={tapado ? 'Suena el original' : ac.map(dice).join('. ')}
        onPointerDown={(e) => {
          if (!activo) return
          const b = e.currentTarget.getBoundingClientRect()
          const c = Math.max(0, Math.min(3, Math.floor(((e.clientX - b.left) / b.width) * 4)))
          if (fijos.includes(c)) return onFijo?.()
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = { c, y: e.clientY, g: ac[c], px: (FILA * b.width) / W, movio: false }
        }}
        onPointerMove={(e) => {
          const j = jala.current
          if (j && pon(j.c, Math.round(j.g - (e.clientY - j.y) / j.px))) j.movio = true
        }}
        onPointerUp={() => {
          if (jala.current?.movio) onSoltar(jala.current.c)
          jala.current = null
        }}
        onPointerCancel={() => (jala.current = null)}
      >
        {ac.map((g, c) => (
          <g key={c}>
            <rect x={x(c) - COL / 2 + 3} y={TOPE} width={COL - 6} height={7 * FILA + 6} rx={14} data-carril={c} data-va={va === c || undefined} style={{ fill: va === c ? 'var(--color-sky-100)' : 'var(--color-zinc-100)', transition: 'fill .15s' }} />
            {!tapado && <line x1={x(c)} x2={x(c)} y1={yMel(mel[c]) + 12} y2={y(g) - 8} strokeLinecap="round" strokeWidth={oro.includes(c) && !quieto ? 5 : 2.5} style={{ stroke: oro.includes(c) && !quieto ? 'var(--color-fijate)' : 'var(--color-zinc-400)' }} />}
            <rect x={x(c) - PILA / 2} y={yMel(mel[c]) - 12} width={PILA} height={24} rx={12} style={{ fill: 'var(--color-melodia-relleno)' }} />
            <text x={x(c)} y={yMel(mel[c]) + 5} textAnchor="middle" data-papel={tapado ? undefined : papel(g, mel[c])} style={{ fill: 'var(--color-blanco)', fontSize: 14, fontWeight: 700 }}>
              {nombreMel(t, mel[c])}
              {!tapado && ` · ${papel(g, mel[c])}.ª`}
            </text>
            {tapado ? (
              <text x={x(c)} y={y(3) + 10} textAnchor="middle" style={{ fill: 'var(--color-zinc-500)', fontSize: 28, fontWeight: 700 }}>
                ?
              </text>
            ) : (
              <g data-acorde={c} data-pinta={pinta(c)}>
                <Pieza x={x(c)} y={y(g) + 3} ancho={PILA} alto={24} letra={cifra(t, g, nueves).length > 6 ? 12 : 15} texto={cifra(t, g, nueves)} pinta={pinta(c)} />
              </g>
            )}
          </g>
        ))}
      </svg>
      <div className="grid grid-cols-4 pt-1">
        {ac.map((g, c) => (
          <div key={c} className="flex min-w-0 flex-col items-center">
            <span className="font-dato text-base font-medium leading-6 text-zinc-900">
              {tapado ? '·' : romano(g)} {!tapado && <b className="font-sans text-armonia-tinta">{funcion(g)}</b>}
            </span>
            <div className="flex">
              {[
                [-1, '▼', 'Bajar'],
                [1, '▲', 'Subir'],
              ].map(([d, signo, que]) => (
                <Pulsable
                  key={d}
                  disabled={!activo || fijos.includes(c) || g + d < 0 || g + d > 6}
                  onClick={() => pon(c, g + d) && onSoltar(c)}
                  aria-label={`${que} el acorde ${c + 1}`}
                  data-mueve={`${c},${d}`}
                  className="grid h-11 w-10 place-items-center rounded-xl text-lg text-armonia-tinta disabled:opacity-25"
                >
                  {signo}
                </Pulsable>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
