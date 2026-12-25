import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { BPM_HABLA, VOCALES, lugaresMal, loopHabla, ondasHabla } from '../../theory/tabla.js'
import { claro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { Hoja } from '../DibujoTabla.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const VACIAS = [null, null, null, null]

/**
 * Paso `habla` (S29 «Escribe lo que dice», P3.7): un compás con cuatro casillas, una vocal por tiempo; la nota nunca cambia, solo la
 * hoja de la tabla. Se escucha el original y se escribe de oído (como S26).
 *  - objetivo { instruccion, rondas: [{ meta: ['U', 'A', 'I', 'A'], explicacion }] }. PUNTÚA: el primer error marca en oro las que no son.
 */
export default function HablaEjercicio({ paso, leccionId, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [tuyas, setTuyas] = useState(VACIAS)
  const [cual, setCual] = useState(0)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [mal, setMal] = useState([])
  const [suena, setSuena] = useState(-1)
  const tiempo = useRef(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && tuyas.every(Boolean),
    ayuda: oido ? 'Llena las cuatro casillas' : 'Escucha el original',
    falla: (x) => {
      const no = lugaresMal(tuyas, x.meta)
      setMal(no)
      return no.length ? `${no.length}` : null
    },
    aviso: (n) => [n === '1' ? 'Una no es.' : `${n} no son.`, 'Compara **Original** y **El tuyo**, tiempo por tiempo.'],
    respuesta: (res, x) => [`${res === 'bien' ? '¡Eso dice! ' : 'Dice '}${x.meta.join(' – ')}.`, x.explicacion],
    resolver: (x) => setTuyas(x.meta),
    pasar: () => {
      setTuyas(VACIAS)
      setCual(0)
      setMal([])
      setOriginal(true)
      setOido(false)
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const lista = suenaOriginal ? ronda.meta : tuyas
  // Una onda por casilla: se cambian por dentro y el loop ya las trae.
  const ondas = useRef(null)
  ondas.current ??= ondasHabla(lista)
  const poner = (l) => ondasHabla(l).forEach((o, i) => Object.assign(ondas.current[i], o))
  poner(lista)
  const vivo = useRef(null)
  const bucle = useBucleOnda(() => loopHabla(ondas.current), {}, (dt) => {
    if (suenaOriginal && (tiempo.current += dt) > (240000 / BPM_HABLA) * 0.9) setOido(true)
    setSuena(vivo.current()?.i ?? -1)
  })
  vivo.current = bucle.vivo
  useEffect(() => {
    if (!bucle.sonando) setSuena(-1)
  }, [bucle.sonando])

  const elegir = (v) => {
    const nuevas = tuyas.map((x, i) => (i === cual ? v : x))
    setTuyas(nuevas)
    setMal((m) => m.filter((i) => i !== cual))
    limpiar()
    if (cual < 3 && !nuevas[cual + 1]) setCual(cual + 1)
  }
  const acento = acentoLeccion(leccionId)
  const color = colorDe(resultado, acento)
  return (
    <div className="flex flex-col gap-4" data-habla={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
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
        {tuyas.map((v, i) => {
          const enOro = !resultado && mal.includes(i)
          const elegida = !resultado && cual === i
          return (
            <Pulsable
              key={i}
              data-casilla={i}
              data-vocal={v ?? ''}
              data-mal={(mal.includes(i) && (resultado ? 'rojo' : 'oro')) || undefined}
              data-suena={suena === i || undefined}
              disabled={Boolean(resultado)}
              aria-pressed={elegida}
              aria-label={`Tiempo ${i + 1}: ${v ?? 'vacío'}`}
              onClick={() => setCual(i)}
              className={`flex min-h-24 flex-col items-center justify-between rounded-2xl border-2 px-1 py-1.5 ${enOro ? 'border-fijate bg-fijate-suave' : elegida ? 'border-zinc-900 bg-white' : v ? 'border-zinc-200 bg-white' : 'border-dashed border-zinc-300 bg-white'}`}
              style={resultado ? { borderColor: tinta(color), background: claro(color) } : undefined}
            >
              <span className={`grid size-6 place-items-center rounded-full font-dato text-sm ${suena === i ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}>{i + 1}</span>
              <span className="grid flex-1 place-items-center font-titulo text-3xl font-extrabold text-zinc-900">{v ?? '?'}</span>
            </Pulsable>
          )
        })}
      </div>
      {!resultado && (
        <div className="grid grid-cols-5 gap-2" role="group" aria-label="Vocales">
          {VOCALES.map((v) => (
            <Pulsable key={v} data-letra={v} aria-pressed={tuyas[cual] === v} onClick={() => elegir(v)} className="flex min-h-16 flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 px-1 text-zinc-900">
              <span className="font-titulo text-2xl leading-tight font-extrabold">{v}</span>
              <Hoja id={v} color={acento} className="h-auto w-full" />
            </Pulsable>
          ))}
        </div>
      )}
      <BotonBucle sonando={bucle.sonando} onClick={bucle.alternar} />
    </div>
  )
}
