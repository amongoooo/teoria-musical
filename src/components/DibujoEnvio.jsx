import { NADA } from '../theory/buses.js'
import { EN_ESCENA } from '../theory/mezcla.js'
import { oscuro } from '../ui/color.js'
import { GLIFOS } from './Escenario.jsx'

const gris = 'var(--color-zinc-400)'
/** El cable de la copia: antes (x = 92) o después (x = 212) del fader. */
const copia = (antes) => (antes ? 'M92 44C92 100 125 90 135 121' : 'M212 44C212 100 200 90 190 121')

/**
 * De dónde sale un envío (S47, P4.2): el sonido, su fader, el Máster y la reverb.
 *  - antes: true | false = el cable de la copia; undefined = los dos posibles, punteados · db: la altura del fader
 *  - chico: para una respuesta, con el fader abajo y sin letras · seco: la ref del cable directo (late con cada golpe)
 */
export default function DibujoEnvio({ id, antes, db = NADA, chico = false, seco }) {
  const { color, nombre } = EN_ESCENA[id]
  const y = -20 + 40 * (db / NADA)
  const g = chico ? 9 : 4
  const nodo = { fill: 'var(--color-white)', stroke: 'var(--color-zinc-300)' }
  return (
    <svg viewBox="0 0 340 178" className={`block w-full ${chico ? '' : 'mx-auto max-w-md'}`} data-envio={antes === undefined ? '' : antes ? 'antes' : 'despues'} aria-hidden>
      <g fill="none" strokeLinecap="round">
        <path ref={seco} d="M34 44H290" strokeWidth={g} style={{ stroke: color, opacity: db <= NADA ? 0.18 : 0.75 }} />
        {antes && <path d="M34 44H148" strokeWidth={g} style={{ stroke: color, opacity: 0.75 }} />}
        {(antes === undefined ? [true, false] : [antes]).map((a) => (
          <path key={String(a)} d={copia(a)} strokeWidth={g} strokeDasharray={antes === undefined ? '2 9' : undefined} style={{ stroke: antes === undefined ? gris : color }} opacity={antes === false && db <= NADA ? 0.3 : 1} />
        ))}
        <path d="M207 140C262 140 292 116 292 63" strokeWidth={g} style={{ stroke: gris }} opacity={antes === false && db <= NADA ? 0.3 : 0.8} />
      </g>
      <g transform="translate(34 44)">
        <circle r={chico ? 26 : 18} style={{ fill: oscuro(color) }} />
        {!chico && <g fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-blanco)' }}>{GLIFOS[id]}</g>}
        {!chico && <text y="36" textAnchor="middle" fontSize="13" fontWeight="600" style={{ fill: 'var(--color-zinc-800)' }}>{nombre}</text>}
      </g>
      <g transform="translate(163 44)">
        <rect x="-15" y="-34" width="30" height="68" rx="10" strokeWidth="2" style={nodo} />
        <path d="M0-24V24" strokeWidth="3" strokeLinecap="round" style={{ stroke: 'var(--color-zinc-300)' }} />
        <rect x="-11" y={y - 6} width="22" height="12" rx="4" style={{ fill: 'var(--color-zinc-800)' }} />
      </g>
      <g transform="translate(292 44)">
        <rect x="-38" y="-19" width="76" height="38" rx="12" style={{ fill: 'var(--color-zinc-800)' }} />
        {!chico && <text y="5" textAnchor="middle" fontSize="15" fontWeight="700" style={{ fill: 'var(--color-white)' }}>Máster</text>}
      </g>
      <g transform="translate(163 140)">
        <rect x="-44" y="-19" width="88" height="38" rx="19" strokeWidth={chico ? 5 : 2} style={nodo} />
        {!chico && <text y="5" textAnchor="middle" fontSize="15" fontWeight="700" style={{ fill: 'var(--color-zinc-800)' }}>Reverb</text>}
      </g>
    </svg>
  )
}
