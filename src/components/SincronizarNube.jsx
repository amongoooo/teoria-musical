import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { desconectar, limpiarCodigoNube, linkNube, sincronizar, sincronizarNuevo, useNube } from '../progress/nube.js'
import { navegar, rutas } from '../router.js'
import { RESORTE, SALTO, SUBE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { Bombilla, Check } from '../ui/Iconos.jsx'
import CodigoQR from './CodigoQR.jsx'
import { copiar } from '../ui/copiar.js'

/** «hace un momento», «hace 5 min», «hace 2 h», «hace 3 días». */
export function haceCuanto(ms, ahora = Date.now()) {
  const s = Math.max(0, (ahora - ms) / 1000)
  if (s < 60) return 'hace un momento'
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`
  const d = Math.floor(s / 86400)
  return d === 1 ? 'hace 1 día' : `hace ${d} días`
}

/** Cómo va la sincronización: ✓ verde, «Sincronizando…» o bombilla de oro. */
export function EstadoNube({ nube }) {
  const [, setTic] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTic((t) => t + 1), 30000)
    return () => clearInterval(id)
  }, [])
  const { fase, ultima } = nube
  if (fase === 'sin-red' || fase === 'error') {
    return (
      <p data-nube-estado={fase} className="flex items-start gap-2 rounded-2xl bg-fijate-suave px-4 py-3 text-base text-fijate-tinta" role="status">
        <Bombilla className="mt-0.5 size-5 shrink-0" />
        <span>{fase === 'sin-red' ? 'Sin internet: se guarda aquí y sube al volver.' : 'No se pudo llegar a la nube. Se intentará otra vez.'}</span>
      </p>
    )
  }
  const subiendo = fase === 'sincronizando' || !ultima
  return (
    <p data-nube-estado={subiendo ? 'sincronizando' : 'listo'} className="flex min-h-12 items-center gap-3 text-base" role="status">
      <motion.span
        key={subiendo ? 'sube' : 'listo'}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={RESORTE.pulsar}
        className={`grid size-8 shrink-0 place-items-center rounded-full ${subiendo ? 'bg-zinc-100 text-zinc-500' : 'bg-bien-relleno text-blanco'}`}
        aria-hidden
      >
        {subiendo ? (
          <motion.span
            className="size-3.5 rounded-full border-2 border-zinc-400 border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
          />
        ) : (
          <Check className="size-4.5" grosor={3} />
        )}
      </motion.span>
      <span className="flex flex-col leading-tight">
        <span className="font-semibold text-zinc-900">{subiendo ? 'Sincronizando…' : 'Sincronizado'}</span>
        {!subiendo && <span className="text-sm text-zinc-500">{haceCuanto(ultima)}</span>}
      </span>
    </p>
  )
}

/** Las 8 palabras del código, en fichas (para anotarlas). */
function Palabras({ codigo }) {
  return (
    <ol className="flex flex-wrap justify-center gap-1.5" aria-label="Tu código de 8 palabras" data-nube-codigo={codigo}>
      {codigo.split('-').map((p, i) => (
        <li key={i} className="rounded-full bg-zinc-100 px-3 py-1 font-dato text-base text-zinc-800">
          {p}
        </li>
      ))}
    </ol>
  )
}

/**
 * «Sincronizar» (arriba de «Tu progreso» en Configuración): el progreso se guarda solo en la nube y es el mismo en todos
 * los dispositivos con el mismo código (progress/nube.js). Sin cuenta.
 */
export default function SincronizarNube({ onCerrar }) {
  const nube = useNube()
  const [otro, setOtro] = useState(false)
  const [salir, setSalir] = useState(false)
  const [pegado, setPegado] = useState('')
  const [error, setError] = useState('')
  const [copiado, setCopiado] = useState(null)

  const empezar = () => sincronizarNuevo()

  const conectarPegado = () => {
    const limpio = limpiarCodigoNube(pegado)
    if (!limpio) {
      setError('Ese no es un código de 8 palabras. Cópialo otra vez del otro dispositivo.')
      return
    }
    onCerrar?.()
    navegar(rutas.nube(limpio))
  }

  const copiarLink = async () => {
    const ok = await copiar(linkNube(nube.codigo))
    setCopiado(ok)
    setTimeout(() => setCopiado(null), 2200)
  }

  if (!nube.codigo) {
    return (
      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 p-4" data-nube="sin-conectar">
        <p className="text-base leading-snug text-zinc-700">El mismo progreso en tu celular y tu computadora. Se guarda solo, sin cuenta.</p>
        <Pulsable
          onClick={empezar}
          disabled={nube.fase === 'sincronizando'}
          data-nube-accion="empezar"
          className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-60"
        >
          {nube.fase === 'sincronizando' ? 'Sincronizando…' : 'Sincronizar este dispositivo'}
        </Pulsable>
        <form
          className="flex flex-col gap-2 border-t border-zinc-200 pt-3"
          onSubmit={(e) => {
            e.preventDefault()
            conectarPegado()
          }}
        >
          <label htmlFor="codigo-nube" className="text-base font-semibold text-zinc-800">
            ¿Ya sincronizas otro dispositivo?
          </label>
          <div className="flex gap-2">
            <input
              id="codigo-nube"
              value={pegado}
              onChange={(e) => {
                setPegado(e.target.value)
                setError('')
              }}
              placeholder="Link o 8 palabras"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              className="min-h-12 min-w-0 flex-1 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none"
            />
            <Pulsable
              type="submit"
              disabled={!pegado.trim()}
              className="min-h-12 shrink-0 rounded-2xl bg-zinc-900 px-5 text-base font-semibold text-white disabled:bg-zinc-300 disabled:text-zinc-500"
            >
              Conectar
            </Pulsable>
          </div>
          <AnimatePresence initial={false}>
            {error && (
              <motion.p key="error" {...SUBE} exit={{ opacity: 0 }} className="flex items-start gap-2 rounded-2xl bg-fijate-suave px-4 py-3 text-base text-fijate-tinta" role="alert">
                <Bombilla className="mt-0.5 size-5 shrink-0" />
                <span>{error}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </form>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 p-4" data-nube="conectado">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <EstadoNube nube={nube} />
        </div>
        {(nube.fase === 'sin-red' || nube.fase === 'error') && (
          <Pulsable onClick={() => sincronizar()} className="min-h-11 shrink-0 rounded-2xl bg-zinc-100 px-4 text-base font-semibold text-zinc-800">
            Reintentar
          </Pulsable>
        )}
      </div>

      <Pulsable
        tipo="tarjeta"
        onClick={() => setOtro((v) => !v)}
        aria-expanded={otro}
        data-nube-accion="otro"
        className={`min-h-14 rounded-2xl text-lg font-semibold transition-colors duration-200 ${otro ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-800'}`}
      >
        Conectar otro dispositivo
      </Pulsable>

      <AnimatePresence initial={false}>
        {otro && (
          <motion.div key="otro" {...SUBE} exit={{ opacity: 0, y: 16 }} className="flex flex-col items-center gap-3 rounded-3xl border border-zinc-200 bg-white p-4">
            <CodigoQR texto={linkNube(nube.codigo)} etiqueta="Código QR para conectar otro dispositivo" className="w-full max-w-64" />
            <p className="text-center text-base text-zinc-600">Escanéalo con la cámara del otro dispositivo, o escribe ahí estas palabras:</p>
            <Palabras codigo={nube.codigo} />
            <Pulsable
              onClick={copiarLink}
              animate={copiado ? SALTO : { scale: 1 }}
              className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold ${copiado ? 'bg-bien-suave text-bien-tinta' : 'bg-zinc-100 text-zinc-800'}`}
            >
              {copiado && <Check className="size-5" />}
              <span aria-live="polite">{copiado === null ? 'Copiar link' : copiado ? 'Link copiado' : 'No se pudo'}</span>
            </Pulsable>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false} mode="wait">
        {salir ? (
          <motion.div key="salir" {...SUBE} exit={{ opacity: 0 }} className="flex flex-col gap-2 rounded-2xl bg-zinc-100 p-3">
            <p className="text-base text-zinc-700">Tu progreso se queda aquí y en la nube; solo deja de sincronizarse este dispositivo.</p>
            <div className="grid grid-cols-2 gap-2">
              <Pulsable onClick={() => setSalir(false)} className="min-h-12 rounded-2xl bg-white text-base font-semibold text-zinc-800">
                Seguir
              </Pulsable>
              <Pulsable
                onClick={() => {
                  desconectar()
                  setSalir(false)
                  setOtro(false)
                }}
                data-nube-accion="desconectar"
                className="min-h-12 rounded-2xl bg-zinc-900 text-base font-semibold text-white"
              >
                Dejar de sincronizar
              </Pulsable>
            </div>
          </motion.div>
        ) : (
          <motion.div key="boton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Pulsable onClick={() => setSalir(true)} className="min-h-11 w-full rounded-2xl text-base font-semibold text-zinc-500">
              Dejar de sincronizar aquí
            </Pulsable>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
