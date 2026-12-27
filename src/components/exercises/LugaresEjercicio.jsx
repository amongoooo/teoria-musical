import { useEffect, useState } from 'react'
import { LUGARES, REF, ZONAS, barrasDe, preparar } from '../../theory/referencias.js'
import { Check, Repaso } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import Lugares from '../Lugares.jsx'
import Siluetas from '../Siluetas.jsx'
import { OIR, TUYA_REF, useMezclada } from './AlLadoEjercicio.jsx'
import { Controles } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'
import { useListo, useOidas } from './useZonas.js'

const TODOS = Object.keys(LUGARES)

/**
 * Paso `lugares` (S55 «Otros lugares», P4.6): la misma mezcla en audífonos, en el celular, en el coche y bajito (theory/referencias.js).
 *  - objetivo { tipo: 'explorar', instruccion, tituloBien, mensaje }: qué se queda en el camino. No puntúa.
 *  - { tipo: 'juzgar', rondas: [{ idea, donde, x, ref, es: 'mezcla' | 'lugar', quien: 'graves', explicacion }] }: ¿tu mezcla o el lugar?
 *    PUNTÚA, con un solo intento: son dos opciones, y no se contesta sin oír las dos canciones ahí.
 *  - { tipo: 'lista', instruccion, x, marcas: [{ id, nombre }], repite, sueltas }: lo que oyes en cada lugar; arriba, lo que se repite. `repite` y
 *    `sueltas` = el mensaje si algo sale en varios lugares, o si nada se repite.
 */
