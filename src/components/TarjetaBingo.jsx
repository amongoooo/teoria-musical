import { motion, useReducedMotion } from 'motion/react'
import { LINEAS } from '../theory/bingo.js'
import { Check } from '../ui/Iconos.jsx'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'

const centro = (c) => [(c % 5) + 0.5, Math.floor(c / 5) + 0.5]

/**
 * La tarjeta de 5 × 5 (#/bingo). Lo cumplido se llena del color de su área con ✓ y lo que está en una línea completa
 * lleva aro de oro.
 *  - vistas: las 25 casillas (`ver` de theory/bingo.js) · lineas: las completas (`lineasDe`)
 *  - elegida, onElegir(i) · suena: la casilla cuya nota suena
 *  - cae: { i, lineas } = la que se acaba de cumplir y las líneas que hizo (se trazan y se borran)
 */
export default function TarjetaBingo({ vistas, lineas, elegida, onElegir, suena, cae }) {
  const quieto = useReducedMotion()
  const enLinea = new Set(lineas.flatMap((l) => LINEAS[l]))
  return (
    <div className="relative" data-bingo={lineas.length}>
      <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Tu tarjeta">
        {vistas.map((x, i) => (
          <Pulsable
            key={i}
            onClick={() => onElegir(i)}
            aria-pressed={i === elegida}
            aria-label={`${x.c}${x.f ? ', cumplido' : x.n > 1 ? `, ${x.v} de ${x.n}` : ''}`}
            data-casilla={i}
            data-hecha={x.f ? '' : undefined}
            className={`relative rounded-xl ${i === elegida ? `z-10 outline-3 outline-zinc-900 ${enLinea.has(i) ? 'outline-offset-3' : ''}` : ''}`}
            style={{ aspectRatio: '1 / 1.1' }}
          >
            <motion.span
              key={x.f ? 'hecha' : 'falta'}
              initial={cae?.i === i && !quieto ? { scale: 1.5, rotate: -7, opacity: 0.2 } : false}
              animate={{ scale: suena === i && !quieto ? 1.08 : 1, rotate: 0, opacity: 1, y: suena === i && !quieto ? -4 : 0 }}
              transition={RESORTE.pulsar}
              className={`absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-center text-xs leading-[1.15] font-semibold [overflow-wrap:anywhere] ${x.f ? 'text-blanco' : 'bg-white text-zinc-900'}`}
              style={{ ...(x.f && { backgroundColor: `var(--color-${x.a}-relleno)` }), ...(enLinea.has(i) && { boxShadow: '0 0 0 3px var(--color-fijate)' }) }}
            >
              {x.f ? (
                <Check className="size-4 shrink-0" grosor={3} />
              ) : x.n > 1 ? (
                <span className="font-dato font-medium" style={{ color: `var(--color-${x.a}-tinta)` }}>
                  {x.v}/{x.n}
                </span>
              ) : (
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: `var(--color-${x.a}-tinta)` }} />
              )}
              <span>{x.c}</span>
            </motion.span>
          </Pulsable>
        ))}
      </div>
      {cae?.lineas.length > 0 && !quieto && (
        <svg key={cae.i} viewBox="0 0 5 5" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-20 size-full" aria-hidden data-raya>
          {cae.lineas.map((l) => {
            const [[x1, y1], [x2, y2]] = [centro(LINEAS[l][0]), centro(LINEAS[l][4])]
            return (
              <motion.path
                key={l}
                d={`M${x1} ${y1}L${x2} ${y2}`}
                strokeWidth={0.1}
                strokeLinecap="round"
                fill="none"
                style={{ stroke: 'var(--color-fijate)' }}
                initial={{ pathLength: 0, opacity: 0.8 }}
                animate={{ pathLength: 1, opacity: 0 }}
                transition={{ pathLength: { duration: 0.55, ease: 'easeOut' }, opacity: { delay: 1, duration: 0.4 } }}
              />
            )
          })}
        </svg>
      )}
    </div>
  )
}

/** La tarjeta en chiquito (Inicio). */
export function MiniBingo({ vistas }) {
  return (
    <span className="grid w-14 shrink-0 grid-cols-5 gap-0.5" aria-hidden>
      {vistas.map((x, i) => (
        <span key={i} className="aspect-square rounded-[3px] bg-zinc-200" style={x.f ? { backgroundColor: `var(--color-${x.a})` } : undefined} />
      ))}
    </span>
  )
}
