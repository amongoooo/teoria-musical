import { useId } from 'react'

const NEGRO = '#10121c'
const CORAL = '#ec273f'
const CLARO = '#f0dcae'

/** Lo que llevan las portadas de la P4.8, en 64 × 64. */
const DIBUJOS = {
  clara: () => (
    <>
      <rect width="64" height="64" fill={CORAL} />
      <circle cx="44" cy="20" r="11" fill={CLARO} />
      <path d="M0 38Q16 28 32 38T64 38V64H0Z" fill={NEGRO} />
      <text x="32" y="56" textAnchor="middle" fontSize="15" fontWeight="800" fill={CLARO}>
        NOCHE
      </text>
    </>
  ),
  apretada: () => (
    <>
      <rect width="64" height="64" fill="#3b5a86" />
      {[10, 24, 38, 52].map((x, i) => (
        <circle key={x} cx={x} cy={14 + (i % 2) * 9} r="8" fill={[CORAL, CLARO, '#5ab552', '#c878af'][i]} />
      ))}
      {['Noche en calma, sencillo oficial 2027', 'con Ana y Leo, versión extendida', 'producida, mezclada y masterizada en casa', 'escúchala ya en todas las plataformas'].map((t, i) => (
        <text key={t} x="32" y={39 + i * 6} textAnchor="middle" fontSize="3.3" fill="#fff">
          {t}
        </text>
      ))}
    </>
  ),
  palida: () => (
    <>
      <rect width="64" height="64" fill="#d9d2c3" />
      <path d="M0 40Q16 30 32 40T64 40V64H0Z" fill="#cfc7b6" />
      <text x="32" y="34" textAnchor="middle" fontSize="13" fontWeight="300" fill="#c9c0ad">
        noche
      </text>
    </>
  ),
  pixeles: () => (
    <>
      <rect width="64" height="64" fill={CORAL} />
      {Array.from({ length: 64 }, (_, i) => {
        const [x, y] = [i % 8, Math.floor(i / 8)]
        const luna = (x - 5) ** 2 + (y - 2) ** 2 < 2.6
        const ola = y > 4 + (x % 4 > 1 ? 1 : 0)
        const letra = y === 6 && x % 2 === 0
        return luna || ola ? <rect key={i} x={x * 8} y={y * 8} width="8.3" height="8.3" fill={luna || letra ? '#c9955f' : i % 3 ? '#2a1c2b' : '#45202f'} /> : null
      })}
    </>
  ),
}

/**
 * UNA PORTADA (P4.8), del tamaño en que se ve en una lista. que: 'clara' | 'apretada' (mucha letra) | 'palida' (sin contraste) | 'pixeles' (muy
 * chica) | 'acostada' (no es cuadrada: le sobran bandas).
 */
export default function Portada({ que }) {
  const clip = useId()
  const acostada = que === 'acostada'
  const Dibujo = DIBUJOS[acostada ? 'clara' : que]
  return (
    <svg viewBox="0 0 64 64" className="my-1 size-16" data-portada={que} aria-hidden>
      <clipPath id={clip}>
        <rect y={acostada ? 14 : 0} width="64" height={acostada ? 36 : 64} rx={acostada ? 2 : 8} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g transform={acostada ? 'translate(0 14) scale(1 0.5625)' : undefined}>
          <Dibujo />
        </g>
      </g>
      {acostada && <rect x="1" y="1" width="62" height="62" rx="8" fill="none" strokeWidth="1.5" strokeDasharray="4 3" style={{ stroke: 'var(--color-zinc-400)' }} />}
    </svg>
  )
}
