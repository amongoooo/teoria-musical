import { useRef } from 'react'
import { FILAS, cifra, esExtension, grado, nombreRaiz, nomFila } from '../theory/extensiones.js'

const PIEZA = {
  normal: 'bg-armonia-relleno text-blanco',
  acorde: 'border-2 border-armonia bg-armonia-suave text-armonia-tinta',
  oro: 'bg-fijate text-zinc-950 ring-2 ring-zinc-900',
  bien: 'bg-bien-relleno text-blanco',
  mal: 'bg-mal-relleno text-blanco',
}

/**
 * LA NOTA QUIETA (R14, A3.2): cuatro acordes en columnas y una nota arriba. La pieza dice qué es para cada acorde: 9, 3, 11… Con relleno, si es una extensión.
 *  - x { loop, septimas? } · notas: [fila por acorde] · una: la misma para los cuatro, unida con una línea (se mueven juntas)
 *  - onPoner(c, fila): al pasar a otra fila · va: el acorde que suena · alto: px de cada fila
 *  - oro: [acordes] · estado: 'bien' | 'rojo'
 */
export default function NotaQuieta({ x, notas, una = true, onPoner, va = null, alto = 34, oro = [], estado = null }) {
  const jala = useRef(null)
  const activo = Boolean(onPoner) && !estado
  const pinta = (c) => (estado ? (estado === 'rojo' ? 'mal' : 'bien') : oro.includes(c) ? 'oro' : esExtension(x, c, notas[c]) ? 'normal' : 'acorde')
  const pon = (e) => {
    const caja = e.currentTarget.getBoundingClientRect()
    const g = FILAS[Math.max(0, Math.min(6, Math.floor((e.clientY - caja.top) / alto)))]
    if (g === jala.current) return
    jala.current = g
    const c = Number(e.currentTarget.dataset.pista)
    if (g !== notas[c]) onPoner(c, g)
  }
  const suelta = () => (jala.current = null)
  return (
    <div className="grid grid-cols-[2.1rem_repeat(4,minmax(0,1fr))] gap-x-1.5 gap-y-1" data-quieta={notas.join()}>
      <div className="flex flex-col" aria-hidden>
        {FILAS.map((g) => (
          <span key={g} className={`grid items-center text-sm font-semibold ${una && notas[0] === g ? 'text-zinc-900' : 'text-zinc-600'}`} style={{ height: alto }}>
            {nomFila(x.loop, g)}
          </span>
        ))}
      </div>
      {notas.map((g, c) => {
        const dice = grado(x, c, g)
        return (
          <div
            key={c}
            role="slider"
            tabIndex={activo && (!una || !c) ? 0 : -1}
            aria-orientation="vertical"
            aria-label={una ? 'Nota de arriba' : `Nota de arriba de ${nombreRaiz(x.loop, c)}`}
            aria-valuemin={0}
            aria-valuemax={6}
            aria-valuenow={g}
            aria-valuetext={`${nomFila(x.loop, g)}, ${dice}${oro.includes(c) ? ', por revisar' : ''}`}
            aria-disabled={!activo}
            data-aire
            data-pista={c}
            data-pinta={pinta(c)}
            className={`relative min-w-0 select-none rounded-xl bg-zinc-100 outline-offset-2 transition-shadow duration-150 ${activo ? 'cursor-grab active:cursor-grabbing' : ''} ${va === c ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''}`}
            style={{ height: alto * 7, touchAction: activo ? 'none' : undefined }}
            onPointerDown={(e) => {
              if (!activo) return
              e.currentTarget.setPointerCapture(e.pointerId)
              jala.current = null
              pon(e)
            }}
            onPointerMove={(e) => jala.current !== null && pon(e)}
            onPointerUp={suelta}
            onPointerCancel={suelta}
            onKeyDown={(e) => {
              const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
              if (!d || !activo) return
              e.preventDefault()
              if (FILAS.includes(g + d)) onPoner(c, g + d)
            }}
          >
            {FILAS.slice(1).map((f, k) => (
              <span key={f} className="pointer-events-none absolute inset-x-2 h-px bg-zinc-200" style={{ top: alto * (k + 1) }} aria-hidden />
            ))}
            {una && <span className={`pointer-events-none absolute right-0 h-2 bg-armonia opacity-50 transition-[top] duration-150 ${c ? '-left-1.5' : 'left-0'}`} style={{ top: alto * (6 - g) + alto / 2 - 4 }} aria-hidden />}
            <span
              aria-hidden
              className={`pointer-events-none absolute inset-x-0.5 grid place-items-center rounded-xl font-dato text-base font-medium transition-[top,background-color] duration-150 ${PIEZA[pinta(c)]}`}
              style={{ top: alto * (6 - g) + 1, height: alto - 2 }}
            >
              {dice}
            </span>
          </div>
        )
      })}
      <span />
      {notas.map((g, c) => {
        const texto = cifra(x, c, g)
        return (
          <p key={c} data-cifra={texto} className={`grid h-8 place-items-center whitespace-nowrap font-dato font-medium text-zinc-900 ${texto.length > 7 ? 'text-xs tracking-tighter' : texto.length > 5 ? 'text-sm tracking-tighter' : 'text-base'}`}>
            {texto}
          </p>
        )
      })}
    </div>
  )
}
