import { animate, motionValue, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { clicDisco } from '../audio/disco.js'
import { noteOff, noteOn, startAudio } from '../audio/engine.js'
import { CASILLAS, LUGARES, PASO, anguloDe, cifradoDe, kDe, lugarDe, notasDe, tonalidadRueda } from '../theory/rueda.js'
import { claro, oscuro, tinta } from '../ui/color.js'
import useRuedaMouse from '../ui/useRuedaMouse.js'

// RUEDA DE ACORDES (#/rueda; propuesta aprobada: https://claude.ai/artifact/7n9iSLJDhPpVzJS5NQ17WL; pedido del usuario:
// «que sea como un teléfono de los viejitos que se le da vuelta»): el disco gira con el dedo y la ventana se queda
// quieta. El ángulo vive en un motionValue y se pinta directo en el SVG (sin volver a dibujar React en cada cuadro);
// React solo se entera cuando cambia la tonalidad.

/** Radios de los anillos (en px a 375 px de ancho): buje · mayores · menores · disminuidos. */
const R = [74, 126, 168, 206]
const RADIOS = { mayor: [R[0], R[1]], menor: [R[1], R[2]], dis: [R[2], R[3]] }
const MITAD = { mayor: PASO / 2, menor: PASO / 4, dis: PASO / 4 } // medio ancho de una casilla, en grados
const BRILLO_MS = 650
const TOQUE_PX = 7 // lo que se puede mover el dedo sin que deje de ser un toque
const GIRO = { type: 'spring', stiffness: 190, damping: 23 }

const mod = (a, n) => ((a % n) + n) % n
const punto = (r, g) => {
  const a = ((g - 90) * Math.PI) / 180
  return [r * Math.cos(a), r * Math.sin(a)]
}
const p = (r, g) => punto(r, g).map((v) => v.toFixed(2)).join(' ')
const arco = (r, g, sentido = 1) => `A${r} ${r} 0 0 ${sentido} ${p(r, g)}`
const sector = ({ anillo, g }) => {
  const [a, b] = RADIOS[anillo]
  const m = MITAD[anillo]
  return `M${p(b, g - m)}${arco(b, g + m)}L${p(a, g + m)}${arco(a, g - m, 0)}Z`
}
/** El contorno de la ventana: tres mayores, encima tres menores y en la punta el disminuido. */
const MARCO = `M${p(R[0], -45)}L${p(R[1], -45)}${arco(R[1], -22.5)}L${p(R[2], -22.5)}${arco(R[2], -7.5)}L${p(R[3], -7.5)}${arco(R[3], 7.5)}L${p(R[2], 7.5)}${arco(R[2], 22.5)}L${p(R[1], 22.5)}${arco(R[1], 45)}L${p(R[0], 45)}${arco(R[0], -45, 0)}Z`

const medio = (anillo) => (RADIOS[anillo][0] + RADIOS[anillo][1]) / 2
/** Dentro de la ventana, cuánto sube la letra y cuánto baja su número. */
const LETRA = { mayor: { sube: 9, baja: 13 }, menor: { sube: 7, baja: 10 }, dis: { sube: 7, baja: 10 } }
const FUENTE = {
  mayor: 'font-titulo text-[21px] font-bold',
  menor: 'font-sans text-[15px] font-semibold',
  dis: 'font-sans text-[14px] font-semibold',
}
const HOYOS = Array.from({ length: 12 }, (_, i) => i * PASO + PASO / 2)

/**
 * Props:
 *  - color: el del área
 *  - inicio: { k, menor } con lo que empieza
 *  - onCambio({ k, menor })
 */
export default function RuedaAcordes({ color, inicio, onCambio }) {
  const [k, setK] = useState(inicio.k)
  const [menor, setMenor] = useState(inicio.menor)
  const [suena, setSuena] = useState(-1)
  const [ang] = useState(() => motionValue(anguloDe(inicio.k)))
  const reducir = useReducedMotion()
  const svg = useRef(null)
  const disco = useRef(null)
  const giro = useRef(null)
  const destino = useRef(ang.get()) // a dónde va el disco: dos pasos seguidos se suman a este, no a lo que se ve
  const dedo = useRef(null)
  const acorde = useRef({ notas: [], timer: 0 })
  const t = tonalidadRueda(k, menor)

  useEffect(() => onCambio?.({ k, menor }), [k, menor, onCambio])

  // Pinta el ángulo: el disco gira y las letras se quedan derechas. Las de la ventana suben un poco para dejarle
  // lugar a su número, que las acompaña hasta el tope.
  useLayoutEffect(() => {
    const letras = [...disco.current.querySelectorAll('[data-letra]')]
    const sombras = [...disco.current.querySelectorAll('[data-sombra]')]
    const numeros = [...svg.current.querySelectorAll('[data-numero]')]
    const pintar = (v) => {
      const ahora = kDe(v)
      const resto = v - anguloDe(ahora, v)
      disco.current?.setAttribute('transform', `rotate(${v})`)
      letras.forEach((el, i) => {
        const { anillo, g } = CASILLAS[i]
        const [x, y] = punto(medio(anillo), g + v)
        const sube = lugarDe(CASILLAS[i], ahora) ? LETRA[anillo].sube : 0
        el.setAttribute('transform', `rotate(${-v}) translate(${x} ${y - sube})`)
      })
      numeros.forEach((el, i) => {
        const { anillo, g } = LUGARES[i]
        const [x, y] = punto(medio(anillo), g + resto)
        el.setAttribute('transform', `translate(${x} ${y + LETRA[anillo].baja})`)
      })
      sombras.forEach((el) => el.setAttribute('transform', `rotate(${-v})`))
    }
    pintar(ang.get())
    let antes = kDe(ang.get())
    return ang.on('change', (v) => {
      pintar(v)
      const nueva = kDe(v)
      if (nueva === antes) return
      antes = nueva
      clicDisco()
      setK(nueva)
    })
  }, [ang])

  const callar = () => {
    clearTimeout(acorde.current.timer)
    acorde.current.notas.forEach(noteOff)
    acorde.current.notas = []
  }
  useEffect(
    () => () => {
      giro.current?.stop()
      callar()
    },
    [],
  )

  const ir = (a, velocity = 0) => {
    giro.current?.stop()
    destino.current = a
    giro.current = animate(ang, a, reducir ? { duration: 0 } : { ...GIRO, velocity })
  }
  const pasos = (n) => {
    startAudio()
    ir(Math.round(destino.current / PASO) * PASO - n * PASO)
  }

  const tocar = (i) => {
    startAudio()
    callar()
    const notas = notasDe(CASILLAS[i], kDe(destino.current))
    notas.forEach((n) => noteOn(n, 0.45))
    setSuena(i)
    acorde.current = {
      notas,
      timer: setTimeout(() => {
        callar()
        setSuena(-1)
      }, 1100),
    }
  }
  // La casilla que suena se prende un momento (menos de lo que dura el acorde).
  useEffect(() => {
    if (suena < 0) return
    const timer = setTimeout(() => setSuena(-1), BRILLO_MS)
    return () => clearTimeout(timer)
  }, [suena])

  const pareja = () => {
    startAudio()
    clicDisco()
    setMenor((m) => !m)
  }
  /** Una casilla de la ventana suena; una de fuera, el disco la trae. */
  const tocarCasilla = (i) => {
    if (lugarDe(CASILLAS[i], kDe(destino.current))) {
      ir(destino.current)
      tocar(i)
    } else ir(anguloDe(CASILLAS[i].k, ang.get()))
  }

  // ——— El dedo ———
  const lugar = (e) => {
    const b = svg.current.getBoundingClientRect()
    const z = (2 * R[3] + 12) / b.width
    const x = (e.clientX - b.left - b.width / 2) * z
    const y = (e.clientY - b.top - b.height / 2) * z
    return { x, y, r: Math.hypot(x, y), g: (Math.atan2(x, -y) * 180) / Math.PI }
  }
  /** La casilla más cercana al dedo en su anillo (en el de fuera, los hoyos no son casilla). */
  const casillaEn = ({ r, g }) => {
    const anillo = r < R[1] ? 'mayor' : r < R[2] ? 'menor' : 'dis'
    let mejor = -1
    let cerca = MITAD[anillo] + 1
    CASILLAS.forEach((c, i) => {
      const lejos = Math.abs(mod(c.g + ang.get() - g + 180, 360) - 180)
      if (c.anillo === anillo && lejos < cerca) {
        cerca = lejos
        mejor = i
      }
    })
    return mejor
  }
  const apoyar = (e) => {
    const q = lugar(e)
    if (dedo.current || q.r > R[3] + 6 || e.button > 0) return
    startAudio()
    giro.current?.stop()
    svg.current.setPointerCapture(e.pointerId)
    // Si el disco venía girando, apoyar el dedo solo lo frena: no cuenta como toque.
    const girando = Math.abs(ang.get() - destino.current) > 4
    dedo.current = { id: e.pointerId, de: q, g: q.g, t: e.timeStamp, v: 0, centro: q.r < R[0], movio: false, girando }
  }
  const mover = (e) => {
    const d = dedo.current
    if (!d || e.pointerId !== d.id) return
    const q = lugar(e)
    if (!d.movio) {
      if (Math.hypot(q.x - d.de.x, q.y - d.de.y) < TOQUE_PX) return
      Object.assign(d, { movio: true, g: q.g, t: e.timeStamp })
      return
    }
    // Cerca del centro un milímetro sería media vuelta: ahí no gira.
    if (!d.centro && q.r > 24) {
      const delta = mod(q.g - d.g + 180, 360) - 180
      d.v = 0.6 * (delta / (Math.max(1, e.timeStamp - d.t) / 1000)) + 0.4 * d.v
      ang.set(ang.get() + delta)
    }
    Object.assign(d, { g: q.g, t: e.timeStamp })
  }
  const soltar = (e) => {
    const d = dedo.current
    if (!d || e.pointerId !== d.id) return
    dedo.current = null
    if (d.movio) {
      // Sigue con la fuerza que llevaba y cae en el tope más cercano.
      const v = e.timeStamp - d.t > 90 ? 0 : Math.max(-1400, Math.min(1400, d.v))
      return ir(Math.round((ang.get() + v * 0.16) / PASO) * PASO, v)
    }
    ir(Math.round(ang.get() / PASO) * PASO)
    if (e.type === 'pointercancel' || d.girando) return
    if (d.centro) return pareja()
    const i = casillaEn(d.de)
    if (i >= 0) tocarCasilla(i)
  }

  useRuedaMouse(svg, { onPaso: pasos })
  // Las flechas del teclado giran el disco sin tener que elegirlo antes (computadora).
  const girar = useRef(null)
  girar.current = pasos
  useEffect(() => {
    const tecla = (e) => {
      const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
      if (!n || e.ctrlKey || e.metaKey || e.altKey) return
      e.preventDefault()
      girar.current(n)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [])
  const alPresionar = (hacer) => (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    e.stopPropagation()
    hacer()
  }

  const lado = R[3] + 6
  return (
    <svg
      ref={svg}
      viewBox={`${-lado} ${-lado} ${2 * lado} ${2 * lado}`}
      className="block size-full cursor-grab touch-none select-none active:cursor-grabbing"
      role="group"
      aria-label="Rueda de acordes"
      data-rueda={t.nombre}
      onPointerDown={apoyar}
      onPointerMove={mover}
      onPointerUp={soltar}
      onPointerCancel={soltar}
    >
      <g ref={disco} data-disco>
        {CASILLAS.map((c, i) => {
          const l = lugarDe(c, k)
          const casa = l && l[menor ? 'menor' : 'mayor'].toLowerCase() === 'i'
          const lleno = suena === i || casa
          return (
            <g
              key={i}
              {...(l && {
                role: 'button',
                tabIndex: 0,
                'aria-label': `${l[menor ? 'menor' : 'mayor']}: ${cifradoDe(c, k)}`,
                onKeyDown: alPresionar(() => tocarCasilla(i)),
              })}
              className="group outline-none"
              data-casilla={i}
              data-lugar={l ? l.mayor : undefined}
              data-suena={suena === i || undefined}
            >
              <path
                d={sector(c)}
                className="transition-[fill] duration-150 group-focus-visible:stroke-fijate group-focus-visible:[stroke-width:4]"
                style={{ fill: suena === i ? 'var(--color-sky-500)' : casa ? oscuro(color) : l ? claro(color) : 'var(--color-white)' }}
                stroke="var(--color-zinc-200)"
                strokeWidth={1.5}
              />
              <text
                data-letra
                textAnchor="middle"
                dominantBaseline="central"
                className={`pointer-events-none transition-[fill] duration-150 ${FUENTE[c.anillo]}`}
                style={{ fill: lleno ? 'var(--color-blanco)' : l ? tinta(color) : 'var(--color-zinc-600)' }}
              >
                {cifradoDe(c, k)}
              </text>
            </g>
          )
        })}
        {HOYOS.map((g) => (
          <g key={g} transform={`translate(${p(medio('dis'), g)})`}>
            <circle r={17} style={{ fill: 'var(--color-fondo)', stroke: 'var(--color-zinc-200)', strokeWidth: 1.5 }} />
            <path data-sombra d="M-12 -6A13.5 13.5 0 0 1 12 -6" fill="none" strokeLinecap="round" className="opacity-45" style={{ stroke: 'var(--color-zinc-400)', strokeWidth: 3 }} />
          </g>
        ))}
      </g>
      <g className="pointer-events-none" aria-hidden>
        <path d={MARCO} fill="none" strokeLinejoin="round" style={{ stroke: 'var(--color-zinc-900)', strokeWidth: 4 }} data-ventana />
        {LUGARES.map((l) => {
          const numero = l[menor ? 'menor' : 'mayor']
          const lleno = numero.toLowerCase() === 'i' || (suena >= 0 && lugarDe(CASILLAS[suena], k) === l)
          return (
            <text
              key={l.mayor}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-dato text-[13px] font-medium"
              style={{ fill: lleno ? 'var(--color-blanco)' : 'var(--color-zinc-900)' }}
              data-numero={l.mayor}
            >
              {numero}
            </text>
          )
        })}
      </g>
      <g
        role="button"
        tabIndex={0}
        aria-label={`${t.nombre}, ${t.armadura}. Pasar a ${t.pareja}`}
        onKeyDown={alPresionar(pareja)}
        className="group cursor-pointer outline-none"
        data-buje
      >
        <circle
          r={R[0] - 2}
          className="group-focus-visible:stroke-fijate group-focus-visible:[stroke-width:4]"
          style={{ fill: 'var(--color-fondo)' }}
          stroke="var(--color-zinc-200)"
          strokeWidth={1.5}
        />
        <g textAnchor="middle" dominantBaseline="central" className="pointer-events-none">
          <text y={-19} className={`font-titulo font-extrabold ${t.nombre.length > 9 ? 'text-[20px]' : 'text-[24px]'}`} style={{ fill: 'var(--color-zinc-900)' }} data-tonalidad>
            {t.nombre}
          </text>
          <text y={6} className="font-dato text-[14px] font-medium" style={{ fill: 'var(--color-zinc-600)' }}>
            {t.armadura}
          </text>
          <text y={33} className="font-sans text-[15px] font-semibold" style={{ fill: tinta(color) }}>
            ⇄ {t.pareja}
          </text>
        </g>
      </g>
    </svg>
  )
}

/** Dibujito de la rueda para su tarjetita de Herramientas: sin letras, con la ventana marcada. */
export function MiniRueda({ color, menor = false }) {
  return (
    <svg viewBox="-212 -212 424 424" className="size-20 shrink-0" aria-hidden>
      {CASILLAS.map((c, i) => {
        const l = lugarDe(c, 0)
        const casa = l && l[menor ? 'menor' : 'mayor'].toLowerCase() === 'i'
        return <path key={i} d={sector(c)} style={{ fill: casa ? oscuro(color) : l ? claro(color) : 'var(--color-white)', stroke: 'var(--color-zinc-300)', strokeWidth: 3 }} />
      })}
      <path d={MARCO} fill="none" strokeLinejoin="round" style={{ stroke: 'var(--color-zinc-900)', strokeWidth: 10 }} />
    </svg>
  )
}
