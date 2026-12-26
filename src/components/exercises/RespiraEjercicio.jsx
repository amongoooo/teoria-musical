import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CANALES, soloCanales } from '../../audio/canales.js'
import { ponerMixer } from '../../audio/mixer.js'
import { cargarDinamicaFina } from '../../audio/dinamicaFina.js'
import { PERILLAS, aPerilla, aValor, ponerCadena, quitarCadenas } from '../../audio/efectos.js'
import { bucleCompases, latenciaAudio, tiempoAudio } from '../../audio/engine.js'
import { eventosBucle } from '../../audio/sonido.js'
import { acentoLeccion } from '../../content/index.js'
import { golpesDe } from '../../theory/sidechain.js'
import { FRASE, muestrasToma, tomasDe } from '../../theory/voz.js'
import { RESORTE } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import DibujoRespira from '../DibujoRespira.jsx'
import Perilla from '../Perilla.jsx'
import Rich from '../Rich.jsx'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'

/** Los pasos en que canta la voz. */
const TRAMOS_VOZ = FRASE.map((s) => [s.paso, s.paso + s.largo])
/** Tiempo sonando antes de poder comprobar (ms). */
const OIR = 1500
/** Bombo fantasma: tiempo oyéndolo mudo, con la llave cambiada (ms): un compás largo. */
const OIR_FANTASMA = 2500
const PERILLAS_RESPIRA = ['baja', 'release']

/** Qué le falla a una curva contra su meta: 'poco' | 'lento' | 'rapido' | 'mucho' | null (en este orden se avisa). */
export function fallaRespira({ baja, release }, meta) {
  if (baja < meta.baja[0]) return 'poco'
  if (release > meta.release[1]) return 'lento'
  if (release < meta.release[0]) return 'rapido'
  if (baja > meta.baja[1]) return 'mucho'
  return null
}

/**
 * Paso `respira` (S14 «Que respire», P2.10; propuesta: https://claude.ai/artifact/X1Hct5c2Zy3PXHwigZBdy2): el volumen de un
 * sonido que se agacha con cada bombo, dibujado sobre el compás, con un punto que se arrastra (abajo = baja más; a la
 * derecha = tarda más en volver) mientras suena. Las perillas Baja y Release hacen lo mismo.
 *
 * paso: { fuente, canal: 'acordes', efecto: sidechain({ baja, release }), objetivo }
 *  - objetivo { tipo: 'soltar', rondas: [{ instruccion, meta: { baja: [8, 18], release: [0.3, 0.49] }, solucion: { baja,
 *      release }, avisos: { poco, lento, rapido, mucho: [título, texto] }, tituloBien, explicacion }] }
 *      → Comprobar con dos intentos: al 1.º, oro con lo que falla; al 2.º, la curva buena en ROJO (la tuya queda
 *        punteada) y va al repaso. PUNTÚA.
 *    Con `llave: 'voz'` (P4.4) la fuente trae su voz, lo agachado la sigue mientras canta (`sigue: true`) y `piso` = lo más que baja.
 *  - objetivo { tipo: 'fantasma', instruccion, tituloBien, mensaje } → además se pinta la LLAVE en los 16 pasos y el bombo
 *      se puede silenciar (lo agachado lo sigue escuchando). Listo al cambiar la llave y oírla con el bombo mudo. No puntúa.
 */
