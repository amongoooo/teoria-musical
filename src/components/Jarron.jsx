import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { prepararChoques, sonarChoque } from '../audio/pelotitas.js'
import { guardarSitios, sitiosDe } from '../progress/jarron.js'
import { ALTO, COLOR_MES, POR_JARRON, crearMundo, formaDe, mesDe, vidrioDe } from '../theory/pelotitas.js'
import { RESORTE } from '../ui/movimiento.js'

// El dibujo mide 104 × 146: x = 0 de la jarra va en 52 y su y = 0, en 12.
const [AN, AL, CX, CY] = [104, 146, 52, 12]

/** El contorno de vidrio, apenas por fuera de las pelotitas. */
function contorno(forma) {
  const d = forma.lado.map(([x, y]) => [x + 1.2, y + (y / ALTO) ** 8 * 1.2])
  const t = (s) => d.map(([x, y]) => `${(CX + s * x).toFixed(1)} ${(CY + y).toFixed(1)}`)
  return `M${t(-1).join('L')}L${t(1).reverse().join('L')}`
}

/** Una pelotita de cada color, ya sombreada, para copiarla 50 veces por cuadro. */
const TINTES = new Map()
function tinte(mes) {
  if (!TINTES.has(mes)) {
    const l = document.createElement('canvas')
    l.width = l.height = 96
    const g = l.getContext('2d')
    g.beginPath()
    g.arc(48, 48, 47, 0, 7)
    g.fillStyle = COLOR_MES[mes]
    g.fill()
    g.clip()
    const s = g.createRadialGradient(36, 32, 6, 48, 48, 50)
    s.addColorStop(0, 'rgb(255 255 255 / 0.5)')
    s.addColorStop(0.35, 'rgb(255 255 255 / 0.08)')
    s.addColorStop(0.75, 'rgb(0 0 0 / 0)')
    s.addColorStop(1, 'rgb(0 0 0 / 0.22)')
    g.fillStyle = s
    g.fillRect(0, 0, 96, 96)
    TINTES.set(mes, l)
  }
  return TINTES.get(mes)
}

function pintar(lienzo, bolas, beats, elegido) {
  const ancho = Math.round(lienzo.clientWidth * Math.min(3, window.devicePixelRatio || 1))
  if (!ancho) return
  const e = ancho / AN
  if (lienzo.width !== ancho) {
    lienzo.width = ancho
    lienzo.height = Math.round(AL * e)
  }
  const g = lienzo.getContext('2d')
  g.clearRect(0, 0, lienzo.width, lienzo.height)
  const mes = new Map(beats.map((b) => [b.id, mesDe(b.f)]))
  for (const b of bolas) {
    if (!mes.has(b.id)) continue
    g.globalAlpha = elegido === null || elegido === b.id ? 1 : 0.25
    g.drawImage(tinte(mes.get(b.id)), (CX + b.x - b.r) * e, (CY + b.y - b.r) * e, 2 * b.r * e, 2 * b.r * e)
  }
}

/**
 * Una jarra con sus pelotitas: una por beat, del color de su mes (theory/pelotitas.js). Grande en #/jarron, donde se
 * revuelven con el dedo; quieta y chica en la repisa, en Inicio y al escoger jarra.
 *  - beats: los de ESTA jarra (hasta 50) · jarra: { forma, vidrio }
 *  - elegido: id del beat que se ve, o null; los demás se apagan
 *  - cae: id del beat que entra cayendo al montarse (uno que llega después siempre cae)
 *  - onTocar(id | null): con esto las pelotitas están vivas; tocar una la elige, arrastrar revuelve
 */
