import { useCallback, useEffect, useRef, useState } from 'react'
import { programar } from '../../audio/engine.js'
import { VOCES, descansosDe } from '../../theory/sobreAcorde.js'
import { midi, nombre, notaDesdeMidi } from '../../theory/notas.js'
import Pulsable from '../../ui/Pulsable.jsx'
import BotonSonido from '../BotonSonido.jsx'
import Piano from '../Piano.jsx'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'

const INTENTOS = 2
const n = (m) => nombre(notaDesdeMidi(m), { octava: false })
const VACIO = { fallos: 0, dice: null, fue: null }

/** Lo que toca el piano debajo. En un sus (7.3) la ronda trae las suyas, sin la tercera: es a donde se llega. */
const vocesDe = ({ acorde, voces }) => voces ?? VOCES[acorde]
/** Las del acorde donde descansa: el mismo, o `llega` si cambia (A4.3). */
const llegaDe = (ronda) => ronda.llega ?? vocesDe(ronda)

/** El acorde con la nota tensa encima y, si se da, a dónde va. */
const sonidoDe = (ronda, va = null) => ({
  bpm: 60,
  compases: 1,
  tiempos: 3,
  porTiempo: 1,
  groove: [
    { nota: vocesDe(ronda), inicio: 0, duracion: ronda.llega && va ? 1 : va ? 2.9 : 2, velocity: 0.42 },
    ...(ronda.llega && va ? [{ nota: ronda.llega, inicio: 1, duracion: 1.9, velocity: 0.42 }] : []),
    { nota: ronda.nota, inicio: 0, duracion: va ? 1 : 2, velocity: 0.8, inst: 'melodia' },
    ...(va ? [{ nota: va, inicio: 1, duracion: 1.9, velocity: 0.8, inst: 'melodia' }] : []),
  ],
})

/**
 * «¿A dónde va?» (P9 con cualquier acorde, M3.1): una nota sobre un acorde y se toca la tecla más cercana donde descansa, o «Ya descansa».
 * paso.objetivo { tipo: 'descansar', rondas: [{ acorde: 'C', nota: 'F4', bien, explicacion }] }. Dos intentos.
 * Con `voces` y `va` (A3.3), cualquier acorde: lo que suena debajo, sin su tercera, y la nota a la que llega.
 * Con `llega` (A4.3), al descansar cambia el acorde: `llega` = sus notas y `a` = su cifrado.
 */
export default function Descansar({ paso, setAccion, siguiente, completar, fallo }) {
  const { rondas } = paso.objetivo
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const [{ fallos, dice, fue }, setEstado] = useState(VACIO)
  const [aciertos, setAciertos] = useState(0)
  const ronda = rondas[r]
  const ultima = r === rondas.length - 1
  const espera = useRef(0)
  useEffect(() => () => clearTimeout(espera.current), [])

  const responde = useCallback(
    (nota) => {
      if (fue) return
      const m = midi(nota)
      const tensa = midi(ronda.nota)
      const van = ronda.va ? [midi(ronda.va)] : descansosDe(ronda.acorde, ronda.nota)
      const suya = llegaDe(ronda).some((x) => midi(x) % 12 === m % 12)
      const resuelve = (final) => {
        const b = sonidoDe(ronda, notaDesdeMidi(final)).groove
        clearTimeout(espera.current)
        espera.current = setTimeout(() => programar(b.map((e) => ({ ...e, t: e.inicio, duracion: e.duracion * 0.95, velocidad: e.velocity }))), 350)
      }
      if (van.includes(m)) {
        const total = aciertos + (fallos ? 0 : 1)
        setAciertos(total)
        setEstado({ fallos, dice: null, fue: { m, ok: true } })
        if (ultima) completar({ aciertos: total, total: rondas.length })
        return resuelve(m)
      }
      if (fallos + 1 >= INTENTOS) {
        setEstado({ fallos: fallos + 1, dice: null, fue: { m: van[0], ok: false } })
        fallo?.(r)
        if (ultima) completar({ aciertos, total: rondas.length })
        return resuelve(van[0])
      }
      setEstado({
        fallos: 1,
        fue: null,
        dice: van.includes(tensa)
          ? ['Mira otra vez el acorde.', '¿Esa nota **está en él**?']
          : m === tensa
            ? ['Todavía pide moverse.', ronda.llega ? `No es de **${ronda.a}**.` : 'Escúchala bien: no es de este acorde.']
            : suya
              ? ['Ahí también descansa, pero saltó.', 'Busca **más cerca**.']
              : [`Esa es ${n(m)}.`, ronda.llega ? `No es de **${ronda.a}**.` : 'Tampoco es del acorde.'],
      })
    },
    [fue, ronda, fallos, aciertos, ultima, r, rondas.length, completar, fallo],
  )

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: ultima,
      disabled: !fue,
      ayuda: fue || dice ? null : 'Toca la tecla donde descansa',
      feedback: fue
        ? { tipo: fue.ok ? 'bien' : 'error', titulo: fue.ok ? ronda.bien : midi(ronda.nota) === fue.m ? 'Ya descansaba.' : `Iba a ${n(fue.m)}.`, texto: ronda.explicacion }
        : dice
          ? { tipo: 'mal', titulo: dice[0], texto: dice[1], plegable: true }
          : null,
      onClick: () => {
        clearTimeout(espera.current)
        if (ultima) return siguiente()
        setR(r + 1)
        setEstado(VACIO)
      },
    })
  }, [fue, dice, ronda, r, ultima, setAccion, siguiente])

  const clase = llegaDe(ronda).map((x) => midi(x) % 12)
  const suaves = Array.from({ length: 24 }, (_, i) => 60 + i).filter((m) => clase.includes(m % 12) && m !== midi(ronda.nota)).map(notaDesdeMidi)
  return (
    <div className="flex flex-col gap-4" data-descansar={fue ? (fue.ok ? 'bien' : 'rojo') : dice ? 'aviso' : 'jugando'} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(fue)} />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xl font-semibold leading-snug">
          <span className="rounded-md bg-fijate-claro px-1.5 text-zinc-900 dark:text-fijate-tinta">{nombre(ronda.nota, { octava: false })}</span> sobre <span className="font-dato font-medium">{ronda.acorde}</span>
          {ronda.a && (
            <>
              {' '}y luego <span className="font-dato font-medium">{ronda.a}</span>
            </>
          )}
        </p>
        <BotonSonido key={r} sonido={{ ...sonidoDe(ronda, fue && fue.m !== midi(ronda.nota) ? notaDesdeMidi(fue.m) : null), etiqueta: 'Escuchar' }} className="min-h-12 shrink-0 py-1.5 pl-2 pr-4" />
      </div>
      <Piano startOctave={4} octaves={2} todas compacto sinEstado showLabels={false} marcadas={[ronda.nota]} suaves={suaves} estados={fue ? { [notaDesdeMidi(fue.m)]: fue.ok ? 'bien' : 'mal' } : undefined} onNoteOn={responde} />
      <Pulsable disabled={Boolean(fue)} onClick={() => responde(ronda.nota)} data-ya-descansa className="min-h-12 self-start rounded-2xl border border-zinc-200 bg-white px-5 text-base font-semibold text-zinc-800 disabled:opacity-40">
        Ya descansa
      </Pulsable>
    </div>
  )
}
