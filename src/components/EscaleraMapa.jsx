import { motion } from 'motion/react'
import { AGREGAR, MOVER, NOMBRE, agregar, antesDe, dura, llegaCoro, reloj, total } from '../theory/forma.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'
import { RESORTE } from '../ui/movimiento.js'

/** Lo menos que ocupa el dibujo (bloques): un mapa corto no se estira. */
const ANCHO = 16
const RELLENO = { bien: 'var(--color-bien-relleno)', mal: 'var(--color-mal-relleno)' }
const BOTON = 'min-h-11 rounded-2xl border border-zinc-200 bg-white px-2 text-base font-semibold text-zinc-800 disabled:text-zinc-400'

/**
 * TU MAPA (S61, P5.1): las partes como una escalera, cada una tan ancha como dura; en oro, el segundo en que llega el coro.
 *  - arriba: { nombre, pinta(ancho en bloques) } = una fila más, sobre las partes y con sus mismos anchos (la fuerza en la Caja, P5.2)
 *  - notas: [{ x: bloques, lista }] = sus números sobre las partes (tus notas en la Caja, P5.5)
 *  - filas: de arriba abajo · bpm: para los segundos (la Caja de ritmos)
 *  - mapa: [['I', 1], …] · cual: la elegida · estado: 'bien' | 'mal' | null · linea: ref de lo que suena · onElegir(i)
 */