export default function Jarron({ beats, jarra, elegido = null, cae = null, onTocar, className = 'w-full', etiqueta }) {
  const forma = formaDe(jarra.forma)
  const vidrio = vidrioDe(jarra.vidrio)
  const ref = useRef(null)
  const quieto = useReducedMotion()
  const vivo = Boolean(onTocar)
  const mundo = useRef(null)
  const datos = useRef({})
  const toque = useRef(null)
  // Al cambiar de forma ya no cae nada: todas aparecen acomodadas.
  const primera = useRef(forma.id)
  const [cayendo, setCayendo] = useState(false)

  useLayoutEffect(() => {
    Object.assign(datos.current, { beats, elegido })
  })

  const redibujar = () => ref.current && pintar(ref.current, mundo.current?.bolas ?? [], datos.current.beats, datos.current.elegido)
  const guarda = () => mundo.current && vivo && guardarSitios(mundo.current.forma.id, Object.fromEntries(mundo.current.sitios()))
  const despertar = () => {
    if (datos.current.raf) return
    let antes = 0
    let debe = 0
    const cuadro = (h) => {
      // Siempre 60 pasos por segundo, aunque la pantalla vaya a 120 o se atrase.
      debe = Math.min(3, debe + (antes ? (h - antes) / 16.67 : 1))
      antes = h
      let sigue = true
      for (; debe >= 0.99 && sigue; debe--) sigue = mundo.current.paso(sonarChoque)
      redibujar()
      if (sigue) datos.current.raf = requestAnimationFrame(cuadro)
      else {
        datos.current.raf = 0
        setCayendo(false)
        guarda()
      }
    }
    datos.current.raf = requestAnimationFrame(cuadro)
  }

  // Un mundo por forma; lo que no cae ya está en su lugar.
  useLayoutEffect(() => {
    const m = crearMundo(forma.id)
    const entra = vivo && !quieto && forma.id === primera.current ? cae : null
    const s = sitiosDe(beats, forma.id, entra)
    beats.forEach((b) => s[b.id] && m.poner(b.id, s[b.id]))
    mundo.current = m
    redibujar()
    return () => {
      clearTimeout(datos.current.espera)
      if (!datos.current.raf) return
      cancelAnimationFrame(datos.current.raf)
      datos.current.raf = 0
      guarda()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forma.id])

  // Beats que llegan, caen; los que se van, dejan su hueco.
  useLayoutEffect(() => {
    const m = mundo.current
    const estan = new Set(m.bolas.map((b) => b.id))
    const ids = new Set(beats.map((b) => b.id))
    const llegan = beats.filter((b) => !estan.has(b.id))
    const sobran = [...estan].filter((id) => !ids.has(id))
    if (llegan.length || sobran.length) {
      sobran.forEach(m.quitar)
      if (!vivo || quieto) {
        const s = sitiosDe(beats, forma.id)
        llegan.forEach((b) => m.poner(b.id, s[b.id]))
      } else {
        m.olvidar()
        llegan.forEach((b) => m.poner(b.id))
        if (llegan.length) setCayendo(true)
      }
      clearTimeout(datos.current.espera)
      // Lo que llega espera a que se cierre la hoja: se ve caer.
      if (vivo) datos.current.espera = setTimeout(despertar, llegan.length ? 380 : 0)
    }
    redibujar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beats, elegido, forma.id])

  useEffect(() => {
    const o = new ResizeObserver(redibujar)
    o.observe(ref.current)
    return () => o.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const punto = (e) => {
    const c = ref.current.getBoundingClientRect()
    return [((e.clientX - c.left) / c.width) * AN - CX, ((e.clientY - c.top) / c.height) * AL - CY]
  }
  const gestos = vivo && {
    onPointerDown: (e) => {
      if (toque.current) return
      e.currentTarget.setPointerCapture(e.pointerId)
      prepararChoques()
      toque.current = { dedo: e.pointerId, x: e.clientX, y: e.clientY, id: mundo.current.cerca(...punto(e)), movio: false }
    },
    onPointerMove: (e) => {
      const t = toque.current
      if (t?.dedo !== e.pointerId) return
      if (!t.movio && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 7) return
      t.movio = true
      mundo.current.jalar(...punto(e), t.id)
      despertar()
    },
    onPointerUp: (e) => {
      const t = toque.current
      if (t?.dedo !== e.pointerId) return
      toque.current = null
      mundo.current.soltar()
      if (!t.movio) onTocar(t.id)
    },
    onPointerCancel: () => {
      toque.current = null
      mundo.current.soltar()
    },
  }

  const tapado = beats.length === POR_JARRON && !cayendo
  const [boca, arriba] = forma.lado[0]
  const borde = CY + arriba
  const linea = contorno(forma)
  const raya = vidrio.id === 'claro' ? 'var(--color-tierra)' : vidrio.color
  return (
    <div
      className={`relative shrink-0 ${vivo ? 'cursor-grab touch-none select-none active:cursor-grabbing' : ''} ${className}`}
      style={{ aspectRatio: `${AN} / ${AL}` }}
      data-jarron={beats.length}
      data-forma={forma.id}
      data-vidrio={vidrio.id}
      data-tapado={tapado || undefined}
      data-cayendo={cayendo || undefined}
      {...gestos}
    >
      <svg viewBox={`0 0 ${AN} ${AL}`} className="absolute inset-0 size-full" aria-hidden>
        <path d={`${linea}Z`} style={{ fill: vidrio.id === 'claro' ? 'var(--color-white)' : `color-mix(in srgb, ${vidrio.color} 16%, var(--color-white))` }} />
      </svg>
      <canvas ref={ref} role={etiqueta ? 'img' : undefined} aria-label={etiqueta} aria-hidden={etiqueta ? undefined : true} className="absolute inset-0 size-full" />
      <svg viewBox={`0 0 ${AN} ${AL}`} className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={`${linea}M${CX - boca - 4} ${borde}H${CX + boca + 4}`} strokeWidth={2.6} style={{ stroke: vidrio.color }} />
        {tapado && (
          <motion.path
            d={`M${CX - boca + 3} ${borde - 11}H${CX + boca - 3}L${CX + boca - 6} ${borde + 5}H${CX - boca + 6}Z`}
            strokeWidth={1.2}
            style={{ fill: raya, stroke: raya }}
            initial={vivo && !quieto ? { y: -34, opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            transition={RESORTE.suave}
          />
        )}
      </svg>
    </div>
  )
}
