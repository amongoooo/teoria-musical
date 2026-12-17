import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { codigoLeccion } from '../content/index.js'
import { leerCodigoCamino, limpiarCodigoCamino } from '../progress/codigoCamino.js'
import { abrirCamino, useProgreso } from '../progress/progreso.js'
import { rutas } from '../router.js'
import { RESORTE, SALTO, SUBE, itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { BotonInicio } from '../ui/Volver.jsx'
import { Bombilla, Check } from '../ui/Iconos.jsx'
import { ERROR_CODIGO } from '../components/TuProgreso.jsx'

/**
 * #/camino/CÓDIGO (el link, el QR o el código escrito en Configuración › Tu progreso): enseña qué abre el código de otro
 * dispositivo y lo suma a este (progress/progreso.js → abrirCamino). Nunca quita nada.
 */
export default function AbrirCamino({ codigo }) {
  const progreso = useProgreso()
  const leido = useMemo(() => {
    try {
      return { datos: leerCodigoCamino(codigo) }
    } catch (e) {
      return { error: e.message }
    }
  }, [codigo])
  const [nuevas, setNuevas] = useState(null)

  // Lo que el código trae y aquí aún no está (antes de abrirlo).
  const faltan = useMemo(() => {
    if (!leido.datos) return null
    const { lecciones, metas, retos } = leido.datos
    return {
      lecciones: lecciones.filter((id) => !progreso.lecciones[id]?.completada),
      metas: metas.filter((k) => !progreso.metas?.[k]),
      retos: retos.filter((id) => !progreso.retos[id]?.hecho),
    }
    // Solo al leer el código: al abrirlo, el progreso cambia y la lista se queda como estaba.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leido])

  const abrir = () => setNuevas(abrirCamino(leido.datos))
  const hayNuevo = faltan && faltan.lecciones.length + faltan.retos.length + faltan.metas.length > 0

  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-8 px-5 py-10 sm:py-16">
      <motion.div variants={itemLista}>
        <BotonInicio />
      </motion.div>

      <motion.header variants={itemLista} className="flex flex-col gap-3">
        <h1 className="font-titulo text-3xl font-bold tracking-tight sm:text-5xl">Abrir tu camino</h1>
        <p className="font-dato text-lg tracking-wider text-zinc-600 break-all">{limpiarCodigoCamino(codigo) || codigo}</p>
      </motion.header>

      <motion.div variants={itemLista} className="flex flex-col gap-6">
        <AnimatePresence mode="wait" initial={false}>
          {leido.error ? (
            <motion.div key="error" {...SUBE} exit={{ opacity: 0 }} className="flex flex-col gap-4">
              <div role="alert" className="flex flex-col gap-1 rounded-3xl bg-fijate-suave p-5 text-fijate-tinta">
                <p className="flex items-center gap-2 text-lg font-semibold">
                  <Bombilla className="size-5" />
                  No se pudo leer este código
                </p>
                <p className="text-base">{ERROR_CODIGO[leido.error] ?? ERROR_CODIGO.formato}</p>
              </div>
              <Pulsable href={rutas.configuracion()} className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
                Escribirlo otra vez
              </Pulsable>
            </motion.div>
          ) : nuevas ? (
            <motion.div key="hecho" {...SUBE} className="flex flex-col gap-6">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 16 }}
                className="grid size-16 place-items-center rounded-full bg-bien-relleno text-blanco"
                aria-hidden
              >
                <Check className="size-8" grosor={3} />
              </motion.div>
              <Cuenta titulo="Se abrió" c={nuevas} celebrar />
              <Pulsable href={rutas.inicio()} className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
                Ir al inicio
              </Pulsable>
            </motion.div>
          ) : hayNuevo ? (
            <motion.div key="pregunta" {...SUBE} exit={{ opacity: 0, x: -24 }} className="flex flex-col gap-6">
              <Cuenta titulo="Abre aquí" c={{ lecciones: faltan.lecciones.length, metas: faltan.metas.length, retos: faltan.retos.length }} />
              {faltan.lecciones.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label="Lecciones que se abren">
                  {faltan.lecciones.map((id) => (
                    <li key={id} className="rounded-full bg-zinc-100 px-3 py-1 font-dato text-sm text-zinc-700">
                      {codigoLeccion(id)}
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-col gap-3">
                <Pulsable data-foco onClick={abrir} data-accion="abrir-camino" className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
                  Abrir
                </Pulsable>
                <Pulsable href={rutas.inicio()} className="grid min-h-14 place-items-center rounded-2xl border-2 border-zinc-200 bg-white text-lg font-semibold text-zinc-800">
                  Ahora no
                </Pulsable>
              </div>
            </motion.div>
          ) : (
            <motion.div key="nada" {...SUBE} exit={{ opacity: 0 }} className="flex flex-col gap-6">
              <p className="flex items-center gap-3 text-lg text-zinc-700">
                <span className="grid size-8 place-items-center rounded-full bg-bien-relleno text-blanco" aria-hidden>
                  <Check className="size-4.5" grosor={3} />
                </span>
                Aquí ya tienes todo lo de este código.
              </p>
              <Pulsable href={rutas.inicio()} className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
                Ir al inicio
              </Pulsable>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.main>
  )
}

function Cuenta({ titulo, c, celebrar = false }) {
  const filas = [
    { nombre: 'Lecciones', valor: c.lecciones },
    { nombre: 'Metas de rutas', valor: c.metas },
    { nombre: 'Retos', valor: c.retos },
  ]
  return (
    <section className="flex flex-col gap-3" aria-label={titulo}>
      <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{titulo}</h2>
      <ul className="flex flex-col divide-y divide-zinc-200 rounded-3xl border border-zinc-200 bg-white">
        {filas.map((f, i) => (
          <li key={f.nombre} className="flex min-h-14 items-center justify-between gap-4 px-5">
            <span className="text-lg text-zinc-700">{f.nombre}</span>
            <motion.span
              className="font-dato text-2xl font-medium tabular-nums text-zinc-900"
              animate={celebrar && f.valor > 0 ? SALTO : { scale: 1 }}
              transition={{ ...RESORTE.pulsar, delay: 0.25 + i * 0.06 }}
            >
              {f.valor}
            </motion.span>
          </li>
        ))}
      </ul>
    </section>
  )
}