export default function LugaresEjercicio(props) {
  const Modo = { explorar: Explorar, juzgar: Juzgar, lista: Lista }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** La mezcla `x` en `donde`, y los lugares ya oídos. */
function useCuatro(x) {
  const [donde, setDonde] = useState('audifonos')
  const [oidas, oir] = useOidas(TODOS.length, OIR)
  const bucle = useMezclada({ ...x, lugar: donde }, (dt) => oir(dt, (i) => TODOS[i] === donde))
  const ir = (id) => {
    setDonde(id)
    bucle.empezar()
  }
  return { ...bucle, donde, ir, oidas, oidos: oidas.map((i) => TODOS[i]) }
}
const Suena = ({ x, donde, ...mas }) => <Siluetas barras={barrasDe({ ...x, lugar: donde })} sombra={donde === 'audifonos' ? null : barrasDe(x)} nombre={`En ${LUGARES[donde].nombre.toLowerCase()}`} {...mas} />

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  usePreparar(preparar())
  const { sonando, alternar, donde, ir, oidas, oidos } = useCuatro({})
  useListo({ oidas, total: TODOS.length, primero: 'Oye los cuatro lugares', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-lugares="explorar">
      <Instruccion texto={objetivo.instruccion} />
      <Suena x={{}} donde={donde} />
      <Lugares elegido={donde} onElegir={ir} oidos={oidos} />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const DOS = [
  ['mezcla', 'Es mi mezcla'],
  ['lugar', 'Es el lugar'],
]
function Juzgar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [quien, setQuien] = useState('tuya')
  const [donde, setDonde] = useState(rondas[0].donde)
  const [dijo, setDijo] = useState(null)
  const [oidas, oir, reinicia] = useOidas(2, OIR)
  const lasDos = oidas.length === 2
  usePreparar(preparar(undefined, true))
  const { r, ronda, resultado } = useJuicio({
    ...visor,
    rondas,
    unico: true,
    listo: lasDos && Boolean(dijo),
    ayuda: lasDos ? '¿Es tu mezcla o el lugar?' : 'Oye también la referencia, ahí mismo',
    falla: (x) => {
      setQuien('tuya')
      setDonde(x.donde)
      return dijo === x.es ? null : 'otra'
    },
    aviso: () => [],
    respuesta: (res, x) => [res === 'bien' ? '¡Eso!' : x.es === 'lugar' ? 'Era el lugar.' : 'Era tu mezcla.', x.explicacion],
    resolver: () => {},
    pasar: (x) => {
      setQuien('tuya')
      setDonde(x.donde)
      setDijo(null)
      reinicia()
    },
  })
  const x = { tuya: ronda.x ?? {}, ref: { ...REF, ...ronda.ref } }
  const { sonando, alternar, empezar } = useMezclada({ ...x[quien], lugar: donde }, (dt) => donde === ronda.donde && oir(dt, (i) => TUYA_REF[i][0] === quien))
  const otra = quien === 'tuya' ? 'ref' : 'tuya'
  return (
    <div className="flex flex-col gap-4" data-lugares={resultado ?? 'jugando'} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <Suena
        x={x[quien]}
        donde={donde}
        quien={quien}
        otra={resultado ? barrasDe({ ...x[otra], lugar: donde }) : null}
        zona={ZONAS.findIndex((z) => z.id === ronda.quien)}
        marca={resultado ? (resultado === 'bien' ? 'bien' : 'mal') : null}
      />
      <Lugares
        cuales={['audifonos', ronda.donde]}
        elegido={donde}
        onElegir={(id) => {
          setDonde(id)
          empezar()
        }}
      />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={TUYA_REF}
        elegido={quien}
        onElegir={(q) => {
          setQuien(q)
          empezar()
        }}
      />
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="¿Qué es?">
        {DOS.map(([id, nombre]) => {
          const buena = resultado && id === ronda.es
          const clase = buena ? (resultado === 'bien' ? 'border-bien-relleno bg-bien-suave text-bien-tinta' : 'border-mal bg-mal-suave text-mal-tinta') : dijo === id ? 'border-zinc-800 bg-white text-zinc-900' : 'border-zinc-200 bg-white text-zinc-700'
          return (
            <Pulsable key={id} tipo="tarjeta" data-es={id} aria-pressed={dijo === id} disabled={Boolean(resultado) || !lasDos} onClick={() => setDijo(id)} className={`flex min-h-14 items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-base font-semibold transition-colors duration-200 ${clase} ${lasDos ? '' : 'opacity-50'}`}>
              {buena && (resultado === 'bien' ? <Check className="size-4 shrink-0" /> : <Repaso className="size-4 shrink-0" />)}
              {nombre}
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}

function Lista({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  usePreparar(preparar())
  const { sonando, alternar, donde, ir, oidas, oidos } = useCuatro(objetivo.x)
  /** marca → los lugares donde se oye. */
  const [oye, setOye] = useState({})
  const cuantos = (id) => oye[id]?.length ?? 0
  const lista = objetivo.marcas.filter((m) => cuantos(m.id)).sort((a, b) => cuantos(b.id) - cuantos(a.id))
  const primero = lista[0]?.nombre
  const repite = cuantos(lista[0]?.id) > 1
  const [todos, algo] = [oidas.length === TODOS.length, lista.length > 0]
  useEffect(() => {
    const listo = todos && algo
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : todos ? 'Marca lo que oyes mal' : 'Pasa por los cuatro lugares',
      feedback: listo ? { tipo: 'bien', titulo: repite ? `Primero: ${primero.toLowerCase()}` : 'Nada se repite', texto: repite ? objetivo.repite : objetivo.sueltas } : null,
      onClick: siguiente,
    })
  }, [todos, algo, primero, repite, objetivo, setAccion, siguiente])
  const marcar = (id) => setOye((o) => ({ ...o, [id]: (o[id] ?? []).includes(donde) ? o[id].filter((d) => d !== donde) : [...(o[id] ?? []), donde] }))
  return (
    <div className="flex flex-col gap-4" data-lugares="lista">
      <Instruccion texto={objetivo.instruccion} />
      <Suena x={objetivo.x} donde={donde} />
      <Lugares elegido={donde} onElegir={ir} oidos={oidos} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="grid grid-cols-2 gap-2" role="group" aria-label={`Lo que oyes en ${LUGARES[donde].nombre.toLowerCase()}`}>
        {objetivo.marcas.map((m) => {
          const si = oye[m.id]?.includes(donde) ?? false
          return (
            <Pulsable key={m.id} data-oye={m.id} aria-pressed={si} onClick={() => marcar(m.id)} className={`min-h-12 rounded-2xl border-2 px-2 text-base font-semibold transition-colors duration-200 ${si ? 'border-zinc-800 bg-zinc-800 text-white' : 'border-zinc-200 bg-white text-zinc-700'}`}>
              {m.nombre}
            </Pulsable>
          )
        })}
      </div>
      {algo && (
        <ol className="flex flex-col gap-1 rounded-2xl bg-zinc-100 px-4 py-3" aria-label="Tu lista" data-lista={lista.map((m) => m.id).join()}>
          {lista.map((m, i) => (
            <li key={m.id} className="flex items-baseline gap-2 text-base font-semibold text-zinc-800">
              <span className="font-dato text-zinc-500">{i + 1}</span>
              <span className="flex-1">{m.nombre}</span>
              <span className="text-sm font-medium text-zinc-600">{cuantos(m.id) === 1 ? `solo en ${LUGARES[oye[m.id][0]].nombre.toLowerCase()}` : `en ${cuantos(m.id)} lugares`}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
