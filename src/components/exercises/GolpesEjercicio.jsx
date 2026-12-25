import { useEffect, useState } from 'react'
import { mapa as unMapa } from '../../theory/buses.js'
import { EN_ESCENA } from '../../theory/mezcla.js'
import { KIT, enZonaKit, fallaIgual, fallaKit, textoGolpe } from '../../theory/kit.js'
import Golpes from '../Golpes.jsx'
import { Fader } from '../Mapa.jsx'
import { useKit } from '../useMezcla.js'
import CasillasZona from './CasillasZona.jsx'
import { ANTES_AHORA, Controles, marcar, sinNegritas } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const OIR_ZONA = 1100
const ORIGINAL_TUYA = [
  [false, 'Original', 'original'],
  [true, 'La tuya', 'tuya'],
]

/**
 * Paso `golpes` (S48 «Los golpes», P4.3): el bombo, la caja y los hats de un compás; de lado la cola, hacia arriba el golpe.
 *  - objetivo { tipo: 'explorar', instruccion, kit, zonas: [{ nombre, id, golpe: [de, a], cola: [de, a] }], tituloBien, mensaje }. No puntúa.
 *  - { tipo: 'arreglar', rondas: [{ idea, bpm, desde, sol, quien, bien, explicacion }] }: «Antes · Ahora», con todo el beat. PUNTÚA
 *    (theory/kit.js → `fallaKit`).
 *  - { tipo: 'igualar', instruccion, rondas: [{ id, meta, desde, explicacion }] }: «Original · La tuya», solo la batería. PUNTÚA.
 *  - { tipo: 'libre', instruccion, kit, sube, tituloBien, mensaje }: con el volumen del elegido; lo que se encima, en oro, sin detenerte.
 */
export default function GolpesEjercicio(props) {
  const Modo = { explorar: Explorar, arreglar: Arreglar, igualar: Igualar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** Cómo va el elegido, en números. */
const Lectura = ({ id, forma }) => (
  <p className="flex min-h-6 items-baseline justify-between gap-2 text-base font-semibold text-zinc-800">
    {EN_ESCENA[id].nombre}
    <span className="font-dato font-medium tabular-nums text-zinc-600" data-lectura>
      {forma ? textoGolpe(forma) : '?'}
    </span>
  </p>
)

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [kit, setKit] = useState(objetivo.kit)
  const [elegido, setElegido] = useState('bombo')
  const [oidas, contar] = useOidas(zonas.length, OIR_ZONA)
  const { sonando, alternar, empezar, donde } = useKit(kit, { cual: KIT }, (dt) => contar(dt, (i) => enZonaKit(kit, zonas[i])))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Arrastra un punto', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-golpes-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} columnas={3} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Golpes
        kit={kit}
        donde={donde}
        elegido={elegido}
        onElegir={setElegido}
        onMover={(id, forma) => {
          setKit((k) => ({ ...k, [id]: forma }))
          empezar()
        }}
      />
      <Lectura id={elegido} forma={kit[elegido]} />
    </div>
  )
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [kit, setKit] = useState(rondas[0].desde)
  const [elegido, setElegido] = useState(rondas[0].quien[0])
  const [ahora, setAhora] = useState(true)
  const [oido, setOido] = useState(false)
  const [movido, setMovido] = useState(false)
  const [mal, setMal] = useState(null)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && movido,
    ayuda: oido ? 'Arrastra un punto' : 'Escúchalo primero',
    falla: (x) => {
      const f = fallaKit(kit, x.bpm)
      setAhora(true)
      setMal(f)
      if (f) setElegido(f.ids[0])
      return f && f.texto
    },
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Así queda.', x.explicacion],
    resolver: (x) => setKit(x.sol),
    pasar: (x) => {
      parar()
      setKit(x.desde)
      setElegido(x.quien[0])
      setAhora(true)
      setOido(false)
      setMovido(false)
      setMal(null)
    },
  })
  const vista = ahora ? kit : ronda.desde
  const { sonando, alternar, empezar, parar, donde } = useKit(vista, { bpm: ronda.bpm }, () => oido || setOido(true))
  const marcas = !ahora ? {} : resultado ? marcar(ronda.quien, resultado === 'bien' ? 'bien' : 'mal') : aviso ? marcar(mal?.ids, 'oro') : {}
  return (
    <div className="flex flex-col gap-3" data-golpes-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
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
      <Golpes
        kit={vista}
        bpm={ronda.bpm}
        donde={donde}
        elegido={elegido}
        onElegir={setElegido}
        marcas={marcas}
        pisa={Boolean(ahora && aviso && mal?.pisa)}
        onMover={
          resultado || !ahora
            ? undefined
            : (id, forma) => {
                setKit((k) => ({ ...k, [id]: forma }))
                setMovido(true)
                setMal(null)
                limpiar()
                empezar()
              }
        }
      />
      <Lectura id={elegido} forma={vista[elegido]} />
    </div>
  )
}

