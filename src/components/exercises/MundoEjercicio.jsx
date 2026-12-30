import { useEffect, useMemo, useState } from 'react'
import { guardarMapa, leerMapa } from '../../progress/armonia.js'
import { leerMotivo } from '../../progress/melodia.js'
import { HEROE, MAPA_NUEVO, MODOS_CINE, NOMBRE_MAX, REGLAS, ZONAS, temaDeMotivo } from '../../theory/cine.js'
import Pulsable from '../../ui/Pulsable.jsx'
import ElMundo, { useMundo } from '../ElMundo.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `mundo` (R26 «El mapa», A4.5): tres zonas con su modo y un personaje que camina; el modo cambia en el siguiente compás.
 *  - objetivo { tipo: 'explorar', modos, enemigo?, tituloBien, mensaje }: oír las tres zonas o, con `enemigo`, prenderlo y quitarlo. No puntúa.
 *  - { tipo: 'repartir', rondas: [{ idea, de, es, regla, bien, explicacion }] }: PUNTÚA. Vale cualquier reparto que cumpla su regla (`REGLAS` de theory/cine.js).
 *  - { tipo: 'libre', mensaje }: el tuyo, con tu motivo de la M3.3 si lo guardaste. Se guarda solo.
 */
export default function MundoEjercicio(props) {
  const Modo = { repartir: Repartir, libre: Libre }[props.paso.objetivo.tipo] ?? Explorar
  return <Modo {...props} />
}

const Modos = ({ elegido, onElegir, disabled }) => (
  <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Su modo">
    {MODOS_CINE.map(({ id, nombre }) => (
      <Pulsable
        key={id}
        data-modo={id}
        disabled={disabled}
        aria-pressed={elegido === id}
        onClick={() => onElegir(id)}
        className={`min-h-11 rounded-xl border-2 text-base font-semibold transition-colors duration-200 ${elegido === id ? 'border-armonia bg-armonia-suave text-armonia-tinta' : 'border-zinc-200 bg-white text-zinc-800'}`}
      >
        {nombre}
      </Pulsable>
    ))}
  </div>
)

const Enemigo = ({ si, onClick }) => (
  <Pulsable
    data-enemigo={si ? 'si' : 'no'}
    aria-pressed={si}
    onClick={onClick}
    className={`ml-auto min-h-12 rounded-2xl border-2 px-5 text-base font-semibold transition-colors duration-200 ${si ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-800'}`}
  >
    Enemigo
  </Pulsable>
)

function Explorar({ paso, setAccion, siguiente }) {
  const { modos, enemigo = false, tituloBien, mensaje } = paso.objetivo
  const [capa, setCapa] = useState(false)
  const [oidos, setOidos] = useState([])
  const mundo = useMundo({
    modos,
    capa,
    alEntrar: (que) =>
      setOidos((l) => {
        const nuevo = enemigo ? (que.capa ? 'llego' : l.includes('llego') ? 'sefue' : null) : que.zona
        return nuevo === null || l.includes(nuevo) ? l : [...l, nuevo]
      }),
  })
  const listo = oidos.length === (enemigo ? 2 : 3)
  const ayuda = enemigo ? (oidos.length ? 'Ahora quítalo' : 'Llama al enemigo') : `Visita las tres (${oidos.length} de 3)`
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : ayuda,
      feedback: listo ? { tipo: 'bien', titulo: tituloBien, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, tituloBien, mensaje, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-mundo-paso={listo ? 'listo' : 'jugando'} data-aire>
      <ElMundo mundo={mundo} modos={modos} />
      <div className="flex items-center gap-3">
        <BotonBucle sonando={mundo.sonando} onClick={mundo.alternar} />
        {enemigo && (
          <Enemigo
            si={capa}
            onClick={() => {
              setCapa(!capa)
              mundo.empezar()
            }}
          />
        )}
      </div>
    </div>
  )
}

function Repartir({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [modos, setModos] = useState(rondas[0].de)
  const [marca, setMarca] = useState({})
  const mundo = useMundo({ modos })
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: modos.some((m, k) => m !== rondas[i].de[k]),
    ayuda: 'Párate en una zona y elige su modo',
    falla: (z) => {
      const mal = REGLAS[z.regla](modos)
      if (mal) setMarca({ [mal[0]]: 'oro' })
      return mal
    },
    aviso: ([, titulo, texto]) => [titulo, texto, true],
    respuesta: (res, z) => [res === 'bien' ? z.bien : 'Así sí cumple.', z.explicacion, true],
    resolver: (z) => {
      setMarca(Object.fromEntries(z.es.flatMap((m, k) => (m === modos[k] ? [] : [[k, 'rojo']]))))
      setModos(z.es)
    },
    pasar: (z) => {
      mundo.parar()
      mundo.arrastrar(50)
      setI((k) => k + 1)
      setModos(z.de)
      setMarca({})
    },
  })
  return (
    <div className="flex flex-col gap-3" data-mundo-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={rondas[i].idea} />
      <div className="flex flex-col gap-3" data-aire>
        <ElMundo mundo={mundo} modos={modos} marca={marca} estado={resultado} />
        <Modos
          elegido={modos[mundo.zona]}
          disabled={Boolean(resultado)}
          onElegir={(m) => {
            setModos(modos.map((x, k) => (k === mundo.zona ? m : x)))
            setMarca({})
            limpiar()
            mundo.empezar()
          }}
        />
      </div>
      <BotonBucle sonando={mundo.sonando} onClick={mundo.alternar} />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { mensaje } = paso.objetivo
  const [mio, setMio] = useState(() => leerMapa() ?? MAPA_NUEVO)
  const [tocado, setTocado] = useState(() => Boolean(leerMapa()))
  const [capa, setCapa] = useState(false)
  const motivo = useMemo(() => leerMotivo()?.idea, [])
  const tema = useMemo(() => (motivo ? temaDeMotivo(motivo) : HEROE), [motivo])
  const mundo = useMundo({ modos: mio.modos, capa, tema })
  const { zona } = mundo
  const cambia = (que, x) => {
    const y = { ...mio, [que]: mio[que].map((z, k) => (k === zona ? x : z)) }
    setMio(y)
    setTocado(true)
    guardarMapa(y)
  }
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tocado,
      ayuda: tocado ? null : 'Cambia algo de una zona',
      feedback: tocado ? { tipo: 'bien', titulo: 'Tu mapa', texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [tocado, mensaje, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-mundo-paso={tocado ? 'listo' : 'jugando'} data-tema={motivo ? 'motivo' : 'heroe'}>
      <ElMundo mundo={mundo} modos={mio.modos} nombres={mio.nombres.map((n, i) => n.trim() || ZONAS[i])} />
      <input
        value={mio.nombres[zona]}
        onChange={(e) => cambia('nombres', e.target.value)}
        maxLength={NOMBRE_MAX}
        placeholder={ZONAS[zona]}
        aria-label="Nombre de esta zona"
        data-nombre-zona
        className="min-h-12 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-900 outline-none focus:border-armonia"
      />
      <Modos
        elegido={mio.modos[zona]}
        onElegir={(m) => {
          cambia('modos', m)
          mundo.empezar()
        }}
      />
      <div className="flex items-center gap-3">
        <BotonBucle sonando={mundo.sonando} onClick={mundo.alternar} />
        <Enemigo
          si={capa}
          onClick={() => {
            setCapa(!capa)
            mundo.empezar()
          }}
        />
      </div>
    </div>
  )
}
