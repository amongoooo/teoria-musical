import { useMemo, useRef } from 'react'
import { MITAD, NIVELES_ALTURA, alturas, entre, pedazoArco } from '../theory/arco.js'
import { NOMBRE } from '../theory/forma.js'
import { IconoPlay } from './BotonSonido.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import { ponerLinea } from './Silueta.jsx'
import { usePartes } from './usePartes.js'

const [W, H] = [340, 178]

/** La línea de unas alturas, suave y plana en cada parte, en una caja de w × h. */
function trazo(altos, w, h) {
  const x = (c) => ((c + 0.5) * w) / altos.length
  const y = (a) => h - ((a - 0.5) * h) / NIVELES_ALTURA
  const d = altos.map((a, c) => (c ? `C${x(c - 0.5)} ${y(altos[c - 1])} ${x(c - 0.5)} ${y(a)} ${x(c)} ${y(a)}` : `M${x(0)} ${y(a)}`)).join('')
  return { x, y, d, area: `${d}V${h}H${x(0)}Z` }
}

/** El nombre bajo cada columna: entero si caben ocho; si son más, su letra. */
const corto = (id, n) => (n > 8 ? { R: 'Pre' }[id] ?? NOMBRE[id][0] : id === 'R' ? 'Pre' : NOMBRE[id])

/**
 * EL ARCO (S62, P5.2): un punto por parte, de 1 (casi nada) a 5 (todo). Pasar el dedo dibuja la línea.
 *  - es: la parte de cada columna · altos: sus alturas · onPoner(c, alto): sin él, no se mueve · onNombre(c): oír desde ahí
 *  - estado: 'bien' | 'rojo' · buena: la línea que era, encima (en rojo) · marcas: columnas en oro
 *  - va: la columna que suena · linea: ref de la línea azul
 */
export default function ElArco({ es, altos, onPoner, onNombre, estado = null, buena, marcas = [], va = null, linea }) {
  const jala = useRef(false)
  const n = es.length
  const { x, y, d, area } = trazo(altos, W, H)
  const color = estado === 'bien' ? 'var(--color-bien-relleno)' : estado === 'rojo' ? 'var(--color-zinc-400)' : 'var(--color-produccion)'
  const dedo = (e) => {
    const c = e.currentTarget.getBoundingClientRect()
    const cual = entre(Math.floor(((e.clientX - c.left) / c.width) * n), 0, n - 1)
    const alto = entre(Math.ceil(((c.bottom - e.clientY) / c.height) * NIVELES_ALTURA), 1, NIVELES_ALTURA)
    if (altos[cual] !== alto) onPoner(cual, alto)
  }
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-zinc-200 bg-white px-1.5 pt-2 pb-1" data-el-arco={altos.join('')}>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={`block w-full select-none ${onPoner ? 'cursor-pointer' : ''}`}
          style={{ touchAction: onPoner ? 'none' : undefined }}
          onPointerDown={(e) => {
            if (!onPoner) return
            jala.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            dedo(e)
          }}
          onPointerMove={(e) => jala.current && onPoner && dedo(e)}
          onPointerUp={() => (jala.current = false)}
          onPointerCancel={() => (jala.current = false)}
        >
          {Array.from({ length: NIVELES_ALTURA + 1 }, (_, k) => (
            <path key={k} d={`M0 ${(k * H) / NIVELES_ALTURA}H${W}`} strokeWidth="1" style={{ stroke: 'var(--color-zinc-200)' }} />
          ))}
          <path d={area} opacity="0.16" style={{ fill: color }} />
          <path d={d} fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: color }} />
          {buena && <path d={trazo(buena, W, H).d} data-buena={buena.join('')} fill="none" strokeWidth="4" strokeDasharray="2 8" strokeLinecap="round" style={{ stroke: 'var(--color-mal)' }} />}
          {altos.map((a, c) => (
            <g
              key={c}
              role="slider"
              tabIndex={onPoner ? 0 : -1}
              aria-label={`Energía de la parte ${c + 1}, ${NOMBRE[es[c]].toLowerCase()}`}
              aria-valuemin={1}
              aria-valuemax={NIVELES_ALTURA}
              aria-valuenow={a}
              aria-disabled={!onPoner}
              data-punto={c}
              data-marca={marcas.includes(c) ? 'oro' : undefined}
              onKeyDown={(e) => {
                const mas = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
                if (!mas || !onPoner) return
                e.preventDefault()
                onPoner(c, entre(a + mas, 1, NIVELES_ALTURA))
              }}
            >
              <rect x={(c * W) / n} width={W / n} height={H} fill="transparent" />
              <circle cx={x(c)} cy={y(a)} r={n > 12 ? 7 : 11} strokeWidth="3" style={{ fill: marcas.includes(c) ? 'var(--color-fijate)' : color, stroke: marcas.includes(c) ? 'var(--color-zinc-900)' : 'var(--color-white)' }} />
            </g>
          ))}
        </svg>
        <span ref={linea} className="pointer-events-none absolute inset-y-0 w-0.5 rounded-full bg-sky-500 opacity-0" />
      </div>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {es.map((p, c) => (
          <button
            key={c}
            type="button"
            onClick={() => onNombre(c)}
            data-nombre={c}
            aria-label={`Oír desde ${NOMBRE[p].toLowerCase()}, parte ${c + 1}`}
            className={`min-h-11 touch-manipulation rounded-xl text-[13px] font-semibold transition-colors duration-200 ${va === c ? 'bg-sky-500 text-blanco' : 'text-zinc-600'}`}
          >
            {corto(p, n)}
          </button>
        ))}
      </div>
    </div>
  )
}

/** El arco en chiquito, para tarjetas y respuestas: '135135' o [1, 3, 5…]. */
export function ArcoChico({ altos: dados, color = 'var(--color-produccion)', alto = 56, linea }) {
  const altos = alturas(dados)
  const { d, area } = trazo(altos, 120, 60)
  return (
    <span className="relative block w-full" style={{ height: alto }} role="img" aria-label={`Energía de cada parte: ${altos.join(', ')}`} data-arco={altos.join('')}>
      <svg viewBox="0 0 120 60" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        <path d={area} opacity="0.2" style={{ fill: color }} />
        <path d={d} fill="none" strokeWidth="3.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ stroke: color }} />
      </svg>
      {linea && <span ref={linea} className="pointer-events-none absolute inset-y-0 w-0.5 rounded-full bg-sky-500 opacity-0" />}
    </span>
  )
}

/** Un arco que suena (pasos `texto` con `arcos`): { es: 'VRCVPC', altos: '135135', compases: 1 | 2 de cada parte }. */
export function ArcoSuena({ es, altos, compases = MITAD, color }) {
  const [partes, lista] = useMemo(() => [[...es], alturas(altos)], [es, altos])
  const linea = useRef(null)
  const n = partes.length * compases
  const { sonando, alternar } = usePartes(
    (i) => pedazoArco(partes, lista, i, compases),
    (i, x) => ponerLinea(linea, i === null ? null : (i + x) / n),
  )
  return (
    <div className="flex flex-col gap-3" data-arco-suena={altos}>
      <Pulsable
        onClick={alternar}
        aria-pressed={sonando}
        className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-left text-base font-medium transition-colors duration-200 ${sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'}`}
      >
        <IconoPlay sonando={sonando} />
        {sonando ? 'Parar' : 'Escuchar'}
      </Pulsable>
      <ArcoChico altos={lista} color={color} linea={linea} />
    </div>
  )
}
