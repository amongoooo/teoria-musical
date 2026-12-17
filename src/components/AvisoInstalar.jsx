import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import Pulsable from '../ui/Pulsable.jsx'
import { Bombilla, Cerrar } from '../ui/Iconos.jsx'

const CLAVE = 'teoria-musical:aviso-instalar:v1'

/** iPhone o iPad (los iPad nuevos dicen «Macintosh», pero tienen pantalla táctil). */
export function esIOS() {
  const ua = navigator.userAgent
  return /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
}

/** ¿Abierta desde la pantalla de inicio (instalada)? */
export const instalada = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true

function cerrado() {
  try {
    return localStorage.getItem(CLAVE) === '1'
  } catch {
    return false
  }
}

/**
 * Aviso de Inicio, solo en iPhone y iPad con la app abierta en Safari (sin instalar): Safari borra los datos de una
 * página tras 7 días sin abrirla, y con ellos el progreso. Instalada en la pantalla de inicio, no. Se cierra con ✕.
 */
export default function AvisoInstalar() {
  const [ver, setVer] = useState(() => esIOS() && !instalada() && !cerrado())
  const cerrar = () => {
    setVer(false)
    try {
      localStorage.setItem(CLAVE, '1')
    } catch {
      // Sin localStorage: vuelve a salir la próxima vez.
    }
  }
  return (
    <AnimatePresence initial={false}>
      {ver && (
        <motion.aside
          key="aviso"
          exit={{ opacity: 0, height: 0 }}
          className="flex items-start gap-3 rounded-3xl bg-fijate-suave py-3 pr-2 pl-4 text-fijate-tinta"
          data-aviso-instalar
        >
          <Bombilla className="mt-1 size-5 shrink-0" />
          <p className="flex-1 py-1 text-base leading-snug">
            <strong className="block font-semibold">Instálala para no perder tu progreso</strong>
            Compartir → «Agregar a inicio»
          </p>
          <Pulsable onClick={cerrar} aria-label="Cerrar aviso" className="grid size-11 shrink-0 place-items-center rounded-full">
            <Cerrar className="size-5" />
          </Pulsable>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
