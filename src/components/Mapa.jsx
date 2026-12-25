import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { FADER_MAX, NADA, NOMBRE_DESTINO, ORDEN_MAPA, textoFader } from '../theory/buses.js'
import { EN_ESCENA, GOLPES, PASOS_MEZCLA } from '../theory/mezcla.js'
import { oscuro } from '../ui/color.js'
import { GLIFOS } from './Escenario.jsx'

const AN = 340
const AL = 308
const EN = {
  ...Object.fromEntries(ORDEN_MAPA.map((id, i) => [id, [30 + 56 * i, 24]])),
  cuarto: [158, 134],
  eco: [262, 134],
  bateria: [86, 200],
  musica: [254, 200],
  master: [170, 282],
}
const ANCHO = { cuarto: 66, eco: 52, bateria: 108, musica: 108, master: 128 }
/** Por dónde baja un cable directo al Máster: el hueco entre los dos buses. */
const HUECO = { bombo: 148, caja: 156, hats: 164, 808: 176, acordes: 185, melodia: 193 }
const REPARTE = { bateria: 0.3, musica: 0.3, master: 0.2, cuarto: 0.1, eco: 0.1 }
const MARCAS = { oro: 'var(--color-fijate)', bien: 'var(--color-bien)', mal: 'var(--color-mal)' }
const esSonido = (id) => Boolean(EN_ESCENA[id])
const nombreDe = (id) => EN_ESCENA[id]?.nombre ?? NOMBRE_DESTINO[id]

const curva = ([x1, y1], [x2, y2]) => `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`
const sale = (id) => [EN[id][0], esSonido(id) ? 64 : EN[id][1] + 19]
/** Dónde entra cada cable: repartidos a lo ancho, para que no se encimen. */
function llega(id, a) {
  const [x, y] = EN[a]
  if (id === 'bateria') return [x - 46, y - 19]
  if (id === 'musica') return [x + 46, y - 19]
  if (id === 'cuarto') return [x + { bateria: 42, musica: -42 }[a] || x - 12, y - 19]
  if (id === 'eco') return [x + 24, y - 19]
  return [x + Math.max(-46, Math.min(46, (EN[id][0] - x) * REPARTE[a])), y - 19]
}
function camino(id, a, conCuarto) {
  if (id === 'eco' && a === 'cuarto') return `M${EN.eco[0] - ANCHO.eco / 2} 134H${EN.cuarto[0] + ANCHO.cuarto / 2}`
  if (!esSonido(id) || a !== 'master') return curva(sale(id), llega(id, a))
  const x = conCuarto && id === '808' ? 194 : HUECO[id]
  return `${curva(sale(id), [x, 178])}V${EN.master[1] - 19}`
}
const grueso = (db) => 2 + 5.6 * Math.min(1.6, db <= NADA ? 0 : 10 ** (db / 20))

/**
 * EL MAPA (S46, P4.2): cada sonido viaja por su cable hasta el Máster (theory/buses.js). Los cables se encienden con cada golpe.
 *  - mapa · destinos(id) = a dónde puede ir ([] = no se agarra) · onConectar(id, destino): arrastrar, o tocar uno y luego el otro
 *  - onTocar(id): tocar una caja que no espera ningún cable · marcas { id: 'oro' | 'bien' | 'mal' } · donde(): la vuelta que suena
 */
