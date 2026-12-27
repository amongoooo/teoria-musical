import { useMemo, useRef, useState } from 'react'
import { CANCION, muestrasMaster, relojes } from '../theory/master.js'
import { numero } from './Muro.jsx'
import { useMaster } from './exercises/MuroEjercicio.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'

const X = { cancion: true, empuje: 5 }
const NOMBRES = [
  ['ahora', 'Ahora', 'el golpe de este instante'],
  ['tres', 'Tres segundos', 'esta parte'],
  ['toda', 'Toda la canción', 'el que mira la plataforma'],
]
const PARTES = { intro: 'Intro', verso: 'Verso', coro: 'Coro' }
const ancho = (v) => `${Math.max(2, Math.min(100, ((v + 30) / 24) * 100))}%`

/** TRES RELOJES (L30, P4.7; paso `texto` con `relojes: true`): una canción corta y sus LUFS de ahora, de los últimos tres segundos y de toda. */
export default function Relojes({ color }) {
  const lista = useMemo(() => relojes(muestrasMaster(X)), [])
  const [i, setI] = useState(null)
  const segundo = useRef(null)
  const bucle = useMaster(X, () => {
    const s = bucle.segundo.current
    segundo.current = s
    if (s !== null && s >= 0) setI(Math.min(lista.length - 1, Math.floor(s * 10)))
  })
  const v = i === null ? null : lista[i]
  const total = CANCION.reduce((s, [, n]) => s + n, 0)
  const va = i === null ? null : (i / lista.length) * total
  let desde = 0
  return (
    <section className="flex flex-col gap-3" data-relojes={bucle.sonando ? 'sonando' : 'quieto'}>
      <BotonBucle sonando={bucle.sonando} onClick={bucle.alternar} />
      <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-4">
        <div className="flex gap-1" aria-hidden>
          {CANCION.map(([p, n]) => {
            const aqui = va !== null && va >= desde && va < desde + n
            desde += n
            return (
              <span key={p} className={`rounded-xl py-2 text-center text-base font-semibold transition-colors duration-200 ${aqui ? 'text-blanco' : 'bg-zinc-100 text-zinc-600'}`} style={{ flex: n, background: aqui ? color : undefined }}>
                {PARTES[p]}
              </span>
            )
          })}
        </div>
        {NOMBRES.map(([id, nombre, que]) => (
          <div key={id} className="flex flex-col gap-1.5" data-reloj={id}>
            <p className="flex items-baseline justify-between gap-2 text-base">
              <span className="font-semibold text-zinc-800">{nombre}</span>
              <span className="font-dato font-medium tabular-nums text-zinc-900">{v ? numero(v[id]) : '–'}</span>
            </p>
            <span className="h-3 overflow-hidden rounded-full bg-zinc-100">
              <span className="block h-full rounded-full transition-[width] duration-100 motion-reduce:transition-none" style={{ width: v ? ancho(v[id]) : 0, background: id === 'toda' ? 'var(--color-fijate)' : color }} />
            </span>
            <span className="text-sm text-zinc-600">{que}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
