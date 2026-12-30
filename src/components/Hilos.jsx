import { useRef } from 'react'
import { Note } from 'tonal'
import { nombre } from '../theory/notas.js'
import { RANGO, alturaMedia, cercaDe, hilo, lugares, nom, notaRenglon, renglon, todas } from '../theory/voces.js'
import Pulsable from '../ui/Pulsable.jsx'

const FILA = 14
const COL = 84
const PILA = 48

const TRAZO = {
  queda: { strokeWidth: 7, stroke: 'var(--color-armonia)' },
  paso: { strokeWidth: 2.5, stroke: 'var(--color-armonia-tinta)' },
  salto: { strokeWidth: 3.5, stroke: 'var(--color-zinc-500)', strokeDasharray: '0.1 7' },
}
/** Un hilo: grueso = la nota se queda · delgado = un paso · de puntos = salta. */
const Hilo = ({ tipo, oro, ...linea }) => <line {...linea} strokeLinecap="round" data-hilo={tipo} data-oro={oro || undefined} style={{ ...TRAZO[tipo], ...(oro ? { stroke: 'var(--color-fijate)', strokeWidth: Math.max(4, TRAZO[tipo].strokeWidth) } : {}) }} />

/** Relleno, borde y texto de una nota. */
const NOTA = {
  normal: ['var(--color-white)', 'var(--color-zinc-400)', 'var(--color-zinc-900)'],
  alta: ['var(--color-armonia-relleno)', 'transparent', 'var(--color-blanco)'],
  oro: ['var(--color-fijate)', 'var(--color-negro)', 'var(--color-negro)'],
  bien: ['var(--color-bien-relleno)', 'transparent', 'var(--color-blanco)'],
  mal: ['var(--color-mal-relleno)', 'transparent', 'var(--color-blanco)'],
}
export function Pieza({ x, y, ancho = PILA, alto = FILA - 1, letra = 12.5, texto, pinta }) {
  const [fondo, borde, tinta] = NOTA[pinta]
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform .15s' }}>
      <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} rx={alto / 2} strokeWidth="1.5" style={{ fill: fondo, stroke: borde }} />
      <text textAnchor="middle" y={letra * 0.35} style={{ fill: tinta, fontSize: letra, fontWeight: 700 }}>
        {texto}
      </text>
    </g>
  )
}

/**
 * LOS HILOS (R16, A3.4): acordes en columnas, unidos voz por voz. Cada acorde sube o baja entero: con el dedo sobre su columna o con ▼ ▲.
 *  - ac: [acorde de theory/voces.js] · pos: [altura de la nota de abajo] · onPoner(c, m) · onSoltar()
 *  - va: el que suena · mel: la nota que pide cada uno (aros) · quieto: no se mueve (se ve «Antes»)
 *  - oro: { hilos: [[c, voz]], altas: [c] } · estado: 'bien' | 'rojo', con `corregidos: [c]`
 * Para la barra del Círculo: un acorde null es un silencio · vecinos: [voces de antes, voces de después], media línea en cada orilla · copiar: con su octava y su bajo
 */
