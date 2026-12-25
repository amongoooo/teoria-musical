import { motion } from 'motion/react'
import { CARTAS, PARTES_CARTA, nombreCarta, siguienteCarta, valoresCarta } from '../theory/preset.js'
import { oscuro, tinta } from '../ui/color.js'
import { Bombilla, Check, Repaso } from '../ui/Iconos.jsx'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'

const TAU = 2 * Math.PI
/** Una línea de 120 × 44 a partir de y(x), con x 0–1 y y −1…1. */
const linea = (y, n = 60) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${(4 + (i / n) * 112).toFixed(1)} ${(22 - 16 * y(i / n)).toFixed(1)}`).join('')
const suelta = (x, k = 14) => (x < 0.75 ? 1 : Math.exp(-(x - 0.75) * k))
/** El dibujo de cada respuesta: su onda, su forma en el tiempo, lo que deja pasar y lo que va y viene. */
const TRAZOS = {
  sierra: 'M4 30 32 8V38L60 8V38L88 8V38L116 8',
  cuadrada: 'M4 38V8H23V38H42V8H60V38H79V8H98V38H116',
  campana: linea((x) => 0.95 * Math.sin(TAU * 2 * x + 2.1 * Math.sin(TAU * 7 * x)), 160),
  golpe: linea((x) => 2 * (x < 0.04 ? x / 0.04 : Math.exp(-(x - 0.04) * 6)) - 1),
  sostiene: linea((x) => 2 * Math.min(1, x / 0.04) * suelta(x) - 1),
  lento: linea((x) => 2 * Math.min(1, x / 0.6) * suelta(x, 6) - 1),
  oscuro: linea((x) => 1.7 / (1 + (x / 0.25) ** 6) - 1),
  medio: linea((x) => 1.7 / (1 + (x / 0.55) ** 9) - 1),
  claro: linea((x) => 1.7 / (1 + (x / 0.93) ** 16) - 1),
  quieto: linea(() => 0, 2),
  tiembla: linea((x) => 0.45 * Math.sin(TAU * 7 * x), 120),
  late: linea((x) => 0.9 * Math.cos(TAU * 3 * x), 120),
}

export const TrazoCarta = ({ valor, color, ...resto }) => (
  <svg viewBox="0 0 120 44" className="h-auto w-full" aria-hidden {...resto}>
    <path d={TRAZOS[valor]} fill="none" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: color }} />
  </svg>
)

const ESTADOS = {
  bien: ['border-bien bg-bien-suave', Check, 'text-bien-tinta'],
  oro: ['border-fijate bg-fijate-suave', Bombilla, 'text-fijate-tinta'],
  mal: ['border-mal bg-mal-suave', Repaso, 'text-mal-tinta'],
}

/**
 * Las cuatro cartas de un sonido (S43, P3.13): su pregunta, su dibujo, su respuesta y en cuál de las tres va. Tocar una pasa a la siguiente.
 *  - cartas · onCarta(que, valor) (sin ella, quietas) · marcas: { onda: 'bien' | 'oro' | 'mal' }
 */
export default function CartasRetrato({ cartas, onCarta, marcas = {}, color }) {
  return (
    <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Las cuatro preguntas">
      {PARTES_CARTA.map((que) => {
        const valor = cartas[que]
        const [clase, Icono, letra] = ESTADOS[marcas[que]] ?? ['border-zinc-200 bg-white', null, '']
        return (
          <Pulsable
            key={que}
            tipo="tarjeta"
            data-carta={que}
            data-valor={valor}
            data-marca={marcas[que]}
            disabled={!onCarta}
            aria-label={`${CARTAS[que].pregunta} ${nombreCarta(que, valor)}${marcas[que] === 'oro' ? '. Vuelve a oír esta' : ''}`}
            onClick={() => onCarta(que, siguienteCarta(que, valor))}
            className={`relative flex min-w-0 flex-col items-center gap-1.5 rounded-3xl border-2 px-2.5 py-3 text-center transition-colors duration-200 ${clase}`}
          >
            <span className="text-sm font-semibold leading-tight text-zinc-600">{CARTAS[que].pregunta}</span>
            <motion.span key={valor} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={RESORTE.suave} className="flex w-full flex-col items-center gap-1.5">
              <TrazoCarta valor={valor} color={tinta(color)} />
              <span className="text-base font-bold leading-tight text-zinc-900">{nombreCarta(que, valor)}</span>
            </motion.span>
            <span className="flex h-4 items-center gap-1.5" aria-hidden>
              {Icono ? <Icono className={`size-4 ${letra}`} /> : valoresCarta(que).map((v) => <span key={v} className={`size-2 rounded-full ${v === valor ? '' : 'bg-zinc-300'}`} style={v === valor ? { background: oscuro(color) } : undefined} />)}
            </span>
          </Pulsable>
        )
      })}
    </div>
  )
}

/** Qué carta cambió, antes y después (respuesta del nivel 15 de Timbre). */
export function DibujoPartes({ partes: { que, antes, despues }, color = 'var(--color-produccion)' }) {
  return (
    <div className="flex flex-col gap-1.5" data-dibujo-partes={que}>
      {[antes, despues].map((c, i) => (
        <div key={i} className={`flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 ${i ? 'bg-fijate-suave' : 'bg-zinc-50'}`}>
          <TrazoCarta valor={c[que]} color={i ? tinta(color) : 'var(--color-zinc-500)'} />
          <span className="text-xs font-semibold text-zinc-800">{nombreCarta(que, c[que])}</span>
        </div>
      ))}
    </div>
  )
}
