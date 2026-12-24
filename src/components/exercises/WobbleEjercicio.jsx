import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { BPM_WOBBLE, CASILLAS, FIGURA_DE, casillasMal, loopCasillas, nivelLfo, ondaCasilla } from '../../theory/lfo.js'
import { claro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `wobble` (S26 «Escribe el wobble», P3.6): un compás con cuatro casillas, una por tiempo; en cada una, cuántas vueltas da el
 * LFO (1/4, 1/8, 1/8 T o 1/16). Se escucha el original y se escribe de oído. Tocar una casilla la elige; las figuras, abajo.
 *  - objetivo { instruccion, rondas: [{ meta: [1, 1, 2, 4], explicacion }] }. PUNTÚA: el primer error marca en oro las que no son.
 */
export default function WobbleEjercicio({ paso, leccionId, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [tuyas, setTuyas] = useState([null, null, null, null])
  const [cual, setCual] = useState(0)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [mal, setMal] = useState([]) // las que no son, tras comprobar
  const [suena, setSuena] = useState(-1)
  const tiempo = useRef(0)
  const llenas = tuyas.every(Boolean)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && llenas,
    ayuda: oido ? 'Llena las cuatro casillas' : 'Escucha el original',
    falla: (x) => {
      const no = casillasMal(tuyas, x.meta)
      setMal(no)
      return no.length ? `${no.length}` : null
    },
    aviso: (n) => [n === '1' ? 'Una no es.' : `${n} no son.`, 'Compara **Original** y **El tuyo**, tiempo por tiempo.'],
    respuesta: (res, x) => [`${res === 'bien' ? '¡Igual! ' : ''}Era ${x.meta.map((n) => FIGURA_DE[n]).join(' · ')}.`, x.explicacion],
    resolver: (x) => setTuyas(x.meta),
    pasar: () => {
      setTuyas([null, null, null, null])
      setCual(0)
      setMal([])
      setOriginal(true)
      setOido(false)
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const lista = suenaOriginal ? ronda.meta : tuyas
  // Una onda por casilla: se cambian por dentro y el loop ya las trae. Vacía = el filtro quieto.
  const ondas = useRef(null)
  ondas.current ??= lista.map((n) => ({ ...ondaDe(n) }))
  const poner = (l) => l.forEach((n, i) => Object.assign(ondas.current[i], ondaDe(n)))
  poner(lista)
  const bucle = useBucleOnda(() => loopCasillas(ondas.current), {}, (dt) => {
    if (suenaOriginal && (tiempo.current += dt) > (240000 / BPM_WOBBLE) * 0.9) setOido(true)
    setSuena(vivo.current()?.i ?? -1)
  })
  const vivo = useRef(bucle.vivo)
  vivo.current = bucle.vivo
  useEffect(() => {
    if (!bucle.sonando) setSuena(-1)
  }, [bucle.sonando])

  const elegir = (n) => {
    const nuevas = tuyas.map((x, i) => (i === cual ? n : x))
    setTuyas(nuevas)
    setMal((m) => m.filter((i) => i !== cual))
    limpiar()
    if (cual < 3 && !nuevas[cual + 1]) setCual(cual + 1)
  }
  const acento = acentoLeccion(leccionId)
  const color = colorDe(resultado, acento)
  return (
    <div className="flex flex-col gap-4" data-wobble={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={instruccion} />
      <Segmentado
        nombre="Qué suena"
        disabled={Boolean(resultado)}
        opciones={[
          [true, 'Original', 'original'],
          [false, 'El tuyo', 'tuyo'],
        ]}
        elegido={suenaOriginal}
        onElegir={(si) => {
          setOriginal(si)
          poner(si ? ronda.meta : tuyas)
          bucle.empezar()
        }}
      />
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Un compás, tiempo por tiempo">
        {tuyas.map((n, i) => {
          const enOro = !resultado && mal.includes(i)
          const elegida = !resultado && cual === i
          return (
            <Pulsable
              key={i}
              data-casilla={i}
              data-vueltas={n ?? ''}
              data-mal={(mal.includes(i) && (resultado ? 'rojo' : 'oro')) || undefined}
              data-suena={suena === i || undefined}
              disabled={Boolean(resultado)}
              aria-pressed={elegida}
              aria-label={`Tiempo ${i + 1}: ${n ? FIGURA_DE[n] : 'vacío'}`}
              onClick={() => setCual(i)}
              className={`flex min-h-24 flex-col items-center justify-between rounded-2xl border-2 px-1 py-1.5 ${enOro ? 'border-fijate bg-fijate-suave' : elegida ? 'border-zinc-900 bg-white' : n ? 'border-zinc-200 bg-white' : 'border-dashed border-zinc-300 bg-white'}`}
              style={resultado ? { borderColor: tinta(color), background: claro(color) } : undefined}
            >
              <span className={`grid size-6 place-items-center rounded-full font-dato text-sm ${suena === i ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}>{i + 1}</span>
              <Ondita n={n} color={color} />
              <span className="font-dato text-base font-medium text-zinc-900">{n ? FIGURA_DE[n] : '?'}</span>
            </Pulsable>
          )
        })}
      </div>
      {!resultado && (
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Cuántas vueltas">
          {CASILLAS.map(([figura, n]) => (
            <Pulsable key={n} data-figura={n} aria-pressed={tuyas[cual] === n} onClick={() => elegir(n)} className="flex min-h-14 flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 text-zinc-800">
              <Ondita n={n} color={acento} />
              <span className="font-dato text-base font-medium">{figura}</span>
            </Pulsable>
          ))}
        </div>
      )}
      <BotonBucle sonando={bucle.sonando} onClick={bucle.alternar} />
    </div>
  )
}

const QUIETO = { ...ondaCasilla(1), lfo: { ...ondaCasilla(1).lfo, filtro: 0 } }
const ondaDe = (n) => (n ? ondaCasilla(n) : QUIETO)

/** Las vueltas de un tiempo. */
function Ondita({ n, color }) {
  const d = n
    ? Array.from({ length: 73 }, (_, i) => `${i ? 'L' : 'M'}${(2 + (i / 72) * 56).toFixed(1)} ${(22 - nivelLfo({ forma: 'seno', hz: n, entra: 0 }, i / 72) * 18).toFixed(1)}`).join('')
    : 'M2 22H58'
  return (
    <svg viewBox="0 0 60 26" className="w-full max-w-16" aria-hidden>
      <path d={d} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={n ? undefined : '3 5'} style={{ stroke: n ? tinta(color) : 'var(--color-zinc-400)' }} />
    </svg>
  )
}
