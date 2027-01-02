import { useRef } from 'react'
import { cuanto } from '../theory/dePaso.js'

const W = 343
const ARRIBA = 24
const PINTA = {
  fijo: ['var(--color-zinc-800)', 'var(--color-zinc-50)'],
  mio: ['var(--color-armonia-relleno)', 'var(--color-blanco)'],
  bien: ['var(--color-bien-relleno)', 'var(--color-blanco)'],
  rojo: ['var(--color-mal-relleno)', 'var(--color-blanco)'],
}

/**
 * EL BAJO CAMINA (R31, A5.3; theory/dePaso.js): acordes en columnas; la altura es el bajo. Entre dos, un hueco que se toca o se arrastra arriba y abajo (también ↑ ↓).
 * La línea gruesa es medio tono; debajo, cuánto se mueve.
 *  - acordes: [{ cifra, s, hueco }] (`hueco`: su número, o null si no se mueve) · va: la columna que suena
 *  - onMover(h, s), onSoltar() · elegido, onElegir(h) · oro: [h] · estado: 'bien' | 'rojo', con `mal`: los que se corrigieron
 *  - onTocar(h): en «Tu bajo» los huecos no se arrastran: se tocan. Un hueco sin `cifra` está vacío
 */
export default function ElBajo({ acordes, va = null, onMover, onSoltar, onTocar, elegido = null, onElegir, oro = [], estado = null, mal = [] }) {
  const mano = useRef(null)
  const n = acordes.length
  const col = W / n
  const fijos = acordes.filter((a) => a.hueco === null).map((a) => a.s)
  const [min, max] = [Math.min(...fijos) - 1, Math.max(...fijos) + 1]
  const paso = Math.min(22, 150 / (max - min))
  const Y = (s) => ARRIBA + (max - s) * paso
  const H = Y(min) + (onTocar ? 24 : 46)
  const ancho = Math.min(62, col - 2)
  const x = (i) => col * (i + 0.5)
  const llenos = acordes.map((a, i) => ({ ...a, i })).filter((a) => a.cifra)
  const quieto = Boolean(estado)
  return (
    <div className="-mx-1 rounded-3xl border border-zinc-200 bg-white p-1" data-aire data-el-bajo={acordes.map((a) => a.cifra || '·').join(' ')}>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full select-none" role="img" aria-label={llenos.map((a) => a.cifra).join(', ')}>
          {va !== null && <rect x={col * va + 1} y={0} width={col - 2} height={H} rx={14} style={{ fill: 'var(--color-sky-100)' }} />}
          {llenos.slice(1).map((b, k) => {
            const a = llenos[k]
            const d = b.s - a.s
            const medio = Math.abs(d) === 1
            return (
              <g key={b.i}>
                <line x1={x(a.i)} x2={x(b.i)} y1={Y(a.s)} y2={Y(b.s)} strokeLinecap="round" strokeWidth={medio ? 7 : 2.5} strokeDasharray={Math.abs(d) > 2 || !d ? '2 7' : undefined} style={{ stroke: medio ? 'var(--color-armonia)' : 'var(--color-zinc-400)' }} data-medio={medio || undefined} />
                {!onTocar && (
                  <text x={(x(a.i) + x(b.i)) / 2} y={H - 8} textAnchor="middle" style={{ fontSize: 14, fontWeight: medio ? 700 : 500, fill: medio ? 'var(--color-armonia-tinta)' : 'var(--color-zinc-600)' }}>
                    {cuanto(d)}
                  </text>
                )}
              </g>
            )
          })}
          {acordes.map((a, i) => {
            const mio = a.hueco !== null
            if (!a.cifra) {
              const y = (Y(acordes[i - 1].s) + Y((acordes[i + 1] ?? acordes[0]).s)) / 2
              return (
                <g key={i}>
                  <circle cx={x(i)} cy={y} r={15} strokeWidth={2} strokeDasharray="4 4" style={{ stroke: 'var(--color-zinc-400)', fill: 'var(--color-white)' }} />
                  <path d={`M${x(i) - 5} ${y}h10M${x(i)} ${y - 5}v10`} strokeWidth={2} strokeLinecap="round" style={{ stroke: 'var(--color-zinc-500)' }} />
                </g>
              )
            }
            const [fondo, tinta] = PINTA[!mio ? 'fijo' : estado ? (mal.includes(a.hueco) ? 'rojo' : 'bien') : 'mio']
            const y = Y(a.s)
            const marca = mio && !estado && (oro.includes(a.hueco) ? 'var(--color-fijate)' : elegido === a.hueco ? 'var(--color-zinc-900)' : null)
            return (
              <g key={i} data-acorde={a.cifra}>
                {marca && <rect x={x(i) - ancho / 2 - 3} y={y - 21} width={ancho + 6} height={42} rx={14} strokeWidth={3} style={{ stroke: marca, fill: 'var(--color-white)' }} data-oro={oro.includes(a.hueco) || undefined} />}
                <rect x={x(i) - ancho / 2} width={ancho} height={34} rx={11} style={{ y: y - 17, fill: fondo, transition: 'y .14s, fill .12s' }} />
                <text x={x(i)} y={y + 6} textAnchor="middle" className="font-dato" style={{ fill: tinta, fontWeight: 500, fontSize: n > 5 ? (a.cifra.length > 4 ? 12 : 13) : a.cifra.length > 4 ? 16 : 18, letterSpacing: n > 5 ? '-0.06em' : 0 }}>
                  {n > 5 ? a.cifra.replace('maj7', 'Δ') : a.cifra}
                </text>
              </g>
            )
          })}
        </svg>
        {!quieto &&
          acordes.map((a, i) => {
            if (a.hueco === null) return null
            const h = a.hueco
            const sitio = { left: `${(100 * i) / n}%`, width: `${100 / n}%` }
            if (onTocar)
              return <button key={i} type="button" className="absolute inset-y-0 cursor-pointer rounded-2xl" style={sitio} aria-label={`Entre ${acordes[i - 1].cifra} y ${(acordes[i + 1] ?? acordes[0]).cifra}: ${a.cifra || 'nada'}. Cambiar`} data-hueco={h} onClick={() => onTocar(h)} />
            const pon = (s) => s !== a.s && onMover(h, Math.max(min, Math.min(max, s)))
            const donde = (e) => {
              const c = e.currentTarget.getBoundingClientRect()
              return Math.round(max - (((e.clientY - c.top) * H) / c.height - ARRIBA) / paso)
            }
            return (
              <div
                key={i}
                role="slider"
                tabIndex={0}
                aria-orientation="vertical"
                aria-label={`Acorde ${i + 1}`}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={a.s}
                aria-valuetext={a.cifra}
                data-hueco={h}
                className="absolute inset-y-0 cursor-grab rounded-2xl"
                style={{ ...sitio, touchAction: 'none' }}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  onElegir(h)
                  mano.current = a.s
                  // Tocarlo solo lo elige; tocar otra altura de su columna lo lleva ahí.
                  const s = donde(e)
                  if (Math.abs(s - a.s) > 0) pon(s)
                }}
                onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pon(donde(e))}
                onPointerUp={() => mano.current !== a.s && onSoltar()}
                onKeyDown={(e) => {
                  const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
                  if (!d) return
                  e.preventDefault()
                  onElegir(h)
                  pon(a.s + d)
                  onSoltar()
                }}
              />
            )
          })}
      </div>
    </div>
  )
}

