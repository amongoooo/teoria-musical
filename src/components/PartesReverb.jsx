import { useEffect, useState } from 'react'
import { pararProgramado } from '../audio/engine.js'
import { reproducir } from '../audio/sonido.js'
import { espacio, loopEspacio, perfilEspacio, xTiempo } from '../theory/espacios.js'
import { claro, tinta } from '../ui/color.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'
import { EjeTiempo } from './DibujoEspacio.jsx'

/**
 * LAS PARTES DE UNA REVERB (L17, P2.7; paso `texto` con `partes: true`): el sonido directo, los primeros rebotes (oro) y
 * la cola (el color de la lección) de un hall. Tocar una parte del dibujo, o su botón, la hace sonar sola.
 */
const LUGAR = 'hall'
const DECAY = 2.4
const de = (v) => [espacio(LUGAR, { decay: DECAY, preDelay: 0, corteGraves: 20, ...v })]
const PARTES = {
  directo: { nombre: 'Directo', efectos: null },
  rebotes: { nombre: 'Rebotes', efectos: de({ parte: 'rebotes', mezcla: 1 }) },
  cola: { nombre: 'Cola', efectos: de({ parte: 'cola', mezcla: 1 }) },
  todo: { nombre: 'Todo', efectos: de({ mezcla: 0.5 }) },
}

const W = 300
const H = 150
const M = 10
const BASE = H - 22
const ALTO = BASE - 26
const N = 70
const x = (f) => M + f * (W - 2 * M)
const PASO = (W - 2 * M) / N
/** Dónde terminan los primeros rebotes del hall (s). */
const FIN_REBOTES = 0.105

export default function PartesReverb({ color }) {
  const [sonando, setSonando] = useState(null)
  useEffect(() => () => pararProgramado(), [])

  const tocar = (id) => {
    if (sonando === id) return pararProgramado()
    setSonando(id)
    const { efectos } = PARTES[id]
    reproducir(loopEspacio('golpe', { vueltas: 1, ...(efectos ? { efectos } : {}) }), { alParar: () => setSonando((s) => (s === id ? null : s)) })
  }
  const luz = (id) => sonando === id || sonando === 'todo'
  const corte = x(xTiempo(FIN_REBOTES))
  const barras = (parte) =>
    perfilEspacio(LUGAR, DECAY, { parte, n: N }).map((b) => (
      <rect key={b.x} x={x(b.x) + PASO * 0.15} y={BASE - b.alto * ALTO} width={PASO * 0.7} height={b.alto * ALTO} rx={PASO * 0.3} />
    ))
  const colores = { directo: 'var(--color-zinc-900)', rebotes: 'var(--color-fijate)', cola: color, todo: 'var(--color-zinc-400)' }

  return (
    <section className="flex flex-col gap-3" data-partes-reverb>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full select-none rounded-2xl border border-zinc-200 bg-white" role="img" aria-label="Una reverb en el tiempo: el sonido directo, los primeros rebotes y la cola">
        <line x1={M - 4} x2={W - M + 4} y1={BASE} y2={BASE} style={{ stroke: 'var(--color-zinc-300)' }} />
        <g data-parte="cola" onClick={() => tocar('cola')} className="cursor-pointer" style={{ fill: luz('cola') ? tinta(color) : `color-mix(in oklab, ${color} 45%, ${claro(color)})`, transition: 'fill 150ms' }}>
          <rect x={corte} y={10} width={W - M - corte} height={BASE - 10} fill="transparent" />
          {barras('cola')}
        </g>
        <g data-parte="rebotes" onClick={() => tocar('rebotes')} className="cursor-pointer" style={{ fill: 'var(--color-fijate)', opacity: sonando && !luz('rebotes') ? 0.45 : 1, transition: 'opacity 150ms' }}>
          <rect x={x(0) + 4} y={10} width={corte - x(0) - 4} height={BASE - 10} fill="transparent" />
          {barras('rebotes')}
        </g>
        <g data-parte="directo" onClick={() => tocar('directo')} className="cursor-pointer">
          <rect x={0} y={10} width={x(0) + 4} height={BASE - 10} fill="transparent" />
          <rect x={x(0) - 5} y={BASE - ALTO} width="6" height={ALTO} rx="3" style={{ fill: 'var(--color-zinc-900)', opacity: sonando && !luz('directo') ? 0.35 : 1, transition: 'opacity 150ms' }} />
        </g>
        <text x={x(0) + 6} y="18" className="font-titulo" style={{ fill: 'var(--color-fijate-tinta)', fontSize: 14, fontWeight: 700 }} pointerEvents="none">
          Rebotes
        </text>
        <text x={W - 14} y="50" textAnchor="end" className="font-titulo" style={{ fill: tinta(color), fontSize: 14, fontWeight: 700 }} pointerEvents="none">
          Cola
        </text>
        <EjeTiempo x={x} base={BASE} H={H} />
      </svg>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(PARTES).map(([id, p]) => {
          const suena = sonando === id
          return (
            <Pulsable
              key={id}
              onClick={() => tocar(id)}
              data-tocar-parte={id}
              aria-pressed={suena}
              className={`flex min-h-12 items-center gap-2 rounded-2xl border px-2 text-base font-semibold transition-colors duration-200 ${
                suena ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
              }`}
            >
              <IconoPlay sonando={suena} />
              <span className="flex-1 text-left">{p.nombre}</span>
              <span className="mr-1 size-3 shrink-0 rounded-full" style={{ background: colores[id] }} />
            </Pulsable>
          )
        })}
      </div>
    </section>
  )
}
