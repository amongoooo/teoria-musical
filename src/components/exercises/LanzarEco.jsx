import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../../audio/canales.js'
import { ponerBus, quitarCadenas } from '../../audio/efectos.js'
import { latenciaAudio, tiempoAudio } from '../../audio/engine.js'
import { bucleSonido } from '../../audio/sonido.js'
import { acentoLeccion } from '../../content/index.js'
import { duracionPaso } from '../../theory/ecos.js'
import { Check } from '../../ui/Iconos.jsx'
import { POP } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import Rich from '../Rich.jsx'

/** Con cuánto de adelanto se mandan al reloj de audio las aperturas del envío (s). */
const ADELANTO = 0.2
/** Lo que se dejan sonar los ecos de la última sílaba para que cuente (s). */
const OIR = 1.8
const CANAL = 'voz'

/** ¿Cómo van las lanzadas? 'nada' | 'tapa' (alguna de más) | 'falta' (no está la del final) | 'bien'. */
export function evaluarLanzadas({ meta, permitidas = meta }, lanzadas) {
  if (lanzadas.length === 0) return 'nada'
  if (lanzadas.some((i) => !permitidas.includes(i))) return 'tapa'
  return meta.every((i) => lanzadas.includes(i)) ? 'bien' : 'falta'
}

/**
 * Paso `lanzar` (S12 «Lanza el eco», P2.8; propuesta: https://claude.ai/artifact/UgwsnPRH7MQAkPDK5azrcZ): una frase en
 * bucle, sílaba por sílaba. Tocar una sílaba la MANDA al delay (el envío se abre justo mientras suena; audio/efectos.js →
 * `ponerBus().enviarEn`). Solo el final lanzado y oído = listo; una de más = oro. No puntúa. Es la automatización del
 * envío de un DAW.
 *
 * paso: { fuente (loopEco('voz')), efecto: delay('puntillo'), palabras: [[0], [1, 2], [3, 4]] (índices de las sílabas),
 *         inicial: [0, 1, 2], objetivo: { instruccion, meta: [4], permitidas: [3, 4], tituloBien, mensaje } }
 */
