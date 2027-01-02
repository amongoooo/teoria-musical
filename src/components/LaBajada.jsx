import { useRef, useState } from 'react'
import { cincoDe, nombreEn } from '../theory/cadenas.js'

const [W, FILA, ALTO, AIRE] = [343, 22, 38, 14]
const entre = (x, a, b) => Math.max(a, Math.min(b, x))

/**
 * LA BAJADA (R30, A5.2; theory/cadenas.js): dos voces sobre cinco acordes. Se toca a qué altura va cada punto o se dibuja la línea; el primero ya está.
 *  - compases: ['Em7 A7', 'Dm7 G7', 'Cmaj7'] · voces: [[midi × 5] de arriba, [midi × 5] de abajo] · mueve: [0 | 1], las que se dibujan; la otra va en gris
 *  - techo, piso: la nota más alta y la más baja · onPunto(voz, punto, midi) · onSoltar(punto | null): el que se tocó, o null si se dibujó
 *  - va: el acorde que suena · oro: [[voz, punto]] · estado: 'bien' | 'rojo', con `corregidos: [[voz, punto]]`
 */
export default function LaBajada({ compases, voces, mueve, techo, piso, onPunto, onSoltar, va = null, oro = [], estado = null, corregidos = [] }) {
  const trazo = useRef(null)
  const [foco, setFoco] = useState(null)
  const acordes = cincoDe(compases)
  const col = W / acordes.length
  const H = ALTO + (techo - piso) * FILA + 2 * AIRE + 8
  const x = (c) => (c + 0.5) * col
  const y = (m) => ALTO + AIRE + 4 + (techo - m) * FILA
  const esta = (l, i, c) => l.some(([a, b]) => a === i && b === c)
  const lugar = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    const k = W / b.width
    return [entre(Math.floor(((e.clientX - b.left) * k) / col), 0, acordes.length - 1), entre(Math.round(techo - ((e.clientY - b.top) * k - ALTO - AIRE - 4) / FILA), piso, techo)]
  }
  const pon = (i, c, m) => c && voces[i][c] !== m && onPunto(i, c, m)
  const libre = !estado && onPunto

  return (
    <div className="mx-auto w-full max-w-md select-none" data-aire data-la-bajada={voces.map((l) => l.join()).join('|')}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={`block w-full ${libre ? 'cursor-pointer' : ''}`}
        style={{ touchAction: 'none' }}
        role="group"
        aria-label="Dos voces sobre cinco acordes"
        data-area-bajada
        onPointerDown={(e) => {
          if (!libre) return
          const [c, m] = lugar(e)
          // La voz más cercana al dedo, de las que se mueven.
          const i = mueve.reduce((a, b) => (Math.abs(voces[b][c] - m) < Math.abs(voces[a][c] - m) ? b : a))
          e.currentTarget.setPointerCapture(e.pointerId)
          trazo.current = { i, c, m, x: e.clientX, si: false }
        }}
        onPointerMove={(e) => {
          const t = trazo.current
          if (!t || (!t.si && Math.abs(e.clientX - t.x) < 8)) return
          t.si = true
          const [c, m] = lugar(e)
          // El dedo rápido se salta columnas: las de en medio, en línea recta.
          const [de, desde] = t.ult ?? [t.c, t.m]
          const pasos = Math.max(1, Math.abs(c - de))
          for (let k = 1; k <= pasos; k++) pon(t.i, de + Math.sign(c - de) * (c === de ? 0 : k), Math.round(desde + ((m - desde) * k) / pasos))
          t.ult = [c, m]
        }}
        onPointerUp={() => {
          const t = trazo.current
          trazo.current = null
          if (!t) return
          if (!t.si) pon(t.i, t.c, t.m)
          onSoltar?.(t.si ? null : t.c, t.si ? null : [t.i, t.c, t.m])
        }}
        onPointerCancel={() => (trazo.current = null)}
      >
        {acordes.map((a, c) => (
          <g key={c} aria-hidden>
            <rect x={c * col + 1.5} y="0" width={col - 3} height={H} rx="12" style={{ fill: va === c ? 'var(--color-sky-100)' : 'var(--color-zinc-100)' }} data-col={va === c ? 'va' : undefined} />
            <text x={x(c)} y="24" textAnchor="middle" className="font-dato" fontSize={a.length > 5 ? 14 : 16} fontWeight="500" style={{ fill: 'var(--color-zinc-900)' }}>
              {a}
            </text>
          </g>
        ))}
        {voces.map((l, i) => {
          const suya = mueve.includes(i)
          const color = !suya ? 'var(--color-zinc-500)' : estado === 'bien' ? 'var(--color-bien-relleno)' : 'var(--color-armonia-relleno)'
          return (
            <g key={i}>
              <path d={`M${l.map((m, c) => `${x(c)} ${y(m)}`).join('L')}`} fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: color }} />
              {l.map((m, c) => {
                const deOro = esta(oro, i, c)
                const roja = estado === 'rojo' && esta(corregidos, i, c)
                const mia = suya && c > 0 && libre
                const nota = nombreEn(m, acordes[c])
                return (
                  <g
                    key={c}
                    role={suya ? 'slider' : undefined}
                    tabIndex={mia ? 0 : -1}
                    aria-label={suya ? `${i ? 'Voz de abajo' : 'Voz de arriba'}, ${acordes[c]}` : undefined}
                    aria-hidden={suya ? undefined : true}
                    aria-valuemin={piso}
                    aria-valuemax={techo}
                    aria-valuenow={m}
                    aria-valuetext={nota}
                    aria-disabled={!mia}
                    className="outline-none"
                    data-punto={`${i}-${c}`}
                    data-oro={deOro || undefined}
                    onFocus={() => setFoco(`${i}-${c}`)}
                    onBlur={() => setFoco(null)}
                    onKeyDown={(e) => {
                      const mas = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
                      if (!mas || !mia) return
                      e.preventDefault()
                      const nueva = entre(m + mas, piso, techo)
                      pon(i, c, nueva)
                      onSoltar?.(c, [i, c, nueva])
                    }}
                  >
                    {foco === `${i}-${c}` && <circle cx={x(c)} cy={y(m)} r="21" fill="none" strokeWidth="2.5" style={{ stroke: 'var(--color-zinc-900)' }} />}
                    <circle
                      cx={x(c)}
                      cy={y(m)}
                      r="17"
                      strokeWidth="2.5"
                      style={{ fill: deOro ? 'var(--color-fijate)' : roja ? 'var(--color-mal-relleno)' : suya && c ? color : 'var(--color-white)', stroke: deOro ? 'var(--color-fijate)' : roja ? 'var(--color-mal-relleno)' : color }}
                    />
                    <text x={x(c)} y={y(m) + 4.5} textAnchor="middle" fontSize="13" fontWeight="600" style={{ fill: deOro ? 'var(--color-negro)' : suya && c ? 'var(--color-blanco)' : 'var(--color-zinc-900)' }}>
                      {nota}
                    </text>
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
