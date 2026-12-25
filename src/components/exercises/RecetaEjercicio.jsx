import { useRef, useState } from 'react'
import { ajustarOndas } from '../../audio/ondas.js'
import { acentoLeccion } from '../../content/index.js'
import { PIANO_FM, conReceta, fallaReceta, loopFm, veces } from '../../theory/fm.js'
import { claro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import DibujoFm from '../DibujoFm.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const PARTES = [
  { id: 'cuerpo', nombre: 'Cuerpo', queda: 'lo que se queda', opciones: [1, 2, 3.5] },
  { id: 'golpe', nombre: 'Golpe', queda: 'lo primero que se oye', opciones: [0, 7, 14] },
]
/** La cantidad con la que se dibuja cada una. */
const CANT = { cuerpo: 0.29, golpe: 0.22 }
const texto = (r) => (r ? veces(r) : 'Nada')

/**
 * Paso `receta` (S32 «Cuerpo y golpe», P3.8): un sonido hecho con dos parejas de FM.
 *  - objetivo { tipo: 'explorar', instruccion, zonas: [{ nombre, cuerpo, golpe }], tituloBien, mensaje }: el piano eléctrico por partes; cada
 *    una se prende y se apaga. No puntúa.
 *  - { tipo: 'adivinar', instruccion, rondas: [{ meta: { cuerpo, golpe }, titulo, explicacion }] }: la proporción de cada una, de oído
 *    (golpe 0 = nada), con «Original · El tuyo». PUNTÚA.
 */
