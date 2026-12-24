import { useImperativeHandle, useRef } from 'react'
import { HASTA_CHORUS, HASTA_FLANGER, MS_MAX, MS_MIN, ajustesModula, formaCopia, msEn, onda, respuestaModula } from '../theory/modulacion.js'
import { claro, tinta } from '../ui/color.js'

const ZONAS = [
  ['flanger', 'Flanger', MS_MIN, HASTA_FLANGER],
  ['chorus', 'Chorus', HASTA_FLANGER, HASTA_CHORUS],
  ['eco', 'Eco', HASTA_CHORUS, MS_MAX],
]
const HZ = [100, 10000]

/**
 * LO QUE MUEVE EL LFO (P2.11; propuesta: https://claude.ai/artifact/QdWBKiWMLwvRaJuSkPf3Vq), con la cuenta que suena
 * (theory/modulacion.js):
 *  - copia (flanger, chorus, eco): el original (barra oscura) y su copia, que va y viene a su distancia; debajo, en oro, los
 *    huecos que abre. Con `onMs(ms)` la copia se arrastra.
 *  - phaser: las frecuencias, con sus tres huecos que pasean.
 *  - valores: los del efecto `modula` · apagada = «Sin efecto» · quieto: no se mueve (el original de «Iguala de oído»)
 *  - chica: la de la respuesta (quieta, sin textos) · ref.pintar({ fina: { fase } }) en cada cuadro · ref.reiniciar()
 */
export default function DibujoModula({ ref, valores, color, apagada = false, quieto = false, chica = false, onMs = null }) {
  const a = ajustesModula(valores)
  const copia = a.clase === 'copia'
  const eco = copia && a.ms >= HASTA_CHORUS
  const W = chica ? 120 : 300
  const H = chica ? 76 : copia ? 186 : 128
  const svg = useRef(null)
  const barra = useRef(null)
  const hilo = useRef(null)
  const curva = useRef(null)
  const arrastre = useRef(null)
  const X = (ms) => 26 + (Math.log(Math.max(MS_MIN, Math.min(MS_MAX, ms)) / MS_MIN) / Math.log(MS_MAX / MS_MIN)) * (W - 40)
  // La curva de frecuencias: en la copia, una franja abajo; en el phaser (y en la chica del flanger), todo el dibujo.
  const chorusChico = chica && copia && a.ms >= HASTA_FLANGER
  const [y0, alto] = chica ? [34, 30] : copia ? [142, 30] : [52, 46]
  const camino = (fase) => {
    const N = chica ? 110 : 200
    let p = ''
    for (let i = 0; i <= N; i++) {
      const hz = HZ[0] * (HZ[1] / HZ[0]) ** (i / N)
      const db = apagada || eco ? 0 : respuestaModula(a, fase, hz)
      p += `${i ? 'L' : 'M'}${(6 + (i / N) * (W - 12)).toFixed(1)} ${(y0 - Math.max(-1, Math.min(0.75, db / 18)) * alto).toFixed(1)}`
    }
    return p
  }
  const poner = (fase) => {
    curva.current?.setAttribute('d', camino(fase))
    const x = X(msEn(a, fase))
    barra.current?.setAttribute('x', (x - 5).toFixed(1))
    hilo.current?.setAttribute('x2', x.toFixed(1))
  }
  useImperativeHandle(ref, () => ({
    pintar: ({ fina }) => poner(apagada || quieto ? 0 : (fina?.fase ?? 0)),
    reiniciar: () => poner(0),
  }))

  const alDedo = (e) => {
    const r = svg.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    onMs(Math.max(MS_MIN, Math.min(MS_MAX, MS_MIN * (MS_MAX / MS_MIN) ** ((x - 26) / (W - 40)))))
  }
  const trazo = copia && !chica ? 'var(--color-fijate)' : apagada ? 'var(--color-zinc-400)' : tinta(color)
  const nombre = copia ? `Una copia a ${Math.round(a.ms)} milisegundos: ${formaCopia(a.ms)}` : 'Tres huecos que pasean de grave a agudo'

  if (chorusChico)
    // Chorus, chico: el original y una copia que va y viene.
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={nombre} data-dibujo-modula="chorus">
        <rect x="18" y="14" width="9" height="48" rx="4.5" style={{ fill: 'var(--color-zinc-900)' }} />
        {[58, 88].map((x) => <rect key={x} x={x} y="14" width="9" height="48" rx="4.5" style={{ fill: color, opacity: 0.3 }} />)}
        <rect x="73" y="14" width="9" height="48" rx="4.5" style={{ fill: color }} />
      </svg>
    )

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full select-none"
      style={onMs ? { touchAction: 'pan-y' } : undefined}
      role="img"
      aria-label={apagada ? 'Quieto' : nombre}
      data-dibujo-modula={copia ? formaCopia(a.ms) : a.clase}
      onPointerDown={(e) => {
        if (!onMs) return
        arrastre.current = e.pointerId
        e.currentTarget.setPointerCapture?.(e.pointerId)
        alDedo(e)
      }}
      onPointerMove={(e) => arrastre.current === e.pointerId && alDedo(e)}
      onPointerUp={() => (arrastre.current = null)}
      onPointerCancel={() => (arrastre.current = null)}
    >
      {copia && !chica && (
        <>
          {ZONAS.map(([id, texto, de, hasta]) => {
            const si = !apagada && formaCopia(a.ms) === id
            const x = X(de)
            return (
              <g key={id}>
                <rect x={x + 1} y="4" width={X(hasta) - x - 2} height="92" rx="10" style={{ fill: si ? claro(color) : 'var(--color-zinc-100)', transition: 'fill 150ms' }} />
                <text x={(x + X(hasta)) / 2} y="22" textAnchor="middle" style={{ fill: si ? tinta(color) : 'var(--color-zinc-500)', fontSize: 14, fontWeight: 700 }}>
                  {texto}
                </text>
              </g>
            )
          })}
          <rect x="8" y="34" width="9" height="54" rx="4.5" style={{ fill: 'var(--color-zinc-900)' }} />
          {!apagada && (
            <>
              <line ref={hilo} x1="19" x2={X(a.ms)} y1="61" y2="61" strokeWidth="2" strokeDasharray="3 5" style={{ stroke: tinta(color) }} />
              <rect ref={barra} data-copia x={X(a.ms) - 5} y="34" width="10" height="54" rx="5" strokeWidth="2" style={{ fill: color, stroke: 'var(--color-white)' }} />
            </>
          )}
        </>
      )}
      <path ref={curva} d={camino(0)} fill="none" strokeWidth={chica ? 2 : 2.5} strokeLinejoin="round" style={{ stroke: trazo }} />
      {!chica &&
        [['grave', 6, 'start'], ['agudo', W - 6, 'end']].map(([t, x, anchor]) => (
          <text key={t} x={x} y={H - 5} textAnchor={anchor} style={{ fill: 'var(--color-zinc-500)', fontSize: 13 }}>
            {t}
          </text>
        ))}
    </svg>
  )
}

