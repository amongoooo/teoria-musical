import { useCallback, useEffect, useRef, useState } from 'react'
import { notaSample } from '../../audio/notaSample.js'
import { midi } from '../../theory/notas.js'
import TecladoSinte from '../TecladoSinte.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import { useListo, useOidas } from './useZonas.js'

const SIN_ONDA = {}
/** Lo que hay que sostener en cada lugar (ms). */
const HACE = 500

/**
 * Paso `teclado` (S37, P3.12): una sola nota grabada, repartida en todas las teclas. No puntúa.
 * objetivo { instruccion, disco, suya: 'A3', octavas: [[octava, nombre]], zonas: [{ nombre, lejos: [de, a] }] (semitonos desde la suya), … }.
 */
export default function TecladoSample({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { disco, suya, octavas, zonas } = objetivo
  const [octava, setOctava] = useState(Number(suya.slice(-1)))
  const [oidas, contar] = useOidas(zonas.length, HACE)
  const ultima = useRef(null)
  const suena = useRef(null)
  const cuenta = useRef(contar)
  cuenta.current = contar
  const tocar = useCallback(
    (nota) => {
      suena.current = midi(nota) - midi(suya)
      return notaSample(disco, suya, nota)
    },
    [disco, suya],
  )
  useEffect(() => {
    let antes = performance.now()
    let reloj = 0
    const tic = (ahora) => {
      const lejos = suena.current
      if (lejos !== null) cuenta.current(Math.max(0, Math.min(100, ahora - antes)), (i) => lejos >= zonas[i].lejos[0] && lejos <= zonas[i].lejos[1])
      antes = ahora
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [zonas])
  const listo = useListo({ oidas, total: zonas.length, primero: 'Toca y sostén una tecla', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-teclado-sample={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Segmentado nombre="Dónde del teclado" columnas={octavas.length} opciones={octavas.map(([o, texto]) => [o, texto, String(o)])} elegido={octava} onElegir={setOctava} />
      <TecladoSinte octava={octava} onda={SIN_ONDA} ultima={ultima} tocarNota={tocar} marca={suya} onGesto={(que) => que === 'suelta' && (suena.current = null)} />
    </div>
  )
}
