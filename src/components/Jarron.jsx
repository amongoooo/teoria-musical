import { motion, useReducedMotion } from 'motion/react'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ALTO, ANCHO, COLOR_MES, POR_JARRON, caminosDe, mallaDe, medioAncho, mesDe, punitoEn, tonoDe } from '../theory/arena.js'
import { RESORTE } from '../ui/movimiento.js'

const RGB = COLOR_MES.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))

/** El contorno de vidrio, un poco por fuera de la arena (viewBox 104 × 146: la malla empieza en 2, 12). */
const lado = (s) => Array.from({ length: ALTO / 2 }, (_, i) => `${(52 + s * (medioAncho(i * 2) + 1.2)).toFixed(1)} ${(i * 2 * 1.026 + 12).toFixed(1)}`)
const CONTORNO = `M${lado(-1).join('L')}L${lado(1).reverse().join('L')}`

function pintar(lienzo, beats, malla, elegido = 0, vuelan = []) {
  const c = lienzo.getContext('2d')
  const im = c.createImageData(ANCHO, ALTO)
  const punto = (i, n) => {
    const [r, g, b] = RGB[mesDe(beats[n - 1].f)]
    const t = tonoDe(i, n)
    im.data.set([r * t, g * t, b * t, elegido && elegido !== n ? 70 : 255], i * 4)
  }
  malla.forEach((n, i) => n && punto(i, n))
  vuelan.forEach(([x, y, n]) => punto(y * ANCHO + x, n))
  c.putImageData(im, 0, 0)
}

/**
 * Un jarrón con su arena: un puñito por beat, del color de su mes (theory/arena.js). Se usa grande en #/jarron y chico
 * en la repisa y en Inicio.
 *  - beats: los de ESTE jarrón (hasta 50), del más viejo al más nuevo
 *  - elegido: número del puñito que se ve (1…50) o 0; los demás se apagan
 *  - cae: clave nueva cada vez que el último puñito entra cayendo (null = ya está puesto)
 *  - onTocar(n): el puñito tocado, o 0
 */
export default function Jarron({ beats, elegido = 0, cae = null, onTocar, className = 'w-full', etiqueta }) {
  const ref = useRef(null)
  const quieto = useReducedMotion()
  const malla = useMemo(() => mallaDe(beats.length), [beats.length])
  const anima = cae !== null && !quieto && beats.length > 0
  const [caido, setCaido] = useState(null)

  useLayoutEffect(() => {
    const lienzo = ref.current
    if (!anima) {
      pintar(lienzo, beats, malla, elegido)
      return
    }
    const n = beats.length
    const caminos = caminosDe(n)
    const m = mallaDe(n - 1)
    const listo = new Uint8Array(caminos.length)
    const t0 = performance.now()
    pintar(lienzo, beats, m)
    let raf = 0
    const paso = (h) => {
      const c = Math.max(0, h - t0) / 16.7
      const vuelan = []
      let faltan = 0
      caminos.forEach((k, q) => {
        if (listo[q]) return
        const t = c - (q / caminos.length) * 48
        if (t < 0) return faltan++
        const p = Math.min(k.length - 1, Math.floor(t * 1.6 + t * t * 0.06))
        const [x, y] = k[p]
        if (p < k.length - 1) {
          faltan++
          vuelan.push([x, y, n])
        } else {
          m[y * ANCHO + x] = n
          listo[q] = 1
        }
      })
      pintar(lienzo, beats, m, 0, vuelan)
      if (faltan) raf = requestAnimationFrame(paso)
      else setCaido(cae)
    }
    raf = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(raf)
  }, [beats, malla, elegido, anima, cae])

  const tapado = beats.length === POR_JARRON && (!anima || caido === cae)
  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{ aspectRatio: '104 / 146' }}
      data-jarron={beats.length}
      data-tapado={tapado || undefined}
      data-cayendo={(anima && caido !== cae) || undefined}
      onClick={
        onTocar &&
        ((e) => {
          const c = ref.current.getBoundingClientRect()
          onTocar(punitoEn(malla, Math.floor(((e.clientX - c.left) / c.width) * ANCHO), Math.floor(((e.clientY - c.top) / c.height) * ALTO)))
        })
      }
    >
      <svg viewBox="0 0 104 146" className="absolute inset-0 size-full" aria-hidden>
        <path d={`${CONTORNO}Z`} style={{ fill: 'var(--color-white)' }} />
      </svg>
      <canvas
        ref={ref}
        width={ANCHO}
        height={ALTO}
        role={etiqueta ? 'img' : undefined}
        aria-label={etiqueta}
        aria-hidden={etiqueta ? undefined : true}
        className="absolute"
        style={{ left: `${200 / 104}%`, top: `${1200 / 146}%`, width: `${10000 / 104}%`, height: `${13000 / 146}%`, imageRendering: 'pixelated' }}
      />
      <svg viewBox="0 0 104 146" className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 62Q8 78 13 98" strokeWidth={3} opacity={0.5} style={{ stroke: 'var(--color-blanco)' }} />
        <path d={`${CONTORNO}M22 12H82`} strokeWidth={2.6} style={{ stroke: 'var(--color-zinc-400)' }} />
        {tapado && (
          <motion.path
            d="M29 1H75L72 17H32Z"
            strokeWidth={1.2}
            style={{ fill: 'var(--color-tierra)', stroke: 'var(--color-tierra)' }}
            initial={anima ? { y: -34, opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            transition={RESORTE.suave}
          />
        )}
      </svg>
    </div>
  )
}
