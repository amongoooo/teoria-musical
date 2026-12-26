import { useEffect, useRef, useState } from 'react'
import { SEIS, EN_ESCENA, enSitio, falla, lejosDe } from '../../theory/mezcla.js'
import { GOLPES_VOCES, fallaVoces } from '../../theory/voz.js'
import Pulsable from '../../ui/Pulsable.jsx'
import Escenario from '../Escenario.jsx'
import { useMezcla, useVoces } from '../useMezcla.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useOidas } from './useZonas.js'

/** Lo que hay que quedarse en una zona (ms) y lo que hay que oír antes de comprobar. */
const OIR_ZONA = 900
const OIR = 2000
/** Las lecciones en las que se dijo «suena igual en los dos lados» (sin audífonos): las preguntas de lados se saltan. */
const sinLados = new Set()

const dentro = (v, r) => !r || (v >= r[0] && v <= r[1])
const enZona = (m, z) => dentro(m[z.id][0], z.x) && dentro(m[z.id][1], z.y)
export const marcar = (ids, marca) => Object.fromEntries((ids ?? []).map((id) => [id, marca]))
export const sinNegritas = (t) => t.replaceAll('**', '')

/**
 * Paso `escenario` (S45 «El escenario», P4.1): los sonidos en un lugar; de lado a lado, el paneo; hacia ti, el volumen.
 *  - objetivo { tipo: 'explorar', instruccion, mezcla, zonas: [{ nombre, id, x: [de, a], y: [de, a] }], tituloBien, mensaje }. Con
 *    `audifonos: { boton, titulo, texto }`, un botón para decir que suena igual en los dos lados: esa lección ya no pregunta por lados.
 *  - { tipo: 'construir', orden, entra: { id: [x, y] }, tituloBien, mensaje }: el escenario vacío; entran de uno en uno. No puntúa.
 *    Con `voces` (P4.4, theory/voz.js → VOCES), las que entran son la voz, sus dobles y los adlibs.
 *  - { tipo: 'arreglar', instruccion, rondas: [{ idea, desde, abrir, explicacion }] }: «Antes · Ahora». PUNTÚA; no hay una sola
 *    respuesta: basta con que nada tape, se pierda o se ladee (theory/mezcla.js → `falla`).
 *  - { tipo: 'donde', instruccion, rondas: [{ mueve, meta, desde, explicacion }], sinAudifonos: [título, texto] }: poner un sonido donde
 *    sonaba, con «Original · El tuyo». PUNTÚA.
 *  - { tipo: 'libre', instruccion, mezcla, tituloBien, mensaje }: a tu gusto; lo que falla, en oro, sin detenerte.
 */
