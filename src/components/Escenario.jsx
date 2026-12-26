import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { EN_ESCENA, GOLPES, PASOS_MEZCLA, anchoEn, faderDe, ladeada, pesos, seEstira, textoLugar } from '../theory/mezcla.js'
import { oscuro } from '../ui/color.js'

const AN = 340
const AL = 318
const FONDO = 34
const LARGO = 216
const tope = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
/** Medio ancho del escenario a esa distancia: de cerca se abre. */
const medio = (y) => 92 + 46 * y
const enPantalla = ([x, y]) => [AN / 2 + tope(x, -1) * medio(tope(y)), FONDO + LARGO * tope(y)]
const radio = (y) => 15 + 9 * tope(y)
/** Hasta dónde agarra el dedo. */
const AGARRE = 34
/** Lo que un nombre puede salirse del dibujo (el margen de la página). */
const ORILLA = 12
/** Lo que crece hacia cada lado al estirarse, y lo que sobresale el asa. */
const ESTIRA = 42
const ASA = 13
/** Lo que se pega al centro. */
const IMAN = 0.06

/** Un micrófono. */
const BOCA = <><rect x="-3" y="-8" width="6" height="10" rx="3" /><path d="M-6 0C-6 7 6 7 6 0M0 5V8" /></>
export const GLIFOS = {
  bombo: <><circle r="6" /><circle r="1.2" /></>,
  melodia: <><path d="M-2 5V-6L5-7V3" /><circle cx="-4" cy="5" r="2" /><circle cx="3" cy="3.5" r="2" /></>,
  caja: <><ellipse cy="-3" rx="7" ry="3" /><path d="M-7-3V4C-7 8 7 8 7 4V-3" /></>,
  808: <path d="M-7 0C-5-9-2-9 0 0S5 9 7 0" />,
  acordes: <path d="M-6-5H6M-6 0H6M-6 5H6" />,
  hats: <path d="M-7 1L0-3L7 1M-7 4H7M0-3V-6" />,
  perc: <><ellipse cx="-3.5" cy="-1" rx="3.5" ry="2" /><ellipse cx="4" cy="-1" rx="3" ry="2" /><path d="M-7-1L-6 5H-1.5L0-1M1-1L2 5H6L7-1" /></>,
  voz: BOCA,
  dobleA: BOCA,
  dobleB: BOCA,
  adlibs: <path d="M-7-5H7V4H-1L-5 8V4H-7ZM-3 0H3" />,
}
const MARCAS = { oro: 'var(--color-fijate)', bien: 'var(--color-bien)', mal: 'var(--color-mal)' }
const FLECHAS = { ArrowUp: [0, -1 / 30], ArrowDown: [0, 1 / 30], ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0] }

/**
 * EL ESCENARIO (S45, P4.1): cada sonido en su lugar. De lado a lado, el paneo; hacia ti, el volumen (theory/mezcla.js).
 *  - mezcla { id: [x, y] } · onMover(id, [x, y]) (sin él, quieto) · mueve: solo este sonido se agarra (los demás, atenuados)
 *  - marcas { id: 'oro' | 'bien' | 'mal' } · busca: el sonido con «?» (suena el original y no se dice dónde está)
 *  - barra: lo que pesa cada lado, junto a ti (en oro si se ladea) · donde(): la vuelta que suena (0 … 1): laten los que tocan
 *  - elegido: el que tiene un aro oscuro · onElegir(id): al tocarlo (la Caja de ritmos)
 *  - anchos: el elegido se estira de sus dos asas (el tercer número de su lugar; el bombo no) · una: en una bocina, todo se junta en el centro y no se mueve (P4.5)
 *  - golpes { id: [casillas] } y `casillas` = el patrón que late (el del beat de la mezcla si no se da)
 */
