import { useEffect, useState } from 'react'
import { pararProgramado } from '../audio/engine.js'
import { reproducir } from '../audio/sonido.js'
import { SALA, loopFino, transitorio } from '../theory/dinamicaFina.js'
import { claro, tinta } from '../ui/color.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'

/**
 * EL GOLPE Y LA COLA (L16, P2.6; paso `texto` con `envolvente: true`): el dibujo de un golpe de caja —el golpe arriba en
 * oro, corto; la cola, larga y bajando— y tres botones: el golpe solo, la cola sola y todo. Tocar una parte del dibujo
 * también la hace sonar. Por dentro, un transient shaper muy fuerte (±100 % con 30 dB) separa las dos partes.
 */
const PARTES = {
  todo: { nombre: 'Todo', efectos: [SALA] },
  golpe: { nombre: 'El golpe', efectos: [SALA, transitorio({ sustain: -100, profundidad: 30 })] },
  cola: { nombre: 'La cola', efectos: [SALA, transitorio({ ataque: -100, profundidad: 30 })] },
}
const GOLPE = [{ nota: 'snare', inicio: 0, velocity: 1 }]

const W = 300
const H = 130
const PISO = H - 10
const FIN_GOLPE = 58
/** La envolvente: sube en un instante, cae rápido (el golpe) y luego se apaga despacio (la cola). */
function puntos() {
  const p = [[6, PISO]]
  for (let x = 6; x <= W - 6; x += 3) {
    const t = x - 6
    const golpe = t < 10 ? t / 10 : Math.exp(-(t - 10) / 14)
    const cola = 0.42 * Math.min(1, t / 18) * Math.exp(-Math.max(0, t - 18) / 95)
    const nivel = Math.max(golpe, cola)
    p.push([x, PISO - nivel * (PISO - 12)])
  }
  p.push([W - 6, PISO])
  return p
}
const PUNTOS = puntos()
const linea = PUNTOS.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y.toFixed(1)}`).join(' ')
const recorte = (desde, hasta) => PUNTOS.filter(([x]) => x >= desde && x <= hasta)
const area = (desde, hasta) => {
  const p = recorte(desde, hasta)
  return `M${desde} ${PISO} ${p.map(([x, y]) => `L${x} ${y.toFixed(1)}`).join(' ')} L${p[p.length - 1][0]} ${PISO} Z`
}

export default function Envolvente({ color }) {
  const [sonando, setSonando] = useState(null)
  useEffect(() => () => pararProgramado(), [])

  const tocar = (id) => {
    if (sonando === id) return pararProgramado()
    setSonando(id)
    reproducir(loopFino(GOLPE, { tiempos: 2, efectos: PARTES[id].efectos }), { alParar: () => setSonando((s) => (s === id ? null : s)) })
  }
  const luz = (id) => sonando === id || sonando === 'todo'

  return (
    <section className="flex flex-col gap-3" data-envolvente>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full select-none rounded-2xl border border-zinc-200 bg-white" role="img" aria-label="Un golpe de caja: el golpe, alto y corto, y la cola, larga y bajando">
        <line x1="6" x2={W - 6} y1={PISO} y2={PISO} style={{ stroke: 'var(--color-zinc-200)' }} />
        <path
          d={area(6, FIN_GOLPE)}
          onClick={() => tocar('golpe')}
          data-parte="golpe"
          className="cursor-pointer"
          style={{ fill: luz('golpe') ? 'var(--color-fijate)' : 'var(--color-fijate-suave)', transition: 'fill 150ms' }}
        />
        <path
          d={area(FIN_GOLPE, W - 6)}
          onClick={() => tocar('cola')}
          data-parte="cola"
          className="cursor-pointer"
          style={{ fill: luz('cola') ? color : claro(color), transition: 'fill 150ms' }}
        />
        <path d={linea} fill="none" strokeWidth="3" strokeLinejoin="round" style={{ stroke: tinta(color) }} pointerEvents="none" />
        <line x1={FIN_GOLPE} x2={FIN_GOLPE} y1="10" y2={PISO} strokeDasharray="3 4" style={{ stroke: 'var(--color-zinc-400)' }} pointerEvents="none" />
        <text x={FIN_GOLPE + 8} y="26" className="font-titulo" style={{ fill: 'var(--color-fijate-tinta)', fontSize: 15, fontWeight: 700 }} pointerEvents="none">
          ← Golpe
        </text>
        <text x={W - 14} y={PISO - 44} textAnchor="end" className="font-titulo" style={{ fill: tinta(color), fontSize: 15, fontWeight: 700 }} pointerEvents="none">
          Cola
        </text>
      </svg>
      <div className="grid grid-cols-3 gap-2">
        {['golpe', 'cola', 'todo'].map((id) => {
          const suena = sonando === id
          return (
            <Pulsable
              key={id}
              onClick={() => tocar(id)}
              data-tocar-parte={id}
              aria-pressed={suena}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border px-2 text-base font-semibold transition-colors duration-200 ${
                suena ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
              }`}
            >
              <span className="size-3 shrink-0 rounded-full" style={{ background: id === 'golpe' ? 'var(--color-fijate)' : id === 'cola' ? color : 'var(--color-zinc-400)' }} />
              {PARTES[id].nombre}
            </Pulsable>
          )
        })}
      </div>
    </section>
  )
}
