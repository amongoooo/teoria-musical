import { useEffect, useMemo, useRef, useState } from 'react'
import { leerAudio, VOZ_CAJA } from '../progress/audios.js'
import { CADENA, EFECTOS_VOZ, picos } from '../theory/voz.js'
import { COMPASES_VOZ, MUEVE_MAX, PRENDE, prepararVoz } from '../theory/vozCaja.js'
import { claro, oscuro } from '../ui/color.js'
import { Microfono } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import Cadena, { useRaya } from './Cadena.jsx'

const FALLAS = {
  permiso: 'Falta el permiso del **micrófono**. Dáselo a esta página en los ajustes del navegador.',
  micro: 'No pude usar el **micrófono** de este dispositivo.',
  mudo: 'No se oyó nada. Prueba otra vez, **más cerca**.',
}
const BARRAS = 112
const BOTON = 'min-h-11 rounded-full bg-zinc-100 px-4 text-base font-semibold text-zinc-700'

/**
 * El audio de tu voz (progress/audios.js) ya por la cadena y al tempo de ahora: { audio, setAudio, lista: { d, bpm } | null }. `onPerdido`: la
 * voz estaba anotada, pero el audio ya no está.
 */
export function useVozCaja(voz, bpm, onPerdido) {
  const [audio, setAudio] = useState(null)
  const [lista, setLista] = useState(null)
  const hay = Boolean(voz)
  useEffect(() => {
    if (!hay || audio) return
    let vivo = true
    leerAudio(voz.audio ?? VOZ_CAJA).then((d) => vivo && (d ? setAudio(d) : onPerdido()))
    return () => {
      vivo = false
    }
  }, [hay]) // eslint-disable-line react-hooks/exhaustive-deps
  const cuanto = voz && CADENA.map((id) => voz.cuanto[id]).join()
  useEffect(() => {
    if (!audio || !hay) return setLista(null)
    let vivo = true
    // Un respiro: el tempo y las perillas cambian varias veces seguidas.
    const id = setTimeout(async () => {
      const d = await prepararVoz(audio, voz, bpm, () => vivo)
      if (d && vivo) setLista({ d, bpm })
    }, 80)
    return () => {
      vivo = false
      clearTimeout(id)
    }
  }, [audio, hay, bpm, voz?.bpm, voz?.mueve, cuanto]) // eslint-disable-line react-hooks/exhaustive-deps
  return { audio, setAudio, lista: hay ? lista : null }
}

/**
 * TU VOZ en la Caja de ritmos (P4.4): grabar cuatro compases encima de tu ritmo y pasarlos por la cadena.
 *  - voz (theory/vozCaja.js) o null · onCambio(cambio) · lista: sus muestras · donde(): por dónde va (0 … 1 de los cuatro compases)
 *  - graba: null | 'pide' | 'cuenta' | 'graba' | 'guarda' · tiempo (0 … 3 en la cuenta) · avance() (0 … 1) · nivel() · falla
 *  - onGrabar · onParar · onBorrar
 */
export default function VozCaja({ voz, onCambio, lista, donde, graba, tiempo, avance, nivel, falla, onGrabar, onParar, onBorrar, color }) {
  const [tocado, setTocado] = useState(null)
  const [seguro, setSeguro] = useState(false)
  if (graba) return <Grabando {...{ graba, tiempo, avance, nivel, onParar, color }} />
  const aviso = falla && (
    <p role="alert" data-falla={falla} className="rounded-2xl bg-fijate-suave px-4 py-3 text-base text-fijate-tinta">
      {(FALLAS[falla] ?? FALLAS.micro).split('**').map((x, i) => (i % 2 ? <strong key={i}>{x}</strong> : x))}
    </p>
  )
  if (!voz)
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center" data-voz-caja="vacia">
        <Pulsable onClick={onGrabar} aria-label="Grabar tu voz" data-grabar-voz className="grid size-24 place-items-center rounded-full text-blanco" style={{ background: oscuro(color) }}>
          <Microfono className="size-10" />
        </Pulsable>
        <p className="text-lg font-semibold text-zinc-800">Cuatro compases, con audífonos</p>
        <p className="text-base text-zinc-500">Se queda en este dispositivo.</p>
        {aviso}
      </div>
    )
  const { cuanto, mueve, suena } = voz
  return (
    <div className="flex flex-col gap-3" data-voz-caja={lista ? 'lista' : 'armando'}>
      <Onda datos={lista?.d} donde={suena ? donde : null} color={color} apagada={!suena} />
      <Cadena
        orden={CADENA}
        prende
        apagados={CADENA.filter((id) => !cuanto[id])}
        onTocar={(id) => {
          setTocado(id)
          onCambio({ cuanto: { ...cuanto, [id]: cuanto[id] ? 0 : PRENDE[id] } })
        }}
        color={color}
      />
      {tocado && <p className="text-base leading-snug text-zinc-700">{EFECTOS_VOZ[tocado].hace}</p>}
      <label className="flex min-h-12 items-center gap-3 text-base font-semibold text-zinc-700">
        Antes
        <input
          type="range"
          min={-MUEVE_MAX}
          max={MUEVE_MAX}
          step="5"
          value={mueve}
          onChange={(e) => onCambio({ mueve: Number(e.target.value) })}
          aria-label="Mover la voz"
          aria-valuetext={mueve ? `${Math.abs(mueve)} milisegundos ${mueve < 0 ? 'antes' : 'después'}` : 'como la grabaste'}
          data-mover-voz
          className="h-11 min-w-0 flex-1"
          style={{ accentColor: color }}
        />
        Después
      </label>
      <div className="flex flex-wrap justify-center gap-2">
        <Pulsable onClick={() => onCambio({ suena: !suena })} aria-pressed={suena} data-voz-suena className={`min-h-11 rounded-full px-4 text-base font-semibold ${suena ? 'text-blanco' : 'bg-zinc-100 text-zinc-700'}`} style={suena ? { background: oscuro(color) } : undefined}>
          {suena ? 'Suena' : 'Callada'}
        </Pulsable>
        <Pulsable onClick={onGrabar} data-grabar-voz className={BOTON}>
          Grabar otra
        </Pulsable>
        <Pulsable onClick={() => (seguro ? onBorrar() : setSeguro(true))} onBlur={() => setSeguro(false)} data-borrar-voz className={seguro ? 'min-h-11 rounded-full bg-mal-suave px-4 text-base font-semibold text-mal-tinta' : BOTON}>
          {seguro ? '¿Borrarla?' : 'Borrar'}
        </Pulsable>
      </div>
      {aviso}
    </div>
  )
}

