import { useEffect, useRef, useState } from 'react'
import { guardarMapa, leerMapa } from '../../progress/forma.js'
import { AGREGAR, antesDe, fallaMapa, pedazo, total } from '../../theory/forma.js'
import { parteDe } from '../../theory/partes.js'
import EscaleraMapa, { ControlesMapa } from '../EscaleraMapa.jsx'
import { ponerLinea } from '../Silueta.jsx'
import { usePartes } from '../usePartes.js'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'

/**
 * Paso `tuMapa` (S61 «Tu mapa», P5.1): una canción que se arma con sus partes (theory/forma.js). Suena un compás de cada cuatro, para recorrerla.
 *  - objetivo { tipo: 'arreglar', rondas: [{ idea, pide: 'llega' | 'vuelve', desde: [[parte, bloques]], sol, bien, explicacion }] }: vale cualquier
 *    mapa que lo resuelva (`fallaMapa`). PUNTÚA, con dos intentos.
 *  - { tipo: 'libre', instruccion, desde, tituloBien, mensaje }: el tuyo, de dos minutos o más; se guarda en el dispositivo. No puntúa.
 */
export default function TuMapaEjercicio(props) {
  const Modo = { arreglar: Arreglar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** El mapa de paseo: un compás de cada bloque. */
function usePaseo(mapa) {
  const linea = useRef(null)
  usePreparar(AGREGAR.map((id) => () => parteDe({ id })))
  const suena = usePartes(
    (i) => pedazo(mapa, i, { compases: 1, igual: true }),
    (i, x) => ponerLinea(linea, i === null ? null : (i + x) / total(mapa)),
  )
  return { ...suena, linea }
}

/** La escalera, sus controles y el play. */
function Mesa({ mapa, cual, paseo, onElegir, onCambio, estado }) {
  return (
    <>
      <EscaleraMapa
        mapa={mapa}
        cual={estado ? null : cual}
        estado={estado}
        linea={paseo.linea}
        onElegir={(i) => {
          if (!estado) onElegir(i)
          paseo.tocar(antesDe(mapa, i))
        }}
      />
      <ControlesMapa mapa={estado ? null : mapa} cual={cual} onCambio={onCambio} sonando={paseo.sonando} onPlay={paseo.alternar} />
    </>
  )
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [{ mapa, cual, movido }, setPuesto] = useState({ mapa: rondas[0].desde, cual: 0 })
  const paseo = usePaseo(mapa)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: Boolean(movido),
    ayuda: 'Toca una parte y cámbiala',
    falla: ({ pide }) => fallaMapa(pide, mapa),
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Una forma de arreglarla:', x.explicacion],
    resolver: ({ sol }) => {
      paseo.parar()
      setPuesto({ mapa: sol, cual: 0 })
    },
    pasar: ({ desde }) => {
      paseo.parar()
      setPuesto({ mapa: desde, cual: 0 })
    },
  })
  return (
    <div className="flex flex-col gap-3" data-tu-mapa-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <Mesa
        mapa={mapa}
        cual={cual}
        paseo={paseo}
        estado={resultado === 'rojo' ? 'mal' : resultado}
        onElegir={(i) => setPuesto({ mapa, cual: i, movido })}
        onCambio={(m, i) => {
          limpiar()
          setPuesto({ mapa: m, cual: i, movido: true })
        }}
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [{ mapa, cual }, setPuesto] = useState(() => ({ mapa: leerMapa() ?? objetivo.desde, cual: 0 }))
  const paseo = usePaseo(mapa)
  const falta = fallaMapa('tuya', mapa)
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: Boolean(falta),
      ayuda: falta,
      feedback: falta ? null : { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje },
      onClick: siguiente,
    })
  }, [falta, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-tu-mapa-paso={falta ? 'falta' : 'listo'}>
      <Instruccion texto={objetivo.instruccion} />
      <Mesa
        mapa={mapa}
        cual={cual}
        paseo={paseo}
        onElegir={(i) => setPuesto({ mapa, cual: i })}
        onCambio={(m, i) => {
          guardarMapa(m)
          setPuesto({ mapa: m, cual: i })
        }}
      />
    </div>
  )
}
