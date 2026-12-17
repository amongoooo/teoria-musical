import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { leerCodigoCamino, limpiarCodigoCamino, linkCodigoCamino } from '../progress/codigoCamino.js'
import { navegar, rutas } from '../router.js'
import { RESORTE, SALTO, SUBE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { Bombilla, Check } from '../ui/Iconos.jsx'
import { copiar } from '../ui/copiar.js'
import CodigoQR from './CodigoQR.jsx'
import { useCodigoCamino } from './useCodigoCamino.js'

/** Qué dice el error de un código mal escrito. */
export const ERROR_CODIGO = {
  formato: 'Ese no parece un código. Cópialo otra vez del otro dispositivo.',
  revisa: 'Una letra no cuadra. Revisa el código: los números 0 y 1 se confunden con O e I.',
  version: 'Ese código es de una versión más nueva de la app. Recarga la página para actualizarla.',
}

/**
 * Sección «Tu progreso» de Opciones: el CÓDIGO DE TU CAMINO (progress/codigoCamino.js), corto para escribirlo a mano en
 * otro dispositivo y abrir ahí las mismas lecciones, metas y retos. Copiar · Compartir link (#/camino/CÓDIGO) · QR ·
 * escribir el de otro dispositivo.
 */
export default function TuProgreso({ onCerrar }) {
  const { codigo, cuenta } = useCodigoCamino()
  const [aviso, setAviso] = useState(null) // { id, texto, ok }
  const [verQR, setVerQR] = useState(false)
  const [pegado, setPegado] = useState('')
  const [error, setError] = useState('')
  const reloj = useRef(null)
  const refError = useRef(null)
  useEffect(() => () => clearTimeout(reloj.current), [])
  useEffect(() => {
    if (error) requestAnimationFrame(() => refError.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  }, [error])

  const link = linkCodigoCamino(codigo)
  const nada = !cuenta.lecciones && !cuenta.metas && !cuenta.retos

  const avisar = (id, texto, ok = true) => {
    setAviso({ id, texto, ok })
    clearTimeout(reloj.current)
    reloj.current = setTimeout(() => setAviso(null), 2200)
  }

  const copiarCodigo = async () => {
    const ok = await copiar(codigo)
    avisar('codigo', ok ? '¡Copiado!' : 'No se pudo', ok)
  }

  const compartir = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Mi camino · Teoría Musical', text: `Mi código: ${codigo}`, url: link })
        return
      } catch (e) {
        if (e?.name === 'AbortError') return
      }
    }
    const ok = await copiar(link)
    avisar('link', ok ? 'Link copiado' : 'No se pudo', ok)
  }

  const abrir = () => {
    const limpio = limpiarCodigoCamino(pegado)
    try {
      leerCodigoCamino(limpio)
    } catch (e) {
      setError(ERROR_CODIGO[e.message] ?? ERROR_CODIGO.formato)
      return
    }
    onCerrar?.()
    navegar(rutas.camino(limpio))
  }

  const acciones = [
    { id: 'codigo', nombre: 'Copiar', onClick: copiarCodigo },
    { id: 'link', nombre: 'Compartir link', onClick: compartir },
    { id: 'qr', nombre: 'Código QR', onClick: () => setVerQR((v) => !v), activo: verQR },
  ]

  return (
    <section className="flex flex-col gap-2.5" aria-labelledby="opciones-progreso">
      <h3 id="opciones-progreso" className="px-1 text-sm font-semibold uppercase tracking-wider text-zinc-500">
        Tu progreso
      </h3>
      {/* Tarjeta como los grupos de Opciones (Grupo en Opciones.jsx). */}
      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 p-4">
        <p className="text-base leading-snug text-zinc-700">Escribe este código en tu otro dispositivo y se abre el mismo camino.</p>

        {nada ? (
          <p className="rounded-2xl bg-zinc-100 px-4 py-4 text-center text-base text-zinc-500" data-codigo-camino="">
            Aún no hay nada que pasar: termina tu primera lección.
          </p>
        ) : (
          <>
            <div className="flex flex-col items-center gap-1 rounded-2xl bg-zinc-100 px-3 py-4">
              <motion.p
                key={codigo}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={RESORTE.suave}
                data-codigo-camino={codigo}
                className="flex flex-wrap justify-center font-dato text-2xl font-medium tracking-wider text-zinc-900"
                aria-label={`Tu código: ${codigo.split('').join(' ')}`}
              >
                {/* Parte de renglón solo entre grupos de 4. */}
                {codigo.split('-').map((g, i) => (
                  <span key={i} className="whitespace-nowrap">
                    {i > 0 && '-'}
                    {g}
                  </span>
                ))}
              </motion.p>
              <p className="font-dato text-sm text-zinc-500" data-cuenta-camino>
                {[
                  `${cuenta.lecciones} ${cuenta.lecciones === 1 ? 'lección' : 'lecciones'}`,
                  `${cuenta.metas} ${cuenta.metas === 1 ? 'meta' : 'metas'}`,
                  `${cuenta.retos} ${cuenta.retos === 1 ? 'reto' : 'retos'}`,
                ].join(' · ')}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {acciones.map(({ id, nombre, onClick, activo }) => {
                const hecho = aviso?.id === id
                return (
                  <Pulsable
                    key={id}
                    tipo="tarjeta"
                    onClick={onClick}
                    aria-expanded={id === 'qr' ? verQR : undefined}
                    animate={hecho ? SALTO : { scale: 1 }}
                    data-accion-progreso={id}
                    className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-center text-base leading-tight font-semibold transition-colors duration-200 ${
                      activo ? 'bg-zinc-900 text-white' : hecho && aviso.ok ? 'bg-bien-suave text-bien-tinta' : hecho ? 'bg-fijate-suave text-fijate-tinta' : 'bg-zinc-100 text-zinc-800'
                    }`}
                  >
                    {hecho && aviso.ok && <Check className="size-6" />}
                    <span aria-live="polite">{hecho ? aviso.texto : nombre}</span>
                  </Pulsable>
                )
              })}
            </div>
          </>
        )}

        <AnimatePresence initial={false}>
          {verQR && !nada && (
            <motion.div key="qr" {...SUBE} exit={{ opacity: 0, y: 16 }} className="flex flex-col items-center gap-3 rounded-3xl border border-zinc-200 bg-white p-4">
              <CodigoQR texto={link} etiqueta="Código QR con el link de tu camino" className="w-full max-w-64" />
              <p className="text-center text-base text-zinc-600">Escanéalo con la cámara del otro dispositivo.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          className="flex flex-col gap-2 border-t border-zinc-200 pt-3"
          onSubmit={(e) => {
            e.preventDefault()
            abrir()
          }}
        >
          <label htmlFor="codigo-progreso" className="text-base font-semibold text-zinc-800">
            ¿Tienes el código de otro dispositivo?
          </label>
          <div className="flex gap-2">
            <input
              id="codigo-progreso"
              value={pegado}
              onChange={(e) => {
                setPegado(e.target.value)
                setError('')
              }}
              placeholder="0SD3-…"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="min-h-12 min-w-0 flex-1 rounded-2xl border-2 border-zinc-200 bg-white px-4 font-dato text-base tracking-wider text-zinc-900 uppercase placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none"
            />
            <Pulsable
              type="submit"
              disabled={!pegado.trim()}
              className="min-h-12 shrink-0 rounded-2xl bg-zinc-900 px-5 text-base font-semibold text-white disabled:bg-zinc-300 disabled:text-zinc-500"
            >
              Abrir
            </Pulsable>
          </div>
          <AnimatePresence initial={false}>
            {error && (
              <motion.p ref={refError} key="error" {...SUBE} exit={{ opacity: 0 }} transition={RESORTE.suave} className="flex items-start gap-2 rounded-2xl bg-fijate-suave px-4 py-3 text-base text-fijate-tinta" role="alert">
                <Bombilla className="mt-0.5 size-5 shrink-0" />
                <span>{error}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </form>
      </div>
    </section>
  )
}
