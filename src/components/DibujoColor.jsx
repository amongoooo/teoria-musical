import { altoArmonico, armonicos, curvaColor } from '../theory/color.js'
import { claro, tinta } from '../ui/color.js'

/**
 * DIBUJO DE LA SATURACIÓN (P2.9, efecto `color`; en el Panel de efecto y, `chica`, en la tarjeta de la respuesta de
 * Dinámica): a la izquierda la CURVA (lo que entra → lo que sale; la diagonal = limpio) y a la derecha los ARMÓNICOS que
 * agrega (la primera barra es la nota; las demás son nuevas, en el color del área). Con bits, una onda y sus escalones.
 */
const GRIS = 'var(--color-zinc-300)'

export default function DibujoColor({ valores, color, apagada = false, chica = false }) {
  const v = apagada ? { ...valores, mezcla: 0 } : valores
  const esBits = valores.forma === 'bits'
  const W = chica ? 120 : 300
  const H = chica ? 100 : esBits ? 96 : 140
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full select-none"
      role="img"
      aria-label={esBits ? 'Una onda hecha de escalones' : 'La curva de lo que entra contra lo que sale, y los armónicos que agrega'}
      data-dibujo-color={valores.forma}
    >
      {esBits ? <Onda v={v} color={color} W={W} H={H} apagada={apagada} /> : (
        <>
          <Curva v={v} color={color} x0={chica ? 10 : 6} lado={chica ? 100 : 128} y0={chica ? 0 : 6} chica={chica} apagada={apagada} />
          {!chica && <Barras v={v} color={color} />}
        </>
      )}
    </svg>
  )
}

function Curva({ v, color, x0, y0, lado, chica, apagada }) {
  const N = 80
  const px = (x) => x0 + ((x + 1) / 2) * lado
  // La salida se dibuja contra su máximo: así se ve la FORMA (lo que cambia el timbre), no el volumen.
  const tope = Math.max(1, Math.abs(curvaColor(v, 1)), Math.abs(curvaColor(v, -1)))
  const py = (y) => y0 + lado - ((y / tope + 1) / 2) * lado
  const linea = Array.from({ length: N + 1 }, (_, i) => {
    const x = (2 * i) / N - 1
    return `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(curvaColor(v, x)).toFixed(1)}`
  }).join(' ')
  return (
    <g>
      <rect x={x0} y={y0} width={lado} height={lado} rx="10" style={{ fill: 'var(--color-zinc-50)' }} />
      <line x1={px(-1)} y1={py(-tope)} x2={px(1)} y2={py(tope)} strokeWidth="1.5" strokeDasharray="4 4" style={{ stroke: GRIS }} />
      <path d={linea} fill="none" strokeWidth={chica ? 4 : 3} strokeLinejoin="round" style={{ stroke: apagada ? 'var(--color-zinc-400)' : tinta(color) }} />
    </g>
  )
}

function Barras({ v, color }) {
  const X = 152
  const ancho = 18
  const base = 118
  const alto = 104
  return (
    <g>
      {armonicos(v).map((a, i) => {
        const h = Math.max(2, altoArmonico(a) * alto)
        return (
          <g key={i} data-armonico={i + 1} data-alto={altoArmonico(a).toFixed(2)}>
            <rect x={X + i * ancho + 2} y={base - h} width={ancho - 5} height={h} rx="3" style={{ fill: i === 0 ? 'var(--color-zinc-900)' : h > 2 ? tinta(color) : GRIS, transition: 'all 120ms' }} />
            <text x={X + i * ancho + ancho / 2} y={base + 16} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 12 }}>
              {i + 1}
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** Una vuelta de una onda de 500 Hz (2 ms), con sus escalones de verdad: los bits hacen filas y el muestreo, columnas. */
const VENTANA = 0.002
function Onda({ v, color, W, H, apagada }) {
  const M = 8
  const x = (f) => M + f * (W - 2 * M)
  const y = (a) => H / 2 - a * (H / 2 - 12)
  const pura = (f) => 0.92 * Math.sin(2 * Math.PI * f)
  const muestras = Math.min(W, Math.max(2, Math.round((v.muestreo ?? 48000) * VENTANA)))
  const puntos = []
  const n = apagada ? 120 : muestras
  for (let i = 0; i < n; i++) {
    const s = curvaColor({ ...v, mezcla: apagada ? 0 : 1 }, pura(i / n))
    puntos.push(`${i ? 'L' : 'M'}${x(i / n).toFixed(1)} ${y(s).toFixed(1)} L${x((i + 1) / n).toFixed(1)} ${y(s).toFixed(1)}`)
  }
  const suave = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${x(i / 80).toFixed(1)} ${y(pura(i / 80)).toFixed(1)}`).join(' ')
  return (
    <g>
      <rect x="0" y="0" width={W} height={H} rx="10" style={{ fill: 'var(--color-zinc-50)' }} />
      <line x1={M} x2={W - M} y1={H / 2} y2={H / 2} style={{ stroke: 'var(--color-zinc-200)' }} />
      <path d={suave} fill={claro(color)} strokeWidth="2" style={{ stroke: GRIS }} />
      <path d={puntos.join(' ')} fill="none" strokeWidth="3" strokeLinejoin="round" style={{ stroke: apagada ? 'var(--color-zinc-400)' : tinta(color) }} data-muestras={n} />
    </g>
  )
}
