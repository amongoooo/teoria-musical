import { useState } from 'react'
import { Segmentado } from './exercises/PuntoFiltro.jsx'
import { numero } from './Muro.jsx'

/** Los puntos de una onda (−1…1, el más alto en 1) y la curva que los une, tal como la dibuja la bocina. */
const PUNTOS = [0, 0.32, 0.62, 0.3, -0.45, -0.6, 0.25, 1, 1, 0.3, -0.58, -0.45, 0.22, 0.55, 0.3, 0]
const SINC = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x))
const curva = (t) => PUNTOS.reduce((s, p, i) => s + p * SINC(t - i), 0)
const TRAZO = Array.from({ length: 301 }, (_, i) => [(i / 300) * (PUNTOS.length - 1), curva((i / 300) * (PUNTOS.length - 1))])
const MAS = Math.max(...TRAZO.map(([, y]) => y))
/** Cuánto se asoma la curva sobre sus puntos (dB). */
const ASOMA = 20 * Math.log10(MAS)
/** El techo del segundo caso: lo bastante abajo para que la curva quepa. */
const BAJO = -1
const TECHOS = [
  [0, 'Techo en 0', 'cero'],
  [BAJO, 'Techo en −1', 'bajo'],
]
const [W, H, MEDIO, ALTO] = [340, 176, 96, 58]
const xDe = (t) => 14 + (t * (W - 28)) / (PUNTOS.length - 1)

/** ENTRE LOS PUNTOS (L31, P4.7; paso `texto` con `puntos: true`): la curva se asoma por encima del límite aunque ningún punto lo toque. */
export default function EntrePuntos({ color }) {
  const [techo, setTecho] = useState(0)
  const k = 10 ** (techo / 20)
  const y = (v) => MEDIO - v * k * ALTO
  const limite = MEDIO - ALTO
  const pico = techo + ASOMA
  const pasa = pico > 0.05
  return (
    <section className="flex flex-col gap-3" data-puntos={pasa ? 'pasa' : 'cabe'}>
      <Segmentado nombre="Dónde está el techo" opciones={TECHOS} elegido={techo} onElegir={setTecho} />
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`Los puntos llegan a ${techo} decibeles; la curva, a ${numero(pico)}`}>
          <clipPath id="arriba-del-limite">
            <rect width={W} height={limite} />
          </clipPath>
          {['curva', 'pasa'].map((id) => (
            <path key={id} d={TRAZO.map(([t, v], i) => `${i ? 'L' : 'M'}${xDe(t).toFixed(1)} ${y(v).toFixed(1)}`).join('')} fill="none" strokeWidth={id === 'pasa' ? 5 : 3} strokeLinejoin="round" clipPath={id === 'pasa' ? 'url(#arriba-del-limite)' : undefined} style={{ stroke: id === 'pasa' ? 'var(--color-fijate)' : color }} />
          ))}
          {PUNTOS.map((p, i) => (
            <circle key={i} cx={xDe(i)} cy={y(p)} r="4.5" strokeWidth="2" style={{ fill: 'var(--color-zinc-800)', stroke: 'var(--color-white)' }} />
          ))}
          <path d={`M0 ${limite}H${W}`} strokeWidth="2" style={{ stroke: 'var(--color-zinc-800)' }} />
          <text x="4" y={limite - 8} fontSize="13" fontWeight="600" style={{ fill: 'var(--color-zinc-800)' }}>
            0 dB: aquí truena
          </text>
        </svg>
        {[
          ['Los puntos', techo, false],
          ['La curva: el pico real', pico, pasa],
        ].map(([t, v, oro]) => (
          <p key={t} className="flex justify-between gap-2 text-base font-semibold text-zinc-700">
            {t}
            <span className={`font-dato font-medium tabular-nums ${oro ? 'text-fijate-tinta' : 'text-zinc-900'}`}>
              {v > 0.05 ? '+' : ''}
              {numero(v)} dB
            </span>
          </p>
        ))}
      </div>
    </section>
  )
}
