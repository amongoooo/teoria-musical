import { useEffect, useRef } from 'react'
import { ABAJO_HOOK, ACORDES_HOOK, ARRIBA_HOOK, LARGO_HOOK, MAXIMA, MINIMA, fraseHook, nombreDe, vivas } from '../theory/hook.js'
import { COMPAS } from '../theory/motivo.js'
import { Notas, useMotivo } from './Motivo.jsx'
import { ponerLinea } from './Silueta.jsx'

const FILAS = ARRIBA_HOOK - ABAJO_HOOK + 1
const arribaDe = (e) => `${(100 * (ARRIBA_HOOK - e + 0.5)) / FILAS}%`

/** El bucle de un hook ({ notas, callan }): dos vueltas sobre cuatro acordes. Cada compás lleva su línea azul (`lineas`). `alOir(ms)`. */
export function useHook(x, alOir) {
  const lineas = [useRef(null), useRef(null)]
  const suena = useMotivo(fraseHook(x), (dt, c, en) => {
    ponerLinea(lineas[c % 2], en % 1)
    ponerLinea(lineas[1 - (c % 2)], null)
    alOir?.(dt)
  })
  useEffect(() => {
    if (!suena.sonando) lineas.forEach((l) => ponerLinea(l, null))
  }, [suena.sonando])
  return { ...suena, lineas }
}

/**
 * PÚLELO (R11, M3.5): los dos compases de un hook, uno sobre otro para que cada nota quepa en el dedo.
 *  - notas, callan · onCallar(i): tocar una la calla o la regresa · onMover(i, e): arrastrarla la mueve por la escala · onElegir(i), elegida
 *  - silabas: [{ texto, tonica }], una por nota que suena · oro: [notas] · estado: 'bien' | 'rojo', con `corregidos: [notas]`
 */
