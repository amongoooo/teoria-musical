import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { soloCanales } from '../../audio/canales.js'
import { EN_ESCENA } from '../../theory/mezcla.js'
import { BANDAS_SOLO, GOLPES_KIT, VERSIONES_SOLO, kit } from '../../theory/kit.js'
import { Check, Repaso } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import { useKit } from '../useMezcla.js'
import { Controles } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'

/** Cuánto hay que oír cada una con todos (ms). */
const OIR = 1500
const SOLO_TODOS = [
  [true, 'Solo', 'solo'],
  [false, 'Con todos', 'todos'],
]
const LETRAS = ['A', 'B']

/**
 * Paso `solo` (S49 «Solo engaña», P4.3): dos versiones de un sonido, en solo y con todo el beat, sin que se detenga al cambiar.
 * objetivo { rondas: [{ id, buena: 0 | 1, idea, notas: [A, B], explicacion }] }; las versiones, en theory/kit.js. PUNTÚA, con un solo intento:
 * son dos opciones, y no se contesta sin oír las dos con todos.
 */
export default function SoloEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [cual, setCual] = useState(0)
  const [solo, setSolo] = useState(true)
  const [oido, setOido] = useState([0, 0])
  const listo = oido.every((ms) => ms >= OIR)
  const { r, ronda, resultado } = useJuicio({
    ...visor,
    rondas,
    unico: true,
    listo,
    ayuda: solo && !oido[0] && !oido[1] ? 'Óyelas en solo y luego con todos' : 'Escucha las dos con todos',
    falla: (x) => (cual === x.buena ? null : 'otra'),
    aviso: () => [],
    respuesta: (res, x) => [res === 'bien' ? '¡Eso!' : `Se queda la ${LETRAS[x.buena]}.`, x.explicacion],
    resolver: () => {},
    pasar: () => {
      parar()
      setCual(0)
      setSolo(true)
      setOido([0, 0])
    },
  })
  const { sonando, alternar, empezar, parar, donde } = useKit(kit({ [ronda.id]: VERSIONES_SOLO[ronda.id][cual] }), {}, (dt) => solo || oido[cual] >= OIR || setOido((l) => l.map((ms, i) => (i === cual ? ms + dt : ms))))
  // El solo se pone después de que el bucle abre todos los canales.
  useEffect(() => {
    if (sonando) soloCanales(solo ? [ronda.id] : null)
  }, [sonando, solo, ronda.id])
  useEffect(() => () => soloCanales(null), [])
  const { color } = EN_ESCENA[ronda.id]
  return (
    <div className="flex flex-col gap-4" data-solo-paso={resultado ?? 'jugando'} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Las dos versiones">
        {LETRAS.map((letra, i) => {
          const buena = resultado && i === ronda.buena
          const borde = buena ? (resultado === 'bien' ? 'border-bien-relleno' : 'border-mal') : cual === i ? 'border-zinc-800' : 'border-zinc-200'
          return (
            <Pulsable
              key={letra}
              data-version={letra}
              aria-pressed={cual === i}
              aria-label={`Versión ${letra}${oido[i] >= OIR ? ', ya la oíste con todos' : ''}`}
              onClick={() => {
                setCual(i)
                empezar()
              }}
              className={`flex flex-col items-center gap-2 rounded-3xl border-2 bg-white px-3 py-3 transition-colors duration-200 ${borde}`}
            >
              <Bola letra={letra} color={color} golpes={GOLPES_KIT[ronda.id]} donde={cual === i && sonando ? donde : null} />
              {resultado ? <Bandas suyas={BANDAS_SOLO[ronda.id].suyas[i]} otros={BANDAS_SOLO[ronda.id].otros} color={color} /> : null}
              <span className={`flex min-h-6 items-center justify-center gap-1 text-center text-base font-semibold leading-tight ${buena ? (resultado === 'bien' ? 'text-bien-tinta' : 'text-mal-tinta') : 'text-zinc-600'}`}>
                {buena && (resultado === 'bien' ? <Check className="size-4 shrink-0" /> : <Repaso className="size-4 shrink-0" />)}
                {resultado ? ronda.notas[i] : oido[i] >= OIR ? 'Con todos ✓' : ''}
              </span>
            </Pulsable>
          )
        })}
      </div>
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={SOLO_TODOS}
        elegido={solo}
        onElegir={(si) => {
          setSolo(si)
          empezar()
        }}
      />
    </div>
  )
}

/** Su letra en grande, que late con cada golpe. */
function Bola({ letra, color, golpes, donde }) {
  const nodo = useRef(null)
  const quieto = useReducedMotion()
  const reloj = useRef()
  reloj.current = donde
  const late = Boolean(donde) && !quieto
  useEffect(() => {
    if (!late) return
    let marco = 0
    const tic = () => {
      const v = reloj.current?.()
      const hace = v == null ? 9 : Math.min(...golpes.map((p) => (((v * 32) % 16) - p + 16) % 16))
      if (nodo.current) nodo.current.style.transform = `scale(${(1 + 0.2 * Math.exp(-hace / 1.2)).toFixed(3)})`
      marco = requestAnimationFrame(tic)
    }
    marco = requestAnimationFrame(tic)
    const n = nodo.current
    return () => {
      cancelAnimationFrame(marco)
      if (n) n.style.transform = ''
    }
  }, [late, golpes])
  return (
    <span ref={nodo} className="grid size-14 place-items-center rounded-full font-titulo text-2xl font-extrabold text-blanco" style={{ background: color }}>
      {letra}
    </span>
  )
}

/** De grave a agudo: a color lo suyo, en gris lo que ya ocupan los demás. Lo que no se asoma, apagado. */
function Bandas({ suyas, otros, color }) {
  return (
    <svg viewBox="0 0 132 72" className="block w-full" role="img" aria-label="De grave a agudo: a color, lo suyo; en gris, los demás" data-bandas>
      {suyas.map((v, i) => {
        const [x, alto, ajeno] = [22 * i, v * 0.7, otros[i] * 0.7]
        return (
          <g key={i}>
            <rect x={x + 1} y={71 - ajeno} width="20" height={ajeno} rx="4" style={{ fill: 'var(--color-zinc-200)' }} />
            <rect x={x + 6} y={71 - alto} width="10" height={alto} rx="3" style={{ fill: color }} opacity={v > otros[i] ? 1 : 0.35} />
          </g>
        )
      })}
    </svg>
  )
}