export default function RecetaEjercicio(props) {
  return props.paso.objetivo.tipo === 'adivinar' ? <Adivinar {...props} /> : <Explorar {...props} />
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const color = acentoLeccion(leccionId)
  const [prende, setPrende] = useState({ cuerpo: true, golpe: true })
  const [oidas, contar] = useOidas(zonas.length, 1600)
  const ondaDe = (p) => conReceta(PIANO_FM, { nCuerpo: p.cuerpo ? 1 : 0, nGolpe: p.golpe ? 0.5 : 0 })
  const { sonando, alternar, empezar } = useBucleOnda((o) => loopFm('piano', o), ondaDe(prende), (dt) => contar(dt, (i) => PARTES.every(({ id }) => zonas[i][id] === prende[id])))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-receta-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <div className="grid grid-cols-2 gap-3">
        {PARTES.map(({ id, nombre }) => {
          const si = prende[id]
          return (
            <Pulsable
              key={id}
              data-parte-fm={id}
              aria-pressed={si}
              aria-label={`${nombre}, ${veces(PIANO_FM[id])}`}
              onClick={() => {
                const nuevo = { ...prende, [id]: !si }
                setPrende(nuevo)
                ajustarOndas(ondaDe(nuevo))
                empezar(ondaDe(nuevo))
              }}
              className="flex flex-col gap-2 rounded-3xl border-2 bg-white p-3 text-left transition-colors duration-200"
              style={{ borderColor: si ? tinta(color) : 'var(--color-zinc-200)' }}
            >
              <span className="flex items-center justify-between gap-2">
                <span className={`text-lg font-bold ${si ? 'text-zinc-900' : 'text-zinc-600'}`}>{nombre}</span>
                <span className="relative h-7 w-12 rounded-full transition-colors duration-200" style={{ background: si ? color : 'var(--color-zinc-300)' }} aria-hidden>
                  <span className="absolute top-1 size-5 rounded-full bg-blanco transition-[left] duration-200" style={{ left: si ? 24 : 4 }} />
                </span>
              </span>
              <span className="block transition-opacity duration-200" style={{ opacity: si ? 1 : 0.35 }}>
                <DibujoFm r={PIANO_FM[id]} cant={CANT[id]} color={color} chica />
              </span>
              <span className="font-dato text-base text-zinc-600">{veces(PIANO_FM[id])}</span>
            </Pulsable>
          )
        })}
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const VACIA = { cuerpo: null, golpe: null }
const ondaDe = ({ cuerpo, golpe }) => conReceta({ cuerpo: cuerpo ?? 1, golpe: golpe ?? 0 }, { nCuerpo: cuerpo === null ? 0 : 1 })
const AVISOS = {
  cuerpo: ['El golpe ya está.', 'Ahora oye lo que **se queda sonando**: ¿llena, hueca o de metal?'],
  golpe: ['El cuerpo ya está.', 'Fíjate en el **principio** de cada nota: ¿hay golpecito? ¿Qué tan agudo es?'],
  dos: ['Todavía no.', 'Empieza por el **cuerpo**: es lo que se queda sonando.'],
}

function Adivinar({ paso, leccionId, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [mia, setMia] = useState(VACIA)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [mal, setMal] = useState(null)
  const tiempo = useRef(0)
  const llena = PARTES.every(({ id }) => mia[id] !== null)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && llena,
    ayuda: oido ? 'Elige un cuerpo y un golpe' : 'Escucha el original',
    falla: (x) => {
      const f = fallaReceta(mia, x.meta)
      setMal(f)
      return f
    },
    aviso: (f) => AVISOS[f],
    respuesta: (res, x) => [res === 'bien' ? `¡${x.titulo}!` : `${x.titulo}: ${texto(x.meta.cuerpo)} ${x.meta.golpe ? `y ${texto(x.meta.golpe)}` : 'sin golpe'}.`, x.explicacion],
    resolver: (x) => setMia(x.meta),
    pasar: () => {
      setMia(VACIA)
      setMal(null)
      setOriginal(true)
      setOido(false)
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const { sonando, alternar, empezar } = useBucleOnda((o) => loopFm('receta', o), ondaDe(suenaOriginal ? ronda.meta : mia), (dt) => {
    if (suenaOriginal && (tiempo.current += dt) > 1800) setOido(true)
  })
  const poner = (receta) => {
    ajustarOndas(ondaDe(receta))
    empezar(ondaDe(receta))
  }
  const acento = acentoLeccion(leccionId)
  const color = colorDe(resultado, acento)
  return (
    <div className="flex flex-col gap-4" data-receta-paso={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={instruccion} />
      <Segmentado
        nombre="Qué suena"
        disabled={Boolean(resultado)}
        opciones={[
          [true, 'Original', 'original'],
          [false, 'El tuyo', 'tuyo'],
        ]}
        elegido={suenaOriginal}
        onElegir={(si) => {
          setOriginal(si)
          poner(si ? ronda.meta : mia)
        }}
      />
      {PARTES.map(({ id, nombre, queda, opciones }) => (
        <section key={id} aria-label={nombre} className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">
            {nombre} <span className="text-base font-medium text-zinc-600">{queda}</span>
          </h2>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label={nombre}>
            {opciones.map((v) => {
              const elegida = mia[id] === v
              const enOro = elegida && !resultado && aviso && (mal === id || mal === 'dos')
              return (
                <Pulsable
                  key={v}
                  data-receta={`${id}-${v}`}
                  data-mal={enOro || undefined}
                  aria-pressed={elegida}
                  disabled={Boolean(resultado)}
                  onClick={() => {
                    const nueva = { ...mia, [id]: v }
                    setMia(nueva)
                    setMal(null)
                    limpiar()
                    if (!suenaOriginal) poner(nueva)
                  }}
                  className={`min-h-14 rounded-2xl border-2 font-dato text-lg font-medium transition-colors duration-200 ${enOro ? 'border-fijate bg-fijate-suave text-zinc-900' : elegida ? 'border-zinc-900 bg-white text-zinc-900' : 'border-zinc-200 bg-white text-zinc-700'}`}
                  style={resultado && elegida ? { borderColor: tinta(color), background: claro(color), color: tinta(color) } : undefined}
                >
                  {texto(v)}
                </Pulsable>
              )
            })}
          </div>
        </section>
      ))}
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
