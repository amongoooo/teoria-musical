import { useEffect, useRef, useState } from 'react'
import { vibratoVivo } from '../../audio/fm.js'
import { soloCanales } from '../../audio/canales.js'
import { quitarCadenas } from '../../audio/efectos.js'
import { acentoLeccion } from '../../content/index.js'
import { rapidezDe } from '../../theory/fm.js'
import { tinta } from '../../ui/color.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'

const [W, H] = [300, 120]
/** Lo que se ve de tiempo, en segundos: al acelerar, las vueltas se juntan hasta volverse una mancha. */
const VENTANA = 0.4
const OIR_ZONA = 900
const entre = (x) => Math.max(0, Math.min(1, x))

/**
 * Paso `vibrato` (L28 «Acelera el vibrato», P3.8): una nota que sube y baja siempre lo mismo; una sola barra cambia cuántas veces por
 * segundo. No puntúa.
 *  - objetivo { instruccion, zonas: [{ nombre, hz: [de, a] }], tituloBien, mensaje }
 */
export default function VibratoEjercicio({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const color = acentoLeccion(leccionId)
  const [p, setP] = useState(0)
  const [sonando, setSonando] = useState(false)
  const [oidas, setOidas] = useState([])
  const voz = useRef(null)
  const tiempo = useRef(zonas.map(() => 0))
  const jala = useRef(null)
  const hz = rapidezDe(p)
  const listo = oidas.length === zonas.length

  useEffect(() => () => voz.current?.parar(), [])
  useEffect(() => {
    voz.current?.cambiar(hz)
  }, [hz])
  useEffect(() => {
    if (!sonando) return
    const i = zonas.findIndex((z) => hz >= z.hz[0] && hz < z.hz[1])
    let antes = performance.now()
    const reloj = setInterval(() => {
      const ahora = performance.now()
      tiempo.current[i] += Math.min(200, ahora - antes)
      antes = ahora
      if (tiempo.current[i] >= OIR_ZONA) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    }, 60)
    return () => clearInterval(reloj)
  }, [sonando, hz, zonas])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Sigue acelerando (${oidas.length}/${zonas.length})` : 'Arrastra el punto a la derecha',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])

  const empezar = (x = p) => {
    if (voz.current) return
    quitarCadenas()
    soloCanales(null)
    const v = vibratoVivo(rapidezDe(x), {
      alParar: () => {
        if (voz.current === v) voz.current = null
        setSonando(false)
      },
    })
    voz.current = v
    setSonando(true)
  }
  const mover = (x) => {
    setP(entre(x))
    empezar(entre(x))
  }
  const enBarra = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    return (e.clientX - b.left - 22) / (b.width - 44)
  }
  const n = 1400
  const trazo = Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${(8 + (i / n) * (W - 16)).toFixed(1)} ${(H / 2 - Math.sin((i / n) * VENTANA * hz * 2 * Math.PI) * 42).toFixed(1)}`).join('')
  return (
    <div className="flex flex-col gap-4" data-vibrato={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} columnas={2} />
      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">
        <p className="text-base font-semibold text-zinc-600">
          <span className="font-dato font-medium text-zinc-900" data-rapidez>
            {Math.round(hz)}
          </span>{' '}
          vueltas por segundo
        </p>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-xl bg-zinc-50" aria-hidden>
          <path d={trazo} fill="none" strokeWidth={hz > 60 ? 1.4 : 2.8} strokeLinejoin="round" style={{ stroke: tinta(color) }} />
        </svg>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Rapidez del vibrato"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(p * 100)}
          aria-valuetext={`${Math.round(hz)} por segundo`}
          data-barra-rapidez
          className="relative h-12 cursor-grab select-none rounded-full"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId)
            const x = enBarra(e)
            // Sobre el punto, se jala desde donde se tomó; en otra parte, el punto salta al dedo.
            jala.current = Math.abs(x - p) < 0.09 ? x - p : 0
            mover(x - jala.current)
          }}
          onPointerMove={(e) => jala.current !== null && mover(enBarra(e) - jala.current)}
          onPointerUp={() => (jala.current = null)}
          onPointerCancel={() => (jala.current = null)}
          onKeyDown={(e) => {
            const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
            if (!d) return
            e.preventDefault()
            mover(p + d * (e.shiftKey ? 0.15 : 0.04))
          }}
        >
          <div className="absolute inset-x-[22px] top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-zinc-200">
            <div className="h-full rounded-full" style={{ width: `${p * 100}%`, background: color }} />
            <div className="absolute top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 bg-white shadow-sm" style={{ left: `${p * 100}%`, borderColor: tinta(color) }} />
          </div>
        </div>
      </div>
      <BotonBucle sonando={sonando} onClick={() => (voz.current ? voz.current.parar() : empezar())} />
    </div>
  )
}
