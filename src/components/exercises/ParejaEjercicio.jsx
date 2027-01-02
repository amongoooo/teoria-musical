import { useEffect, useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { doble, enEspanol, fallaDoble, grupo, letra, lleva, notasDe, par, suenaAcordes, vaA } from '../../theory/dePaso.js'
import Pulsable from '../../ui/Pulsable.jsx'
import LaPareja from '../LaPareja.jsx'
import Rich from '../Rich.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `pareja` (P16 «La pareja», A5.3): un reloj con las 12 notas y un acorde que gira.
 *  - objetivo { tipo: 'explorar', desde: 9, es: [7, 1], va: 'C', tituloBien, mensaje }: hallar los dos 7 que llevan las notas de oro. No puntúa.
 *  - { tipo: 'cuadro', desde: 0, tituloBien, mensaje }: lo mismo con el °7, hasta oír los tres distintos y uno repetido. No puntúa.
 *  - { tipo: 'doble', rondas: [{ dado: 0, menor?, desde, bien, explicacion }] }: el otro 7 con las mismas dos notas. PUNTÚA.
 */
export default function ParejaEjercicio(props) {
  const Modo = { doble: Doble, cuadro: Cuadro }[props.paso.objetivo.tipo] ?? Explorar
  return <Modo {...props} />
}

const siete = (pc) => `${letra(pc)}7`
const oir = (...l) => reproducir(suenaAcordes(...l))
export const useCallar = () => useEffect(() => () => pararProgramado(), [])

export const Dice = ({ children }) => (
  <p className="min-h-12 text-center text-base leading-6 text-zinc-700" aria-live="polite" data-dice>
    <Rich>{children}</Rich>
  </p>
)
/** Los acordes que ya salieron: se tocan para oírlos. [{ id, texto, debajo, oir }]; sin `oir`, todavía no. `columna`: lo de debajo, en su renglón. */
export function Fichas({ fichas, columna = false }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${fichas.length}, minmax(0, 1fr))` }}>
      {fichas.map(({ id, texto, debajo, oir: suena }) => (
        <Pulsable
          key={id}
          disabled={!suena}
          onClick={suena}
          data-ficha={texto}
          className={`flex items-center justify-center rounded-2xl ${columna ? 'min-h-13 flex-col' : 'min-h-11 gap-2'} border-2 px-1 font-dato text-lg font-medium leading-tight ${suena ? 'border-armonia-relleno bg-white text-zinc-900' : 'border-dashed border-zinc-300 text-zinc-500'}`}
        >
          {texto}
          {debajo && <small className="font-sans text-sm font-medium text-zinc-600">{debajo}</small>}
        </Pulsable>
      ))}
    </div>
  )
}

export function useLibre({ listo, ayuda, objetivo, setAccion, siguiente }) {
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : ayuda,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, objetivo, setAccion, siguiente])
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { desde, es, va } = objetivo
  const [bajo, setBajo] = useState(desde)
  const [vistos, setVistos] = useState([])
  const dos = par(es[0])
  useCallar()
  useLibre({ listo: vistos.length === es.length, ayuda: vistos.length ? 'Falta otro' : `Busca un acorde que lleve ${dos.map((p) => enEspanol(p)).join(' y ')}`, objetivo, setAccion, siguiente })
  const esta = lleva(bajo, dos)
  return (
    <div className="flex flex-col gap-2" data-pareja-paso={vistos.length === es.length ? 'listo' : 'jugando'}>
      <LaPareja
        bajo={bajo}
        par={dos}
        onPoner={(pc) => {
          setBajo(pc)
          if (!lleva(pc, dos)) return oir(siete(pc))
          setVistos((l) => (l.includes(pc) ? l : [...l, pc]))
          oir(siete(pc), va)
        }}
      />
      <Fichas fichas={es.map((pc) => (vistos.includes(pc) ? { id: pc, texto: siete(pc), debajo: `y va a ${va}`, oir: () => oir(siete(pc), va) } : { id: pc, texto: '?' }))} />
      <Dice>{esta ? `**${siete(bajo)}** lleva las dos.` : bajo === desde ? 'Arrastra la nota morada.' : `${siete(bajo)} no lleva las dos de oro.`}</Dice>
    </div>
  )
}

function Cuadro({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [bajo, setBajo] = useState(objetivo.desde)
  const [vistos, setVistos] = useState([objetivo.desde])
  const distintos = new Set(vistos.map(grupo)).size
  const nombre = (pc) => `${letra(pc, true)}°7`
  const otro = vistos.find((v) => v !== bajo && grupo(v) === grupo(bajo))
  useCallar()
  useLibre({ listo: distintos === 3 && vistos.length > 3, ayuda: distintos < 3 ? `Distintos: ${distintos}. ¿Hay más?` : 'Gira uno más', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-2" data-pareja-paso={distintos === 3 && vistos.length > 3 ? 'listo' : 'jugando'}>
      <LaPareja
        bajo={bajo}
        tipo="°7"
        onPoner={(pc) => {
          setBajo(pc)
          setVistos((l) => (l.includes(pc) ? l : [...l, pc]))
          oir(nombre(pc))
        }}
      />
      <div className="grid grid-cols-3 gap-2" data-grupos={distintos}>
        {[0, 1, 2].map((g) => {
          const suyos = vistos.filter((v) => grupo(v) === g)
          return (
            <span key={g} className={`grid min-h-13 place-items-center rounded-2xl border-2 px-1 text-center font-dato text-sm font-medium leading-tight ${!suyos.length ? 'border-dashed border-zinc-300 text-zinc-500' : g === grupo(bajo) ? 'border-armonia-relleno text-zinc-900' : 'border-zinc-200 text-zinc-700'}`}>
              {suyos.length ? suyos.map(nombre).join(' ') : '?'}
            </span>
          )
        })}
      </div>
      <Dice>{otro !== undefined ? `Las **mismas cuatro notas** que ${nombre(otro)}.` : `${notasDe(bajo, '°7').map((p) => enEspanol(p, true)).join(', ')}.`}</Dice>
    </div>
  )
}

function Doble({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [bajo, setBajo] = useState(rondas[0].desde)
  const [tocado, setTocado] = useState(false)
  const { dado, menor } = rondas[i]
  const casa = letra(vaA(dado)) + (menor ? 'm' : '')
  useCallar()
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: tocado,
    ayuda: 'Mueve la nota morada',
    falla: (y) => {
      const f = fallaDoble(bajo, y.dado)
      if (!f) oir(siete(y.dado), casa, siete(bajo), casa)
      return f
    },
    aviso: (f) => (f === 'mismo' ? ['Ese es el mismo.', 'Busca **al otro** que lleva las dos de oro.', true] : [`${siete(bajo)} no toca las dos de oro.`, 'Las dos de oro son **su 3.ª y su 7.ª**.', true]),
    respuesta: (res, y) => [res === 'bien' ? y.bien : `Era ${siete(doble(y.dado))}.`, y.explicacion, true],
    resolver: (y) => {
      setBajo(doble(y.dado))
      oir(siete(y.dado), casa, siete(doble(y.dado)), casa)
    },
    pasar: (y) => {
      pararProgramado()
      setI((k) => k + 1)
      setBajo(y.desde)
      setTocado(false)
    },
  })
  const fin = Boolean(resultado)
  return (
    <div className="flex flex-col gap-2" data-pareja-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={fin} />
      <Instruccion texto={`Encuentra al doble de **${siete(dado)}**`} />
      <LaPareja
        bajo={bajo}
        par={par(dado)}
        dado={dado}
        ve={fin || Boolean(aviso)}
        oro={Boolean(aviso)}
        estado={resultado}
        onPoner={
          fin
            ? undefined
            : (pc) => {
                setBajo(pc)
                setTocado(true)
                limpiar()
                oir(siete(pc))
              }
        }
      />
      <Fichas
        fichas={[
          { id: 'dado', texto: siete(dado), debajo: `y va a ${casa}`, oir: () => oir(siete(dado), casa) },
          fin ? { id: 'doble', texto: siete(doble(dado)), debajo: `y va a ${casa}`, oir: () => oir(siete(doble(dado)), casa) } : { id: 'doble', texto: '?' },
        ]}
      />
    </div>
  )
}