/** Los cuatro compases, con su línea en cada uno y lo que suena. */
function Onda({ datos, donde, color, apagada }) {
  const alturas = useMemo(() => (datos ? picos(datos, BARRAS) : Array(BARRAS).fill(0)), [datos])
  const raya = useRaya(donde, (n, v) => n.setAttribute('transform', `translate(${(336 * v).toFixed(1)} 0)`))
  return (
    <svg viewBox="0 0 336 92" className="block w-full rounded-3xl border border-zinc-200 bg-white" role="img" aria-label="Tu voz, en cuatro compases" data-onda-grabada>
      {Array.from({ length: COMPASES_VOZ - 1 }, (_, i) => (
        <path key={i} d={`M${84 * (i + 1)} 8V84`} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-200)' }} />
      ))}
      {alturas.map((p, i) => {
        const h = Math.max(1, Math.min(40, p * 62))
        return <rect key={i} x={3 * i + 0.4} y={(46 - h).toFixed(1)} width="2.2" height={(2 * h).toFixed(1)} rx="1.1" style={{ fill: apagada ? 'var(--color-zinc-400)' : color }} />
      })}
      <path ref={raya} d="M0 4V88" strokeWidth="2" opacity="0" style={{ stroke: 'var(--color-zinc-800)' }} />
    </svg>
  )
}

/** La cuenta de entrada y los cuatro compases que se llenan. Tocar el botón la deja como estaba. */
function Grabando({ graba, tiempo, avance, nivel, onParar, color }) {
  const [halo, barra] = [useRef(null), useRef(null)]
  const f = useRef()
  f.current = { avance, nivel }
  useEffect(() => {
    let marco = 0
    const tic = () => {
      if (halo.current) halo.current.style.transform = `scale(${1 + 0.45 * f.current.nivel()})`
      ;[...(barra.current?.children ?? [])].forEach((c, i) => (c.firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, f.current.avance() * COMPASES_VOZ - i))})`))
      marco = requestAnimationFrame(tic)
    }
    marco = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(marco)
  }, [])
  const cuenta = graba === 'cuenta'
  return (
    <div className="flex flex-col items-center gap-5 py-4" data-voz-caja={graba}>
      <div className="relative grid size-32 place-items-center">
        <span ref={halo} className="absolute inset-3 rounded-full" style={{ background: claro(color) }} aria-hidden />
        <Pulsable onClick={onParar} disabled={graba === 'pide' || graba === 'guarda'} aria-label="Cancelar" data-cancelar-voz className="relative grid size-24 place-items-center rounded-full text-blanco disabled:opacity-60" style={{ background: oscuro(color) }}>
          {cuenta ? (
            <span className="font-titulo text-5xl font-extrabold tabular-nums" data-cuenta aria-live="assertive">
              {tiempo + 1}
            </span>
          ) : graba === 'graba' ? (
            <span className="size-8 rounded-lg bg-blanco" aria-hidden />
          ) : (
            <Microfono className="size-10" />
          )}
        </Pulsable>
      </div>
      <div ref={barra} className="grid w-full grid-cols-4 gap-1.5" aria-hidden>
        {Array.from({ length: COMPASES_VOZ }, (_, i) => (
          <span key={i} className="h-2.5 overflow-hidden rounded-full bg-zinc-200">
            <span className="block size-full origin-left" style={{ background: color, transform: 'scaleX(0)' }} />
          </span>
        ))}
      </div>
      <p className="text-lg font-semibold text-zinc-800">{{ pide: 'Micrófono…', cuenta: 'Prepárate', graba: 'Grabando', guarda: 'Guardando…' }[graba]}</p>
    </div>
  )
}
