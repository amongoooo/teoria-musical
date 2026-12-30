import { useEffect, useRef } from 'react'
import { ABAJO_FRASE, ARRIBA_FRASE, BPM_FRASES, LARGO, MAXIMA, MINIMA, TERMINA, acordesDe, acordesSola, compasesDe, nombreDe, termina } from '../theory/frases.js'
import { Bombilla, Repaso } from '../ui/Iconos.jsx'
import { Notas, useMotivo } from './Motivo.jsx'
import { ponerLinea } from './Silueta.jsx'

const FILAS = ARRIBA_FRASE - ABAJO_FRASE + 1
const arribaDe = (e) => `${(100 * (ARRIBA_FRASE - e + 0.5)) / FILAS}%`

/**
 * El bucle de dos frases (o de la respuesta `sola`): cada una lleva su línea azul (`lineas`). `alOir(ms, x)`: x = el compás con su fracción.
 * `oir(f, estado)`: solo esa frase, una vez, con lo que acaba de cambiar.
 */
export function useFrases({ frases, ac }, { sola = false, alOir } = {}) {
  const lineas = [useRef(null), useRef(null)]
  const arma = (x) => ({
    compases: sola ? compasesDe(x.frases[1]) : compasesDe(...x.frases),
    acordes: sola ? acordesSola(x.ac[1]) : acordesDe(x.ac),
    bpm: BPM_FRASES,
    bateria: true,
  })
  const suena = useMotivo(arma({ frases, ac }), (dt, _, x) => {
    const f = sola ? 1 : Math.floor(x / 2)
    ponerLinea(lineas[f], (x % 2) / 2)
    ponerLinea(lineas[1 - f], null)
    alOir?.(dt, x)
  })
  useEffect(() => {
    if (!suena.sonando) lineas.forEach((l) => ponerLinea(l, null))
  }, [suena.sonando])
  return { ...suena, lineas, oir: (f, x) => suena.enBucle() || suena.tocar(sola ? 0 : 2 * f, 2, arma(x)) }
}

/**
 * CONTÉSTALE (R9, M3.4): la pregunta arriba y la respuesta abajo, dos compases cada una. Se arrastran las notas de `mueve` y se toca el último acorde.
 *  - frases, ac · mueve: [[frase, nota]] · acorde: [frases cuyo último acorde se cambia] · sola: solo la respuesta, en grande
 *  - elegida: [f, i], onElegir · onMover(f, i, e) · alSoltar(f) · onAcorde(f)
 *  - ver: enseña dónde está la tónica y cómo termina cada una · oro: ['16', 'ac0'] · estado: 'bien' | 'rojo', con `corregidos`
 */
export default function DosFrases({ frases, ac, mueve, acorde = [], sola = false, elegida, onElegir, onMover, alSoltar, onAcorde, ver = false, oro = [], estado = null, corregidos = [], lineas }) {
  return (
    <div className="flex flex-col gap-1" data-frases={frases.map((l) => l.map((z) => z[2]).join()).join('|')} data-acordes={ac.join()}>
      {[0, 1].slice(sola ? 1 : 0).map((f) => (
        <section key={f} aria-label={f ? 'Respuesta' : 'Pregunta'}>
          <p className="flex items-baseline justify-between text-base font-semibold text-zinc-600">
            {sola ? 'La frase' : f ? 'Respuesta' : 'Pregunta'}
            {ver && (
              <span className="text-melodia-tinta" data-termina={termina(frases[f], ac[f])}>
                {TERMINA[termina(frases[f], ac[f])]}
              </span>
            )}
          </p>
          <Papel
            {...{ f, ver, oro, estado, corregidos, elegida, onElegir, onMover, alSoltar, onAcorde }}
            alto={sola ? 'h-36' : 'h-20'}
            notas={frases[f]}
            ultimo={ac[f]}
            partida={Boolean(f)}
            mueve={mueve.filter((z) => z[0] === f).map((z) => z[1])}
            cambia={acorde.includes(f)}
            linea={lineas[f]}
          />
        </section>
      ))}
    </div>
  )
}

