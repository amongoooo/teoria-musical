import { useEffect, useRef, useState } from 'react'
import { isAudioRunning, startAudio } from '../audio/engine.js'
import { grabarSalida } from '../audio/exportar.js'
import { reloj } from '../theory/forma.js'
import { barras, cuantoTarda, escribirWav, nombreWav, planExporta, terminar } from '../theory/wav.js'
import { Exportar, Reproducir } from '../ui/Iconos.jsx'
import Hoja from '../ui/Hoja.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import { Segmentado } from './exercises/PuntoFiltro.jsx'

const BARRAS = 60
/** Lo que se deja callar lo que sonaba antes de grabar (ms): si no, su cola entraría al archivo. */
const SILENCIO = 2000
const CUANTOS = [
  [4, '4 compases', 'cuatro'],
  [8, '8 compases', 'ocho'],
]
const FINAL = [
  [false, 'Con su cola', 'cola'],
  [true, 'En bucle', 'bucle'],
]
const FALLAS = { nada: 'No se oyó nada. Prende algún paso.', salio: 'Se cortó al salir de la app. Grábalo otra vez, con esto a la vista.', no: 'Este navegador no puede grabarlo.' }
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
/** En el celular se manda a otra app; en la computadora se descarga. */
const seComparte = (archivo) => Boolean(matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] }))
const segundos = (s) => (s < 60 ? `${Math.round(s)} s` : reloj(s))
/** Que la pantalla no se apague a media grabación (donde se puede). */
const despierta = () => navigator.wakeLock?.request('screen').catch(() => null)

/**
 * EXPORTAR tu ritmo (P4.8): lo graba mientras suena y sale un WAV con su mezcla, sus golpes, tu voz y tu máster.
 *  - cancion: los compases de tu canción por partes (P5.1), o null
 *  - bpm · callo: cuándo dejó de sonar (ms, performance.now) · color
 *  - tocar(plan) → { inicio }: suena desde el principio lo que pide theory/wav.js → planExporta · parar()
 */
