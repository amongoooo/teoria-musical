import { useRef, useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { tocarPedazo } from '../../audio/pedazos.js'
import { acentoLeccion } from '../../content/index.js'
import { COMPAS, CUARTOS, GOLPES, dondeOrden, duraDisco, enPasos, finDe, ordenMal, ordenOriginal, revolver } from '../../theory/samples.js'
import { claro, oscuro, tinta } from '../../ui/color.js'
import { Barajar, Check } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import { MiniOnda } from '../OndaSample.jsx'
import { PadsPedazos, PasosPedazos } from '../Pedazos.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useBufer } from './useBufer.js'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const ACORDES = GOLPES.acordes
const EN_ORDEN = [0, 1, 2, 3]

/**
 * Paso `pedazos` (S40 «Los pedazos», P3.11): un loop ya cortado que se toca en otro orden.
 *  - objetivo { tipo: 'callar', instruccion, orden (16 pasos), tituloBien, mensaje }: los mismos pedazos, encimados o callándose uno al
 *    otro; listo al oír los dos. No puntúa.
 *  - { tipo: 'escribir', instruccion, rondas: [{ meta: [0, 3, 0, 1], explicacion }] }: cuatro pedazos, qué va en cada tiempo; con «Original ·
 *    El tuyo». PUNTÚA: el primer error marca en oro los que no son.
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: ocho pads de acordes y 16 pasos sobre un beat. No puntúa.
 */
export default function PedazosEjercicio(props) {
  const Modo = { callar: Callar, escribir: Escribir, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** Los pedazos en bucle y lo que va sonando: { paso, pedazo }. */
function useOrden({ disco, cortes, orden, encima, beat }, alCuadro) {
  const [va, setVa] = useState({ paso: -1, pedazo: null })
  const antes = useRef(performance.now())
  const dur = duraDisco(disco)
  const bufer = useBufer({ id: 'orden', disco, cortes, orden, encima, beat }, (s) => {
    const ya = performance.now()
    const sigue = s !== null && s >= 0
    if (sigue) alCuadro?.(Math.min(100, ya - antes.current))
    antes.current = ya
    const d = sigue ? dondeOrden({ cortes, orden }, s, dur) : { paso: -1, pedazo: null }
    setVa((v) => (v.paso === d.paso && v.pedazo === d.pedazo ? v : { paso: d.paso, pedazo: d.pedazo }))
  })
  return { ...bufer, va }
}

function Callar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const [encima, setEncima] = useState(true)
  const [oidas, contar] = useOidas(2, 2200)
  const color = acentoLeccion(leccionId)
  const { sonando, alternar, va } = useOrden({ disco: 'acordes', cortes: ACORDES, orden: objetivo.orden, encima }, (dt) => contar(dt, (i) => (i === 0) === encima))
  const listo = useListo({ oidas, total: 2, primero: 'Dale a Reproducir', objetivo, setAccion, siguiente })
  const con = (texto, i) => (
    <span className="flex items-center justify-center gap-1" data-oida={oidas.includes(i) || undefined}>
      {oidas.includes(i) && <Check className="size-4 shrink-0 text-bien-tinta" />}
      {texto}
    </span>
  )
  return (
    <div className="flex flex-col gap-4" data-pedazos-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <Segmentado
        nombre="Cómo suenan"
        opciones={[
          [true, con('Se enciman', 0), 'encima'],
          [false, con('Se callan', 1), 'callan'],
        ]}
        elegido={encima}
        onElegir={(v) => {
          setEncima(v)
          if (!sonando) alternar()
        }}
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <PadsPedazos
        id="acordes"
        cortes={ACORDES}
        prendido={va.pedazo}
        color={color}
        onPad={(i) => {
          pararProgramado()
          tocarPedazo('acordes', ACORDES[i], encima ? Math.min(COMPAS, ACORDES[i] + COMPAS / 2) : finDe(ACORDES, i, COMPAS), { encima })
        }}
      />
    </div>
  )
}

/** Los cuatro pedazos, o tu orden: número y onda. */
function Cuatro({ cuales, onToca, prendido, mal = [], fija = false, quieto = false, nombre, color }) {
  return (
    <div className="grid grid-cols-4 gap-2" role="group" aria-label={nombre}>
      {cuales.map((x, j) => {
        const [oro, on, no] = [mal.includes(j), prendido === j, quieto || (fija && !j)]
        return (
          <Pulsable
            key={j}
            data-cuarto={fija ? j : undefined}
            data-suelto={fija ? undefined : j}
            data-pedazo={x}
            data-mal={oro || undefined}
            disabled={no}
            aria-label={fija ? `Tiempo ${j + 1}: pedazo ${x + 1}` : `Oír el pedazo ${x + 1}`}
            onClick={() => onToca(j)}
            className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-1.5 ${fija && !j ? 'border-dashed' : ''}`}
            style={
              oro
                ? { background: 'var(--color-fijate-suave)', borderColor: 'var(--color-fijate)', color: 'var(--color-fijate-tinta)' }
                : on
                  ? { background: oscuro(color), borderColor: oscuro(color), color: 'var(--color-blanco)' }
                  : { background: fija ? claro(color) : 'var(--color-white)', borderColor: fija && j ? tinta(color) : 'var(--color-zinc-200)', color: tinta(color) }
            }
          >
            <span className={`font-dato text-base font-medium leading-tight ${on ? '' : 'text-zinc-900'}`}>{x + 1}</span>
            <MiniOnda id="bateria" de={CUARTOS[x]} a={finDe(CUARTOS, x, COMPAS)} />
          </Pulsable>
        )
      })}
    </div>
  )
}

function Escribir({ paso, leccionId, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [tuyo, setTuyo] = useState(EN_ORDEN)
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
      const no = ordenMal(tuyo, x.meta)
      setMal(no)
      return no.length ? `${no.length}` : null
    },
    aviso: (n) => [n === '1' ? 'Uno no es.' : `${n} no son.`, 'Fíjate **con qué empieza** cada tiempo: ¿bombo, caja o hi-hat? Y luego, qué trae después.'],
    respuesta: (res, x) => [res === 'bien' ? '¡Eso es!' : 'Era así.', x.explicacion],
    resolver: (x) => {
      setTuyo(x.meta)
      setMal([])
    },
    pasar: () => {
      setTuyo(EN_ORDEN)
      setMal([])
      setOriginal(true)
      setOido(false)
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const color = colorDe(resultado, acentoLeccion(leccionId))
  const { sonando, alternar, va } = useOrden({ disco: 'bateria', cortes: CUARTOS, orden: enPasos(suenaOriginal ? ronda.meta : tuyo) }, (dt) => {
    if (suenaOriginal && (tiempo.current += dt) > 2600) setOido(true)
  })
  const tiempoVa = sonando && !suenaOriginal && va.paso >= 0 ? Math.floor(va.paso / 4) : null
  const oir = (x) => {
    pararProgramado()
    tocarPedazo('bateria', CUARTOS[x], finDe(CUARTOS, x, COMPAS))
  }
  return (
    <div className="flex flex-col gap-4" data-orden-paso={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={instruccion} />
      <Cuatro nombre="Los cuatro pedazos" cuales={EN_ORDEN} onToca={oir} color={acentoLeccion(leccionId)} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <div className="min-w-0 flex-1">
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
              if (!sonando) alternar()
            }}
          />
        </div>
      </div>
      <Cuatro
        nombre="Tu orden"
        fija
        quieto={Boolean(resultado)}
        cuales={tuyo}
        mal={mal}
        prendido={tiempoVa}
        color={color}
        onToca={(j) => {
          const x = (tuyo[j] + 1) % 4
          setTuyo(tuyo.map((y, k) => (k === j ? x : y)))
          setMal([])
          limpiar()
          // Con el tuyo sonando, el cambio se oye en su lugar.
          if (!sonando || suenaOriginal) oir(x)
        }}
      />
    </div>
  )
}

function Libre({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  const original = ordenOriginal(ACORDES, COMPAS)
  const [orden, setOrden] = useState(original)
  const [elegido, setElegido] = useState(null)
  const [suelto, setSuelto] = useState(null)
  const [oidas, contar] = useOidas(1, 2600)
  const cambiado = orden.filter((x, i) => x !== original[i]).length >= 3 && orden.some((x) => x !== null)
  const { sonando, alternar, va } = useOrden({ disco: 'acordes', cortes: ACORDES, orden, beat: true }, (dt) => contar(dt, () => cambiado))
  const listo = useListo({ oidas, total: 1, primero: 'Cámbialo de orden y escúchalo', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-pedazos-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <BotonRevolver
          onClick={() => {
            setOrden(revolver(ACORDES.length))
            setElegido(null)
            if (!sonando) alternar()
          }}
        />
      </div>
      <PadsPedazos
        id="acordes"
        cortes={ACORDES}
        prendido={sonando ? va.pedazo : suelto}
        color={color}
        onPad={(i) => {
          setSuelto(i)
          if (elegido !== null) {
            setOrden(orden.map((x, k) => (k === elegido ? i : x)))
            setElegido(null)
          }
          // Con el loop sonando, el cambio se oye en su paso.
          if (!sonando || elegido === null) {
            pararProgramado()
            tocarPedazo('acordes', ACORDES[i], finDe(ACORDES, i, COMPAS))
          }
        }}
      />
      <PasosPedazos
        orden={orden}
        va={sonando ? va.paso : -1}
        elegido={elegido}
        color={color}
        onPaso={(i) => {
          if (elegido !== i) return setElegido(i)
          setOrden(orden.map((x, k) => (k === i ? null : x)))
          setElegido(null)
        }}
      />
    </div>
  )
}

/** Los pedazos en otro orden, al azar. `chico`: solo el ícono (la Cortadora). */
export function BotonRevolver({ onClick, chico = false }) {
  return (
    <Pulsable onClick={onClick} data-revolver aria-label="Revolver" className={`flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-white text-base font-medium text-zinc-800 ${chico ? '' : 'px-4'}`}>
      <Barajar className={chico ? 'size-6' : 'size-5'} />
      {!chico && 'Revolver'}
    </Pulsable>
  )
}
