import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { SUYO } from '../theory/afinar.js'
import { COMPAS, disco } from '../theory/samples.js'
import { tinta } from '../ui/color.js'
import { RESORTE } from '../ui/movimiento.js'
import { picos } from './OndaSample.jsx'
import { Segmentado } from './exercises/PuntoFiltro.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'
import { useBufer } from './exercises/useBufer.js'

const DISCO = 'acordes'
const CUANTOS = 8
/** Ancho de un grano en el dibujo: en 300 caben los 16 del doble. */
const A = 18
const X0 = 6
const LARGOS = [
  [0.5, 'La mitad', 'mitad'],
  [1, 'Igual', 'igual'],
  [2, 'El doble', 'doble'],
]
const PROPORCION = { proporcion: true }

/** Un grano: su pedazo de onda, que entra y sale suave y se encima con sus vecinos. */
function Grano({ picos: l, n, x, color, apagado = false }) {
  const w = A * 1.7
  const paso = w / l.length
  return (
    <motion.g initial={{ opacity: 0, x }} animate={{ opacity: apagado ? 0.35 : 1, x }} exit={{ opacity: 0 }} transition={RESORTE.pantalla}>
      <path
        d={l
          .map((p, i) => {
            const h = Math.max(0.6, p * 26 * Math.sin((Math.PI * (i + 0.5)) / l.length))
            const c = ((i + 0.5) * paso - (w - A) / 2).toFixed(1)
            return `M${c} ${(34 - h).toFixed(1)}V${(34 + h).toFixed(1)}`
          })
          .join('')}
        strokeWidth="1.600"
        strokeLinecap="round"
        style={{ stroke: color }}
      />
      <text x={A / 2} y="78" textAnchor="middle" fontSize="12.500" fontWeight="500" className="font-dato" style={{ fill: color }}>
        {n}
      </text>
    </motion.g>
  )
}

/**
 * LOS GRANOS (L29, P3.12; paso `texto` con `granos: true`): un loop partido en pedacitos. Para que dure el doble cada uno se repite (en oro);
 * para la mitad, se salta uno sí y uno no (en gris arriba). No puntúa.
 */
export default function Granos({ color }) {
  const [k, setK] = useState(1)
  const { sonando, alternar } = useBufer({ id: 'cambio', disco: DISCO, bpm: SUYO / k }, undefined, PROPORCION)
  const ondas = useMemo(() => {
    const [d, t] = [disco(DISCO), COMPAS / CUANTOS]
    return Array.from({ length: CUANTOS }, (_, i) => picos(d, Math.max(0, (i - 0.35) * t), (i + 1.35) * t, 13))
  }, [])
  const salen = Array.from({ length: CUANTOS * k }, (_, j) => ({ n: Math.floor(j / k), repite: k === 2 && j % 2 === 1 }))
  const usado = (i) => salen.some((s) => s.n === i)
  const tuyo = tinta(color)
  return (
    <section className="flex flex-col gap-3" data-granos={k}>
      <Segmentado
        nombre="Cuánto dura"
        columnas={3}
        opciones={LARGOS}
        elegido={k}
        onElegir={(x) => {
          setK(x)
          if (!sonando) alternar()
        }}
      />
      <div className="flex flex-col gap-1 rounded-3xl border border-zinc-200 bg-white p-3">
        {[
          ['Original', ondas.map((_, i) => ({ clave: i, n: i, apagado: !usado(i) }))],
          ['Estirado', salen.map((s, j) => ({ clave: `${s.n}-${s.repite}`, n: s.n, repite: s.repite, x: j }))],
        ].map(([nombre, l]) => (
          <div key={nombre} className="flex flex-col gap-1">
            <span className="px-1 text-base font-semibold text-zinc-600">{nombre}</span>
            <svg viewBox="0 0 300 84" className="h-auto w-full rounded-2xl bg-zinc-50" role="img" aria-label={`${nombre}: ${l.length} granos`} data-cuantos={l.length}>
              <AnimatePresence initial={false}>
                {l.map((g) => (
                  <Grano key={g.clave} picos={ondas[g.n]} n={g.n + 1} x={X0 + (g.x ?? g.n) * A} apagado={g.apagado} color={g.apagado ? 'var(--color-zinc-500)' : g.repite ? 'var(--color-fijate-tinta)' : tuyo} />
                ))}
              </AnimatePresence>
            </svg>
          </div>
        ))}
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </section>
  )
}
