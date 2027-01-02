import { MENOR, NUMERO, letras } from '../theory/prestamo.js'
import Pulsable from '../ui/Pulsable.jsx'

/**
 * LAS DOS CASAS (R22, A4.3; theory/prestamo.js): un loop de Do mayor arriba y, en cada compás, el acorde que está en su lugar en Do menor.
 * Tocar un compás lo baja o lo devuelve; solo uno a la vez. Las notas que bajan, en oro.
 *  - loop: ['C', 'Am', 'F', 'G'] · baja: el compás prestado, o null · onBajar(c)
 *  - va: el compás que suena · tapada: suena el original (sería la respuesta) · oro: el compás de la pista · estado: 'bien' | 'rojo'
 */
export default function LasDosCasas({ loop, baja, onBajar, va = null, tapada = false, oro = null, estado = null }) {
  return (
    <div className="flex flex-col gap-1.5" data-aire data-las-dos-casas={tapada ? '?' : (baja ?? 'nada')}>
      <Techo>Do mayor</Techo>
      <div className="grid grid-cols-4 gap-1.5">
        {loop.map((a, c) => {
          const abajo = !tapada && c === baja
          return (
            <Pulsable
              key={c}
              disabled={Boolean(estado)}
              aria-pressed={c === baja}
              aria-label={`Compás ${c + 1}: ${a}; en Do menor, ${MENOR[a]}`}
              data-compas={c}
              onClick={() => onBajar(c)}
              className={`flex flex-col items-center gap-0.5 rounded-[1.25rem] ${oro === c ? 'outline-3 outline-offset-1 outline-fijate' : ''}`}
            >
              <Piso acorde={a} suyo={!tapada && !abajo} suena={va === c} />
              <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500" aria-hidden>
                <path d={abajo ? 'M3 10l6-6 6 6' : 'M3 4l6 6 6-6'} />
              </svg>
              <Piso acorde={MENOR[a]} suyo={abajo} suena={va === c && (tapada || abajo)} prestado estado={abajo ? estado : null} />
            </Pulsable>
          )
        })}
      </div>
      <Techo>Do menor</Techo>
    </div>
  )
}

const Techo = ({ children }) => <p className="text-center text-sm font-semibold text-zinc-600">{children}</p>

const BORDE = { bien: 'border-2 border-solid border-bien', rojo: 'border-2 border-solid border-mal' }

function Piso({ acorde, suyo, suena, prestado = false, estado = null }) {
  const clase = suyo
    ? `${suena ? 'bg-sky-100' : prestado ? 'bg-fijate-suave' : 'bg-white'} ${BORDE[estado] ?? (prestado ? 'border-2 border-solid border-fijate' : 'border-2 border-solid border-zinc-200')} text-zinc-900`
    : `border-2 border-dashed ${suena ? 'border-sky-400' : 'border-zinc-200'} text-zinc-600`
  return (
    <span className={`flex min-h-24 w-full flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors duration-150 ${clase}`} data-piso={suyo ? acorde : undefined}>
      <b className="font-dato text-2xl font-medium leading-7">{acorde}</b>
      <span className="font-dato text-sm leading-4">{NUMERO[acorde]}</span>
      <span className="px-1 text-center text-[13px] font-semibold leading-4">
        {letras(acorde).map(({ n, baja }) => (
          <span key={n} className={baja ? 'text-fijate-tinta' : ''}>
            {n}{' '}
          </span>
        ))}
      </span>
    </span>
  )
}

/** Un loop en chiquito: en la respuesta de Oído, con el prestado (o los prestados: una lista) en oro. */
export function LoopChico({ acordes, prestado = null, empuja = false }) {
  return (
    <div className="grid grid-cols-2 gap-1" role="img" aria-label={acordes.join(', ')} data-loop-chico={prestado ?? 'ninguno'}>
      {acordes.map((a, i) => (
        <span key={i} className={`grid min-h-9 place-items-center rounded-lg font-dato text-sm font-medium ${[prestado].flat().includes(i) ? 'bg-fijate text-negro' : 'bg-zinc-100 text-zinc-800'}`}>
          {a}
          {empuja && i === prestado ? ' →' : ''}
        </span>
      ))}
    </div>
  )
}