/** La onda del LFO y el punto que la sigue (la perilla que se gira sola, L20 y trémolo). `ref.pintar({ fina })`. */
export function OndaLFO({ ref, valores, color }) {
  const a = ajustesModula(valores)
  const punto = useRef(null)
  const aguja = useRef(null)
  const W = 300
  const [x0, x1, y0] = [104, 292, 50]
  const alto = 34 * a.prof
  // Dos segundos de onda: a más velocidad, más apretada.
  const vueltas = a.velocidad * 2
  const N = 240
  const linea = Array.from({ length: N + 1 }, (_, i) => `${i ? 'L' : 'M'}${(x0 + (i / N) * (x1 - x0)).toFixed(1)} ${(y0 - alto * onda((i / N) * vueltas)).toFixed(1)}`).join('')
  const poner = (fase) => {
    const s = onda(fase)
    aguja.current?.setAttribute('transform', `rotate(${(135 * a.prof * s).toFixed(1)} 46 50)`)
    punto.current?.setAttribute('cx', (x0 + (fase / Math.max(1, vueltas)) * (x1 - x0)).toFixed(1))
    punto.current?.setAttribute('cy', (y0 - alto * s).toFixed(1))
  }
  useImperativeHandle(ref, () => ({ pintar: ({ fina }) => poner(fina?.fase ?? 0), reiniciar: () => poner(0) }))
  return (
    <svg viewBox={`0 0 ${W} 100`} className="h-auto w-full" role="img" aria-label="Una perilla que se gira sola, siguiendo una onda" data-onda-lfo>
      <circle cx="46" cy="50" r="34" strokeWidth="6" style={{ fill: 'var(--color-zinc-100)', stroke: claro(color) }} />
      <g ref={aguja}>
        <line x1="46" x2="46" y1="24" y2="42" strokeWidth="6" strokeLinecap="round" style={{ stroke: tinta(color) }} />
      </g>
      <line x1={x0} x2={x1} y1={y0} y2={y0} strokeWidth="1.5" strokeDasharray="3 4" style={{ stroke: 'var(--color-zinc-300)' }} />
      <path d={linea} fill="none" strokeWidth="3" strokeLinejoin="round" style={{ stroke: color }} />
      <circle ref={punto} cx={x0} cy={y0} r="7" strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />
    </svg>
  )
}
