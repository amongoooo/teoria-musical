import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { PLATILLO, SUBIDA, duracionTransicion, fallaTransicion } from '../../theory/cortes.js'
import { claro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import Rich from '../Rich.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useAvisarRonda } from './rondaActual.js'
import { useBufer } from './useBufer.js'

const W = 300
const H = 168
const M = 6
/** Un paso (semicorchea) en el dibujo: 2 compases = 32 pasos. */
const P = (W - 2 * M) / 32
const LARGO = PLATILLO * 4
const [FIN_MIN, FIN_MAX] = [-4, 6]
const CORTES = [0, 2, 4, 8]
const BUENA = { fin: 0, stutter: 4 }

/**
 * Paso `transicion` (S17 «Arma la transición», P2.11; propuesta: https://claude.ai/artifact/QdWBKiWMLwvRaJuSkPf3Vq): un
 * compás de subida y uno de beat. El platillo al revés se ARRASTRA (brinca de paso en paso) hasta que termine justo en el 1
 * y se elige el stutter del último tiempo.
 * paso: { instruccion, inicial: { fin (pasos desde el 1), stutter }, avisos: { tarde, hueco, sincorte }, tituloBien, explicacion }
 * Dos intentos: oro con lo que falla; luego la respuesta en ROJO. PUNTÚA. Con teclado, ← → mueven el platillo.
 */
export default function TransicionEjercicio({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const color = acentoLeccion(leccionId)
  useAvisarRonda(0)
  const [armada, setArmada] = useState(paso.inicial ?? { fin: 3, stutter: 0 })
  const [aviso, setAviso] = useState(null)
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null)
  const svg = useRef(null)
  const cabezal = useRef(null)
  const dedo = useRef(null)
  const { total } = duracionTransicion({})
  const { sonando, oido, alternar } = useBufer({ id: 'transicion', curva: SUBIDA, stutter: armada.stutter, reves: armada.fin }, (s) => {
    const el = cabezal.current
    if (!el) return
    el.style.opacity = s === null || s < 0 ? 0 : 1
    if (s !== null) el.setAttribute('x', (M + (s / total) * (W - 2 * M) - 1).toFixed(1))
  })
  const terminado = resultado !== null
  const mover = (v) => {
    if (terminado) return
    setArmada((a) => ({ ...a, ...v }))
    setAviso(null)
  }
  const arrastrar = (e) => {
    const r = svg.current.getBoundingClientRect()
    const pasos = (((e.clientX - dedo.current.x) / r.width) * W) / P
    mover({ fin: Math.max(FIN_MIN, Math.min(FIN_MAX, Math.round(dedo.current.fin + pasos))) })
  }

  useEffect(() => {
    if (terminado) {
      return setAccion({
        label: 'Continuar',
        avanza: true,
        feedback: { tipo: resultado === 'bien' ? 'bien' : 'error', titulo: resultado === 'bien' ? paso.tituloBien : 'Así cae en su lugar.', texto: paso.explicacion },
        onClick: () => {
          completar?.({ aciertos: resultado === 'bien' && intentos === 1 ? 1 : 0, total: 1 })
          siguiente()
        },
      })
    }
    setAccion({
      label: 'Comprobar',
      disabled: !oido,
      ayuda: oido || aviso ? null : sonando ? 'Escúchalo un momento' : 'Dale a Reproducir',
      feedback: aviso ? { tipo: 'mal', titulo: paso.avisos[aviso][0], texto: paso.avisos[aviso][1] } : null,
      onClick: () => {
        const falla = fallaTransicion(armada)
        setIntentos(intentos + 1)
        if (!falla) {
          setAviso(null)
          setResultado('bien')
        } else if (intentos === 0) setAviso(falla)
        else {
          fallo?.(0)
          setArmada((a) => ({ fin: 0, stutter: a.stutter || BUENA.stutter }))
          setAviso(null)
          setResultado('rojo')
        }
      },
    })
  }, [terminado, resultado, oido, sonando, aviso, intentos, armada, paso, setAccion, siguiente, completar, fallo])

  const tono = resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color
  const x = (pasos) => M + pasos * P
  const uno = x(16)
  const fin = x(16 + armada.fin)
  const inicio = x(16 + armada.fin - LARGO)
  const cortes = armada.stutter || 1
  return (
    <div className="flex flex-col gap-4" data-transicion={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-fin={armada.fin} data-stutter={armada.stutter}>
      <Rondas total={1} actual={0} hecha={terminado} />
      <p className="text-lg font-semibold leading-snug">
        <Rich>{paso.instruccion}</Rich>
      </p>
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full select-none">
          {/* Los tiempos: arriba el platillo, abajo lo que ya suena. */}
          <rect x={M} y="24" width={W - 2 * M} height="62" rx="10" style={{ fill: 'var(--color-zinc-100)' }} />
          {[4, 8, 12, 20, 24, 28].map((p) => (
            <line key={p} x1={x(p)} x2={x(p)} y1="24" y2="160" strokeWidth="1" style={{ stroke: 'var(--color-zinc-200)' }} />
          ))}
          <text x={M + 2} y="16" style={{ fill: 'var(--color-zinc-600)', fontSize: 13, fontWeight: 600 }}>Platillo al revés</text>
          <text x={W - M} y="16" textAnchor="end" style={{ fill: 'var(--color-fijate-tinta)', fontSize: 13, fontWeight: 700 }}>Entra el beat</text>
          {/* Los tres primeros tiempos y el último, cortado. */}
          {[0, 1, 2].map((t) => (
            <rect key={t} x={x(t * 4) + 1.5} y="108" width={4 * P - 3} height="44" rx="6" style={{ fill: 'var(--color-zinc-300)' }} />
          ))}
          {Array.from({ length: cortes }, (_, i) => (
            <rect key={`${cortes}-${i}`} x={x(12 + (i * 4) / cortes) + 0.8} y="108" width={(4 * P) / cortes - 1.6} height="44" rx={cortes > 4 ? 1.5 : 4} style={{ fill: armada.stutter ? tono : 'var(--color-zinc-300)' }} />
          ))}
          {[0, 1, 2, 3].map((t) => (
            <rect key={t} x={x(16 + t * 4) + 3} y={t % 2 ? 118 : 98} width={4 * P - 8} height={t % 2 ? 34 : 54} rx="6" style={{ fill: 'var(--color-zinc-400)' }} />
          ))}
          <rect x={uno - 1.5} y="22" width="3" height="138" rx="1.5" style={{ fill: 'var(--color-fijate)' }} />
          <g
            role="slider"
            tabIndex={terminado ? -1 : 0}
            aria-label="Dónde termina el platillo"
            aria-valuemin={FIN_MIN}
            aria-valuemax={FIN_MAX}
            aria-valuenow={armada.fin}
            aria-valuetext={armada.fin === 0 ? 'justo en el 1' : `${Math.abs(armada.fin)} pasos ${armada.fin > 0 ? 'después' : 'antes'} del 1`}
            data-platillo
            style={{ touchAction: 'none', cursor: terminado ? 'default' : 'grab' }}
            onKeyDown={(e) => {
              const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
              if (!d) return
              e.preventDefault()
              mover({ fin: Math.max(FIN_MIN, Math.min(FIN_MAX, armada.fin + d)) })
            }}
            onPointerDown={(e) => {
              if (terminado) return
              e.currentTarget.setPointerCapture?.(e.pointerId)
              dedo.current = { x: e.clientX, fin: armada.fin }
            }}
            onPointerMove={(e) => dedo.current && arrastrar(e)}
            onPointerUp={() => (dedo.current = null)}
            onPointerCancel={() => (dedo.current = null)}
          >
            <rect x={inicio} y="24" width={fin - inicio} height="62" rx="10" strokeWidth="2" style={{ fill: resultado ? 'var(--color-white)' : claro(color), stroke: tono }} />
            <path d={`M${inicio + 5} 80 Q${inicio + (fin - inicio) * 0.72} 76 ${fin - 3} 32 V80 Z`} style={{ fill: resultado ? tono : tinta(color), pointerEvents: 'none' }} />
          </g>
          <rect ref={cabezal} x={M} y="24" width="2" height="136" rx="1" style={{ fill: 'var(--color-sky-500)', opacity: 0, pointerEvents: 'none' }} />
        </svg>
        <div className="flex items-center gap-3">
          <span className="text-base font-semibold text-zinc-700">Stutter</span>
          <div role="radiogroup" aria-label="Stutter del último tiempo" className="grid flex-1 grid-cols-4 gap-2">
            {CORTES.map((n) => {
              const si = armada.stutter === n
              return (
                <Pulsable
                  key={n}
                  role="radio"
                  aria-checked={si}
                  data-corte={n}
                  onClick={() => mover({ stutter: n })}
                  className="min-h-12 rounded-xl border-2 px-1 font-dato text-base font-medium transition-colors duration-200"
                  style={si ? { background: claro(color), borderColor: tono, color: tinta(color) } : { background: 'var(--color-white)', borderColor: 'var(--color-zinc-200)', color: 'var(--color-zinc-700)' }}
                >
                  {n ? `×${n}` : 'No'}
                </Pulsable>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
