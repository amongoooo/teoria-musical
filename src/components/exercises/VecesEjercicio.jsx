import { useEffect, useState } from 'react'
import { guardarMotivo, leerMotivo } from '../../progress/melodia.js'
import { ACORDES_MOTIVO, IDEA, VECES, cabe, fallaVeces, otraForma, puesta, quedaBien } from '../../theory/motivo.js'
import Pulsable from '../../ui/Pulsable.jsx'
import CuatroVeces, { ConLinea, Formas, useMotivo } from '../Motivo.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oír cada cambio (ms): un compás casi entero. */
const OIR = 1800

/**
 * Paso `veces` (R7 «Cuatro veces», M3.3): la misma idea en cuatro compases, uno por acorde. A cada compás se le cambia la forma o la altura; el primero no se toca.
 *  - objetivo { tipo: 'explorar', instruccion, desde, tituloBien, mensaje }: acaba al oír los cuatro cambios. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, es, desde, bien, explicacion }] }: «Original · La tuya». PUNTÚA; solo se cambia la forma.
 *  - { tipo: 'arreglar', rondas: [{ idea, pide: 'descansa' | 'idea', acordes?, desde, sol, bien, explicacion }] }: PUNTÚA; vale cualquiera que cumpla (`fallaVeces`).
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: tu idea (progress/melodia.js). No puntúa; una nota en oro solo avisa.
 * `desde`, `es` y `sol` = versiones [{ f: forma, p: escalones }].
 */
export default function VecesEjercicio(props) {
  const Modo = { explorar: Explorar, oido: DeOido, arreglar: Arreglar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

const frase = (idea, veces, acordes = ACORDES_MOTIVO) => ({ compases: veces.map((v) => puesta(idea, v)), acordes, bateria: true })
const cambia = (veces, c, x) => veces.map((v, i) => (i === c ? { ...v, ...x } : v))

/** Lo que comparten los cuatro usos: el compás elegido y cómo se cambia. Si no gira el bucle, se oye el compás que se tocó. */
function useVeces(idea, veces, setVeces, suena, alCambiar, acordes) {
  const [cual, setCual] = useState(1)
  const pon = (c, x) => {
    if (!c) return
    const v = { ...veces[c], ...x }
    if (!cabe(idea, v)) return
    const l = cambia(veces, c, x)
    setVeces(l)
    alCambiar?.()
    if (!suena.enBucle()) suena.tocar(c, true, frase(idea, l, acordes))
  }
  return {
    cual,
    setCual,
    mover: (c, p) => pon(c, { p }),
    formar: (f) => pon(cual, { f }),
    puede: (n) => cual > 0 && cabe(idea, { ...veces[cual], p: veces[cual].p + n }),
  }
}

/** Más arriba · Más abajo, junto al play. */
const Flechas = ({ veces, m }) => (
  <div className="ml-auto flex gap-2">
    {[['Subir', 1], ['Bajar', -1]].map(([nombre, n]) => (
      <Pulsable key={n} disabled={!m.puede(n)} onClick={() => m.mover(m.cual, veces[m.cual].p + n)} className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-3 text-base font-semibold text-zinc-800 disabled:opacity-40">
        {nombre}
      </Pulsable>
    ))}
  </div>
)

const CAMBIOS = [
  ['La moví', (v) => v.p !== 0],
  ['La volteé', (v) => v.f === 'volteada'],
  ['Otro final', (v) => v.f === 'final'],
  ['Más corta', (v) => v.f === 'corta'],
]

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [veces, setVeces] = useState(objetivo.desde)
  const [oidas, contar] = useOidas(CAMBIOS.length, OIR)
  const suena = useMotivo(frase(IDEA, veces), (dt, c) => c && contar(dt, (i) => CAMBIOS[i][1](veces[c])))
  const m = useVeces(IDEA, veces, setVeces, suena)
  const listo = useListo({ oidas, total: CAMBIOS.length, primero: 'Cámbiale algo y óyelo', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-veces-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <Flechas veces={veces} m={m} />
      </div>
      <ConLinea linea={suena.linea}>
        <CuatroVeces idea={IDEA} veces={veces} acordes={ACORDES_MOTIVO} elegido={m.cual} onElegir={m.setCual} onMover={m.mover} suena={suena.va} />
      </ConLinea>
      <Formas idea={IDEA} elegida={veces[m.cual].f} onElegir={m.cual ? m.formar : undefined} />
      <CasillasZona zonas={CAMBIOS.map(([nombre]) => ({ nombre }))} oidas={oidas} columnas={2} />
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i0, setI0] = useState(0)
  const [veces, setVeces] = useState(rondas[0].desde)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const suena = useMotivo(frase(IDEA, original ? rondas[i0].es : veces), (_, c) => original && c === 3 && setOido(true))
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido,
    ayuda: 'Oye la original completa',
    falla: (x) => {
      const c = otraForma(veces, x.es)
      setOro(c)
      return c.length ? c : null
    },
    aviso: (c) => [c.length === 1 ? 'Falta un compás.' : `Faltan ${c.length} compases.`, 'En oro, donde la original **tiene otra forma**. Compárala con el primer compás.'],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Era así:', x.explicacion],
    resolver: ({ es }) => {
      setCorregidos(otraForma(veces, es))
      setOro([])
      setVeces(es)
      setOriginal(false)
    },
    pasar: ({ desde }) => {
      suena.parar()
      setI0((i) => i + 1)
      setVeces(desde)
      setOriginal(true)
      setOido(false)
      setOro([])
      setCorregidos([])
      m.setCual(1)
    },
  })
  const m = useVeces(IDEA, veces, setVeces, suena, () => {
    if (!suena.enBucle()) setOriginal(false)
    setOro((l) => l.filter((c) => c !== m.cual))
    limpiar()
  })
  return (
    <div className="flex flex-col gap-3" data-veces-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Original', 'original'],
              [false, 'La tuya', 'tuya'],
            ]}
            elegido={original}
            onElegir={(x) => {
              setOriginal(x)
              suena.empezar()
            }}
          />
        </div>
      </div>
      <ConLinea linea={suena.linea}>
        <CuatroVeces idea={IDEA} veces={veces} acordes={ACORDES_MOTIVO} elegido={m.cual} onElegir={resultado ? undefined : m.setCual} suena={suena.va} oro={oro} estado={resultado} corregidos={corregidos} />
      </ConLinea>
      <Formas idea={IDEA} elegida={veces[m.cual].f} onElegir={resultado || !m.cual ? undefined : m.formar} />
    </div>
  )
}

