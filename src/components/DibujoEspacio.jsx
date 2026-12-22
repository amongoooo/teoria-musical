import { PERILLAS } from '../audio/efectos.js'
import { LUGAR, perfilEspacio, xTiempo } from '../theory/espacios.js'
import { tinta } from '../ui/color.js'

const N = 70
const M = 10 // margen de los lados
const MARCAS = [
  [0.1, '0,1'],
  [0.5, '0,5'],
  [1, '1'],
  [2, '2'],
  [4, '4 s'],
]

/**
 * EL DIBUJO DE LA REVERB (P2.7; propuesta: https://claude.ai/artifact/Y6GieAvbQzLjcoffgxkA23): el sonido directo (la barra
 * oscura), el hueco del PRE-DELAY en oro y la cola en el color del área, con las alturas de verdad del lugar
 * (`perfilEspacio`). El tiempo va estirado al principio: se ven los milisegundos y también los segundos.
 *  - valores: { lugar, decay, preDelay, mezcla } · apagada = «Sin efecto» · soloCola = lo seco se apaga
 *  - chica: sin números (tarjeta de la respuesta del modo Espacio)
 */
export default function DibujoEspacio({ valores, color, apagada = false, soloCola = false, chica = false }) {
  const { lugar = 'sala', decay = 1, preDelay = 0 } = valores
  const W = chica ? 120 : 300
  const H = chica ? 76 : 140
  const base = chica ? H - 6 : H - 22
  const alto = base - 8
  const n = chica ? 28 : N
  const x = (f) => M + f * (W - 2 * M)
  const paso = (W - 2 * M) / n
  const hueco = x(xTiempo(preDelay)) - x(0)
  const barras = perfilEspacio(lugar, decay, { preDelay, n })
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full select-none"
      role="img"
      aria-label={`${LUGAR[lugar].nombre}: decay ${PERILLAS['espacio.decay'].texto(decay)}, pre-delay ${PERILLAS['espacio.preDelay'].texto(preDelay)}`}
      data-dibujo-espacio={lugar}
    >
      <line x1={M - 4} x2={W - M + 4} y1={base} y2={base} style={{ stroke: 'var(--color-zinc-300)' }} />
      {hueco > 0.5 && <rect data-hueco x={x(0)} y={8} width={hueco} height={alto} style={{ fill: 'var(--color-fijate-suave)', stroke: 'var(--color-fijate)', opacity: apagada ? 0.3 : 1 }} strokeWidth="1" />}
      <g style={{ fill: apagada ? 'var(--color-zinc-300)' : tinta(color), transition: 'fill 200ms' }}>
        {barras.map((b) => (
          <rect key={b.x} x={x(b.x) + paso * 0.15} y={base - b.alto * alto} width={paso * 0.7} height={b.alto * alto} rx={paso * 0.3} />
        ))}
      </g>
      <rect x={x(0) - 5} y={8} width="5" height={alto} rx="2.5" style={{ fill: 'var(--color-zinc-900)', opacity: soloCola ? 0.2 : 1, transition: 'opacity 200ms' }} />
      {!chica && <EjeTiempo x={x} base={base} H={H} />}
    </svg>
  )
}

/** Los segundos debajo del dibujo (también en components/PartesReverb.jsx). */
export function EjeTiempo({ x, base, H }) {
  return MARCAS.map(([t, texto]) => (
    <g key={t}>
      <line x1={x(xTiempo(t))} x2={x(xTiempo(t))} y1={base} y2={base + 4} style={{ stroke: 'var(--color-zinc-300)' }} />
      <text x={x(xTiempo(t))} y={H - 5} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 12 }}>
        {texto}
      </text>
    </g>
  ))
}
