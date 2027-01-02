import { cifra, seQueda } from '../theory/mediantes.js'
import Pulsable from '../ui/Pulsable.jsx'

const W = 343
const [CX, CY, R] = [W / 2, 150, 120]
const punto = (pc) => {
  const a = ((pc * 30 - 90) * Math.PI) / 180
  return [CX + R * Math.cos(a), CY + R * Math.sin(a)]
}
const TONO = { bien: 'var(--color-bien-relleno)', rojo: 'var(--color-mal-relleno)' }

/**
 * EL VIAJE (R32, A5.4; theory/mediantes.js): doce acordes en un reloj de medios tonos y una ruta de saltos de tercera. Solo se prenden los que alcanzas.
 *  - ruta: [0–11] · tipo: '' | 'm' · puedo(pc), onTocar(pc): sin él, quieto · meta: a dónde hay que llegar (con aro) · va: cuál de la ruta suena
 *  - oro: el último cayó mal · estado: 'bien' | 'rojo'
 */
export default function ElViaje({ ruta, tipo = '', puedo = () => false, onTocar, meta = null, va = null, oro = false, estado = null }) {
  const color = TONO[estado] ?? 'var(--color-armonia-relleno)'
  const aqui = ruta.at(-1)
  return (
    <svg viewBox={`0 0 ${W} 300`} className="mx-auto block w-full max-w-72 select-none" role="group" aria-label="Los doce acordes, en círculo" data-aire data-el-viaje={ruta.map((p) => cifra(p, tipo)).join(' ')}>
      <circle cx={CX} cy={CY} r={R} fill="none" strokeWidth={2} style={{ stroke: 'var(--color-zinc-200)' }} />
      {ruta.slice(1).map((b, i) => {
        const [[x1, y1], [x2, y2]] = [punto(ruta[i]), punto(b)]
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={5} strokeLinecap="round" style={{ stroke: color, opacity: 0.45 }} data-tramo />
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = punto(i)
        const [libre, en, es, suena] = [Boolean(onTocar) && puedo(i), ruta.includes(i), i === aqui, va !== null && ruta[va] === i]
        const tocar = () => libre && onTocar(i)
        const lleno = suena ? 'var(--color-sky-600)' : es && oro ? 'var(--color-fijate)' : es ? color : 'var(--color-white)'
        return (
          <g
            key={i}
            className={libre ? 'cursor-pointer' : ''}
            role={libre ? 'button' : undefined}
            tabIndex={libre ? 0 : undefined}
            aria-label={libre ? `Ir a ${cifra(i, tipo)}` : undefined}
            onClick={tocar}
            onKeyDown={(e) => {
              if (!['Enter', ' '].includes(e.key) || !libre) return
              e.preventDefault()
              e.stopPropagation()
              tocar()
            }}
            data-acorde-reloj={i}
            data-libre={libre || undefined}
          >
            <circle cx={x} cy={y} r={31} fill="transparent" />
            {i === meta && <circle cx={x} cy={y} r={28} fill="none" strokeWidth={2.5} strokeDasharray="5 4" style={{ stroke: 'var(--color-zinc-700)' }} data-meta />}
            <circle
              cx={x}
              cy={y}
              r={es ? 24 : 22}
              strokeWidth={libre ? 3 : 2}
              style={{ fill: lleno, stroke: suena ? 'var(--color-sky-600)' : es && oro ? 'var(--color-fijate)' : libre || en ? color : 'var(--color-zinc-200)', transition: 'fill 150ms' }}
            />
            <text x={x} y={y + 6} textAnchor="middle" className="font-dato" style={{ fontSize: tipo && cifra(i, tipo).length > 2 ? 15 : 17, fontWeight: 500, fill: suena || (es && !oro) ? 'var(--color-blanco)' : es ? 'var(--color-negro)' : libre || en ? 'var(--color-zinc-900)' : 'var(--color-zinc-500)' }}>
              {cifra(i, tipo)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** La ruta en una fila: los acordes y, entre ellos, la nota que se queda. `largo`: cuántos caben; `onDeshacer`: quita el último. */
export function Ruta({ ruta, tipo = '', largo, va = null, onDeshacer }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex min-w-0 flex-1 items-center justify-between" data-ruta={ruta.length}>
        {Array.from({ length: largo }, (_, i) => (
          <span key={i} className="contents">
            {i > 0 && (
              <small className="min-w-6 text-center text-[13px] font-bold text-fijate-tinta" data-nota-queda>
                {ruta[i] === undefined ? '·' : seQueda(ruta[i - 1], ruta[i], tipo)}
              </small>
            )}
            <b className={`grid h-11 min-w-9 place-items-center rounded-xl border-2 px-0.5 font-dato text-[15px] font-medium ${ruta[i] === undefined ? 'border-dashed border-zinc-300' : va === i ? 'border-sky-600 bg-sky-50 text-sky-900' : 'border-armonia-relleno bg-white text-zinc-900'}`}>{ruta[i] === undefined ? '' : cifra(ruta[i], tipo)}</b>
          </span>
        ))}
      </div>
      <Pulsable onClick={onDeshacer} disabled={!onDeshacer} aria-label="Deshacer el último salto" data-deshacer className="grid size-11 shrink-0 place-items-center rounded-2xl bg-zinc-100 text-xl font-bold text-zinc-800 disabled:opacity-40">
        ↶
      </Pulsable>
    </div>
  )
}
