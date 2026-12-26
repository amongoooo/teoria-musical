import { useRef, useState } from 'react'
import { AVISO_ANCHO, MANERAS, PREPARAR, fallaAncho } from '../../theory/ancho.js'
import Pulsable from '../../ui/Pulsable.jsx'
import Nube, { LoQueQueda } from '../Nube.jsx'
import Rich from '../Rich.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Controles } from './EscenarioEjercicio.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useBufer } from './useBufer.js'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'
import { useListo, useOidas } from './useZonas.js'

const OIR_ZONA = 900
/** Cuánto hay que oírla con dos bocinas y con una (ms). */
const OIR = 800
export const DOS_UNA = [
  [false, 'Dos bocinas', 'dos'],
  [true, 'Una', 'una'],
]
const LAS_MANERAS = Object.entries(MANERAS).map(([id, { nombre }]) => [id, nombre, id])
/** La forma de abrir que siempre funciona. */
const BUENA = { manera: 'tomas', w: 0.8 }

/** El bucle de dos bocinas o una: `alOir(ms, una)` mientras suena; `segundo` = por dónde va. */
export function useBocinas(bufer, una, alOir) {
  const segundo = useRef(null)
  const antes = useRef(null)
  const bucle = useBufer({ ...bufer, una }, (s) => {
    const ya = performance.now()
    if (s != null && antes.current) alOir?.(Math.min(100, ya - antes.current), una, s)
    antes.current = s == null ? null : ya
    segundo.current = s
  })
  return { ...bucle, segundo }
}
/** ¿Ya se oyó de las dos formas? `reinicia()` para la ronda que sigue. */
export function useLasDos() {
  const ms = useRef([0, 0])
  const [oidas, setOidas] = useState([false, false])
  const oir = (dt, una) => {
    const i = Number(una)
    ms.current[i] += dt
    if (ms.current[i] >= OIR && !oidas[i]) setOidas((l) => l.map((x, k) => x || k === i))
  }
  const reinicia = () => {
    ms.current = [0, 0]
    setOidas([false, false])
  }
  return [oidas[0] && oidas[1], oir, reinicia]
}

/**
 * Paso `bocinas` (S52 «Una o dos bocinas», P4.5): la nube de un sonido, que se abre y se cierra, y lo que queda de él al juntar los lados
 * (theory/ancho.js). `x` = { que: 'pad' | 'melodia' | 'acordes', manera: 'tarde' | 'tomas' | 'reves', w }.
 *  - objetivo { tipo: 'nube', instruccion, x, zonas: [{ nombre, w: [de, a] }], tituloBien, mensaje }: solo la nube. No puntúa.
 *  - { tipo: 'maneras', instruccion, x, … }: las tres maneras de abrir, cada una con dos bocinas y con una. No puntúa.
 *  - { tipo: 'abrir', rondas: [{ idea, x, bien, explicacion }] }: que quede abierta y aguante. PUNTÚA; vale cualquier manera (`fallaAncho`).
 */
