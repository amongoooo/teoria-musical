import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { conectar, limpiarCodigoNube, nubeDisponible, useNube } from '../progress/nube.js'
import { datosActuales, resumen } from '../progress/sincronizar.js'
import { rutas } from '../router.js'
import { SUBE, itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { BotonInicio } from '../ui/Volver.jsx'
import { Bombilla, Check } from '../ui/Iconos.jsx'
import { Resumen } from './Importar.jsx'

/**
 * #/nube/CÓDIGO (el link o el QR de «Conectar otro dispositivo»): este dispositivo empieza a sincronizar con ese código.
 * Siempre COMBINA el progreso de aquí con el de la nube (no se borra nada).
 */
export default function ConectarNube({ codigo }) {
  const nube = useNube()
  const limpio = limpiarCodigoNube(codigo)
  const [fase, setFase] = useState('pregunta') // pregunta | conectando | hecho | fallo
  const [despues, setDespues] = useState(null)
  const yaEste = nube.codigo === limpio && fase === 'pregunta'
  const otroCodigo = nube.codigo && nube.codigo !== limpio

  const unir = async () => {
    setFase('conectando')
    const ok = await conectar(limpio)
    if (ok) {
      setDespues(resumen({ ...datosActuales(), c: {} }))
      setFase('hecho')
    } else setFase('fallo')
  }

  const invalido = !nubeDisponible() || !limpio
  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-8 px-5 py-10 sm:py-16">
      <motion.div variants={itemLista}>
        <BotonInicio />
      </motion.div>

      <motion.header variants={itemLista} className="flex flex-col gap-3">
        <h1 className="font-titulo text-3xl font-bold tracking-tight sm:text-5xl">Sincronizar este dispositivo</h1>
        <p className="text-lg leading-relaxed text-zinc-600">
          {fase === 'hecho'
            ? 'Listo: desde ahora tu progreso se guarda solo y es el mismo en tus dispositivos.'
            : 'Tu progreso de aquí se junta con el de tus otros dispositivos. No se borra nada.'}
        </p>
      </motion.header>

      <motion.div variants={itemLista} className="flex flex-col gap-6">
        <AnimatePresence mode="wait" initial={false}>
          {invalido ? (
            <motion.div key="invalido" {...SUBE} exit={{ opacity: 0 }} className="flex flex-col gap-4">
              <Aviso titulo="Este link no sirve">
                {nubeDisponible()
                  ? 'Le faltan palabras o se cortó al copiarlo. Vuelve a abrirlo desde Configuración › Tu progreso › Conectar otro dispositivo.'
                  : 'Esta versión de la app aún no tiene la nube.'}
              </Aviso>
              <IrInicio />
            </motion.div>
          ) : yaEste ? (
            <motion.div key="ya" {...SUBE} exit={{ opacity: 0 }} className="flex flex-col gap-6">
              <Listo />
              <p className="text-lg text-zinc-700">Este dispositivo ya se sincroniza con este código.</p>
              <IrInicio />
            </motion.div>
          ) : fase === 'hecho' ? (
            <motion.div key="hecho" {...SUBE} className="flex flex-col gap-6">
              <Listo />
              <Resumen titulo="Ahora tienes" r={despues} celebrar />
              <IrInicio />
            </motion.div>
          ) : (
            <motion.div key="pregunta" {...SUBE} exit={{ opacity: 0, x: -24 }} className="flex flex-col gap-4">
              {otroCodigo && <Aviso titulo="Ya sincronizas con otro código">Este dispositivo pasará a usar este. Tu progreso se junta igual.</Aviso>}
              {fase === 'fallo' && <Aviso titulo="No se pudo llegar a la nube">Revisa tu internet y vuelve a intentarlo.</Aviso>}
              <Pulsable
                data-foco
                onClick={unir}
                disabled={fase === 'conectando'}
                data-nube-accion="conectar"
                className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-60"
              >
                {fase === 'conectando' ? 'Sincronizando…' : fase === 'fallo' ? 'Intentar otra vez' : 'Sincronizar'}
              </Pulsable>
              <Pulsable href={rutas.inicio()} className="grid min-h-14 place-items-center rounded-2xl border-2 border-zinc-200 bg-white text-lg font-semibold text-zinc-800">
                Ahora no
              </Pulsable>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.main>
  )
}

function Aviso({ titulo, children }) {
  return (
    <div role="alert" className="flex flex-col gap-1 rounded-3xl bg-fijate-suave p-5 text-fijate-tinta">
      <p className="flex items-center gap-2 text-lg font-semibold">
        <Bombilla className="size-5" />
        {titulo}
      </p>
      <p className="text-base">{children}</p>
    </div>
  )
}

function Listo() {
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 16 }}
      className="grid size-16 place-items-center rounded-full bg-bien-relleno text-blanco"
      aria-hidden
    >
      <Check className="size-8" grosor={3} />
    </motion.div>
  )
}

function IrInicio() {
  return (
    <Pulsable href={rutas.inicio()} className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
      Ir al inicio
    </Pulsable>
  )
}
