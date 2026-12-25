import { useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { DONDE, SUYO, conSigno, enCinta, fallaEntrar, notaA } from '../../theory/afinar.js'
import { COMPAS } from '../../theory/samples.js'
import MapaAfinar, { TiraLargo, cabeEn } from '../MapaAfinar.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useBufer } from './useBufer.js'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const UNA_RONDA = [{}]
const SIN_MOVER = { semis: 0, bpm: SUYO }
const PROPORCION = { proporcion: true }
const Caja = ({ children }) => <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">{children}</div>
export const MODOS = [
  ['cinta', 'Cinta', 'cinta'],
  ['estirar', 'Estirar', 'estirar'],
]

/**
 * Paso `afinar` (S41 «Nota y largo», P3.12): un mapa; de lado el tempo, hacia arriba la nota.
 *  - objetivo { tipo: 'explorar', instruccion, modo: 'cinta' | 'estirar', disco, zonas: [{ nombre, es: clave de DONDE }], tituloBien,
 *    mensaje }: el sample solo, en bucle. No puntúa.
 *  - { tipo: 'llegar', instruccion, disco, modo, elige, alto, meta: { semis, bpm }, avisos: { lejos, nota, tempo, ambos }, tituloBien,
 *    tituloMal, explicacion }: sobre un beat en tu nota y a tu tempo. `elige` = botones Cinta · Estirar. PUNTÚA.
 */
export default function AfinarEjercicio(props) {
  return props.paso.objetivo.tipo === 'llegar' ? <Llegar {...props} /> : <Explorar {...props} />
}

export function Lectura({ semis, bpm }) {
  return (
    <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
      <span>
        Nota <span className="font-dato font-medium text-zinc-900" data-semis>{conSigno(semis)}</span>
      </span>
      <span>
        Tempo <span className="font-dato font-medium text-zinc-900" data-tempo>{Math.round(bpm)}</span>
      </span>
    </p>
  )
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas, disco, modo } = objetivo
  const color = acentoLeccion(leccionId)
  const [punto, setPunto] = useState(SIN_MOVER)
  const [oidas, contar] = useOidas(zonas.length, 1300)
  const antes = useRef(performance.now())
  const segundo = useRef(null)
  const { sonando, alternar } = useBufer(
    { id: 'cambio', disco, ...punto },
    (s) => {
      const ya = performance.now()
      if (s !== null && s >= 0) contar(Math.min(100, ya - antes.current), (i) => DONDE[zonas[i].es](punto))
      antes.current = ya
      segundo.current = s
    },
    PROPORCION,
  )
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y arrastra el punto', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-afinar={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <Lectura {...punto} />
        <MapaAfinar {...punto} modo={modo} color={color} onMover={setPunto} />
        <TiraLargo id={disco} dura={(COMPAS * SUYO) / punto.bpm} cabe={cabeEn(6)} color={color} donde={() => segundo.current} />
      </Caja>
    </div>
  )
}

function Llegar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const { disco, meta, alto = 6, elige = false } = objetivo
  const [modo, setModo] = useState(objetivo.modo)
  const [punto, setPunto] = useState(SIN_MOVER)
  const [original, setOriginal] = useState(false)
  const segundo = useRef(null)
  const { resultado, aviso, limpiar, oido, sonando, alternar } = useLlegar({ objetivo, visor, punto, original, segundo, resolver: () => {
    setPunto(modo === 'cinta' && !elige ? { semis: meta.semis, bpm: enCinta(meta.semis) } : meta)
    if (elige) setModo('estirar')
    setOriginal(false)
  } })
  const color = colorDe(resultado, acentoLeccion(leccionId))
  const compas = 240 / meta.bpm
  return (
    <div className="flex flex-col gap-4" data-afinar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-oido={oido || undefined}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Original', 'original'],
              [false, 'En tu beat', 'tuyo'],
            ]}
            elegido={original}
            onElegir={(si) => {
              setOriginal(si)
              if (!sonando) alternar()
            }}
          />
        </div>
      </div>
      <Caja>
        <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
          <span>Tu canción</span>
          <span className="font-dato font-medium text-fijate-tinta">
            {notaA(meta.semis)} menor · {meta.bpm}
          </span>
        </p>
        <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
          <span>El sample, en La menor</span>
          <span className="font-dato font-medium text-zinc-900">
            <span data-semis>{conSigno(punto.semis)}</span> · <span data-tempo>{Math.round(punto.bpm)}</span>
          </span>
        </p>
        {elige && (
          <Segmentado
            nombre="Cómo se cambia"
            disabled={Boolean(resultado)}
            opciones={MODOS}
            elegido={modo}
            onElegir={(m) => {
              setModo(m)
              if (m === 'cinta') setPunto((p) => ({ ...p, bpm: enCinta(p.semis) }))
              limpiar()
            }}
          />
        )}
        <MapaAfinar
          {...punto}
          modo={modo}
          alto={alto}
          color={color}
          linea={acentoLeccion(leccionId)}
          meta={resultado ? meta : null}
          onMover={
            resultado
              ? undefined
              : (p) => {
                  setPunto(p)
                  setOriginal(false)
                  limpiar()
                }
          }
        />
        <TiraLargo id={disco} dura={(COMPAS * SUYO) / (original ? SUYO : punto.bpm)} compas={original ? null : compas} cabe={Math.max(compas, cabeEn(alto))} color={color} donde={() => segundo.current} />
      </Caja>
    </div>
  )
}

function useLlegar({ objetivo, visor, punto, original, segundo, resolver }) {
  const { disco, meta } = objetivo
  const bucle = useBufer(original ? { id: 'cambio', disco } : { id: 'cambio', disco, ...punto, beat: meta.bpm, tono: meta.semis }, (s) => (segundo.current = s), PROPORCION)
  const juicio = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: bucle.oido,
    ayuda: 'Dale a Reproducir y escucha cómo choca',
    falla: () => fallaEntrar(punto, meta),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver,
  })
  return { ...bucle, ...juicio }
}
