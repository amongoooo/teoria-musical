import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../../audio/canales.js'
import { textoHz } from '../../audio/efectos.js'
import { ajustarOndas } from '../../audio/ondas.js'
import { acentoLeccion } from '../../content/index.js'
import { ACORDES_DUO, LEAD_DUO, LINEA_DUO, MODOS_DUO, PAD, PAREJA, RANGO_LEAD, RANGO_PAD, conLead, conPad, fallaFrente, fallaIgualarPad, loopDuo, loopPad, ondasCanto, quePad, textoPad } from '../../theory/duo.js'
import { Check } from '../../ui/Iconos.jsx'
import DibujoDuo from '../DibujoDuo.jsx'
import Perilla from '../Perilla.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const TODOS = Object.keys(ACORDES_DUO)
const UNA_RONDA = [{}]

/**
 * Paso `duo` (S35 «Fondo y frente», P3.10): los acordes de un pad como olas y, encima, la línea de un lead.
 *  - objetivo { tipo: 'papeles', instruccion, tituloBien, mensaje }: los dos suenan y se calla uno. No puntúa.
 *  - { tipo: 'explorar', instruccion, pad, zonas: [{ nombre }] (los de `quePad`), tituloBien, mensaje }: dos puntos, «Entra» (con su
 *    brillo) y «Se va». No puntúa.
 *  - { tipo: 'igualar', instruccion, rondas: [{ pad, inicial, explicacion }] } (S7): «Original · El tuyo». PUNTÚA.
 *  - { tipo: 'frente', instruccion, pad, lead, solucion: { pad, lead }, avisos, tituloBien, tituloMal, explicacion }: el brillo de cada
 *    uno. PUNTÚA.
 */
