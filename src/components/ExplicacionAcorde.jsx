import { motion } from 'motion/react'
import { Note } from 'tonal'
import { reproducir } from '../audio/sonido.js'
import { codigoLeccion, getLeccion } from '../content/index.js'
import { marcarOrigenLeccion, navegar, rutas } from '../router.js'
import { explicarAcorde, letraNota } from '../theory/tocarAcordes.js'
import { oscuro, tinta } from '../ui/color.js'
import { Bombilla, Reproducir } from '../ui/Iconos.jsx'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import Rich from './Rich.jsx'

/**
 * «¿Por qué?» de «Toca el acorde» (pedido del usuario): la receta del acorde —sus notas apiladas con el salto entre
 * cada una (3.ª M, 3.ª m…)—, la idea en una línea, la tecla que no iba (en oro, con qué es desde la fundamental y la
 * que estaba a medio tono), escuchar el acorde y lo que armaste, y «Repasar en la A1.1» si el acorde tiene lección
 * (el ✕ de la lección vuelve al entrenador).
 * Props: pregunta (con `acorde` y `sonido`), tecla ('B4' o null), teclas (las que tocaste), acento, onCerrar.
 */
export default function ExplicacionAcorde({ pregunta, tecla, teclas = [], acento, onCerrar }) {
  const { acorde } = pregunta
  const e = explicarAcorde(acorde, tecla)
  const leccion = e.leccion && getLeccion(e.leccion)
  const armado = [...new Set(teclas)].sort((a, b) => Note.midi(a) - Note.midi(b))
  const repasar = () => {
    marcarOrigenLeccion(e.leccion, rutas.oido('tocar'))
    onCerrar()
    navegar(rutas.leccion(e.leccion))
  }

  return (
    <div className="flex flex-col gap-6" data-explicacion={acorde.simbolo}>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{e.nombre}</p>
        <h2 className="font-titulo text-3xl font-bold tracking-tight">
          Receta de <span style={{ color: tinta(acento) }}>{acorde.simbolo}</span>
        </h2>
      </div>

      {/* Las notas apiladas, de la fundamental hacia arriba, con el salto entre cada una. */}
      <div className="flex flex-wrap items-center gap-y-3" data-receta>
        {acorde.notas.map((n, i) => (
          <div key={n.nota} className="flex items-center">
            {i > 0 && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...RESORTE.suave, delay: 0.08 * i }}
                className="flex flex-col items-center px-1.5 font-dato text-xs font-medium leading-tight text-zinc-500"
                data-salto={e.saltos[i - 1]}
              >
                {e.saltos[i - 1]}
                <span aria-hidden className="text-base leading-none">→</span>
              </motion.span>
            )}
            <motion.span
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...RESORTE.pulsar, delay: 0.08 * i }}
              className="flex h-16 w-14 flex-col items-center justify-center rounded-2xl border-2 text-blanco"
              style={{ backgroundColor: oscuro(acento), borderColor: oscuro(acento) }}
            >
              <span className="font-titulo text-xl font-bold leading-none">{letraNota(n.nota)}</span>
              <span className="mt-1 font-dato text-xs leading-none opacity-85">{n.grado}</span>
            </motion.span>
          </div>
        ))}
      </div>

      <p className="text-lg leading-snug text-zinc-700">
        <Rich>{e.idea}</Rich>
      </p>

      {e.error && (
        <div className="flex gap-3 rounded-2xl border-2 border-fijate bg-fijate-suave p-4 text-fijate-tinta" data-error-acorde>
          <Bombilla className="mt-0.5 size-5 shrink-0" />
          <p className="text-base leading-snug">
            <Rich>{e.error}</Rich>
          </p>
        </div>
      )}

      <div className={`grid gap-2 ${armado.length ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <Pulsable
          onClick={() => reproducir(pregunta.sonido)}
          data-escuchar-acorde
          className="flex min-h-14 items-center justify-center gap-2 rounded-2xl px-3 text-base font-semibold text-blanco"
          style={{ backgroundColor: oscuro(acento) }}
        >
          <Reproducir className="size-5" /> {acorde.simbolo}
        </Pulsable>
        {armado.length > 0 && (
          <Pulsable
            onClick={() => reproducir({ notas: armado, modo: 'acorde', duracion: 1.8 })}
            data-escuchar-armado
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-zinc-200 bg-white px-3 text-base font-semibold text-zinc-800"
          >
            <Reproducir className="size-5" /> Lo tuyo
          </Pulsable>
        )}
      </div>

      {leccion && (
        <Pulsable
          onClick={repasar}
          data-repasar={e.leccion}
          className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-left"
        >
          <span className="flex flex-col">
            <span className="text-base font-semibold text-zinc-900">Repasar en la {codigoLeccion(e.leccion)}</span>
            <span className="text-sm text-zinc-500">{leccion.titulo}</span>
          </span>
          <span aria-hidden className="text-xl text-zinc-400">›</span>
        </Pulsable>
      )}
    </div>
  )
}
