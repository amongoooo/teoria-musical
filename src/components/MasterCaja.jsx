import { useEffect, useMemo, useRef, useState } from 'react'
import { moverMuro, ponerMuro, quitarMuro, volumenTuya } from '../audio/salida.js'
import { TECHO, aDb, integrar, lufs, mueve, nivel } from '../theory/master.js'
import Pulsable from '../ui/Pulsable.jsx'
import OndaMuro, { MedidorLufs, numero } from './Muro.jsx'
import { CuantoAplasta, Mueve } from './exercises/MuroEjercicio.jsx'
import { Segmentado } from './exercises/PuntoFiltro.jsx'

const COLUMNAS = 100
/** Cada cuánto se vuelve a dibujar (ms) y cuánto tiene que cambiar la cuenta para mover el volumen (dB). */
const [DIBUJA, NOTA] = [120, 0.3]
const vacias = () => new Array(COLUMNAS).fill(0)
const LADOS = [
  [false, 'Mezcla', 'mezcla-sola'],
  [true, 'Máster', 'master-solo'],
]

/**
 * TU MÁSTER en la Caja de ritmos (P4.7): el muro sobre lo que suena, en vivo, y sus LUFS (audio/muro.js).
 *  - empuje: el guardado (null = sin máster: suena como siempre) · activa: la vista «Máster» está abierta
 *  - donde(): por dónde va el compás · vuelta: cuánto dura lo que se repite (s)
 * Sin zona: un beat solo, con sus silencios, no llega a los LUFS de una canción completa; para comparar están los de tu referencia.
 * Fuera de su vista solo queda el muro; comparar al parejo o en la plataforma es para oír, y se apaga al salir.
 */
export function useMasterCaja({ empuje, activa, donde, vuelta }) {
  const [master, setMaster] = useState(true)
  const [como, setComo] = useState(null) // 'parejo' | 'alla'
  const [ve, setVe] = useState({ sale: vacias(), pide: vacias(), baja: 0 })
  const pasa = !empuje || (activa && !master)
  const puesto = activa || Boolean(empuje)
  const m = useRef(null)
  m.current ??= { bloques: [], junta: { n: 0, entra: 0, sale: 0 }, real: 0, sale: vacias(), pide: vacias(), col: null, subido: 0 }
  const ahora = useRef()
  ahora.current = { empuje: empuje ?? 0, pasa, como: activa ? como : null, donde, vuelta }

  const medir = ({ n, entra, sale, pico, real, baja }, sr) => {
    const x = m.current
    const v = ahora.current.donde()
    if (v === null) {
      x.col = null
      return
    }
    // El dibujo: cada informe cae en su columna; si se saltó alguna, se llena con lo mismo.
    const col = Math.floor(v * COLUMNAS) % COLUMNAS
    if (col === x.col) {
      x.sale[col] = Math.max(x.sale[col], pico)
      x.pide[col] = Math.max(x.pide[col], baja)
    } else {
      const saltos = x.col === null ? 1 : (col - x.col + COLUMNAS) % COLUMNAS
      for (let i = 0; i < Math.min(saltos, 6); i++) {
        x.sale[(col - i + COLUMNAS) % COLUMNAS] = pico
        x.pide[(col - i + COLUMNAS) % COLUMNAS] = baja
      }
      x.col = col
    }
    // Los LUFS: décimas de segundo, y de ahí bloques de 0,4 s.
    const j = x.junta
    j.n += n
    j.entra += entra
    j.sale += sale
    j.real = Math.max(j.real ?? 0, real)
    if (j.n < sr / 10) return
    x.bloques.push({ entra: j.entra / j.n, sale: j.sale / j.n, real: j.real })
    x.junta = { n: 0, entra: 0, sale: 0 }
    x.bloques = x.bloques.slice(-Math.max(8, Math.round(ahora.current.vuelta * 10)))
  }

  useEffect(() => {
    if (!puesto) return
    ponerMuro({ empuje: ahora.current.empuje, pasa: ahora.current.pasa }, medir)
    return quitarMuro
  }, [puesto]) // eslint-disable-line react-hooks/exhaustive-deps
  // Al mover algo, la cuenta empieza otra vez: lo de antes ya no suena.
  useEffect(() => {
    m.current.bloques = []
    moverMuro({ empuje: empuje ?? 0, pasa })
  }, [empuje, pasa])
  useEffect(() => {
    if (!activa) {
      setComo(null)
      setMaster(true)
      volumenTuya(0)
      m.current.subido = 0
      return
    }
    const reloj = setInterval(() => {
      const x = m.current
      const cuenta = cuentaDe(x.bloques)
      setVe((y) => ({ sale: [...x.sale], pide: [...x.pide], baja: Math.max(...x.pide), cuenta: cuenta ?? y.cuenta }))
      const { como, empuje, pasa } = ahora.current
      if (como && !cuenta) return
      // El volumen se mueve solo si la cuenta cambió de verdad: si no, subiría y bajaría con cada golpe.
      const pico = pasa ? cuenta?.pico : Math.min(TECHO, cuenta?.pico + empuje)
      const sube = como === 'parejo' ? cuenta.entra - cuenta.toda : como === 'alla' ? mueve({ lufs: cuenta.toda, pico }) : 0
      if (Math.abs(sube - x.subido) < (como ? NOTA : 0.001)) return
      x.subido = sube
      volumenTuya(sube)
    }, DIBUJA)
    return () => clearInterval(reloj)
  }, [activa])
  return { master, setMaster, como, setComo, ve, pasa }
}
/** { ahora, toda, entra (LUFS), pico (dB, real) } de las últimas décimas, o null si aún no alcanza. */
function cuentaDe(d) {
  if (d.length < 8) return null
  const junta = (campo) => d.slice(3).map((_, i) => (d[i][campo] + d[i + 1][campo] + d[i + 2][campo] + d[i + 3][campo]) / 4)
  const sale = junta('sale')
  const toda = integrar(sale)
  if (toda < -60) return null
  return { ahora: nivel(sale.at(-1)), toda, entra: integrar(junta('entra')), pico: aDb(Math.max(...d.map((x) => x.real))) }
}