export default function DuoEjercicio(props) {
  const Modo = { papeles: Papeles, explorar: Explorar, igualar: Igualar, frente: Frente }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

const Caja = ({ children }) => <div className="relative rounded-3xl border border-zinc-200 bg-white p-3">{children}</div>

/** El pad (solo, o con su lead) en bucle. Lo que ya suena sigue al brillo; entrar e irse, desde el siguiente acorde. */
function useDuo(pad, lead, alCuadro) {
  const ondas = useRef(null)
  ondas.current ??= { pad: conPad(pad), lead: lead && ondasCanto(LINEA_DUO, MODOS_DUO, lead) }
  const bucle = useBucleOnda(() => (lead ? loopDuo(ondas.current.pad, ondas.current.lead) : loopPad(ondas.current.pad, { nombres: PAREJA })), {}, alCuadro)
  const { a, r, corte } = pad
  const suyo = lead?.corte
  useEffect(() => {
    const nueva = conPad({ a, r, corte })
    Object.assign(ondas.current.pad, nueva)
    ajustarOndas(nueva, 'acordes')
  }, [a, r, corte])
  useEffect(() => {
    if (!suyo) return
    const nueva = conLead({ corte: suyo })
    ondas.current.lead.forEach((o) => (o.filtro = nueva.filtro))
    // Sin tocar su vibrato.
    ajustarOndas({ ...nueva, lfo: {} }, 'melodia')
  }, [suyo])
  return bucle
}

const SUENA = { fondo: ['acordes'], frente: ['melodia'], dos: null }
const PAPELES = [['Pad', 'fondo'], ['Lead', 'frente'], ['Los dos', 'dos']]
const ONDAS_LEAD = ondasCanto(LINEA_DUO, MODOS_DUO)

function Papeles({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const [papel, setPapel] = useState('dos')
  const [oidas, contar] = useOidas(3, 2500)
  const { sonando, alternar, empezar, donde } = useDuo(PAD, LEAD_DUO, (dt) => contar(dt, (i) => PAPELES[i][1] === papel))
  useEffect(() => {
    if (!sonando) return
    soloCanales(SUENA[papel])
    return () => soloCanales(null)
  }, [sonando, papel])
  const listo = useListo({ oidas, total: 3, primero: 'Dale a Reproducir', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-duo={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <Segmentado
        nombre="Qué suena"
        columnas={3}
        opciones={PAPELES.map(([texto, id], i) => [
          id,
          <span key={id} className="flex items-center justify-center gap-1" data-oida={oidas.includes(i) || undefined}>
            {oidas.includes(i) && <Check className="size-4 shrink-0 text-bien-tinta" />}
            {texto}
          </span>,
          id,
        ])}
        elegido={papel}
        onElegir={(x) => {
          setPapel(x)
          empezar()
        }}
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <DibujoDuo pad={PAD} lead={LEAD_QUIETO} nombres={TODOS} color={acentoLeccion(leccionId)} calla={{ fondo: 'lead', frente: 'pad' }[papel]} donde={donde} />
      </Caja>
    </div>
  )
}
const LEAD_QUIETO = { corte: LEAD_DUO.corte, ondas: ONDAS_LEAD }

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [pad, setPad] = useState({ ...PAD, ...objetivo.pad })
  const [oidas, contar] = useOidas(zonas.length, 3200)
  const { sonando, alternar, empezar, donde } = useDuo(pad, null, (dt) => contar(dt, (i) => zonas[i].nombre === quePad(pad)))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y arrastra los puntos', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-duo={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <DibujoDuo
          pad={pad}
          nombres={PAREJA}
          color={acentoLeccion(leccionId)}
          donde={donde}
          onPad={(n) => {
            setPad({ ...pad, ...n })
            empezar()
          }}
        />
      </Caja>
    </div>
  )
}

const COMO_ES = {
  aEntra: ['El original entra más rápido.', '«Entra», a la izquierda.'],
  aPega: ['El original entra más despacio.', '«Entra», a la derecha.'],
  rLargo: ['El original se va antes.', '«Se va», a la izquierda.'],
  rCorto: ['El original se queda más tiempo.', '«Se va», a la derecha.'],
  cMas: ['El original es más oscuro.', 'Baja el punto «Entra».'],
  cMenos: ['El original es más claro.', 'Sube el punto «Entra».'],
}

function Igualar({ paso, leccionId, ...visor }) {
  const { rondas, instruccion } = paso.objetivo
  const [tuyo, setTuyo] = useState(rondas[0].inicial)
  const [original, setOriginal] = useState(true)
  const [oidos, setOidos] = useState({ original: false, tuyo: false })
  const tiempo = useRef(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oidos.original && oidos.tuyo,
    ayuda: oidos.original ? 'Ahora escucha el tuyo' : 'Escucha el original',
    falla: (x) => fallaIgualarPad(tuyo, x.pad),
    aviso: (f) => COMO_ES[f],
    respuesta: (res, x) => [`${res === 'bien' ? '¡Igual! ' : ''}El original ${textoPad(x.pad)}.`, x.explicacion],
    resolver: (x) => setTuyo(x.pad),
    pasar: (x) => {
      setTuyo(x.inicial)
      setOriginal(true)
      setOidos({ original: false, tuyo: false })
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const { sonando, alternar, empezar, donde } = useDuo(suenaOriginal ? ronda.pad : tuyo, null, (dt) => {
    tiempo.current += dt
    // Un cambio de acorde entero.
    if (tiempo.current < 3000) return
    const cual = suenaOriginal ? 'original' : 'tuyo'
    setOidos((o) => (o[cual] ? o : { ...o, [cual]: true }))
  })
  return (
    <div className="flex flex-col gap-4" data-igualar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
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
          tiempo.current = 0
          setOriginal(si)
          empezar()
        }}
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <DibujoDuo
          pad={tuyo}
          nombres={PAREJA}
          color={colorDe(resultado, acentoLeccion(leccionId))}
          donde={suenaOriginal ? undefined : donde}
          onPad={
            resultado || suenaOriginal
              ? undefined
              : (n) => {
                  setTuyo({ ...tuyo, ...n })
                  limpiar()
                }
          }
        />
        {suenaOriginal && <span className="pointer-events-none absolute inset-2 grid place-items-center rounded-2xl bg-white text-xl font-bold text-zinc-600">Escucha el original</span>}
      </Caja>
    </div>
  )
}

const enLog = (x, [a, b]) => Math.log(x / a) / Math.log(b / a)
const deLog = (p, [a, b]) => a * (b / a) ** p

function Frente({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [pad, setPad] = useState({ ...PAD, ...objetivo.pad })
  const [corte, setCorte] = useState(objetivo.lead.corte)
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchalos',
    falla: () => fallaFrente(pad, { corte }),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setPad({ ...pad, ...objetivo.solucion.pad })
      setCorte(objetivo.solucion.lead.corte)
    },
  })
  const { sonando, alternar, empezar, donde } = useDuo(pad, { ...LEAD_DUO, corte }, (dt) => {
    tiempo.current += dt
    if (tiempo.current > 2500) setOido(true)
  })
  const color = colorDe(resultado, acentoLeccion(leccionId))
  const cambiar = (f) =>
    resultado
      ? undefined
      : (p) => {
          f(p)
          limpiar()
          empezar()
        }
  return (
    <div className="flex flex-col gap-4" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <Caja>
        <DibujoDuo pad={pad} lead={{ corte, ondas: ONDAS_LEAD }} nombres={TODOS} color={color} donde={donde} />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Perilla id="brillo-pad" etiqueta="Brillo del pad" color={color} paso={0.02} valor={enLog(pad.corte, RANGO_PAD.corte)} texto={textoHz(pad.corte)} onCambio={cambiar((p) => setPad({ ...pad, corte: deLog(p, RANGO_PAD.corte) }))} />
          <Perilla id="brillo-lead" etiqueta="Brillo del lead" color={color} paso={0.02} valor={enLog(corte, RANGO_LEAD)} texto={textoHz(corte)} onCambio={cambiar((p) => setCorte(deLog(p, RANGO_LEAD)))} />
        </div>
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
