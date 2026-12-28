import { useEffect, useState } from 'react'
import { FILAS, TODOS, arregloDe, cambiar, fallaArreglo, noVan } from '../../theory/arreglo.js'
import { guardarCapas, leerCapas, leerMapa } from '../../progress/forma.js'
import LasCapas from '../LasCapas.jsx'
import { useCapas } from '../useCapas.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { Check } from '../../ui/Iconos.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oír cada cosa (ms). */
const OIR = 900
const OIR_ORIGINAL = 3000

/**
 * Paso `arreglo` (S64 «Las capas», P5.3): partes en columnas, sonidos en filas; se prenden y se apagan mientras suena (theory/arreglo.js).
 *  - objetivo { tipo: 'explorar', instruccion, tituloBien, mensaje }: acaba al oír cada sonido solo y todos juntos. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, partes: 'IVCV', es: ['ah', …], dadas: [0, 2], pista, bien, explicacion }] }: «Original · El tuyo». PUNTÚA.
 *  - { tipo: 'arreglar', rondas: [{ idea, partes, desde: [...], pide: 'coro' | 'otro', sol: [...], bien, explicacion }] }. PUNTÚA; vale cualquiera
 *    que cumpla (`fallaArreglo`).
 *  - { tipo: 'libre', instruccion, desde: mapa, tituloBien, mensaje }: sobre el mapa de la P5.1; se guarda en el dispositivo. No puntúa.
 */
