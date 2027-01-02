import { useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { SALTOS, TOPE, TOPE_RONDA, comunes, fallaQuieta, notasDe, raizA, suenaDeslizado } from '../../theory/mediantes.js'
import Pulsable from '../../ui/Pulsable.jsx'
import UnaSeQueda from '../UnaSeQueda.jsx'
import { Dice, Fichas, useCallar, useLibre } from './ParejaEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `seQueda` (P17 «Una se queda», A5.4): un acorde que se desliza entero junto al de donde sale.
 *  - objetivo { tipo: 'explorar', raiz: 'C', tituloBien, mensaje }: hallar los cuatro a una tercera. No puntúa.
 *  - { tipo: 'quieta', rondas: [{ raiz: 'G', menor?, fija: 1, va: 4, idea, bien, explicacion }] }: `fija` = qué nota no se mueve (0–2); `va` = semitonos. Solo se ve la fundamental. PUNTÚA.
 */
export default function SeQuedaEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'quieta' ? Quieta : Explorar
  return <Modo {...props} />
}

const oir = (raiz, ds, tipo) => reproducir(suenaDeslizado(raiz, ds, tipo))

/** ▼ ▲: medio tono, sin arrastrar. */
function Medios({ d, tope, onMover }) {
  return [['▼', -1, 'Bajar medio tono'], ['▲', 1, 'Subir medio tono']].map(([que, x, nombre]) => (
    <Pulsable key={que} onClick={() => onMover(d + x)} disabled={!onMover || Math.abs(d + x) > tope} aria-label={nombre} data-medio={x} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-zinc-100 text-lg font-bold text-zinc-800 disabled:opacity-40">
      {que}
    </Pulsable>
  ))
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { raiz } = objetivo
  const [d, setD] = useState(0)
  const [vistos, setVistos] = useState([])
  const cifra = (x) => raizA(raiz, x)
  const queda = (x) => notasDe(raiz)[comunes(x)[0][0]]
  const listo = vistos.length === SALTOS.length
  useCallar()
  useLibre({ listo, ayuda: vistos.length ? `Faltan ${SALTOS.length - vistos.length}` : 'Busca una que se quede', objetivo, setAccion, siguiente })
  const pon = (x) => {
    setD(x)
    if (SALTOS.includes(x)) setVistos((l) => (l.includes(x) ? l : [...l, x]))
  }
  const suelta = (x = d) => oir(raiz, x ? [0, x] : [0])
  const dice = !d ? 'Arrastra el acorde morado.' : Math.abs(d) === TOPE ? `**${cifra(d)}** también deja una quieta, pero es **de casa**.` : comunes(d).length ? `**${cifra(d)}**: se queda **${queda(d)}**.` : `${cifra(d)}: ninguna se quedó.`
  return (
    <div className="flex flex-col gap-2" data-queda-paso={listo ? 'listo' : 'jugando'}>
      <UnaSeQueda raiz={raiz} d={d} onPoner={pon} onSoltar={() => suelta()} />
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <Dice>{dice}</Dice>
        </div>
        <Medios
          d={d}
          tope={TOPE}
          onMover={(x) => {
            pon(x)
            suelta(x)
          }}
        />
      </div>
      <Fichas columna fichas={SALTOS.map((x) => (vistos.includes(x) ? { id: x, texto: cifra(x), debajo: `queda ${queda(x)}`, oir: () => oir(raiz, [0, x, 0]) } : { id: x, texto: '?' }))} />
    </div>
  )
}

function Quieta({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [d, setD] = useState(0)
  const { raiz, menor, idea } = rondas[i]
  const tipo = menor ? 'm' : ''
  const notas = notasDe(raiz, tipo)
  useCallar()
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: d !== 0,
    ayuda: 'Mueve el acorde morado',
    falla: (y) => {
      const f = fallaQuieta(d, { ...y, tipo })
      if (!f) oir(raiz, [0, d, 0], tipo)
      return f
    },
    aviso: ({ que, cual }, y) => {
      const esa = raizA(raiz, d, tipo) + tipo
      if (que === 'ninguna') return [`En ${esa} no se quedó ninguna.`, `Busca la que deja quieta **${notas[y.fija]}**.`, true]
      if (que === 'lado') return [`${esa} queda del otro lado.`, `Deja quieta ${notas[y.fija]}, pero aquí hay que **${y.va > 0 ? 'subir' : 'bajar'}**.`, true]
      return [`En ${esa} se quedó ${notas[cual]}.`, `Busca la que deja quieta **${notas[y.fija]}**.`, true]
    },
    respuesta: (res, y) => [res === 'bien' ? y.bien : `Era ${raizA(raiz, y.va, tipo)}${tipo}.`, y.explicacion, true],
    resolver: (y) => {
      setD(y.va)
      oir(raiz, [0, y.va, 0], tipo)
    },
    pasar: () => {
      pararProgramado()
      setI((k) => k + 1)
      setD(0)
    },
  })
  const fin = Boolean(resultado)
  const pon = (x) => {
    setD(x)
    limpiar()
  }
  const suelta = (x = d) => oir(raiz, x ? [0, x] : [0], tipo)
  return (
    <div className="flex flex-col gap-2" data-queda-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={fin} />
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <Instruccion texto={idea} />
        </div>
        <Medios
          d={d}
          tope={TOPE_RONDA}
          onMover={
            fin
              ? undefined
              : (x) => {
                  pon(x)
                  suelta(x)
                }
          }
        />
      </div>
      <UnaSeQueda raiz={raiz} tipo={tipo} d={d} tope={TOPE_RONDA} ve={fin || Boolean(aviso)} estado={resultado} onPoner={fin ? undefined : pon} onSoltar={() => suelta()} />
    </div>
  )
}
