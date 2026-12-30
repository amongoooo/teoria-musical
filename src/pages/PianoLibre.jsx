import { motion } from 'motion/react'
import { useState } from 'react'
import { playNotes } from '../audio/engine.js'
import { tonalidad } from '../components/CirculoNodos.jsx'
import HojaAcorde from '../components/HojaAcorde.jsx'
import Piano from '../components/Piano.jsx'
import { useOpciones } from '../progress/opciones.js'
import { useProgreso } from '../progress/progreso.js'
import { ultimaTonalidad } from '../progress/circulo.js'
import { mostrarCifrado, notasDeCifrado } from '../theory/progresion.js'
import { oscuro, tinta } from '../ui/color.js'
import { Reproducir } from '../ui/Iconos.jsx'
import { RESORTE, itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { BotonInicio } from '../ui/Volver.jsx'

/** Color del Piano libre: Melodía (como su tarjetita en Herramientas). */
const COLOR = 'var(--color-melodia)'

/**
 * Piano libre (#/piano): antes iba al final de Inicio; ahora se abre desde su tarjetita en Herramientas.
 * Debajo, un acorde para escribir y tocar (pedido del usuario: «un botón para escuchar y otro para meter el acorde, igual
 * que la entrada del compás»): la misma hoja de la barra de acordes del círculo, con los 7 de la última tonalidad vista
 * en el círculo. Sus teclas quedan marcadas en el piano; «Escuchar» lo toca con su bajo y las señala. No se guarda.
 */
export default function PianoLibre() {
  const [acorde, setAcorde] = useState('')
  const [hoja, setHoja] = useState(false)
  const [senal, setSenal] = useState(null)
  const [t] = useState(() => tonalidad(ultimaTonalidad()))
  const { admin } = useOpciones()
  const progreso = useProgreso()
  const conPrestados = Boolean(progreso?.lecciones?.['8.3']?.completada || admin)
  const notas = notasDeCifrado(acorde)

  const escuchar = (norm = acorde) => {
    const c = notasDeCifrado(norm)
    if (!c) return
    playNotes([c.bajo, ...c.notas], { modo: 'acorde', duracion: 1.6, velocidad: 0.75 })
    setSenal((s) => ({ notas: c.notas, n: (s?.n ?? 0) + 1 }))
  }

  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-5 pt-4 pb-14 sm:pt-8" data-piano-libre>
      <motion.header variants={itemLista} className="flex items-center gap-3">
        <BotonInicio />
        <h1 className="font-titulo text-3xl font-bold tracking-tight">Piano libre</h1>
      </motion.header>
      <motion.div variants={itemLista}>
        <Piano tecladoArriba marcadas={notas?.notas ?? []} senalar={senal} />
      </motion.div>

      <motion.div variants={itemLista} className="grid grid-cols-2 gap-2" data-acorde-libre={acorde || ''}>
        <Pulsable
          tipo="tarjeta"
          onClick={() => setHoja(true)}
          data-meter-acorde
          aria-label={acorde ? `Acorde ${mostrarCifrado(acorde)}: cambiarlo` : 'Escribir un acorde'}
          className="flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 border-zinc-200 bg-white px-3"
        >
          <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Acorde</span>
          <motion.span
            key={acorde || 'vacio'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={RESORTE.suave}
            className="font-titulo text-2xl font-extrabold leading-tight"
            style={{ color: acorde ? tinta(COLOR) : 'var(--color-zinc-400)' }}
          >
            {acorde ? mostrarCifrado(acorde) : '+'}
          </motion.span>
        </Pulsable>
        <Pulsable
          onClick={() => (acorde ? escuchar() : setHoja(true))}
          data-escuchar-acorde
          className="flex min-h-16 items-center justify-center gap-2.5 rounded-2xl px-4 text-lg font-bold text-blanco"
          style={{ backgroundColor: oscuro(COLOR) }}
        >
          <Reproducir className="size-5" />
          Escuchar
        </Pulsable>
      </motion.div>

      <HojaAcorde
        abierta={hoja}
        acorde={acorde}
        t={t}
        color={COLOR}
        conPrestados={conPrestados}
        onCambiar={(norm) => {
          setAcorde(norm)
          escuchar(norm)
        }}
        onCerrar={() => setHoja(false)}
      />
    </motion.main>
  )
}
