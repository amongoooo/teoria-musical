import { useEffect, useMemo, useRef, useState } from 'react'
import { textoHz } from '../audio/efectos.js'
import { faseLfo } from '../audio/lfo.js'
import { RANGO_CORTE, TIPOS_FILTRO, corteEn, enDb, respuesta } from '../theory/filtro.js'
import { nivelLfo } from '../theory/lfo.js'
import { llegaA } from '../theory/mueve.js'
import { nivelNota } from '../theory/envolvente.js'
import { parcialesDe } from '../theory/ondas.js'
import { tinta } from '../ui/color.js'

const [DB_MAX, DB_MIN] = [24, -42]
/** El lugar del punto (px desde arriba) con 0 % y 100 % de resonancia. */
const [ABAJO, ARRIBA] = [118, 22]

/**
 * EL FILTRO dibujado (P3.3, theory/filtro.js): la curva y, detrás, los armónicos de la nota (`hz`) ya encogidos por ella; el
 * primero, oscuro = la nota. El corte, una línea punteada en oro.
 *  - valores: una onda con `filtro` (`sueltas` = [[veces hz, amplitud]…] en vez de sus armónicos: la FM) · rango: [Hz, Hz] a lo ancho · oro: [armónicos] que se resaltan
 *  - onPunto({ corte, reso }): se arrastra el punto (de lado, el corte; con `ambos`, arriba y abajo, la resonancia)
 *  - chica: para la tarjeta de la respuesta · baja: con menos alto, para que quepa junto a otro dibujo
 *  - mueve + vivo() (P3.5): su envolvente { a, d, s, r, cant } y la nota que se oye, { x, dura }: la curva se abre y se cierra
 *    con ella; en oro, hasta dónde llega. `lfo` (P3.6): lo mismo con su LFO (se suman)
 */
