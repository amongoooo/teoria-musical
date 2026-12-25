import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { loopTabla, lugaresMal, ondaRecorre, posEn } from '../../theory/tabla.js'
import { claro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import DibujoTabla, { Hoja, nombreHoja } from '../DibujoTabla.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import { Instruccion, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const UNA_RONDA = [{}]

/**
 * Paso `hojas` (S30, P3.7): las hojas de una tabla, que se recorre sola de la primera a la última y de regreso.
 *  - objetivo { tipo: 'ordenar', instruccion, hojas, meta, pista, tituloBien, tituloMal, explicacion } («Ordena las hojas»): tocar dos las
 *    cambia de lugar. PUNTÚA: el primer error marca en oro las que no van ahí.
 *  - { tipo: 'armar', instruccion, hojas (para elegir), cuantas, tituloBien, mensaje } («Arma la tuya»). No puntúa.
 */
export default function HojasEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'armar' ? Armar : Ordenar
  return <Modo {...props} />
}

/** El loop que recorre esas hojas. Otras hojas: la nota vuelve a empezar. */
function useRecorre(hojas, alCuadro) {
  const onda = ondaRecorre(hojas)
  const bucle = useBucleOnda((o) => loopTabla('quieta', o), onda, alCuadro)
  const clave = hojas.join()
  const antes = useRef(clave)
  const { sonando, alternar, empezar, vivo } = bucle
  useEffect(() => {
    if (antes.current === clave) return
    antes.current = clave
    if (!sonando) return
    alternar()
    empezar()
  }, [clave, sonando, alternar, empezar])
  return {
    ...bucle,
    onda,
    enVivo: () => {
      const n = vivo()
      return n ? posEn(onda, n.x, n.dura) : null
    },
  }
}

function Ordenar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [tuyas, setTuyas] = useState(objetivo.hojas)
  const [toma, setToma] = useState(null)
  const [mal, setMal] = useState([])
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { onda, enVivo, sonando, alternar } = useRecorre(tuyas, (dt) => {
    tiempo.current += dt
    if (tiempo.current > 1800) setOido(true)
  })
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchala',
    falla: () => {
      const no = lugaresMal(tuyas, objetivo.meta)
      setMal(no)
      return no.length ? `${no.length}` : null
    },
    aviso: (n) => [`${n} no van ahí.`, objetivo.pista],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => setTuyas(objetivo.meta),
  })
  const tocar = (i) => {
    if (toma === null) return setToma(i)
    setToma(null)
    if (toma === i) return
    setTuyas(tuyas.map((x, j) => (j === i ? tuyas[toma] : j === toma ? tuyas[i] : x)))
    setMal([])
    limpiar()
  }
  const color = colorDe(resultado, acentoLeccion(leccionId))
  return (
    <div className="flex flex-col gap-4" data-hojas={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-orden={tuyas.join()}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Las hojas, de la primera a la última">
        {tuyas.map((id, i) => {
          const enOro = !resultado && mal.includes(i)
          return (
            <Pulsable
              key={id}
              layout
              data-hoja={id}
              data-mal={enOro || undefined}
              disabled={Boolean(resultado)}
              aria-pressed={toma === i}
              aria-label={`Lugar ${i + 1}: ${nombreHoja(id)}`}
              onClick={() => tocar(i)}
              className={`flex min-h-24 flex-col items-center gap-1 rounded-2xl border-2 px-1 py-1.5 ${enOro ? 'border-fijate bg-fijate-suave' : toma === i ? 'border-zinc-900 bg-zinc-100' : toma !== null ? 'border-dashed border-zinc-400 bg-white' : 'border-zinc-200 bg-white'}`}
              style={resultado ? { borderColor: tinta(color), background: claro(color) } : undefined}
            >
              <span className="font-dato text-sm text-zinc-600">{i + 1}</span>
              <Hoja id={id} color={color} className="h-auto w-full" />
              <span className="text-center text-xs leading-tight font-semibold text-zinc-700">{nombreHoja(id)}</span>
            </Pulsable>
          )
        })}
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="rounded-3xl border border-zinc-200 bg-white p-3">
        <DibujoTabla tabla={onda.tabla} vivo={enVivo} color={color} />
      </div>
    </div>
  )
}

function Armar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { cuantas = 3 } = objetivo
  const [tuyas, setTuyas] = useState([])
  const [oida, setOida] = useState(false)
  const tiempo = useRef(0)
  const llena = tuyas.length === cuantas
  const { onda, enVivo, sonando, alternar, empezar } = useRecorre(tuyas.length > 1 ? tuyas : [tuyas[0] ?? 'seno', tuyas[0] ?? 'seno'], (dt) => {
    // Un recorrido de ida.
    if (llena && (tiempo.current += dt) > 2200) setOida(true)
  })
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !oida,
      ayuda: oida ? null : llena ? 'Escúchala completa' : `Elige ${cuantas} hojas (${tuyas.length}/${cuantas})`,
      feedback: oida ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [oida, llena, tuyas.length, cuantas, objetivo, setAccion, siguiente])
  const tocar = (id) => {
    if (tuyas.includes(id)) return setTuyas(tuyas.filter((x) => x !== id))
    if (llena) return
    setTuyas([...tuyas, id])
    if (!sonando) empezar(ondaRecorre(tuyas.length ? [...tuyas, id] : [id, id]))
  }
  const color = acentoLeccion(leccionId)
  return (
    <div className="flex flex-col gap-4" data-hojas={oida ? 'listo' : 'jugando'} data-orden={tuyas.join()}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Hojas para elegir">
        {objetivo.hojas.map((id) => {
          const i = tuyas.indexOf(id)
          return (
            <Pulsable
              key={id}
              data-hoja={id}
              aria-pressed={i >= 0}
              aria-disabled={(llena && i < 0) || undefined}
              aria-label={`${nombreHoja(id)}${i >= 0 ? `, hoja ${i + 1}` : ''}`}
              onClick={() => tocar(id)}
              className={`relative flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 px-1 py-1 ${i >= 0 ? '' : 'border-zinc-200 bg-white'} ${llena && i < 0 ? 'opacity-50' : ''}`}
              style={i >= 0 ? { borderColor: tinta(color), background: claro(color) } : undefined}
            >
              <Hoja id={id} color={color} className="h-auto w-full max-w-16" />
              <span className="text-center text-xs leading-tight font-semibold text-zinc-700">{nombreHoja(id)}</span>
              {i >= 0 && <span className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-zinc-900 font-dato text-sm text-white">{i + 1}</span>}
            </Pulsable>
          )
        })}
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="rounded-3xl border border-zinc-200 bg-white p-3">
        <DibujoTabla tabla={onda.tabla} vivo={enVivo} color={color} />
      </div>
    </div>
  )
}