export default function DosCompases({ notas, callan, onCallar, onMover, onElegir, elegida, silabas, oro = [], estado = null, corregidos = [], lineas, alto = 'h-28' }) {
  const jala = useRef(null)
  const movio = useRef(false)
  const activo = !estado && Boolean(onCallar || onMover)
  const orden = vivas({ notas: notas.map((_, i) => i), callan })
  const letra = (i) => (callan.includes(i) ? null : silabas?.[orden.indexOf(i)])
  const color = (i) => {
    const roja = corregidos.includes(i)
    if (callan.includes(i)) return `border-2 border-dashed ${roja ? 'border-mal' : 'border-zinc-400'}`
    if (estado) return roja ? 'bg-mal-relleno' : 'bg-bien-relleno'
    return `${oro.includes(i) ? 'bg-fijate ring-2 ring-zinc-900' : 'bg-melodia-relleno'} ${onMover && elegida === i ? 'outline outline-2 outline-offset-2 outline-zinc-900' : ''}`
  }
  /** La nota de ese compás más cerca del dedo. */
  const cerca = (c, x, caja) => {
    const p = c * COMPAS + (COMPAS * (x - caja.left)) / caja.width
    const lejos = (i) => Math.max(0, notas[i][0] - p, p - notas[i][0] - notas[i][1])
    return notas.flatMap(([q], i) => (Math.floor(q / COMPAS) === c ? [i] : [])).sort((a, b) => lejos(a) - lejos(b))[0]
  }
  const toca = (i) => {
    onElegir?.(i)
    onCallar?.(i)
  }
  return (
    <div className="flex flex-col gap-2" data-hook={notas.map((z, i) => (callan.includes(i) ? `(${z[2]})` : z[2])).join()}>
      {[0, 1].map((c) => {
        const suyas = notas.flatMap(([p], i) => (Math.floor(p / COMPAS) === c ? [i] : []))
        return (
          <div
            key={c}
            className={`relative isolate w-full select-none overflow-hidden rounded-3xl border border-zinc-200 bg-white ${alto} ${activo ? 'cursor-pointer' : ''}`}
            style={{ touchAction: activo && onMover ? 'none' : undefined }}
            role="group"
            aria-label={`Compás ${c + 1}`}
            data-aire
            data-compas-hook={c}
            onPointerDown={(e) => {
              movio.current = false
              if (!activo || !onMover) return
              const caja = e.currentTarget.getBoundingClientRect()
              const i = cerca(c, e.clientX, caja)
              if (i === undefined) return
              onElegir?.(i)
              e.currentTarget.setPointerCapture(e.pointerId)
              jala.current = { i, y: e.clientY, e: notas[i][2], fila: caja.height / FILAS }
            }}
            onPointerMove={(e) => {
              const j = jala.current
              if (!j) return
              const va = Math.max(MINIMA, Math.min(MAXIMA, j.e + Math.round((j.y - e.clientY) / j.fila)))
              if (va === notas[j.i][2]) return
              movio.current = true
              onMover(j.i, va)
            }}
            onPointerUp={() => (jala.current = null)}
            onPointerCancel={() => (jala.current = null)}
            onClick={(e) => {
              if (!activo || movio.current) return
              const i = e.detail ? cerca(c, e.clientX, e.currentTarget.getBoundingClientRect()) : Number(e.target.dataset.nota ?? NaN)
              if (notas[i]) toca(i)
            }}
          >
            <span className="absolute bottom-1 right-3 font-dato text-sm font-medium text-zinc-600">
              {ACORDES_HOOK[c]} · {ACORDES_HOOK[c + 2]}
            </span>
            <Notas notas={suyas.map((i) => [notas[i][0] - c * COMPAS, notas[i][1], notas[i][2]])} abajo={ABAJO_HOOK} arriba={ARRIBA_HOOK} alto={14} clase={(k) => color(suyas[k])} />
            {suyas.map((i) => {
              const s = letra(i)
              return (
                s && (
                  <span
                    key={i}
                    className={`pointer-events-none absolute whitespace-nowrap text-sm ${s.tonica ? 'font-bold' : ''} ${oro.includes(i) ? 'text-fijate-tinta' : 'text-zinc-800'}`}
                    style={{ left: `calc(${(100 * (notas[i][0] - c * COMPAS)) / COMPAS}% + 3px)`, top: `calc(${arribaDe(notas[i][2])} + ${notas[i][2] < 2 ? '-28px' : '7px'})` }}
                  >
                    {s.texto}
                  </span>
                )
              )
            })}
            {activo &&
              suyas.map((i) => (
                <button
                  key={i}
                  type="button"
                  data-nota={i}
                  data-callada={callan.includes(i) || undefined}
                  data-oro={oro.includes(i) || undefined}
                  aria-pressed={onCallar ? !callan.includes(i) : undefined}
                  aria-label={`Compás ${c + 1}, ${nombreDe(notas[i][2])}${callan.includes(i) ? ', callada' : ''}${oro.includes(i) ? ', por revisar' : ''}`}
                  onFocus={(e) => e.target.matches(':focus-visible') && onElegir?.(i)}
                  onKeyDown={(e) => {
                    const mas = { ArrowUp: 1, ArrowDown: -1 }[e.key]
                    if (!mas || !onMover) return
                    e.preventDefault()
                    onMover(i, Math.max(MINIMA, Math.min(MAXIMA, notas[i][2] + mas)))
                  }}
                  className="absolute inset-y-0 rounded-xl"
                  style={{ left: `${(100 * (notas[i][0] - c * COMPAS)) / COMPAS}%`, width: `${(100 * notas[i][1]) / COMPAS}%` }}
                />
              ))}
            <span ref={lineas[c]} className="pointer-events-none absolute inset-y-0 z-20 w-0.5 rounded-full bg-sky-500 opacity-0" />
          </div>
        )
      })}
    </div>
  )
}

/** Un hook en una tira. `original`: sus notas; las que no están ahí van en oro. */
export function HookChico({ notas, original = notas, alto = 48 }) {
  const es = [...notas, ...original].map((z) => z[2])
  const [a, b] = [Math.min(...es), Math.max(...es)]
  const suya = (z) => original.some((o) => o.join() === z.join())
  return (
    <span className="relative block w-full" style={{ height: alto }} role="img" aria-label="El dibujo del hook" data-hook-chico>
      <Notas notas={notas} abajo={a - 1} arriba={b + 1} largo={LARGO_HOOK} alto={6} clase={(i) => (suya(notas[i]) ? 'bg-zinc-500' : 'bg-fijate ring-1 ring-zinc-900')} />
    </span>
  )
}