export default function BocinasEjercicio(props) {
  const Modo = { nube: SoloNube, maneras: TresManeras, abrir: Abrir }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

function SoloNube({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [x, setX] = useState(objetivo.x)
  const [oidas, contar] = useOidas(zonas.length, OIR_ZONA)
  const { sonando, alternar, empezar, segundo } = useBocinas({ id: 'abierto', ...x }, false, (dt) => contar(dt, (i) => x.w >= zonas[i].w[0] && x.w <= zonas[i].w[1]))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Escucha y arrastra la nube', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-bocinas={listo ? 'listo' : 'nube'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Nube
        x={x}
        segundo={segundo}
        sonando={sonando}
        onAbrir={(w) => {
          setX({ ...x, w })
          empezar()
        }}
      />
    </div>
  )
}

function TresManeras({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [x, setX] = useState(objetivo.x)
  const [una, setUna] = useState(false)
  usePreparar(PREPARAR.bocinas([x.que]))
  // Cada manera, con dos y con una.
  const [oidas, contar] = useOidas(6, OIR)
  const cual = LAS_MANERAS.findIndex(([id]) => id === x.manera)
  const hechas = LAS_MANERAS.map((_, i) => i).filter((i) => oidas.includes(2 * i) && oidas.includes(2 * i + 1))
  const { sonando, alternar, empezar, segundo } = useBocinas({ id: 'abierto', ...x }, una, (dt) => contar(dt, (i) => i === 2 * cual + Number(una)))
  const listo = useListo({ oidas: hechas, total: 3, primero: 'Oye cada una con dos bocinas y con una', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-bocinas={listo ? 'listo' : 'maneras'}>
      <Instruccion texto={objetivo.instruccion} />
      <Maneras
        x={x}
        hechas={hechas}
        onElegir={(manera) => {
          setX({ ...x, manera })
          empezar()
        }}
      />
      <p className="text-base leading-snug text-zinc-600">
        <Rich>{MANERAS[x.manera].hace}</Rich>
      </p>
      <Bocinas {...{ sonando, alternar, empezar, una, setUna }} />
      <Nube
        x={x}
        una={una}
        segundo={segundo}
        sonando={sonando}
        onAbrir={(w) => {
          setX({ ...x, w })
          setUna(false)
          empezar()
        }}
      />
      <LoQueQueda x={x} />
    </div>
  )
}

/** Reproducir y dónde suena. */
export function Bocinas({ sonando, alternar, empezar, una, setUna }) {
  return (
    <Controles
      sonando={sonando}
      alternar={alternar}
      opciones={DOS_UNA}
      columnas="2fr 1fr"
      elegido={una}
      onElegir={(si) => {
        setUna(si)
        empezar()
      }}
    />
  )
}

function Maneras({ x, hechas = [], onElegir, disabled }) {
  return <Segmentado nombre="Cómo se abre" columnas={3} disabled={disabled} opciones={LAS_MANERAS.map(([id, t], i) => [id, hechas.includes(i) ? `${t} ✓` : t, id])} elegido={x.manera} onElegir={onElegir} />
}

function Abrir({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [x, setX] = useState(rondas[0].x)
  const [una, setUna] = useState(false)
  const [beat, setBeat] = useState(true)
  const [movido, setMovido] = useState(false)
  const [lasDos, oir, reinicia] = useLasDos()
  usePreparar(PREPARAR.bocinas(rondas.map((y) => y.x.que)))
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: lasDos && movido,
    ayuda: lasDos ? 'Arrastra la nube o cambia la manera' : 'Óyela con dos bocinas y con una',
    falla: () => {
      setUna(false)
      return fallaAncho(x)
    },
    aviso: (falla) => ['Todavía no.', AVISO_ANCHO[falla]],
    respuesta: (res, y) => (res === 'bien' ? [y.bien, y.explicacion] : ['Una forma: dos tomas.', 'Son **parecidas, no iguales**: se abren y, al juntarse, siguen siendo dos.']),
    resolver: () => setX({ ...x, ...BUENA }),
    pasar: (y) => {
      setX(y.x)
      setUna(false)
      setMovido(false)
      reinicia()
    },
  })
  const { sonando, alternar, empezar, segundo } = useBocinas({ id: 'abierto', ...x, beat }, una, oir)
  const cambiar = (y) => {
    setX({ ...x, ...y })
    setMovido(true)
    limpiar()
    empezar()
  }
  return (
    <div className="flex flex-col gap-3" data-bocinas={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <div className="flex items-center justify-between gap-3">
        <Instruccion texto={ronda.idea} />
        <Pulsable
          data-con-beat
          aria-pressed={beat}
          onClick={() => setBeat(!beat)}
          className={`min-h-12 shrink-0 rounded-2xl border px-4 text-base font-semibold transition-colors duration-200 ${beat ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-600'}`}
        >
          Beat
        </Pulsable>
      </div>
      <Bocinas {...{ sonando, alternar, empezar, una, setUna }} />
      <Nube
        x={x}
        una={una}
        segundo={segundo}
        sonando={sonando}
        marca={una ? undefined : resultado === 'rojo' ? 'mal' : (resultado ?? (aviso ? 'oro' : undefined))}
        onAbrir={
          resultado
            ? undefined
            : (w) => {
                setUna(false)
                cambiar({ w })
              }
        }
      />
      <LoQueQueda x={x} />
      <Maneras x={x} disabled={Boolean(resultado)} onElegir={(manera) => cambiar({ manera })} />
    </div>
  )
}
