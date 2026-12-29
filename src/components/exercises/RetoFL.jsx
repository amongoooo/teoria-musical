import { useState } from 'react'
import { getReto, guardarReto, useProgreso } from '../../progress/progreso.js'
import { leerFrase } from '../../progress/forma.js'
import { motion } from 'motion/react'
import { SALTO } from '../../ui/movimiento.js'
import { Check } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import Nota from '../pasos/Nota.jsx'
import Rich from '../Rich.jsx'

/**
 * "Reto en FL Studio": instrucciones paso a paso, casilla "Lo hice"
 * y una nota de reflexión. Se guarda en el progreso (retos[leccionId]).
 * Es opcional: se puede continuar la lección y hacerlo después.
 * Con `paso.sesiones: [{ titulo, texto }]` en vez de `pasos` (P5.5), cada sesión tiene su propio ✓, que se guarda (retos[id].sesiones), y el reto
 * queda hecho al marcar todas.
 */
export default function RetoFL({ paso, leccionId }) {
  useProgreso() // re-render cuando cambia el progreso
  const reto = getReto(leccionId) ?? {}
  const [marcados, setMarcados] = useState(() => new Set())
  const [nota, setNota] = useState(reto.nota ?? '')

  const alternar = (i) =>
    setMarcados((prev) => {
      const next = new Set(prev)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
        {paso.minutos && <span className="rounded-full bg-zinc-100 px-3 py-1.5 font-dato text-zinc-600">{paso.sesiones ? `${paso.sesiones.length} sesiones de ~${paso.minutos} min` : `~${paso.minutos} min`}</span>}
        {reto.hecho && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bien-suave py-1.5 pr-3 pl-2.5 text-bien-tinta">
            <Check className="size-4" /> Hecho
          </span>
        )}
      </div>

      {paso.objetivo && (
        <p className="text-lg leading-relaxed text-zinc-600">
          <span className="font-semibold text-zinc-900">Objetivo: </span>
          <Rich>{paso.objetivo}</Rich>
        </p>
      )}

      {paso.sesiones && <Sesiones sesiones={paso.sesiones} reto={reto} leccionId={leccionId} />}

      <ol className="flex flex-col gap-2 empty:hidden">
        {paso.pasos?.map((texto, i) => {
          const ok = marcados.has(i)
          return (
            <li key={i}>
              <Pulsable
                tipo="tarjeta"
                onClick={() => alternar(i)}
                aria-pressed={ok}
                className={`flex min-h-14 w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-base leading-relaxed transition-colors duration-200 ${
                  ok ? 'border-bien bg-bien-suave text-zinc-500' : 'border-zinc-200 bg-white text-zinc-700'
                }`}
              >
                <motion.span
                  aria-hidden
                  initial={false}
                  animate={ok ? SALTO : { scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors duration-200 ${
                    ok ? 'bg-bien-relleno text-blanco' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  {ok ? <Check className="size-4" grosor={3} /> : i + 1}
                </motion.span>
                <span>
                  <Rich>{texto}</Rich>
                </span>
              </Pulsable>
            </li>
          )
        })}
      </ol>

      {paso.consejo && <Nota titulo="Ojo">{paso.consejo}</Nota>}

      {paso.reflexion && (
        <label className="flex flex-col gap-2">
          <span className="text-base font-semibold text-zinc-800">{paso.reflexion}</span>
          <textarea
            value={nota}
            onChange={(e) => {
              setNota(e.target.value)
              guardarReto(leccionId, { nota: e.target.value })
            }}
            rows={3}
            placeholder="Escribe aquí tu reflexión (se guarda sola)"
            className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base outline-none focus:border-zinc-400"
          />
        </label>
      )}

      {!paso.sesiones && (
        <motion.div initial={false} animate={reto.hecho ? SALTO : { scale: 1 }} transition={{ duration: 0.35 }}>
          <Pulsable
            onClick={() => guardarReto(leccionId, { hecho: !reto.hecho })}
            aria-pressed={Boolean(reto.hecho)}
            className={`flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 px-5 text-lg font-semibold transition-colors duration-200 ${
              reto.hecho ? 'border-bien bg-bien-suave text-bien-tinta' : 'border-zinc-900 bg-white text-zinc-900'
            }`}
          >
            {reto.hecho && <Check className="size-5" />}
            {reto.hecho ? '¡Reto hecho!' : 'Lo hice'}
          </Pulsable>
        </motion.div>
      )}
      <p className="-mt-3 text-center text-sm text-zinc-500">{paso.sesiones ? 'Puedes continuar. Tus sesiones se quedan marcadas aquí.' : 'Puedes continuar y hacer el reto más tarde.'}</p>
    </div>
  )
}

/** Un proyecto en varias sesiones: una tarjeta por cada una, con su ✓. La que sigue va resaltada. */
function Sesiones({ sesiones, reto, leccionId }) {
  // Un reto que llegó hecho de otro dispositivo las trae todas.
  const hechas = sesiones.map((_, i) => Boolean(reto.sesiones ? reto.sesiones[i] : reto.hecho))
  const van = hechas.filter(Boolean).length
  const sigue = hechas.indexOf(false)
  const [frase] = useState(leerFrase)
  const alternar = (i) => {
    const nuevas = hechas.map((x, j) => (j === i ? !x : x))
    guardarReto(leccionId, { sesiones: nuevas, hecho: nuevas.every(Boolean) })
  }
  return (
    <section className="flex flex-col gap-3" data-sesiones={van}>
      {frase.trim() && <p className="text-xl font-bold leading-snug">«{frase.trim()}»</p>}
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {hechas.map((x, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full transition-colors duration-200 ${x ? 'bg-bien-relleno' : 'bg-zinc-200'}`} />
          ))}
        </div>
        <span className="font-dato text-sm font-medium text-zinc-600">
          {van} de {sesiones.length}
        </span>
      </div>
      <ol className="flex flex-col gap-2">
        {sesiones.map(({ titulo, texto }, i) => (
          <li key={titulo}>
            <Pulsable
              tipo="tarjeta"
              onClick={() => alternar(i)}
              aria-pressed={hechas[i]}
              data-sesion={i}
              className={`flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors duration-200 ${hechas[i] ? 'border-bien bg-bien-suave' : i === sigue ? 'border-zinc-900 bg-white' : 'border-zinc-200 bg-white'}`}
            >
              <motion.span
                aria-hidden
                initial={false}
                animate={hechas[i] ? SALTO : { scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`grid size-8 shrink-0 place-items-center rounded-full font-semibold ${hechas[i] ? 'bg-bien-relleno text-blanco' : 'bg-zinc-100 text-zinc-600'}`}
              >
                {hechas[i] ? <Check className="size-5" grosor={3} /> : i + 1}
              </motion.span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className={`text-lg font-bold leading-8 ${hechas[i] ? 'text-bien-tinta' : 'text-zinc-900'}`}>{titulo}</span>
                <span className="text-base leading-snug text-zinc-700">
                  <Rich>{texto}</Rich>
                </span>
              </span>
            </Pulsable>
          </li>
        ))}
      </ol>
    </section>
  )
}
