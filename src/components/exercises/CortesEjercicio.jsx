import { useRef, useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { tocarPedazo } from '../../audio/pedazos.js'
import { acentoLeccion } from '../../content/index.js'
import { GOLPES, alGolpe, cortesDe, disco, dondeSeparados, duraDisco, fallaCortes, finDe, pedazoEn, quedaronCortes } from '../../theory/samples.js'
import OndaSample from '../OndaSample.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useBufer } from './useBufer.js'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const UNA_RONDA = [{}]
const ID = 'bateria'
const DUR = duraDisco(ID)
/** Lo más juntos que pueden quedar dos cortes (s) y cuántos caben. */
const MINIMO = 0.05
const CABEN = 11

/**
 * Paso `cortes` (S39 «Los cortes», P3.11): la onda de un loop de batería con sus cortes numerados; «Reproducir» toca los pedazos uno por
 * uno, con aire en medio.
 *  - objetivo { tipo: 'explorar', instruccion, zonas: [{ nombre, es: 'juntos' | 'uno' | 'demas' }], tituloBien, mensaje }: la sensibilidad
 *    decide cuántos cortes salen (los encuentra `golpesDe`). No puntúa.
 *  - { tipo: 'poner', instruccion, faltan: [índices de golpe], sobra: [segundos], avisos: { faltan, sobran }, tituloBien, tituloMal,
 *    explicacion }: tocar la onda pone un corte (se pega al golpe cercano), tocar un corte lo quita y arrastrarlo lo mueve. PUNTÚA.
 */
export default function CortesEjercicio(props) {
  return props.paso.objetivo.tipo === 'poner' ? <Poner {...props} /> : <Explorar {...props} />
}

/** Los pedazos uno por uno: el sonido, lo que va sonando y tocar uno suelto. */
function useSeparados(cortes, alCuadro) {
  const [prendido, setPrendido] = useState(null)
  const segundo = useRef(null)
  const antes = useRef(performance.now())
  const bufer = useBufer({ id: 'separados', disco: ID, cortes }, (s) => {
    const ya = performance.now()
    alCuadro?.(s === null || s < 0 ? 0 : Math.min(100, ya - antes.current))
    antes.current = ya
    const d = s === null || s < 0 ? null : dondeSeparados(cortes, s, DUR)
    segundo.current = d?.t ?? null
    setPrendido(d?.pedazo ?? null)
  })
  const tocar = (i) => {
    pararProgramado()
    tocarPedazo(ID, cortes[i], finDe(cortes, i, DUR))
    setPrendido(i)
  }
  return { ...bufer, prendido, tocar, donde: () => segundo.current }
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [sens, setSens] = useState(0)
  const cortes = cortesDe(disco(ID), sens)
  const queda = quedaronCortes(cortes, GOLPES[ID])
  const [oidas, contar] = useOidas(zonas.length, 1800)
  const { sonando, alternar, prendido, tocar, donde } = useSeparados(cortes, (dt) => contar(dt, (i) => zonas[i].es === queda))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y sube la sensibilidad', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-cortes-paso={listo ? 'listo' : 'jugando'} data-queda={queda}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="flex flex-col gap-1 rounded-3xl border border-zinc-200 bg-white p-3">
        <OndaSample id={ID} cortes={cortes} prendido={prendido} donde={donde} color={acentoLeccion(leccionId)} onToca={(t) => tocar(pedazoEn(cortes, t))} />
        <Sensibilidad valor={sens} onCambio={setSens} color={acentoLeccion(leccionId)} />
      </div>
    </div>
  )
}

/** Cuántos cortes salen: de los golpes más fuertes a cualquier ruidito (0–1, en `pasos`). */
export function Sensibilidad({ valor, onCambio, color, pasos = 12, etiqueta = 'Sensibilidad' }) {
  return (
    <label className="flex items-center gap-3 px-1 text-base font-semibold text-zinc-600">
      Pocos
      <input type="range" min="0" max={pasos} step="1" value={Math.round(valor * pasos)} onChange={(e) => onCambio(Number(e.target.value) / pasos)} aria-label={etiqueta} data-sensibilidad className="h-11 min-w-0 flex-1" style={{ accentColor: color }} />
      Muchos
    </label>
  )
}

function Poner({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const golpes = GOLPES[ID]
  const [cortes, setCortes] = useState(() => [...golpes.filter((_, i) => !objetivo.faltan.includes(i)), ...objetivo.sobra].sort((a, b) => a - b))
  const [mal, setMal] = useState([])
  const { sonando, oido, alternar, prendido, tocar, donde } = useSeparados(cortes)
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escucha los pedazos',
    falla: () => {
      const { faltan, sobran } = fallaCortes(cortes, golpes)
      // En oro, el pedazo que trae dos golpes, o el que no trae ninguno.
      setMal([...new Set((faltan.length ? faltan : sobran).map((t) => pedazoEn(cortes, t + 0.001)))])
      return faltan.length ? 'faltan' : sobran.length ? 'sobran' : null
    },
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setCortes(golpes)
      setMal([])
    },
  })
  const poner = (lista) => {
    setCortes([...lista].sort((a, b) => a - b))
    setMal([])
    limpiar()
  }
  const cabe = (t, lista) => t > MINIMO && t < DUR - MINIMO && lista.every((c) => Math.abs(c - t) >= MINIMO)
  const libre = !resultado
  return (
    <div className="flex flex-col gap-4" data-poner-cortes={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="rounded-3xl border border-zinc-200 bg-white p-3">
        <OndaSample
          id={ID}
          alto={150}
          cortes={cortes}
          prendido={prendido}
          mal={mal}
          donde={donde}
          color={colorDe(resultado, acentoLeccion(leccionId))}
          onToca={(x) => {
            if (!libre) return tocar(pedazoEn(cortes, x))
            const t = alGolpe(disco(ID), x)
            if (cabe(t, cortes) && cortes.length < CABEN) poner([...cortes, t])
          }}
          onCorte={libre ? (i) => poner(cortes.filter((_, k) => k !== i)) : undefined}
          onMover={
            libre
              ? (i, x) => {
                  // Entre sus dos vecinos: así no cambia de número a medio arrastre.
                  const t = alGolpe(disco(ID), x, 0.025)
                  if (t > cortes[i - 1] + MINIMO && t < finDe(cortes, i, DUR) - MINIMO) poner(cortes.map((c, k) => (k === i ? t : c)))
                }
              : undefined
          }
        />
      </div>
    </div>
  )
}
