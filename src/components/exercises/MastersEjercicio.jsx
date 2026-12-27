import { useState } from 'react'
import { columnas, medidas, muestrasMaster, mueve, preparar } from '../../theory/master.js'
import { Check, Repaso } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import { numero } from '../Muro.jsx'
import { Controles } from './EscenarioEjercicio.jsx'
import { useMaster } from './MuroEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'
import { useOidas } from './useZonas.js'

const OIR = 900
const DONDE = [
  [false, 'Tu FL', 'aqui'],
  [true, 'Plataforma', 'alla'],
]
const TRES = ['Máster 1', 'Máster 2', 'Empatan']

/**
 * Paso `masters` (S57 «Dos másters», P4.7): dos másters de la misma canción, en tu programa y en una plataforma que los empareja a −14 LUFS.
 *  - objetivo { rondas: [{ idea, m: [x, x], es: 0 | 1 | 2 (empatan), pista, explicacion }] }. PUNTÚA, después de oír los dos allá. Sus LUFS salen con la
 *    respuesta: antes, solo se ven sus ondas.
 */
export default function MastersEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [cual, setCual] = useState(0)
  const [alla, setAlla] = useState(false)
  const [dijo, setDijo] = useState(null)
  const [mal, setMal] = useState(null)
  const [oidas, oir, reinicia] = useOidas(2, OIR)
  const losDos = oidas.length === 2
  usePreparar(preparar(rondas.flatMap((x) => x.m)))
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: losDos && dijo !== null,
    ayuda: losDos ? '¿Cuál?' : 'Oye los dos en la plataforma',
    falla: (x) => {
      if (dijo === x.es) return null
      setMal(dijo)
      setDijo(null)
      return 'otro'
    },
    aviso: (_, x) => ['Todavía no.', x.pista],
    respuesta: (res, x) => [res === 'bien' ? '¡Eso!' : x.es === 2 ? 'Empatan.' : `Era el ${TRES[x.es]}.`, x.explicacion],
    resolver: () => setAlla(true),
    pasar: () => {
      setCual(0)
      setAlla(false)
      setDijo(null)
      setMal(null)
      reinicia()
    },
  })
  const { sonando, alternar, empezar } = useMaster(alla ? { ...ronda.m[cual], alla } : ronda.m[cual], (dt) => alla && oir(dt, (i) => i === cual))
  return (
    <div className="flex flex-col gap-3" data-masters={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      {ronda.m.map((x, i) => (
        <Toma
          key={`${r}-${i}`}
          x={x}
          nombre={TRES[i]}
          alla={alla}
          mide={Boolean(resultado)}
          elegido={cual === i}
          i={i}
          onClick={() => {
            setCual(i)
            empezar()
          }}
        />
      ))}
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={DONDE}
        elegido={alla}
        onElegir={(si) => {
          setAlla(si)
          empezar()
        }}
      />
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="¿Cuál?">
        {TRES.map((t, i) => {
          const buena = resultado && i === ronda.es
          const tachada = mal === i && !buena
          const clase = buena ? (resultado === 'bien' ? 'border-bien-relleno bg-bien-suave text-bien-tinta' : 'border-mal bg-mal-suave text-mal-tinta') : dijo === i ? 'border-zinc-800 bg-white text-zinc-900' : 'border-zinc-200 bg-white text-zinc-700'
          return (
            <Pulsable
              key={t}
              tipo="tarjeta"
              data-cual={i}
              aria-pressed={dijo === i}
              disabled={Boolean(resultado) || !losDos || tachada}
              onClick={() => {
                setDijo(i)
                limpiar()
              }}
              className={`flex min-h-14 items-center justify-center gap-1 rounded-2xl border-2 px-1 text-base font-semibold transition-colors duration-200 ${clase} ${losDos && !tachada ? '' : 'opacity-50'} ${tachada ? 'line-through' : ''}`}
            >
              {buena && (resultado === 'bien' ? <Check className="size-4 shrink-0" /> : <Repaso className="size-4 shrink-0" />)}
              {t}
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}

/** Un máster: su onda, que se encoge o crece al llevarlo a la plataforma. */
function Toma({ x, nombre, alla, mide, elegido, i, onClick }) {
  const m = medidas(x)
  const d = mueve(m)
  return (
    <Pulsable tipo="tarjeta" onClick={onClick} aria-pressed={elegido} data-toma={i} className={`flex w-full flex-col gap-1 rounded-2xl border-2 bg-white px-3 py-2 text-left ${elegido ? 'border-produccion' : 'border-zinc-200'}`}>
      <span className="flex w-full justify-between gap-2 text-base font-semibold">
        {nombre}
        {mide && (
          <span className="font-dato font-medium tabular-nums text-zinc-700" data-mide>
            {numero(m.lufs)} → {numero(m.lufs + d)} LUFS
          </span>
        )}
      </span>
      <svg viewBox="0 0 340 56" preserveAspectRatio="none" className="block h-14 w-full" aria-hidden>
        <g className="transition-transform duration-500 ease-[cubic-bezier(.3,1.2,.4,1)] motion-reduce:transition-none" style={{ transform: `scaleY(${10 ** ((alla ? d : 0) / 20)})`, transformOrigin: '0 28px' }}>
          {columnas(muestrasMaster(x)).map((v, c) => {
            const h = Math.max(1.5, v * 54)
            return <rect key={c} x={c * 3.4} y={28 - h / 2} width="2.6" height={h} style={{ fill: 'var(--color-produccion)' }} />
          })}
        </g>
      </svg>
    </Pulsable>
  )
}
