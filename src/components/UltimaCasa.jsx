import { FRASES, NOTA_VOZ, VOCES, cifra } from '../theory/llegada.js'
import Pulsable from '../ui/Pulsable.jsx'

const BORDE = { bien: 'border-bien', rojo: 'border-mal' }

/**
 * LA ÚLTIMA CASA (R25, A4.4; theory/llegada.js): una canción menor que llega tres veces a casa. Tocar una casa sube su tercera (Cm → C) o la baja.
 *  - luz: [bool] × 3 · onLuz(f): sin él, no se tocan · voz, onVoz(nota): la última nota de la melodía, con sus botones
 *  - va: [frase, 0 | 1 | 2] que suena · tapada: suena la original · oro: la frase de la pista · estado: 'bien' | 'rojo', en `marcadas`: [frases]
 */
export default function UltimaCasa({ luz, onLuz, voz, onVoz, va = null, tapada = false, oro = null, estado = null, marcadas = [] }) {
  return (
    <div className="flex flex-col gap-2" data-aire data-ultima-casa={tapada ? '?' : luz.map(Number).join('')}>
      {FRASES.map(({ ac }, f) => {
        const suena = (k) => va?.[0] === f && va[1] === k
        const canta = onVoz && f === FRASES.length - 1
        return (
          <div key={f} className="grid grid-cols-[1fr_1fr_2.4fr] gap-1.5">
            {ac.map((s, k) => (
              <span key={k} className={`grid place-items-center rounded-2xl font-dato text-lg font-medium transition-colors duration-150 ${suena(k) ? 'bg-sky-100 text-zinc-900' : 'bg-zinc-100 text-zinc-700'}`}>
                {cifra('C4', s, s === 5)}
              </span>
            ))}
            <Pulsable
              disabled={!onLuz || tapada || Boolean(estado)}
              aria-pressed={luz[f]}
              aria-label={`Casa ${f + 1}: ${tapada ? 'escondida' : luz[f] ? 'C, mayor' : 'Cm, menor'}`}
              data-casa-frase={f}
              onClick={() => onLuz(f)}
              className={`flex min-h-16 items-center justify-between gap-2 rounded-2xl border-2 px-3 text-left transition-colors duration-150 ${suena(2) ? 'bg-sky-100' : 'bg-white'} ${estado && marcadas.includes(f) ? BORDE[estado] : 'border-zinc-200'} ${oro === f ? 'outline-3 outline-offset-1 outline-fijate' : ''}`}
            >
              <span className="min-w-0">
                <b className="block font-dato text-2xl font-medium leading-7 text-zinc-900">{tapada ? '?' : luz[f] ? 'C' : 'Cm'}</b>
                <span className="block text-[13px] font-semibold leading-4 text-zinc-600">{tapada ? '\u00a0' : canta ? `La voz: ${NOTA_VOZ[voz]}` : `Do · ${luz[f] ? 'Mi' : 'Mi♭'} · Sol`}</span>
              </span>
              {!tapada && <Tercera arriba={luz[f]} />}
            </Pulsable>
          </div>
        )
      })}
      {onVoz && (
        <div className="grid grid-cols-5 gap-1.5 pt-1" role="group" aria-label="La última nota de la voz">
          {VOCES.map((n) => (
            <Pulsable
              key={n}
              disabled={Boolean(estado)}
              aria-pressed={voz === n}
              data-voz={n}
              onClick={() => onVoz(n)}
              className={`min-h-12 rounded-2xl border-2 text-base font-semibold ${voz !== n ? 'border-zinc-200 bg-white text-zinc-900' : estado === 'bien' ? 'border-bien bg-bien-relleno text-blanco' : estado === 'rojo' ? 'border-mal bg-mal-relleno text-blanco' : 'border-armonia-relleno bg-armonia-relleno text-blanco'}`}
            >
              {NOTA_VOZ[n]}
            </Pulsable>
          ))}
        </div>
      )}
    </div>
  )
}

/** Las tres notas del acorde: solo se mueve la de en medio. */
export const Tercera = ({ arriba }) => (
  <svg width="34" height="46" viewBox="0 0 34 46" className="shrink-0" aria-hidden>
    {[2, 37].map((y) => (
      <rect key={y} x={3} y={y} width={28} height={7} rx={3.5} style={{ fill: 'var(--color-zinc-400)' }} />
    ))}
    <rect x={3} width={28} height={7} rx={3.5} style={{ y: arriba ? 15 : 24, fill: arriba ? 'var(--color-fijate)' : 'var(--color-zinc-600)', transition: 'y .16s, fill .16s' }} />
  </svg>
)
