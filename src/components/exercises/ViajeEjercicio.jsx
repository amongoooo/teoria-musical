import { useEffect, useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { guardarViaje, leerViaje } from '../../progress/armonia.js'
import { suenaAcordes } from '../../theory/dePaso.js'
import { LARGO, alcanza, cifra, fallaViaje, fraseViaje, limpiarViaje, puede } from '../../theory/mediantes.js'
import ElViaje, { Ruta } from '../ElViaje.jsx'
import { useMotivo } from '../Motivo.jsx'
import { useCallar } from './ParejaEjercicio.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `viaje` (R32 «El viaje», A5.4): una ruta de saltos de tercera en un reloj de doce acordes.
 *  - objetivo { tipo: 'llegar', rondas: [{ idea, saltos: 2, meta: 6, mezcla?, sol: [3, 6], bien, explicacion }] }: desde Do. Vale cualquier ruta que llegue (`fallaViaje`); `mezcla`: no todos los saltos iguales. PUNTÚA.
 *  - { tipo: 'libre', mensaje }: la tuya, cuatro acordes desde la casa que quieras; se guarda (progress/armonia.js). No puntúa.
 */
export default function ViajeEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'libre' ? Libre : Llegar
  return <Modo {...props} />
}

/** La ruta sonando: en bucle con el botón, o solo el último salto al tocar un acorde. */
function useRuta(ruta, tipo) {
  const suena = useMotivo(fraseViaje(ruta.length ? ruta : [0], tipo))
  useCallar()
  return {
    sonando: suena.sonando,
    va: suena.sonando ? suena.va : null,
    parar: () => {
      suena.parar()
      pararProgramado()
    },
    alternar: () => {
      if (!suena.sonando) pararProgramado()
      suena.alternar()
    },
    salto: (...l) => {
      suena.parar()
      reproducir(suenaAcordes(...l.map((p) => cifra(p, tipo))))
    },
  }
}

function Llegar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [ruta, setRuta] = useState([0])
  const { idea, saltos, meta } = rondas[i]
  const quedan = saltos - (ruta.length - 1)
  const suena = useRuta(ruta, '')
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: !quedan,
    ayuda: quedan === 1 ? 'Queda 1 salto' : `Quedan ${quedan} saltos`,
    falla: (y) => {
      const f = fallaViaje(ruta, y)
      if (!f) suena.salto(...ruta)
      return f
    },
    aviso: (f, y) => (f === 'iguales' ? ['Todos tus saltos son iguales.', '**Deshaz** y mezcla.', true] : [`Caíste en ${cifra(ruta.at(-1))}.`, `**Deshaz** y busca otro camino a ${cifra(y.meta)}.`, true]),
    respuesta: (res, y) => [res === 'bien' ? y.bien : 'Una ruta que llega.', y.explicacion, true],
    resolver: (y) => {
      setRuta([0, ...y.sol])
      suena.salto(0, ...y.sol)
    },
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setRuta([0])
    },
  })
  const fin = Boolean(resultado)
  return (
    <div className="flex flex-col gap-2" data-viaje-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={fin} />
      <div className="flex items-center justify-between gap-2">
        <Instruccion texto={idea} />
        <div className="shrink-0">
          <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        </div>
      </div>
      <ElViaje
        ruta={ruta}
        meta={meta}
        va={suena.va}
        oro={Boolean(aviso)}
        estado={resultado}
        puedo={(p) => puede(ruta, p, rondas[i])}
        onTocar={
          fin
            ? undefined
            : (p) => {
                setRuta([...ruta, p])
                suena.salto(ruta.at(-1), p)
              }
        }
      />
      <Ruta
        ruta={ruta}
        largo={saltos + 1}
        va={suena.va}
        onDeshacer={
          fin || ruta.length < 2
            ? undefined
            : () => {
                suena.parar()
                limpiar()
                setRuta(ruta.slice(0, -1))
              }
        }
      />
    </div>
  )
}

const TIPOS = [['mayor', 'Mayores', 'mayor'], ['menor', 'Menores', 'menor']]

function Libre({ paso, setAccion, siguiente }) {
  const { mensaje } = paso.objetivo
  const [mio, setMio] = useState(() => leerViaje() ?? { tipo: 'mayor', ruta: [] })
  const tipo = mio.tipo === 'menor' ? 'm' : ''
  const { ruta } = mio
  const suena = useRuta(ruta, tipo)
  const faltan = LARGO - ruta.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: faltan > 0,
      ayuda: !faltan ? null : ruta.length ? `Faltan ${faltan}`.replace('Faltan 1', 'Falta 1') : 'Elige tu casa',
      feedback: faltan ? null : { tipo: 'bien', titulo: 'Ese viaje es tuyo.', texto: mensaje, plegable: true },
      onClick: siguiente,
    })
  }, [faltan, ruta.length, mensaje, setAccion, siguiente])
  const cambia = (x) => {
    const y = { ...mio, ...x }
    setMio(y)
    if (limpiarViaje(y)) guardarViaje(y)
  }
  return (
    <div className="flex flex-col gap-2" data-viaje-paso={faltan ? 'jugando' : 'listo'}>
      <div className="flex items-center gap-2">
        {ruta.length > 0 && <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />}
        <div className="min-w-0 flex-1">
          <Segmentado nombre="Mayores o menores" opciones={TIPOS} elegido={mio.tipo} onElegir={(t) => cambia({ tipo: t })} />
        </div>
      </div>
      <ElViaje
        ruta={ruta}
        tipo={tipo}
        va={suena.va}
        puedo={(p) => faltan > 0 && (!ruta.length || alcanza(ruta.at(-1), p))}
        onTocar={(p) => {
          cambia({ ruta: [...ruta, p] })
          suena.salto(...ruta.slice(-1), p)
        }}
      />
      <Ruta
        ruta={ruta}
        tipo={tipo}
        largo={LARGO}
        va={suena.va}
        onDeshacer={
          ruta.length
            ? () => {
                suena.parar()
                cambia({ ruta: ruta.slice(0, -1) })
              }
            : undefined
        }
      />
    </div>
  )
}
