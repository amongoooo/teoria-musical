import { useEffect, useState } from 'react'
import { CADENA, EFECTOS_VOZ, NORMAL, avisoCadena, conCadena, fallaCadena, fallaDe, muestrasToma } from '../../theory/voz.js'
import Cadena, { OndaVoz } from '../Cadena.jsx'
import Perilla from '../Perilla.jsx'
import { useVoz } from '../useMezcla.js'
import { ANTES_AHORA, Controles, marcar, sinNegritas } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import OrdenLanzar from './OrdenLanzar.jsx'
import OrdenMaster from './OrdenMaster.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

/** Lo que hay que oír de cada efecto (ms): media frase. */
const OIR_UNO = 1800
/** Los que tienen que quedar prendidos en «Tu cadena». */
const PRENDIDOS = 3
const SOLA_BEAT = [
  [false, 'Sola', 'sola'],
  [true, 'Con beat', 'beat'],
]

/**
 * Paso `cadena` (S50 «La cadena», P4.4): los efectos de la voz, en fila (theory/voz.js).
 *  - objetivo { tipo: 'prender', instruccion, voz, tituloBien, mensaje }: tocar un efecto deja solo ese. No puntúa.
 *  - { tipo: 'ordenar', rondas: [{ idea, que, desde: [ids], bien, explicacion }] }: «Antes · Ahora» al mismo volumen. PUNTÚA, y vale
 *    cualquier orden en el que ya no se oiga ningún problema (se mide lo que suena: `fallaCadena`). `que` = 'soplo' | 'eses' | 'pausa'.
 *  - { tipo: 'master', rondas: [{ idea, desde, bien, explicacion }] }: la cadena del máster (P4.7, OrdenMaster.jsx). PUNTÚA.
 *  - { tipo: 'lanzar', rondas: [{ idea, desde, bien, explicacion }] }: los pasos para publicar, en orden (P4.8, OrdenLanzar.jsx); con tipo 'arreglos', qué se arregla primero (P5.5). PUNTÚA.
 *  - { tipo: 'libre', instruccion, orden, tituloBien, mensaje }: con su beat y cuánto de cada uno; lo que falla, en oro, sin detenerte.
 */
