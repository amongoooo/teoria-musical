import { useEffect, useState } from 'react'
import { guardarRearmonia, leerColor, leerEspera, leerRearmonia, leerSeptimas, leerVoces } from '../../progress/armonia.js'
import { notaDesdeMidi } from '../../theory/notas.js'
import { LIBRES, acordeDe, alturaMel, cifra, fallaRearmoniza, tonicaDe } from '../../theory/rearmoniza.js'
import { GENEROS_TOQUE, TOQUES, fraseToque } from '../../theory/toques.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { useMotivo } from '../Motivo.jsx'
import OtroAcorde from '../OtroAcorde.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `otroAcorde` (R17 «Otro acorde abajo», A3.5): cuatro compases con una melodía quieta; el acorde de cada uno sube y baja por la escala.
 *  - objetivo { tipo: 'arreglar', rondas: [{ idea, t: 'C' | 'G', mel: [renglón] × 4, desde: [grado] × 4, fijos?: [c], asi, bien, explicacion, es? | pide?: 'cabe' | 'familia' }] }:
 *    PUNTÚA. Con `es`, de oído («Original · El tuyo»); si no, vale cualquiera que cumpla (`fallaRearmoniza`).
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: el tuyo, con el loop que guardaste en Armonía 3; se oye en los tres géneros y se guarda (progress/armonia.js). No puntúa.
 */
export default function OtroAcordeEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'libre' ? Libre : Rondar
  return <Modo {...props} />
}

const AVISOS = {
  oido: (n) => [n > 1 ? `${n} todavía no.` : 'Uno todavía no.', 'Compara el **bajo** en los de oro: ¿el original va más arriba o más abajo?'],
  roza: (n) => [n > 1 ? `${n} rozan.` : 'Uno roza.', 'En los de oro, la melodía queda **medio tono arriba** de una nota del acorde.'],
  familia: () => ['Ya hacen otro trabajo.', 'En los de oro cambió la letra: busca **la de antes**.'],
  igual: () => ['Los de oro siguen igual.', 'Cámbialos por uno con **su misma letra**.'],
}
const frase = (t, mel, ac, toque, nueve) => fraseToque({ toque, acordes: ac.map((g) => acordeDe(t, g, nueve)), mel: mel.map((d) => notaDesdeMidi(alturaMel(t, d))) })

function Rondar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [ac, setAc] = useState(rondas[0].desde)
  const [otro, setOtro] = useState(false)
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const { idea, t, mel, desde, es, fijos } = rondas[i]
  const vista = otro ? (es ?? desde) : ac
  const suena = useMotivo(frase(t, mel, vista, TOQUES.llano))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: 'Sube o baja un acorde',
    falla: (y) => {
      const f = fallaRearmoniza(y, ac)
      setOtro(false)
      setOro(f?.en ?? [])
      return f
    },
    aviso: (f) => [...AVISOS[f.que](f.en.length), true],
    respuesta: (res, y) => [res === 'bien' ? y.bien : es ? 'Eran estos.' : 'Una salida: óyela.', y.explicacion, true],
    resolver: (y) => {
      const asi = y.es ?? y.asi
      setCorregidos([0, 1, 2, 3].filter((c) => asi[c] !== ac[c]))
      setOro([])
      setAc(asi)
    },
    pasar: (y) => {
      suena.parar()
      setI((k) => k + 1)
      setAc(y.desde)
      setOtro(false)
      setCambio(false)
      setOro([])
      setCorregidos([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-otro-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, es ? 'Original' : 'Antes', 'antes'],
              [false, es ? 'El tuyo' : 'Ahora', 'ahora'],
            ]}
            elegido={otro}
            onElegir={(x) => {
              setOtro(x)
              suena.empezar()
            }}
          />
        </div>
      </div>
      <OtroAcorde
        t={t}
        mel={mel}
        ac={vista}
        va={suena.va}
        fijos={fijos}
        quieto={otro}
        tapado={otro && Boolean(es) && !resultado}
        oro={oro}
        estado={resultado}
        corregidos={corregidos}
        onPoner={(c, g) => {
          setAc((l) => l.map((x, k) => (k === c ? g : x)))
          setCambio(true)
          setOro((l) => l.filter((x) => x !== c))
          limpiar()
        }}
        onSoltar={suena.empezar}
      />
    </div>
  )
}

/** El loop que quedó guardado en Armonía 3, el más nuevo primero. */
const suLoop = () => (leerVoces() ?? leerEspera() ?? leerColor() ?? leerSeptimas())?.loop ?? 'noche'
const nuevo = (loop) => ({ loop, ac: LIBRES[loop].grados })

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previo] = useState(leerRearmonia)
  const [x, setX] = useState(() => previo ?? nuevo(suLoop()))
  const [tuyo, setTuyo] = useState(Boolean(previo))
  const [genero, setGenero] = useState('lofi')
  const t = tonicaDe(x.loop)
  const { grados, mel } = LIBRES[x.loop]
  const suena = useMotivo(frase(t, mel, x.ac, TOQUES[genero], true))
  useEffect(() => {
    if (tuyo) guardarRearmonia(x)
  }, [tuyo, x])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tuyo,
      ayuda: tuyo ? null : 'Cambia un acorde por lo menos',
      feedback: tuyo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [tuyo, objetivo, setAccion, siguiente])
  const ids = Object.keys(LIBRES)
  return (
    <div className="flex flex-col gap-2" data-otro-paso={tuyo ? 'listo' : 'jugando'}>
      <Segmentado nombre="Género" columnas={3} opciones={GENEROS_TOQUE.map((id) => [id, TOQUES[id].nombre, id])} elegido={genero} onElegir={(id) => (setGenero(id), suena.empezar())} />
      <div className="flex items-center justify-between gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <Pulsable
          onClick={() => {
            setX(nuevo(ids[(ids.indexOf(x.loop) + 1) % ids.length]))
            setTuyo(false)
            suena.empezar()
          }}
          data-otro-loop
          className="min-h-12 shrink-0 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-900"
        >
          Otro loop
        </Pulsable>
      </div>
      <p className="font-dato text-base leading-5 text-zinc-600" data-era>
        Era {grados.map((g) => cifra(t, g, true)).join(' · ')}
      </p>
      <OtroAcorde
        t={t}
        mel={mel}
        ac={x.ac}
        va={suena.va}
        nueves
        onPoner={(c, g) => {
          setX((y) => ({ ...y, ac: y.ac.map((z, k) => (k === c ? g : z)) }))
          setTuyo(true)
        }}
        onSoltar={suena.empezar}
      />
    </div>
  )
}