function Papel({ f, notas, ultimo, partida, mueve, cambia, alto, ver, oro, estado, corregidos, elegida, onElegir, onMover, alSoltar, onAcorde, linea }) {
  const jala = useRef(null)
  const activo = !estado && onMover
  const suya = (i) => elegida?.[0] === f && elegida[1] === i
  const color = (i) => {
    if (!mueve.includes(i)) return 'bg-zinc-500'
    if (estado) return corregidos.includes(`${f}${i}`) ? 'bg-mal-relleno' : 'bg-bien-relleno'
    return `${oro.includes(`${f}${i}`) ? 'bg-fijate ring-2 ring-zinc-900' : 'bg-melodia-relleno'} ${suya(i) ? 'outline outline-2 outline-offset-2 outline-zinc-900' : ''}`
  }
  const acordes = partida ? [['C', 50], ['G', 25], [ultimo, 25]] : [['C', 50], [ultimo, 50]]
  const deOro = oro.includes(`ac${f}`)
  const roja = estado === 'rojo' && corregidos.includes(`ac${f}`)
  return (
    <div className="relative isolate w-full select-none overflow-hidden rounded-3xl border border-zinc-200 bg-white" data-aire>
      <div
        className={`relative w-full ${alto} ${activo && mueve.length ? 'cursor-grab' : ''}`}
        style={{ touchAction: activo && mueve.length ? 'none' : undefined }}
        data-papel={f}
        onPointerDown={(e) => {
          if (!activo || !mueve.length) return
          const caja = e.currentTarget.getBoundingClientRect()
          const p = (LARGO * (e.clientX - caja.left)) / caja.width
          const lejos = (i) => Math.max(0, notas[i][0] - p, p - notas[i][0] - notas[i][1])
          const i = [...mueve].sort((a, b) => lejos(a) - lejos(b))[0]
          onElegir([f, i])
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = { i, y: e.clientY, e: notas[i][2], fila: caja.height / FILAS, movio: false }
        }}
        onPointerMove={(e) => {
          const j = jala.current
          if (!j) return
          const va = Math.max(MINIMA, Math.min(MAXIMA, j.e + Math.round((j.y - e.clientY) / j.fila)))
          if (va === notas[j.i][2]) return
          j.movio = true
          onMover(f, j.i, va, true)
        }}
        onPointerUp={() => {
          if (jala.current?.movio) alSoltar(f)
          jala.current = null
        }}
        onPointerCancel={() => (jala.current = null)}
      >
        {ver && [0, 7].map((e) => <span key={e} className="pointer-events-none absolute inset-x-0 h-2.5 -translate-y-1/2 bg-melodia-suave" style={{ top: arribaDe(e) }} />)}
        <span className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-zinc-200" />
        <Notas notas={notas} abajo={ABAJO_FRASE} arriba={ARRIBA_FRASE} largo={LARGO} clase={color} />
        {activo &&
          mueve.map((i) => (
            <button
              key={i}
              type="button"
              data-nota={`${f}${i}`}
              data-oro={oro.includes(`${f}${i}`) || undefined}
              aria-label={`${f ? 'Respuesta' : 'Pregunta'}, nota ${i + 1}: ${nombreDe(notas[i][2])}${oro.includes(`${f}${i}`) ? ', por revisar' : ''}`}
              onFocus={(e) => e.target.matches(':focus-visible') && onElegir([f, i])}
              onKeyDown={(e) => {
                const mas = { ArrowUp: 1, ArrowDown: -1 }[e.key]
                if (!mas) return
                e.preventDefault()
                onMover(f, i, notas[i][2] + mas)
              }}
              className="absolute h-6 -translate-y-1/2 rounded-full"
              style={{ left: `${(100 * notas[i][0]) / LARGO}%`, width: `${(100 * notas[i][1]) / LARGO}%`, top: arribaDe(notas[i][2]) }}
            />
          ))}
      </div>
      <div className="flex border-t border-zinc-200 font-dato text-base font-medium">
        {acordes.map(([a, ancho], k) => {
          const toca = cambia && k === acordes.length - 1
          const clase = `flex items-center justify-center gap-1 ${k ? 'border-l border-zinc-200' : ''} ${cambia ? 'min-h-11' : 'h-6'}`
          return toca && !estado ? (
            <button
              key={k}
              type="button"
              data-cambia-acorde={f}
              data-oro={deOro || undefined}
              aria-label={`Último acorde: ${a}. Cambiar a ${a === 'C' ? 'G' : 'C'}`}
              onClick={() => onAcorde(f)}
              className={`${clase} ${deOro ? 'bg-fijate-suave text-fijate-tinta' : 'bg-melodia-suave text-melodia-tinta'}`}
              style={{ width: `${ancho}%` }}
            >
              {deOro && <Bombilla className="size-4" />}
              {a} <span aria-hidden>⇄</span>
            </button>
          ) : (
            <span key={k} className={`${clase} ${toca && roja ? 'bg-mal-suave text-mal-tinta' : 'text-zinc-700'}`} style={{ width: `${ancho}%` }}>
              {toca && roja && <Repaso className="size-4" />}
              {a}
            </span>
          )
        })}
      </div>
      <span ref={linea} className="pointer-events-none absolute inset-y-0 z-20 w-0.5 rounded-full bg-sky-500 opacity-0" />
    </div>
  )
}

/** Una frase en chiquito: en respuestas (con `casa`, la tónica como franja y la última nota resaltada; `color` = el escalón que va en oro) y al Emparejar. */
export function FraseChica({ notas, casa = false, color = null, largo = LARGO, alto = 76 }) {
  return (
    <div className="relative w-full overflow-hidden rounded-lg bg-zinc-100" style={{ height: alto }} role="img" aria-label={casa ? 'La frase y dónde termina' : 'El dibujo de la frase'} data-frase-chica>
      {casa && [0, 7].map((e) => <span key={e} className="absolute inset-x-0 h-2 -translate-y-1/2 bg-melodia/30" style={{ top: arribaDe(e) }} />)}
      <Notas notas={notas} abajo={ABAJO_FRASE} arriba={ARRIBA_FRASE} largo={largo} alto={5} clase={(i) => (color !== null && (((notas[i][2] - color) % 7) + 7) % 7 === 0 ? 'bg-fijate' : casa && i < notas.length - 1 ? 'bg-zinc-500' : 'bg-melodia-relleno')} />
    </div>
  )
}