export default function LanzarEco({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo, fuente } = paso
  const silabas = fuente.groove
  const color = acentoLeccion(leccionId)
  const [lanzadas, setLanzadas] = useState(paso.inicial ?? [])
  const [suena, setSuena] = useState(null) // la sílaba que se oye ahora
  const [sonando, setSonando] = useState(false)
  const [listo, setListo] = useState(false)
  const estado = useRef({ lanzadas: paso.inicial ?? [], desde: null, listo: false })
  const bucle = useRef(null)
  const reloj = useRef(0)
  const va = evaluarLanzadas(objetivo, lanzadas)

  useEffect(() => () => bucle.current?.parar(), [])

  const empezar = () => {
    quitarCadenas()
    soloCanales(null)
    const bus = ponerBus({ efecto: paso.efecto, envios: { [CANAL]: 0 } })
    const b = bucleSonido(fuente, {
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj.current)
        bus.quitar()
        estado.current.desde = null
        setSonando(false)
        setSuena(null)
      },
    })
    bucle.current = b
    setSonando(true)
    const s = duracionPaso(fuente.bpm)
    let proxima = 0 // cuántas sílabas ya se programaron (contando las vueltas)
    const inicioDe = (n) => b.inicio + Math.floor(n / silabas.length) * b.compas + silabas[n % silabas.length].inicio * s
    const cuadro = () => {
      const e = estado.current
      const t = tiempoAudio()
      while (inicioDe(proxima) < t + ADELANTO) {
        const i = proxima % silabas.length
        const desde = inicioDe(proxima)
        const abre = e.lanzadas.includes(i)
        bus.enviarEn(CANAL, abre ? 1 : 0, Math.max(t, desde - 0.01))
        bus.enviarEn(CANAL, 0, desde + silabas[i].duracion * s)
        // La última sílaba, lanzada con todo en su sitio: desde aquí cuentan sus ecos.
        if (objetivo.meta.includes(i)) e.desde = evaluarLanzadas(objetivo, e.lanzadas) === 'bien' ? desde + silabas[i].duracion * s : null
        proxima += 1
      }
      // La sílaba que se oye (con la latencia de salida).
      const oido = t - latenciaAudio()
      const enVuelta = oido < b.inicio ? -1 : ((oido - b.inicio) % b.compas) / s
      const i = silabas.findIndex((x) => enVuelta >= x.inicio && enVuelta < x.inicio + x.duracion)
      setSuena(i < 0 ? null : i)
      if (!e.listo && e.desde !== null && oido > e.desde + OIR) {
        e.listo = true
        setListo(true)
      }
      reloj.current = requestAnimationFrame(cuadro)
    }
    cuadro()
  }

  const alternar = (i) => {
    const e = estado.current
    e.lanzadas = e.lanzadas.includes(i) ? e.lanzadas.filter((x) => x !== i) : [...e.lanzadas, i]
    e.desde = null
    setLanzadas(e.lanzadas)
  }

  const aviso = sonando && !listo && va === 'tapa'
  const ayuda = listo || aviso ? null : !sonando ? 'Dale a Reproducir' : va === 'bien' ? 'Así… escucha los ecos' : 'Toca el final de la frase'

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda,
      feedback: listo
        ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje }
        : aviso
          ? { tipo: 'mal', titulo: 'Los ecos tapan la siguiente palabra.', texto: 'Quita las sílabas del principio: el eco necesita un hueco.' }
          : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, aviso, objetivo, setAccion, siguiente])

  return (
    <div className="flex flex-col gap-5" data-lanzar={listo ? 'listo' : va}>
      <p className="text-lg font-semibold leading-snug">
        <Rich>{objetivo.instruccion}</Rich>
      </p>
      <Pulsable
        onClick={() => (sonando ? bucle.current?.parar() : empezar())}
        data-panel-play
        aria-pressed={sonando}
        className={`flex min-h-12 items-center gap-3 self-start rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
          sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
        }`}
      >
        <IconoPlay sonando={sonando} />
        {sonando ? 'Parar' : 'Reproducir'}
      </Pulsable>
      <div className="flex flex-wrap gap-x-4 gap-y-6 rounded-3xl border border-zinc-200 bg-white px-4 pb-6 pt-5" role="group" aria-label="Las sílabas de la frase">
        {paso.palabras.map((palabra) => (
          <span key={palabra[0]} className="inline-flex gap-1.5">
            {palabra.map((i) => {
              const lanzada = lanzadas.includes(i)
              const bien = listo && lanzada
              return (
                <span key={i} className="flex flex-col items-center gap-2">
                  <Pulsable
                    onClick={() => alternar(i)}
                    aria-pressed={lanzada}
                    data-silaba={i}
                    data-suena={suena === i || undefined}
                    className={`flex min-h-16 min-w-14 items-center justify-center gap-1 rounded-2xl border-2 px-3 text-xl font-bold transition-colors duration-150 ${suena === i ? 'ring-4 ring-sky-300' : ''}`}
                    style={
                      bien
                        ? { background: 'var(--color-bien-relleno)', borderColor: 'var(--color-bien-relleno)', color: 'var(--color-blanco)' }
                        : lanzada
                          ? { background: color, borderColor: color, color: 'var(--color-blanco)' }
                          : { borderColor: 'var(--color-zinc-200)', color: 'var(--color-zinc-800)' }
                    }
                  >
                    {bien && <Check className="size-4" />}
                    {silabas[i].silaba}
                  </Pulsable>
                  {/* Los ecos que salen de la sílaba: tres puntos cada vez más chicos. */}
                  <span className="flex h-3 items-center gap-1" aria-hidden>
                    {lanzada &&
                      [10, 7, 4].map((d) => (
                        <motion.span key={d} initial={{ scale: 0 }} animate={POP} className="rounded-full" style={{ width: d, height: d, background: bien ? 'var(--color-bien)' : color }} />
                      ))}
                  </span>
                </span>
              )
            })}
          </span>
        ))}
      </div>
    </div>
  )
}
