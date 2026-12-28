import { useRef, useState } from 'react'
import { pedazo } from '../../theory/forma.js'
import { parteDe } from '../../theory/partes.js'
import ElMapa from '../ElMapa.jsx'
import { ponerLinea } from '../Silueta.jsx'
import { usePartes } from '../usePartes.js'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oír cada parte (ms). */
const OIR = 1200

/** Las partes de unas canciones, calculadas antes de que se toquen. */
const preparar = (canciones) =>
  canciones.flatMap(({ cancion, es }) => [...new Set(es)].flatMap((id) => (id === 'V' ? [0, 1] : [0]).map((letra) => () => parteDe({ cancion, id, letra }))))

/** La canción de un mapa (`es`: una letra por columna) y su línea. */
function useCancion({ cancion, es }, alOir) {
  const linea = useRef(null)
  // Cada columna es un bloque: así se sabe cuál es, aunque dos iguales vayan seguidas.
  const mapa = [...es].map((p) => [p, 1])
  const suena = usePartes(
    (i) => pedazo(mapa, i, { cancion }),
    (i, x, dt) => {
      ponerLinea(linea, i === null ? null : (i + x) / es.length)
      if (i !== null) alOir?.(es[i], dt)
    },
  )
  return { ...suena, linea }
}

/**
 * Paso `partes` (S60 «El mapa», P5.1): una canción en columnas de cuatro compases, una fila por parte (theory/partes.js).
 *  - objetivo { tipo: 'explorar', instruccion, cancion, es: 'IVCVCPCF', filas: 'CPVIF', tituloBien, mensaje }: tocar una columna la hace sonar;
 *    acaba al oír cada fila. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, cancion, es, filas, dada, pista, bien, explicacion }] }: ponerle su nombre a cada parte. `dada` = la columna
 *    que ya viene puesta. PUNTÚA, con dos intentos.
 */
export default function PartesEjercicio(props) {
  const Modo = { explorar: Explorar, oido: DeOido }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const filas = [...objetivo.filas]
  const [oidas, contar] = useOidas(filas.length, OIR)
  usePreparar(preparar([objetivo]))
  const { sonando, va, tocar, alternar, linea } = useCancion(objetivo, (id, dt) => contar(dt, (i) => filas[i] === id))
  const listo = useListo({ oidas, total: filas.length, primero: 'Toca una parte', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-partes={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <ElMapa filas={filas} puesto={[...objetivo.es]} oidas={oidas} va={va} linea={linea} onNumero={tocar} onCelda={tocar} />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const vacio = ({ es, dada }) => [...es].map((p, c) => (c === dada ? p : null))

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [puesto, setPuesto] = useState(() => vacio(rondas[0]))
  const [mal, setMal] = useState([])
  usePreparar(preparar(rondas))
  const faltan = puesto.filter((p) => !p).length
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: !faltan,
    ayuda: faltan === puesto.length - 1 ? 'Escucha y ponle su nombre a cada parte' : `Falta${faltan === 1 ? '' : 'n'} ${faltan}`,
    falla: ({ es }) => {
      const cuales = puesto.flatMap((p, c) => (p === es[c] ? [] : [c]))
      setMal(cuales)
      return cuales.length ? cuales : null
    },
    aviso: (cuales, x) => [`${puesto.length - cuales.length} de ${puesto.length} bien.`, x.pista],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Era así.', x.explicacion],
    resolver: ({ es }) => setPuesto([...es]),
    pasar: (otra) => {
      cancion.parar()
      setPuesto(vacio(otra))
      setMal([])
    },
  })
  const cancion = useCancion(ronda)
  const marcas = Object.fromEntries(puesto.map((_, c) => [c, resultado ? (mal.includes(c) ? 'mal' : 'bien') : aviso && mal.includes(c) ? 'oro' : undefined]))
  const poner = (c, f) => {
    const nuevo = puesto.map((p, i) => (i !== c ? p : p === f ? null : f))
    setPuesto(nuevo)
    setMal(mal.filter((x) => x !== c))
    if (mal.length < 2) limpiar()
    if (nuevo[c] && cancion.va !== c) cancion.tocar(c)
  }
  return (
    <div className="flex flex-col gap-3" data-partes={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <ElMapa filas={[...ronda.filas]} puesto={puesto} marcas={marcas} va={cancion.va} linea={cancion.linea} fijas={[ronda.dada]} disabled={Boolean(resultado)} onNumero={cancion.tocar} onCelda={poner} />
      <BotonBucle sonando={cancion.sonando} onClick={cancion.alternar} />
    </div>
  )
}
