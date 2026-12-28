import { useCallback, useDeferredValue, useRef, useState } from 'react'
import { CALIDADES, PESA_WAV, fallaCopia, mapaArchivo, muestrasArchivo, pesaMB } from '../../theory/archivo.js'
import { SR } from '../../theory/cortes.js'
import Pulsable from '../../ui/Pulsable.jsx'
import MapaArchivo from '../MapaArchivo.jsx'
import { Controles } from './EscenarioEjercicio.jsx'
import { Instruccion, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useBufer } from './useBufer.js'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'

/** Cuánto hay que oír una copia para que cuente (ms). */
const OIR = 900
const QUE = [
  ['original', 'Original', 'original'],
  ['copia', 'Copia', 'copia'],
  ['tiro', 'Tirado', 'tiro'],
]
/** La calidad de la copia de una copia, de dónde sale la que intentas salvar, y cuántas veces se puede copiar. */
const MALA = 64
const VECES = 8
const MUCHAS = 5
const AVISO = {
  poco: 'Oye los **platillos**: suenan como bajo el agua.',
  mucho: 'Suena bien, pero **todavía cabe más chica**.',
}
const megas = (v) => String(v.toFixed(1)).replace('.', ',')

/**
 * Paso `copia` (S58 «Copia de la copia», P4.8): una canción que se vuelve un archivo más chico, con lo que se quedó (coral) y lo que se tiró
 * (oro), que también suena solo (theory/archivo.js).
 *  - objetivo.rondas: [{ que, idea, desde: kbps, bien, explicacion }]
 *    · que: 'baja' = lo más chica que se pueda sin que se note (de 160 a 192 kbps). PUNTÚA.
 *    · 'sube' = subirle la calidad a una que ya venía de 64, hasta 320: no regresa nada. 'otra' = copiar la copia cinco veces. No puntúan.
 */
export default function CopiaEjercicio({ paso, completar, ...visor }) {
  const { rondas } = paso.objetivo
  const [{ que }, setTurno] = useState(rondas[0])
  const [kbps, setKbps] = useState(rondas[0].desde)
  const [veces, setVeces] = useState(1)
  const [suena, setSuena] = useState('copia')
  const [oida, setOida] = useState(false)
  const ms = useRef(0)
  const antes = useRef(null)
  const segundo = useRef(null)
  usePreparar([
    ...(rondas.some((x) => x.que === 'baja') ? CALIDADES.map((k) => () => mapaArchivo({ kbps: k })) : []),
    ...(rondas.some((x) => x.que === 'sube') ? CALIDADES.slice(1).map((k) => () => muestrasArchivo({ kbps: k, desde: MALA })) : []),
  ])
  // Solo cuentan las rondas que se pueden fallar.
  const libres = rondas.filter((x) => x.que !== 'baja').length
  const contar = useCallback(({ aciertos, total }) => completar?.({ aciertos: aciertos - libres, total: total - libres }), [completar, libres])
  const otraVez = () => {
    ms.current = 0
    setOida(false)
  }
  const llego = que === 'sube' ? kbps === 320 : que === 'otra' ? veces >= MUCHAS : true
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    completar: contar,
    rondas,
    listo: llego && oida,
    ayuda: llego ? 'Oye tu copia' : que === 'sube' ? 'Súbele hasta 320' : 'Cópiala varias veces',
    falla: (x) => (x.que === 'baja' ? fallaCopia(kbps) : null),
    aviso: (f) => ['Todavía no.', AVISO[f]],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Con 160 basta.', x.explicacion],
    resolver: () => {
      setKbps(160)
      setSuena('copia')
    },
    pasar: (x) => {
      setTurno(x)
      setKbps(x.desde)
      setVeces(1)
      setSuena('copia')
      otraVez()
    },
  })
  const x = que === 'otra' ? { kbps: MALA, copias: veces } : que === 'sube' && kbps !== MALA ? { kbps, desde: MALA } : { kbps }
  const bufer = suena === 'original' ? { id: 'archivo' } : { id: 'archivo', ...x, ...(suena === 'tiro' ? { tiro: true } : {}) }
  const { sonando, alternar, empezar } = useBufer(
    bufer,
    (s) => {
      const ya = performance.now()
      if (s !== null && antes.current && suena === 'copia' && !oida) {
        ms.current += Math.min(100, ya - antes.current)
        if (ms.current >= OIR) setOida(true)
      }
      antes.current = s === null ? null : ya
      segundo.current = s
    },
    { espera: 140 },
  )
  const dibujo = JSON.parse(useDeferredValue(JSON.stringify(x)))
  const mapa = mapaArchivo(suena === 'original' ? {} : dibujo)
  const dura = muestrasArchivo().length / SR
  const quieto = Boolean(resultado)
  return (
    <div className="flex flex-col gap-3" data-copia={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={quieto} />
      <Instruccion texto={ronda.idea} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        columnas="1.2fr 0.9fr 1fr"
        opciones={QUE}
        elegido={suena}
        onElegir={(v) => {
          setSuena(v)
          empezar()
        }}
      />
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <MapaArchivo
          mapa={mapa}
          solo={suena === 'tiro'}
          donde={sonando ? () => (segundo.current === null || segundo.current < 0 ? null : (segundo.current / dura) % 1) : undefined}
          nombre={suena === 'original' ? 'El original completo, de grave a agudo' : 'En coral, lo que se quedó; en oro, lo que se tiró'}
          className="rounded-xl bg-zinc-50"
        />
        <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
          <span>{que === 'otra' ? (veces === 1 ? 'Una copia' : `${veces} copias, una de otra`) : 'Tres minutos pesan'}</span>
          <span className="font-dato font-medium tabular-nums text-zinc-900" data-pesa>
            {que === 'otra' ? `${MALA} kbps` : `${megas(suena === 'original' ? PESA_WAV : pesaMB(kbps))} MB`}
          </span>
        </p>
      </div>
      {que === 'otra' ? (
        <Pulsable
          disabled={quieto || veces >= VECES}
          data-copiar
          onClick={() => {
            setVeces(veces + 1)
            setSuena('copia')
            otraVez()
            empezar()
          }}
          className="min-h-14 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-800 disabled:opacity-50"
        >
          Copiar la copia
        </Pulsable>
      ) : (
        <label className="flex min-h-12 items-center gap-3 text-base font-semibold text-zinc-700">
          Calidad
          <input
            type="range"
            min="0"
            max={CALIDADES.length - 1}
            step="1"
            value={CALIDADES.indexOf(kbps)}
            disabled={quieto}
            onChange={(e) => {
              setKbps(CALIDADES[Number(e.target.value)])
              setSuena('copia')
              otraVez()
              limpiar()
            }}
            onPointerUp={empezar}
            aria-valuetext={`${kbps} kbps`}
            data-calidad
            className="h-11 min-w-0 flex-1"
            style={{ accentColor: colorDe(resultado, 'var(--color-produccion)') }}
          />
          <span className="w-20 shrink-0 text-right font-dato font-medium tabular-nums">{kbps} kbps</span>
        </label>
      )}
    </div>
  )
}
