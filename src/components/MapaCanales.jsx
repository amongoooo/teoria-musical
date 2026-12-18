import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { pararProgramado } from '../audio/engine.js'
import { reproducir } from '../audio/sonido.js'
import { SONIDOS_MEZCLA, SONIDO_MEZCLA, encimadas } from '../theory/frecuencias.js'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'

const F0 = 25
const F1 = 16000
const x = (hz) => (Math.log(hz / F0) / Math.log(F1 / F0)) * 100

/**
 * MAPA DE CANALES (P2.3, paso `texto` con `canales`; L14): cada sonido de la mezcla en una fila, con la FRANJA de
 * frecuencias donde vive sobre el mismo eje (de grave a agudo, como el mapa de bandas de la P2.2). Tocar un sonido lo
 * hace sonar SOLO (su canal en solo, audio/canales.js) y en oro sale dónde choca con los demás.
 * canales: { fuente: sonido (beatMezcla de theory/frecuencias.js), lista?: ['bombo', '808', …], inicial?: '808' }
 */
export default function MapaCanales({ canales }) {
  const lista = (canales.lista ?? SONIDOS_MEZCLA.map((s) => s.id)).map((id) => SONIDO_MEZCLA[id])
  const [elegido, setElegido] = useState(canales.inicial ?? null)
  const [sonando, setSonando] = useState(null) // id | 'todo' | null
  useEffect(() => () => pararProgramado(), [])

  const tocar = (id) => {
    if (id !== 'todo') setElegido(id)
    if (sonando === id) {
      pararProgramado()
      return
    }
    setSonando(id)
    reproducir({ ...canales.fuente, ...(id === 'todo' ? {} : { solo: [id] }) }, { alParar: () => setSonando((s) => (s === id ? null : s)) })
  }

  const sel = elegido ? SONIDO_MEZCLA[elegido] : null
  return (
    <section data-mapa-canales className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {lista.map((s) => {
          const choques = sel && sel.id !== s.id ? encimadas(sel, s) : []
          const suena = sonando === s.id
          return (
            <li key={s.id}>
              <Pulsable
                tipo="tarjeta"
                onClick={() => tocar(s.id)}
                data-canal-mapa={s.id}
                data-suena={suena || undefined}
                data-choca={choques.length ? 'si' : undefined}
                aria-pressed={suena}
                aria-label={`${s.nombre}: escucharlo solo${choques.length ? `; choca con ${sel.nombre}` : ''}`}
                className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 bg-white px-3 py-2 text-left transition-shadow duration-200 ${
                  suena ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''
                }`}
                style={{ borderColor: elegido === s.id ? s.color : 'var(--color-zinc-200)' }}
              >
                <span className="w-[4.5rem] shrink-0 font-titulo text-base font-bold leading-tight text-zinc-900">{s.nombre}</span>
                <span className="relative h-5 min-w-0 flex-1 rounded-full bg-zinc-100" aria-hidden>
                  {s.franjas.map(([a, b]) => (
                    <motion.span
                      key={a}
                      className="absolute inset-y-0 rounded-full"
                      style={{ left: `${x(a)}%`, width: `${x(b) - x(a)}%`, background: s.color }}
                      animate={{ opacity: sel && sel.id !== s.id && !choques.length ? 0.35 : 1 }}
                      transition={{ duration: 0.2 }}
                    />
                  ))}
                  {choques.map(([a, b]) => (
                    <motion.span
                      key={`oro-${a}`}
                      data-choque
                      className="absolute -inset-y-0.5 rounded-full border-2 border-white dark:border-zinc-900"
                      style={{ left: `${x(a)}%`, width: `${x(b) - x(a)}%`, background: 'var(--color-fijate)' }}
                      initial={{ scaleX: 0.4, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      transition={RESORTE.suave}
                    />
                  ))}
                </span>
              </Pulsable>
            </li>
          )
        })}
      </ul>
      {/* El eje: las mismas posiciones que las franjas (la pista empieza tras el nombre). */}
      <div className="flex gap-3 px-3" aria-hidden>
        <span className="w-[4.5rem] shrink-0 pl-[2px]" />
        <span className="relative h-4 flex-1 font-dato text-xs text-zinc-500">
          {[
            [50, '50'],
            [200, '200'],
            [1000, '1k'],
            [5000, '5k'],
          ].map(([hz, t]) => (
            <span key={hz} className="absolute -translate-x-1/2" style={{ left: `${x(hz)}%` }}>
              {t}
            </span>
          ))}
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {sel && (
          <motion.p
            key={sel.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={RESORTE.suave}
            data-papel-canal={sel.id}
            className="rounded-2xl px-4 py-3 text-base leading-snug text-zinc-700"
            style={{ background: `color-mix(in oklab, ${sel.color} 14%, var(--color-white))` }}
          >
            <strong className="font-semibold text-zinc-900">{sel.nombre}:</strong> {sel.papel}
          </motion.p>
        )}
      </AnimatePresence>

      <Pulsable
        onClick={() => tocar('todo')}
        data-canal-todo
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
