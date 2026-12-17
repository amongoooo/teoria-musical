import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { pararProgramado } from '../audio/engine.js'
import { reproducir } from '../audio/sonido.js'
import { BANDAS, BANDA, efectosBanda, rangoBanda } from '../theory/frecuencias.js'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'

/**
 * MAPA DE BANDAS (P2.2, paso `texto` con `bandas`): las 6 bandas de frecuencia (Sub, Graves, Barro, Medios, Presencia,
 * Aire) en una tira del grave al agudo y en tarjetas con su rango en Hz. Tocar una banda hace sonar la fuente SOLO en esa
 * banda (por un pasa-banda) y debajo sale para qué sirve; «Todo junto» la deja sonar entera.
 * bandas: { fuente: sonido (un beat con `groove`), inicial?: 'barro' }
 */
export default function MapaBandas({ bandas }) {
  const [sonando, setSonando] = useState(null) // id de banda | 'todo' | null
  const [vista, setVista] = useState(bandas.inicial ?? null)
  useEffect(() => () => pararProgramado(), [])

  const tocar = (id) => {
    const b = BANDA[id]
    if (b) setVista(id)
    if (sonando === id) {
      pararProgramado()
      return
    }
    const sonido = b ? { ...bandas.fuente, efectos: efectosBanda(b) } : bandas.fuente
    setSonando(id)
    reproducir(sonido, { alParar: () => setSonando((s) => (s === id ? null : s)) })
  }

  const elegida = vista ? BANDA[vista] : null
  return (
    <section data-mapa-bandas className="flex flex-col gap-3">
      {/* La tira: el espectro de grave a agudo; la banda que suena se ilumina. */}
      <div aria-hidden className="flex flex-col gap-1">
        <div className="flex h-3 overflow-hidden rounded-full">
          {BANDAS.map((b) => (
            <motion.span
              key={b.id}
              className="h-full flex-1"
              style={{ background: b.color }}
              animate={{ opacity: sonando && sonando !== 'todo' && sonando !== b.id ? 0.25 : 1 }}
              transition={{ duration: 0.2 }}
            />
          ))}
        </div>
        <div className="flex justify-between font-dato text-xs text-zinc-500">
          <span>20 Hz · grave</span>
          <span>agudo · 20 kHz</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {BANDAS.map((b) => {
          const suena = sonando === b.id
          return (
            <Pulsable
              key={b.id}
              tipo="tarjeta"
              onClick={() => tocar(b.id)}
              data-banda={b.id}
              data-suena={suena || undefined}
              aria-pressed={suena}
              aria-label={`${b.nombre}, ${rangoBanda(b)} Hz: escucharla sola`}
              className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 bg-white px-3 py-2 text-left transition-shadow duration-200 ${
                suena ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''
              }`}
              style={{ borderColor: vista === b.id ? b.color : 'var(--color-zinc-200)' }}
            >
              <span className="h-10 w-2.5 shrink-0 rounded-full" style={{ background: b.color }} />
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="font-titulo text-lg font-bold text-zinc-900">{b.nombre}</span>
                <span className="whitespace-nowrap font-dato text-sm text-zinc-500">{rangoBanda(b)} Hz</span>
              </span>
            </Pulsable>
          )
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {elegida && (
          <motion.p
            key={elegida.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={RESORTE.suave}
            data-rol-banda={elegida.id}
            className="rounded-2xl px-4 py-3 text-base leading-snug text-zinc-700"
            style={{ background: `color-mix(in oklab, ${elegida.color} 14%, var(--color-white))` }}
          >
            <strong className="font-semibold text-zinc-900">{elegida.nombre}:</strong> {elegida.rol}
          </motion.p>
        )}
      </AnimatePresence>

      <Pulsable
        onClick={() => tocar('todo')}
        data-banda-todo
        aria-pressed={sonando === 'todo'}
        className={`flex min-h-12 items-center gap-3 self-start rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
          sonando === 'todo' ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
        }`}
      >
        <IconoPlay sonando={sonando === 'todo'} />
        Todo junto
      </Pulsable>
    </section>
  )
}
