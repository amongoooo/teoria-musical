import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../../audio/canales.js'
import { ponerBus, quitarCadenas } from '../../audio/efectos.js'
import { bucleSonido } from '../../audio/sonido.js'
import { acentoLeccion } from '../../content/index.js'
import { LUGAR } from '../../theory/espacios.js'
import { SONIDO_MEZCLA } from '../../theory/frecuencias.js'
import { claro, tinta } from '../../ui/color.js'
import { Bombilla, Check } from '../../ui/Iconos.jsx'
import { POP } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import Perilla from '../Perilla.jsx'
import Rich from '../Rich.jsx'

/** Tiempo sonando con los envíos en su sitio para que cuente (ms). */
const OIR = 2000

/**
 * ¿Cómo van los envíos? 'bien' | 'faltan' (algún canal de `meta` por debajo) | 'retumba' (un grave manda algo) |
 * 'ahogada' (un canal de `meta` pasado).
 */
export function evaluarEnvios({ meta, secos }, niveles) {
  if (secos.some((c) => (niveles[c] ?? 0) > 0.05)) return 'retumba'
  const lista = Object.entries(meta)
  if (lista.some(([c, [, hi]]) => niveles[c] > hi)) return 'ahogada'
  return lista.every(([c, [lo]]) => niveles[c] >= lo) ? 'bien' : 'faltan'
}

/**
 * Paso `envios` (S10 «Reparte los envíos», P2.7; propuesta: https://claude.ai/artifact/Y6GieAvbQzLjcoffgxkA23): un mini
 * Mixer. Un beat en bucle, una perilla de ENVÍO por canal y todos a la MISMA reverb (audio/efectos.js → `ponerBus`): de
 * cada canal sale un cable tan grueso como lo que manda. Con los de `meta` en su rango y los `secos` en cero 2 s sonando
 * = listo; un grave mandando = oro. No puntúa.
 *
 * paso: { fuente (loopEspacio), efecto: espacio('sala'), canales: { caja: 0, bombo: 0.6 } (id → envío inicial),
 *         objetivo: { instruccion, meta: { caja: [0.2, 0.8] }, secos: ['bombo', '808'], tituloBien, mensaje } }
 */
export default function EnviosEjercicio({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  const [niveles, setNiveles] = useState(() => ({ ...paso.canales }))
  const [sonando, setSonando] = useState(false)
  const [listo, setListo] = useState(false)
  const estado = useRef({ niveles: { ...paso.canales }, antes: null, tiempo: 0, listo: false })
  const bucle = useRef(null)
  const bus = useRef(null)
  const reloj = useRef(0)
  const va = evaluarEnvios(objetivo, niveles)

  useEffect(
    () => () => {
      bucle.current?.parar()
    },
    [],
  )

  const cuadro = (t) => {
    const e = estado.current
    const dt = e.antes === null ? 0 : Math.min(100, t - e.antes)
    e.antes = t
    if (!e.listo) {
      e.tiempo = evaluarEnvios(objetivo, e.niveles) === 'bien' ? e.tiempo + dt : 0
      if (e.tiempo >= OIR) {
        e.listo = true
        setListo(true)
      }
    }
    reloj.current = requestAnimationFrame(cuadro)
  }

  const empezar = () => {
    quitarCadenas()
    soloCanales(null)
    const elBus = ponerBus({ efecto: paso.efecto, envios: estado.current.niveles })
    bus.current = elBus
    const b = bucleSonido(paso.fuente, {
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj.current)
        elBus.quitar()
        if (bus.current === elBus) bus.current = null
        estado.current.antes = null
        estado.current.tiempo = 0
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
    reloj.current = requestAnimationFrame(cuadro)
  }

  const cambiar = (canal, nivel) => {
    estado.current.niveles = { ...estado.current.niveles, [canal]: nivel }
    setNiveles(estado.current.niveles)
    bus.current?.enviar(canal, nivel)
  }

  const AVISOS = {
    retumba: { titulo: 'Retumba', texto: 'Los graves llenaron el cuarto. Baja a cero el bombo y el 808.' },
    ahogada: { titulo: 'Se fue al fondo', texto: 'Tanta reverb aleja el sonido. Bájale un poco.' },
  }
  const aviso = sonando && !listo ? AVISOS[va] : null
  const ayuda = listo || aviso ? null : !sonando ? 'Dale a Reproducir' : va === 'bien' ? 'Así… escuchando' : 'Sube el envío de la caja y de la melodía'

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : aviso ? { tipo: 'mal', ...aviso } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, aviso?.titulo, objetivo, setAccion, siguiente]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Un canal con su perilla de envío y su cable hacia la reverb (`abajo` = la reverb queda encima). */
  const canal = (id, abajo) => {
    const c = SONIDO_MEZCLA[id]
    const nivel = niveles[id]
    const malo = !abajo && nivel > 0.05
    const [lo, hi] = objetivo.meta[id] ?? [0, 1]
    const bien = abajo ? nivel >= lo && nivel <= hi : !malo
    return (
      <div key={id} className={`flex ${abajo ? 'flex-col-reverse' : 'flex-col'}`} data-canal-envio={id} data-bien={bien || undefined}>
        <div className={`flex flex-col gap-1 rounded-2xl border-2 bg-white px-3 py-2.5 transition-colors duration-200 ${malo ? 'border-fijate' : 'border-zinc-200'}`}>
          <span className="flex items-center gap-2 text-base font-bold text-zinc-800">
            <span className="size-3 rounded-full" style={{ background: c.color }} />
            <span className="flex-1">{c.nombre}</span>
            {malo ? <Bombilla className="size-4 text-fijate-tinta" /> : bien && abajo ? <Check className="size-4 text-bien" /> : null}
          </span>
          <Perilla id={id} etiqueta="Envío" valor={nivel} onCambio={(v) => cambiar(id, v)} color={malo ? 'var(--color-fijate)' : color} />
        </div>
        {/* El cable: tan grueso como lo que manda. */}
        <div className="flex h-5 justify-center" aria-hidden>
          <motion.span
            className="h-full w-4 origin-center"
            initial={false}
            animate={{ scaleX: nivel > 0.01 ? 0.15 + nivel * 0.85 : 0 }}
            style={{ background: malo ? 'var(--color-fijate)' : c.color }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4" data-envios={listo ? 'listo' : va}>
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

      {/* La reverb en medio: los graves arriba, lo que se manda abajo; de cada canal sale su cable hacia ella. */}
      <div className="flex flex-col">
        <div className="grid grid-cols-2 gap-x-3">{objetivo.secos.map((id) => canal(id, false))}</div>
        <motion.div
          initial={false}
          animate={listo ? POP : { scale: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          data-caja-bus
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 font-titulo text-lg font-bold transition-colors duration-200"
          style={
            listo
              ? { background: 'var(--color-bien-relleno)', color: 'var(--color-blanco)' }
              : aviso
                ? { background: 'var(--color-fijate-suave)', color: 'var(--color-fijate-tinta)' }
                : { background: claro(color), color: tinta(color) }
          }
        >
          {listo && <Check className="size-5" />}
          Reverb · {LUGAR[paso.efecto.lugar].nombre}
        </motion.div>
        <div className="grid grid-cols-2 gap-x-3">{Object.keys(objetivo.meta).map((id) => canal(id, true))}</div>
      </div>
    </div>
  )
}
