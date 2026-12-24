import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { anchoAPerilla, perillaAAncho, textoAncho } from '../../theory/ondas.js'
import { Check } from '../../ui/Iconos.jsx'
import { POP } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import DibujoOnda from '../DibujoOnda.jsx'
import Perilla from '../Perilla.jsx'
import Rich from '../Rich.jsx'
import { useOscilador } from '../useOscilador.js'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'
import { BotonBucle } from './SubidaEjercicio.jsx'

const NOTA = 'A2'
const OIR_ZONA = 800
/** Lo que vale como «igual», en recorrido de la perilla (a cada lado). */
const TOLERANCIA = 0.14

/**
 * Paso `ancho` (P3.1): una cuadrada que se adelgaza con la perilla Ancho (pulse width, 5–50 %).
 *  - objetivo { tipo: 'explorar', instruccion, zonas: [{ nombre, desde, hasta }], tituloBien, mensaje } (S3; no puntúa)
 *  - objetivo { tipo: 'igualar', instruccion, rondas: [{ valor, inicial, explicacion, pista }] } (S7 «Iguala de oído»):
 *    «Original · El tuyo»; oro con hacia dónde y luego el valor en rojo. PUNTÚA. El dibujo del original no se enseña.
 */
export default function AnchoEjercicio(props) {
  return props.paso.objetivo.tipo === 'igualar' ? <Igualar {...props} /> : <Explorar {...props} />
}

function Panel({ ancho, onAncho, color, oculto = false }) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">
      <div className="relative">
        <DibujoOnda valores={{ forma: 'pulso', ancho }} color={color} receta apagada={oculto} />
        {oculto && <span className="absolute -inset-1 grid place-items-center rounded-xl bg-white text-xl font-bold text-zinc-600">Escucha el original</span>}
      </div>
      <div className="flex justify-center">
        <Perilla id="ancho" etiqueta="Ancho" valor={anchoAPerilla(ancho)} texto={textoAncho(ancho)} paso={0.02} onCambio={onAncho && ((p) => onAncho(perillaAAncho(p)))} color={color} />
      </div>
    </div>
  )
}

