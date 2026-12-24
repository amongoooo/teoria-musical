import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { CABLES, DESTINOS, FUENTES, FUERZAS, fallaCables, loopCables, nombreCable, ondaCables } from '../../theory/lfo.js'
import { claro, tinta } from '../../ui/color.js'
import { Cerrar } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `cables` (S27 «Los cables», P3.6): la matriz de modulación. A la izquierda, lo que mueve; a la derecha, lo que se mueve. Se
 * toca uno de cada lado y queda el cable; tocar la pareja otra vez (o su ✕) lo quita. Suena una frase de cuatro notas, fuerte y suave.
 *  - objetivo { tipo: 'explorar', instruccion, zonas: [{ nombre, cable }], tituloBien, mensaje }. No puntúa.
 *  - { tipo: 'arreglar', instruccion, comparar (con «Original · El tuyo»), notas: 'bajo' | 'acorde', vibra, rondas: [{ cables, meta,
 *    pista, explicacion }] }: conectar el que falta o quitar el que sobra. PUNTÚA.
 */
export default function CablesEjercicio(props) {
  const Modo = { explorar: Explorar, arreglar: Arreglar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** El loop con unos cables: { …bucle, poner(cables), suena: cuál de las cuatro notas }. */
function useCables({ notas, vibra }, cables, alCuadro) {
  const dos = (c) => [1, 0.25].map((f) => ondaCables(c, f, { vibra }))
  const ondas = useRef(null)
  ondas.current ??= dos(cables)
  const poner = (c) => dos(c).forEach((o, i) => Object.assign(ondas.current[i], o))
  poner(cables)
  const [suena, setSuena] = useState(-1)
  const vivo = useRef(null)
  const bucle = useBucleOnda(() => loopCables(ondas.current, notas), {}, (dt) => {
    alCuadro(dt)
    setSuena(vivo.current()?.i ?? -1)
  })
  vivo.current = bucle.vivo
  useEffect(() => {
    if (!bucle.sonando) setSuena(-1)
  }, [bucle.sonando])
  return { ...bucle, poner, suena }
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [cables, setCables] = useState([])
  const [oidas, setOidas] = useState([])
  const [ultimo, setUltimo] = useState(null)
  const tiempo = useRef({})
  const { sonando, alternar, empezar, poner, suena } = useCables({}, cables, (dt) =>
    zonas.forEach((z, i) => {
      if (!cables.includes(z.cable)) return
      if ((tiempo.current[i] = (tiempo.current[i] ?? 0) + dt) > 1200) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    }),
  )
  const listo = oidas.length === zonas.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Busca cada sonido (${oidas.length}/${zonas.length})` : 'Toca uno de cada lado',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])
  const [nombre, texto] = CABLES[ultimo] ?? []
  return (
    <div className="flex flex-col gap-3" data-cables-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <div className="flex items-end gap-4">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <Fuerzas suena={suena} color={acentoLeccion(leccionId)} />
      </div>
      <Tablero
        cables={cables}
        color={acentoLeccion(leccionId)}
        onCables={(c, nuevo) => {
          setCables(c)
          setUltimo(nuevo)
          poner(c)
          empezar()
        }}
      />
      <p className="min-h-6 text-base text-zinc-600" aria-live="polite" data-que-es>
        {nombre && (
          <>
            <b className="text-zinc-900">{nombre}.</b> {texto}
          </>
        )}
      </p>
    </div>
  )
}

function Arreglar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const { rondas, comparar = false } = objetivo
  const [cables, setCables] = useState(rondas[0].cables)
  const [original, setOriginal] = useState(comparar)
  const [oidos, setOidos] = useState({})
  const tiempo = useRef(0)
  const listo = oidos.tuyo && (!comparar || oidos.original)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: Boolean(listo),
    ayuda: comparar ? (oidos.original ? 'Ahora escucha el tuyo' : 'Escucha el original') : 'Dale a Reproducir y escúchalo',
    falla: (x) => {
      const f = fallaCables(cables, x.meta)
      return f && `${f.tipo}:${f.cable}`
    },
    aviso: (f, x) => {
      const [tipo, cable] = f.split(':')
      if (tipo === 'falta') return [x.cables.includes(cable) ? `${nombreCable(cable)} sí hacía falta.` : 'Todavía falta un cable.', x.pista]
      return [x.cables.includes(cable) ? 'Todavía sobra un cable.' : `Eso es «${CABLES[cable][0].replace(/[«»]/g, '')}».`, x.pista]
    },
    respuesta: (res, x) => [res === 'bien' ? (comparar ? '¡Igual!' : '¡Ahí está!') : `Era ${nombreCable(x.meta.find((k) => !x.cables.includes(k)) ?? x.cables.find((k) => !x.meta.includes(k)))}.`, x.explicacion],
    resolver: (x) => setCables(x.meta),
    pasar: (x) => {
      setCables(x.cables)
      setOriginal(comparar)
      setOidos({})
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const { sonando, alternar, empezar, poner, suena } = useCables(objetivo, suenaOriginal ? ronda.meta : cables, (dt) => {
    if ((tiempo.current += dt) < 1500) return
    const cual = suenaOriginal ? 'original' : 'tuyo'
    setOidos((o) => (o[cual] ? o : { ...o, [cual]: true }))
  })
  const oir = (si) => {
    tiempo.current = 0
    setOriginal(si)
    poner(si ? ronda.meta : cables)
    empezar()
  }
  const color = colorDe(resultado, acentoLeccion(leccionId))
  return (
    <div className="flex flex-col gap-3" data-cables-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={objetivo.instruccion} />
      {comparar && (
        <Segmentado
          nombre="Qué suena"
          disabled={Boolean(resultado)}
          opciones={[
            [true, 'Original', 'original'],
            [false, 'El tuyo', 'tuyo'],
          ]}
          elegido={suenaOriginal}
          onElegir={oir}
        />
      )}
      <div className="flex items-end gap-4">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <Fuerzas suena={suena} color={color} />
      </div>
      <Tablero
        key={r}
        cables={cables}
        color={color}
        resaltar={resultado ? ronda.meta.find((k) => !ronda.cables.includes(k)) : null}
        onCables={
          resultado
            ? undefined
            : (c) => {
                setCables(c)
                limpiar()
                setOriginal(false)
                if (suenaOriginal) tiempo.current = 0
                poner(c)
                empezar()
              }
        }
      />
    </div>
  )
}

/** Las cuatro notas de la frase: altas las fuertes, bajitas las suaves; se enciende la que suena. */
function Fuerzas({ suena, color }) {
  return (
    <div className="flex min-w-0 flex-1 items-end gap-1.5" role="img" aria-label="Fuerte, suave, fuerte, suave" data-fuerzas>
      {FUERZAS.map((f, i) => (
        <span key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs font-semibold text-zinc-600">
          <span className="w-full rounded-md transition-colors duration-100" style={{ height: 8 + f * 16, background: suena === i ? color : 'var(--color-zinc-300)' }} />
          {f > 0.5 ? 'Fuerte' : 'Suave'}
        </span>
      ))}
    </div>
  )
}

/** El tablero: tres fuentes, tres destinos y los cables. `onCables(cables, nuevo | null)`. */
function Tablero({ cables, color, resaltar = null, onCables }) {
  const [toma, setToma] = useState(null) // { lado: 0 | 1, id }
  const caja = useRef(null)
  const [lineas, setLineas] = useState([])
  useLayoutEffect(() => {
    const T = caja.current
    const medir = () => {
      const r = T.getBoundingClientRect()
      const punta = (id, der) => {
        const b = T.querySelector(`[data-nodo="${id}"]`).getBoundingClientRect()
        return [(der ? b.right : b.left) - r.left, b.top + b.height / 2 - r.top]
      }
      setLineas(cables.map((k) => [k, punta(k.split('-')[0], true), punta(k.split('-')[1], false)]))
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(T)
    return () => ro.disconnect()
  }, [cables])

  const alternar = (k) => {
    const estaba = cables.includes(k)
    onCables(estaba ? cables.filter((c) => c !== k) : [...cables, k], estaba ? null : k)
  }
  const tocar = (lado, id) => {
    if (!toma || toma.lado === lado) return setToma(toma?.id === id ? null : { lado, id })
    alternar(lado ? `${toma.id}-${id}` : `${id}-${toma.id}`)
    setToma(null)
  }
  const nodo = (lado, [id, texto, detalle]) => {
    const elegido = toma?.id === id
    const espera = toma && toma.lado !== lado
    return (
      <Pulsable
        key={id}
        data-nodo={id}
        disabled={!onCables}
        aria-pressed={elegido}
        onClick={() => tocar(lado, id)}
        className={`relative flex min-h-14 w-full flex-col items-center justify-center rounded-2xl border-2 bg-white px-1 py-1 leading-tight ${elegido ? 'border-zinc-900' : espera ? 'border-dashed' : 'border-zinc-200'}`}
        style={espera ? { borderColor: tinta(color) } : undefined}
      >
        <span className="text-base font-semibold text-zinc-900">{texto}</span>
        <span className="text-center text-xs text-zinc-600">{detalle}</span>
      </Pulsable>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <div ref={caja} className="relative grid grid-cols-2 gap-x-[22%] gap-y-2.5 rounded-3xl border border-zinc-200 bg-zinc-50 p-3" role="group" aria-label="Matriz de modulación" data-tablero={cables.join()}>
        {FUENTES.map((f, i) => [nodo(0, f), nodo(1, DESTINOS[i])])}
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          {lineas.map(([k, [x0, y0], [x1, y1]]) => {
            const c = (x1 - x0) * 0.5
            return (
              <g key={k} data-cable={k}>
                <path d={`M${x0} ${y0}C${x0 + c} ${y0} ${x1 - c} ${y1} ${x1} ${y1}`} fill="none" strokeWidth={k === resaltar ? 7 : 4} strokeLinecap="round" style={{ stroke: color }} />
                <circle cx={x0} cy={y0} r="6" style={{ fill: color }} />
                <circle cx={x1} cy={y1} r="6" style={{ fill: color }} />
              </g>
            )
          })}
        </svg>
      </div>
      {/* Cada cable, con su ✕. */}
      <div className="grid min-h-11 grid-cols-2 gap-2">
        {cables.map((k) => (
          <Pulsable key={k} data-quitar={k} disabled={!onCables} aria-label={`Quitar ${nombreCable(k)}`} onClick={() => alternar(k)} className="flex min-h-11 items-center justify-between gap-1 rounded-xl px-2.5 text-left text-sm font-semibold leading-tight" style={{ background: claro(color), color: tinta(color) }}>
            {nombreCable(k)}
            {onCables && <Cerrar className="size-4 shrink-0" />}
          </Pulsable>
        ))}
      </div>
    </div>
  )
}
