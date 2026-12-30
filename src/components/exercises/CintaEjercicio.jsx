import { useState } from 'react'
import { fallaMarcas } from '../../theory/motivo.js'
import { Check, Repaso } from '../../ui/Iconos.jsx'
import { ConLinea, Notas, useMotivo } from '../Motivo.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `cinta` (R10 «Corta la cinta», M3.4): ocho compases sin dibujo. Se toca entre dos para cortar donde termina una frase, y otra vez para pegar.
 * Las notas salen con la respuesta. PUNTÚA.
 *  - objetivo { bpm, rondas: [{ idea, compases, acordes, es: [1 = después del primer compás], pista, bien, explicacion }] }
 */
export default function CintaEjercicio({ paso, ...visor }) {
  const { rondas, bpm } = paso.objetivo
  const [i0, setI0] = useState(0)
  const [cortes, setCortes] = useState([])
  const { compases, acordes } = rondas[i0]
  const suena = useMotivo({ compases, acordes, bpm, bateria: true })
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cortes.length > 0,
    ayuda: suena.sonando ? 'Corta donde termina una frase' : 'Óyela completa',
    falla: (x) => fallaMarcas(cortes, x.es),
    aviso: ({ falta, sobra }, x) => [[falta && (falta === 1 ? 'Falta un corte.' : `Faltan ${falta} cortes.`), sobra && (sobra === 1 ? 'Sobra uno.' : `Sobran ${sobra}.`)].filter(Boolean).join(' '), x.pista],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Se corta aquí:', x.explicacion],
    resolver: () => {},
    pasar: () => {
      suena.parar()
      setI0((i) => i + 1)
      setCortes([])
    },
  })
  const n = compases.length
  const hay = resultado ? ronda.es : cortes
  return (
    <div className="flex flex-col gap-4" data-cinta-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      <ConLinea linea={suena.linea}>
        <div className="relative my-6 flex h-28 w-full select-none" role="group" aria-label="La cinta" data-cinta={hay.join()} data-aire>
          {compases.map((notas, c) => {
            const [ini, fin] = [!c || hay.includes(c), c === n - 1 || hay.includes(c + 1)]
            return (
              <span
                key={c}
                className={`relative h-full min-w-0 flex-1 border-y-2 border-melodia bg-melodia-suave transition-[margin,border-radius] duration-200 ${ini ? 'rounded-l-2xl border-l-2' : ''} ${fin ? 'rounded-r-2xl border-r-2' : ''} ${ini && c ? 'ml-1' : ''} ${fin && c < n - 1 ? 'mr-1' : ''}`}
              >
                {!ini && <span className="absolute left-0 top-1/3 h-1/3 border-l-2 border-dashed border-melodia opacity-60" />}
                {resultado && <Notas notas={notas} abajo={-3} arriba={10} alto={6} />}
              </span>
            )
          })}
          {compases.slice(1).map((_, i) => {
            const c = i + 1
            const [puesto, va] = [cortes.includes(c), ronda.es.includes(c)]
            const estado = !resultado ? (puesto ? 'corte' : 'libre') : va ? (puesto ? 'bien' : 'falto') : puesto ? 'sobro' : 'otro'
            return (
              <button
                key={c}
                type="button"
                data-corte={c}
                data-estado={estado}
                disabled={Boolean(resultado)}
                aria-pressed={puesto}
                aria-label={`Entre el compás ${c} y el ${c + 1}${{ bien: ', aquí termina una frase', falto: ', aquí terminaba una frase', sobro: ', aquí no' }[estado] ?? ''}`}
                onClick={() => {
                  setCortes((l) => (puesto ? l.filter((x) => x !== c) : [...l, c]))
                  limpiar()
                }}
                className="absolute -inset-y-5 z-10 -translate-x-1/2 rounded-xl"
                style={{ left: `${(100 * c) / n}%`, width: `${100 / n}%` }}
              >
                {resultado && estado !== 'otro' && <span className={`absolute inset-y-3 left-1/2 w-1 -translate-x-1/2 rounded-full ${MARCA[estado]}`} />}
                {estado === 'bien' && <Check className="absolute -top-1 left-1/2 size-4 -translate-x-1/2 text-bien-tinta" />}
                {estado === 'falto' && <Repaso className="absolute -top-1 left-1/2 size-4 -translate-x-1/2 text-mal-tinta" />}
              </button>
            )
          })}
        </div>
      </ConLinea>
    </div>
  )
}
const MARCA = { bien: 'bg-bien', falto: 'bg-mal', sobro: 'border-l-4 border-dotted border-fijate' }
