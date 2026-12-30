import { useEffect, useState } from 'react'
import { VISTA } from '../theory/melodiaCirculo.js'
import { mostrarCifrado } from '../theory/progresion.js'
import { voces } from '../theory/voces.js'
import { acordeDe, lugarDe } from '../theory/vocesCirculo.js'
import Hilos from './Hilos.jsx'
import Paginas from './Paginas.jsx'

/**
 * «VOCES» sobre la barra de acordes del Círculo (A3.4; propuesta aprobada: https://claude.ai/artifact/1uqLANbHY5m2YsUd3cy6a7): tu progresión
 * con sus hilos; cada acorde sube o baja mientras suena, y se ven sus notas y su bajo para copiarlos. De cuatro en cuatro compases.
 *  - acordes: los de la barra, ya vestidos · pos: { compás: midi } · cabezal: el compás que suena o null
 */
export default function VocesCirculo({ n, acordes, pos, cabezal, onPoner, onSoltar }) {
  const [vista, setVista] = useState(0)
  const paginas = n / VISTA
  useEffect(() => {
    if (vista >= paginas) setVista(0)
  }, [vista, paginas])
  const desde = Math.min(vista, paginas - 1) * VISTA
  const ac = acordes.slice(0, n).map((a) => {
    const x = acordeDe(a)
    return x && { ...x, cifrado: mostrarCifrado(a) }
  })
  const donde = ac.map((a, i) => (a ? lugarDe(a, pos[i]) : null))
  const lado = (i) => (ac[(i + n) % n] ? voces(ac[(i + n) % n], donde[(i + n) % n]) : [])
  const suena = cabezal === null ? null : Math.floor(cabezal / VISTA)
  return (
    <div className="flex flex-col gap-2" data-voces-circulo={donde.map((m) => m ?? '-').join()}>
      <Hilos
        ac={ac.slice(desde, desde + VISTA)}
        pos={donde.slice(desde, desde + VISTA)}
        va={cabezal !== null && cabezal >= desde && cabezal < desde + VISTA ? cabezal - desde : null}
        vecinos={[lado(desde - 1), lado(desde + VISTA)]}
        copiar
        onPoner={(c, m) => onPoner(c + desde, m)}
        onSoltar={onSoltar}
      />
      <Paginas vista={vista} paginas={paginas} suena={suena} onVista={setVista} className="w-full" />
    </div>
  )
}

/** Dos acordes unidos: un hilo que se queda y otros que se mueven. */
export function IconoHilos({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M5 5l14 3M5 12h14M5 19l14-3" />
      <g fill="currentColor" stroke="none">
        {[[5, 5], [5, 12], [5, 19], [19, 8], [19, 12], [19, 16]].map(([x, y]) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r="2.5" />
        ))}
      </g>
    </svg>
  )
}
