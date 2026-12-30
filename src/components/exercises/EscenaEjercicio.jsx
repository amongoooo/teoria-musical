import { useEffect, useRef, useState } from 'react'
import { BPM_MAX, BPM_MIN, aTempo, enSegundos, fallaEscena, ultimoCompas } from '../../theory/cine.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { Cinta, Pasillo, useEscena } from '../LaEscena.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const INICIO = { bpm: 100, en: 2 }

/**
 * Paso `escena` (R27 «La escena», A4.5): estirar los compases hasta que uno empiece justo cuando se abre la puerta. PUNTÚA.
 * objetivo.rondas: [{ idea, t (segundo en que se abre), hay: 'jardin' | 'ojos' | 'salida', va, viene (modos), min?, max? (BPM), es: [bpm, compás desde 0], bien, explicacion }]
 * Vale cualquier tempo y compás que caiga a ±MARGEN y cumpla el tempo que se pide.
 */
export default function EscenaEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [{ bpm, en }, setPuesto] = useState(INICIO)
  const y = rondas[i]
  const escena = { bpm, en, va: y.va, viene: y.viene }
  const suena = useEscena(escena)
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: bpm !== INICIO.bpm || en !== INICIO.en,
    ayuda: 'Estira los compases',
    falla: (z) => fallaEscena({ bpm, en }, z),
    aviso: ({ justo, d, tempo }, z) => {
      const prisa = tempo && (tempo === 'lento' ? `Sube a **${z.min} o más**.` : `Baja a **${z.max} o menos**.`)
      if (justo) return [`Cae justo, pero va muy ${tempo === 'lento' ? 'lento' : 'rápido'}.`, prisa, true]
      return [`Cambia ${enSegundos(d)} ${d < 0 ? 'antes' : 'después'}.`, `El compás ${en + 1} empieza ${d < 0 ? 'antes' : 'después'} de que se abra.${prisa ? ` Y el tempo: ${prisa.toLowerCase()}` : ''}`, true]
    },
    respuesta: (res, z) => [res === 'bien' ? z.bien : `A ${z.es[0]}, en el compás ${z.es[1] + 1}.`, z.explicacion, true],
    resolver: (z) => setPuesto({ bpm: z.es[0], en: z.es[1] }),
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setPuesto(INICIO)
    },
  })
  const cambia = (x) => {
    if (resultado) return
    const nuevo = { bpm, en, ...x }
    nuevo.en = Math.min(nuevo.en, ultimoCompas(nuevo.bpm))
    if (nuevo.bpm === bpm && nuevo.en === en) return
    suena.parar()
    limpiar()
    setPuesto(nuevo)
  }
  // Ya comprobada, la escena se ve entera con el cambio en su lugar.
  const tocar = useRef(null)
  tocar.current = suena.tocar
  useEffect(() => {
    if (resultado) tocar.current()
  }, [resultado])
  return (
    <div className="flex flex-col gap-3" data-escena-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={y.idea} />
      <div className="flex flex-col gap-2" data-aire>
        <Pasillo seg={suena.seg} t={y.t} hay={y.hay} camina={suena.sonando} />
        <Cinta escena={escena} t={y.t} seg={suena.seg} sonando={suena.sonando} estado={resultado ?? (aviso ? 'oro' : null)} onTempo={resultado ? null : (b) => cambia({ bpm: b })} onCompas={(c) => cambia({ en: c })} />
      </div>
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="ml-auto flex items-center gap-1.5">
          {[-1, 1].map((d) => (
            <Pulsable
              key={d}
              data-tempo={d}
              aria-label={d < 0 ? 'Más lento' : 'Más rápido'}
              disabled={Boolean(resultado) || (d < 0 ? bpm <= BPM_MIN : bpm >= BPM_MAX)}
              onClick={() => cambia({ bpm: aTempo(bpm + d) })}
              className={`size-12 rounded-2xl border-2 border-zinc-200 bg-white text-2xl font-semibold disabled:opacity-40 ${d < 0 ? '' : 'order-3'}`}
            >
              {d < 0 ? '−' : '+'}
            </Pulsable>
          ))}
          <p className="order-2 w-16 text-center font-dato text-2xl font-medium leading-6 tabular-nums" data-bpm={bpm}>
            {bpm}
            <span className="block font-sans text-[13px] leading-4 text-zinc-600">BPM</span>
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1.5" role="group" aria-label="En qué compás cambia">
        <span className="shrink-0 pr-1 text-base text-zinc-600">Cambia en el</span>
        {Array.from({ length: ultimoCompas(bpm) }, (_, k) => k + 1).map((c) => (
          <Pulsable
            key={c}
            data-compas={c}
            aria-label={`Compás ${c + 1}`}
            aria-pressed={en === c}
            disabled={Boolean(resultado)}
            onClick={() => cambia({ en: c })}
            className={`min-h-11 min-w-0 flex-1 rounded-xl border-2 font-dato text-base font-medium transition-colors duration-200 ${en === c ? 'border-armonia bg-armonia-suave text-armonia-tinta' : 'border-zinc-200 bg-white text-zinc-800'}`}
          >
            {c + 1}
          </Pulsable>
        ))}
      </div>
    </div>
  )
}
