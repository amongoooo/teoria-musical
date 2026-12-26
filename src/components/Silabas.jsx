import { useMemo, useRef } from 'react'
import { DB_SILABA, FRASE, LARGO_VOZ, NOTA_SILABA, PAREJAS, SR_VOZ, altura, enEscala, muestrasToma, nombreNota, picos } from '../theory/voz.js'
import { oscuro } from '../ui/color.js'
import { useRaya } from './Cadena.jsx'

const AN = 340
const AL = 190
const IZQ = 34
const ANCHO = AN - IZQ - 2
const SEGUNDOS = LARGO_VOZ / SR_VOZ
const enX = (t) => IZQ + (t / SEGUNDOS) * ANCHO
/** Un semitono, en alto. */
const SEMI = 15.5
const enY = (nota) => 22 + (NOTA_SILABA[1] - nota) * SEMI
/** Lo que hay que mover el dedo para 1 dB. */
const POR_DB = 6
const MARCAS = { oro: 'var(--color-fijate)', bien: 'var(--color-bien)', mal: 'var(--color-mal)' }
const textoDb = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v))} dB`

/**
 * SÍLABA POR SÍLABA (S51, P4.4): la frase; cada sílaba se arrastra hacia arriba o hacia abajo.
 *  - que: 'volumen' (dB; la onda de cada una crece) | 'nota' (la franja a la que cae: las de la escala, en gris) | 'velocidad' (la línea que
 *    canta, con `tau`; punteado, como salió)
 *  - valores: uno por sílaba · onMover(k, valor) · elegida · onElegir(k) · marcas { k: 'oro' | 'bien' | 'mal' } · donde(): la vuelta
 */
export default function Silabas({ que, valores, tau, onMover, elegida, onElegir, marcas = {}, donde, color = 'var(--color-produccion)' }) {
  const svg = useRef(null)
  const jala = useRef(null)
  const raya = useRaya(donde, (n, v) => n.setAttribute('transform', `translate(${(IZQ + ANCHO * v).toFixed(1)} 0)`))
  const volumen = que === 'volumen'
  const [min, max] = volumen ? DB_SILABA : NOTA_SILABA
  const poner = (k, v) => {
    const nuevo = Math.max(min, Math.min(max, Math.round(v)))
    if (nuevo !== valores[k]) onMover(k, nuevo)
  }
  const bajar = (e) => {
    const k = e.target.closest?.('[data-silaba]')?.dataset.silaba
    if (k === undefined || !onMover) return
    jala.current = { k: Number(k), y: e.clientY, desde: valores[k], escala: AN / svg.current.getBoundingClientRect().width }
    e.currentTarget.setPointerCapture(e.pointerId)
    onElegir?.(Number(k))
  }
  const arrastrar = (e) => {
    const a = jala.current
    if (a) poner(a.k, a.desde - ((e.clientY - a.y) * a.escala) / (volumen ? POR_DB : SEMI))
  }
  const soltar = () => (jala.current = null)

  return (
    <svg ref={svg} viewBox={`0 0 ${AN} ${AL}`} className="block w-full select-none rounded-3xl border border-zinc-200 bg-white" role="group" aria-label="La frase, sílaba por sílaba" data-silabas={que} onPointerDown={bajar} onPointerMove={arrastrar} onPointerUp={soltar} onPointerCancel={soltar}>
      {volumen ? <path d={`M10 94H${AN - 8}`} strokeWidth="2" style={{ stroke: 'var(--color-zinc-200)' }} /> : <Franjas />}
      {que === 'velocidad' ? (
        <Lineas tau={tau} color={color} />
      ) : (
        FRASE.map((s, k) => {
          const x = enX(s.a)
          const ancho = enX(s.z) - x - 1.5
          const alto = volumen ? null : enY(valores[k])
          const marca = MARCAS[marcas[k]]
          return (
            <g
              key={k}
              role="slider"
              tabIndex={onMover ? 0 : -1}
              aria-label={`Sílaba ${s.texto}`}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={Math.round(valores[k])}
              aria-valuetext={volumen ? textoDb(valores[k]) : nombreNota(valores[k])}
              aria-disabled={!onMover}
              data-silaba={k}
              data-marca={marcas[k]}
              onFocus={() => onElegir?.(k)}
              onKeyDown={(e) => {
                const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]
                if (!d || !onMover) return
                e.preventDefault()
                poner(k, valores[k] + d)
              }}
              className={`outline-none ${onMover ? 'cursor-grab' : ''}`}
              style={{ touchAction: onMover ? 'none' : undefined }}
            >
              <rect x={x - 1} y="4" width={ancho + 3} height={AL - 8} fill="transparent" />
              {volumen ? (
                <Barras k={k} x={x} ancho={ancho} db={valores[k]} color={color} marca={marca ?? (elegida === k ? 'var(--color-zinc-800)' : null)} texto={s.texto} />
              ) : (
                <>
                  <rect x={x} y={alto - 9} width={ancho} height="18" rx="8" style={{ fill: oscuro(color), stroke: marca ?? (elegida === k ? 'var(--color-zinc-800)' : 'none') }} strokeWidth="3" />
                  <text x={x + ancho / 2} y={alto - 14} textAnchor="middle" fontSize="13" fontWeight="600" strokeWidth="3" paintOrder="stroke" style={{ fill: 'var(--color-zinc-800)', stroke: 'var(--color-white)' }}>
                    {s.texto}
                  </text>
                </>
              )}
            </g>
          )
        })
      )}
      <path ref={raya} d="M0 4V182" strokeWidth="2" opacity="0" style={{ stroke: 'var(--color-zinc-800)' }} pointerEvents="none" />
    </svg>
  )
}

/** Las notas que caben en la escala. */
const Franjas = () =>
  Array.from({ length: NOTA_SILABA[1] - NOTA_SILABA[0] + 1 }, (_, i) => NOTA_SILABA[0] + i)
    .filter(enEscala)
    .map((m) => (
      <g key={m} aria-hidden>
        <rect x={IZQ - 2} y={enY(m) - 6.75} width={ANCHO + 2} height="13.5" rx="4" style={{ fill: 'var(--color-zinc-100)' }} />
        <text x="7" y={enY(m) + 4.5} fontSize="13" className="font-dato" style={{ fill: 'var(--color-zinc-600)' }}>
          {nombreNota(m)}
        </text>
      </g>
    ))

/** La onda de una sílaba, que crece con su volumen. */
function Barras({ k, x, ancho, db, color, marca, texto }) {
  const suyas = useMemo(() => {
    const { a, z } = FRASE[k]
    return picos(muestrasToma({ gan: PAREJAS }), Math.max(4, Math.round(ancho / 3)), Math.round(a * SR_VOZ), Math.round(z * SR_VOZ))
  }, [k, ancho])
  const alturas = suyas.map((p) => Math.max(1.2, Math.min(74, p * 10 ** (db / 20) * 60)))
  const alto = Math.max(...alturas) + 4
  return (
    <>
      {alturas.map((h, i) => (
        <rect key={i} x={(x + i * 3).toFixed(1)} y={(94 - h).toFixed(1)} width="2.2" height={(2 * h).toFixed(1)} rx="1.1" style={{ fill: color }} />
      ))}
      {marca && <rect x={x - 2} y={94 - alto} width={ancho + 3} height={2 * alto} rx="7" fill="none" strokeWidth="3" style={{ stroke: marca }} />}
      <text x={x + ancho / 2} y="185" textAnchor="middle" fontSize="13" fontWeight="600" style={{ fill: 'var(--color-zinc-800)' }}>
        {texto}
      </text>
    </>
  )
}

/** Lo que canta: punteado, como salió; a color, después del afinador. */
function Lineas({ tau, color }) {
  const { sale, natural, salto } = useMemo(() => altura({ real: true, tau }), [tau])
  const camino = (y) =>
    FRASE.map((s) => {
      let p = ''
      for (let i = Math.ceil((s.a * SR_VOZ) / salto); i < (s.z * SR_VOZ) / salto; i += 6) p += `${p ? 'L' : 'M'}${enX((i * salto) / SR_VOZ).toFixed(1)} ${enY(y[i]).toFixed(1)}`
      return p
    }).join('')
  const cruda = tau === null
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {!cruda && <path d={camino(natural)} strokeWidth="2" strokeDasharray="2 4" style={{ stroke: 'var(--color-zinc-500)' }} />}
      <path d={camino(cruda ? natural : sale)} strokeWidth="4" style={{ stroke: color }} data-linea-voz />
    </g>
  )
}