const AVISOS = {
  perdida: ['Todavía no se reconoce.', 'Que la idea vuelva **por lo menos una vez**, igual o con otro final.'],
  copia: ['Ahora todas son iguales.', 'Cámbiale la forma **a una**.'],
  descansa: ['Casi.', 'En oro, la última nota **no es de su acorde**. Súbela o bájala.'],
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [veces, setVeces] = useState(rondas[0].desde)
  const [acordes, setAcordes] = useState(rondas[0].acordes ?? ACORDES_MOTIVO)
  const [movido, setMovido] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const suena = useMotivo(frase(IDEA, veces, acordes))
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Óyela y cámbiale algo',
    falla: (x) => {
      const f = fallaVeces(x, veces)
      setOro(f?.c ?? [])
      return f
    },
    aviso: ({ que }) => AVISOS[que],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Una salida:', x.explicacion],
    resolver: ({ sol }) => {
      setCorregidos(sol.flatMap((v, c) => (v.f !== veces[c].f || v.p !== veces[c].p ? [c] : [])))
      setOro([])
      setVeces(sol)
    },
    pasar: (x) => {
      suena.parar()
      setVeces(x.desde)
      setAcordes(x.acordes ?? ACORDES_MOTIVO)
      setMovido(false)
      setOro([])
      setCorregidos([])
      m.setCual(1)
    },
  })
  const m = useVeces(IDEA, veces, setVeces, suena, () => {
    setMovido(true)
    setOro([])
    limpiar()
  }, acordes)
  return (
    <div className="flex flex-col gap-3" data-veces-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        {!resultado && <Flechas veces={veces} m={m} />}
      </div>
      <ConLinea linea={suena.linea}>
        <CuatroVeces
          idea={IDEA}
          veces={veces}
          acordes={acordes}
          elegido={m.cual}
          onElegir={resultado ? undefined : m.setCual}
          onMover={resultado ? undefined : m.mover}
          suena={suena.va}
          oro={oro}
          avisa={(c) => aviso?.que === 'descansa' && oro.includes(c)}
          estado={resultado}
          corregidos={corregidos}
        />
      </ConLinea>
      {ronda.pide === 'idea' && <Formas idea={IDEA} elegida={veces[m.cual].f} onElegir={resultado || !m.cual ? undefined : m.formar} />}
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [{ idea, veces: previas }] = useState(() => leerMotivo() ?? { idea: IDEA, veces: null })
  const [veces, setVeces] = useState(previas ?? VECES)
  const [tuya, setTuya] = useState(Boolean(previas))
  const suena = useMotivo(frase(idea, veces))
  const m = useVeces(idea, veces, setVeces, suena, () => setTuya(true))
  useEffect(() => {
    if (tuya) guardarMotivo({ idea, veces })
  }, [tuya, idea, veces])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tuya,
      ayuda: tuya ? null : 'Cámbiale algo a una',
      feedback: tuya ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [tuya, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-veces-paso={tuya ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <Flechas veces={veces} m={m} />
      </div>
      <ConLinea linea={suena.linea}>
        <CuatroVeces idea={idea} veces={veces} acordes={ACORDES_MOTIVO} elegido={m.cual} onElegir={m.setCual} onMover={m.mover} suena={suena.va} avisa={(c) => !quedaBien(puesta(idea, veces[c]), ACORDES_MOTIVO[c])} />
      </ConLinea>
      <Formas idea={idea} elegida={veces[m.cual].f} onElegir={m.cual ? m.formar : undefined} />
    </div>
  )
}