export default function Escenario({ mezcla, onMover, mueve, marcas = {}, busca, barra = true, donde, golpes = GOLPES, casillas = PASOS_MEZCLA, elegido, onElegir, anchos = false, una = false }) {
  const svg = useRef(null)
  const halos = useRef({})
  const agarra = useRef(null)
  const quieto = useReducedMotion()
  const ids = Object.keys(mezcla)
  const puede = (id) => Boolean(onMover) && !una && (!mueve || mueve === id)

  // El halo late con cada golpe: qué suena, sin leer nada.
  const patron = useRef()
  patron.current = { golpes, casillas, donde }
  const late = Boolean(donde) && !quieto
  useEffect(() => {
    if (!late) return
    let reloj = 0
    const tic = () => {
      const p = patron.current
      const v = p.donde()
      for (const [id, nodo] of Object.entries(halos.current)) {
        if (!nodo) continue
        const paso = v === null ? 0 : v * p.casillas
        const hace = v === null || !p.golpes[id]?.length ? 99 : Math.min(...p.golpes[id].map((g) => (paso - g + p.casillas) % p.casillas))
        nodo.style.opacity = (0.5 * Math.exp(-hace / 1.1)).toFixed(2)
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [late])

  const mover = (id, x, y) => {
    const v = tope(y)
    onMover(id, [Math.abs(x) < IMAN ? 0 : Math.round(tope(x, -1) * 100) / 100, Math.round(v * 1000) / 1000, ...mezcla[id].slice(2)])
  }
  const estirar = (id, w) => {
    const v = Math.round(tope(w) * 20) / 20
    onMover(id, [...mezcla[id].slice(0, 2), ...(v ? [v] : [])])
  }
  /** Medio ancho de una bolita, y dónde quedan sus asas. */
  const mitad = (id) => radio(mezcla[id][1]) + (una ? 0 : ESTIRA * anchoEn(mezcla[id]))
  const asas = (id) => {
    if (!anchos || !id || elegido !== id || !puede(id) || !seEstira(id)) return []
    const [x] = enPantalla(mezcla[id])
    return [-1, 1].map((s) => s * (mitad(id) + ASA)).filter((d) => x + d > -ORILLA && x + d < AN + ORILLA)
  }
  const punto = (e) => {
    const c = svg.current.getBoundingClientRect()
    return [((e.clientX - c.left) / c.width) * AN, ((e.clientY - c.top) / c.height) * AL]
  }
  const bajar = (e) => {
    const [x, y] = punto(e)
    const cerca = ids
      .filter(puede)
      .map((id) => [Math.hypot(enPantalla(mezcla[id])[0] - x, enPantalla(mezcla[id])[1] - y), id])
      .sort((a, b) => a[0] - b[0])[0]
    const asa = asas(elegido).map((d) => Math.hypot(enPantalla(mezcla[elegido])[0] + d - x, enPantalla(mezcla[elegido])[1] - y)).sort((a, b) => a - b)[0]
    if (asa < 26 && !(cerca?.[0] < asa)) {
      const w = mezcla[elegido][2] ?? 0
      agarra.current = { id: elegido, w, desde: Math.abs(x - enPantalla(mezcla[elegido])[0]) }
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }
    if (!cerca || cerca[0] > AGARRE) return
    const [cx, cy] = enPantalla(mezcla[cerca[1]])
    agarra.current = { id: cerca[1], dx: cx - x, dy: cy - y }
    e.currentTarget.setPointerCapture(e.pointerId)
    onElegir?.(cerca[1])
  }
  const arrastrar = (e) => {
    const a = agarra.current
    if (!a) return
    const [x, y] = punto(e)
    if (a.w !== undefined) {
      const da = ESTIRA * anchoEn([mezcla[a.id][0], 0, 1])
      return estirar(a.id, a.w + (Math.abs(x - enPantalla(mezcla[a.id])[0]) - a.desde) / da)
    }
    const v = tope((y + a.dy - FONDO) / LARGO)
    mover(a.id, (x + a.dx - AN / 2) / medio(v), v)
  }
  const soltar = () => (agarra.current = null)

  const [izq, der] = barra && !una ? pesos(mezcla) : [0, 0]
  const cae = barra && !una ? ladeada(mezcla) : 0
  const largo = (v) => 14 + 100 * (1 - Math.exp(-v / 1.1))

  return (
    <svg ref={svg} viewBox={`0 0 ${AN} ${AL}`} className="mx-auto block w-full max-w-md select-none overflow-visible" data-escenario role="group" aria-label="Escenario">
      <path d="M54 14H286L330 268H10Z" style={{ fill: 'var(--color-white)', stroke: 'var(--color-zinc-200)' }} strokeWidth="2" strokeLinejoin="round" />
      <path d="M170 14V268M43 78H297M32 141H308M21 205H319" fill="none" style={{ stroke: 'var(--color-zinc-200)' }} />
      <text x="170" y="10" textAnchor="middle" fontSize="12" style={{ fill: 'var(--color-zinc-500)' }}>Lejos</text>
      <g aria-hidden>
        {barra &&
          [[146 - largo(izq), largo(izq), cae < 0, 'izquierda'], [194, largo(der), cae > 0, 'derecha']].map(([x, w, oro, id]) => (
            <rect key={id} x={x} y="289" width={w} height="12" rx="6" data-peso={id} data-ladea={oro || undefined} style={{ fill: oro ? 'var(--color-fijate)' : 'var(--color-zinc-300)' }} />
          ))}
        <circle cx="170" cy="295" r="15" style={{ fill: 'var(--color-zinc-800)' }} />
        <path d="M155 295a15 15 0 0 1 30 0" fill="none" strokeWidth="3" style={{ stroke: 'var(--color-zinc-500)' }} />
        <rect x="150" y="288" width="8" height="15" rx="4" style={{ fill: 'var(--color-zinc-500)' }} />
        <rect x="182" y="288" width="8" height="15" rx="4" style={{ fill: 'var(--color-zinc-500)' }} />
        <text x="170" y="299.5" textAnchor="middle" fontSize="12" fontWeight="700" style={{ fill: 'var(--color-white)' }}>Tú</text>
      </g>
      <g onPointerDown={bajar} onPointerMove={arrastrar} onPointerUp={soltar} onPointerCancel={soltar}>
        {ids.map((id) => {
          const { nombre, color } = EN_ESCENA[id]
          const [x, y] = enPantalla(una ? [0, mezcla[id][1]] : mezcla[id])
          const r = radio(mezcla[id][1])
          const m = mitad(id)
          const sus = asas(id)
          const fuera = m + (sus.length ? ASA + 11 : 7)
          const ancho = 7.8 * nombre.length
          // El nombre va hacia afuera; si ahí no cabe, debajo.
          const lado = x < AN / 2 - 40 ? -1 : 1
          const cabe = lado < 0 ? x - fuera - ancho > -ORILLA : x + fuera + ancho < AN + ORILLA
          const marca = MARCAS[marcas[id]]
          const libre = puede(id)
          const oculto = busca === id
          return (
            <g
              key={id}
              role="slider"
              tabIndex={libre ? 0 : -1}
              aria-label={nombre}
              aria-valuemin={-24}
              aria-valuemax={6}
              aria-valuenow={Math.round(faderDe(mezcla[id][1]))}
              aria-valuetext={oculto ? 'Búscalo de oído' : textoLugar(mezcla[id])}
              aria-disabled={!libre}
              data-sonido={id}
              data-marca={marcas[id]}
              data-en={mezcla[id].join(',')}
              data-elegido={elegido === id || undefined}
              onFocus={() => onElegir?.(id)}
              onKeyDown={(e) => {
                const f = FLECHAS[e.key]
                if (!f || !libre) return
                e.preventDefault()
                mover(id, mezcla[id][0] + f[0], mezcla[id][1] + f[1])
              }}
              className={`outline-none ${libre ? 'cursor-grab [&:focus-visible>.foco]:opacity-100' : ''}`}
              style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, transition: anchos && !quieto && !agarra.current ? 'transform 0.35s cubic-bezier(0.3, 1.2, 0.4, 1)' : undefined, opacity: mueve && mueve !== id ? 0.4 : 1, touchAction: libre ? 'none' : undefined }}
            >
              <circle r="27" fill="transparent" />
              <Bolita className="foco" m={m} r={r} mas={7} fill="none" strokeWidth="2" opacity="0" style={{ stroke: 'var(--color-sky-500)' }} />
              <Bolita nodo={(n) => { halos.current[id] = n }} m={m} r={r} mas={5} style={{ fill: oculto ? 'var(--color-zinc-400)' : color, opacity: 0 }} />
              {!marca && elegido === id && <Bolita m={m} r={r} mas={4} fill="none" strokeWidth="3" style={{ stroke: 'var(--color-zinc-800)' }} />}
              {marca && <Bolita m={m} r={r} mas={4} fill="none" strokeWidth="4" style={{ stroke: marca }} />}
              <Bolita m={m} r={r} strokeWidth="2" strokeDasharray={oculto ? '4 4' : undefined} style={{ fill: oculto ? 'var(--color-zinc-100)' : oscuro(color), stroke: oculto ? 'var(--color-zinc-500)' : 'var(--color-white)' }} />
              {oculto ? (
                <text y="6" textAnchor="middle" fontSize="17" fontWeight="700" style={{ fill: 'var(--color-zinc-700)' }}>?</text>
              ) : (
                <g fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-blanco)' }}>{GLIFOS[id]}</g>
              )}
              {una && elegido !== id ? null : <text x={cabe ? lado * fuera : 0} y={cabe ? 5 : r + 16} textAnchor={!cabe ? 'middle' : lado < 0 ? 'end' : 'start'} fontSize="14" fontWeight="600" strokeWidth="4" paintOrder="stroke" style={{ fill: 'var(--color-zinc-800)', stroke: 'var(--color-white)' }}>{nombre}</text>}
              {sus.map((d, i) => (
                <g
                  key={d < 0 ? 'izq' : 'der'}
                  transform={`translate(${d.toFixed(1)} 0)`}
                  role={i ? undefined : 'slider'}
                  tabIndex={i ? undefined : 0}
                  aria-hidden={i ? true : undefined}
                  aria-label={`Ancho: ${nombre}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(100 * (mezcla[id][2] ?? 0))}
                  data-asa={d < 0 ? 'izquierda' : 'derecha'}
                  onKeyDown={(e) => {
                    const f = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key]
                    if (!f) return
                    e.preventDefault()
                    e.stopPropagation()
                    estirar(id, (mezcla[id][2] ?? 0) + f)
                  }}
                  className="cursor-ew-resize outline-none [&:focus-visible>.aro]:opacity-100"
                >
                  <circle r="20" fill="transparent" />
                  <circle className="aro" r="11" fill="none" strokeWidth="2" opacity="0" style={{ stroke: 'var(--color-sky-500)' }} />
                  <path d={d < 0 ? 'M3-6L-3 0L3 6' : 'M-3-6L3 0L-3 6'} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-zinc-700)' }} />
                </g>
              ))}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

/** Una bolita de radio `r`, estirada hasta `m` de cada lado, con `mas` alrededor. */
const Bolita = ({ nodo, m, r, mas = 0, ...como }) => <rect ref={nodo} x={-m - mas} y={-r - mas} width={2 * (m + mas)} height={2 * (r + mas)} rx={r + mas} {...como} />

/** El escenario en chiquito, para una respuesta: `{ antes, ahora }`; lo que se movió, a color, con su huella de antes. */
export function EscenarioChico({ valores: { antes, ahora } }) {
  const cambio = Object.keys(ahora).filter((id) => antes[id] && String(antes[id]) !== String(ahora[id]))
  const orden = [...Object.keys(ahora).filter((id) => !cambio.includes(id)), ...cambio]
  return (
    <svg viewBox={`4 8 ${AN - 8} ${AL - 8}`} className="block w-full" data-escenario-chico={cambio.join()} aria-hidden>
      <path d="M54 14H286L330 268H10Z" style={{ fill: 'var(--color-zinc-100)' }} />
      <circle cx="170" cy="295" r="17" style={{ fill: 'var(--color-zinc-500)' }} />
      {orden.map((id) => {
        const [x, y] = enPantalla(ahora[id])
        if (!cambio.includes(id)) return <circle key={id} cx={x} cy={y} r="13" style={{ fill: 'var(--color-zinc-300)' }} />
        const [ax, ay] = enPantalla(antes[id])
        const { color } = EN_ESCENA[id]
        return (
          <g key={id}>
            <path d={`M${ax} ${ay}L${x} ${y}`} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 13" style={{ stroke: color }} />
            <circle cx={ax} cy={ay} r="18" fill="none" strokeWidth="5" style={{ stroke: color }} opacity="0.6" />
            <circle cx={x} cy={y} r="24" style={{ fill: color }} />
          </g>
        )
      })}
    </svg>
  )
}
