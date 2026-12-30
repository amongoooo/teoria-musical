import { VISTA } from '../theory/melodiaCirculo.js'
import Pulsable from '../ui/Pulsable.jsx'

/** Qué cuatro compases se ven (Melodía y Voces del Círculo): «1–4 · 5–8»; el que suena, en celeste. Con una sola página no sale. */
export default function Paginas({ vista, paginas, suena, onVista, className = '' }) {
  if (paginas < 2) return null
  return (
    <div className={`grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-zinc-100 p-1 ${className}`} role="group" aria-label="Compases">
      {Array.from({ length: paginas }, (_, k) => (
        <Pulsable
          key={k}
          onClick={() => onVista(k)}
          aria-pressed={vista === k}
          aria-label={`Compases ${k * VISTA + 1} a ${k * VISTA + VISTA}`}
          data-vista={k}
          className={`min-h-11 rounded-xl font-dato text-sm font-medium transition-colors duration-150 ${vista === k ? 'bg-white shadow-sm' : ''} ${suena === k ? 'text-sky-900' : vista === k ? 'text-zinc-900' : 'text-zinc-600'}`}
        >
          {k * VISTA + 1}–{k * VISTA + VISTA}
        </Pulsable>
      ))}
    </div>
  )
}
