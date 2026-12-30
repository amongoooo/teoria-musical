import { useState } from 'react'
import { cabe, enFrase, fallaCasas, fraseCasas } from '../../theory/llegada.js'
import { useMotivo } from '../Motivo.jsx'
import UltimaCasa from '../UltimaCasa.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `ultimaCasa` (R25, A4.4): una canción menor de tres frases, y cuál de sus casas se vuelve mayor. PUNTÚA.
 *  - objetivo { tipo: 'prender', rondas: [{ idea, de: [0 | 1] × 3, es: [0 | 1] × 3, oido?, bien, explicacion }] }: con `oido`, «Original · Tuyo»
 *  - { tipo: 'voz', rondas: [{ idea, de, voz: 3, bien, explicacion }] }: la última nota de la melodía; vale cualquiera del acorde
 */
export default function UltimaCasaEjercicio({ paso, ...visor }) {
  const { tipo, rondas } = paso.objetivo
  const esVoz = tipo === 'voz'
  const [i, setI] = useState(0)
  const [luz, setLuz] = useState(() => rondas[0].de.map(Boolean))
  const [voz, setVoz] = useState(rondas[0].voz ?? 0)
  const [tuyo, setTuyo] = useState(!rondas[0].oido)
  const [tocado, setTocado] = useState(false)
  const [oro, setOro] = useState(null)
  const [va, setVa] = useState(null)
  const { idea, es, oido } = rondas[i]
  const suya = es?.map(Boolean)
  const oye = tuyo ? luz : suya
  const suena = useMotivo(fraseCasas({ luz: oye, voz }), (_ms, _c, x) => setVa((v) => (v && String(v) === String(enFrase(x)) ? v : enFrase(x))))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: tocado,
    ayuda: esVoz ? 'Elige otra última nota' : oido && !tuyo ? 'Escucha y luego toca «Tuyo»' : 'Toca una casa',
    falla: (y) => {
      setTuyo(true)
      const f = esVoz ? (cabe(voz, luz[2]) ? null : 2) : fallaCasas(luz, y.es.map(Boolean))
      // Al dejar una sola, la pista es la que se queda, no la que sobra.
      const pista = f === null ? null : esVoz || y.oido ? f : 2
      setOro(pista)
      return f === null ? null : { f }
    },
    aviso: (_f, y) =>
      esVoz
        ? ['Todavía roza.', `Busca una del acorde: **${luz[2] ? 'Do, Mi o Sol' : 'Do, Mi♭ o Sol'}**.`, true]
        : y.oido
          ? ['Todavía no.', 'Oye otra vez **la de oro**.', true]
          : ['La canción sigue y la borra.', 'Prueba solo con **la de oro**.', true],
    respuesta: (_res, y) => [y.bien, y.explicacion, true],
    resolver: (y) => {
      setOro(null)
      if (esVoz) setVoz(luz[2] ? 4 : 3)
      else setLuz(y.es.map(Boolean))
    },
    pasar: (y) => {
      suena.parar()
      setI((k) => k + 1)
      setLuz(y.de.map(Boolean))
      setVoz(y.voz ?? 0)
      setTuyo(!y.oido)
      setTocado(false)
      setOro(null)
    },
  })
  const toca = () => {
    setTocado(true)
    setOro(null)
    limpiar()
  }
  return (
    <div className="flex flex-col gap-3" data-ultima-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        {oido && (
          <div className="min-w-0 flex-1">
            <Segmentado
              nombre="Qué suena"
              opciones={[
                [false, 'Original', 'original'],
                [true, 'Tuyo', 'tuyo'],
              ]}
              elegido={tuyo}
              onElegir={(x) => {
                setTuyo(x)
                suena.empezar()
              }}
            />
          </div>
        )}
      </div>
      <UltimaCasa
        luz={luz}
        voz={voz}
        va={suena.sonando ? va : null}
        tapada={!tuyo && !resultado}
        oro={oro}
        estado={resultado}
        marcadas={esVoz ? [2] : suya.flatMap((x, f) => (x ? [f] : []))}
        onLuz={
          esVoz
            ? undefined
            : (f) => {
                const x = luz.map((v, k) => (k === f ? !v : v))
                setLuz(x)
                toca()
                suena.tocar(2 * f, 2, fraseCasas({ luz: x, voz }))
              }
        }
        onVoz={
          esVoz
            ? (n) => {
                setVoz(n)
                toca()
                suena.tocar(4, 2, fraseCasas({ luz, voz: n }))
              }
            : undefined
        }
      />
    </div>
  )
}
