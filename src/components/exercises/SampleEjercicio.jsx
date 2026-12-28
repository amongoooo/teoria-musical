import { useEffect, useRef, useState } from 'react'
import { latenciaAudio, pararProgramado, tiempoAudio } from '../../audio/engine.js'
import { tocarPedazo } from '../../audio/pedazos.js'
import { acentoLeccion } from '../../content/index.js'
import { CENTRO, COMPAS, GOLPE_CAJA, PARTES_CANCION, PASO, alGolpe, disco, duraDisco, fallaVuelta, pedazoEn, queInicio } from '../../theory/samples.js'
import { fallaBorde } from '../../theory/archivo.js'
import OndaSample from '../OndaSample.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import Rondas from './Rondas.jsx'
import { useBufer } from './useBufer.js'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const UNA_RONDA = [{}]
/** Lo que suena al tocar la grabación aunque se quite el dedo (s). */
const MINIMO = 0.9

/**
 * Paso `sample` (S38 «Principio y fin», P3.11): la onda de una grabación con su inicio y su final.
 *  - objetivo { tipo: 'tocar', instruccion, zonas: [{ nombre }] (una por parte de «la canción»), tituloBien, mensaje }: donde se apoya el
 *    dedo, suena desde ahí. No puntúa.
 *  - { tipo: 'inicio', instruccion, de, zonas: [{ nombre, es: 'tarde' | 'justo' | 'mocho' }], … }: se arrastra dónde empieza una caja que
 *    va en el 2 y el 4 de un beat. No puntúa.
 *  - { tipo: 'vuelta', instruccion, a, avisos: { corto, largo }, tituloBien, tituloMal, explicacion }: se arrastra el final de un loop hasta
 *    que mida un compás. PUNTÚA.
 *  - { tipo: 'sostener', instruccion, zonas: [{ nombre, cruce: [de, a] }], … }: el centro de una nota se repite; se arrastra cuánto se
 *    funde el final con el principio. No puntúa.
 *  - { tipo: 'bordes', rondas: [{ idea, disco, que: 'final' | 'inicio', desde, sol, avisos, bien, explicacion }] }: dónde empieza o acaba el
 *    archivo que se exporta (P4.8, theory/archivo.js). PUNTÚA.
 */
export default function SampleEjercicio(props) {
  const Modo = { tocar: Tocar, inicio: Inicio, vuelta: Vuelta, sostener: Sostener, bordes: Bordes }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

const Caja = ({ children }) => <div className="rounded-3xl border border-zinc-200 bg-white p-3">{children}</div>

function Tocar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [oidas, setOidas] = useState([])
  const suena = useRef(null)
  const reloj = useRef(null)
  const listo = useListo({ oidas, total: zonas.length, primero: 'Toca la onda en cualquier lugar', objetivo, setAccion, siguiente })
  const fin = duraDisco('cancion')
  const calla = () => {
    clearTimeout(reloj.current)
    suena.current?.callar()
    suena.current = null
  }
  useEffect(() => calla, [])
  return (
    <div className="flex flex-col gap-4" data-sample-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Caja>
        <OndaSample
          id="cancion"
          alto={150}
          color={acentoLeccion(leccionId)}
          donde={() => {
            const s = suena.current
            const t = s && s.t + tiempoAudio() - latenciaAudio() - s.desde
            return s && t < fin && t >= s.t ? t : null
          }}
          onBaja={(t) => {
            calla()
            pararProgramado()
            suena.current = { ...tocarPedazo('cancion', t, fin), t }
            const z = pedazoEn(PARTES_CANCION.slice(0, -1), t)
            setOidas((o) => (o.includes(z) ? o : [...o, z]))
          }}
          onSuelta={() => {
            const s = suena.current
            if (s) reloj.current = setTimeout(calla, Math.max(0, MINIMO - (tiempoAudio() - s.desde)) * 1000)
          }}
        />
      </Caja>
    </div>
  )
}

function Inicio({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [de, setDe] = useState(objetivo.de)
  const [oidas, contar] = useOidas(zonas.length, 1500)
  const antes = useRef(performance.now())
  const segundo = useRef(null)
  const fin = duraDisco('caja')
  const { sonando, alternar } = useBufer({ id: 'corte', disco: 'caja', de, a: fin, pasos: [4, 12], beat: 'sinCaja' }, (s) => {
    const ya = performance.now()
    if (s !== null && s >= 0) contar(Math.min(100, ya - antes.current), (i) => queInicio(de, GOLPE_CAJA) === zonas[i].es)
    antes.current = ya
    segundo.current = s
  })
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y mueve el inicio', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-sample-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <OndaSample
          id="caja"
          region={[de, fin]}
          color={acentoLeccion(leccionId)}
          manijas={[{ id: 'inicio', t: de, nombre: 'Inicio', min: 0, max: GOLPE_CAJA + 0.09 }]}
          onManija={(_, t) => setDe(Math.abs(t - GOLPE_CAJA) < 0.009 ? GOLPE_CAJA : t)}
          donde={() => {
            const s = segundo.current
            if (s === null || s < 4 * PASO) return null
            const t = de + ((s - 4 * PASO) % (8 * PASO))
            return t < fin ? t : null
          }}
        />
      </Caja>
    </div>
  )
}

