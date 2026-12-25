import { useMemo, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { CORRE, comoQuedan, fallaCapas, sumaEn } from '../../theory/afinar.js'
import { oscuro, tinta } from '../../ui/color.js'
import { Check } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useBufer } from './useBufer.js'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const W = 300
const UNA_RONDA = [{}]
const CAPAS = [
  ['golpe', 'Golpe'],
  ['cuerpo', 'Cuerpo'],
  ['aire', 'Aire'],
]

/**
 * Paso `encimar` (S42 «Las capas», P3.12): ondas y, debajo, su suma.
 *  - objetivo { tipo: 'prender', instruccion, zonas: [{ nombre, capas: ['golpe', …] }], tituloBien, mensaje }: una caja hecha de tres; se
 *    prenden y se apagan sobre un beat. No puntúa.
 *  - { tipo: 'correr', instruccion, zonas: [{ nombre, es: 'suman' | 'estorban' | 'borran' }], … }: la misma onda dos veces; la segunda se
 *    arrastra unas milésimas. No puntúa.
 *  - { tipo: 'sumar', instruccion, inicial: { ms, voltea }, avisos: { mover, doble, voltear }, tituloBien, tituloMal, explicacion }: hay que
 *    juntarlas y voltear una. PUNTÚA.
 */
export default function EncimarEjercicio(props) {
  const Modo = { prender: Prender, correr: Correr, sumar: Sumar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** La suma de unas capas (o de lo que dé `valor(segundo)`, con su `clave`) entre `ventana` (ms). Con `onMover(ms)`, se arrastra de lado: `ms` = dónde entra; `limites`, hasta dónde. */
export function Onda({ capas, valor, clave = JSON.stringify(capas), ventana, color, alto = 52, marca = true, ms = 0, limites, onMover, nombre, ...resto }) {
  const [v0, v1] = ventana
  const X = (t) => ((t - v0) / (v1 - v0)) * W
  const trazo = useMemo(() => {
    const en = valor ?? ((t) => sumaEn(capas, t))
    return Array.from({ length: 601 }, (_, i) => `${i ? 'L' : 'M'}${i / 2} ${(alto / 2 - (alto / 2 - 4) * Math.max(-1, Math.min(1, en((v0 + (i / 600) * (v1 - v0)) / 1000) * 0.95))).toFixed(1)}`).join('')
    // `clave` dice cuándo cambia lo que se dibuja.
  }, [clave, v0, v1, alto])
  const jala = useRef(null)
  const poner = (x) => {
    const y = Math.max(limites[0], Math.min(limites[1], x))
    onMover(Math.abs(y) < 0.35 ? 0 : Math.round(y * 10) / 10)
  }
  return (
    <svg
      viewBox={`0 0 ${W} ${alto}`}
      className={`h-auto w-full select-none rounded-2xl bg-zinc-50 ${onMover ? 'cursor-pointer' : ''}`}
      style={onMover ? { touchAction: 'none' } : undefined}
      role={onMover ? 'slider' : 'img'}
      tabIndex={onMover ? 0 : undefined}
      aria-label={nombre}
      aria-valuemin={limites?.[0]}
      aria-valuemax={limites?.[1]}
      aria-valuenow={onMover ? ms : undefined}
      aria-valuetext={onMover ? `${ms} milésimas` : undefined}
      onPointerDown={
        onMover &&
        ((e) => {
          jala.current = { x: e.clientX, ms, escala: (v1 - v0) / e.currentTarget.getBoundingClientRect().width }
          e.currentTarget.setPointerCapture?.(e.pointerId)
        })
      }
      onPointerMove={onMover && ((e) => jala.current && poner(jala.current.ms + (e.clientX - jala.current.x) * jala.current.escala))}
      onPointerUp={() => (jala.current = null)}
      onPointerCancel={() => (jala.current = null)}
      onKeyDown={
        onMover &&
        ((e) => {
          const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
          if (!s) return
          e.preventDefault()
          // De a 0,4: más que el imán del cero.
          poner(ms + s * 0.4)
        })
      }
      {...resto}
    >
      {marca && <path d={`M${X(0)} 4V${alto - 4}`} strokeWidth="2" strokeDasharray="3 5" strokeLinecap="round" style={{ stroke: 'var(--color-fijate)' }} />}
      <path d={trazo} fill="none" strokeWidth="2.200" strokeLinejoin="round" style={{ stroke: color }} />
      {onMover && (
        <g>
          <circle cx={X(ms)} cy={alto / 2} r="11" strokeWidth="3" style={{ fill: 'var(--color-zinc-900)', stroke: 'var(--color-white)' }} />
          <path d={`M${X(ms) - 2.5} ${alto / 2 - 3.5}l-3.500 3.500 3.500 3.500M${X(ms) + 2.5} ${alto / 2 - 3.5}l3.500 3.500-3.500 3.500`} fill="none" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-white)' }} />
        </g>
      )}
    </svg>
  )
}
export const Fila = ({ nombre, boton, children }) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center justify-between gap-2 px-1 text-base font-semibold text-zinc-600">
      {nombre}
      {boton}
    </div>
    {children}
  </div>
)

export function BotonVoltear({ volteada, ...resto }) {
  return (
    <Pulsable
      data-voltear
      aria-pressed={volteada}
      className={`flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border-2 px-3 text-base font-semibold ${volteada ? 'border-zinc-900 bg-zinc-100 text-zinc-900' : 'border-zinc-200 bg-white text-zinc-700'}`}
      {...resto}
    >
      {volteada && <Check className="size-4" />}
      {volteada ? 'Volteada' : 'Voltear'}
    </Pulsable>
  )
}