export default function Mapa({ mapa, destinos = () => [], onConectar, onTocar, marcas = {}, donde }) {
  const svg = useRef(null)
  const cables = useRef({})
  const arrastra = useRef(null)
  const [elegido, setElegido] = useState(null)
  const [suelto, setSuelto] = useState(null)
  const quieto = useReducedMotion()
  const nodos = [...ORDEN_MAPA, ...(mapa.cuarto ? ['cuarto'] : []), ...(mapa.eco ? ['eco'] : []), 'bateria', 'musica', 'master']
  const puede = (id) => destinos(id).length > 0
  const espera = (id) => Boolean(elegido) && elegido !== id && destinos(elegido).includes(id)

  // El cable late con cada golpe: por dónde va pasando el sonido.
  const reloj = useRef()
  reloj.current = donde
  const late = Boolean(donde) && !quieto
  useEffect(() => {
    if (!late) return
    let marco = 0
    const tic = () => {
      const v = reloj.current()
      for (const [clave, nodo] of Object.entries(cables.current)) {
        if (!nodo) continue
        const golpes = GOLPES[clave.split('>')[0]]
        const hace = v === null ? 0.35 : Math.min(...golpes.map((g) => (v * PASOS_MEZCLA - g + PASOS_MEZCLA) % PASOS_MEZCLA))
        nodo.style.opacity = (0.4 + 0.6 * Math.exp(-hace / 1.3)).toFixed(2)
      }
      marco = requestAnimationFrame(tic)
    }
    marco = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(marco)
  }, [late])

  const conectar = (id, a) => {
    setElegido(null)
    onConectar(id, a)
  }
  const tocar = (id) => {
    if (espera(id)) return conectar(elegido, id)
    if (puede(id)) return setElegido(elegido === id ? null : id)
    if (!elegido) onTocar?.(id)
    setElegido(null)
  }
  const punto = (ev) => {
    const c = svg.current.getBoundingClientRect()
    return [((ev.clientX - c.left) / c.width) * AN, ((ev.clientY - c.top) / c.height) * AL]
  }
  const encima = ([x, y], ids) =>
    ids
      .map((id) => [Math.hypot((x - EN[id][0]) / (ANCHO[id] / 2 + 20), (y - EN[id][1]) / 40), id])
      .filter(([d]) => d < 1)
      .sort((a, b) => a[0] - b[0])[0]?.[1]
  const mover = (ev) => {
    const a = arrastra.current
    if (!a || !puede(a.id)) return
    const p = punto(ev)
    if (!a.va && Math.hypot(p[0] - a.de[0], p[1] - a.de[1]) < 8) return
    a.va = true
    setElegido(a.id)
    setSuelto({ id: a.id, p })
  }
  const soltar = (ev) => {
    const a = arrastra.current
    arrastra.current = null
    setSuelto(null)
    if (!a) return
    if (!a.va) return tocar(a.id)
    const hasta = ev.type === 'pointerup' && encima(punto(ev), destinos(a.id))
    if (hasta) conectar(a.id, hasta)
    else setElegido(null)
  }

  const cable = (id, a, color, ancho, sonido) => (
    <path
      key={`${id}>${a}`}
      ref={sonido ? (n) => { cables.current[`${id}>${a}`] = n } : undefined}
      d={camino(id, a, mapa.cuarto)}
      data-cable={`${id}>${a}`}
      strokeWidth={ancho}
      strokeLinecap="round"
      style={{ stroke: color, opacity: sonido ? 0.75 : 0.7, transition: 'stroke-width 150ms' }}
    />
  )
  const gris = 'var(--color-zinc-400)'
  const copias = (manda, a) => Object.entries(manda ?? {}).filter(([, v]) => v > 0).map(([id]) => cable(id, a, EN_ESCENA[id].color, 2.5, true))

  return (
    <svg ref={svg} viewBox={`0 0 ${AN} ${AL}`} className="mx-auto block w-full max-w-md select-none overflow-visible" data-mapa role="group" aria-label="El mapa: por dónde viaja cada sonido">
      <g fill="none">
        {['bateria', 'musica'].map((b) => (
          <g key={b} style={{ opacity: mapa.buses[b] <= NADA ? 0.25 : 1 }}>{cable(b, 'master', gris, grueso(mapa.buses[b]))}</g>
        ))}
        {ORDEN_MAPA.flatMap((id) => mapa.sale[id].map((a) => cable(id, a, EN_ESCENA[id].color, 4, true)))}
        {copias(mapa.manda, 'cuarto')}
        {copias(mapa.eco?.manda, 'eco')}
        {mapa.cuarto && cable('cuarto', mapa.cuarto, gris, 4)}
        {mapa.eco && cable('eco', mapa.eco.a, gris, 4)}
        {Boolean(mapa.eco?.alCuarto) && cable('eco', 'cuarto', gris, 4)}
        {suelto && <path d={curva(sale(suelto.id), suelto.p)} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 8" style={{ stroke: EN_ESCENA[suelto.id]?.color ?? gris }} />}
      </g>
      <g onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
        {nodos.map((id) => {
          const son = esSonido(id)
          const toca = puede(id) || espera(id) || Boolean(!son && onTocar && id !== 'master')
          const marca = MARCAS[marcas[id]]
          const w = ANCHO[id]
          const callado = mapa.buses[id] <= NADA
          const va = id === 'cuarto' ? [mapa.cuarto] : id === 'eco' ? [mapa.eco.a, ...(mapa.eco.alCuarto ? ['cuarto'] : [])] : mapa.sale[id]
          const borde = marca ?? (elegido === id ? 'var(--color-sky-500)' : espera(id) ? 'var(--color-zinc-700)' : 'var(--color-zinc-300)')
          return (
            <g
              key={id}
              transform={`translate(${EN[id]})`}
              role="button"
              tabIndex={toca ? 0 : -1}
              aria-label={va ? `${nombreDe(id)}, va a ${va.map(nombreDe).join(' y ')}` : son ? nombreDe(id) : `${id === 'master' ? '' : 'Bus '}${nombreDe(id)}`}
              aria-pressed={elegido === id}
              aria-disabled={!toca}
              data-nodo={id}
              data-va={va?.join()}
              data-marca={marcas[id]}
              data-espera={espera(id) || undefined}
              onPointerDown={(ev) => {
                if (!toca) return
                svg.current.firstElementChild.nextElementSibling.setPointerCapture(ev.pointerId)
                arrastra.current = { id, de: punto(ev), va: false }
              }}
              onKeyDown={(ev) => {
                if (ev.key !== 'Enter' && ev.key !== ' ') return
                ev.preventDefault()
                ev.stopPropagation()
                if (toca) tocar(id)
              }}
              className={`outline-none ${toca ? 'cursor-pointer [&:focus-visible>.foco]:opacity-100' : ''}`}
              style={{ touchAction: puede(id) ? 'none' : undefined }}
            >
              {son ? (
                <>
                  <rect x="-28" y="-22" width="56" height="66" fill="transparent" />
                  <circle className="foco" r="23" fill="none" strokeWidth="2" opacity="0" style={{ stroke: 'var(--color-sky-500)' }} />
                  {(marca || elegido === id) && <circle r="22" fill="none" strokeWidth="4" style={{ stroke: borde }} />}
                  <circle r="18" style={{ fill: oscuro(EN_ESCENA[id].color) }} />
                  <g fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-blanco)' }}>{GLIFOS[id]}</g>
                  <text y="35" textAnchor="middle" fontSize="13" fontWeight="600" strokeWidth="4" paintOrder="stroke" style={{ fill: 'var(--color-zinc-800)', stroke: 'var(--color-fondo)' }}>{nombreDe(id)}</text>
                </>
              ) : (
                <>
                  <rect x={-w / 2 - 4} y="-24" width={w + 8} height="48" fill="transparent" />
                  <rect className="foco" x={-w / 2 - 4} y="-23" width={w + 8} height="46" rx="16" fill="none" strokeWidth="2" opacity="0" style={{ stroke: 'var(--color-sky-500)' }} />
                  <rect
                    x={-w / 2}
                    y="-19"
                    width={w}
                    height="38"
                    rx={id === 'cuarto' || id === 'eco' ? 19 : 12}
                    strokeWidth={marca || elegido === id || espera(id) ? 4 : 2}
                    style={{ fill: id === 'master' ? 'var(--color-zinc-800)' : 'var(--color-white)', stroke: borde, transition: 'stroke 200ms' }}
                  />
                  <text y="5" textAnchor="middle" fontSize="15" fontWeight="700" style={{ fill: id === 'master' ? 'var(--color-white)' : callado ? 'var(--color-zinc-500)' : 'var(--color-zinc-800)' }}>{nombreDe(id)}</text>
                </>
              )}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

/** Un fader acostado: su nombre, el recorrido y sus dB. */
export function Fader({ id, nombre = NOMBRE_DESTINO[id], valor, onCambio, max = FADER_MAX, marca, disabled = false }) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-base font-semibold text-zinc-700">
      <span className="w-16 shrink-0">{nombre}</span>
      <input
        type="range"
        min={NADA}
        max={max}
        step="1"
        value={valor}
        disabled={disabled}
        onChange={(ev) => onCambio(Number(ev.target.value))}
        aria-label={`Fader de ${nombre}`}
        aria-valuetext={textoFader(valor)}
        data-fader={id}
        className="h-11 min-w-0 flex-1"
        style={{ accentColor: MARCAS[marca] ?? 'var(--color-produccion)' }}
      />
      <span className="w-14 shrink-0 text-right font-dato font-medium tabular-nums">{textoFader(valor)}</span>
    </label>
  )
}
