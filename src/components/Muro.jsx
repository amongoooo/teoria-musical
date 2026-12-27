import { TECHO, ZONA, columnasDe, suenaA } from '../theory/master.js'
import { useRaya } from './Cadena.jsx'
import { COLOR_MARCA } from './Nube.jsx'

const [AN, PASO] = [340, 3.4]
/** El techo, el piso y lo que mide el techo (px). */
const [Y, PISO, ALTO] = [52, 132, 80]
const alTecho = 10 ** (TECHO / 20)
const CORAL = 'var(--color-produccion)'
const ORO = 'var(--color-fijate)'
export const numero = (v, d = 1) => `${v <= -0.05 ? '−' : ''}${Math.abs(v).toFixed(d).replace('.', ',')}`

/**
 * EL MURO (S56, P4.7): lo que sale, en coral, sin pasar de la línea del techo; en oro, arriba, lo que hubo que aplastar.
 *  - sale: alturas (0–1) · pide: dB que cada columna se pasaba (o null: la mezcla, sin muro) · libre: lo que se pase se dibuja tal cual, en oro
 *  - donde(): la vuelta que suena · nombre: para el lector de pantalla
 */
export default function OndaMuro({ sale, pide, donde, nombre }) {
  const raya = useRaya(donde, (n, v) => n.setAttribute('transform', `translate(${(AN * v).toFixed(1)} 0)`))
  return (
    <svg viewBox={`0 0 ${AN} 136`} className="block w-full rounded-3xl border border-zinc-200 bg-white" role="img" aria-label={nombre} data-muro={pide ? 'master' : 'mezcla'}>
      {sale.map((v, i) => {
        const h = Math.max(2, Math.min(1, v / alTecho) * ALTO)
        // Lo que se pasa: lo que pedía la mezcla o, si nadie lo detuvo, lo que se asoma de verdad.
        const pasa = pide ? pide[i] : 20 * Math.log10(Math.max(1, v / alTecho))
        const o = Math.min(44, pasa * 2.8)
        return (
          <g key={i}>
            {pasa > 0.15 && <rect x={i * PASO} y={Y - o} width="2.6" height={o} style={{ fill: ORO }} data-pasa />}
            <rect x={i * PASO} y={PISO - h} width="2.6" height={h} style={{ fill: CORAL }} />
          </g>
        )
      })}
      <path d={`M0 ${Y}H${AN}`} strokeWidth="2" style={{ stroke: 'var(--color-zinc-800)' }} />
      <text x={AN - 6} y={Y - 7} textAnchor="end" fontSize="13" fontWeight="600" strokeWidth="5" strokeLinejoin="round" style={{ fill: 'var(--color-zinc-800)', stroke: 'var(--color-white)', paintOrder: 'stroke' }}>
        techo
      </text>
      <path ref={raya} d="M0 4V132" strokeWidth="2" opacity="0" style={{ stroke: 'var(--color-zinc-800)' }} />
    </svg>
  )
}

const [DE, A] = [-26, -4]
const enX = (l) => 8 + 324 * Math.max(0, Math.min(1, (l - DE) / (A - DE)))
/** Qué tan fuerte la siente el oído: una bolita sobre la regla de los LUFS, y la zona en oro (verde o roja al resolver). */
export function MedidorLufs({ valor, zona = ZONA, marca }) {
  const x = enX(valor)
  const color = marca ? COLOR_MARCA[marca] : ORO
  return (
    <svg viewBox={`0 0 ${AN} 40`} className="block w-full" role="img" aria-label={`${numero(valor)} LUFS${zona ? `; la zona va de ${numero(zona[0], 0)} a ${numero(zona[1], 0)}` : ''}`} data-lufs={valor.toFixed(1)}>
      <rect x="8" y="24" width="324" height="8" rx="4" style={{ fill: 'var(--color-zinc-200)' }} />
      {zona && <rect x={enX(zona[0])} y="20" width={enX(zona[1]) - enX(zona[0])} height="16" rx="8" opacity="0.55" style={{ fill: color }} data-zona />}
      <circle cx={x} cy="28" r="9" strokeWidth="3" style={{ fill: CORAL, stroke: 'var(--color-white)' }} />
      <text x={Math.max(42, Math.min(298, x))} y="12" textAnchor="middle" fontSize="14" fontWeight="500" className="font-dato" style={{ fill: 'var(--color-zinc-800)' }}>
        {numero(valor)} LUFS
      </text>
    </svg>
  )
}

/** Para la respuesta: un compás de cada uno, a su volumen, con sus LUFS. `valores` = [x, x] (theory/master.js). */
export function MasterChico({ valores }) {
  return (
    <svg viewBox="0 0 90 112" className="block w-full" data-master-chico aria-hidden>
      {valores.map((x, k) => (
        <g key={k} transform={`translate(2 ${k * 56})`}>
          {columnasDe(x, 30).map((v, i) => {
            const h = Math.max(1, Math.min(34, v * 46))
            return <rect key={i} x={i * 2.9} y={18 - h / 2} width="2.1" height={h} style={{ fill: k ? CORAL : 'var(--color-zinc-400)' }} />
          })}
          <text x="43" y="49" textAnchor="middle" fontSize="13" fontWeight="500" className="font-dato" style={{ fill: 'var(--color-zinc-700)' }}>
            {numero(suenaA(x))}
          </text>
        </g>
      ))}
    </svg>
  )
}
