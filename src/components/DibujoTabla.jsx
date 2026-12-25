import { useEffect, useMemo, useRef } from 'react'
import { BARRAS, altoBarra } from '../theory/ondas.js'
import { PUNTOS, dibujoEn, lugarEn, nombreHoja, recetaEn, viajeDe } from '../theory/tabla.js'
import { tinta } from '../ui/color.js'

const entre = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
/** Las líneas que se ven del montón. */
const LINEAS = 17
const [W, DX, X0] = [300, 4, 22]
const ANCHO = W - 2 * X0 - (LINEAS - 1) * DX
const LARGO = (LINEAS - 1) * DX
/** Cuánto sube el montón, de la primera a la última. `baja`: para que quepa con el teclado del Sintetizador. */
const medidas = (baja) => (baja ? { sube: 54, base: 88, H: 108, ALTO: 7.5 } : { sube: 88, base: 136, H: 160, ALTO: 9 })
const lugar = (p, { base, sube }) => [X0 + p * LARGO, base - p * sube]

function camino(tabla, p, g) {
  const { ALTO } = g
  const [x0, y0] = lugar(p, g)
  return dibujoEn(tabla, p)
    .map((y, i) => `${i ? 'L' : 'M'}${(x0 + (i / PUNTOS) * ANCHO).toFixed(1)} ${(y0 - y * ALTO).toFixed(1)}`)
    .join('')
}

/**
 * LA WAVETABLE dibujada (P3.7, theory/tabla.js): un montón de ondas, la primera abajo y adelante. En el color del área, la que suena.
 *  - tabla · pos: dónde está parada · onPos(p): se arrastra (hacia arriba avanza)
 *  - viaje: { de, a }: de dónde sale (aro del área, a la izquierda) y a dónde llega (en oro, a la derecha); con onViaje({ de } | { a }),
 *    cada punto se arrastra
 *  - vivo(): la posición que se oye, o null · otra: { de, a } detrás, punteado (lo que pusiste) · receta: sus 16 armónicos debajo
 *  - baja: menos alta
 */
