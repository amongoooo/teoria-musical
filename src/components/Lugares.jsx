import { LUGARES } from '../theory/referencias.js'
import { Check } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'

const DIBUJOS = {
  audifonos: 'M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z',
  celular: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
  coche: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2',
  bajito: 'M5 10v4h3l4 4V6L8 10zM16 10.5a2.5 2.5 0 0 1 0 3',
}

/** DÓNDE SUENA (S55, P4.6): los lugares de theory/referencias.js, con ✓ en los que ya se oyeron. `cuales`: ids. */
export default function Lugares({ cuales = Object.keys(LUGARES), elegido, onElegir, oidos = [] }) {
  return (
    <div className="grid gap-1 rounded-2xl bg-zinc-100 p-1" style={{ gridTemplateColumns: `repeat(${cuales.length}, minmax(0, 1fr))` }} role="group" aria-label="Dónde suena">
      {cuales.map((id) => {
        const oido = oidos.includes(id)
        return (
          <Pulsable
            key={id}
            data-lugar={id}
            data-oido={oido || undefined}
            aria-pressed={elegido === id}
            onClick={() => onElegir(id)}
            className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-sm font-semibold transition-colors duration-200 ${elegido === id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={DIBUJOS[id]} />
            </svg>
            {LUGARES[id].nombre}
            {oido && (
              <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-bien-relleno text-blanco">
                <Check className="size-3" />
              </span>
            )}
          </Pulsable>
        )
      })}
    </div>
  )
}