export default function RespiraEjercicio({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const { fuente, canal = 'acordes', efecto, objetivo, piso } = paso
  const tramos = paso.llave === 'voz' ? TRAMOS_VOZ : null
  const libre = objetivo.tipo === 'fantasma'
  const rondas = libre ? [objetivo] : objetivo.rondas
  const color = acentoLeccion(leccionId)
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const ronda = rondas[r]
  const inicio = { ...efecto, ...ronda.inicial }
  const [valores, setValores] = useState(inicio)
  const [golpes, setGolpes] = useState(() => golpesDe(fuente))
  const [mudo, setMudo] = useState(false)
  const [sonando, setSonando] = useState(false)
  const [oido, setOido] = useState(false)
  const [aviso, setAviso] = useState(null) // lo que falló en el 1.er intento
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null) // null | 'bien' | 'rojo'
  const [mia, setMia] = useState(null) // la curva del usuario, cuando sale la respuesta
  const aciertos = useRef(0)
  const dibujo = useRef(null)
  const bucle = useRef(null)
  const cadena = useRef(null)
  const reloj = useRef(0)
  const vivo = useRef({})
  Object.assign(vivo.current, { valores, golpes, mudo, cambiada: golpes.join() !== golpesDe(fuente).join() })
  useEffect(() => {
    cargarDinamicaFina()
    return () => bucle.current?.parar()
  }, [])

  const respondida = resultado !== null
  const ultima = r === rondas.length - 1

  const silenciar = (si) => soloCanales(si ? CANALES.filter((c) => c !== 'bombo') : null)

  const empezar = () => {
    quitarCadenas()
    silenciar(vivo.current.mudo)
    const c = ponerCadena([{ ...vivo.current.valores }], { canal })
    cadena.current = c
    const mixer = fuente.mixer && ponerMixer(fuente.mixer)
    tomasDe(fuente).forEach(muestrasToma)
    const resto = tramos ? fuente : { ...fuente, groove: fuente.groove.filter((e) => e.nota !== 'kick') }
    const { eventos, bpm, tiempos } = eventosBucle(resto)
    const bombo = fuente.groove.find((e) => e.nota === 'kick')?.velocity ?? 0.8
    // La llave se lee en cada compás: lo que se pinta se oye a la vuelta siguiente.
    const b = bucleCompases(() => (tramos ? eventos : [...eventos, ...vivo.current.golpes.map((p) => ({ nota: 'kick', t: p / 4, duracion: 0.2, velocity: bombo }))]), {
      bpm,
      tiempos,
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj.current)
        c.quitar()
        if (mixer) setTimeout(mixer.quitar, 300)
        cadena.current = null
        soloCanales(null)
        dibujo.current?.reiniciar()
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
    let antes = null
    let tiempo = 0
    const cuadro = () => {
      const t = performance.now()
      const dt = antes === null ? 0 : Math.min(100, t - antes)
      antes = t
      const v = vivo.current
      dibujo.current?.pintar({ pos: (tiempoAudio() - latenciaAudio() - b.inicio) / b.compas })
      const cuenta = !libre || (v.mudo && v.cambiada && v.golpes.length > 0)
      tiempo = cuenta ? tiempo + dt : 0
      if (tiempo >= (libre ? OIR_FANTASMA : OIR)) setOido(true)
      reloj.current = requestAnimationFrame(cuadro)
    }
    reloj.current = requestAnimationFrame(cuadro)
  }

  const poner = (v) => {
    setValores((x) => ({ ...x, ...v }))
    cadena.current?.poner(0, v)
  }
  const mover = (v) => {
    if (respondida) return
    poner(v)
    if (aviso) setAviso(null)
  }
  const pintar = (p) => setGolpes((g) => (g.includes(p) ? g.filter((x) => x !== p) : [...g, p].sort((a, b) => a - b)))
  const enmudecer = (si) => {
    setMudo(si)
    if (sonando) silenciar(si)
  }

  useEffect(() => {
    if (libre) {
      const cambiada = golpes.join() !== golpesDe(fuente).join()
      const ayuda = !sonando ? 'Dale a Reproducir' : !cambiada ? 'Cambia la llave: enciende o apaga pasos' : !golpes.length ? 'Sin llave nadie se agacha: pinta un paso' : !mudo ? 'Ahora, el bombo en Mudo' : 'Así… escucha'
      setAccion({
        label: 'Continuar',
        avanza: true,
        disabled: !oido,
        ayuda: oido ? null : ayuda,
        feedback: oido ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
        onClick: siguiente,
      })
      return
    }
    if (respondida) {
      setAccion({
        label: 'Continuar',
        avanza: ultima,
        feedback:
          resultado === 'bien'
            ? { tipo: 'bien', titulo: ronda.tituloBien ?? '¡Respira!', texto: ronda.explicacion }
            : { tipo: 'error', titulo: 'Así respira mejor.', texto: ronda.explicacion },
        onClick: () => {
          if (ultima) {
            completar?.({ aciertos: aciertos.current, total: rondas.length })
            return siguiente()
          }
          setR(r + 1)
          poner(rondas[r + 1].inicial ?? { baja: efecto.baja, release: efecto.release })
          setAviso(null)
          setIntentos(0)
          setResultado(null)
          setMia(null)
        },
      })
      return
    }
    setAccion({
      label: 'Comprobar',
      disabled: !oido,
      ayuda: oido || aviso ? null : sonando ? 'Escúchalo un momento' : 'Dale a Reproducir',
      feedback: aviso ? { tipo: 'mal', titulo: ronda.avisos[aviso][0], texto: ronda.avisos[aviso][1] } : null,
      onClick: () => {
        const falla = fallaRespira(valores, ronda.meta)
        setIntentos(intentos + 1)
        if (!falla) {
          if (intentos === 0) aciertos.current += 1
          setAviso(null)
          setResultado('bien')
        } else if (intentos === 0) setAviso(falla)
        else {
          fallo?.(r)
          setMia(valores)
          poner(ronda.solucion)
          setAviso(null)
          setResultado('rojo')
        }
      },
    })
  }, [libre, golpes, mudo, sonando, oido, aviso, intentos, resultado, respondida, ultima, r, ronda, valores, setAccion, siguiente, completar, fallo]) // eslint-disable-line react-hooks/exhaustive-deps

  const tono = resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color
  return (
    <div className="flex flex-col gap-4" data-respira={libre ? (oido ? 'listo' : 'jugando') : (resultado ?? (aviso ? `aviso-${aviso}` : 'jugando'))}>
      <Rondas total={rondas.length} actual={r} hecha={respondida} />
      <p className="text-lg font-semibold leading-snug">
        <Rich>{ronda.instruccion}</Rich>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pulsable
          onClick={() => (sonando ? bucle.current?.parar() : empezar())}
          data-panel-play
          aria-pressed={sonando}
          className={`flex min-h-12 items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
            sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
          }`}
        >
          <IconoPlay sonando={sonando} />
          {sonando ? 'Parar' : 'Reproducir'}
        </Pulsable>
        {libre && <BomboMudo mudo={mudo} onElegir={enmudecer} />}
      </div>
      <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-4">
        <DibujoRespira ref={dibujo} valores={valores} golpes={golpes} bpm={fuente.bpm} quien={canal} color={tono} mudo={mudo} tramos={tramos} pasos={tramos ? 32 : 16} piso={piso} onPunto={respondida ? undefined : mover} otra={mia} />
        {libre && (
          <div className="grid grid-cols-8 gap-x-1 gap-y-2" role="group" aria-label="La llave: los 16 pasos del compás">
            {Array.from({ length: 16 }, (_, p) => {
              const si = golpes.includes(p)
              return (
                <Pulsable
                  key={p}
                  onClick={() => pintar(p)}
                  aria-label={`Paso ${p + 1}`}
                  aria-pressed={si}
                  data-paso-llave={p + 1}
                  className={`h-11 min-w-0 rounded-xl border-2 font-dato text-sm font-medium tabular-nums transition-colors duration-150 ${
                    si ? 'border-fijate bg-fijate text-negro' : Math.floor(p / 4) % 2 ? 'border-zinc-200 bg-zinc-100 text-zinc-500' : 'border-zinc-300 bg-white text-zinc-500'
                  }`}
                >
                  {p + 1}
                </Pulsable>
              )
            })}
          </div>
        )}
        <div className="flex justify-center gap-x-10">
          {PERILLAS_RESPIRA.map((clave) => {
            const id = `sidechain.${clave}`
            const p = PERILLAS[id]
            return (
              <Perilla
                key={clave}
                id={clave}
                etiqueta={p.nombre}
                valor={clave === 'baja' && piso ? valores.baja / piso : aPerilla(id, valores[clave])}
                texto={p.texto(valores[clave])}
                paso={clave === 'baja' && piso ? 1 / piso : p.paso ? p.paso / (p.max - p.min) : 0.01}
                onCambio={respondida ? undefined : (x) => mover({ [clave]: clave === 'baja' && piso ? Math.round(x * piso) : aValor(id, x) })}
                color={tono}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** «Se oye · Mudo»: el bombo en silencio después de la llave (lo agachado lo sigue escuchando). */
function BomboMudo({ mudo, onElegir }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-semibold text-zinc-600">Bombo</span>
      <div role="radiogroup" aria-label="Bombo" className="grid grid-cols-[auto_auto] gap-1 rounded-2xl bg-zinc-100 p-1">
        {[
          [false, 'Se oye'],
          [true, 'Mudo'],
        ].map(([si, nombre]) => {
          const activa = mudo === si
          return (
            <button
              key={nombre}
              type="button"
              role="radio"
              aria-checked={activa}
              data-bombo={si ? 'mudo' : 'suena'}
              onClick={() => onElegir(si)}
              className={`relative min-h-11 rounded-xl px-3 text-sm font-bold whitespace-nowrap transition-colors duration-200 ${activa ? 'text-zinc-900' : 'text-zinc-500'}`}
            >
              {activa && <motion.span layoutId="bombo-mudo" transition={RESORTE.pulsar} className="absolute inset-0 rounded-xl bg-white shadow-sm" />}
              <span className="relative">{nombre}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