export default function ExportarCaja({ abierta, onCerrar, bpm, cancion = null, callo, tocar, parar, color }) {
  const [cuanto, setCuanto] = useState(4) // compases, o 'cancion'
  const [bucle, setBucle] = useState(false)
  const [va, setVa] = useState(null) // null | 'prepara' | 0–1
  const [falla, setFalla] = useState(null)
  const [listo, setListo] = useState(null) // { archivo, url, barras, dura }
  const [suena, setSuena] = useState(false)
  const cinta = useRef(null)
  const turno = useRef(0) // sube al cancelar: lo que venía en camino ya no cuenta
  const audio = useRef(null)
  const entera = cuanto === 'cancion' && Boolean(cancion)
  const pide = { bpm, compases: entera ? cancion : cuanto === 'cancion' ? 4 : cuanto, bucle: bucle && !entera, cancion: entera }

  const tirar = () => {
    turno.current++
    cinta.current?.cancelar()
    if (cinta.current) parar()
    cinta.current = null
    setVa(null)
    setFalla(null)
    setSuena(false)
    setListo(null)
  }
  useEffect(() => {
    if (!abierta) tirar()
  }, [abierta]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => {
    turno.current++
    cinta.current?.cancelar()
  }, [])
  // Con la app escondida el ritmo se atora: mejor decirlo que mandar un archivo con huecos.
  const grabando = va !== null
  useEffect(() => {
    if (!grabando) return
    const luz = despierta()
    const alSalir = () => {
      if (!document.hidden) return
      tirar()
      setFalla('salio')
    }
    document.addEventListener('visibilitychange', alSalir)
    return () => {
      document.removeEventListener('visibilitychange', alSalir)
      luz?.then((x) => x?.release())
    }
  }, [grabando]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => (listo ? () => URL.revokeObjectURL(listo.url) : undefined), [listo])

  const grabar = async () => {
    startAudio()
    tirar()
    const mio = turno.current
    const sigue = () => mio === turno.current
    setVa('prepara')
    try {
      for (let i = 0; i < 40 && !isAudioRunning(); i++) await espera(50)
      await espera(callo() + SILENCIO - performance.now())
      if (!sigue()) return
      const c = await grabarSalida()
      if (!sigue()) return c.cancelar()
      cinta.current = c
      const plan = planExporta(pide)
      const { inicio } = tocar({ ...plan, cancion: entera })
      setVa(0)
      const lados = await c.sacar(inicio + plan.desde, plan.dura, (x) => sigue() && setVa(x))
      if (!sigue()) return
      cinta.current = null
      parar()
      const d = terminar(lados, { ...pide, sr: c.sr })
      if (!d) throw Object.assign(new Error('nada'), { que: 'nada' })
      const archivo = new File([escribirWav(d, c.sr)], nombreWav(pide), { type: 'audio/wav' })
      setListo({ archivo, url: URL.createObjectURL(archivo), barras: barras(d, BARRAS), dura: d[0].length / c.sr })
    } catch (e) {
      if (!sigue()) return
      cinta.current?.cancelar()
      cinta.current = null
      parar()
      setFalla(FALLAS[e.que] ? e.que : 'no')
    }
    setVa(null)
  }
  const elegir = (pon) => (v) => {
    tirar()
    pon(v)
  }
  const oir = () => {
    const a = audio.current
    if (!a.paused) return a.pause()
    a.currentTime = 0
    a.play().catch(() => setSuena(false))
  }
  const mandar = async () => {
    const { archivo, url } = listo
    if (seComparte(archivo)) {
      try {
        return await navigator.share({ files: [archivo] })
      } catch (e) {
        if (e?.name === 'AbortError') return
      }
    }
    const a = document.createElement('a')
    Object.assign(a, { href: url, download: archivo.name })
    a.click()
  }
  const avance = typeof va === 'number' ? va : 0

  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Exportar tu ritmo">
      <div className="flex flex-col gap-4" data-exportar={grabando ? 'graba' : listo ? 'listo' : 'inicio'}>
        <h2 className="font-titulo text-2xl font-bold tracking-tight">{grabando ? 'Grabando…' : listo ? `Tu ${entera ? 'canción, lista' : 'ritmo, listo'}` : `Llévate tu ${cancion ? 'canción' : 'ritmo'}`}</h2>
        <Segmentado nombre="Cuánto" opciones={cancion ? [...CUANTOS, ['cancion', 'Canción', 'cancion']] : CUANTOS} columnas={cancion ? 3 : 2} elegido={cuanto === 'cancion' && !cancion ? 4 : cuanto} onElegir={elegir(setCuanto)} disabled={grabando} />
        {!entera && <Segmentado nombre="Cómo termina" opciones={FINAL} elegido={bucle} onElegir={elegir(setBucle)} disabled={grabando} />}

        <div className="flex h-20 items-center gap-[2px] rounded-2xl bg-zinc-100 px-3" aria-hidden data-onda-exporta>
          {Array.from({ length: BARRAS }, (_, i) => (
            <span
              key={i}
              className={`flex-1 rounded-full ${listo ? '' : 'transition-colors duration-200'}`}
              style={{ height: listo ? `${Math.max(5, Math.min(1, listo.barras[i]) * 88)}%` : '5%', background: listo || (grabando && i < avance * BARRAS) ? color : 'var(--color-zinc-400)' }}
            />
          ))}
        </div>

        {listo && (
          <div className="flex items-center justify-between gap-3">
            <Pulsable onClick={oir} aria-pressed={suena} data-oir-exporta className="flex min-h-12 shrink-0 items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-4 text-base font-medium text-zinc-800">
              <Reproducir className="size-6" />
              {suena ? 'Parar' : 'Escuchar'}
            </Pulsable>
            <p className="min-w-0 text-right font-dato text-sm font-medium text-zinc-600" data-archivo-exporta={listo.archivo.name}>
              <span className="block">{listo.archivo.name}</span>
              24 bits · {entera ? reloj(listo.dura) : `${listo.dura.toFixed(1).replace('.', ',')} s`}
            </p>
            <audio ref={audio} src={listo.url} loop={pide.bucle} onPlay={() => setSuena(true)} onPause={() => setSuena(false)} />
          </div>
        )}
        {falla && (
          <p role="alert" data-falla={falla} className="rounded-2xl bg-fijate-suave px-4 py-3 text-base text-fijate-tinta">
            {FALLAS[falla]}
          </p>
        )}
        {listo ? (
          <Pulsable onClick={mandar} data-mandar className="min-h-14 rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
            {seComparte(listo.archivo) ? 'Compartir' : 'Descargar'}
          </Pulsable>
        ) : (
          <Pulsable
            onClick={grabando ? tirar : grabar}
            data-grabar-exporta
            className={`min-h-14 rounded-2xl text-lg font-semibold tabular-nums ${grabando ? 'bg-zinc-100 text-zinc-800' : 'bg-zinc-900 text-white'}`}
          >
            {grabando ? 'Cancelar' : `Grabar · ${segundos(cuantoTarda(pide))}`}
          </Pulsable>
        )}
      </div>
    </Hoja>
  )
}

/** El botón que la abre, bajo el rack. */
export const BotonExportar = ({ onClick, disabled }) => (
  <Pulsable onClick={onClick} disabled={disabled} data-abrir-exportar className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-800 disabled:text-zinc-400">
    <Exportar className="size-6" />
    Exportar
  </Pulsable>
)
