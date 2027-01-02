import { useEffect, useRef, useState } from 'react'
import { quitarCadenas } from '../audio/efectos.js'
import { bucleCompases, latenciaAudio, tiempoAudio } from '../audio/engine.js'
import { N_FILAS, cuenta, entreDedos, esSalto, eventosTiempo, fraseDe, nomFila, notaEn, tramos } from '../theory/contorno.js'
import { BPM_SOBRE } from '../theory/sobreAcorde.js'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'

const [W, H, IZQ, BORDE] = [340, 218, 34, 13]
const entre = (x, a, b) => Math.max(a, Math.min(b, x))

/**
 * Una frase en bucle (theory/contorno.js): cada tiempo pregunta qué hay, así lo que se dibuja se oye enseguida.
 * `alOir(ms)`: en cada cuadro, cuánto lleva sonando. Devuelve `va` = la nota que suena.
 */
export function useLinea(frase, alOir) {
  const [sonando, setSonando] = useState(false)
  const [va, setVa] = useState(null)
  const bucle = useRef(null)
  const vivo = useRef(null)
  vivo.current = { frase, alOir }
  useEffect(() => () => bucle.current?.parar(), [])
  const tocar = () => {
    bucle.current?.parar()
    quitarCadenas()
    let reloj = 0
    let antes = performance.now()
    const b = bucleCompases((k) => eventosTiempo(vivo.current.frase, k), {
      bpm: BPM_SOBRE,
      tiempos: 1,
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj)
        setVa(null)
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
    const cuadro = (ahora) => {
      const { frase: f, alOir: oir } = vivo.current
      const x = (tiempoAudio() - latenciaAudio() - b.inicio) / b.compas
      if (x >= 0) {
        setVa(notaEn(f, (2 * x) % f.total))
        oir?.(Math.min(100, ahora - antes))
      }
      antes = ahora
      reloj = requestAnimationFrame(cuadro)
    }
    reloj = requestAnimationFrame(cuadro)
  }
  const parar = () => bucle.current?.parar()
  return { sonando, va, tocar, parar, alternar: () => (bucle.current ? parar() : tocar()), empezar: () => bucle.current || tocar() }
}

const SIN_BAJAS = {}
const DE_DO = (g) => ({ nombre: nomFila(g), casa: g % 7 === 0 })

/**
 * LA LÍNEA (R5, M3.2): un punto por nota sobre las filas de la escala. Se dibuja pasando el dedo; con el teclado, cada punto es un control.
 * Continua = paso, de puntos = salto.
 *  - gs: la fila de cada nota · onPuntos([[i, g]]): sin él, solo se ve · fija: cuántas del principio no se mueven · calladas: [i]
 *  - va: la que suena · estado: 'bien' | 'rojo' · oro: { p: [notas], t: [tramos] } · otra: la original, en gris
 *  - Sobre tus acordes (el Círculo): un `null` en `gs` = silencio · onQuitar(i): tocar un punto sin moverlo lo calla · fila(g) → { nombre, casa, color? } (color: la nota del color de un modo, en oro) · cada: una raya cada tantas notas
 *  - letra: una sílaba por nota, con `fuertes: [i]` · alto: lo que mide el dibujo
 *  - altas: { i: 'Do♯' } = las que suben medio tono (un empujón, A5.1)
 *  - bajas: { i: 'La♭' } = las que bajan medio tono de su fila (un acorde prestado, A4.3): entre dos filas, en oro y con su ♭
 */
export default function LaLinea({ gs, onPuntos, fija = 0, calladas = [], va = null, estado = null, oro = {}, otra, letra, fuertes = [], etiqueta = 'La línea', onQuitar, fila = DE_DO, cada, bajas = SIN_BAJAS, altas = SIN_BAJAS, children }) {
  const jala = useRef(null)
  const quita = useRef(null)
  const n = gs.length
  const paso = (W - IZQ - 4) / n
  const x = (i) => IZQ + (i + 0.5) * paso
  const y = (g) => H - BORDE - (g * (H - 2 * BORDE)) / (N_FILAS - 1)
  /** Cuánto se sale de su fila una nota movida medio tono, y cómo se llama entonces. */
  const corre = (i) => (bajas[i] ? -0.5 : altas[i] ? 0.5 : 0)
  const movida = (i) => bajas[i] ?? altas[i]
  const yDe = (i) => Math.max(12, y(gs[i] + corre(i)))
  const r = n > 10 ? 7 : 9
  const color = estado === 'bien' ? 'var(--color-bien-relleno)' : estado === 'rojo' ? 'var(--color-mal-relleno)' : 'var(--color-melodia)'
  const pon = (puntos) => {
    const nuevos = puntos.filter(([i, g]) => i >= fija && gs[i] !== g)
    if (nuevos.length) onPuntos(nuevos)
  }
  const dedo = (e) => {
    const c = e.currentTarget.getBoundingClientRect()
    const i = entre(Math.floor((((e.clientX - c.left) / c.width) * W - IZQ) / paso), 0, n - 1)
    const alto = ((H - BORDE - ((e.clientY - c.top) / c.height) * H) * (N_FILAS - 1)) / (H - 2 * BORDE)
    // Una nota movida se ve entre dos filas: ahí sigue siendo ella.
    const g = corre(i) && Math.abs(alto - gs[i] - corre(i)) < 0.4 ? gs[i] : entre(Math.round(alto), 0, N_FILAS - 1)
    // Un toque sobre un punto que ya estaba: se calla al levantar el dedo, si no se movió.
    if (!jala.current) quita.current = onQuitar && gs[i] === g ? i : null
    else if (i !== jala.current[0] || g !== jala.current[1]) quita.current = null
    pon(entreDedos(jala.current, [i, g]))
    jala.current = [i, g]
  }
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-1.5" data-la-linea={gs.join()}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={`block w-full select-none ${onPuntos ? 'cursor-pointer' : ''}`}
        style={{ touchAction: onPuntos ? 'none' : undefined }}
        role="group"
        aria-label={etiqueta}
        data-area-linea
        onPointerDown={(e) => {
          if (!onPuntos) return
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = null
          dedo(e)
        }}
        onPointerMove={(e) => jala.current && onPuntos && dedo(e)}
        onPointerUp={() => {
          if (quita.current !== null) onQuitar(quita.current)
          jala.current = quita.current = null
        }}
        onPointerCancel={() => (jala.current = quita.current = null)}
      >
        {cada &&
          Array.from({ length: n / cada - 1 }, (_, c) => {
            const v = IZQ + (c + 1) * cada * paso
            return <path key={c} d={`M${v} 0V${H}`} strokeWidth="2" style={{ stroke: 'var(--color-zinc-300)' }} aria-hidden />
          })}
        {Array.from({ length: N_FILAS }, (_, g) => (
          <g key={g} aria-hidden>
            <path d={`M${IZQ - 4} ${y(g)}H${W}`} strokeWidth={fila(g).color ? 3 : fila(g).casa ? 2 : 1} style={{ stroke: fila(g).color ? 'var(--color-fijate)' : fila(g).casa ? 'var(--color-zinc-300)' : 'var(--color-zinc-200)' }} data-fila-color={fila(g).color || undefined} />
            {fila(g).color && <rect x="0" y={y(g) - 9} width={IZQ - 3} height="18" rx="5" style={{ fill: 'var(--color-fijate)' }} />}
            <text x="2" y={y(g) + 4.5} fontSize="13" fontWeight={fila(g).color ? 700 : 500} style={{ fill: fila(g).color ? 'var(--color-negro)' : 'var(--color-zinc-600)' }}>
              {fila(g).nombre}
            </text>
          </g>
        ))}
        {otra && <Trazo gs={otra} x={x} y={y} grueso={7} color="var(--color-zinc-300)" liso />}
        <Trazo gs={gs} x={x} y={y} yDe={yDe} grueso={4} color={color} oro={oro.t} />
        {gs.map((g, i) => {
          const deOro = oro.p?.includes(i)
          const callada = calladas.includes(i)
          const quieta = i < fija
          const vacia = g === null
          return (
            <g
              key={i}
              role="slider"
              tabIndex={onPuntos && !quieta ? 0 : -1}
              aria-label={letra ? `Nota ${i + 1}, ${letra[i]}` : `Nota ${i + 1}`}
              aria-valuemin={0}
              aria-valuemax={N_FILAS - 1}
              aria-valuenow={vacia ? undefined : g}
              aria-valuetext={vacia ? 'silencio' : (movida(i) ?? fila(g).nombre) + (callada ? ', callada' : '')}
              aria-disabled={!onPuntos || quieta}
              data-punto={i}
              data-oro={deOro || undefined}
              data-baja={bajas[i]}
              data-alta={altas[i]}
              onKeyDown={(e) => {
                if (onQuitar && !vacia && (e.key === 'Delete' || e.key === 'Backspace')) return onQuitar(i)
                const mas = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
                if (!mas || !onPuntos || quieta) return
                e.preventDefault()
                pon([[i, vacia ? 4 : entre(g + mas, 0, N_FILAS - 1)]])
              }}
            >
              <circle
                cx={x(i)}
                cy={vacia ? y(0) : yDe(i)}
                r={vacia ? 0 : va === i ? r + 3 : r}
                strokeWidth="3"
                style={{
                  fill: callada ? 'var(--color-white)' : va === i ? 'var(--color-sky-500)' : deOro || corre(i) || (!vacia && fila(g).color) ? 'var(--color-fijate)' : quieta && !estado ? 'var(--color-zinc-500)' : color,
                  stroke: deOro ? 'var(--color-zinc-900)' : callada ? 'var(--color-zinc-400)' : 'var(--color-white)',
                }}
              />
              {corre(i) !== 0 && (
                <text x={x(i)} y={yDe(i) + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" style={{ fill: 'var(--color-negro)' }} aria-hidden>
                  {bajas[i] ? '♭' : /♯/.test(altas[i]) ? '♯' : '♮'}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      {letra && (
        <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, paddingLeft: `${(100 * IZQ) / W}%` }} data-letra>
          {letra.map((s, i) => (
            <span key={i} className={`whitespace-nowrap rounded-lg py-1 text-center text-sm font-semibold ${fuertes.includes(i) ? 'bg-melodia-suave text-melodia-tinta' : 'text-zinc-600'}`}>
              {s}
            </span>
          ))}
        </div>
      )}
      {children}
    </div>
  )
}

/** Los tramos de una línea: continuo = paso, de puntos = salto; en oro, los de `oro`. */
function Trazo({ gs, x, y, yDe = (i) => y(gs[i]), grueso, color, oro = [], liso = false }) {
  return tramos(gs).map((d, i) => gs[i] !== null && gs[i + 1] !== null && (
    <line
      key={i}
      x1={x(i)}
      y1={yDe(i)}
      x2={x(i + 1)}
      y2={yDe(i + 1)}
      strokeWidth={oro.includes(i) ? grueso + 3 : grueso}
      strokeLinecap="round"
      strokeDasharray={!liso && esSalto(d) ? `1 ${grueso * 2.2}` : undefined}
      data-tramo={oro.includes(i) ? 'oro' : undefined}
      style={{ stroke: oro.includes(i) ? 'var(--color-fijate)' : color }}
    />
  ))
}

/** «5 pasos · 2 saltos», junto al play. */
export const Cuenta = ({ gs }) => (
  <p className="ml-auto text-base font-semibold text-zinc-600" data-cuenta>
    {cuenta(gs)}
  </p>
)

/** El contorno en chiquito: respuestas, Emparejar, niveles de Oído y tarjetas. `marcas`: notas en oro · `va`: la que suena. */
export function LineaChica({ gs, color = 'var(--color-melodia)', marcas = [], va = null, alto = 56 }) {
  const [w, h] = [120, 60]
  const [min, max] = [Math.min(...gs), Math.max(...gs)]
  // Una línea casi plana se ve casi plana.
  const [abajo, rango] = max - min < 4 ? [min - (4 - max + min) / 2, 4] : [min, max - min]
  const x = (i) => 8 + (i * (w - 16)) / (gs.length - 1)
  const y = (g) => h - 9 - ((g - abajo) * (h - 18)) / rango
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto block w-full" style={{ height: alto }} role="img" aria-label="El dibujo de la melodía" data-linea-chica={gs.join()}>
      <Trazo gs={gs} x={x} y={y} grueso={3} color={color} />
      {gs.map((g, i) => (
        <circle key={i} cx={x(i)} cy={y(g)} r={marcas.includes(i) || va === i ? 6.5 : 4.2} style={{ fill: va === i ? 'var(--color-sky-500)' : marcas.includes(i) ? 'var(--color-fijate)' : color }} />
      ))}
    </svg>
  )
}

/** Una línea que suena, solo para ver (`texto` con `lineas`, un lado de `siente`): su dibujo y su play. */
export function LineaSuena({ gs, marcas }) {
  const { sonando, va, alternar } = useLinea(fraseDe(gs))
  return (
    <div className="flex items-center gap-3">
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="min-w-0 flex-1">
        <LineaChica gs={gs} marcas={marcas} va={va} alto={64} />
      </div>
    </div>
  )
}

/** Tarjetas de líneas: [{ nombre, texto, linea, marcas }]. */
export const TarjetasLinea = ({ lineas }) => (
  <div className="grid gap-3 sm:grid-cols-2">
    {lineas.map(({ nombre, texto, linea, marcas }) => (
      <section key={nombre} className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-4" data-tarjeta-linea={nombre}>
        <h3 className="font-titulo text-xl font-bold tracking-tight">{nombre}</h3>
        <p className="text-base leading-snug text-zinc-600">{texto}</p>
        <LineaSuena gs={linea} marcas={marcas} />
      </section>
    ))}
  </div>
)
