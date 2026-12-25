import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { BPM_MEZCLA, EN_ESCENA } from '../theory/mezcla.js'
import { COLA_MAX, COLA_MIN, GOLPES_KIT, KIT, hasta, pasosDe, textoGolpe } from '../theory/kit.js'
import { GLIFOS } from './Escenario.jsx'

const AN = 340
const X0 = 50
const PX = 18
const FIN = X0 + 16 * PX
/** El alto de una fila, y dónde empieza su golpe. */
const FILA = 80
const ALTO = 56
const BAJO = 12
/** Con más de cuatro filas (la Caja de ritmos), más bajitas. */
const BAJITA = 62 / FILA
const MARCAS = { oro: 'var(--color-fijate)', bien: 'var(--color-bien)', mal: 'var(--color-mal)' }
const entre = (v, a, b) => Math.max(a, Math.min(b, v))
const altura = ({ golpe }) => BAJO + golpe * (ALTO - BAJO)

/** El pico del principio y el cuerpo, que se adelgaza hasta donde termina la cola. */
function forma(x, base, v, ancho, achica = 1) {
  const fin = x + ancho
  const cuerpo = 20 * achica * Math.min(1.4, Math.max(0.15, (v.cuerpo ?? 1) ** 0.5))
  return `M${x} ${base}V${base - altura(v) * achica}Q${x + 2} ${base - cuerpo} ${Math.min(x + 6, x + ancho * 0.4).toFixed(1)} ${(base - cuerpo * 0.92).toFixed(1)}L${fin.toFixed(1)} ${base}Z`
}

/**
 * LOS GOLPES (S48, P4.3): un compás de batería (theory/kit.js). De lado, la cola; hacia arriba, el golpe. Todos los golpes de un sonido
 * cambian juntos: se arrastra desde cualquier parte de su fila, y su punto dice dónde va.
 *  - kit { bombo: { golpe, cola } } · bpm · golpes { bombo: [0, 7, 10] } · filas = cuáles se ven
 *  - voces { id: { nombre, color, glifo } } y colas { id: [mín, máx] }: si no son los tres de la lección (la Caja de ritmos)
 *  - onMover(id, forma) (sin él, quieto) · mueve: solo este se agarra · elegido · onElegir(id)
 *  - marcas { id: 'oro' | 'bien' | 'mal' } · pisa: en oro, lo que sigue sonando cuando entra el siguiente · tapado: sin formas (suena
 *    la original) · donde(): la vuelta que suena (0 … 1, dos compases)
 */