export default function ArregloEjercicio(props) {
  const Modo = { explorar: Explorar, oido: DeOido, arreglar: Arreglar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** Cambia una casilla y deja oír lo que se tocó: si no sonaba esa parte, empieza ahí. */
const poner = (quien, c, id) => quien.map((q, i) => (i === c ? cambiar(q, id) : q))
const alli = (capas, c) => capas.va !== c && capas.tocar(c)

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [quien, setQuien] = useState([''])
  const [oidas, contar] = useOidas(FILAS.length + 1, OIR)
  const capas = useCapas(['C'], quien, (_, dt) => contar(dt, (i) => quien[0] === (FILAS[i]?.id ?? TODOS)))
  const listo = useListo({ oidas, total: FILAS.length + 1, primero: 'Toca un nombre para oírlo solo', objetivo, setAccion, siguiente })
  const deja = (q) => {
    setQuien([q])
    if (!capas.sonando) capas.tocar(0)
  }
  const todos = oidas.includes(FILAS.length)
  return (
    <div className="flex flex-col gap-3" data-capas-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex gap-2">
        <BotonBucle sonando={capas.sonando} onClick={capas.alternar} />
        <Pulsable
          onClick={() => deja(TODOS)}
          data-todos
          data-oida={todos || undefined}
          className={`flex min-h-12 flex-1 items-center justify-center gap-1 rounded-2xl border-2 px-3 text-base font-semibold ${todos ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-200 bg-white text-zinc-800'}`}
        >
          {todos && <Check className="size-4" />}
          Todos
        </Pulsable>
      </div>
      <LasCapas
        partes={['C']}
        quien={quien}
        va={capas.va}
        linea={capas.linea}
        oidas={oidas.map((i) => FILAS[i]?.id)}
        onParte={capas.tocar}
        onFila={deja}
        onCasilla={(_, id) => deja(cambiar(quien[0], id))}
      />
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const enBlanco = ({ es, dadas = [] }) => es.map((q, c) => (dadas.includes(c) ? q : ''))
  const [quien, setQuien] = useState(() => enBlanco(rondas[0]))
  const [mias, setMias] = useState(null)
  const [mal, setMal] = useState([])
  const [original, setOriginal] = useState(true)
  const [oidas, contar, reinicia] = useOidas(1, OIR_ORIGINAL)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oidas.length > 0 && quien.every(Boolean),
    ayuda: oidas.length ? 'Prende a quien oyes en cada parte' : 'Oye el original',
    falla: ({ es }) => {
      const cols = noVan(quien, es)
      setMal(cols)
      return cols.length ? cols : null
    },
    aviso: (cols, x) => [cols.length > 1 ? 'En las de oro falta o sobra alguien.' : 'En la de oro falta o sobra alguien.', x.pista],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Era así.', x.explicacion],
    resolver: ({ es }) => {
      setMias(quien)
      setQuien(es)
      setMal([])
    },
    pasar: (x) => {
      capas.parar()
      setQuien(enBlanco(x))
      setMias(null)
      setMal([])
      setOriginal(true)
      reinicia()
    },
  })
  const partes = [...ronda.partes]
  const capas = useCapas(partes, original ? ronda.es : quien, (_, dt) => contar(dt, () => original))
  return (
    <div className="flex flex-col gap-3" data-capas-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={capas.sonando} onClick={capas.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Original', 'original'],
              [false, 'El tuyo', 'tuyo'],
            ]}
            elegido={original}
            onElegir={setOriginal}
          />
        </div>
      </div>
      <LasCapas
        key={r}
        partes={partes}
        quien={quien}
        mias={mias}
        dadas={ronda.dadas}
        marcas={aviso ? mal : []}
        estado={resultado}
        va={capas.va}
        linea={capas.linea}
        onParte={capas.tocar}
        onCasilla={
          resultado
            ? undefined
            : (c, id) => {
                // Escribiendo de oído no se interrumpe el original.
                setQuien(poner(quien, c, id))
                const quedan = mal.filter((x) => x !== c)
                setMal(quedan)
                if (!quedan.length) limpiar()
                if (!original) alli(capas, c)
              }
        }
      />
    </div>
  )
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [quien, setQuien] = useState(rondas[0].desde)
  const [movido, setMovido] = useState(false)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Óyela y calla a alguien',
    falla: ({ pide, partes }) => fallaArreglo(pide, [...partes], quien),
    aviso: ({ texto }) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Una forma de arreglarlo:', x.explicacion],
    resolver: ({ sol }) => setQuien(sol),
    pasar: ({ desde }) => {
      capas.parar()
      setQuien(desde)
      setMovido(false)
    },
  })
  const partes = [...ronda.partes]
  const capas = useCapas(partes, quien)
  return (
    <div className="flex flex-col gap-3" data-capas-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <BotonBucle sonando={capas.sonando} onClick={capas.alternar} />
      <LasCapas
        key={r}
        partes={partes}
        quien={quien}
        marcas={aviso?.cols}
        estado={resultado}
        va={capas.va}
        linea={capas.linea}
        onParte={capas.tocar}
        onCasilla={
          resultado
            ? undefined
            : (c, id) => {
                setQuien(poner(quien, c, id))
                setMovido(true)
                limpiar()
                alli(capas, c)
              }
        }
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [mapa] = useState(() => leerMapa() ?? objetivo.desde)
  const partes = mapa.map(([p]) => p)
  const [{ quien, tocado }, setTuyo] = useState(() => {
    const guardado = leerCapas(mapa)
    return { quien: guardado ?? arregloDe(mapa), tocado: Boolean(guardado) }
  })
  const capas = useCapas(partes, quien)
  const falta = quien.some((q) => !q) ? 'Una parte se quedó en silencio' : tocado ? null : 'Óyelo y cámbiale algo'
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: Boolean(falta),
      ayuda: falta,
      feedback: falta ? null : { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje },
      onClick: siguiente,
    })
  }, [falta, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-capas-paso={falta ? 'falta' : 'listo'}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={capas.sonando} onClick={capas.alternar} />
      <LasCapas
        partes={partes}
        quien={quien}
        va={capas.va}
        linea={capas.linea}
        onParte={capas.tocar}
        onCasilla={(c, id) => {
          const nuevo = poner(quien, c, id)
          guardarCapas(mapa, nuevo)
          setTuyo({ quien: nuevo, tocado: true })
          alli(capas, c)
        }}
      />
    </div>
  )
}
