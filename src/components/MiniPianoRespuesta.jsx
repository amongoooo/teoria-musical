import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { Note } from 'tonal'
import { pararProgramado, playNotes, programar } from '../audio/engine.js'
import { nombre } from '../theory/notas.js'
import { esNegra, notasPiano } from '../theory/pianoRespuesta.js'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'

// Medidas del dibujo (unidades del viewBox; el ancho real lo da la tarjeta).
const B = 20 // ancho de una blanca
const ALTO = 62
const N_ANCHO = 12
const N_ALTO = 39

/**
 * MINI PIANO DE LA RESPUESTA (entrega 3 de Banderas y Apuntes; propuesta: https://claude.ai/artifact/1J3oWiHKhf6J29pzSmNsZu):
 * en la tarjeta de la respuesta, solo cuando ya se ve (acierto o rojo; nunca con el oro, que la regalaría). Las notas de
 * la respuesta en el color del área, las alteraciones en ORO (en un cambio, las notas nuevas), la tónica o fundamental
 * con un aro y, en un cambio, las de antes punteadas. Tocar una tecla la hace sonar; «Escuchar» toca la escala o el
 * acorde (cada tecla se enciende al sonar). El teclado siempre en claro (`tema-claro`), como el de la vista previa.
 * `piano` = el dato de la ronda (theory/pianoRespuesta.js); `acento` = el color del área.
 */
export default function MiniPianoRespuesta({ piano, acento = 'var(--color-zinc-900)' }) {
  const datos = useMemo(() => notasPiano(piano), [piano])
  const reducir = useReducedMotion()
  const [sonando, setSonando] = useState(null) // midi de la tecla que suena con «Escuchar»
  const [escuchando, setEscuchando] = useState(false)
  useEffect(() => () => pararProgramado(), [])

  const { midis, raiz, desde, hasta } = datos
  const encendidas = new Set(midis)
  const oro = new Set(datos.oro)
  const antes = new Set(datos.antes)
  const blancas = []
  for (let m = desde; m <= hasta; m++) if (!esNegra(m)) blancas.push(m)
  const x = (m) => (esNegra(m) ? blancas.indexOf(m - 1) * B + B - N_ANCHO / 2 : blancas.indexOf(m) * B)
  const orden = (m) => midis.indexOf(m) // para encenderlas una tras otra al aparecer

  const nombreDe = (m) => datos.notas[midis.indexOf(m)] ?? Note.fromMidiSharps(m)
  const tocar = (m) => playNotes(nombreDe(m), { duracion: 0.7 })
  const escuchar = () => {
    // Escala: nota a nota. Acorde: arpegio y luego todas juntas (como en las lecciones).
    const paso = 0.32
    const eventos = datos.notas.map((n, i) => ({ nota: n, t: i * paso, duracion: 0.55, velocidad: 0.8 }))
    if (datos.junto) datos.notas.forEach((n) => eventos.push({ nota: n, t: datos.notas.length * paso + 0.15, duracion: 1.2, velocidad: 0.75 }))
    setEscuchando(true)
    programar(eventos, {
      alSonar: (e) => setSonando(Note.midi(e.nota)),
      alParar: () => {
        setSonando(null)
        setEscuchando(false)
      },
    })
  }

  const relleno = (m, negra) => (oro.has(m) ? 'var(--color-fijate)' : encendidas.has(m) ? acento : negra ? 'var(--color-zinc-800)' : 'var(--color-blanco)')
  const tecla = (m) => {
    const negra = esNegra(m)
    const lit = encendidas.has(m)
    const ancho = negra ? N_ANCHO : B
    const alto = negra ? N_ALTO : ALTO
    const i = orden(m)
    return (
      <g key={m} data-tecla={m} data-estado={oro.has(m) ? 'oro' : lit ? 'nota' : antes.has(m) ? 'antes' : undefined} onClick={() => tocar(m)} className="cursor-pointer">
        <motion.rect
          x={x(m) + (negra ? 0 : 0.5)}
          y={0}
          width={ancho - (negra ? 0 : 1)}
          height={alto}
          rx={negra ? 2.5 : 3.5}
          initial={lit && !reducir ? { fill: negra ? 'var(--color-zinc-800)' : 'var(--color-blanco)' } : false}
          animate={{ fill: relleno(m, negra), opacity: sonando === m ? 0.55 : 1 }}
          transition={{ fill: { duration: 0.25, delay: lit && !reducir ? 0.15 + i * 0.05 : 0 }, opacity: { duration: 0.12 } }}
          style={{ stroke: negra ? 'none' : 'var(--color-zinc-300)', strokeWidth: 1 }}
        />
        {raiz === m && (
          <circle cx={x(m) + ancho / 2} cy={alto - (negra ? 7 : 9)} r={negra ? 3.6 : 4.6} fill="none" stroke="var(--color-blanco)" strokeWidth={1.8} data-raiz />
        )}
        {antes.has(m) && (
          <rect
            x={x(m) + (negra ? 1.5 : 3)}
            y={alto - (negra ? 16 : 22)}
            width={ancho - (negra ? 3 : 6)}
            height={negra ? 13 : 17}
            rx={2.5}
            fill="none"
            stroke="var(--color-fijate-tinta)"
            strokeWidth={1.6}
            strokeDasharray="3 2.4"
            data-antes
          />
        )}
      </g>
    )
  }

  const nombres = datos.notas.map((n) => nombre(n, { octava: false })).join(', ')
  const negras = []
  for (let m = desde; m <= hasta; m++) if (esNegra(m)) negras.push(m)

  return (
    <motion.div
      data-mini-piano-respuesta
      initial={reducir ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={RESORTE.suave}
      className="flex flex-col gap-2"
    >
      <div className="tema-claro overflow-hidden rounded-xl border border-zinc-300 bg-white">
        <svg viewBox={`0 0 ${blancas.length * B} ${ALTO}`} className="block h-auto w-full touch-manipulation" role="img" aria-label={`Teclado con las notas: ${nombres}`}>
          {blancas.map(tecla)}
          {negras.map(tecla)}
        </svg>
      </div>
      <div className="flex items-center gap-2">
        <ul className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium" aria-hidden>
          <li className="inline-flex items-center gap-1">
            <span className="size-3 rounded-[3px]" style={{ backgroundColor: acento }} />
            Notas
          </li>
          {datos.oro.length > 0 && (
            <li className="inline-flex items-center gap-1">
              <span className="size-3 rounded-[3px] bg-fijate" />
              {datos.cambio ? 'Cambia' : 'Alteración'}
            </li>
          )}
          {raiz != null && (
            <li className="inline-flex items-center gap-1">
              <span className="size-3 rounded-full border-2 border-current opacity-70" />
              {datos.clase === 'acorde' ? 'Fundamental' : 'Tónica'}
            </li>
          )}
          {datos.antes.length > 0 && (
            <li className="inline-flex items-center gap-1">
              <span className="size-3 rounded-[3px] border-2 border-dashed border-fijate-tinta" />
              Antes
            </li>
          )}
        </ul>
        <Pulsable
          onClick={escuchando ? pararProgramado : escuchar}
          aria-label={escuchando ? 'Parar' : datos.junto ? 'Escuchar el acorde' : 'Escuchar las notas'}
          data-escuchar-piano={escuchando ? 'sonando' : 'quieto'}
          className="min-h-9 shrink-0 rounded-full border-2 border-current/25 bg-white/70 px-3 text-sm font-bold"
        >
          {escuchando ? '■ Parar' : '▶ Escuchar'}
        </Pulsable>
      </div>
    </motion.div>
  )
}
