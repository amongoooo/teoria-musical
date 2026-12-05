import { motion } from 'motion/react'
import { DIMENSIONES } from '../content/gigantes.js'
import { RESORTE } from '../ui/movimiento.js'

/**
 * Radar de 6 dimensiones (0–10) del Laboratorio de Gigantes. Una o más series encimadas:
 *  - series: [{ valores: { armonia, gancho… }, color, punteada?, relleno? }]. La primera va debajo: pon primero el
 *    perfil de referencia (el género, punteado) y luego lo que estudias.
 *  - mini: sin etiquetas ni anillos interiores (cuadritos de las listas).
 * Los anillos y ejes son gris de estructura; el color solo marca cada serie (y siempre va con su nombre en una
 * leyenda o al lado). Al cambiar de serie, los vértices viajan con un resorte.
 */
const R = 100
const angulo = (i) => (-90 + i * (360 / DIMENSIONES.length)) * (Math.PI / 180)
const punto = (i, v) => [Math.cos(angulo(i)) * R * (v / 10), Math.sin(angulo(i)) * R * (v / 10)]
const puntos = (valores) =>
  DIMENSIONES.map((d, i) =>
    punto(i, Math.max(0, Math.min(10, valores?.[d.id] ?? 0)))
      .map((n) => n.toFixed(2))
      .join(','),
  ).join(' ')

export default function Radar({ series, mini = false, className = '', etiqueta }) {
  const caja = mini ? '-108 -108 216 216' : '-206 -130 412 260'
  return (
    <svg viewBox={caja} className={className} role="img" aria-label={etiqueta} data-radar>
      {/* Anillos (2, 4, 6, 8, 10) y ejes. */}
      {(mini ? [10] : [2, 4, 6, 8, 10]).map((v) => (
        <polygon
          key={v}
          points={puntos(Object.fromEntries(DIMENSIONES.map((d) => [d.id, v])))}
          fill={v === 10 ? 'var(--color-white)' : 'none'}
          style={{ stroke: v === 10 ? 'var(--color-zinc-300)' : 'var(--color-zinc-200)' }}
          strokeWidth={mini ? 3 : 1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {!mini &&
        DIMENSIONES.map((d, i) => {
          const [x, y] = punto(i, 10)
          return <line key={d.id} x1={0} y1={0} x2={x} y2={y} style={{ stroke: 'var(--color-zinc-200)' }} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        })}
      {series.map((s, n) => (
        <motion.polygon
          key={n}
          initial={false}
          animate={{ points: puntos(s.valores) }}
          transition={RESORTE.suave}
          style={{
            fill: s.relleno === false ? 'none' : s.color,
            fillOpacity: s.punteada ? 0.08 : 0.22,
            stroke: s.color,
          }}
          strokeWidth={mini ? 2 : 2.25}
          strokeDasharray={s.punteada ? (mini ? '3 3' : '5 4') : undefined}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {/* Vértices de la serie de arriba (con aro de la superficie para separarlos de lo de abajo). */}
      {!mini &&
        series
          .filter((s) => !s.punteada)
          .map((s, n) =>
            DIMENSIONES.map((d, i) => {
              const [x, y] = punto(i, Math.max(0, Math.min(10, s.valores?.[d.id] ?? 0)))
              return (
                <motion.circle
                  key={`${n}-${d.id}`}
                  initial={false}
                  animate={{ cx: x, cy: y }}
                  transition={RESORTE.suave}
                  r={4.5}
                  style={{ fill: s.color, stroke: 'var(--color-white)' }}
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
              )
            }),
          )}
      {!mini &&
        DIMENSIONES.map((d, i) => {
          const [x, y] = punto(i, 11.2)
          const ancla = Math.abs(x) < 1 ? 'middle' : x > 0 ? 'start' : 'end'
          const base = y < -R * 0.9 ? 'auto' : y > R * 0.9 ? 'hanging' : 'middle'
          return (
            <text
              key={d.id}
              x={x}
              y={y}
              textAnchor={ancla}
              dominantBaseline={base}
              className="font-sans"
              style={{ fill: 'var(--color-zinc-600)', fontSize: 17, fontWeight: 600 }}
            >
              {d.nombre}
            </text>
          )
        })}
    </svg>
  )
}
