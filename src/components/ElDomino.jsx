import { Fragment, useRef, useState } from 'react'
import { uniones } from '../theory/cadenas.js'

const ORILLA = { bien: 'border-bien', rojo: 'border-mal', oro: 'border-fijate' }

/** Los dos acordes de una ficha (o el de una casa), cada uno en su mitad; celeste = el que suena. */
function Mitades({ pieza, suena }) {
  const l = pieza.split(' ')
  return l.map((a, k) => (
    <span
      key={k}
      className={`grid h-full min-w-0 flex-1 place-items-center font-dato font-medium transition-colors duration-100 ${a.length > 4 ? 'text-[15px] tracking-tighter' : 'text-lg'} ${k ? 'border-l-2 border-zinc-200' : ''} ${suena === k || (suena !== null && l.length === 1) ? 'bg-sky-100 text-sky-900' : ''}`}
    >
      {a}
    </span>
  ))
}

/**
 * EL DOMINÓ (R29, A5.2; theory/cadenas.js): una fila de lugares que termina en una casa y, abajo, las fichas: cada una es un ii–V.
 * Tocar una ficha la pone en el primer hueco y tocarla ya puesta la quita; también se arrastran. Una raya une las que pegan solo si `une`.
 *  - fila: [ficha | casa | null] · fijos: [lugares que no se mueven] · mano: [fichas]
 *  - onPoner(ficha, lugar | null): null = de vuelta a la mano · va: el medio compás que suena (0, 1, 2…) o null
 *  - oro: el lugar de la izquierda de la unión que falla · estado: 'bien' | 'rojo', con `corregidos: [lugares]`
 */
export default function ElDomino({ fila, fijos, mano, onPoner, va = null, oro = null, estado = null, corregidos = [], une = false }) {
  const mesa = useRef(null)
  const jala = useRef(null)
  const recien = useRef(false)
  const [lleva, setLleva] = useState(null) // { ficha, x, y, sobre }
  const unidas = une || estado ? uniones(fila) : []
  const hueco = fila.indexOf(null)

  const debajo = (e) => {
    const h = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.dataset?.hueco !== undefined && mesa.current?.contains(x))
    return h ? Number(h.dataset.hueco) : null
  }
  const gestos = (ficha) => ({
    onPointerDown: (e) => {
      if (estado) return
      recien.current = false
      e.currentTarget.setPointerCapture(e.pointerId)
      jala.current = { x: e.clientX, y: e.clientY, si: false }
    },
    onPointerMove: (e) => {
      const j = jala.current
      if (!j) return
      const [x, y] = [e.clientX - j.x, e.clientY - j.y]
      if (!j.si && Math.hypot(x, y) < 8) return
      j.si = true
      setLleva({ ficha, x, y, sobre: debajo(e) })
    },
    onPointerUp: (e) => {
      const j = jala.current
      jala.current = null
      if (!j?.si) return
      // Lo que se arrastró no cuenta además como toque.
      recien.current = true
      setLleva(null)
      const en = debajo(e)
      if (en !== null || fila.includes(ficha)) onPoner(ficha, en)
    },
    onPointerCancel: () => {
      jala.current = null
      setLleva(null)
    },
    onClick: () => {
      if (recien.current) return (recien.current = false)
      if (estado) return
      if (fila.includes(ficha)) onPoner(ficha, null)
      else if (hueco >= 0) onPoner(ficha, hueco)
    },
  })
  const vuela = (ficha) => (lleva?.ficha === ficha ? { transform: `translate(${lleva.x}px, ${lleva.y}px) scale(1.05)`, zIndex: 20 } : undefined)
  const suenaEn = (i) => (va !== null && Math.floor(va / 2) === i ? va % 2 : null)
  const forma = 'flex h-12 w-full items-stretch overflow-hidden rounded-2xl border-2'

  return (
    <div ref={mesa} className="flex select-none flex-col gap-2" data-aire data-domino={fila.map((f) => f ?? '-').join('|')}>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5" role="group" aria-label="La cadena">
        {fila.map((f, i) => {
          const marca = estado === 'rojo' ? (corregidos.includes(i) ? 'rojo' : null) : estado === 'bien' ? 'bien' : oro !== null && (i === oro || i === oro + 1) ? 'oro' : null
          const fija = fijos.includes(i)
          return (
            <div key={i} className="relative" data-hueco={fija ? undefined : i} data-marca={marca ?? undefined}>
              {fija ? (
                <div className={`${forma} bg-armonia-suave text-armonia-tinta ${ORILLA[marca] ?? 'border-transparent'}`} data-casa={f}>
                  <Mitades pieza={f} suena={suenaEn(i)} />
                </div>
              ) : f ? (
                <button
                  type="button"
                  disabled={Boolean(estado)}
                  aria-label={`${f.replace(' ', ' y ')}, lugar ${i + 1}. Quitar`}
                  data-puesta={f}
                  {...gestos(f)}
                  className={`${forma} relative touch-none bg-white text-zinc-900 ${ORILLA[marca] ?? 'border-armonia'} ${lleva?.ficha === f ? 'shadow-lg' : ''}`}
                  style={vuela(f)}
                >
                  <Mitades pieza={f} suena={suenaEn(i)} />
                </button>
              ) : (
                <div className={`h-12 rounded-2xl border-2 border-dashed ${lleva?.sobre === i ? 'border-armonia bg-armonia-suave' : 'border-zinc-300'}`} aria-label={`Lugar ${i + 1}, vacío`} role="img" />
              )}
              {unidas.includes(i) && <Union baja={i % 2 === 1} mal={estado === 'rojo'} />}
            </div>
          )
        })}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-zinc-200 pt-2" role="group" aria-label="Las fichas">
        {mano.map((f) => {
          const usada = fila.includes(f)
          return (
            <Fragment key={f}>
              {usada ? (
                <div className={`${forma} border-zinc-200 text-zinc-500 opacity-40`} aria-hidden data-usada={f}>
                  <Mitades pieza={f} suena={null} />
                </div>
              ) : (
                <button
                  type="button"
                  disabled={Boolean(estado)}
                  aria-label={`Ficha ${f.replace(' ', ' y ')}`}
                  data-ficha={f}
                  {...gestos(f)}
                  className={`${forma} relative touch-none border-zinc-300 bg-white text-zinc-900 ${estado ? 'opacity-40' : ''} ${lleva?.ficha === f ? 'shadow-lg' : ''}`}
                  style={vuela(f)}
                >
                  <Mitades pieza={f} suena={null} />
                </button>
              )}
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

/** Una raya entre dos que pegan: hacia la derecha, o a la fila de abajo. */
const Union = ({ baja, mal }) => <span className={`absolute ${baja ? '-bottom-3 left-6 h-3.5 w-1.5' : '-right-4 top-1/2 h-1.5 w-4 -translate-y-1/2'} ${mal ? 'bg-mal' : 'bg-bien'}`} aria-hidden data-union />
