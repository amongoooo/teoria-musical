import { useState } from 'react'
import { fallaMarcas } from '../../theory/motivo.js'
import { Check, Repaso } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import { Notas, useMotivo } from '../Motivo.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `encuentra` (R8 «Encuéntralo», M3.3): una melodía de ocho compases. Se ve la idea (el 1) y se marcan, de oído, los compases donde vuelve;
 * su dibujo sale con la respuesta. PUNTÚA.
 *  - objetivo { acordes, bpm, rondas: [{ idea, compases: [8 listas de notas], es: [compases, desde 0], pista, bien, explicacion }] }
 */
export default function EncuentraEjercicio({ paso, ...visor }) {
  const { rondas, acordes, bpm } = paso.objetivo
  const [i0, setI0] = useState(0)
  const [marcas, setMarcas] = useState([])
  const suena = useMotivo({ compases: rondas[i0].compases, acordes, bpm, bateria: true })
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: marcas.length > 0,
    ayuda: suena.sonando ? 'Marca dónde vuelve' : 'Óyela completa',
    falla: (x) => fallaMarcas(marcas, x.es),
    aviso: ({ falta, sobra }, x) => [[falta && (falta === 1 ? 'Te falta una.' : `Te faltan ${falta}.`), sobra && (sobra === 1 ? 'Sobra una.' : `Sobran ${sobra}.`)].filter(Boolean).join(' '), x.pista],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Volvió aquí:', x.explicacion],
    resolver: () => {},
    pasar: () => {
      suena.parar()
      setI0((i) => i + 1)
      setMarcas([])
    },
  })
  return (
    <div className="flex flex-col gap-4" data-encuentra-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Los ocho compases">
        {rondas[i0].compases.map((notas, c) => {
          const marcada = marcas.includes(c)
          const vuelve = ronda.es.includes(c)
          const estado = !c ? 'idea' : !resultado ? (marcada ? 'marcada' : 'libre') : vuelve ? (marcada ? 'bien' : 'falto') : marcada ? 'sobro' : 'otra'
          return (
            <Pulsable
              key={c}
              data-caja={c}
              data-estado={estado}
              disabled={!c || Boolean(resultado)}
              aria-pressed={marcada}
              aria-label={`Compás ${c + 1}${{ idea: ', la idea', bien: ', aquí volvió', falto: ', aquí volvió y faltó', sobro: ', aquí no' }[estado] ?? ''}`}
              onClick={() => {
                setMarcas((l) => (marcada ? l.filter((x) => x !== c) : [...l, c]))
                limpiar()
              }}
              className={`relative grid h-20 place-items-center rounded-2xl border-2 font-dato text-xl font-medium transition-colors duration-150 ${CAJA[estado]} ${suena.va === c ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''}`}
            >
              {!c || resultado ? (
                <span className="absolute inset-x-1.5 inset-y-3">
                  <Notas notas={notas} abajo={-1} arriba={10} alto={6} clase={() => NOTA[estado]} />
                </span>
              ) : (
                c + 1
              )}
              {estado === 'bien' && <Check className="absolute right-1 top-1 size-4 text-bien-tinta" />}
              {estado === 'falto' && <Repaso className="absolute right-1 top-1 size-4 text-mal-tinta" />}
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}
const CAJA = {
  idea: 'border-zinc-300 bg-zinc-100',
  libre: 'border-zinc-200 bg-white text-zinc-600',
  marcada: 'border-melodia-relleno bg-melodia-relleno text-blanco',
  bien: 'border-bien bg-bien-suave',
  falto: 'border-mal bg-mal-suave',
  sobro: 'border-dashed border-fijate bg-fijate-suave',
  otra: 'border-zinc-200 bg-white',
}
const NOTA = { idea: 'bg-zinc-600', bien: 'bg-bien-relleno', falto: 'bg-mal-relleno', sobro: 'bg-fijate', otra: 'bg-zinc-400' }
