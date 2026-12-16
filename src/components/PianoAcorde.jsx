import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { Note } from 'tonal'
import { letraNota } from '../theory/tocarAcordes.js'
import { tinta } from '../ui/color.js'
import { RESORTE } from '../ui/movimiento.js'
import Piano from './Piano.jsx'

/**
 * «Toca el acorde» (pedido del usuario): el acorde escrito en grande, una casilla por nota y un piano de dos octavas
 * (Do4–Si5) que se ve entero también en el celular. En la computadora se toca con el teclado (Z…M y Q…U, como en FL
 * Studio). En cualquier orden y octava: cada nota del acorde se queda en verde y llena su casilla; con todas, acierto.
 * Una tecla que no está en el acorde (o, con bajo, una primera nota que no es el bajo) = fallo, en oro.
 * Sin ayudas (`pregunta.ayudas` = false): sin nombres en las teclas ni casillas hasta responder.
 */
export default function PianoAcorde({ pregunta, respuesta, inactivo, pista, acento, onResponder }) {
  const { acorde, ayudas } = pregunta
  const chromas = acorde.notas.map((n) => n.chroma)
  // Teclas tocadas (con octava) y su estado; las notas del acorde encontradas (chroma), en orden.
  const [tocadas, setTocadas] = useState({})
  const [encontradas, setEncontradas] = useState([])
  const encontradasRef = useRef([])
  const listo = useRef(false)
  // Las teclas que tocaste, con octava y sin repetir (para «¿Por qué?»: escuchar lo que armaste).
  const teclas = useRef([])

  const tocar = (n) => {
    if (respuesta || listo.current || inactivo) return
    if (!teclas.current.includes(n)) teclas.current = [...teclas.current, n]
    const c = Note.chroma(n)
    const primera = encontradasRef.current.length === 0
    const malBajo = acorde.bajo && primera && c !== Note.chroma(acorde.bajo)
    if (malBajo || !chromas.includes(c)) {
      listo.current = true
      setTocadas((t) => ({ ...t, [n]: 'fijate' }))
      onResponder(`nota:${n}`, n, teclas.current)
      return
    }
    setTocadas((t) => ({ ...t, [n]: 'bien' }))
    if (encontradasRef.current.includes(c)) return
    encontradasRef.current = [...encontradasRef.current, c]
    setEncontradas(encontradasRef.current)
    if (encontradasRef.current.length === chromas.length) {
      listo.current = true
      onResponder(pregunta.item, n, teclas.current)
    }
  }

  // Ya respondida: las notas que faltaron se ven en verde en la primera octava (la respuesta).
  const estados = { ...tocadas }
  if (respuesta) {
    for (const c of chromas) {
      if (!encontradas.includes(c)) estados[Note.fromMidiSharps(60 + c)] = 'bien'
    }
  }
  // Modo administrador: las notas del acorde, en oro (sin tocarlas).
  const marcadas = pista && !respuesta ? chromas.map((c) => Note.fromMidiSharps(60 + c)) : []
  const verCasillas = ayudas || Boolean(respuesta)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-4">
        <motion.p
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={RESORTE.pulsar}
          data-acorde={acorde.simbolo}
          className="font-titulo text-7xl font-extrabold leading-none tracking-tight sm:text-8xl"
          style={{ color: tinta(acento) }}
        >
          {acorde.simbolo}
        </motion.p>
        {verCasillas && (
          <div className="flex flex-wrap justify-center gap-2" data-casillas>
            {acorde.notas.map((n) => {
              const hallada = encontradas.includes(n.chroma)
              const vista = hallada || respuesta
              return (
                <motion.span
                  key={n.nota}
                  data-casilla={n.grado}
                  data-hallada={hallada || undefined}
                  animate={hallada ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                  transition={RESORTE.pulsar}
                  className={`flex h-16 w-14 flex-col items-center justify-center rounded-2xl border-2 transition-colors duration-200 ${
                    hallada
                      ? 'border-bien bg-bien-suave text-bien-tinta'
                      : respuesta
                        ? 'border-zinc-300 bg-white text-zinc-700'
                        : 'border-dashed border-zinc-300 bg-transparent text-transparent'
                  }`}
                >
                  <span className="font-titulo text-xl font-bold leading-none">{vista ? letraNota(n.nota) : '·'}</span>
                  <span className="mt-1 font-dato text-xs leading-none opacity-80">{vista ? n.grado : '·'}</span>
                </motion.span>
              )
            })}
          </div>
        )}
      </div>

      <Piano
        key={pregunta.n}
        startOctave={4}
        octaves={2}
        todas
        tecladoArriba
        compacto
        showLabels={ayudas}
        estados={estados}
        marcadas={marcadas}
        inactivo={inactivo}
        sinEstado
        onNoteOn={tocar}
      />
    </div>
  )
}
