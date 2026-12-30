import { useEffect, useMemo, useRef, useState } from 'react'
import { ZONAS, fraseMundo, modoDe } from '../theory/cine.js'
import Pulsable from '../ui/Pulsable.jsx'
import { useMotivo } from './Motivo.jsx'

// «El mapa» (R26, A4.5): tres zonas, un personaje que camina y un modo en cada una. El modo entra en el siguiente compás.
const ANCHO = 343
const Z = ANCHO / 3
const zonaDe = (x) => Math.min(2, Math.max(0, Math.floor(x / Z)))
const centro = (z) => Z * (z + 0.5)

export const PERSONA = (
  <>
    <circle cy="-25" r="7" />
    <path d="M-6 -15h12l2 15H2l-2-7-2 7h-6Z" />
  </>
)

/**
 * El personaje y lo que suena donde está. `modos`: el de cada zona · `capa`: el enemigo · `alEntrar(que)`: lo que empezó a sonar en este compás.
 * Todo se lee al empezar cada compás: por eso un cambio espera.
 */
export function useMundo({ modos, capa = false, tema, alEntrar }) {
  const [x, setX] = useState(centro(0) - 7)
  const [suyo, setSuyo] = useState(null)
  const [golpe, setGolpe] = useState(null)
  const lugar = useRef(x)
  const viaje = useRef(0)
  const compas = useRef(null)
  const vivo = useRef(null)
  vivo.current = { modos, capa, alEntrar }
  const frase = useMemo(
    () =>
      fraseMundo({
        tema,
        ahora: () => {
          const zona = zonaDe(lugar.current)
          return { zona, modo: vivo.current.modos[zona], capa: vivo.current.capa }
        },
      }),
    [tema],
  )
  const suena = useMotivo(frase, (_ms, c, donde) => {
    setGolpe(Math.floor((donde % 1) * 4))
    if (c === compas.current) return
    compas.current = c
    const que = frase.entro()
    setSuyo(que)
    vivo.current.alEntrar?.(que)
  })
  const { sonando } = suena
  useEffect(() => {
    if (sonando) return
    compas.current = null
    setSuyo(null)
    setGolpe(null)
  }, [sonando])
  useEffect(() => () => cancelAnimationFrame(viaje.current), [])
  const poner = (a) => {
    lugar.current = Math.max(12, Math.min(ANCHO - 12, a))
    setX(lugar.current)
  }
  const ir = (z) => {
    cancelAnimationFrame(viaje.current)
    const de = lugar.current
    const a = centro(z)
    const t0 = performance.now()
    const dura = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 260 + Math.abs(a - de) * 2
    const anda = (t) => {
      const f = Math.min(1, Math.max(0, t - t0) / dura)
      poner(de + (a - de) * f)
      if (f < 1) viaje.current = requestAnimationFrame(anda)
    }
    viaje.current = requestAnimationFrame(anda)
    suena.empezar()
  }
  const arrastrar = (a) => {
    cancelAnimationFrame(viaje.current)
    poner(a)
  }
  return { ...suena, x, zona: zonaDe(x), suyo, golpe, ir, arrastrar }
}

