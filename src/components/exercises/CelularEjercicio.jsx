import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../../audio/canales.js'
import { ponerCadena, quitarCadenas } from '../../audio/efectos.js'
import { bucleSonido } from '../../audio/sonido.js'
import { acentoLeccion } from '../../content/index.js'
import { CORTE_CELULAR, celular } from '../../theory/color.js'
import { CELULAR } from '../../theory/colorCalibrado.js'
import { tinta } from '../../ui/color.js'
import { Check } from '../../ui/Iconos.jsx'
import { RESORTE } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import Perilla from '../Perilla.jsx'
import Rich from '../Rich.jsx'

/** Tiempo oyéndolo en cada bocina, con el Drive en su sitio, para que cuente (ms). */
const OIR = 1500
/** El filtro del celular «quitado»: tan abajo que no toca nada. */
const SIN_CORTE = 10
const BOCINAS = [
  ['audifonos', 'Audífonos'],
  ['celular', 'Celular'],
]

/** Cuánto del 808 se oye en el celular con este Drive (0–1 en el medidor), medido de antemano (theory/colorCalibrado.js). */
export function seOye(drive) {
  const p = Math.max(0, Math.min(1, drive)) * (CELULAR.length - 1)
  const i = Math.min(CELULAR.length - 2, Math.floor(p))
  const db = CELULAR[i] + (CELULAR[i + 1] - CELULAR[i]) * (p - i)
  return 0.06 + (0.9 * (db - CELULAR[0])) / (CELULAR.at(-1) - CELULAR[0])
}

/**
 * Paso `celular` (S13 «Que se oiga en el celular», P2.9; propuesta: https://claude.ai/artifact/MAieeFGdeUt81c97faC1CB): un beat
 * con un 808 limpio que en la bocina del celular desaparece. Se cambia de «Audífonos» a «Celular» (un pasa-altos en todo) y
 * se gira el Drive del canal del 808 hasta que el medidor entre en su zona; de más = oro «Ya es un zumbido». Listo al
 * oírlo en las dos bocinas con el Drive ahí. No puntúa.
 *
 * paso: { fuente, canal: '808', efecto: color({ …, perfil: '808' }), objetivo: { instruccion, zona: [0.55, 0.8] (Drive),
 *         tituloBien, mensaje } }
 */
