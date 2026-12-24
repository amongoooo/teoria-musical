import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { pararProgramado } from '../audio/engine.js'
import { reproducir } from '../audio/sonido.js'
import { loopLlave, sidechain } from '../theory/sidechain.js'
import { claro, tinta } from '../ui/color.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'

/**
 * ¿QUIÉN ESCUCHA A QUIÉN? (L19, P2.10; paso `texto` con `llave: true`): dos canales y un cable. El compresor está en los
 * acordes, pero lo que lo dispara es el bombo, que le llega por la LLAVE (el cable de oro). Cada parte suena sola; con el
 * compresor puesto, el cable late con cada bombo aunque el bombo no se oiga.
 */
const EFECTOS = { acordes: [sidechain({ baja: 14, release: 0.4 })] }
const PARTES = {
  llave: { nombre: 'Solo el bombo', solo: ['bombo'] },
  acordes: { nombre: 'Solo los acordes', solo: ['acordes'] },
  compresor: { nombre: 'Acordes agachados', solo: ['acordes'], efectos: EFECTOS },
  todo: { nombre: 'Todo junto', efectos: EFECTOS },
}

export default function QuienEscucha({ color }) {
  const [sonando, setSonando] = useState(null)
  const [golpe, setGolpe] = useState(0)
  useEffect(() => () => pararProgramado(), [])

  const tocar = (id) => {
    if (sonando === id) return pararProgramado()
    const { solo, efectos } = PARTES[id]
    reproducir(loopLlave('duo', { ...(solo ? { solo } : {}), ...(efectos ? { efectos } : {}) }), {
      alSonar: (e) => e.nota === 'kick' && setGolpe((n) => n + 1),
      alParar: () => setSonando((s) => (s === id ? null : s)),
    })
    setSonando(id)
  }
  const conLlave = sonando === 'compresor' || sonando === 'todo'
  const luz = { bombo: sonando === 'llave' || sonando === 'todo', acordes: sonando === 'acordes' || conLlave, compresor: conLlave }
  const cable = { fill: 'none', strokeWidth: 3, stroke: 'var(--color-zinc-300)' }
  const caja = (x, y, w, nombre, prendida, tono, id) => (
    <g onClick={() => tocar(id)} className="cursor-pointer" data-parte-llave={id}>
      <rect x={x} y={y} width={w} height="48" rx="14" strokeWidth="2" style={{ fill: prendida ? tono.fondo : 'var(--color-white)', stroke: prendida ? tono.borde : 'var(--color-zinc-300)', transition: 'fill 150ms, stroke 150ms' }} />
      <text x={x + w / 2} y={y + 29} textAnchor="middle" className="font-titulo" style={{ fill: prendida ? tono.texto : 'var(--color-zinc-700)', fontSize: 15, fontWeight: 700 }}>
        {nombre}
      </text>
    </g>
  )
  const deColor = { fondo: claro(color), borde: color, texto: tinta(color) }
  const deOro = { fondo: 'var(--color-fijate-suave)', borde: 'var(--color-fijate)', texto: 'var(--color-fijate-tinta)' }

  return (
    <section className="flex flex-col gap-3" data-quien-escucha>
      <svg viewBox="0 0 300 172" className="h-auto w-full select-none rounded-2xl border border-zinc-200 bg-white" role="img" aria-label="El bombo manda su sonido por la llave al compresor que está en los acordes">
        <path d="M106 40 H284 M96 132 H112 M214 132 H284" style={cable} />
        <path d="M278 34 L285 40 L278 46 M278 126 L285 132 L278 138" style={cable} strokeLinecap="round" strokeLinejoin="round" />
        {/* La llave: del bombo al compresor. Late con cada bombo mientras el compresor escucha. */}
        <motion.path
          key={conLlave ? golpe : 'quieta'}
          d="M58 64 V84 Q58 90 64 90 H157 Q163 90 163 96 V106"
          fill="none"
          strokeLinecap="round"
          initial={conLlave ? { strokeWidth: 9 } : false}
          animate={{ strokeWidth: 4 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{ stroke: 'var(--color-fijate)' }}
        />
        <path d="M157 99 L163 106 L169 99" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-fijate)' }} />
        <text x="176" y="88" className="font-titulo" style={{ fill: 'var(--color-fijate-tinta)', fontSize: 14, fontWeight: 700 }}>
          Llave
        </text>
        {caja(12, 16, 94, 'Bombo', luz.bombo, deOro, 'llave')}
        {caja(10, 108, 86, 'Acordes', luz.acordes, deColor, 'acordes')}
        {caja(112, 108, 102, 'Compresor', luz.compresor, deColor, 'compresor')}
      </svg>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(PARTES).map(([id, p]) => {
          const suena = sonando === id
          return (
            <Pulsable
              key={id}
              onClick={() => tocar(id)}
              data-tocar-llave={id}
              aria-pressed={suena}
              className={`flex min-h-14 items-center gap-2 rounded-2xl border px-2 text-base font-semibold leading-tight transition-colors duration-200 ${
                suena ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
              }`}
            >
              <IconoPlay sonando={suena} />
              <span className="flex-1 text-left">{p.nombre}</span>
            </Pulsable>
          )
        })}
      </div>
    </section>
  )
}