export default function DibujoTabla({ tabla, pos = 0, onPos, viaje = null, onViaje, vivo, otra = null, receta = false, baja = false, color = 'var(--color-produccion)' }) {
  const g = medidas(baja)
  const clave = JSON.stringify(tabla)
  const fondo = useMemo(() => Array.from({ length: LINEAS }, (_, i) => (LINEAS - 1 - i) / (LINEAS - 1)).map((p) => camino(JSON.parse(clave), p, medidas(baja))), [clave, baja])
  const quieta = viaje ? viaje.de : pos
  const jala = useRef(null)
  const partes = useRef({})
  const estado = useRef({})
  estado.current = { tabla, vivo, quieta }

  // La que suena va por fuera de React, en cada cuadro.
  const poner = (p) => {
    const { linea, halo, nombre, barras } = partes.current
    const { tabla: t } = estado.current
    const d = camino(t, p, g)
    linea?.setAttribute('d', d)
    halo?.setAttribute('d', d)
    linea?.setAttribute('data-pos', p.toFixed(3))
    if (nombre) nombre.textContent = lugarEn(t, p)
    if (barras)
      recetaEn(t, p).forEach((a, i) => {
        const h = Math.max(1.5, altoBarra(a) * 46)
        const b = barras.children[i]
        b.setAttribute('y', 48 - h)
        b.setAttribute('height', h)
        b.style.fill = a < 0.001 ? 'var(--color-zinc-300)' : i ? color : 'var(--color-zinc-900)'
      })
  }
  const conVivo = Boolean(vivo)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    let puesta = null
    const tic = () => {
      const p = estado.current.vivo() ?? estado.current.quieta
      if (p !== puesta) poner((puesta = p))
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo, clave]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    poner(estado.current.vivo?.() ?? quieta)
  }, [quieta, clave, color]) // eslint-disable-line react-hooks/exhaustive-deps

  const gestos = (valor, mover, etiqueta) => ({
    role: 'slider',
    tabIndex: 0,
    'aria-label': etiqueta,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': Math.round(valor * 100),
    'aria-valuetext': lugarEn(tabla, valor),
    style: { touchAction: 'none', cursor: 'grab' },
    onPointerDown: (e) => {
      e.stopPropagation()
      e.currentTarget.setPointerCapture?.(e.pointerId)
      const svg = e.currentTarget.ownerSVGElement ?? e.currentTarget
      jala.current = { x: e.clientX, y: e.clientY, p: valor, escala: svg.getBoundingClientRect().width / W }
    },
    onPointerMove: (e) => {
      const j = jala.current
      if (!j) return
      // Hacia arriba avanza; hacia la derecha también, para quien arrastra de lado.
      mover(entre(j.p + (j.y - e.clientY + (e.clientX - j.x) * (onPos ? 0.5 : 0)) / (g.sube * j.escala)))
    },
    onPointerUp: () => (jala.current = null),
    onPointerCancel: () => (jala.current = null),
    onKeyDown: (e) => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
      if (!d) return
      e.preventDefault()
      mover(entre(valor + d * (e.shiftKey ? 0.15 : 0.03)))
    },
  })
  const punta = (cual, p) => {
    const [x0, y] = lugar(p, g)
    const x = cual === 'de' ? x0 - 6 : x0 + ANCHO + 6
    const tono = cual === 'de' ? tinta(color) : 'var(--color-fijate)'
    if (!onViaje) return <circle cx={x} cy={y} r="5" style={{ fill: tono }} />
    return (
      <g data-punta={cual} {...gestos(p, (v) => onViaje({ [cual]: v }), cual === 'de' ? 'Dónde empieza' : 'A dónde llega')}>
        <circle cx={x} cy={y} r="22" fill="transparent" />
        <circle cx={x} cy={y} r="11" strokeWidth="3.5" style={{ fill: 'var(--color-white)', stroke: tono }} />
      </g>
    )
  }
  const comun = { fill: 'none', strokeLinejoin: 'round' }
  return (
    <div className="flex flex-col gap-1.5" data-dibujo-onda="tabla" data-tabla-pos={pos.toFixed(3)} data-viaje={viaje ? `${viaje.de.toFixed(3)},${viaje.a.toFixed(3)}` : undefined}>
      <svg viewBox={`0 0 ${W} ${g.H}`} className="h-auto w-full select-none rounded-xl bg-zinc-50" {...(onPos ? gestos(pos, onPos, 'Posición en la tabla') : onViaje ? {} : { role: 'img', 'aria-label': `Tabla en ${lugarEn(tabla, quieta)}` })}>
        <g aria-hidden>
          {fondo.map((d, i) => (
            <path key={i} d={d} {...comun} strokeWidth="1.2" style={{ stroke: 'var(--color-zinc-400)', opacity: 0.35 + (0.5 * i) / LINEAS }} />
          ))}
          {otra && [otra.de, otra.a].map((p, i) => <path key={i} d={camino(tabla, p, g)} {...comun} strokeWidth="2" strokeDasharray="3 5" style={{ stroke: 'var(--color-zinc-600)' }} />)}
          {viaje && <path d={camino(tabla, viaje.a, g)} data-llega {...comun} strokeWidth="2.5" strokeDasharray="6 4" style={{ stroke: 'var(--color-fijate)' }} />}
          <path ref={(n) => (partes.current.halo = n)} {...comun} strokeWidth="8" style={{ stroke: 'var(--color-zinc-50)' }} />
          <path ref={(n) => (partes.current.linea = n)} data-trazo {...comun} strokeWidth="3.5" style={{ stroke: tinta(color) }} />
        </g>
        <text ref={(n) => (partes.current.nombre = n)} x="12" y="19" className="font-dato" data-lugar style={{ fill: 'var(--color-zinc-900)', fontSize: 14, pointerEvents: 'none' }} />
        {viaje && punta('de', viaje.de)}
        {viaje && punta('a', viaje.a)}
      </svg>
      {receta && (
        <svg viewBox={`0 0 ${W} 48`} className="h-auto w-full" data-receta aria-hidden>
          <g ref={(n) => (partes.current.barras = n)}>
            {Array.from({ length: BARRAS }, (_, i) => {
              const c = (W - 8) / BARRAS
              return <rect key={i} x={4 + i * c + c * 0.14} width={c * 0.72} rx="1.5" />
            })}
          </g>
        </svg>
      )}
    </div>
  )
}

/** Una vuelta y media de la onda en `p`, para fichas, respuestas y opciones. */
export function OndaDeTabla({ tabla, pos = 0, color = 'var(--color-produccion)', className = 'h-auto w-full rounded-xl bg-zinc-50' }) {
  const y = dibujoEn(tabla, pos)
  const alto = Math.max(1.8, ...y.map(Math.abs))
  const d = y.map((v, i) => `${i ? 'L' : 'M'}${(6 + (i / PUNTOS) * 108).toFixed(1)} ${(26 - (v / alto) * 20).toFixed(1)}`).join('')
  return (
    <svg viewBox="0 0 120 52" className={className} data-onda-tabla={lugarEn(tabla, pos)} aria-hidden>
      <path d={d} data-trazo fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: tinta(color) }} />
    </svg>
  )
}
/** La ficha de una hoja. */
export const Hoja = ({ id, ...otras }) => <OndaDeTabla tabla={{ hojas: [id, id] }} {...otras} />
export { nombreHoja }

/** Lo que hace una onda con tabla, en chico: quieta, su forma; si se mueve, de dónde a dónde. */
export function ResumenTabla({ onda, color }) {
  const [de, a] = viajeDe(onda)
  if (Math.abs(de - a) < 0.02) return <div data-dibujo-onda="tabla"><OndaDeTabla tabla={onda.tabla} pos={de} color={color} /></div>
  return (
    <div className="flex items-center gap-1" data-dibujo-onda="tabla" data-viaje={`${de.toFixed(2)},${a.toFixed(2)}`} role="img" aria-label={`De ${lugarEn(onda.tabla, de)} a ${lugarEn(onda.tabla, a)}`}>
      <OndaDeTabla tabla={onda.tabla} pos={de} color="var(--color-zinc-600)" />
      <span aria-hidden className="shrink-0 font-dato text-base text-zinc-600">{onda.lfo?.tabla ? '⇄' : '→'}</span>
      <OndaDeTabla tabla={onda.tabla} pos={a} color={color} />
    </div>
  )
}