/** Lo que se ve. `referencia` = { nombre, d } de la P4.6, si hay. `onEmpuje(dB | null)`; `empezar`: el ritmo. */
export default function MasterCaja({ caja, empuje, onEmpuje, donde, referencia, empezar }) {
  const { master, setMaster, como, setComo, ve, pasa } = caja
  const suya = useMemo(() => (referencia?.d ? lufs(referencia.d) : null), [referencia?.d])
  const { cuenta } = ve
  const pico = cuenta && (pasa ? cuenta.pico : Math.min(TECHO, cuenta.pico + empuje))
  const alla = cuenta && cuenta.toda + mueve({ lufs: cuenta.toda, pico })
  return (
    <div className="flex flex-col gap-3" data-master-caja={empuje ? 'puesto' : 'igual'}>
      <OndaMuro sale={ve.sale} pide={pasa ? null : ve.pide} donde={donde} nombre={pasa ? 'Tu ritmo, sin muro' : `Tu máster: el muro aplasta ${numero(ve.baja)} decibeles en lo más duro`} />
      {cuenta ? <MedidorLufs valor={cuenta.toda} zona={null} /> : <p className="grid h-10 place-items-center text-base font-semibold text-zinc-600">Tócalo para medirlo</p>}
      <Segmentado
        nombre="Qué suena"
        opciones={LADOS}
        elegido={master}
        onElegir={(si) => {
          setMaster(si)
          empezar()
        }}
      />
      <div className="flex flex-col">
        <Mueve
          id="empuje"
          valor={empuje ?? 0}
          onCambio={(v) => {
            onEmpuje(v || null)
            setMaster(true)
            empezar()
          }}
        />
        <CuantoAplasta baja={pasa ? 0 : ve.baja}>
          <p className="flex gap-2 text-base text-zinc-600">
            Ahora
            <span className="min-w-12 text-right font-dato font-medium tabular-nums text-zinc-900" data-ahora>
              {cuenta && cuenta.ahora > -60 ? numero(cuenta.ahora) : '–'}
            </span>
          </p>
        </CuantoAplasta>
        {suya !== null && (
          <p className="flex min-h-11 items-center justify-between gap-3 text-base text-zinc-600" data-lufs-referencia={suya.toFixed(1)}>
            <span className="truncate">{referencia.nombre}</span>
            <span className="shrink-0 font-dato font-medium tabular-nums text-fijate-tinta">{numero(suya)} LUFS</span>
          </p>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {[
          ['parejo', 'Al parejo'],
          ['alla', `En la plataforma${como === 'alla' && cuenta ? ` ${numero(alla)}` : ''}`],
        ].map(([id, texto]) => (
          <Pulsable
            key={id}
            data-como={id}
            aria-pressed={como === id}
            onClick={() => {
              setComo(como === id ? null : id)
              empezar()
            }}
            className={`min-h-11 rounded-full px-4 text-base font-semibold tabular-nums transition-colors duration-200 ${como === id ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700'}`}
          >
            {texto}
          </Pulsable>
        ))}
        <Pulsable onClick={() => onEmpuje(null)} disabled={!empuje} data-master-inicio className="min-h-11 rounded-full bg-zinc-100 px-4 text-base font-semibold text-zinc-700 disabled:text-zinc-400">
          Como estaba
        </Pulsable>
      </div>
    </div>
  )
}