/** `marca`: { zona: 'oro' | 'rojo' } · `estado`: 'bien' | 'rojo' cuando ya se comprobó. */
export default function ElMundo({ mundo, modos, nombres = ZONAS, marca = {}, estado = null }) {
  const { x, zona, suyo, golpe, sonando } = mundo
  const mano = useRef(null)
  const enSvg = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    return ((e.clientX - b.left) / b.width) * ANCHO
  }
  const enemigo = Boolean(suyo?.capa)
  return (
    <div className="flex flex-col gap-2" data-mundo={modos.join()} data-zona={zona} data-suena={suyo ? `${suyo.modo}${enemigo ? '+enemigo' : ''}` : ''}>
      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white">
        <svg
          viewBox={`0 0 ${ANCHO} 170`}
          className="block h-auto w-full cursor-pointer touch-pan-y select-none"
          role="slider"
          tabIndex={0}
          aria-label="Tu personaje"
          aria-valuemin={0}
          aria-valuemax={2}
          aria-valuenow={zona}
          aria-valuetext={`${nombres[zona]}, ${modoDe(modos[zona]).nombre}`}
          onPointerDown={(e) => {
            mano.current = { x: e.clientX, si: false }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!mano.current) return
            if (Math.abs(e.clientX - mano.current.x) > 5) mano.current.si = true
            if (mano.current.si) mundo.arrastrar(enSvg(e))
          }}
          onPointerUp={(e) => {
            if (mano.current && !mano.current.si) mundo.ir(zonaDe(enSvg(e)))
            else if (mano.current) mundo.empezar()
            mano.current = null
          }}
          onPointerCancel={() => {
            mano.current = null
          }}
          onKeyDown={(e) => {
            const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
            if (!s) return
            e.preventDefault()
            mundo.ir(Math.max(0, Math.min(2, zona + s)))
          }}
        >
          <rect width={Z + 1} height="170" fill="var(--color-celeste-suave)" />
          <rect x={Z} width={Z + 1} height="170" fill="var(--color-turquesa-suave)" />
          <rect x={2 * Z} width={Z + 1} height="170" fill="var(--color-pizarra)" />
          <circle cx="26" cy="28" r="11" fill="var(--color-dia)" />
          <path d="M34 126V96l22-17 22 17v30Z" fill="var(--color-naranja)" />
          <path d="M50 126v-17h12v17Z" fill="var(--color-tierra)" />
          <path d="M140 128l15-54 15 54ZM167 128l18-68 18 68ZM199 128l13-45 13 45Z" fill="var(--color-turquesa)" />
          <path d={`M${2 * Z} 0H${ANCHO}V44l-12 26-11-28-15 38-15-42-13 24-10-24-12 32-13-36-13 20Z`} fill="var(--color-negro)" />
          <path d={`M0 126H${ANCHO}V170H0Z`} fill="var(--color-tierra-suave)" />
          <g
            style={{ transform: `translate(${x > ANCHO - 50 ? x - 34 : x + 34}px, 140px)`, opacity: enemigo ? 1 : 0, transition: 'opacity 200ms' }}
            aria-hidden="true"
          >
            <path d="M-13 0v-16a13 13 0 0 1 26 0V0l-6-5-7 5-7-5Z" fill="var(--color-negro)" />
            <circle cx="-5" cy="-16" r="2.6" fill="var(--color-rojo)" />
            <circle cx="5" cy="-16" r="2.6" fill="var(--color-rojo)" />
          </g>
          <g transform={`translate(${x} 140)`} fill="var(--color-blanco)" stroke="var(--color-negro)" strokeWidth="2" strokeLinejoin="round">
            {PERSONA}
          </g>
        </svg>
        <div className="grid grid-cols-3 gap-1.5 p-1.5">
          {modos.map((m, i) => {
            const suenaAqui = suyo?.zona === i
            const borde = marca[i] === 'oro' ? 'border-fijate' : marca[i] === 'rojo' ? 'border-mal' : estado === 'bien' ? 'border-bien' : zona === i ? 'border-zinc-900' : 'border-transparent'
            return (
              <Pulsable
                key={i}
                data-ir={i}
                data-marca={marca[i] ?? ''}
                aria-label={`Ir a ${nombres[i]}, ${modoDe(m).nombre}`}
                onClick={() => mundo.ir(i)}
                className={`flex min-h-13 min-w-0 flex-col items-center justify-center rounded-2xl border-2 px-1 transition-colors duration-200 ${borde} ${suenaAqui ? 'bg-armonia-relleno text-blanco' : marca[i] === 'oro' ? 'bg-fijate-suave text-zinc-900' : 'bg-zinc-100 text-zinc-900'}`}
              >
                <span className={`max-w-full truncate text-[13px] leading-4 ${suenaAqui ? '' : 'text-zinc-600'}`}>{nombres[i]}</span>
                <span className="text-base font-semibold leading-5">{modoDe(m).nombre}</span>
              </Pulsable>
            )
          })}
        </div>
      </div>
      <div className="flex h-3 items-center justify-center gap-2.5" aria-hidden="true">
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className={`h-2 rounded-full ${k ? 'w-2' : 'w-5'} ${sonando && golpe === k ? 'bg-armonia' : 'bg-zinc-200'}`} />
        ))}
      </div>
    </div>
  )
}
