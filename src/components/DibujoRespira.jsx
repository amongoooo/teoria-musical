import { useImperativeHandle, useRef } from 'react'
import { curvaRespira, curvaTramos, pasoS, reduccionSidechain } from '../theory/sidechain.js'
import { claro, tinta } from '../ui/color.js'

/** Lo más que baja el dibujo (dB). */
const PISO = 24
export const MAX_RELEASE = 1.2
export const MIN_RELEASE = 0.03
const NOMBRES = { acordes: 'Volumen de los acordes', 808: 'Volumen del 808', melodia: 'Volumen de la melodía', musica: 'Volumen de los acordes' }

/** Dónde termina el tramo que tiene más silencio después. */
const masSolo = (tramos, pasos) => tramos.map(([, z], i) => [i + 1 < tramos.length ? tramos[i + 1][0] - z : tramos[0][0] + pasos - z, z]).sort((a, b) => b[0] - a[0])[0][1]

/**
 * CÓMO RESPIRA (P2.10; propuesta: https://claude.ai/artifact/X1Hct5c2Zy3PXHwigZBdy2): el volumen de un sonido a lo largo del
 * compás, que se agacha en cada bombo (las barras de oro) y vuelve. Es la cuenta que suena (theory/sidechain.js).
 *  - valores: los del efecto `sidechain` · golpes: [0, 4, 8, 12] (pasos) · bpm · quien: el canal que se agacha
 *  - onPunto({ baja, release }): el punto se arrastra (a la mitad del regreso: abajo = baja más, a la derecha = tarda más)
 *  - otra: valores de otra curva, punteada (la tuya, cuando sale la respuesta en rojo)
 *  - apagada = «Sin efecto» · mudo = el bombo no se oye (barras pálidas) · chica: sin textos (respuesta de Dinámica)
 *  - tramos: [[paso, hasta], …] (P4.4) = la llave se sostiene (la voz): en oro, mientras canta; `pasos` = los del dibujo · piso: lo más que baja (dB)
 *  - ref.pintar({ pos }): el cabezal (vueltas desde que empezó) · ref.reiniciar()
 */
