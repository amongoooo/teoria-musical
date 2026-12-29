import { useRef } from 'react'
import { ESQUINAS, SEIS, deXY, enPlano, textoLugar } from '../theory/clima.js'
import { Check } from '../ui/Iconos.jsx'

/** Lo que mide el punto grande, y el margen para que no se salga. */
const MARGEN = 26
const enSitio = ([x, y], borde) => ({ left: `calc(${borde}px + (100% - ${2 * borde}px) * ${(x + 1) / 2})`, top: `calc(${borde}px + (100% - ${2 * borde}px) * ${(1 - y) / 2})` })
const PUNTO = { oro: 'bg-fijate', bien: 'bg-bien-relleno', rojo: 'bg-zinc-400' }

/**
 * EL CLIMA (S66, P5.4): un punto en un plano; de lado, oscura o clara; hacia arriba, quieta o agitada.
 *  - pos [x, y] de −1 a 1 · onMover(pos) (sin él, quieto) · estado: 'oro' | 'bien' | 'rojo' · respuesta [x, y]: dónde estaba (en rojo)
 *  - vistas: esquinas ya visitadas · latido = ref del punto
 *  - caja: el de «Carácter» en la Caja de ritmos: más bajito, sin emociones en las esquinas y con su propio imán (en medio, como estaba)
 */
export default function ElClima({ pos, onMover, estado, respuesta, vistas = [], latido, caja: deCaja }) {
  const caja = useRef(null)
  const mover = (p) => onMover(deCaja ? p : enPlano(p))
  const agarra = useRef(false)
  const desde = (e) => {
    const c = caja.current.getBoundingClientRect()
    mover([((e.clientX - c.left - MARGEN) / (c.width - 2 * MARGEN)) * 2 - 1, 1 - ((e.clientY - c.top - MARGEN) / (c.height - 2 * MARGEN)) * 2])
  }
  const teclas = (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
    if (!d || !onMover) return
    e.preventDefault()
    let x = pos[0] + d[0] * 0.15
    // Cruzar de menor a mayor es un paso entero.
    if (!deCaja && d[0] && x * pos[0] < 0.006) x = d[0] * 0.1
    mover([x, pos[1] + d[1] * 0.15])
  }
  const eje = 'absolute rounded-lg bg-white px-1.5 text-sm font-semibold text-zinc-500'
  return (
    <div
      ref={caja}
      role="slider"
      tabIndex={onMover ? 0 : -1}
      aria-label={`${deCaja ? 'Carácter' : 'El clima'}: flechas para mover el punto`}
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos[0] * 100)}
      aria-valuetext={textoLugar(pos)}
      aria-disabled={!onMover || undefined}
      data-clima={pos.map((v) => v.toFixed(2)).join()}
      className={`relative ${deCaja ? 'h-40' : 'h-60'} w-full touch-none select-none overflow-hidden rounded-3xl border border-zinc-200 bg-white`}
      onKeyDown={teclas}
      onPointerDown={(e) => {
        if (!onMover) return
        agarra.current = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
        desde(e)
      }}
      onPointerMove={(e) => agarra.current && onMover && desde(e)}
      onPointerUp={() => (agarra.current = false)}
      onPointerCancel={() => (agarra.current = false)}
    >
      <span className="pointer-events-none absolute inset-0" aria-hidden="true">
        <span className="absolute inset-y-0 left-1/2 border-l border-dashed border-zinc-300" />
        <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-zinc-300" />
        {!deCaja && ESQUINAS.map((e, i) => (
          <span
            key={e.id}
            data-esquina={e.id}
            data-vista={vistas.includes(i) || undefined}
            className={`absolute flex items-center gap-1 text-base font-bold ${vistas.includes(i) ? 'text-bien-tinta' : 'text-zinc-800'}`}
            style={{ [e.x < 0 ? 'left' : 'right']: 14, [e.y > 0 ? 'top' : 'bottom']: 10 }}
          >
            {vistas.includes(i) && <Check className="size-4" />}
            {e.nombre}
          </span>
        ))}
        <span className={`${eje} left-1/2 top-2.5 -translate-x-1/2`}>Agitada</span>
        <span className={`${eje} bottom-2.5 left-1/2 -translate-x-1/2`}>Quieta</span>
        <span className={`${eje} left-2 top-1/2 -translate-y-1/2`}>Oscura</span>
        <span className={`${eje} right-2 top-1/2 -translate-y-1/2`}>Clara</span>
        {respuesta && (
          <span className="absolute size-0" style={enSitio(respuesta, MARGEN)}>
            <span className="absolute -left-5 -top-5 size-10 rounded-full border-4 border-mal-relleno bg-mal-suave" data-respuesta />
          </span>
        )}
        <span className="absolute size-0" style={enSitio(pos, MARGEN)}>
          <span ref={latido} className={`absolute -left-5 -top-5 size-10 rounded-full border-4 border-white shadow-md transition-colors duration-200 ${PUNTO[estado] ?? 'bg-produccion-relleno'}`} />
        </span>
      </span>
    </div>
  )
}