function Instruccion({ texto }) {
  return (
    <p className="text-lg font-semibold leading-snug">
      <Rich>{texto}</Rich>
    </p>
  )
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const color = acentoLeccion(leccionId)
  const [ancho, setAncho] = useState(paso.inicial ?? 0.5)
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(zonas.map(() => 0))
  const { sonando, alternar } = useOscilador({ forma: 'pulso', ancho }, NOTA, (dt) =>
    zonas.forEach((z, i) => {
      if (ancho < z.desde || ancho > z.hasta) return
      tiempo.current[i] += dt
      if (tiempo.current[i] >= OIR_ZONA) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    }),
  )
  const listo = oidas.length === zonas.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Escucha cada casilla (${oidas.length}/${zonas.length})` : 'Dale a Reproducir y gira la perilla',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-4">
      <Instruccion texto={objetivo.instruccion} />
      <ul className="grid grid-cols-3 gap-2" aria-label="Lo que falta escuchar">
        {zonas.map((z, i) => {
          const ok = oidas.includes(i)
          return (
            <li key={z.nombre}>
              <motion.div
                initial={false}
                animate={ok ? POP : { scale: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                data-zona-efecto={z.nombre}
                data-oida={ok || undefined}
                className={`flex min-h-12 items-center justify-center gap-1 rounded-2xl border-2 px-1 text-base font-semibold transition-colors duration-200 ${ok ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-200 bg-white text-zinc-700'}`}
              >
                {ok && <Check className="size-4 shrink-0" />}
                {z.nombre}
              </motion.div>
            </li>
          )
        })}
      </ul>
      <Panel ancho={ancho} onAncho={setAncho} color={color} />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Igualar({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const { rondas, instruccion } = paso.objetivo
  const color = acentoLeccion(leccionId)
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const ronda = rondas[r]
  const [ancho, setAncho] = useState(rondas[0].inicial)
  const [original, setOriginal] = useState(true)
  const [aviso, setAviso] = useState(null) // 'hueco' | 'delgado': cómo es el original frente al tuyo
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null)
  const [aciertos, setAciertos] = useState(0)
  const [oidos, setOidos] = useState({ original: false, tuyo: false })
  const terminado = resultado !== null
  const suenaOriginal = original && !terminado
  const tiempo = useRef(0)
  const { sonando, alternar, empezar } = useOscilador({ forma: 'pulso', ancho: suenaOriginal ? ronda.valor : ancho }, NOTA, (dt) => {
    tiempo.current += dt
    if (tiempo.current < 600) return
    const cual = suenaOriginal ? 'original' : 'tuyo'
    setOidos((o) => (o[cual] ? o : { ...o, [cual]: true }))
  })
  const elegir = (si) => {
    tiempo.current = 0
    setOriginal(si)
    empezar({ onda: { forma: 'pulso', ancho: si ? ronda.valor : ancho } })
  }
  const listo = oidos.original && oidos.tuyo

  useEffect(() => {
    const ultima = r === rondas.length - 1
    if (terminado) {
      return setAccion({
        label: 'Continuar',
        avanza: ultima,
        feedback: { tipo: resultado === 'bien' ? 'bien' : 'error', titulo: `${resultado === 'bien' ? '¡Igual! ' : ''}Era ${textoAncho(ronda.valor)}.`, texto: ronda.explicacion },
        onClick: () => {
          if (ultima) {
            completar?.({ aciertos, total: rondas.length })
            return siguiente()
          }
          setR(r + 1)
          setAncho(rondas[r + 1].inicial)
          setOriginal(true)
          setIntentos(0)
          setResultado(null)
          setOidos({ original: false, tuyo: false })
          tiempo.current = 0
        },
      })
    }
    setAccion({
      label: 'Comprobar',
      disabled: !listo,
      ayuda: listo || aviso ? null : oidos.original ? 'Ahora escucha el tuyo' : 'Escucha el original',
      feedback: aviso
        ? { tipo: 'mal', titulo: aviso === 'hueco' ? 'Te pasaste: el original es más hueco.' : 'Te falta: el original es más delgado.', texto: ronda.pista }
        : null,
      onClick: () => {
        const d = anchoAPerilla(ancho) - anchoAPerilla(ronda.valor)
        setIntentos(intentos + 1)
        if (Math.abs(d) <= TOLERANCIA) {
          setAviso(null)
          setResultado('bien')
          if (intentos === 0) setAciertos(aciertos + 1)
        } else if (intentos === 0) setAviso(d < 0 ? 'hueco' : 'delgado')
        else {
          fallo?.(r)
          setAviso(null)
          setAncho(ronda.valor)
          setResultado('rojo')
        }
      },
    })
  }, [terminado, resultado, listo, oidos, aviso, intentos, ancho, r, ronda, rondas, aciertos, setAccion, siguiente, completar, fallo])

  return (
    <div className="flex flex-col gap-4" data-igualar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={terminado} />
      <Instruccion texto={instruccion} />
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-zinc-100 p-1">
        {[
          [true, 'Original', 'original'],
          [false, 'El tuyo', 'tuyo'],
        ].map(([si, texto, id]) => (
          <Pulsable
            key={id}
            data-ab={id}
            disabled={terminado}
            aria-pressed={suenaOriginal === si}
            onClick={() => elegir(si)}
            className={`min-h-11 rounded-xl text-base font-semibold transition-colors duration-200 ${suenaOriginal === si ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}
          >
            {texto}
          </Pulsable>
        ))}
      </div>
      <Panel
        ancho={ancho}
        oculto={suenaOriginal}
        color={resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color}
        onAncho={
          terminado
            ? undefined
            : (v) => {
                setAncho(v)
                setAviso(null)
                if (original) setOriginal(false)
              }
        }
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