/** El camino del bajo en la tarjeta de la respuesta: el acorde de paso, en oro. */
export function BajoChico({ acordes, alturas, oro = [] }) {
  const n = acordes.length
  const [min, max] = [Math.min(...alturas), Math.max(...alturas)]
  const paso = Math.min(11, 44 / Math.max(1, max - min))
  const x = (i) => (96 / n) * (i + 0.5)
  const y = (i) => 10 + (max - alturas[i]) * paso
  return (
    <svg viewBox="0 0 96 78" className="block w-full" role="img" aria-label={`El bajo: ${acordes.join(', ')}`} data-bajo-chico>
      <polyline points={alturas.map((_, i) => `${x(i)},${y(i)}`).join(' ')} fill="none" strokeWidth={2.5} strokeLinejoin="round" style={{ stroke: 'var(--color-zinc-400)' }} />
      {acordes.map((_, i) => (
        <circle key={i} cx={x(i)} cy={y(i)} r={6} style={{ fill: oro.includes(i) ? 'var(--color-fijate)' : 'var(--color-armonia-relleno)' }} />
      ))}
      {oro.map((i) => (
        <text key={i} x={Math.max(18, Math.min(78, x(i)))} y={75} textAnchor="middle" className="font-dato" style={{ fontSize: 13, fontWeight: 500, fill: 'var(--color-zinc-800)' }}>
          {acordes[i]}
        </text>
      ))}
    </svg>
  )
}