export default function CadenaEjercicio(props) {
  const Modo = { prender: Prender, ordenar: Ordenar, libre: Libre, master: OrdenMaster, lanzar: OrdenLanzar, arreglos: OrdenLanzar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

function Prender({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [uno, setUno] = useState(null)
  const [oidas, contar] = useOidas(CADENA.length, OIR_UNO)
  const { sonando, alternar, empezar, donde, datos } = useVoz({ ...objetivo.voz, orden: uno ? [uno] : [] }, { beat: false }, (dt) => contar(dt, (i) => CADENA[i] === uno))
  const listo = useListo({ oidas, total: CADENA.length, primero: 'Prende un efecto', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-cadena-paso={listo ? 'listo' : 'prender'}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Cadena
        orden={CADENA}
        elegido={uno}
        apagados={CADENA.filter((id) => id !== uno)}
        oidos={oidas.map((i) => CADENA[i])}
        onTocar={(id) => {
          setUno(id === uno ? null : id)
          empezar()
        }}
      />
      <OndaVoz datos={datos} donde={donde} />
      <Dice id={uno} vacio="Así entra al micrófono." />
    </div>
  )
}

/** Lo que hace el efecto elegido. */
function Dice({ id, vacio }) {
  return (
    <p className="min-h-12 text-base leading-snug text-zinc-700" aria-live="polite" data-dice>
      {id ? EFECTOS_VOZ[id].hace : vacio}
    </p>
  )
}

function Ordenar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [orden, setOrden] = useState(rondas[0].desde)
  const [ahora, setAhora] = useState(true)
  const [oido, setOido] = useState(false)
  const [movido, setMovido] = useState(false)
  const [mal, setMal] = useState(null)
  const [tocado, setTocado] = useState(null)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && movido,
    ayuda: oido ? 'Arrastra un efecto a otro lugar' : 'Escúchala primero',
    falla: ({ que }) => {
      const f = fallaCadena(muestrasToma(conCadena(orden)), que)
      setAhora(true)
      setTocado(null)
      setMal(f)
      return f && (f.id === que ? f.texto : `Eso ya quedó, pero apareció otra cosa. ${f.texto}`)
    },
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Así queda.', x.explicacion],
    resolver: () => setOrden(CADENA),
    pasar: ({ desde }) => {
      parar()
      setOrden(desde)
      setAhora(true)
      setOido(false)
      setMovido(false)
      setMal(null)
      setTocado(null)
    },
  })
  const vista = ahora ? orden : ronda.desde
  const { sonando, alternar, empezar, parar, donde, datos } = useVoz(conCadena(vista), { beat: false }, () => oido || setOido(true))
  const suya = fallaDe(ronda.que)
  const marca = !ahora ? null : resultado ? (resultado === 'bien' ? 'bien' : 'mal') : aviso ? 'oro' : null
  // En oro, dónde se oye; quién lo causa, solo si es un problema nuevo (si no, sería la respuesta).
  const quien = marca === 'oro' ? (mal?.id === ronda.que ? [] : mal?.ids) : suya.ids
  return (
    <div className="flex flex-col gap-3" data-cadena-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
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
      <Cadena
        orden={vista}
        elegido={tocado}
        onTocar={(id) => setTocado(id === tocado ? null : id)}
        marcas={marca ? marcar(quien, marca) : {}}
        onOrden={
          resultado || !ahora
            ? undefined
            : (nuevo) => {
                setOrden(nuevo)
                setMovido(true)
                setMal(null)
                limpiar()
                empezar()
              }
        }
      />
      <OndaVoz datos={datos} donde={donde} zonas={(marca === 'oro' ? mal : suya)?.donde} marca={marca} />
      {tocado && !aviso && !resultado && <Dice id={tocado} />}
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [orden, setOrden] = useState(objetivo.orden)
  const [cuanto, setCuanto] = useState(Object.fromEntries(CADENA.map((id) => [id, 0])))
  const [elegido, setElegido] = useState(objetivo.orden[0])
  const [beat, setBeat] = useState(true)
  const { sonando, alternar, empezar, donde, datos } = useVoz(conCadena(orden, cuanto), { beat })
  const prendidos = CADENA.filter((id) => cuanto[id] > 0)
  const listo = prendidos.length >= PRENDIDOS
  const mal = listo && datos ? avisoCadena(datos) : null
  const ayuda = listo ? mal && sinNegritas(mal.texto) : `Prende al menos ${PRENDIDOS} (${prendidos.length}/${PRENDIDOS})`
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda,
      feedback: listo && !ayuda ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, objetivo, setAccion, siguiente])
  const poner = (id, v) => {
    setCuanto((c) => ({ ...c, [id]: v }))
    empezar()
  }
  return (
    <div className="flex flex-col gap-3" data-cadena-paso="libre">
      <Instruccion texto={objetivo.instruccion} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={SOLA_BEAT}
        elegido={beat}
        onElegir={(si) => {
          setBeat(si)
          empezar()
        }}
      />
      <Cadena
        orden={orden}
        elegido={elegido}
        apagados={CADENA.filter((id) => !cuanto[id])}
        marcas={mal ? marcar(mal.ids.filter((id) => cuanto[id] > 0), 'oro') : {}}
        onOrden={(nuevo) => {
          setOrden(nuevo)
          empezar()
        }}
        onTocar={(id) => {
          // Tocar uno apagado lo prende; uno prendido, solo lo elige.
          setElegido(id)
          if (!cuanto[id]) poner(id, NORMAL)
        }}
      />
      <OndaVoz datos={datos} donde={donde} zonas={mal?.donde} marca={mal ? 'oro' : null} />
      <div className="flex min-h-12 items-center justify-between gap-3">
        <p className="min-w-0 flex-1 text-base leading-snug text-zinc-700" data-dice>
          {EFECTOS_VOZ[elegido].hace}
        </p>
        <Perilla etiqueta={EFECTOS_VOZ[elegido].nombre} id="cuanto" valor={cuanto[elegido]} onCambio={(v) => poner(elegido, v)} debajo />
      </div>
    </div>
  )
}
