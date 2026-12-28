import { useMemo, useRef } from 'react'
import { NOMBRE, PARTES, aMapa, antesDe, pedazo, total } from '../theory/forma.js'
import { IconoPlay } from './BotonSonido.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import { usePartes } from './usePartes.js'

const FONDO = 'var(--color-zinc-200)'

/**
 * LA SILUETA de una canción (P5.1): cada parte es un bloque, tan ancho como dura; el coro va arriba y la intro, abajo.
 *  - mapa: [['I', 1], ['V', 4], …] o sus letras ('IVVVVCC') · alto: px · linea: ref de la línea de lo que suena
 */
export default function Silueta({ mapa: dado, color = 'var(--color-produccion)', alto = 56, linea }) {
  const mapa = typeof dado === 'string' ? aMapa(dado) : dado
  const filas = PARTES.filter((p) => mapa.some(([q]) => q === p))
  const W = total(mapa)
  // Una sola parte no llena todo el alto.
  const alta = 100 / Math.max(3, filas.length)
  const arriba = (100 - alta * filas.length) / 2
  return (
    <div className="relative w-full" style={{ height: alto }} role="img" aria-label={mapa.map(([p]) => NOMBRE[p]).join(', ')} data-silueta={mapa.map(([p, n]) => p.repeat(n)).join('')}>
      {mapa.map(([p, n], i) => (
        <span
          key={i}
          className="absolute rounded-md"
          style={{
            left: `calc(${(100 * antesDe(mapa, i)) / W}% + 1px)`,
            width: `calc(${(100 * n) / W}% - 2px)`,
            top: `${arriba + alta * filas.indexOf(p)}%`,
            height: `calc(${alta}% - 2px)`,
            background: p === 'C' ? color : `color-mix(in srgb, ${color} 45%, ${FONDO})`,
          }}
        />
      ))}
      {linea && <span ref={linea} className="pointer-events-none absolute inset-y-0 w-0.5 rounded-full bg-sky-500 opacity-0" />}
    </div>
  )
}

/** Mueve una línea a la fracción x de su ancho (null = la esconde). */
export function ponerLinea(ref, x) {
  if (!ref.current) return
  ref.current.style.opacity = x === null ? 0 : 1
  if (x !== null) ref.current.style.left = `${100 * x}%`
}

/** Un mapa que suena (pasos `texto` con `mapas` y `siente` con `mapa`): { mapa: letras, cancion, compases: los que se oyen de cada bloque, igual, etiqueta }. */
export function MapaSuena({ mapa: letras, cancion, compases, igual, etiqueta = 'Escuchar', color }) {
  const mapa = useMemo(() => aMapa(letras), [letras])
  const linea = useRef(null)
  const n = total(mapa)
  const { sonando, alternar } = usePartes(
    (i) => pedazo(mapa, i, { cancion, compases, igual }),
    (i, x) => ponerLinea(linea, i === null ? null : (i + x) / n),
  )
  return (
    <div className="flex flex-col gap-3" data-mapa-suena={letras}>
      <Pulsable
        onClick={alternar}
        aria-pressed={sonando}
        className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-left text-base font-medium transition-colors duration-200 ${sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'}`}
      >
        <IconoPlay sonando={sonando} />
        {sonando ? 'Parar' : etiqueta}
      </Pulsable>
      <Silueta mapa={mapa} color={color} linea={linea} />
    </div>
  )
}
