import { useEffect, useRef } from 'react'
import { FILAS as SEIS, nombreFila } from '../theory/arreglo.js'
import { NOMBRE } from '../theory/forma.js'
import { Check, Repaso } from '../ui/Iconos.jsx'

/** Lo que mide la columna de los nombres y, como mínimo, la de una parte (px). */
const NOMBRES = 80
const PARTE = 44
const HUECO = 4

const corto = (p, n) => (n > 5 && p !== 'C' ? { I: 'Intro', V: 'Verso', P: 'Pte.', F: 'Final' }[p] : NOMBRE[p]) ?? p

/**
 * LAS CAPAS (S64, P5.3): las partes de una canción en columnas y sus sonidos en filas. Una casilla prendida = toca ahí.
 *  - partes: ['I', 'V', …] · quien: ['ah', 'mbd', …] · filas: [{ id, nombre }] · nombres: los de las partes, si no son los de siempre
 *  - onCasilla(c, id) (sin él, no se mueve) · onParte(c): oír desde ahí · onFila(id): oír solo ese sonido · dadas: columnas con candado
 *  - marcas: partes en oro · estado: 'bien' | 'rojo' · mias: lo que había puesto (en rojo, para ver qué faltó y qué sobró)
 *  - nada(c, id): ahí no hay nada que prender (la Caja: esa parte no tiene pasos de ese sonido)
 *  - oidas: filas con ✓ · va: la parte que suena · linea: ref de la línea azul
 */
export default function LasCapas({ partes, quien, filas = SEIS, nombres, onCasilla, onParte, onFila, dadas = [], marcas = [], estado = null, mias, oidas = [], va = null, linea, nada }) {
  const n = partes.length
  const caja = useRef(null)
  // En una canción larga, la parte que suena se queda a la vista.
  useEffect(() => {
    const el = caja.current
    if (!el || va === null || el.scrollWidth <= el.clientWidth) return
    const x = va * ((el.scrollWidth - NOMBRES) / n)
    if (x < el.scrollLeft || x + PARTE > el.scrollLeft + el.clientWidth - NOMBRES) el.scrollTo({ left: x - 8, behavior: 'smooth' })
  }, [va, n])
  const casilla = (c, id) => {
    const si = quien[c].includes(id)
    if (nada?.(c, id)) return ['border-dashed border-zinc-200', null]
    if (dadas.includes(c)) return [si ? 'border-zinc-400 bg-zinc-400' : 'border-dashed border-zinc-200', null]
    if (estado === 'bien') return [si ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-200 bg-zinc-100', si && <Check className="size-4" />]
    if (estado === 'rojo') {
      const mia = mias ? mias[c].includes(id) : si
      if (si && mia) return ['border-bien-relleno bg-bien-relleno text-blanco', <Check key="ok" className="size-4" />]
      if (si) return ['border-mal bg-mal-suave text-mal-tinta', <Repaso key="falto" className="size-4" />]
      return [mia ? 'border-dashed border-zinc-400 bg-zinc-100' : 'border-zinc-200 bg-zinc-100', null]
    }
    return [si ? 'border-produccion-relleno bg-produccion-relleno' : 'border-zinc-200 bg-zinc-100', null]
  }
  const rejilla = { gridTemplateColumns: `${NOMBRES}px repeat(${n}, minmax(${PARTE}px, 1fr))`, gap: HUECO }
  const pegado = 'sticky left-0 z-10 -mr-1 bg-white pr-1 pl-2'
  return (
    <div ref={caja} className="mx-auto w-full max-w-md overflow-x-auto rounded-3xl border border-zinc-200 bg-white py-2 pr-2" data-las-capas={quien.join('-')}>
      <div className="relative flex flex-col" style={{ gap: HUECO, minWidth: NOMBRES + n * (PARTE + HUECO) }}>
        <div className="grid" style={rejilla}>
          <span className={pegado} />
          {partes.map((p, c) => (
            <button
              key={c}
              type="button"
              onClick={() => onParte(c)}
              data-parte={c}
              data-marca={marcas.includes(c) ? 'oro' : undefined}
              aria-label={`Oír ${(nombres?.[c] ?? NOMBRE[p]).toLowerCase()}, parte ${c + 1}${marcas.includes(c) ? ', por revisar' : ''}`}
              className={`min-h-11 touch-manipulation overflow-hidden rounded-xl border-2 text-sm font-semibold transition-colors duration-200 ${
                marcas.includes(c) ? 'border-fijate bg-fijate-suave text-fijate-tinta' : va === c ? 'border-transparent bg-sky-500 text-blanco' : 'border-transparent text-zinc-600'
              }`}
            >
              {nombres?.[c] ?? corto(p, n)}
            </button>
          ))}
        </div>
        {filas.map((f) => (
          <div key={f.id} className="grid" style={rejilla} data-fila={f.id}>
            {onFila ? (
              <button
                type="button"
                onClick={() => onFila(f.id)}
                data-solo={f.id}
                data-oida={oidas.includes(f.id) || undefined}
                aria-label={`Oír solo ${f.nombre.toLowerCase()}`}
                className={`${pegado} flex min-h-11 touch-manipulation items-center gap-0.5 text-left text-sm font-semibold ${oidas.includes(f.id) ? 'text-bien-tinta' : 'text-zinc-700'}`}
              >
                {f.nombre}
                {oidas.includes(f.id) && <Check className="size-3.5 shrink-0" />}
              </button>
            ) : (
              <span className={`${pegado} flex items-center text-sm font-semibold text-zinc-700`}>{f.nombre}</span>
            )}
            {partes.map((p, c) => {
              const [clase, icono] = casilla(c, f.id)
              return (
                <button
                  key={c}
                  type="button"
                  disabled={!onCasilla || dadas.includes(c) || nada?.(c, f.id)}
                  onClick={() => onCasilla(c, f.id)}
                  data-casilla={`${c}${f.id}`}
                  aria-pressed={quien[c].includes(f.id)}
                  aria-label={`${f.nombre} en ${(nombres?.[c] ?? NOMBRE[p]).toLowerCase()}, parte ${c + 1}`}
                  className={`grid min-h-11 touch-manipulation place-items-center rounded-xl border-2 transition-colors duration-150 ${clase}`}
                >
                  {icono}
                </button>
              )
            })}
          </div>
        ))}
        <span className="pointer-events-none absolute right-0 bottom-0" style={{ left: NOMBRES + HUECO, top: 48 }}>
          <span ref={linea} className="absolute inset-y-0 w-0.5 rounded-full bg-sky-500 opacity-0" />
        </span>
      </div>
    </div>
  )
}

/** Dos o más partes en chiquito, para la respuesta de la práctica Forma: { quien: ['mbd', 'mabd'], cambia: 'a' } (el que entró o salió, en su color). */
export function CapasChico({ quien, cambia }) {
  return (
    <span className="flex h-14 flex-col justify-between" role="img" aria-label={quien.map((q) => [...q].map(nombreFila).join(', ')).join('; luego ')} data-capas={quien.join('-')}>
      {SEIS.map((f) => (
        <span key={f.id} className="grid h-2 gap-1" style={{ gridTemplateColumns: `repeat(${quien.length}, 1fr)` }}>
          {quien.map((q, c) => (
            <span key={c} className={`rounded-sm ${q.includes(f.id) ? (f.id === cambia ? 'bg-produccion' : 'bg-zinc-400') : f.id === cambia ? 'border border-dashed border-produccion' : 'bg-zinc-200'}`} />
          ))}
        </span>
      ))}
    </span>
  )
}
