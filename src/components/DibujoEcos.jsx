import { PERILLAS } from '../audio/efectos.js'
import { ecosDe } from '../theory/ecos.js'
import { tinta } from '../ui/color.js'

/**
 * EL DIBUJO DEL DELAY (P2.8; propuesta: https://claude.ai/artifact/UgwsnPRH7MQAkPDK5azrcZ): un golpe (la barra oscura) y
 * sus ecos en el color del área sobre los 16 pasos del compás, cada uno a su altura real (el feedback). Se ve si caen en
 * el ritmo. Con ping-pong, un eco arriba (izquierda) y el siguiente abajo (derecha).
 *  - valores: { tiempo, feedback, pingpong } · apagada = «Sin efecto» · soloEcos = el golpe se apaga
 *  - chica: sin números (tarjeta de la respuesta del modo Espacio)
 */
export default function DibujoEcos({ valores, color, apagada = false, soloEcos = false, chica = false }) {
  const { tiempo = 0.5, feedback = 0, pingpong = false } = valores
  const W = chica ? 120 : 300
  const H = chica ? 76 : 140
  const M = chica ? 4 : 6
  const base = chica ? H - 6 : H - 22
  const arriba = 8
  const alto = base - arriba
  const celda = (W - 2 * M) / 16
  const barra = chica ? 3 : 6
  const x = (paso) => M + paso * celda + 1
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full select-none"
      role="img"
      aria-label={`Ecos cada ${PERILLAS['delay.tiempo'].texto(tiempo)}, feedback ${PERILLAS['delay.feedback'].texto(feedback)}`}
      data-dibujo-ecos={Math.round(tiempo * 1000)}
    >
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i}>
          <rect x={M + i * celda + 0.75} y={arriba} width={celda - 1.5} height={alto} rx={chica ? 1.5 : 3} style={{ fill: Math.floor(i / 4) % 2 ? 'var(--color-zinc-100)' : 'var(--color-zinc-200)' }} />
          {!chica && i % 4 === 0 && (
            <text x={M + i * celda + 2} y={H - 5} className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 12 }}>
              {i + 1}
            </text>
          )}
        </g>
      ))}
      <g style={{ fill: apagada ? 'var(--color-zinc-300)' : tinta(color), transition: 'fill 200ms' }}>
        {ecosDe({ tiempo, feedback, pingpong }).map((e) => {
          // El primer eco, un poco más bajo que el golpe; los demás, en su proporción.
          const h = Math.max(2, e.alto * alto * 0.85)
          const y = e.lado === 0 ? base - h : e.lado < 0 ? arriba + alto / 2 - h / 2 : arriba + alto / 2
          return <rect key={e.n} data-eco={e.n} x={x(e.paso)} y={y} width={barra} height={e.lado ? h / 2 : h} rx={barra / 2} />
        })}
      </g>
      <rect x={x(0)} y={arriba} width={barra} height={alto} rx={barra / 2} style={{ fill: 'var(--color-zinc-900)', opacity: soloEcos ? 0.2 : 1, transition: 'opacity 200ms' }} />
    </svg>
  )
}
