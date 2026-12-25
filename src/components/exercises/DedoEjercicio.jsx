import { useEffect, useRef } from 'react'
import { PAD, conLead, conPad, loopPad } from '../../theory/duo.js'
import TecladoSinte from '../TecladoSinte.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useListo, useOidas } from './useZonas.js'

const FONDO = conPad({ ...PAD, corte: 800 })
/** Un poco cerrado: así se oye cuando el dedo lo abre. */
const LEAD = conLead({ corte: 1700 }, { glide: 0.09, dedo: 1 })
/** Cuánto tiene que durar cada cosa para contar (ms). */
const HACE = 700

/**
 * Paso `dedo` (S37 «El dedo que canta», P3.10): un lead en el teclado, sobre un pad. Sin soltar, subir el dedo la hace temblar y brillar;
 * pasarlo a otra tecla, deslizarse. objetivo: { instruccion, zonas: [{ nombre, hace: 'recta' | 'sube' | 'liga' }], tituloBien, mensaje }.
 * No puntúa. El fondo entra con la primera nota.
 */
export default function DedoEjercicio({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [oidas, contar] = useOidas(zonas.length, HACE)
  const { sonando, alternar, empezar } = useBucleOnda(() => loopPad(FONDO), {})
  const dedo = useRef({ abajo: false, sube: 0, liga: false })
  const primera = useRef(true)
  const cuenta = useRef(contar)
  cuenta.current = contar
  useEffect(() => {
    let antes = performance.now()
    let reloj = 0
    const tic = (ahora) => {
      const { abajo, sube, liga } = dedo.current
      const hace = { recta: sube < 0.1, sube: sube > 0.4, liga }
      if (abajo) cuenta.current(Math.max(0, Math.min(100, ahora - antes)), (i) => hace[zonas[i].hace])
      antes = ahora
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [zonas])
  const listo = useListo({ oidas, total: zonas.length, primero: 'Toca una tecla y no la sueltes', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-dedo-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      {/* El dedo sube por aquí: que no se corra la página. */}
      <div className="touch-none pt-12">
        <TecladoSinte
          octava={5}
          onda={LEAD}
          onGesto={(que, cuanto) => {
            if (que === 'suelta') dedo.current = { abajo: false, sube: 0, liga: false }
            else dedo.current = { abajo: true, sube: cuanto, liga: que === 'liga' || (que !== 'toca' && dedo.current.liga) }
            if (que === 'toca' && primera.current) {
              primera.current = false
              empezar()
            }
          }}
        />
      </div>
    </div>
  )
}
