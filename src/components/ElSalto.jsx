import { useRef } from 'react'
import { HUECO, NIVELES_ALTURA, enSalto } from '../theory/arco.js'
import { Candado } from '../ui/Iconos.jsx'

/** Los tiempos de lo que va antes (dos compases): la mitad del dibujo. */
const TIEMPOS = 8

/**
 * EL SALTO (S63, P5.2): a la izquierda lo que va antes del coro, a la derecha el coro con su candado. Un solo punto: arriba y abajo, qué tan lleno
 * suena lo de antes; hacia la izquierda, cuántos tiempos de silencio deja.
 *  - valor: { alto: 1–4, hueco: 0–4 } · onMover(valor) (sin él, no se mueve) · onSoltar() · estado: 'bien' | 'rojo' · linea: ref de la línea azul
 */
export default function ElSalto({ valor, onMover, onSoltar, estado = null, linea }) {
  const jala = useRef(null)
  const { alto, hueco } = valor
  const ancho = `${(50 * (TIEMPOS - hueco)) / TIEMPOS}%`
  const alta = `${(100 * alto) / NIVELES_ALTURA}%`
  const color = estado === 'bien' ? 'var(--color-bien-relleno)' : estado === 'rojo' ? 'var(--color-mal-relleno)' : 'var(--color-produccion)'
  const mover = (v) => {
    const x = enSalto(v)
    if (x.alto === alto && x.hueco === hueco) return false
    onMover(x)
    return true
  }
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-3" data-el-salto={`${alto}-${hueco}`}>
      <div
        className={`relative mt-3 h-40 select-none ${onMover ? 'cursor-pointer' : ''}`}
        style={{ touchAction: onMover ? 'none' : undefined }}
        onPointerDown={(e) => {
          if (!onMover) return
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = { x: e.clientX, y: e.clientY, alto, hueco, movio: false }
        }}
        onPointerMove={(e) => {
          const j = jala.current
          if (!j || !onMover) return
          const c = e.currentTarget.getBoundingClientRect()
          if (mover({ alto: j.alto - ((e.clientY - j.y) / c.height) * NIVELES_ALTURA, hueco: j.hueco - ((e.clientX - j.x) / c.width) * 2 * TIEMPOS })) j.movio = true
        }}
        onPointerUp={() => {
          if (jala.current?.movio) onSoltar?.()
          jala.current = null
        }}
        onPointerCancel={() => (jala.current = null)}
      >
        <span
          className="absolute bottom-0 left-0 grid place-items-center overflow-hidden rounded-xl text-base font-semibold text-zinc-800"
          style={{ width: ancho, height: alta, background: `color-mix(in srgb, ${color} 30%, var(--color-white))`, border: `2px solid ${color}` }}
        >
          Antes
        </span>
        <span className="absolute inset-y-0 right-0 flex w-[calc(50%-4px)] items-center justify-center gap-2 rounded-xl bg-zinc-100 text-base font-semibold text-zinc-700">
          <Candado className="size-5" />
          Coro
        </span>
        <span ref={linea} className="pointer-events-none absolute inset-y-0 w-0.5 rounded-full bg-sky-500 opacity-0" />
        {onMover && (
          <span
            role="slider"
            tabIndex={0}
            aria-label="Lo que va antes del coro: arriba y abajo, qué tan lleno; a la izquierda, más silencio"
            aria-valuemin={1}
            aria-valuemax={NIVELES_ALTURA - 1}
            aria-valuenow={alto}
            aria-valuetext={`Energía ${alto}, ${hueco} tiempos de silencio`}
            data-asa
            onKeyDown={(e) => {
              const d = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, 1], ArrowRight: [0, -1] }[e.key]
              if (!d) return
              e.preventDefault()
              if (mover({ alto: alto + d[0], hueco: hueco + d[1] })) onSoltar?.()
            }}
            className="absolute -mb-[22px] -ml-[22px] grid size-11 place-items-center"
            style={{ left: ancho, bottom: alta }}
          >
            <span className="size-8 rounded-full border-4 border-white shadow-md" style={{ background: color }} />
          </span>
        )}
      </div>
      <p className="mt-2 text-center text-base font-medium text-zinc-600" data-silencio>
        {hueco ? `${hueco} ${hueco > 1 ? 'tiempos' : 'tiempo'} de silencio` : 'Sin silencio'}
        {hueco === HUECO && ': un compás entero'}
      </p>
    </div>
  )
}
