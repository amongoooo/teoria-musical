import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { FRASES_CANTO, LEAD_CANTO, LIGA, MODOS, PASO_DUO, TIEMBLA, cantoMal, fallaCanto, loopCanto, ondasFrase } from '../../theory/duo.js'
import { nombre } from '../../theory/notas.js'
import { claro, oscuro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import DibujoCanto, { IconoCanto } from '../DibujoCanto.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const UNA_RONDA = [{}]
const RECTAS = [0, 0, 0, 0]

/**
 * Paso `canto` (S36 «Cómo se canta», P3.10): unas notas de un lead; tocar cada una cambia cómo va: recta, se desliza o tiembla.
 *  - objetivo { tipo: 'explorar', instruccion, zonas: [{ nombre, modo: 0 | 1 | 2 }], tituloBien, mensaje }. No puntúa.
 *  - { tipo: 'escribir', instruccion, rondas: [{ meta: [0, 1, 2, 1], explicacion }] }: de oído, con «Original · El tuyo». PUNTÚA: el
 *    primer error marca en oro las que no son.
 *  - { tipo: 'arreglar', instruccion, modos, solucion, avisos, tituloBien, tituloMal, explicacion }: seis notas, y tocar cada una solo le
 *    pone o le quita el temblor. PUNTÚA.
 */
export default function CantoEjercicio(props) {
  const Modo = { explorar: Explorar, escribir: Escribir, arreglar: Arreglar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** La frase en bucle: cada nota lleva su onda y se cambian por dentro, así los modos cambian sin parar. */
function useFrase(frase, modos, alCuadro) {
  const ondas = useRef(null)
  ondas.current ??= ondasFrase(frase, modos)
  ondasFrase(frase, modos).forEach((o, i) => Object.assign(ondas.current[i], o))
  const [suena, setSuena] = useState(-1)
  const hook = useRef(null)
  const [notas] = FRASES_CANTO[frase]
  const bucle = useBucleOnda(
    () => loopCanto(frase, modos, { ondas: ondas.current }),
    {},
    (dt) => {
      const d = hook.current.donde()
      const casilla = d ? (d.t % d.vuelta) / PASO_DUO : -1
      const i = notas.findLastIndex(([, inicio]) => inicio <= casilla)
      const si = i >= 0 && casilla < notas[i][1] + notas[i][2] ? i : -1
      setSuena(si)
      alCuadro(dt, si)
    },
  )
  hook.current = bucle
  useEffect(() => {
    if (!bucle.sonando) setSuena(-1)
  }, [bucle.sonando])
  return { ...bucle, suena }
}

/** El dibujo y un botón por nota. `fija`: la primera, que no se cambia · `mal`: índices en oro. */
function Notas({ frase, modos, onNota, fija = true, suena, mal = [], color, donde, oculto = false }) {
  const [notas, tiempos] = FRASES_CANTO[frase]
  const columnas = notas.length > 4 ? 3 : 4
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">
      <DibujoCanto canto={{ notas, modos, lead: LEAD_CANTO }} color={color} largo={tiempos * 4 * PASO_DUO} mal={mal} donde={donde} />
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))` }} role="group" aria-label="Cómo va cada nota">
        {notas.map(([n], i) => {
          const [enOro, on, quieta] = [mal.includes(i), suena === i, !onNota || (fija && !i)]
          return (
            <Pulsable
              key={i}
              data-nota-canto={i}
              data-modo={modos[i]}
              data-mal={enOro || undefined}
              data-suena={on || undefined}
              disabled={quieta}
              aria-label={`${nombre(n, { octava: false })}: ${oculto ? 'por escribir' : MODOS[modos[i]].toLowerCase()}`}
              onClick={() => onNota(i)}
              className={`flex min-h-18 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-0.5 text-sm font-semibold leading-tight transition-colors duration-150 ${enOro ? 'border-fijate bg-fijate-suave text-zinc-900' : modos[i] ? '' : 'border-zinc-200 bg-white text-zinc-700'} ${fija && !i ? 'border-dashed' : ''}`}
              style={enOro ? undefined : on ? { background: oscuro(color), borderColor: oscuro(color), color: 'var(--color-blanco)' } : modos[i] ? { background: claro(color), borderColor: tinta(color), color: tinta(color) } : undefined}
            >
              <span className="text-base font-bold">{nombre(n, { octava: false })}</span>
              <IconoCanto modo={modos[i]} />
              {MODOS[modos[i]]}
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}

const sigue = (modos, i) => modos.map((m, k) => (k === i ? (m + 1) % 3 : m))

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [modos, setModos] = useState(RECTAS)
  const [oidas, contar] = useOidas(zonas.length, 1200)
  const { sonando, alternar, empezar, suena, donde } = useFrase('cuatro', modos, (dt, i) => contar(dt, (z) => i >= 0 && modos[i] === zonas[z].modo))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y toca una nota', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-canto-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Notas
        frase="cuatro"
        modos={modos}
        suena={suena}
        donde={donde}
        color={acentoLeccion(leccionId)}
        onNota={(i) => {
          setModos(sigue(modos, i))
          empezar()
        }}
      />
    </div>
  )
}

function Escribir({ paso, leccionId, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [tuyos, setTuyos] = useState(RECTAS)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [mal, setMal] = useState([])
  const tiempo = useRef(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido,
    ayuda: 'Escucha el original',
    falla: (x) => {
      const no = cantoMal(tuyos, x.meta)
      setMal(no)
      return no.length ? `${no.length}` : null
    },
    aviso: (n) => [n === '1' ? 'Una no es.' : `${n} no son.`, 'Fíjate cómo **empieza** cada nota y qué hace **mientras dura**.'],
    respuesta: (res, x) => [res === 'bien' ? '¡Eso es!' : 'Era así.', x.explicacion],
    resolver: (x) => {
      setTuyos(x.meta)
      setMal([])
    },
    pasar: () => {
      setTuyos(RECTAS)
      setMal([])
      setOriginal(true)
      setOido(false)
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const { sonando, alternar, empezar, suena, donde } = useFrase('cuatro', suenaOriginal ? ronda.meta : tuyos, (dt) => {
    if (suenaOriginal && (tiempo.current += dt) > 5000) setOido(true)
  })
  return (
    <div className="flex flex-col gap-4" data-canto-paso={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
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
          empezar()
        }}
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Notas
        frase="cuatro"
        modos={tuyos}
        suena={suena}
        mal={mal}
        donde={donde}
        color={colorDe(resultado, acentoLeccion(leccionId))}
        onNota={
          resultado
            ? undefined
            : (i) => {
                setTuyos(sigue(tuyos, i))
                setMal([])
                limpiar()
              }
        }
      />
    </div>
  )
}

function Arreglar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [modos, setModos] = useState(objetivo.modos)
  const [oido, setOido] = useState(false)
  const [mal, setMal] = useState([])
  const tiempo = useRef(0)
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchala',
    falla: () => {
      const [falla, cuales] = fallaCanto('seis', modos) ?? [null, []]
      setMal(cuales)
      return falla
    },
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setModos(objetivo.solucion)
      setMal([])
    },
  })
  const { sonando, alternar, empezar, suena, donde } = useFrase('seis', modos, (dt) => {
    if ((tiempo.current += dt) > 3000) setOido(true)
  })
  return (
    <div className="flex flex-col gap-4" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Notas
        frase="seis"
        fija={false}
        modos={modos}
        suena={suena}
        mal={mal}
        donde={donde}
        color={colorDe(resultado, acentoLeccion(leccionId))}
        onNota={
          resultado
            ? undefined
            : (i) => {
                setModos(modos.map((m, k) => (k === i ? (m & LIGA) | (m & TIEMBLA ? 0 : TIEMBLA) : m)))
                setMal([])
                limpiar()
                empezar()
              }
        }
      />
    </div>
  )
}