function Prender({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const color = acentoLeccion(leccionId)
  const [on, setOn] = useState(['golpe', 'cuerpo', 'aire'])
  const [oidas, contar] = useOidas(zonas.length, 1200)
  const antes = useRef(performance.now())
  const capas = CAPAS.filter(([id]) => on.includes(id)).map(([que]) => ({ que }))
  const { sonando, alternar } = useBufer({ id: 'capas', capas, pasos: [4, 12], con: true }, (s) => {
    const ya = performance.now()
    if (s !== null && s >= 0) contar(Math.min(100, ya - antes.current), (i) => zonas[i].capas.length === on.length && zonas[i].capas.every((c) => on.includes(c)))
    antes.current = ya
  })
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y apaga capas', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-encimar={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} columnas={4} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        {CAPAS.map(([id, nombre]) => {
          const si = on.includes(id)
          return (
            <Pulsable
              key={id}
              data-capa={id}
              aria-pressed={si}
              onClick={() => setOn((l) => (si ? l.filter((x) => x !== id) : [...l, id]))}
              className={`grid min-h-14 grid-cols-[6.5rem_1fr] items-center gap-2 rounded-2xl border-2 px-3 py-1 text-left text-base font-semibold ${si ? 'text-blanco' : 'border-zinc-200 bg-white text-zinc-600'}`}
              style={si ? { background: oscuro(color), borderColor: oscuro(color) } : undefined}
            >
              <span className="flex items-center gap-1.5">
                {si && <Check className="size-4 shrink-0" />}
                {nombre}
              </span>
              <span className="pointer-events-none">
                <Onda capas={[{ que: id }]} ventana={[-2, 90]} alto={40} marca={false} color={si ? tinta(color) : 'var(--color-zinc-400)'} nombre={nombre} />
              </span>
            </Pulsable>
          )
        })}
        <Fila nombre="Juntas">
          <Onda capas={capas} ventana={[-2, 90]} alto={76} marca={false} color={tinta(color)} nombre="La suma" />
        </Fila>
      </div>
    </div>
  )
}

function Correr({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const color = acentoLeccion(leccionId)
  const [ms, setMs] = useState(0)
  const [oidas, contar] = useOidas(zonas.length, 1200)
  const antes = useRef(performance.now())
  // La B está grabada al revés: volteada, empuja igual que la A.
  const b = { que: 'b', ms, voltea: true }
  const { sonando, alternar } = useBufer({ id: 'capas', capas: [{ que: 'a' }, b] }, (s) => {
    const ya = performance.now()
    if (s !== null && s >= 0) contar(Math.min(100, ya - antes.current), (i) => comoQuedan(ms, true) === zonas[i].es)
    antes.current = ya
  })
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y arrastra la B', objetivo, setAccion, siguiente })
  const ventana = [-3, 22]
  return (
    <div className="flex flex-col gap-4" data-encimar={listo ? 'listo' : 'jugando'} data-ms={ms}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <Fila nombre="Caja A">
          <Onda capas={[{ que: 'a' }]} ventana={ventana} color="var(--color-zinc-900)" nombre="Caja A" />
        </Fila>
        <Fila nombre={`Caja B · ${String(ms).replace('.', ',')} milésimas`}>
          <Onda capas={[b]} ventana={ventana} color="var(--color-zinc-900)" nombre="Caja B" ms={ms} limites={[0, 6]} onMover={setMs} data-capa-b />
        </Fila>
        <Fila nombre="Juntas">
          <Onda capas={[{ que: 'a' }, b]} ventana={ventana} alto={76} color={tinta(color)} nombre="La suma" />
        </Fila>
      </div>
    </div>
  )
}

function Sumar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [b, setB] = useState(objetivo.inicial)
  const [oye, setOye] = useState('juntas')
  const capaB = { que: 'b', ...b }
  const suenan = { a: [{ que: 'a' }], b: [capaB], juntas: [{ que: 'a' }, capaB] }
  const { sonando, oido, alternar } = useBufer({ id: 'capas', capas: suenan[oye] })
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escucha las dos juntas',
    falla: () => fallaCapas(b),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setB({ ms: 0, voltea: true })
      setOye('juntas')
    },
  })
  const color = colorDe(resultado, acentoLeccion(leccionId))
  const ventana = [-12, 38]
  const mover = (cambio) => {
    setB((x) => ({ ...x, ...cambio }))
    setOye('juntas')
    limpiar()
  }
  return (
    <div className="flex flex-col gap-4" data-encimar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ms={b.ms} data-volteada={b.voltea || undefined}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            columnas={3}
            opciones={[
              ['a', 'A', 'a'],
              ['b', 'B', 'b'],
              ['juntas', 'Juntas', 'juntas'],
            ]}
            elegido={oye}
            onElegir={(x) => {
              setOye(x)
              if (!sonando) alternar()
            }}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <Fila nombre="Caja A">
          <Onda capas={suenan.a} ventana={ventana} color="var(--color-zinc-900)" nombre="Caja A" />
        </Fila>
        <Fila
          nombre="Caja B"
          boton={<BotonVoltear volteada={b.voltea} disabled={Boolean(resultado)} onClick={() => mover({ voltea: !b.voltea })} />}
        >
          <Onda capas={suenan.b} ventana={ventana} color="var(--color-zinc-900)" nombre="Caja B" ms={b.ms} limites={[-CORRE, CORRE]} onMover={resultado ? undefined : (ms) => mover({ ms })} data-capa-b />
        </Fila>
        <Fila nombre="Juntas">
          <Onda capas={suenan.juntas} ventana={ventana} alto={76} color={tinta(color)} nombre="La suma" />
        </Fila>
      </div>
    </div>
  )
}