export default function Golpes({ kit, bpm = BPM_MEZCLA, golpes = GOLPES_KIT, filas = KIT, onMover, mueve, elegido, onElegir, marcas = {}, pisa = false, tapado = false, donde, voces, colas }) {
  const svg = useRef(null)
  const aguja = useRef(null)
  const ondas = useRef({})
  const jala = useRef(null)
  const quieto = useReducedMotion()
  const FI = filas.length > 4 ? FILA * BAJITA : FILA
  const achica = FI / FILA
  const alto = FI * filas.length + 10
  const base = (id) => FI * (filas.indexOf(id) + 1) - 4
  const vozDe = (id) => voces?.[id] ?? { ...EN_ESCENA[id], glifo: GLIFOS[id] }
  const rango = (id) => colas?.[id] ?? [COLA_MIN, COLA_MAX[id]]
  const picoDe = (v) => altura(v) * achica
  const ancho = (id) => pasosDe(kit[id].cola, bpm) * PX
  /** El golpe que se agarra: uno con lugar para su cola. */
  const asa = (id) => golpes[id].filter((p) => p <= 10).at(-1) ?? golpes[id][0]
  const puede = (id) => Boolean(onMover) && (!mueve || mueve === id)

  const reloj = useRef()
  reloj.current = donde
  const late = Boolean(donde) && !quieto
  useEffect(() => {
    if (!late) return
    let marco = 0
    const tic = () => {
      const v = reloj.current()
      const paso = v === null ? null : (v * 32) % 16
      if (aguja.current) {
        aguja.current.style.opacity = paso === null ? 0 : 0.8
        if (paso !== null) aguja.current.setAttribute('transform', `translate(${(X0 + PX * paso).toFixed(1)} 0)`)
      }
      for (const [clave, nodo] of Object.entries(ondas.current)) if (nodo) nodo.style.opacity = paso === null ? 0.9 : (0.45 + 0.55 * Math.exp(-((paso - clave.split('-')[1] + 16) % 16) / 1.5)).toFixed(2)
      marco = requestAnimationFrame(tic)
    }
    marco = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(marco)
  }, [late])

  const poner = (id, golpe, cola) => onMover(id, { ...kit[id], golpe: Math.round(entre(golpe, 0, 1) * 100) / 100, cola: Math.round(entre(cola, ...rango(id)) * 1000) / 1000 })
  const agarrar = (id) => (ev) => {
    if (!puede(id)) return
    jala.current = { id, x: ev.clientX, y: ev.clientY, de: kit[id], k: AN / svg.current.getBoundingClientRect().width }
    svg.current.setPointerCapture(ev.pointerId)
    onElegir?.(id)
  }
  const arrastrar = (ev) => {
    const j = jala.current
    if (!j || !onMover) return
    poner(j.id, j.de.golpe - ((ev.clientY - j.y) * j.k) / ((ALTO - BAJO) * achica), j.de.cola + ((((ev.clientX - j.x) * j.k) / PX) * 15) / bpm)
  }
  const soltar = () => {
    jala.current = null
  }
  const tecla = (id) => (ev) => {
    const d = { ArrowLeft: [0, -0.02], ArrowRight: [0, 0.02], ArrowUp: [0.05, 0], ArrowDown: [-0.05, 0] }[ev.key]
    if (!d || !puede(id)) return
    ev.preventDefault()
    poner(id, kit[id].golpe + d[0], kit[id].cola + d[1])
  }
  return (
    <svg ref={svg} viewBox={`0 0 ${AN} ${alto}`} className="block w-full select-none" data-golpes onPointerMove={arrastrar} onPointerUp={soltar} onPointerCancel={soltar}>
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} d={`M${X0 + PX * i} 6V${alto - 6}`} strokeWidth={i % 4 ? 1 : 2} opacity={i % 4 ? 0.5 : 1} style={{ stroke: 'var(--color-zinc-200)' }} />
      ))}
      {filas.map((id) => {
        const v = kit[id]
        const { color, nombre, glifo } = vozDe(id)
        const b = base(id)
        const [x, y] = [X0 + PX * asa(id), b - picoDe(v)]
        const punta = Math.min(FIN - 16, x + ancho(id))
        const activo = puede(id)
        const marca = marcas[id]
        const oculto = tapado && (!mueve || mueve === id)
        return (
          <g
            key={id}
            role="slider"
            tabIndex={activo ? 0 : -1}
            aria-label={`${nombre}: golpe y cola`}
            aria-valuemin={rango(id)[0] * 100}
            aria-valuemax={rango(id)[1] * 100}
            aria-valuenow={Math.round(v.cola * 100)}
            aria-valuetext={oculto ? 'Suena la original' : textoGolpe(v)}
            aria-disabled={!activo}
            data-golpe={id}
            data-valor={`${v.golpe},${v.cola}`}
            data-marca={marca}
            onPointerDown={agarrar(id)}
            onKeyDown={tecla(id)}
            onFocus={() => activo && onElegir?.(id)}
            className="group outline-none"
            style={{ cursor: activo ? 'grab' : undefined }}
            opacity={mueve && mueve !== id ? 0.4 : 1}
          >
            <circle cx="22" cy={b - 34 * achica - (achica < 1 ? 4 : 0)} r={17 * achica} style={{ fill: color }} />
            <g transform={`translate(22 ${b - 34 * achica - (achica < 1 ? 4 : 0)}) scale(${achica})`} fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-blanco)' }}>{glifo}</g>
            <text x={nombre.length > 7 ? 0 : 22} y={b - 2} textAnchor={nombre.length > 7 ? 'start' : 'middle'} fontSize={nombre.length > 7 ? 12 : 13} fontWeight="600" style={{ fill: 'var(--color-zinc-800)' }}>{nombre}</text>
            {/* Desde su nombre, la página sí se desliza. */}
            <g style={{ touchAction: activo ? 'none' : undefined }}>
              <rect x={X0 - 6} y={b - FI + 6} width={AN - X0 + 6} height={FI - 2} fill="transparent" />
              <path d={`M${X0} ${b}H${FIN}`} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-400)' }} />
              {!oculto &&
                golpes[id].map((p) => (
                  <path key={p} ref={(n) => { ondas.current[`${id}-${p}`] = n }} d={forma(X0 + PX * p, b, v, Math.min(ancho(id), FIN - X0 - PX * p), achica)} style={{ fill: color, opacity: 0.9 }} />
                ))}
              {!oculto && pisa &&
                golpes[id].map((p) => {
                  const [de, a] = [hasta(id, p, golpes), pasosDe(v.cola, bpm)]
                  return a > de && p + de < 16 ? <path key={p} data-pisa d={`M${X0 + PX * (p + de)} ${b}H${Math.min(FIN, X0 + PX * (p + a))}`} strokeWidth="7" strokeLinecap="round" style={{ stroke: MARCAS.oro }} /> : null
                })}
              {oculto ? (
                <text x={(X0 + FIN) / 2} y={b - 22} textAnchor="middle" fontSize="30" fontWeight="700" style={{ fill: 'var(--color-zinc-400)' }}>?</text>
              ) : (
                (!mueve || mueve === id) && (activo || marca) && (
                  <>
                    <path d={`M${x} ${y}H${punta}V${b}`} fill="none" strokeWidth="1.5" strokeDasharray="2 4" style={{ stroke: 'var(--color-zinc-500)' }} />
                    <circle cx={punta} cy={y} r="16" fill="none" strokeWidth={marca ? 4 : 2.5} className={marca || (activo && elegido === id) ? '' : 'opacity-0 group-focus-visible:opacity-100'} style={{ stroke: MARCAS[marca] ?? 'var(--color-zinc-900)' }} />
                    <circle cx={punta} cy={y} r="11" strokeWidth="3" data-punto={id} style={{ fill: color, stroke: 'var(--color-white)' }} />
                  </>
                )
              )}
            </g>
          </g>
        )
      })}
      <path ref={aguja} d={`M0 6V${alto - 6}`} strokeWidth="2" opacity="0" pointerEvents="none" style={{ stroke: 'var(--color-zinc-800)' }} />
    </svg>
  )
}