export default function CelularEjercicio({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo, fuente, efecto, canal = '808' } = paso
  const [lo, hi] = objetivo.zona
  const color = acentoLeccion(leccionId)
  const [drive, setDrive] = useState(efecto.cantidad)
  const [bocina, setBocina] = useState('audifonos')
  const [sonando, setSonando] = useState(false)
  const [oidas, setOidas] = useState([])
  const [listo, setListo] = useState(false)
  const estado = useRef({ drive: efecto.cantidad, bocina: 'audifonos', tiempo: { audifonos: 0, celular: 0 }, antes: null, listo: false })
  const bucle = useRef(null)
  const reloj = useRef(0)
  const cadenas = useRef({})
  useEffect(() => () => bucle.current?.parar(), [])

  const va = drive < lo ? 'poco' : drive > hi ? 'mucho' : 'bien'

  const empezar = () => {
    quitarCadenas()
    soloCanales(null)
    const e = estado.current
    const del808 = ponerCadena([{ ...efecto, cantidad: e.drive }], { canal })
    const salida = ponerCadena([{ ...celular(), frecuencia: e.bocina === 'celular' ? CORTE_CELULAR : SIN_CORTE }])
    cadenas.current = { del808, salida }
    const b = bucleSonido(fuente, {
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj.current)
        del808.quitar()
        salida.quitar()
        cadenas.current = {}
        e.antes = null
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
    const cuadro = () => {
      const t = performance.now()
      const dt = e.antes === null ? 0 : Math.min(100, t - e.antes)
      e.antes = t
      if (!e.listo && e.drive >= lo && e.drive <= hi) {
        e.tiempo[e.bocina] += dt
        const ya = BOCINAS.map(([id]) => id).filter((id) => e.tiempo[id] >= OIR)
        setOidas((o) => (o.length === ya.length ? o : ya))
        if (ya.length === BOCINAS.length) {
          e.listo = true
          setListo(true)
        }
      }
      reloj.current = requestAnimationFrame(cuadro)
    }
    reloj.current = requestAnimationFrame(cuadro)
  }

  const girar = (x) => {
    const e = estado.current
    e.drive = x
    setDrive(x)
    cadenas.current.del808?.poner(0, { cantidad: x })
    // Fuera de la zona, lo oído ya no vale.
    if (!e.listo && (x < lo || x > hi)) {
      e.tiempo = { audifonos: 0, celular: 0 }
      setOidas((o) => (o.length ? [] : o))
    }
  }
  const elegir = (id) => {
    estado.current.bocina = id
    setBocina(id)
    cadenas.current.salida?.poner(0, { frecuencia: id === 'celular' ? CORTE_CELULAR : SIN_CORTE })
  }

  const aviso = sonando && !listo && va === 'mucho'
  const falta = BOCINAS.find(([id]) => !oidas.includes(id))
  const ayuda = listo || aviso ? null : !sonando ? 'Dale a Reproducir' : va === 'poco' ? 'Sube el Drive del 808' : `Ahí… escúchalo en ${falta?.[1] ?? ''}`

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda,
      feedback: listo
        ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje }
        : aviso
          ? { tipo: 'mal', titulo: 'Ya no es un 808: es un zumbido.', texto: 'Se oye en todos lados, pero perdió el golpe grave. Baja el Drive.' }
          : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, aviso, objetivo, setAccion, siguiente])

  const nivel = seOye(drive)
  const zona = [seOye(lo), seOye(hi)]
  return (
    <div className="flex flex-col gap-4" data-celular={listo ? 'listo' : va} data-bocina={bocina}>
      <p className="text-lg font-semibold leading-snug">
        <Rich>{objetivo.instruccion}</Rich>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pulsable
          onClick={() => (sonando ? bucle.current?.parar() : empezar())}
          data-panel-play
          aria-pressed={sonando}
          className={`flex min-h-12 items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
            sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
          }`}
        >
          <IconoPlay sonando={sonando} />
          {sonando ? 'Parar' : 'Reproducir'}
        </Pulsable>
        <div role="radiogroup" aria-label="Dónde suena" className="grid grid-cols-[auto_auto] gap-1 rounded-2xl bg-zinc-100 p-1">
          {BOCINAS.map(([id, nombre]) => {
            const activa = bocina === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={activa}
                data-elegir-bocina={id}
                data-oida={oidas.includes(id) || undefined}
                onClick={() => elegir(id)}
                className={`relative min-h-11 rounded-xl px-2.5 text-sm font-bold whitespace-nowrap transition-colors duration-200 ${activa ? 'text-zinc-900' : 'text-zinc-500'}`}
              >
                {activa && <motion.span layoutId="bocina" transition={RESORTE.pulsar} className="absolute inset-0 rounded-xl bg-white shadow-sm" />}
                <span className="relative inline-flex items-center gap-0.5">
                  {oidas.includes(id) && <Check className="size-3.5 text-bien-tinta" />}
                  {nombre}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex flex-col gap-5 rounded-3xl border border-zinc-200 bg-white p-4">
        <div className="flex items-center gap-4">
          {/* El aparato: su bocina late más grande cuanto más se oye el 808 en él. */}
          <Aparato celular={bocina === 'celular'} nivel={bocina === 'celular' ? nivel : 1} color={color} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="text-sm font-semibold text-zinc-600">El 808 en el celular</span>
            <div className="relative h-7 overflow-hidden rounded-lg bg-zinc-100" role="meter" aria-label="Cuánto se oye el 808 en el celular" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(nivel * 100)}>
              <span
                data-zona
                className="absolute inset-y-0 border-x-2"
                style={{ left: `${zona[0] * 100}%`, width: `${(zona[1] - zona[0]) * 100}%`, background: `color-mix(in oklab, ${color} 30%, transparent)`, borderColor: tinta(color) }}
              />
              <span
                className="absolute inset-y-1.5 left-0 rounded-md"
                style={{ width: `${nivel * 100}%`, background: va === 'bien' ? 'var(--color-bien-relleno)' : va === 'mucho' ? 'var(--color-fijate)' : 'var(--color-zinc-400)', transition: 'width 120ms, background-color 150ms' }}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-center">
          <Perilla id="cantidad" etiqueta="Drive del 808" valor={drive} texto={`${Math.round(drive * 100)} %`} paso={0.05} onCambio={girar} color={color} />
        </div>
      </div>
    </div>
  )
}

function Aparato({ celular: esCelular, nivel, color }) {
  return (
    <svg viewBox="0 0 64 72" className="h-20 w-auto shrink-0" aria-hidden>
      {esCelular ? (
        <>
          <rect x="16" y="4" width="32" height="64" rx="7" fill="none" strokeWidth="4" style={{ stroke: 'var(--color-zinc-700)' }} />
          <circle cx="32" cy="36" r={3 + nivel * 9} style={{ fill: color, transition: 'r 150ms' }} />
        </>
      ) : (
        <>
          <path d="M10 44 V36 a22 22 0 0 1 44 0 V44" fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: 'var(--color-zinc-700)' }} />
          <rect x="4" y="38" width="13" height="22" rx="6" style={{ fill: color }} />
          <rect x="47" y="38" width="13" height="22" rx="6" style={{ fill: color }} />
        </>
      )}
    </svg>
  )
}
