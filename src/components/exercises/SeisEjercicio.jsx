import { useEffect, useState } from 'react'
import { LARGO_PALABRA, RETOS, fallaSeis, lugar, movidas, textoLugar } from '../../theory/clima.js'
import { guardarEmocion, leerEmocion } from '../../progress/forma.js'
import { MiniClima } from '../ElClima.jsx'
import LosSeis from '../LosSeis.jsx'
import { useClima } from '../useClima.js'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `seis` (S67 «Los seis», P5.4): seis ajustes con sus botones mientras la frase suena (theory/clima.js).
 *  - objetivo { tipo: 'llegar', rondas: [{ idea, reto: 'nostalgia', bien, explicacion }] }: `reto` = de dónde sale, a dónde hay que llegar y con cuántos
 *    cambios (`RETOS`). PUNTÚA; vale cualquier ajuste que llegue.
 *  - { tipo: 'libre', instruccion, desde: ajuste, tituloBien, mensaje }: tu palabra y tus seis ajustes; se guardan en el dispositivo. No puntúa.
 */
export default function SeisEjercicio(props) {
  const Modo = { llegar: Llegar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

function Llegar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [a, setA] = useState(RETOS[rondas[0].reto].desde)
  const [antes, setAntes] = useState(false)
  const [movido, setMovido] = useState(false)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Dale a Reproducir y cambia algo',
    falla: (x) => fallaSeis(x.reto, a),
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Una forma de llegar:', x.explicacion],
    resolver: (x) => {
      setA({ ...RETOS[x.reto].desde, ...RETOS[x.reto].sol })
      setAntes(false)
    },
    pasar: (x) => {
      clima.parar()
      setA(RETOS[x.reto].desde)
      setAntes(false)
      setMovido(false)
    },
  })
  const { desde, max, fijo } = RETOS[ronda.reto]
  const clima = useClima(antes ? desde : a)
  const van = movidas(a, desde).length
  return (
    <div className="flex flex-col gap-3" data-seis-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Instruccion texto={ronda.idea} />
          {max && (
            <p className={`text-base font-semibold tabular-nums ${van > max ? 'text-fijate-tinta' : 'text-zinc-600'}`} data-cambios={van}>
              Cambios: {van} de {max}
            </p>
          )}
        </div>
        <MiniClima en={lugar(antes ? desde : a)} estado={resultado === 'bien' ? 'bien' : undefined} latido={clima.punto} />
      </div>
      <div className="flex items-center gap-2">
        <BotonBucle sonando={clima.sonando} onClick={clima.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Antes', 'antes'],
              [false, 'El tuyo', 'tuyo'],
            ]}
            elegido={antes}
            onElegir={(si) => {
              setAntes(si)
              clima.tocar()
            }}
          />
        </div>
      </div>
      <LosSeis
        a={a}
        desde={desde}
        fijo={fijo}
        estado={resultado}
        onPoner={
          resultado
            ? undefined
            : (id, v) => {
                setA({ ...a, [id]: v })
                setAntes(false)
                setMovido(true)
                limpiar()
                clima.tocar()
              }
        }
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [{ palabra, a }, setTuyo] = useState(() => {
    const e = leerEmocion()
    return { palabra: e?.palabra ?? '', a: e?.ajuste ?? objetivo.desde }
  })
  const clima = useClima(a)
  const cambiar = (x) => {
    const nuevo = { palabra, a, ...x }
    guardarEmocion({ palabra: nuevo.palabra.trim(), ajuste: nuevo.a })
    setTuyo(nuevo)
  }
  const falta = !palabra.trim() ? 'Escribe tu palabra' : movidas(a, objetivo.desde).length ? null : 'Ahora búscala en los seis'
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: Boolean(falta),
      ayuda: falta,
      feedback: falta ? null : { tipo: 'bien', titulo: objetivo.tituloBien, texto: `Suena **${textoLugar(lugar(a))}**. ${objetivo.mensaje}` },
      onClick: siguiente,
    })
  }, [falta, a, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-seis-paso={falta ? 'falta' : 'listo'}>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <Instruccion texto={objetivo.instruccion} />
        </div>
        <MiniClima en={lugar(a)} latido={clima.punto} />
      </div>
      <div className="flex items-center gap-2">
        <BotonBucle sonando={clima.sonando} onClick={clima.alternar} />
        <input
          value={palabra}
          maxLength={LARGO_PALABRA}
          placeholder="Tu palabra"
          aria-label="Tu palabra"
          autoComplete="off"
          data-tu-palabra
          onChange={(e) => cambiar({ palabra: e.target.value })}
          className="min-h-12 min-w-0 flex-1 rounded-2xl border-2 border-zinc-200 bg-white px-3 text-base font-medium text-zinc-900"
        />
      </div>
      <LosSeis
        a={a}
        desde={objetivo.desde}
        onPoner={(id, v) => {
          cambiar({ a: { ...a, [id]: v } })
          clima.tocar()
        }}
      />
    </div>
  )
}