function Vuelta({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [a, setA] = useState(objetivo.a)
  const segundo = useRef(null)
  const { sonando, oido, alternar } = useBufer({ id: 'vuelta', disco: 'dosCompases', a }, (s) => (segundo.current = s))
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escucha la vuelta',
    falla: () => fallaVuelta(a),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => setA(COMPAS),
  })
  return (
    <div className="flex flex-col gap-4" data-vuelta={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <OndaSample
          id="dosCompases"
          ventana={[0, 4]}
          region={[0, a]}
          color={colorDe(resultado, acentoLeccion(leccionId))}
          manijas={[{ id: 'final', t: a, nombre: 'Final', min: 1.2, max: 3.9 }]}
          onManija={
            resultado
              ? undefined
              : (_, t) => {
                  setA(alGolpe(disco('dosCompases'), t, 0.035))
                  limpiar()
                }
          }
          donde={() => (segundo.current >= 0 ? segundo.current : null)}
        />
      </Caja>
    </div>
  )
}

function Sostener({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [cruce, setCruce] = useState(0)
  const [oidas, contar] = useOidas(zonas.length, 1800)
  const antes = useRef(performance.now())
  const segundo = useRef(null)
  const [de, a] = CENTRO
  const { sonando, alternar } = useBufer({ id: 'sostenida', disco: 'nota', de, a, cruce: Math.round(cruce * 100) / 100 }, (s) => {
    const ya = performance.now()
    if (s !== null && s > a) contar(Math.min(100, ya - antes.current), (i) => cruce >= zonas[i].cruce[0] && cruce <= zonas[i].cruce[1])
    antes.current = ya
    segundo.current = s
  })
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-sample-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} columnas={2} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <OndaSample
          id="nota"
          ventana={[0, 1.6]}
          region={[de, a]}
          cruce={cruce}
          color={acentoLeccion(leccionId)}
          manijas={[{ id: 'cruce', t: a - cruce, nombre: 'Fundido', min: a - 0.4, max: a }]}
          onManija={(_, t) => setCruce(a - t < 0.02 ? 0 : a - t)}
          donde={() => {
            const s = segundo.current
            if (s === null || s < 0) return null
            return s < a ? s : de + ((s - a) % (a - de))
          }}
        />
      </Caja>
    </div>
  )
}

function Bordes({ paso, leccionId, ...visor }) {
  const { rondas } = paso.objetivo
  const [t, setT] = useState(rondas[0].desde)
  const [turno, setTurno] = useState(rondas[0])
  const [oido, setOido] = useState(null)
  const segundo = useRef(null)
  const dura = duraDisco(turno.disco)
  const final = turno.que === 'final'
  const region = final ? [0, t] : [t, dura]
  const { sonando, alternar, empezar } = useBufer({ id: 'disco', disco: turno.disco, de: region[0], a: region[1] }, (s) => {
    segundo.current = s
    if (s > 0.6 && oido !== turno.disco) setOido(turno.disco)
  })
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido === turno.disco,
    ayuda: 'Escucha el archivo',
    falla: (x) => fallaBorde(x.que, t),
    aviso: (f, x) => ['Todavía no.', x.avisos[f]],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Hasta aquí.', x.explicacion],
    resolver: (x) => setT(x.sol),
    pasar: (x) => {
      setTurno(x)
      setT(x.desde)
    },
  })
  return (
    <div className="flex flex-col gap-4" data-bordes={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <OndaSample
          key={turno.disco}
          id={turno.disco}
          region={region}
          color={colorDe(resultado, acentoLeccion(leccionId))}
          manijas={[{ id: turno.que, t, nombre: final ? 'Final' : 'Inicio', min: final ? 1.5 : 0, max: final ? dura : 3 }]}
          onManija={
            resultado
              ? undefined
              : (_, x) => {
                  setT(x)
                  limpiar()
                  empezar()
                }
          }
          donde={() => (segundo.current >= 0 ? region[0] + segundo.current : null)}
        />
      </Caja>
    </div>
  )
}