export default function Hilos({ ac, pos, onPoner, onSoltar, va = null, mel, quieto = false, oro = null, estado = null, corregidos = [], rango = RANGO, vecinos, copiar = false }) {
  const jala = useRef(null)
  const [abajo, arriba] = [renglon(notaSuelta(rango[0])), renglon(notaSuelta(rango[1]))]
  const [W, H] = [COL * ac.length, (arriba - abajo + 1) * FILA + 6]
  const y = (n) => (arriba - renglon(n) + 0.5) * FILA + 3
  const x = (c) => (c + 0.5) * COL
  const vs = todas(ac.map((a) => a ?? VACIO), pos)
  const activo = Boolean(onPoner) && !estado && !quieto
  const deOro = (c, v) => !quieto && oro?.hilos.some((h) => h[0] === c && h[1] === v)
  const pinta = (c, v) => {
    if (estado && !quieto) return corregidos.includes(c) ? 'mal' : 'bien'
    if (v !== vs[c].length - 1) return 'normal'
    return !quieto && oro?.altas.includes(c) ? 'oro' : 'alta'
  }
  const pon = (c, m) => m !== undefined && m !== pos[c] && (onPoner(c, m), true)
  return (
    <div className="flex flex-col" data-hilos={pos.join()} data-aire>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full select-none overflow-visible rounded-2xl"
        style={{ touchAction: activo ? 'none' : undefined, cursor: activo ? 'grab' : undefined }}
        role="img"
        aria-label={ac.map((a, c) => (a ? `${a.cifrado}: ${vs[c].map(nom).join(', ')}` : 'silencio')).join('. ')}
        onPointerDown={(e) => {
          if (!activo) return
          const b = e.currentTarget.getBoundingClientRect()
          const c = Math.max(0, Math.min(ac.length - 1, Math.floor(((e.clientX - b.left) / b.width) * ac.length)))
          if (!ac[c]) return
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = { c, y: e.clientY, r: alturaMedia(ac[c], pos[c]), px: (FILA * b.width) / W, movio: false }
        }}
        onPointerMove={(e) => {
          const j = jala.current
          if (j && pon(j.c, cercaDe(ac[j.c], j.r - (e.clientY - j.y) / j.px, rango))) j.movio = true
        }}
        onPointerUp={() => {
          if (jala.current?.movio) onSoltar?.()
          jala.current = null
        }}
        onPointerCancel={() => (jala.current = null)}
      >
        {ac.map((_, c) => (
          <rect key={c} x={x(c) - COL / 2 + 6} y={0} width={COL - 12} height={H} rx={14} data-carril={c} data-va={va === c || undefined} style={{ fill: va === c ? 'var(--color-sky-100)' : 'var(--color-zinc-100)', transition: 'fill .15s' }} />
        ))}
        {vs.slice(1).map((l, c) =>
          l.slice(0, vs[c].length).map((n, v) => <Hilo key={`${c},${v}`} tipo={hilo(vs[c][v], n)} oro={deOro(c, v)} x1={x(c) + PILA / 2} y1={y(vs[c][v])} x2={x(c + 1) - PILA / 2} y2={y(n)} />),
        )}
        {vecinos?.map((otras, lado) => {
          const [c, s] = lado ? [ac.length - 1, 1] : [0, -1]
          return vs[c].slice(0, otras.length).map((n, v) => {
            const [de, a] = [y(n), y(otras[v])]
            return <Hilo key={`${lado},${v}`} tipo={hilo(n, otras[v])} x1={x(c) + (s * PILA) / 2} y1={de} x2={x(c) + (s * COL) / 2} y2={(de + a) / 2} />
          })
        })}
        {mel?.map((n, c) => <rect key={c} x={x(c) - PILA / 2 - 5} y={y(n) - 11} width={PILA + 10} height={22} rx={11} fill="none" strokeWidth="2.5" data-aro={n} style={{ stroke: 'var(--color-melodia)' }} />)}
        {vs.map((l, c) => l.map((n, v) => <Pieza key={`${c},${v}`} x={x(c)} y={y(n)} texto={copiar ? nombre(n) : nom(n)} pinta={pinta(c, v)} />))}
      </svg>
      <div className="grid pt-1.5" style={{ gridTemplateColumns: `repeat(${ac.length}, minmax(0, 1fr))` }}>
        {ac.map((a, c) => {
          const l = a ? lugares(a, rango) : []
          const i = l.indexOf(pos[c])
          return (
            <div key={c} className="flex min-w-0 flex-col items-center">
              <span className={`whitespace-nowrap font-dato font-medium leading-6 text-zinc-900 ${a?.cifrado.length > 7 ? 'text-xs tracking-tighter' : a?.cifrado.length > 5 ? 'text-sm tracking-tight' : 'text-base'}`}>{a?.cifrado ?? '·'}</span>
              {copiar && a && <span className="whitespace-nowrap font-dato text-xs leading-none text-zinc-600">Bajo {nombre(a.bajo)}</span>}
              {onPoner && a && (
                <div className="flex">
                  {[
                    [-1, '▼', 'Bajar'],
                    [1, '▲', 'Subir'],
                  ].map(([d, signo, dice]) => (
                    <Pulsable
                      key={d}
                      disabled={!activo || l[i + d] === undefined}
                      onClick={() => pon(c, l[i + d]) && onSoltar?.()}
                      aria-label={`${dice} ${a.cifrado}`}
                      data-mueve={`${c},${d}`}
                      className="grid h-11 w-10 place-items-center rounded-xl text-lg text-armonia-tinta disabled:opacity-25"
                    >
                      {signo}
                    </Pulsable>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
const VACIO = { clases: [] }
const notaSuelta = (m) => Note.fromMidi(m)

/** Los hilos en chiquito (respuestas): dos o más acordes, solo sus líneas. `vs`: [[notas]]. Lo que se mueve, en oro con `marca`. */
export function HilosChico({ vs, marca = false }) {
  const todos = vs.flat().map(renglon)
  const [min, max] = [Math.min(...todos), Math.max(...todos)]
  const [w, h] = [120, 96]
  const x = (c) => 18 + (c * (w - 36)) / (vs.length - 1)
  const y = (n) => 10 + ((max - renglon(n)) * (h - 20)) / Math.max(1, max - min)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full" role="img" aria-label="Las voces, unidas" data-hilos-chico={vs.map((l) => l.join(' ')).join(' | ')}>
      {vs.slice(1).map((l, c) => l.map((n, v) => <Hilo key={`${c},${v}`} tipo={hilo(vs[c][v], n)} oro={marca && hilo(vs[c][v], n) !== 'queda'} x1={x(c)} y1={y(vs[c][v])} x2={x(c + 1)} y2={y(n)} />))}
      {vs.map((l, c) => l.map((n, v) => <circle key={`${c},${v}`} cx={x(c)} cy={y(n)} r={6} style={{ fill: v === l.length - 1 ? 'var(--color-armonia-relleno)' : 'var(--color-zinc-500)' }} />))}
    </svg>
  )
}

const [ARRIBA_J, ABAJO_J] = [renglon('C5'), renglon('B3')]
const ALTO_J = 26
const W_J = 336
const [IZQ, DER, PILA_J] = [48, 280, 84]
const alturaJ = (r) => (ARRIBA_J - r + 0.5) * ALTO_J
/**
 * MUEVE LO JUSTO (P13, A3.4): un acorde quieto a la izquierda y sus cuatro notas a la derecha, que se arrastran una por una (solo teclas blancas).
 *  - desde, v: [renglón] × 4 · onPoner(i, renglón) · onSoltar() · oro: [voces] · estado: 'bien' | 'rojo', con `corregidas`
 */
export function Justo({ desde, v, onPoner, onSoltar, oro = [], estado = null, corregidas = [] }) {
  const jala = useRef(null)
  const activo = !estado
  const pinta = (i) => (estado ? (corregidas.includes(i) ? 'mal' : 'bien') : oro.includes(i) ? 'oro' : 'alta')
  const pon = (i, r) => {
    const x = Math.max(ABAJO_J, Math.min(ARRIBA_J, r))
    if (x === v[i]) return false
    onPoner(i, x)
    return true
  }
  const donde = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    return ARRIBA_J - ((e.clientY - b.top) / b.height) * (ARRIBA_J - ABAJO_J + 1) + 0.5
  }
  return (
    <svg
      viewBox={`0 0 ${W_J} ${(ARRIBA_J - ABAJO_J + 1) * ALTO_J}`}
      className="block w-full select-none"
      style={{ touchAction: activo ? 'none' : undefined }}
      role="group"
      aria-label="Las cuatro voces"
      data-justo={v.map(notaRenglon).join()}
      data-aire
      onPointerDown={(e) => {
        const b = e.currentTarget.getBoundingClientRect()
        if (!activo || e.clientX - b.left < b.width / 2) return
        const r = donde(e)
        const i = [0, 1, 2, 3].reduce((a, x) => (Math.abs(v[x] - r) < Math.abs(v[a] - r) ? x : a))
        if (Math.abs(v[i] - r) > 1.2) return
        e.currentTarget.setPointerCapture(e.pointerId)
        jala.current = { i, dif: v[i] - r, movio: false }
      }}
      onPointerMove={(e) => {
        const j = jala.current
        if (j && pon(j.i, Math.round(donde(e) + j.dif))) j.movio = true
      }}
      onPointerUp={() => {
        if (jala.current?.movio) onSoltar()
        jala.current = null
      }}
      onPointerCancel={() => (jala.current = null)}
    >
      {Array.from({ length: ARRIBA_J - ABAJO_J + 1 }, (_, k) => (
        <line key={k} x1={DER - PILA_J / 2} x2={DER + PILA_J / 2} y1={alturaJ(ABAJO_J + k)} y2={alturaJ(ABAJO_J + k)} strokeWidth="2" strokeLinecap="round" style={{ stroke: 'var(--color-zinc-200)' }} />
      ))}
      {v.map((r, i) => (
        <Hilo key={i} tipo={hilo(notaRenglon(desde[i]), notaRenglon(r))} oro={oro.includes(i)} x1={IZQ + PILA_J / 2} y1={alturaJ(desde[i])} x2={DER - PILA_J / 2} y2={alturaJ(r)} />
      ))}
      {desde.map((r) => (
        <Pieza key={r} x={IZQ} y={alturaJ(r)} ancho={PILA_J} alto={24} letra={16} texto={nom(notaRenglon(r))} pinta="normal" />
      ))}
      {v.map((r, i) => (
        <g
          key={i}
          role="slider"
          tabIndex={activo ? 0 : -1}
          aria-orientation="vertical"
          aria-label={`Voz ${i + 1}, contando desde abajo`}
          aria-valuemin={ABAJO_J}
          aria-valuemax={ARRIBA_J}
          aria-valuenow={r}
          aria-valuetext={`${nom(notaRenglon(r))}${oro.includes(i) ? ', por revisar' : ''}`}
          aria-disabled={!activo}
          data-voz={i}
          data-pinta={pinta(i)}
          style={{ cursor: activo ? 'grab' : undefined }}
          onKeyDown={(e) => {
            const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
            if (!d || !activo) return
            e.preventDefault()
            if (pon(i, r + d)) onSoltar()
          }}
        >
          <Pieza x={DER} y={alturaJ(r)} ancho={PILA_J} alto={24} letra={16} texto={nom(notaRenglon(r))} pinta={pinta(i)} />
        </g>
      ))}
    </svg>
  )
}
