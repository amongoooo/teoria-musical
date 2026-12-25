import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { GLIDES, NOTAS_UNIR, loopUnidas, ondasUnidas, unionesMal } from '../../theory/ocho.js'
import { midi, nombre as nombreDe } from '../../theory/notas.js'
import { claro, oscuro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const NINGUNA = [0, 0, 0]

/**
 * Paso `uniones` (S34 «Las uniones», P3.9): cuatro notas de un 808 y un círculo entre cada par: separadas (vuelve a golpear) o ligadas
 * (se desliza).
 *  - objetivo { tipo: 'explorar', instruccion, zonas: [{ nombre, glide }] (sin `glide` = todas separadas), tituloBien, mensaje }: además
 *    se elige cuánto tarda en llegar (GLIDES de theory/ocho.js). No puntúa.
 *  - { tipo: 'escribir', instruccion, rondas: [{ meta: [0, 1, 1], explicacion }] }: de oído, con «Original · El tuyo». PUNTÚA: el primer
 *    error marca en oro las que no son.
 */
export default function UnionesEjercicio(props) {
  return props.paso.objetivo.tipo === 'escribir' ? <Escribir {...props} /> : <Explorar {...props} />
}

/** La frase en bucle: cada nota lleva su onda y se cambian por dentro, así las uniones cambian sin parar. */
function useFrase(uniones, seg, alCuadro) {
  const ondas = useRef(null)
  ondas.current ??= ondasUnidas(uniones, seg)
  const poner = (u, s = seg) => ondasUnidas(u, s).forEach((o, i) => Object.assign(ondas.current[i], o))
  poner(uniones)
  const [suena, setSuena] = useState(-1)
  const vivo = useRef(null)
  const bucle = useBucleOnda(
    () => loopUnidas(ondas.current),
    {},
    (dt) => {
      setSuena(vivo.current()?.i ?? -1)
      alCuadro(dt)
    },
  )
  vivo.current = bucle.vivo
  useEffect(() => {
    if (!bucle.sonando) setSuena(-1)
  }, [bucle.sonando])
  return { ...bucle, poner, suena }
}

const altura = (nota) => 12 + ((48 - midi(nota)) / 8) * 92
const pc = (x) => `${(x / 16) * 100}%`
const nombre = (nota) => nombreDe(nota, { octava: false })

/** Las cuatro notas con sus tres uniones. `mal`: índices en oro. */
function Notas({ uniones, onUnion, suena, color, mal = [], oculto = false }) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-3">
      <div className="relative h-36" role="group" aria-label="Las uniones entre las notas" data-uniones={uniones.join('')}>
        {NOTAS_UNIR.map(([nota, inicio, largo], i) => {
          const on = suena === i
          return (
            <span
              key={i}
              data-nota-union={i}
              data-suena={on || undefined}
              className="absolute grid h-9 place-items-center rounded-lg text-base font-bold transition-colors duration-100"
              style={{ left: pc(inicio), width: `calc(${pc(largo)} - ${uniones[i] ? 0 : 8}px)`, top: altura(nota), background: on ? oscuro(color) : claro(color), color: on ? 'var(--color-blanco)' : tinta(color) }}
            >
              {nombre(nota)}
            </span>
          )
        })}
        {uniones.map((x, j) => {
          const [a, b] = [NOTAS_UNIR[j], NOTAS_UNIR[j + 1]]
          const enOro = mal.includes(j)
          return (
            <Pulsable
              key={j}
              data-union={j}
              data-mal={enOro || undefined}
              aria-pressed={Boolean(x)}
              aria-label={`Entre ${nombre(a[0])} y ${nombre(b[0])}: ${oculto ? 'por escribir' : x ? 'ligadas' : 'separadas'}`}
              disabled={!onUnion}
              onClick={() => onUnion(uniones.map((y, k) => (k === j ? (y ? 0 : 1) : y)))}
              className={`absolute -ml-[23px] grid size-11 place-items-center rounded-full border-[3px] transition-colors duration-150 ${enOro ? 'border-fijate bg-fijate-suave text-zinc-900' : x ? 'text-blanco' : 'border-zinc-300 bg-white text-zinc-700'}`}
              style={{ left: `calc(${pc(b[1])} - 1px)`, top: (altura(a[0]) + altura(b[0])) / 2 - 4, ...(x && !enOro ? { background: oscuro(color), borderColor: 'var(--color-white)' } : {}) }}
            >
              <svg viewBox="0 0 22 22" className="size-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
                <path d={x ? 'M3 16C10 16 12 6 19 6' : 'M7 5v12M15 5v12'} />
              </svg>
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [uniones, setUniones] = useState(NINGUNA)
  const [seg, setSeg] = useState(GLIDES[1][1])
  const [oidas, contar] = useOidas(zonas.length, 2000)
  const alguna = uniones.some(Boolean)
  const { sonando, alternar, empezar, poner, suena } = useFrase(uniones, seg, (dt) => contar(dt, (i) => (zonas[i].glide === undefined ? !alguna : alguna && zonas[i].glide === seg)))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-uniones-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} columnas={2} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Notas
        uniones={uniones}
        suena={suena}
        color={acentoLeccion(leccionId)}
        onUnion={(u) => {
          setUniones(u)
          poner(u)
          empezar()
        }}
      />
      <Segmentado
        nombre="Cuánto tarda en llegar"
        columnas={3}
        opciones={GLIDES.map(([texto, s]) => [s, texto, texto.toLowerCase().replace(' ', '-')])}
        elegido={seg}
        onElegir={(s) => {
          setSeg(s)
          poner(uniones, s)
          empezar()
        }}
      />
    </div>
  )
}

const SEG = 0.14

function Escribir({ paso, leccionId, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [tuyas, setTuyas] = useState(NINGUNA)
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
      const no = unionesMal(tuyas, x.meta)
      setMal(no)
      return no.length ? `${no.length}` : null
    },
    aviso: (n) => [n === '1' ? 'Una no es.' : `${n} no son.`, 'Vuelve al original: ¿ahí **golpea** o la nota **se dobla**?'],
    respuesta: (res, x) => [res === 'bien' ? '¡Eso es!' : 'Era así.', x.explicacion],
    resolver: (x) => {
      setTuyas(x.meta)
      setMal([])
    },
    pasar: () => {
      setTuyas(NINGUNA)
      setMal([])
      setOriginal(true)
      setOido(false)
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const { sonando, alternar, empezar, poner, suena } = useFrase(suenaOriginal ? ronda.meta : tuyas, SEG, (dt) => {
    if (suenaOriginal && (tiempo.current += dt) > 2000) setOido(true)
  })
  return (
    <div className="flex flex-col gap-4" data-uniones-paso={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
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
          empezar()
        }}
      />
      <Notas
        uniones={tuyas}
        suena={suena}
        mal={mal}
        color={colorDe(resultado, acentoLeccion(leccionId))}
        onUnion={
          resultado
            ? undefined
            : (u) => {
                setTuyas(u)
                setMal([])
                limpiar()
                if (!suenaOriginal) poner(u)
              }
        }
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
