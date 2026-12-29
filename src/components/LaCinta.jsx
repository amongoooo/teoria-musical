import { useRef } from 'react'
import { CAUSAS, duraCancion, tramoDe } from '../theory/proyecto.js'
import { FILAS } from '../theory/arreglo.js'
import { NOMBRE, reloj } from '../theory/forma.js'
import { Check, Repaso } from '../ui/Iconos.jsx'

const PIN = { bien: 'border-bien-relleno bg-bien-relleno text-blanco', oro: 'border-fijate bg-fijate-suave text-fijate-tinta', rojo: 'border-mal bg-mal-suave text-mal-tinta' }
const FONDO = 'var(--color-zinc-200)'
const corto = { I: 'Intro', V: 'Verso', C: 'Coro', P: 'Pte.', F: 'Final' }
/** De qué alto va una parte (0–1): cuántos tocan, y qué tan fuerte. */
const altura = ([, quien, , v = 1]) => (0.25 + (0.75 * Math.min(FILAS.length, quien.length)) / FILAS.length) * v

/** Las partes de una canción, tan anchas como duran y tan altas como lo que suena. `marca` = números en oro. */
function Partes({ cancion, color, nombres, marca = [] }) {
  const D = duraCancion(cancion)
  return cancion.partes.map((p, i) => {
    const [a, b] = tramoDe(cancion, i)
    return (
      <span key={i} className="absolute inset-y-0 flex flex-col justify-end" style={{ left: `calc(${(100 * a) / D}% + 1px)`, width: `calc(${(100 * (b - a)) / D}% - 2px)` }}>
        <span className="rounded-md" style={{ height: `${altura(p) * (nombres ? 66 : 100)}%`, background: marca.includes(i) ? 'var(--color-fijate)' : p[0] === 'C' ? color : `color-mix(in srgb, ${color} 45%, ${FONDO})` }} />
        {nombres && <span className="h-5 overflow-hidden text-center text-xs font-semibold leading-5 text-zinc-600">{(b - a) / D > 0.08 ? corto[p[0]] : ''}</span>}
      </span>
    )
  })
}

/**
 * LA CINTA de una canción (P5.5): el tiempo de principio a fin, con su línea azul. Se toca o se arrastra para ir a un momento.
 *  - cancion · linea: ref · segundo · sonando (se salta al soltar; en pausa, la línea sigue al dedo) · onIr(s) · partes: se ven (si no, la cinta va lisa)
 *  - escala: cuántas veces más dura de verdad (suena de paseo): el reloj dice el tiempo de verdad
 *  - notas: [{ s, causa }] como pines con su número · elegida · onNota(i) · estados: { i: 'bien' | 'oro' | 'rojo' }
 */
export default function LaCinta({ cancion, linea, segundo, sonando, onIr, partes = false, escala = 1, notas = [], elegida, onNota, estados = {}, color = 'var(--color-produccion)' }) {
  const jala = useRef(false)
  const D = duraCancion(cancion)
  const ir = (e) => {
    const c = e.currentTarget.getBoundingClientRect()
    onIr(((e.clientX - c.left) / c.width) * D)
  }
  return (
    <div className="flex flex-col gap-1">
      <div className={`relative ${notas.length || onNota ? 'pt-11' : ''}`}>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Momento de la canción"
          aria-valuemin={0}
          aria-valuemax={Math.round(D * escala)}
          aria-valuenow={segundo * escala}
          aria-valuetext={reloj(segundo * escala)}
          data-cinta={cancion.partes.map(([p]) => p).join('')}
          className={`relative w-full touch-pan-y select-none overflow-hidden rounded-xl ${partes ? 'h-20' : 'h-14 bg-zinc-200'}`}
          onKeyDown={(e) => {
            const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
            if (!d) return
            e.preventDefault()
            onIr(segundo + d)
          }}
          onPointerDown={(e) => {
            jala.current = true
            e.currentTarget.setPointerCapture?.(e.pointerId)
            if (!sonando) ir(e)
          }}
          onPointerMove={(e) => jala.current && !sonando && ir(e)}
          onPointerUp={(e) => {
            if (jala.current && sonando) ir(e)
            jala.current = false
          }}
          onPointerCancel={() => (jala.current = false)}
        >
          {partes && <Partes cancion={cancion} color={color} nombres />}
          <span ref={linea} className="pointer-events-none absolute inset-y-0 left-0 -ml-0.5 w-1 rounded-full bg-sky-500" />
        </div>
        {notas.map((n, i) => {
          const estado = estados[i]
          return (
            <button
              key={i}
              type="button"
              disabled={!onNota}
              onClick={() => onNota(i)}
              data-nota={i}
              data-estado={estado}
              aria-pressed={i === elegida}
              aria-label={`Nota ${i + 1} en ${reloj(n.s)}${n.causa ? `: ${CAUSAS.find((c) => c.id === n.causa).nombre}` : ''}${estado === 'oro' ? ', por revisar' : ''}`}
              className="absolute top-0 flex h-11 w-11 -translate-x-1/2 touch-manipulation flex-col items-center"
              style={{ left: `clamp(22px, ${(100 * n.s) / D}%, calc(100% - 22px))`, zIndex: i === elegida ? 2 : 1 }}
            >
              <span className={`grid size-9 place-items-center rounded-full border-2 font-dato text-base font-semibold ${PIN[estado] ?? (i === elegida ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-400 bg-white text-zinc-700')}`}>
                {estado === 'bien' ? <Check className="size-5" /> : estado === 'rojo' ? <Repaso className="size-5" /> : i + 1}
              </span>
              <span className="w-0.5 flex-1 bg-zinc-500" />
            </button>
          )
        })}
      </div>
      <p className="flex justify-between font-dato text-sm font-medium text-zinc-600" aria-hidden="true">
        <span>{reloj(segundo * escala)}</span>
        <span>{reloj(D * escala)}</span>
      </p>
    </div>
  )
}

/** La canción en chiquito, para la respuesta de la práctica Forma: { cancion, marca: [partes en oro] }. */
export function CancionChica({ cancion, marca = [] }) {
  return (
    <span className="relative block h-14 w-full" role="img" aria-label={`${cancion.partes.map(([p]) => NOMBRE[p]).join(', ')}${marca.length ? `. Se nota en la parte ${marca.map((i) => i + 1).join(' y ')}` : ''}`} data-cancion-chica={cancion.partes.map(([p]) => p).join('')}>
      <Partes cancion={cancion} color="var(--color-produccion)" marca={marca} />
    </span>
  )
}
