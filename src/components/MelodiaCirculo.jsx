import { useEffect, useMemo, useState } from 'react'
import { mostrarCifrado } from '../theory/progresion.js'
import { TIEMPOS, VISTA, filasDe } from '../theory/melodiaCirculo.js'
import Pulsable from '../ui/Pulsable.jsx'
import LaLinea from './LaLinea.jsx'

/**
 * «MELODÍA» sobre la barra de acordes del Círculo (M3.2; propuesta aprobada: https://claude.ai/artifact/C72S7AShNt27b1Uzb4Rauu): un punto por
 * tiempo, siempre en notas de la tonalidad; se dibuja con el dedo mientras suena y tocar un punto lo calla. De cuatro en cuatro compases.
 *  - t: la tonalidad de los acordes · tiempo: el que suena (0 … 4n − 1) o null
 *  - onContestar(compás): copia esos cuatro en los que siguen, con otro final (M3.4); sin él, el botón no sale · onDeshacer: si se puede regresar
 */
export default function MelodiaCirculo({ t, n, acordes, melodia, tiempo, onPuntos, onQuitar, onBorrar, onContestar, onDeshacer }) {
  const [vista, setVista] = useState(0)
  const paginas = n / VISTA
  useEffect(() => {
    if (vista >= paginas) setVista(0)
  }, [vista, paginas])
  const fila = useMemo(() => filasDe(t), [t])
  const largo = VISTA * TIEMPOS
  const desde = Math.min(vista, paginas - 1) * largo
  // La pregunta son los compases 1–4 (o 9–12), aunque estés viendo su respuesta.
  const pregunta = Math.min(vista, paginas - 1) & ~1
  const suena = tiempo === null ? null : Math.floor(tiempo / largo)
  const va = suena === vista ? tiempo - desde : null
  return (
    <div className="flex flex-col gap-2" data-melodia-circulo={melodia.slice(0, n * TIEMPOS).map((g) => g ?? '-').join('')}>
      <LaLinea
        gs={melodia.slice(desde, desde + largo)}
        cada={TIEMPOS}
        fila={fila}
        va={va}
        etiqueta="Tu melodía, un punto por tiempo"
        onPuntos={(p) => onPuntos(p.map(([i, g]) => [i + desde, g]))}
        onQuitar={(i) => onQuitar(i + desde)}
      >
        <div className="grid grid-cols-4 pl-[10%]">
          {acordes.slice(vista * VISTA, vista * VISTA + VISTA).map((a, c) => (
            <span key={c} className={`truncate rounded-lg px-0.5 py-1 text-center font-dato text-base font-medium ${va !== null && Math.floor(va / TIEMPOS) === c ? 'bg-sky-100 text-sky-900' : 'text-zinc-700'}`}>
              {mostrarCifrado(a) || '·'}
            </span>
          ))}
        </div>
      </LaLinea>
      <div className="flex flex-wrap items-center gap-2">
        {paginas > 1 && (
          <div className={`grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-zinc-100 p-1 ${paginas > 2 && onContestar ? 'basis-full' : 'flex-1'}`} role="group" aria-label="Compases">
            {Array.from({ length: paginas }, (_, k) => (
              <Pulsable
                key={k}
                onClick={() => setVista(k)}
                aria-pressed={vista === k}
                aria-label={`Compases ${k * VISTA + 1} a ${k * VISTA + VISTA}`}
                data-vista={k}
                className={`min-h-11 rounded-xl font-dato text-sm font-medium transition-colors duration-150 ${vista === k ? 'bg-white shadow-sm' : ''} ${suena === k ? 'text-sky-900' : vista === k ? 'text-zinc-900' : 'text-zinc-600'}`}
              >
                {k * VISTA + 1}–{k * VISTA + VISTA}
              </Pulsable>
            ))}
          </div>
        )}
        {onContestar && (
          <Pulsable
            onClick={() => {
              ;(onDeshacer ?? (() => onContestar(pregunta * VISTA)))()
              setVista(onDeshacer ? pregunta : pregunta + 1)
            }}
            disabled={!onDeshacer && melodia.slice(pregunta * largo, (pregunta + 1) * largo).every((g) => g === null)}
            data-contestar={onDeshacer ? 'deshacer' : 'contestar'}
            className="ml-auto min-h-11 rounded-2xl bg-melodia-suave px-3 text-base font-semibold text-melodia-tinta disabled:opacity-40"
          >
            {onDeshacer ? 'Deshacer' : 'Contestar'}
          </Pulsable>
        )}
        <Pulsable onClick={onBorrar} disabled={melodia.every((g) => g === null)} className={`min-h-11 rounded-2xl border border-zinc-200 bg-white px-3 ${onContestar ? '' : 'ml-auto'} text-base font-semibold text-zinc-800 disabled:opacity-40`}>
          Borrar
        </Pulsable>
      </div>
    </div>
  )
}

/** Una línea que sube y baja, con sus puntos. */
export function IconoLinea({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m4 17 5-7 5 4 6-8" />
      <g fill="currentColor" stroke="none">
        <circle cx="4" cy="17" r="2.5" />
        <circle cx="9" cy="10" r="2.5" />
        <circle cx="14" cy="14" r="2.5" />
        <circle cx="20" cy="6" r="2.5" />
      </g>
    </svg>
  )
}
