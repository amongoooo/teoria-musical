import { CERCA, ZONAS, altoDe, barrasDe, enZonas, lejos, REF } from '../theory/referencias.js'
import { COLOR_MARCA } from './Nube.jsx'

const [W, H, PISO, ALTO] = [340, 138, 114, 106]
const xDe = (i) => 4 + i * 11 + Math.floor(i / 6) * 1.4
const yDe = (e, i) => PISO - altoDe(e, i) * ALTO
const COLOR = { tuya: 'var(--color-produccion)', ref: 'var(--color-fijate)' }
const linea = (barras) => barras.map((e, i) => `${i ? 'L' : 'M'}${xDe(i) - 1.5} ${yDe(e, i).toFixed(1)}h11`).join('')

/**
 * LAS SILUETAS (S54 y S55, P4.6): de grave a agudo, lo que está sonando. Tu mezcla, en coral; la referencia, en oro.
 *  - barras: lo que suena · quien: 'tuya' | 'ref'
 *  - otra: la silueta de la otra canción, encima · sombra: cómo era antes de cambiar de lugar · franja: [[barras], …], de la más baja a la más alta
 *  - zona: la que se señala (0 … 4) · marca: 'oro' | 'bien' | 'mal'
 */
export default function Siluetas({ barras, quien = 'tuya', otra, sombra, franja, zona, marca, nombre }) {
  const lee = enZonas(barras).map((v, i) => `${ZONAS[i].nombre} ${Math.round(v)}`)
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block w-full rounded-3xl border border-zinc-200 bg-white"
      role="img"
      aria-label={`${nombre ?? (quien === 'ref' ? 'Referencia' : 'Tu mezcla')}: ${lee.join(', ')} decibeles`}
      data-siluetas={quien}
      data-otra={Boolean(otra) || undefined}
      data-zona={marca ? ZONAS[zona]?.id : undefined}
      data-marca={marca}
    >
      {marca && zona != null && <rect x={xDe(zona * 6) - 2} y="3" width="67" height={PISO} rx="10" fill="none" strokeWidth="3" style={{ stroke: COLOR_MARCA[marca] }} data-ojo />}
      {sombra?.map((e, i) => <rect key={i} x={xDe(i)} y={yDe(e, i)} width="8" height={PISO - yDe(e, i)} rx="3" style={{ fill: 'var(--color-zinc-200)' }} />)}
      {barras.map((e, i) => (
        <rect key={i} x={xDe(i)} y={yDe(e, i)} width="8" height={PISO - yDe(e, i)} rx="3" className="transition-[y,height] duration-150 motion-reduce:transition-none" style={{ fill: COLOR[quien] }} />
      ))}
      {franja?.length > 0 &&
        barras.map((_, i) => {
          const ys = franja.map((b) => yDe(b[i], i))
          const [a, b] = [Math.min(...ys) - 2, Math.max(...ys) + 2]
          return <rect key={i} x={xDe(i) - 1.5} y={a} width="11" height={b - a} rx="2" opacity="0.75" style={{ fill: 'var(--color-fijate)' }} data-franja-ref />
        })}
      {otra &&
        [
          [6, 'var(--color-white)'],
          [3, COLOR[quien === 'ref' ? 'tuya' : 'ref']],
        ].map(([ancho, color]) => <path key={ancho} d={linea(otra)} fill="none" strokeWidth={ancho} strokeLinejoin="round" style={{ stroke: color }} />)}
      <g fontSize="13" fontWeight="600" textAnchor="middle" style={{ fill: 'var(--color-zinc-500)' }}>
        {ZONAS.map(({ id, nombre: n }, z) => (
          <text key={id} x={xDe(z * 6) + 31.5} y="131">
            {n}
          </text>
        ))}
      </g>
    </svg>
  )
}

/** Para la respuesta: cuánto se separó cada zona de la referencia (la raya de oro). */
export function BalanceChico({ valores }) {
  return (
    <svg viewBox="0 0 90 96" className="block w-full" data-balance-chico aria-hidden>
      <g fontSize="12" fontWeight="600" style={{ fill: 'var(--color-zinc-500)' }}>
        <text x="3" y="93">
          Grave
        </text>
        <text x="87" y="93" textAnchor="end">
          Agudo
        </text>
      </g>
      {lejos(barrasDe(valores), barrasDe(REF)).map((d, z) => {
        const h = Math.min(36, Math.abs(d) * 4)
        return <rect key={z} x={4 + z * 17} y={d > 0 ? 40 - h : 40} width="14" height={Math.max(2, h)} rx="3" opacity={Math.abs(d) > CERCA ? 1 : 0.45} style={{ fill: 'var(--color-produccion)' }} />
      })}
      <path d="M2 40H88" strokeWidth="3" strokeLinecap="round" style={{ stroke: 'var(--color-fijate)' }} />
    </svg>
  )
}