/** Un golpe, para una respuesta: `{ id, antes, ahora }` = la forma que tenía (contorno) y la que sonó. Sin `id`, los tres del kit bueno. */
export function GolpesChico({ valores: { id, antes, ahora } }) {
  const filas = id ? [id] : KIT
  const alto = 66
  return (
    <svg viewBox={`0 0 120 ${filas.length > 1 ? 3 * 34 : alto + 6}`} className="block w-full" data-golpes-chico={id ?? 'kit'} aria-hidden>
      {filas.map((f, i) => {
        const { color } = EN_ESCENA[f]
        const ancho = (v) => 12 + 90 * (v.cola / COLA_MAX[f])
        if (!id)
          return (
            <g key={f} transform={`translate(4 ${34 * i}) scale(1 .5)`}>
              <path d={forma(4, 62, ahora[f], ancho(ahora[f]))} style={{ fill: color }} />
            </g>
          )
        return (
          <g key={f}>
            <path d={forma(6, alto, ahora[f], ancho(ahora[f]))} style={{ fill: color }} />
            <path d={forma(6, alto, antes[f], ancho(antes[f]))} fill="none" strokeWidth="2.5" strokeDasharray="4 4" strokeLinejoin="round" style={{ stroke: 'var(--color-zinc-600)' }} />
          </g>
        )
      })}
    </svg>
  )
}