export default function EscaleraMapa({ mapa, cual, estado, linea, onElegir, filas = AGREGAR, bpm, arriba = null, notas = null }) {
  const W = Math.max(ANCHO, total(mapa))
  const coro = llegaCoro(mapa, bpm)
  const primero = mapa.findIndex(([p]) => p === 'C')
  const pc = (x) => `${(100 * x) / W}%`
  return (
    <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3" data-tu-mapa={mapa.map(([p, n]) => p.repeat(n)).join('')}>
      {arriba && (
        <div className="flex gap-2">
          <span className="flex w-13 shrink-0 items-center text-sm font-semibold text-zinc-600">{arriba.nombre}</span>
          <div className="relative min-w-0 flex-1">{arriba.pinta(W)}</div>
        </div>
      )}
      {notas && (
        <div className="flex gap-2" aria-hidden="true">
          <span className="flex w-13 shrink-0 items-center text-sm font-semibold text-zinc-600">Notas</span>
          <div className="relative h-6 min-w-0 flex-1">
            {notas.map(({ x, lista }, i) => (
              <span
                key={i}
                data-pin={lista ? 'lista' : 'pendiente'}
                className={`absolute top-0 grid size-6 -translate-x-1/2 place-items-center rounded-full border-2 font-dato text-sm font-semibold ${lista ? 'border-zinc-300 bg-white text-zinc-500' : 'border-zinc-900 bg-zinc-900 text-white'}`}
                style={{ left: `clamp(12px, ${pc(x)}, calc(100% - 12px))`, zIndex: lista ? 1 : 2 }}
              >
                {i + 1}
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <div className="flex w-13 shrink-0 flex-col">
          {filas.map((p) => (
            <span key={p} className="flex h-7 items-center text-sm font-semibold text-zinc-600">
              {NOMBRE[p]}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1" style={{ height: `${filas.length * 1.75}rem` }}>
          {filas.map((p, i) => (
            <span key={p} className="absolute inset-x-0 h-6 rounded-md bg-zinc-100" style={{ top: `${i * 1.75 + 0.125}rem` }} />
          ))}
          {coro !== null && <span className="pointer-events-none absolute inset-y-0 z-10 w-0 border-l-2 border-dashed border-fijate" style={{ left: pc(antesDe(mapa, primero)) }} />}
          {mapa.map(([p, n], i) => {
            const elegida = i === cual
            return (
              <button
                key={i}
                type="button"
                disabled={!onElegir}
                onClick={() => onElegir(i)}
                aria-pressed={elegida}
                aria-label={`${NOMBRE[p]}, ${n * 4} compases`}
                data-bloque={i}
                className="absolute inset-y-0 touch-manipulation"
                style={{ left: pc(antesDe(mapa, i)), width: pc(n) }}
              >
                <motion.span
                  initial={false}
                  animate={{ y: `${filas.indexOf(p) * 1.75}rem` }}
                  transition={RESORTE.suave}
                  className={`absolute inset-x-px top-0.5 h-6 rounded-md ${elegida ? 'ring-2 ring-zinc-900 ring-offset-1 ring-offset-white' : ''}`}
                  style={{ background: RELLENO[estado] ?? (p === 'C' ? 'var(--color-produccion)' : 'color-mix(in srgb, var(--color-produccion) 45%, var(--color-zinc-200))') }}
                />
              </button>
            )
          })}
          <div className="pointer-events-none absolute inset-y-0 left-0" style={{ width: pc(total(mapa)) }}>
            <span ref={linea} className="absolute inset-y-0 z-20 w-0.5 rounded-full bg-sky-500 opacity-0" />
          </div>
        </div>
      </div>
      <p className="flex flex-wrap justify-between gap-x-3 text-base text-zinc-600">
        <span>
          {coro === null ? 'No hay coro' : 'El coro llega a '}
          {coro !== null && (
            <b className="font-dato font-medium tabular-nums text-fijate-tinta" data-llega>
              {reloj(coro)}
            </b>
          )}
        </span>
        <span>
          Dura{' '}
          <span className="font-dato font-medium tabular-nums text-zinc-900" data-dura>
            {reloj(dura(mapa, bpm))}
          </span>
        </span>
      </p>
    </div>
  )
}

/** Reproducir y lo que se le hace a la parte elegida. `onCambio(mapa, cual)`. Con `mapa: null`, solo reproducir. `junto`: lo que va al lado de reproducir, en su propio renglón (la Caja, P5.5). */
export function ControlesMapa({ mapa, cual, onCambio, sonando, onPlay, filas = AGREGAR, junto = null }) {
  const play = (
    <Pulsable data-panel-play aria-pressed={sonando} aria-label={sonando ? 'Parar' : 'Reproducir'} onClick={onPlay} className="grid size-11 place-items-center rounded-full">
      <IconoPlay sonando={sonando} />
    </Pulsable>
  )
  if (!mapa) return play
  const [p, n] = mapa[cual]
  const Mover = ({ que, nombre, children }) => {
    const queda = MOVER[que](mapa, cual)
    return (
      <Pulsable data-mover={que} disabled={!queda} aria-label={nombre} onClick={() => onCambio(queda.mapa, queda.cual)} className={BOTON}>
        {children}
      </Pulsable>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      {junto && (
        <div className="grid grid-cols-[2.75rem_1fr] items-start gap-2">
          {play}
          {junto}
        </div>
      )}
      <div className={`grid items-center gap-2 ${junto ? 'grid-cols-[3rem_1fr_3rem]' : 'grid-cols-[2.75rem_3rem_1fr_3rem]'}`}>
        {!junto && play}
        {Mover({ que: 'menos', nombre: 'Más corta', children: '−' })}
        <p className="text-center text-base text-zinc-600" aria-live="polite" data-elegida={p}>
          <b className="text-zinc-900">{NOMBRE[p]}</b> · <span className="font-dato tabular-nums">{n * 4}</span> compases
        </p>
        {Mover({ que: 'mas', nombre: 'Más larga', children: '+' })}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {Mover({ que: 'antes', children: 'Antes' })}
        {Mover({ que: 'despues', children: 'Después' })}
        {Mover({ que: 'quitar', children: 'Quitar' })}
      </div>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${filas.length}, minmax(0, 1fr))` }}>
        {filas.map((q) => {
          const queda = agregar(mapa, cual, q)
          return (
            <Pulsable key={q} data-agregar={q} disabled={!queda} aria-label={`Agregar ${NOMBRE[q].toLowerCase()}`} onClick={() => onCambio(queda.mapa, queda.cual)} className="min-h-11 rounded-xl bg-zinc-100 text-sm font-semibold text-zinc-700 disabled:text-zinc-400">
              +{NOMBRE[q]}
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}
