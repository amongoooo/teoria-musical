import { useEffect, useState } from 'react'
import { pararProgramado } from '../audio/engine.js'
import { reproducir } from '../audio/sonido.js'
import Pulsable from '../ui/Pulsable.jsx'
import Rich from './Rich.jsx'
import DibujoOnda from './DibujoOnda.jsx'
import { CurvaFiltro } from './PanelEfecto.jsx'
import { IconoPlay } from './BotonSonido.jsx'

/**
 * CURVAS QUE SUENAN (P2.2, paso `texto` con `curvas`): una tarjeta por filtro con su curva (la misma del Panel de efecto,
 * solo para ver) y su nombre; tocarla hace sonar la fuente por ese filtro. Así se comparan formas (pasa-altos, campana,
 * estantería…) o anchos (Q).
 * Una tarjeta con `sonido` (P3.3: una onda con su `filtro`) suena ese y dibuja su filtro sobre los armónicos.
 * curvas: { fuente: sonido, lista: [{ nombre, detalle, filtro: { modo, frecuencia, q, realce } }], sinFiltro?: 'Sin EQ' }
 */
export default function CurvasFiltro({ curvas, color }) {
  const [sonando, setSonando] = useState(null)
  useEffect(() => () => pararProgramado(), [])

  const tocar = (i) => {
    if (sonando === i) return pararProgramado()
    const c = curvas.lista[i]
    const sonido = c?.sonido ? c.sonido : c ? { ...curvas.fuente, efectos: [{ tipo: 'filtro', ...c.filtro }] } : curvas.fuente
    setSonando(i)
    reproducir(sonido, { alParar: () => setSonando((s) => (s === i ? null : s)) })
  }

  return (
    <section data-curvas-filtro className="flex flex-col gap-3">
      {curvas.sinFiltro && (
        <Pulsable
          onClick={() => tocar(-1)}
          data-curva-sin
          aria-pressed={sonando === -1}
          className={`flex min-h-12 items-center gap-3 self-start rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
            sonando === -1 ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
          }`}
        >
          <IconoPlay sonando={sonando === -1} />
          {curvas.sinFiltro}
        </Pulsable>
      )}
      <div className={`grid gap-3 ${curvas.lista.length > 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {curvas.lista.map((c, i) => {
          const suena = sonando === i
          return (
            <Pulsable
              key={c.nombre}
              tipo="tarjeta"
              onClick={() => tocar(i)}
              data-curva={c.nombre}
              data-suena={suena || undefined}
              aria-pressed={suena}
              className={`flex flex-col gap-1 rounded-2xl border border-zinc-200 bg-white p-2 text-left transition-shadow duration-200 ${
                suena ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''
              }`}
            >
              <span className="flex items-center gap-2 px-1 pt-1">
                <IconoPlay sonando={suena} />
                <span className="font-titulo text-base font-bold leading-tight text-zinc-900">{c.nombre}</span>
              </span>
              {c.sonido ? <DibujoOnda valores={c.sonido.onda} color={color} chica /> : <CurvaFiltro valores={c.filtro} color={color} chica />}
              {c.detalle && (
                <span className="px-1 pb-1 text-sm leading-snug text-zinc-600">
                  <Rich>{c.detalle}</Rich>
                </span>
              )}
            </Pulsable>
          )
        })}
      </div>
    </section>
  )
}
