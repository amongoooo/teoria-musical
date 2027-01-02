import { LayoutGroup, motion } from 'motion/react'
import { navegar, rutas } from '../router.js'
import { RESORTE } from '../ui/movimiento.js'
import { VIDRIO } from '../ui/vidrio.js'

const VISTAS = [
  { id: 'bingo', texto: 'Bingo', href: rutas.bingo() },
  { id: 'jarron', texto: 'Jarrón', href: rutas.jarron() },
]

/** Bingo | Jarrón: las dos páginas de tu año. La misma píldora de vidrio que Curso | Rutas | Módulos. */
export default function SelectorAnio({ actual }) {
  return (
    <LayoutGroup id="selector-anio">
      <nav aria-label="Tu año" className={`flex h-11 min-w-0 flex-1 gap-1 rounded-full p-1 ${VIDRIO}`}>
        {VISTAS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-current={v.id === actual ? 'page' : undefined}
            data-anio={v.id}
            onClick={() => v.id !== actual && navegar(v.href)}
            className={`relative min-w-0 flex-1 rounded-full text-base font-bold ${v.id === actual ? 'text-zinc-900' : 'text-zinc-500'}`}
            style={{ touchAction: 'manipulation' }}
          >
            {v.id === actual && <motion.span layoutId="marca-anio" className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgb(16_18_28/0.14)]" transition={RESORTE.pulsar} />}
            <span className="relative">{v.texto}</span>
          </button>
        ))}
      </nav>
    </LayoutGroup>
  )
}