function Igualar({ paso, ...visor }) {
  const { objetivo } = paso
  const { rondas } = objetivo
  const [kit, setKit] = useState(rondas[0].desde)
  const [mia, setMia] = useState(false)
  const [oida, setOida] = useState(false)
  const [movido, setMovido] = useState(false)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oida && movido,
    ayuda: oida ? 'Ahora mueve la tuya' : 'Escucha la original',
    falla: (x) => {
      setMia(true)
      return fallaIgual(kit[x.id], x.meta)
    },
    aviso: (texto) => ['Casi.', texto],
    respuesta: (res, x) => [res === 'bien' ? '¡Suenan igual!' : 'Era así.', x.explicacion],
    resolver: (x) => setKit((k) => ({ ...k, [x.id]: x.meta })),
    pasar: (x) => {
      parar()
      setKit(x.desde)
      setMia(false)
      setOida(false)
      setMovido(false)
    },
  })
  const vista = mia ? kit : { ...kit, [ronda.id]: ronda.meta }
  const { sonando, alternar, empezar, parar, donde } = useKit(vista, { cual: KIT }, () => mia || oida || setOida(true))
  return (
    <div className="flex flex-col gap-3" data-golpes-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={objetivo.instruccion} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={ORIGINAL_TUYA}
        elegido={mia}
        onElegir={(si) => {
          setMia(si)
          empezar()
        }}
      />
      <Golpes
        kit={vista}
        donde={donde}
        mueve={ronda.id}
        elegido={ronda.id}
        tapado={!mia && !resultado}
        marcas={mia ? marcar([ronda.id], resultado ? (resultado === 'bien' ? 'bien' : 'mal') : aviso ? 'oro' : undefined) : {}}
        onMover={
          resultado || !mia
            ? undefined
            : (id, forma) => {
                setKit((k) => ({ ...k, [id]: forma }))
                setMovido(true)
                limpiar()
                empezar()
              }
        }
      />
      <Lectura id={ronda.id} forma={mia || resultado ? vista[ronda.id] : null} />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [kit, setKit] = useState(objetivo.kit)
  const [mapa, setMapa] = useState(() => unMapa({ sube: objetivo.sube }))
  const [elegido, setElegido] = useState('bombo')
  const [movidos, setMovidos] = useState([])
  const { sonando, alternar, empezar, donde } = useKit(kit, { mapa })
  const faltan = KIT.filter((id) => !movidos.includes(id))
  const mal = faltan.length ? null : fallaKit(kit)
  const ayuda = faltan.length ? `Dale forma a ${EN_ESCENA[faltan[0]].el.toLowerCase()}` : mal && sinNegritas(mal.texto)
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: faltan.length > 0,
      ayuda,
      feedback: ayuda ? null : { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje },
      onClick: siguiente,
    })
  }, [faltan.length, ayuda, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-golpes-paso="libre">
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Golpes
        kit={kit}
        donde={donde}
        elegido={elegido}
        onElegir={setElegido}
        marcas={marcar(mal?.ids, 'oro')}
        pisa={Boolean(mal?.pisa)}
        onMover={(id, forma) => {
          setKit((k) => ({ ...k, [id]: forma }))
          setMovidos((l) => (l.includes(id) ? l : [...l, id]))
          empezar()
        }}
      />
      <Lectura id={elegido} forma={kit[elegido]} />
      <Fader
        id={elegido}
        nombre={EN_ESCENA[elegido].nombre}
        valor={mapa.sube[elegido]}
        max={10}
        onCambio={(db) => {
          setMapa((m) => ({ ...m, sube: { ...m.sube, [elegido]: db } }))
          empezar()
        }}
      />
    </div>
  )
}
