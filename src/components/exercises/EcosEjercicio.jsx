import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { latenciaAudio, pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { acentoLeccion } from '../../content/index.js'
import { FIGURA, delay, duracionPaso, loopEco, pasosEco } from '../../theory/ecos.js'
import { Check, Repaso } from '../../ui/Iconos.jsx'
import { ENTRA_DERECHA, POP } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import Rich from '../Rich.jsx'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'

const PASOS = Array.from({ length: 16 }, (_, i) => i + 1)
/** Cuántos ecos se piden. */
const ECOS = 3

/** El golpe con sus ecos (solo la caja pasa por el delay: el pulso se queda seco). */
const sonidoDe = (figura) => loopEco('pulso', { vueltas: 1, efectos: { caja: [delay(figura, { feedback: 0.6, mezcla: 0.45 })] } })

/**
 * Paso `ecos` (S11 «¿Dónde cae el eco?», P2.8; propuesta: https://claude.ai/artifact/UgwsnPRH7MQAkPDK5azrcZ): los 16 pasos
 * del compás con un golpe en el 1; se tocan las casillas donde caen sus tres primeros ecos. Al acertar (o al enseñar la
 * respuesta) suena y cada casilla se enciende con su eco.
 * Dos intentos: al 1.º con errores, las buenas se quedan en verde y las que sobran se desmarcan (oro); al 2.º, las que
 * faltaban salen en ROJO y la ronda va al repaso (`fallo(r)`).
 *
 * paso: { rondas: [{ figura: 'puntillo' (theory/ecos.js), pregunta, pista, explicacion }] }
 */
export default function EcosEjercicio({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const { rondas } = paso
  const color = acentoLeccion(leccionId)
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const [marcadas, setMarcadas] = useState([])
  const [fijas, setFijas] = useState([]) // buenas del primer intento
  const [aviso, setAviso] = useState(null)
  const [resultado, setResultado] = useState(null) // null | 'bien' | 'mal'
  const [aciertos, setAciertos] = useState(0)
  const [sonando, setSonando] = useState(false)
  const [encendido, setEncendido] = useState(null)
  const luces = useRef([])
  const ronda = rondas[r]
  const ultima = r === rondas.length - 1
  const respondida = resultado !== null

  const apagar = () => {
    luces.current.forEach(clearTimeout)
    luces.current = []
    setEncendido(null)
  }
  useEffect(
    () => () => {
      luces.current.forEach(clearTimeout)
      pararProgramado()
    },
    [],
  )

  /** Toca el golpe y sus ecos; con `ver`, las casillas se encienden (solo con la respuesta ya a la vista). */
  const tocar = useCallback((figura, ver) => {
    apagar()
    reproducir(sonidoDe(figura), {
      alParar: () => {
        setSonando(false)
        apagar()
      },
    })
    setSonando(true)
    if (!ver) return
    for (const p of [1, ...pasosEco(figura, ECOS)]) {
      const ms = (0.05 + latenciaAudio() + (p - 1) * duracionPaso()) * 1000
      luces.current.push(setTimeout(() => setEncendido(p), ms), setTimeout(() => setEncendido((e) => (e === p ? null : e)), ms + 150))
    }
  }, [])

  useEffect(() => {
    if (!respondida) {
      const faltan = ECOS - marcadas.length
      setAccion({
        label: 'Comprobar',
        disabled: faltan > 0,
        ayuda: faltan > 0 && !aviso ? `Toca ${faltan === ECOS ? 'tres casillas' : faltan === 1 ? 'una más' : `${faltan} más`}` : null,
        feedback: aviso ? { tipo: 'mal', titulo: aviso, texto: ronda.pista } : null,
        onClick: () => {
          const buenas = pasosEco(ronda.figura, ECOS)
          const bien = marcadas.filter((p) => buenas.includes(p))
          if (bien.length < ECOS && !aviso) {
            setFijas(bien)
            setMarcadas(bien)
            setAviso(bien.length === 0 ? 'Todavía no.' : `Te falta${ECOS - bien.length === 1 ? '' : 'n'} ${ECOS - bien.length}.`)
            return
          }
          const acerto = bien.length === ECOS
          const total = aciertos + (acerto && !aviso ? 1 : 0)
          setAciertos(total)
          setResultado(acerto ? 'bien' : 'mal')
          if (!acerto) fallo?.(r)
          tocar(ronda.figura, true)
          if (ultima) completar?.({ aciertos: total, total: rondas.length })
        },
      })
      return
    }
    setAccion({
      label: 'Continuar',
      avanza: ultima,
      feedback:
        resultado === 'bien'
          ? { tipo: 'bien', titulo: `¡Ahí caen! ${pasosEco(ronda.figura, ECOS).join(' · ')}`, texto: ronda.explicacion }
          : { tipo: 'error', titulo: `Caían en ${pasosEco(ronda.figura, ECOS).join(' · ')}`, texto: ronda.explicacion },
      onClick: () => {
        if (ultima) return siguiente()
        pararProgramado()
        setR(r + 1)
        setMarcadas([])
        setFijas([])
        setAviso(null)
        setResultado(null)
      },
    })
  }, [respondida, resultado, marcadas, aviso, aciertos, ultima, r, ronda, rondas.length, tocar, setAccion, siguiente, completar, fallo])

  const alternar = (p) => {
    if (respondida || p === 1 || fijas.includes(p)) return
    setMarcadas((m) => {
      if (m.includes(p)) return m.filter((x) => x !== p)
      if (m.length < ECOS) return [...m, p]
      // Ya hay tres: la nueva toma el lugar de la más vieja que no esté fija.
      const vieja = m.find((x) => !fijas.includes(x))
      return [...m.filter((x) => x !== vieja), p]
    })
  }

  const estadoDe = (p) => {
    if (p === 1) return 'golpe'
    const m = marcadas.includes(p)
    if (!respondida) return fijas.includes(p) ? 'bien' : m ? 'marcada' : null
    if (pasosEco(ronda.figura, ECOS).includes(p)) return m ? 'bien' : 'falta'
    return m ? 'sobra' : null
  }

  return (
    <div className="flex flex-col gap-6" data-ecos={resultado ?? (aviso ? 'aviso' : 'jugando')}>
      <Rondas total={rondas.length} actual={r} hecha={respondida} />
      <motion.div key={r} {...ENTRA_DERECHA} className="flex flex-col gap-5">
        <p className="text-xl font-semibold leading-snug sm:text-2xl">
          <Rich>{ronda.pregunta}</Rich>
        </p>
        <Pulsable
          onClick={() => (sonando ? pararProgramado() : tocar(ronda.figura, respondida))}
          data-escuchar-ecos
          aria-pressed={sonando}
          className={`flex min-h-12 items-center gap-3 self-start rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
            sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
          }`}
        >
          <IconoPlay sonando={sonando} />
          {FIGURA[ronda.figura].nombre}
        </Pulsable>
        <div className="grid grid-cols-8 gap-x-1 gap-y-2" role="group" aria-label="Los 16 pasos del compás">
          {PASOS.map((p) => (
            <Casilla key={p} paso={p} estado={estadoDe(p)} encendida={encendido === p} color={color} onClick={() => alternar(p)} />
          ))}
        </div>
      </motion.div>
    </div>
  )
}

const NOMBRE_ESTADO = { golpe: 'el golpe', bien: 'correcta', falta: 'aquí caía', sobra: 'no era aquí' }

/** Un paso del compás. Los tiempos se distinguen por el fondo, como en el Channel rack. */
function Casilla({ paso, estado, encendida, color, onClick }) {
  const ESTILOS = {
    golpe: { background: 'var(--color-zinc-900)', color: 'var(--color-white)', borderColor: 'transparent' },
    marcada: { background: color, color: 'var(--color-blanco)', borderColor: color },
    bien: { background: 'var(--color-bien-relleno)', color: 'var(--color-blanco)', borderColor: 'var(--color-bien-relleno)' },
    falta: { background: 'var(--color-mal-suave)', color: 'var(--color-mal-tinta)', borderColor: 'var(--color-mal)' },
    sobra: { color: 'var(--color-zinc-500)', borderColor: 'var(--color-zinc-200)', textDecoration: 'line-through' },
  }
  const par = Math.floor((paso - 1) / 4) % 2 === 0
  return (
    <Pulsable
      onClick={onClick}
      aria-label={`Paso ${paso}${NOMBRE_ESTADO[estado] ? `, ${NOMBRE_ESTADO[estado]}` : ''}`}
      aria-pressed={estado === 'marcada' || estado === 'bien'}
      aria-disabled={paso === 1 || undefined}
      animate={estado === 'bien' || encendida ? POP : { scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      data-paso-eco={paso}
      data-estado={estado ?? undefined}
      className={`flex h-14 min-w-0 flex-col items-center justify-center rounded-xl border-2 font-dato text-base font-medium tabular-nums transition-colors duration-150 ${
        par ? 'border-zinc-300 bg-white' : 'border-zinc-200 bg-zinc-100'
      } ${encendida ? 'ring-4 ring-sky-300' : ''}`}
      style={ESTILOS[estado]}
    >
      {paso}
      {estado === 'bien' && <Check className="size-3.5" />}
      {estado === 'falta' && <Repaso className="size-3.5" />}
    </Pulsable>
  )
}