export default function EscenarioEjercicio(props) {
  const Modo = { explorar: Explorar, construir: Construir, arreglar: Arreglar, donde: Donde, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas, audifonos } = objetivo
  const [mezcla, setMezcla] = useState(objetivo.mezcla)
  const [igual, setIgual] = useState(false)
  const [oidas, contar] = useOidas(zonas.length, OIR_ZONA)
  const { sonando, alternar, empezar, donde } = useMezcla(mezcla, (dt) => contar(dt, (i) => enZona(mezcla, zonas[i])))
  const listo = igual || oidas.length === zonas.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Busca cada lugar (${oidas.length}/${zonas.length})` : 'Escucha y arrastra',
      feedback: igual ? { tipo: 'mal', titulo: audifonos.titulo, texto: audifonos.texto } : listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, igual, oidas.length, zonas.length, audifonos, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-escena="explorar">
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <div className="flex flex-wrap items-center gap-2">
        <BotonBucle sonando={sonando} onClick={alternar} />
        {audifonos && (
          <Pulsable
            data-igual
            aria-pressed={igual}
            onClick={() => {
              const si = !igual
              setIgual(si)
              if (si) sinLados.add(leccionId)
              else sinLados.delete(leccionId)
            }}
            className={`min-h-12 rounded-2xl border px-4 text-base font-medium transition-colors duration-200 ${igual ? 'border-fijate bg-fijate-suave text-fijate-tinta' : 'border-zinc-200 bg-white text-zinc-700'}`}
          >
            {audifonos.boton}
          </Pulsable>
        )}
      </div>
      <Escenario
        mezcla={mezcla}
        donde={donde}
        barra={!audifonos}
        onMover={(id, v) => {
          setMezcla((m) => ({ ...m, [id]: v }))
          empezar()
        }}
      />
    </div>
  )
}

function Construir({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { entra, orden = SEIS } = objetivo
  const [mezcla, setMezcla] = useState({ [orden[0]]: entra[orden[0]] })
  const { voces } = objetivo
  // El mismo todo el paso.
  const [useSuyo] = useState(() => (voces ? useVoces : useMezcla))
  const { sonando, alternar, empezar, donde } = useSuyo(mezcla, voces ?? undefined)
  const n = Object.keys(mezcla).length
  const todos = n === orden.length
  const mal = voces ? fallaVoces(mezcla) : falla(mezcla, { entrando: !todos })
  const ayuda = mal && sinNegritas(mal.texto)
  useEffect(() => {
    const nuevo = orden[n]
    setAccion({
      label: 'Continuar',
      avanza: todos,
      disabled: Boolean(ayuda),
      ayuda,
      flotante: !ayuda && !todos,
      feedback: todos && !ayuda ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: todos ? siguiente : () => setMezcla((m) => ({ ...m, [nuevo]: entra[nuevo] })),
    })
  }, [ayuda, todos, n, orden, entra, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-escena="construir" data-entraron={n}>
      <Rondas total={orden.length} actual={n - 1} hecha={todos && !mal} />
      <Instruccion texto={`Entra **${EN_ESCENA[orden[n - 1]].el.toLowerCase()}**`} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Escenario
        mezcla={mezcla}
        donde={donde}
        barra={todos && !voces}
        golpes={voces ? GOLPES_VOCES : undefined}
        marcas={marcar(mal?.ids, 'oro')}
        onMover={(id, v) => {
          setMezcla((m) => ({ ...m, [id]: v }))
          empezar()
        }}
      />
    </div>
  )
}

export const ANTES_AHORA = [
  [false, 'Antes', 'antes'],
  [true, 'Ahora', 'ahora'],
]
const ORIGINAL_TUYO = [
  [false, 'Original', 'original'],
  [true, 'El tuyo', 'tuyo'],
]

/** Reproducir y qué suena, en una fila. */
export function Controles({ sonando, alternar, opciones, elegido, onElegir }) {
  return (
    <div className="flex items-center gap-2">
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="min-w-0 flex-1">
        <Segmentado nombre="Qué suena" opciones={opciones} elegido={elegido} onElegir={onElegir} />
      </div>
    </div>
  )
}

function Arreglar({ paso, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [mezcla, setMezcla] = useState(rondas[0].desde)
  const [ahora, setAhora] = useState(true)
  const [oido, setOido] = useState(false)
  const [mal, setMal] = useState([])
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido,
    ayuda: 'Escucha y arrastra',
    falla: ({ abrir }) => {
      const f = falla(mezcla, { abrir })
      setAhora(true)
      setMal(f?.ids ?? [])
      return f && f.texto
    },
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => (res === 'bien' ? [x.bien, x.explicacion] : ['Una forma de arreglarla:', x.explicacion]),
    resolver: () => setMezcla(enSitio()),
    pasar: ({ desde }) => {
      setMezcla(desde)
      setMal([])
      setAhora(true)
    },
  })
  const vista = ahora ? mezcla : ronda.desde
  const { sonando, alternar, empezar, donde } = useMezcla(vista, () => oido || setOido(true))
  return (
    <div className="flex flex-col gap-3" data-escena={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea ?? instruccion} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={ANTES_AHORA}
        elegido={ahora}
        onElegir={(si) => {
          setAhora(si)
          empezar()
        }}
      />
      <Escenario
        mezcla={vista}
        donde={donde}
        marcas={ahora ? marcar(mal, resultado === 'rojo' ? 'mal' : aviso ? 'oro' : null) : {}}
        onMover={
          resultado
            ? undefined
            : (id, v) => {
                setMezcla((m) => ({ ...m, [id]: v }))
                setAhora(true)
                setMal([])
                limpiar()
                empezar()
              }
        }
      />
    </div>
  )
}

function Donde(props) {
  const { leccionId, paso, setAccion, siguiente } = props
  const { sinAudifonos } = paso.objetivo
  const [salta, setSalta] = useState(sinLados.has(leccionId))
  useEffect(() => {
    if (salta) setAccion({ label: 'Continuar', avanza: true, flotante: true, onClick: siguiente })
  }, [salta, setAccion, siguiente])
  if (!salta) return <Buscar {...props} />
  return (
    <div className="flex flex-col items-start gap-4 rounded-3xl border border-zinc-200 bg-white p-5" data-escena="sin-audifonos">
      <Instruccion texto={sinAudifonos[0]} />
      <p className="text-base leading-relaxed text-zinc-600">{sinAudifonos[1]}</p>
      <Pulsable
        data-ya-tengo
        onClick={() => {
          sinLados.delete(leccionId)
          setSalta(false)
        }}
        className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-800"
      >
        Ya los traigo
      </Pulsable>
    </div>
  )
}

function Buscar({ paso, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [tuyo, setTuyo] = useState(rondas[0].desde)
  const [mio, setMio] = useState(false)
  const [movido, setMovido] = useState(false)
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && movido,
    ayuda: oido ? 'Ahora arrástralo' : 'Escucha el Original',
    falla: ({ mueve, meta }) => {
      setMio(true)
      return lejosDe(tuyo[mueve], meta)
    },
    aviso: (texto) => ['Cerca, pero no.', texto],
    respuesta: (res, x) => [res === 'bien' ? '¡Ahí mismo!' : 'Estaba aquí.', x.explicacion],
    resolver: ({ desde, mueve, meta }) => setTuyo({ ...desde, [mueve]: meta }),
    pasar: ({ desde }) => {
      setTuyo(desde)
      setMio(false)
      setMovido(false)
      setOido(false)
      tiempo.current = 0
    },
  })
  const original = !mio
  const suena = original ? { ...ronda.desde, [ronda.mueve]: ronda.meta } : tuyo
  const [oyendo, setOyendo] = useState(suena)
  // La misma mezcla no vuelve a mandarse en cada dibujo.
  if (JSON.stringify(oyendo) !== JSON.stringify(suena)) setOyendo(suena)
  const { sonando, alternar, empezar, donde } = useMezcla(oyendo, (dt) => {
    if (original && !oido && (tiempo.current += dt) > OIR) setOido(true)
  })
  return (
    <div className="flex flex-col gap-3" data-escena={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={`${instruccion} **${EN_ESCENA[ronda.mueve].el.toLowerCase()}** donde sonaba.`} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={ORIGINAL_TUYO}
        elegido={mio}
        onElegir={(si) => {
          setMio(si)
          empezar()
        }}
      />
      <Escenario
        mezcla={resultado && original ? suena : tuyo}
        mueve={ronda.mueve}
        busca={original && !resultado ? ronda.mueve : undefined}
        barra={false}
        donde={donde}
        marcas={original ? {} : { [ronda.mueve]: resultado === 'bien' ? 'bien' : resultado ? 'mal' : aviso ? 'oro' : undefined }}
        onMover={
          resultado
            ? undefined
            : (id, v) => {
                setTuyo((m) => ({ ...m, [id]: v }))
                setMio(true)
                setMovido(true)
                limpiar()
                empezar()
              }
        }
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [mezcla, setMezcla] = useState(objetivo.mezcla)
  const [movidos, setMovidos] = useState([])
  const { sonando, alternar, empezar, donde } = useMezcla(mezcla)
  const listo = movidos.length === Object.keys(mezcla).length
  const mal = falla(mezcla)
  const ayuda = listo && mal ? sinNegritas(mal.texto) : null
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? ayuda : `Dale un lugar a cada uno (${movidos.length}/${Object.keys(objetivo.mezcla).length})`,
      feedback: listo && !ayuda ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, movidos.length, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-escena="libre">
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Escenario
        mezcla={mezcla}
        donde={donde}
        marcas={listo ? marcar(mal?.ids, 'oro') : {}}
        onMover={(id, v) => {
          setMezcla((m) => ({ ...m, [id]: v }))
          setMovidos((l) => (l.includes(id) ? l : [...l, id]))
          empezar()
        }}
      />
    </div>
  )
}
