import { useState } from 'react'
import { frecuencia, nombre } from '../theory/notas.js'
import { FORMAS_ONDA, NOMBRES_ONDA } from '../theory/ondas.js'
import { claro, tinta } from '../ui/color.js'
import Pulsable from '../ui/Pulsable.jsx'
import DibujoOnda from './DibujoOnda.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'
import { useOscilador } from './useOscilador.js'

const TECLAS = ['A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3']
/** Lo que cabe en el dibujo (s): dos vueltas de La2. */
const VENTANA = 2 / 110

/**
 * NOTA O FORMA (L21, P3.1; paso `texto` con `notaOForma: true`): un tono sonando y su onda. Abajo se cambia la NOTA (más
 * vueltas en el mismo espacio) y arriba la FORMA (las mismas vueltas, otro dibujo). No puntúa.
 */
export default function NotaOForma({ color }) {
  const [forma, setForma] = useState('seno')
  const [nota, setNota] = useState('A2')
  const { sonando, alternar, empezar } = useOscilador({ forma }, nota)
  return (
    <section className="flex flex-col gap-3" data-nota-o-forma={`${nota}-${forma}`}>
      <div className="grid grid-cols-4 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Forma">
        {FORMAS_ONDA.map((f) => (
          <Pulsable
            key={f}
            data-forma={f}
            aria-pressed={forma === f}
            onClick={() => {
              setForma(f)
              empezar({ onda: { forma: f } })
            }}
            className={`min-h-11 rounded-xl px-0.5 text-sm font-semibold transition-colors duration-200 ${forma === f ? 'bg-white shadow-sm' : 'text-zinc-600'}`}
            style={forma === f ? { color: tinta(color) } : undefined}
          >
            {NOMBRES_ONDA[f]}
          </Pulsable>
        ))}
      </div>
      <div className="rounded-3xl border border-zinc-200 bg-white p-3">
        <DibujoOnda valores={{ forma }} color={color} vueltas={VENTANA * frecuencia(nota)} />
      </div>
      <div className="grid grid-cols-8 gap-1" role="group" aria-label="Nota">
        {TECLAS.map((n) => (
          <Pulsable
            key={n}
            data-nota={n}
            aria-label={nombre(n)}
            aria-pressed={nota === n}
            onClick={() => {
              setNota(n)
              empezar({ nota: n })
            }}
            className="flex h-24 items-end justify-center rounded-b-xl rounded-t-md border border-zinc-300 pb-2 text-sm font-bold text-zinc-800 transition-colors duration-150"
            style={{ background: nota === n ? claro(color) : 'var(--color-white)', ...(nota === n ? { color: tinta(color), borderColor: color } : {}) }}
          >
            {nombre(n, { octava: false })}
          </Pulsable>
        ))}
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </section>
  )
}
