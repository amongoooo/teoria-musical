import { motion } from 'motion/react'
import { Check } from '../../ui/Iconos.jsx'
import { POP } from '../../ui/movimiento.js'

/** Las casillas de lo que falta escuchar (S19, S20): contorno → verde lleno con ✓ y POP. `columnas`: 3, salvo nombres muy cortos. */
export default function CasillasZona({ zonas, oidas, columnas = 3 }) {
  return (
    <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))` }} aria-label="Lo que falta escuchar">
      {zonas.map((z, i) => {
        const ok = oidas.includes(i)
        return (
          <li key={z.nombre}>
            <motion.div
              initial={false}
              animate={ok ? POP : { scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              data-zona-efecto={z.nombre}
              data-oida={ok || undefined}
              className={`flex min-h-12 items-center justify-center gap-1 rounded-2xl border-2 px-1 text-center text-base font-semibold leading-tight transition-colors duration-200 ${ok ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-200 bg-white text-zinc-700'}`}
            >
              {ok && <Check className="size-4 shrink-0" />}
              {z.nombre}
            </motion.div>
          </li>
        )
      })}
    </ul>
  )
}