export default function DibujoFiltro({ valores, mueve = null, lfo = null, vivo, hz = 220, color = 'var(--color-produccion)', rango = RANGO_CORTE, oro = [], onPunto, ambos = false, fijo = false, chica = false, baja = false, etiqueta = 'Corte del filtro' }) {
  const { filtro: quieto } = valores
  const octavas = useOctavasVivas(mueve, lfo, vivo)
  const filtro = octavas ? { ...quieto, corte: llegaA(quieto.corte, octavas) } : quieto
  const [W, H, base, cielo] = chica ? [120, 66, 62, 4] : baja ? [300, 108, 84, 6] : [300, 172, 146, 8]
  const [min, max] = rango
  const jala = useRef(false)
  const clave = JSON.stringify([valores, filtro.corte, hz, rango, chica])
  const x = (f) => 6 + (Math.log(f / min) / Math.log(max / min)) * (W - 12)
  const y = (db) => cielo + ((DB_MAX - Math.max(DB_MIN, Math.min(DB_MAX, db))) / (DB_MAX - DB_MIN)) * (base - cielo)

  const n = chica ? 90 : 220
  /** La curva de un filtro. */
  const trazar = (f) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const h = min * (max / min) ** (i / n)
      return `${i ? 'L' : 'M'}${x(h).toFixed(1)} ${y(enDb(respuesta(f, h, hz).ganancia)).toFixed(1)}`
    }).join('')
  const { curva, barras } = useMemo(() => {
    const db = (f) => enDb(respuesta(filtro, f, hz).ganancia)
    const a = valores.sueltas ?? parcialesDe(valores, Math.min(120, Math.floor(max / hz))).map((amp, i) => [i + 1, amp])
    const alta = valores.sueltas ? Math.max(...a.map((x) => x[1])) : Math.abs(a[0]?.[1])
    const lista = []
    a.forEach(([k, amp]) => {
      const f = hz * k
      if (f < min || f > max || Math.abs(amp) < 1e-6) return
      const px = x(f)
      const antes = lista.at(-1)
      if (antes && px - antes.x < (chica ? 3 : 2.4)) return
      const alto = base - y(enDb(Math.abs(amp / alta)) + db(f))
      if (alto > 0.8) lista.push({ k, x: px, alto })
    })
    return { curva: trazar(filtro), barras: lista }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave])

  // Hasta dónde lo llevan su envolvente y su LFO.
  const total = (mueve?.cant ?? 0) + (lfo?.filtro ?? 0)
  const arriba = Math.abs(total) > 0.05 && !chica ? { ...quieto, corte: llegaA(quieto.corte, total) } : null
  const llega = arriba && Math.max(min, Math.min(max, corteEn(arriba, hz)))
  const corte = corteEn(quieto, hz)
  const xc = x(Math.max(min, Math.min(max, corte)))
  const yc = ambos ? ABAJO + (ARRIBA - ABAJO) * (filtro.reso ?? 0) : y(enDb(respuesta(quieto, corte, hz).ganancia))
  const poner = (px, py) =>
    onPunto({
      corte: min * (max / min) ** Math.max(0, Math.min(1, (px - 6) / (W - 12))),
      ...(ambos ? { reso: Math.max(0, Math.min(1, (py - ABAJO) / (ARRIBA - ABAJO))) } : {}),
    })
  const mover = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    poner(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H)
  }
  const interactivo = onPunto
    ? {
        role: 'slider',
        tabIndex: 0,
        'aria-label': etiqueta,
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-valuenow': Math.round(corte),
        'aria-valuetext': `${textoHz(corte)}${ambos ? `, resonancia ${Math.round((filtro.reso ?? 0) * 100)} %` : ''}`,
        onPointerDown: (e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          jala.current = true
          mover(e)
        },
        onPointerMove: (e) => jala.current && mover(e),
        onPointerUp: () => (jala.current = false),
        onPointerCancel: () => (jala.current = false),
        onKeyDown: (e) => {
          const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key] ?? []
          if (dx === undefined) return
          e.preventDefault()
          const lado = dx || (ambos ? 0 : dy)
          poner(xc + lado * (e.shiftKey ? 10 : 2), yc - (ambos ? dy * 5 : 0))
        },
      }
    : { role: 'img', 'aria-label': `${TIPOS_FILTRO[filtro.tipo ?? 'bajos']}, corte en ${textoHz(corte)}` }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${onPunto ? 'cursor-grab' : ''}`}
      style={onPunto ? { touchAction: ambos ? 'none' : 'pan-y' } : undefined}
      data-dibujo-onda="filtro"
      data-filtro={filtro.tipo ?? 'bajos'}
      data-punto={onPunto ? '' : undefined}
      {...interactivo}
    >
      {arriba && (
        <g data-alcance={Math.round(llega)}>
          <rect x={Math.min(xc, x(llega))} width={Math.abs(x(llega) - xc)} y={cielo} height={base - cielo} rx="6" style={{ fill: 'var(--color-fijate-suave)' }} />
          <path d={trazar(arriba)} fill="none" strokeWidth="2" strokeDasharray="4 5" style={{ stroke: 'var(--color-fijate)' }} />
        </g>
      )}
      {!chica &&
        [100, 200, 300, 500, 1000, 3000, 10000]
          .filter((f) => f >= min && f <= max && (max > 5000 ? ![200, 500].includes(f) : f !== 300))
          .map((f) => (
            <g key={f}>
              <line x1={x(f)} x2={x(f)} y1={cielo} y2={base} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-200)' }} />
              <text x={x(f)} y={H - 8} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: 13 }}>
                {f >= 1000 ? `${f / 1000}k` : f}
              </text>
            </g>
          ))}
      {barras.map((b) => {
        const ancho = Math.max(1.3, (chica ? 4 : 7) - b.k * 0.35)
        const marcado = oro.includes(b.k)
        return <rect key={b.k} data-armonico={b.k} data-oro={marcado || undefined} x={b.x - (marcado ? 3.5 : ancho / 2)} width={marcado ? 7 : ancho} y={base - b.alto} height={b.alto} rx={Math.min(2, ancho / 2)} style={{ fill: marcado ? 'var(--color-fijate)' : b.k === 1 ? 'var(--color-zinc-900)' : color }} />
      })}
      <path d={curva} data-trazo fill="none" strokeWidth={chica ? 2 : 3} strokeLinejoin="round" style={{ stroke: tinta(color) }} />
      {!chica && !fijo && corte <= max && <line x1={xc} x2={xc} y1={cielo} y2={base} strokeWidth="2" strokeDasharray="3 4" style={{ stroke: 'var(--color-fijate)' }} />}
      {onPunto && <circle cx={xc} cy={yc} r="12" strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />}
    </svg>
  )
}

/** Cuántas octavas mueven el corte la envolvente y el LFO en la nota que se oye; 0 sin nota. Solo vuelve a pintar cuando cambia. */
function useOctavasVivas(mueve, lfo, vivo) {
  const [octavas, setOctavas] = useState(0)
  const estado = useRef({})
  estado.current = { mueve, lfo, vivo }
  const activo = Boolean((mueve?.cant || lfo?.filtro) && vivo)
  useEffect(() => {
    if (!activo) return
    let reloj = 0
    const tic = () => {
      const { mueve: e, lfo: l, vivo: v } = estado.current
      const nota = v()
      let x = 0
      if (nota && e?.cant) x += e.cant * nivelNota(e, nota.x, nota.dura)
      if (nota && l?.filtro) x += l.filtro * nivelLfo(l, nota.x, 'filtro', faseLfo(l, nota.desde))
      setOctavas(Math.round(x * 25) / 25)
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => {
      cancelAnimationFrame(reloj)
      setOctavas(0)
    }
  }, [activo])
  return activo ? octavas : 0
}
