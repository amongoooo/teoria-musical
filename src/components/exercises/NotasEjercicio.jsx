import { useState } from 'react'
import { CAUSAS, fallaNotas, notasDe, tramoDe } from '../../theory/proyecto.js'
import Pulsable from '../../ui/Pulsable.jsx'
import LaCinta from '../LaCinta.jsx'
import { useCancion } from '../useCancion.js'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `notas` (S68 «Las notas», P5.5): una canción suena entera, sin ver sus partes; se marca el momento en que algo te saca y se dice qué fue
 * (theory/proyecto.js). PUNTÚA. Al resolver se ven las partes y se compara con la arreglada.
 *  - objetivo { rondas: [{ idea, cancion, sana, fallas: [{ causa, en: [partes], pin }], desde: parte, pista, bien, explicacion }] }
 *    (`desde` = dónde empieza la comparación)
 */
export default function NotasEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [notas, setNotas] = useState([])
  const [cual, setCual] = useState(0)
  const [malas, setMalas] = useState([])
  const [arreglada, setArreglada] = useState(false)
  const faltan = (x) => x.fallas.length - notas.length
  const sinCausa = notas.findIndex((n) => !n.causa)
  const [vuelta, setVuelta] = useState(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: notas.length > 0 && sinCausa < 0 && faltan(rondas[vuelta]) === 0,
    ayuda: !notas.length ? 'Toca «Aquí» cuando lo sientas' : sinCausa >= 0 ? '¿Qué pasó ahí?' : 'Hay otra. Sigue oyendo.',
    falla: (x) => {
      const f = fallaNotas(x, notas)
      setMalas(f?.malas ?? [])
      if (f) setCual(f.malas[0])
      else cancion.parar()
      return f?.texto ?? null
    },
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : x.fallas.length > 1 ? 'Eran estas dos.' : 'Era aquí.', x.explicacion],
    resolver: (x) => {
      cancion.parar()
      setNotas(notasDe(x))
    },
    pasar: () => {
      cancion.parar()
      cancion.ir(0)
      setVuelta(vuelta + 1)
      setNotas([])
      setCual(0)
      setMalas([])
      setArreglada(false)
    },
  })
  const suena = arreglada ? ronda.sana : ronda.cancion
  const cancion = useCancion(suena)
  const cambiar = (i, x) => {
    setNotas(i < notas.length ? notas.map((n, j) => (j === i ? { ...n, ...x } : n)) : [...notas, x])
    setCual(i)
    setMalas(malas.filter((m) => m !== i))
    limpiar()
  }
  const nueva = faltan(ronda) > 0
  const estados = resultado ? Object.fromEntries(notas.map((_, i) => [i, resultado])) : aviso ? Object.fromEntries(malas.map((i) => [i, 'oro'])) : {}
  return (
    <div className="flex flex-col gap-3" data-notas-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <LaCinta
        cancion={suena}
        linea={cancion.linea}
        segundo={cancion.segundo}
        sonando={cancion.sonando}
        onIr={cancion.ir}
        partes={Boolean(resultado)}
        notas={arreglada ? [] : notas}
        elegida={resultado ? null : cual}
        onNota={resultado ? undefined : setCual}
        estados={estados}
      />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={cancion.sonando} onClick={cancion.alternar} />
        {resultado ? (
          <div className="min-w-0 flex-1">
            <Segmentado
              nombre="Qué suena"
              opciones={[
                [false, 'Antes', 'antes'],
                [true, 'Arreglada', 'arreglada'],
              ]}
              elegido={arreglada}
              onElegir={(si) => {
                const otra = si ? ronda.sana : ronda.cancion
                setArreglada(si)
                cancion.tocar(tramoDe(otra, ronda.desde)[0], otra)
              }}
            />
          </div>
        ) : (
          <Pulsable
            onClick={() => cambiar(nueva ? notas.length : cual, { s: cancion.donde() })}
            data-aqui
            className={`min-h-12 min-w-0 flex-1 rounded-2xl px-3 text-lg font-bold ${nueva ? 'bg-produccion-relleno text-blanco' : 'border-2 border-zinc-300 bg-white text-zinc-800'}`}
          >
            {nueva ? 'Aquí' : ronda.fallas.length > 1 ? `Mover la ${cual + 1} aquí` : 'Mover aquí'}
          </Pulsable>
        )}
      </div>
      {!resultado && (
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="¿Qué pasó ahí?">
          {CAUSAS.map((c) => {
            const si = notas[cual]?.causa === c.id
            return (
              <Pulsable
                key={c.id}
                disabled={!notas.length}
                onClick={() => cambiar(cual, { causa: c.id })}
                data-causa={c.id}
                aria-pressed={si}
                className={`min-h-12 rounded-2xl border-2 px-2 text-base font-semibold transition-colors duration-200 ${si ? 'border-zinc-900 bg-zinc-900 text-white' : notas.length ? 'border-zinc-200 bg-white text-zinc-800' : 'border-dashed border-zinc-200 bg-white text-zinc-500'}`}
              >
                {c.nombre}
              </Pulsable>
            )
          })}
        </div>
      )}
    </div>
  )
}
