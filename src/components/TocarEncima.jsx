import { AnimatePresence, motion } from 'motion/react'
import { createPortal } from 'react-dom'
import { Note } from 'tonal'
import { vozMelodia } from '../audio/engine.js'
import { enAcorde, mostrarCifrado, mostrarEspera, notasDeCifrado } from '../theory/progresion.js'
import { Cerrar } from '../ui/Iconos.jsx'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO_PANEL } from '../ui/vidrio.js'
import { IconoPlay } from './BotonSonido.jsx'
import Piano from './Piano.jsx'

const TECLAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].flatMap((x) => [`${x}4`, `${x}5`])

/** Las teclas de los acordes (dos octavas) que se prenden: todas las que son del acorde. */
export const teclasDe = (acorde, espera) => (notasDeCifrado(acorde) ? TECLAS.filter((k) => enAcorde(acorde, k, espera)) : [])

/**
 * «TOCAR ENCIMA» (M3.1; propuesta aprobada: https://claude.ai/artifact/RFrKBxh3PUnRZkVFXUJH9o): un teclado que sube desde
 * abajo mientras la progresión del círculo da vueltas. Las teclas del acorde que suena van prendidas en turquesa y la que tocas
 * fuera de él, en oro. No graba ni califica. Suena con el sinte de la melodía, así soltar una tecla no corta el acorde.
 *  - acorde, sigue: el cifrado del compás que suena y el del siguiente ('' = silencio o parado) · espera: 'sus4' | 'sus2' mientras el acorde no llega (A3.3)
 *  - modo: el de los acordes (vaivenCirculo.js; A4.2): su nota del color, siempre en oro, y las teclas que no son suyas, en gris; las demás ya no se vuelven de oro
 */
export default function TocarEncima({ abierto, acorde, espera, sigue, modo, sonando, onPlay, onCerrar }) {
  const suena = (g) => modo && Note.chroma(modo.notas[(g - modo.casa + 7) % 7])
  const del = modo && new Set(modo.notas.map(Note.chroma))
  return createPortal(
    <AnimatePresence>
      {abierto && (
        <motion.section
          key="encima"
          aria-label="Tocar encima"
          data-encima={acorde || ''}
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          exit={{ y: '110%' }}
          transition={RESORTE.pantalla}
          className={`fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-2xl flex-col gap-3 rounded-t-3xl px-3 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] ${VIDRIO_PANEL}`}
        >
          <div className="flex items-center gap-3">
            <Pulsable onClick={onPlay} data-encima-play aria-pressed={sonando} aria-label={sonando ? 'Parar' : 'Reproducir'} className="grid size-12 shrink-0 place-items-center rounded-full">
              <IconoPlay sonando={sonando} />
            </Pulsable>
            <p className="flex min-w-0 flex-1 items-baseline justify-center gap-3 whitespace-nowrap font-titulo font-extrabold leading-none" aria-live="off">
              <span className="text-3xl text-melodia-tinta" data-encima-acorde>{mostrarEspera(acorde, espera) || '·'}</span>
              {sigue && <span className="truncate text-lg text-zinc-500" data-encima-sigue aria-label={`Sigue ${mostrarCifrado(sigue)}`}>{mostrarCifrado(sigue)}</span>}
            </p>
            <Pulsable onClick={onCerrar} data-encima-cerrar aria-label="Cerrar" className="grid size-12 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-700">
              <Cerrar className="size-5" />
            </Pulsable>
          </div>
          <Piano
            startOctave={4}
            octaves={2}
            todas
            compacto
            sinEstado
            tecladoArriba
            voz={vozMelodia}
            suaves={teclasDe(acorde, espera)}
            marcadas={modo ? TECLAS.filter((k) => Note.chroma(k) === suena(modo.color)) : []}
            apagadas={modo ? TECLAS.filter((k) => !del.has(Note.chroma(k))) : []}
            fuera={(nota) => (modo ? Note.chroma(nota) === suena(modo.color) : !enAcorde(acorde, nota, espera))}
          />
        </motion.section>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** Tres teclas de piano. */
export function IconoTeclas({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M9 12v7M15 12v7" />
      <path d="M7.5 5h3v7h-3zM13.5 5h3v7h-3z" fill="currentColor" stroke="none" />
    </svg>
  )
}