/** Las seis en rayitas que se mueven con el punto. */
export function LasSeis({ pos }) {
  const a = deXY(pos)
  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-2" aria-hidden="true">
      {SEIS.map(({ id, nombre }) => (
        <span key={id} className="flex flex-col gap-1 text-sm font-semibold text-zinc-600">
          {nombre}
          <span className="relative h-1.5 rounded-full bg-zinc-200">
            <span className="absolute -top-1 size-3.5 -translate-x-1/2 rounded-full bg-produccion-relleno" style={{ left: `${50 + 44 * a[id]}%` }} />
          </span>
        </span>
      ))}
    </div>
  )
}

/** El plano en chiquito, con el punto donde suena (S67). */
export function MiniClima({ en, estado, latido }) {
  return (
    <span className="relative block size-20 shrink-0 rounded-2xl border border-zinc-200 bg-white" role="img" aria-label={`Suena ${textoLugar(en)}`} data-mini-clima={en.map((v) => v.toFixed(2)).join()}>
      <span className="absolute inset-y-0 left-1/2 border-l border-dashed border-zinc-300" />
      <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-zinc-300" />
      <span className="absolute size-0 transition-[left,top] duration-300 ease-out" style={enSitio(en, 12)}>
        <span ref={latido} className={`absolute -left-2 -top-2 size-4 rounded-full ${PUNTO[estado] ?? 'bg-produccion-relleno'}`} />
      </span>
    </span>
  )
}

/** Lo que cambió entre dos versiones, para la respuesta del nivel 8 de Forma: { que, antes, ahora } (de −1 a 1). */
export function CambioChico({ que, antes, ahora }) {
  const { nombre, opciones } = SEIS.find((s) => s.id === que)
  const x = (v) => `${50 + 44 * v}%`
  return (
    <span className="flex h-14 flex-col justify-center gap-1.5" role="img" aria-label={`${nombre}: hacia ${opciones[ahora > antes ? opciones.length - 1 : 0].toLowerCase()}`} data-cambio={que}>
      <span className="flex justify-between text-sm font-semibold text-zinc-600">
        <span>{opciones[0]}</span>
        <span>{opciones.at(-1)}</span>
      </span>
      <span className="relative h-2 rounded-full bg-zinc-200">
        <span className="absolute inset-y-0 rounded-full bg-produccion" style={{ left: x(Math.min(antes, ahora)), right: `calc(100% - ${x(Math.max(antes, ahora))})` }} />
        <span className="absolute -top-1 size-4 -translate-x-1/2 rounded-full border-2 border-zinc-500 bg-white" style={{ left: x(antes) }} />
        <span className="absolute -top-1 size-4 -translate-x-1/2 rounded-full bg-produccion-relleno" style={{ left: x(ahora) }} />
      </span>
    </span>
  )
}
