import { useRef } from 'react'
import { cabe, con, nomDo } from '../theory/colorModos.js'

const COL = 49
const ALTO = 17
const ARRIBA = 12
const y = (s) => ARRIBA + (12 - s) * ALTO
const FIN = y(0) + 14
const PINTA = {
  casa: ['var(--color-zinc-900)', 'var(--color-white)'],
  bien: ['var(--color-bien-relleno)', 'var(--color-blanco)'],
  rojo: ['var(--color-mal-relleno)', 'var(--color-blanco)'],
  oro: ['var(--color-fijate)', 'var(--color-negro)'],
  mia: ['var(--color-armonia-relleno)', 'var(--color-blanco)'],
  nada: ['var(--color-armonia-suave)', 'var(--color-armonia-tinta)'],
}

/**
 * EL COLOR (R20, A4.2; theory/colorModos.js): las siete notas de una escala como escalera, con Do quieto. Se arrastra una hacia arriba o hacia abajo, medio tono; solo una a la vez.
 *  - base: los siete semitonos de la mayor o la menor · g, d: cuál se movió y hacia dónde (d = 0: ninguna)
 *  - onPoner(g, d) → true si cambió · onSoltar()
 *  - tapada: suena el original (se ve la escala sin mover) · suena: el escalón que suena · oro: la columna de la pista · estado: 'bien' | 'rojo'
 */
export default function ElColor({ base, g, d, onPoner, onSoltar, tapada = false, suena = null, oro = null, estado = null }) {
  const jala = useRef(null)
  const quieta = Boolean(estado)
  const escala = tapada ? base : con(base, g, d)
  const de = (k) => (k === g ? d : 0)
  const pon = (k, x) => {
    const z = Math.max(-1, Math.min(1, x))
    return k > 0 && z !== de(k) && (z === 0 || cabe(base, k, z)) && onPoner(k, z)
  }
  const claseDe = (k) => (!k ? 'casa' : tapada ? (oro === k ? 'oro' : 'nada') : estado && k === g ? estado : oro === k ? 'oro' : k === g && d ? 'mia' : 'nada')
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-2" data-aire data-el-color={tapada ? '?' : `${g}:${d}`}>
      <svg
        viewBox={`0 0 343 ${FIN + 24}`}
        className="block w-full select-none"
        style={{ touchAction: quieta ? undefined : 'none' }}
        role="group"
        aria-label="Las siete notas"
        onPointerDown={(e) => {
          if (quieta) return
          const b = e.currentTarget.getBoundingClientRect()
          const k = Math.max(0, Math.min(6, Math.floor(((e.clientX - b.left) / b.width) * 7)))
          if (!k) return
          e.currentTarget.setPointerCapture(e.pointerId)
          const px = b.width / 343
          jala.current = { k, y: e.clientY, de: de(k), px: px * ALTO, dedo: (e.clientY - b.top) / px, arrastra: false, movio: false }
        }}
        onPointerMove={(e) => {
          const j = jala.current
          if (!j || (!j.arrastra && Math.abs(e.clientY - j.y) < 6)) return
          j.arrastra = true
          if (pon(j.k, j.de - Math.round((e.clientY - j.y) / j.px))) j.movio = true
        }}
        // Tocar arriba o abajo de una nota también la mueve.
        onPointerUp={() => {
          const j = jala.current
          jala.current = null
          if (!j) return
          const lejos = y(escala[j.k]) - j.dedo
          if (j.movio || (!j.arrastra && Math.abs(lejos) > 9 && pon(j.k, j.de + Math.sign(lejos)))) onSoltar()
        }}
        onPointerCancel={() => (jala.current = null)}
      >
        {escala.map((_, k) => (
          <rect key={k} x={k * COL + 2} y={0} width={COL - 4} height={FIN} rx={12} style={{ fill: suena === k ? 'var(--color-sky-100)' : 'var(--color-zinc-100)', transition: 'fill .12s' }} data-suena={suena === k || undefined} />
        ))}
        <polyline points={escala.map((s, k) => `${k * COL + COL / 2},${y(s)}`).join(' ')} fill="none" strokeWidth={2} style={{ stroke: 'var(--color-zinc-300)' }} />
        {escala.map((s, k) => {
          const clase = claseDe(k)
          const [fondo, letra] = PINTA[clase]
          const movida = !tapada && k === g && d !== 0
          return (
            <g key={k}>
              {movida && <rect x={k * COL + 4} y={y(base[k]) - 10} width={COL - 8} height={20} rx={10} fill="none" strokeWidth={1.8} strokeDasharray="4 3" style={{ stroke: 'var(--color-zinc-500)' }} data-antes />}
              <g
                {...(k
                  ? {
                      role: 'slider',
                      tabIndex: quieta ? -1 : 0,
                      'aria-label': `Nota ${k + 1}`,
                      'aria-valuemin': -1,
                      'aria-valuemax': 1,
                      'aria-valuenow': tapada ? 0 : de(k),
                      'aria-valuetext': nomDo(escala, k),
                      onKeyDown: (e) => {
                        const x = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
                        if (!x || quieta) return
                        e.preventDefault()
                        if (pon(k, de(k) + x)) onSoltar()
                      },
                    }
                  : {})}
                data-escalon={k}
                data-clase={clase}
                style={{ cursor: k && !quieta ? 'grab' : undefined }}
              >
                <rect x={k * COL + 4} width={COL - 8} height={22} rx={11} style={{ y: y(s) - 11, fill: fondo, transition: 'y .14s, fill .15s' }} />
                <text x={k * COL + COL / 2} y={y(s) + 5} textAnchor="middle" style={{ fill: letra, fontSize: 14, fontWeight: 700 }}>
                  {nomDo(escala, k)}
                </text>
              </g>
              <text x={k * COL + COL / 2} y={FIN + 18} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: 14 }}>
                {k + 1}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