export default function DibujoRespira({ ref, valores, golpes = [0, 4, 8, 12], bpm = 120, quien = 'acordes', color, apagada = false, mudo = false, chica = false, onPunto, otra = null, tramos = null, pasos = 16, piso = PISO }) {
  const W = chica ? 120 : 300
  const H = chica ? 76 : 156
  const M = chica ? 4 : 12
  const arriba = chica ? 8 : 38
  const base = chica ? H - 6 : H - 8
  const svg = useRef(null)
  const cabezal = useRef(null)
  const arrastre = useRef(null)
  const x = (f) => M + f * (W - 2 * M)
  const y = (db) => arriba + (Math.min(piso, -db) / piso) * (base - arriba)
  const linea = (v) => (tramos ? curvaTramos(v, { tramos, bpm, pasos }) : curvaRespira(v, { golpes, bpm, n: chica ? 120 : 320 })).map((p, i) => `${i ? 'L' : 'M'}${x(p.x).toFixed(1)} ${y(p.db).toFixed(1)}`).join('')
  const plana = `M${x(0)} ${y(0)}L${x(1)} ${y(0)}`
  const curva = apagada ? plana : linea(valores)
  const red = apagada || !golpes.length ? 0 : reduccionSidechain(valores)
  const C = pasos * pasoS(bpm)
  const { release = 0.4 } = valores
  // El punto va a la mitad del regreso: tras el primer golpe o, si la llave se sostiene, tras el tramo con más silencio después.
  const primero = tramos ? masSolo(tramos, pasos) : Math.min(...golpes)
  const ataque = tramos ? 0 : (valores.ataque ?? 0.005)

  useImperativeHandle(ref, () => ({
    pintar({ pos }) {
      const el = cabezal.current
      if (!el) return
      el.style.opacity = pos >= 0 ? 1 : 0
      el.setAttribute('transform', `translate(${x(((pos % 1) + 1) % 1).toFixed(1)} 0)`)
    },
    reiniciar() {
      if (cabezal.current) cabezal.current.style.opacity = 0
    },
  }))

  const alDedo = (e) => {
    const r = svg.current.getBoundingClientRect()
    const f = (((e.clientX - r.left) / r.width) * W - M) / (W - 2 * M)
    const db = ((((e.clientY - r.top) / r.height) * H - arriba) / (base - arriba)) * piso
    onPunto({
      baja: Math.round(Math.max(0, Math.min(piso, db * 2))),
      release: Math.max(MIN_RELEASE, Math.min(MAX_RELEASE, Math.round((f * C - primero * pasoS(bpm) - ataque) * 200) / 100)),
    })
  }
  const punto = onPunto && golpes.length > 0

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full select-none"
      style={punto ? { touchAction: 'none' } : undefined}
      role="img"
      aria-label={red ? `Baja ${Math.round(red)} dB ${tramos ? 'mientras canta' : 'en cada bombo'} y tarda ${Math.round(release * 1000)} ms en volver` : 'No se agacha'}
      data-dibujo-respira={Math.round(red)}
      onPointerDown={(e) => {
        if (!punto) return
        arrastre.current = e.pointerId
        e.currentTarget.setPointerCapture?.(e.pointerId)
        alDedo(e)
      }}
      onPointerMove={(e) => arrastre.current === e.pointerId && punto && alDedo(e)}
      onPointerUp={() => (arrastre.current = null)}
      onPointerCancel={() => (arrastre.current = null)}
    >
      {!chica && (
        <>
          <text x={M} y="18" style={{ fill: 'var(--color-zinc-600)', fontSize: 13, fontWeight: 600 }}>
            {tramos ? 'Volumen de la música' : (NOMBRES[quien] ?? 'Volumen')}
          </text>
          <text x={W - M} y="18" textAnchor="end" className="font-dato" data-baja-texto style={{ fill: 'var(--color-zinc-900)', fontSize: 15, fontWeight: 500 }}>
            {red >= 0.5 ? `−${Math.round(red)} dB` : '0 dB'}
          </text>
        </>
      )}
      <path d={`${curva}L${x(1)} ${base}L${x(0)} ${base}Z`} style={{ fill: apagada ? 'var(--color-zinc-100)' : claro(color), opacity: 0.8 }} />
      {tramos?.map(([a, z]) => <rect key={a} x={x(a / pasos)} y={arriba - 8} width={x(z / pasos) - x(a / pasos) - 1} height="5" rx="2.5" style={{ fill: 'var(--color-fijate)' }} />)}
      {!tramos && golpes.map((g) => (
        <rect key={g} x={x(g / 16)} y={arriba - (chica ? 4 : 8)} width={chica ? 2 : 4} height={base - arriba + (chica ? 4 : 8)} rx="1.5" style={{ fill: 'var(--color-fijate)', opacity: mudo ? 0.35 : 1 }} />
      ))}
      {otra && <path d={linea(otra)} fill="none" strokeWidth="2" strokeDasharray="4 4" strokeLinejoin="round" style={{ stroke: 'var(--color-zinc-400)' }} data-otra-curva />}
      <path d={curva} fill="none" strokeWidth={chica ? 2 : 3} strokeLinejoin="round" style={{ stroke: apagada ? 'var(--color-zinc-400)' : tinta(color) }} />
      {!chica && <rect ref={cabezal} x="-1" y={arriba - 8} width="2" height={base - arriba + 8} rx="1" style={{ fill: 'var(--color-sky-500)', opacity: 0 }} />}
      {punto && (
        <circle
          data-punto-respira
          cx={x(Math.min(1, (primero * pasoS(bpm) + ataque + release / 2) / C))}
          cy={y(-red / 2)}
          r="11"
          strokeWidth="4"
          style={{ fill: 'var(--color-white)', stroke: tinta(color) }}
        />
      )}
    </svg>
  )
}
