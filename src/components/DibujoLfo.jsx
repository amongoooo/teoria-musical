import { useEffect, useRef } from 'react'
import { textoHz } from '../audio/efectos.js'
import { faseLfo } from '../audio/lfo.js'
import { CANTIDAD, DESTINOS_LFO, enCresta, nivelLfo, textoAltura, textoEntra, textoHzLfo } from '../theory/lfo.js'
import { VISTA_HZ, llegaA } from '../theory/mueve.js'
import { hojasDe, nombreCorto } from '../theory/hojas.js'
import { claro, tinta } from '../ui/color.js'

const entre = (x, [a, b]) => Math.max(a, Math.min(b, x))
/** El destino que más se mueve de un LFO. */
export const destinoDe = (l) => (l.filtro ? 'filtro' : l.altura ? 'altura' : l.volumen ? 'volumen' : l.tabla ? 'tabla' : 'filtro')

/**
 * EL LFO dibujado (P3.6, theory/lfo.js): lo que mueve (el corte, la nota o el volumen) a lo largo de unos tiempos. La línea de oro
 * es su lugar; el punto de oro lo recorre.
 *  - lfo, destino, corte (Hz, si mueve el filtro) · tiempo (s) y tiempos: lo que se ve, con una línea por tiempo; sin `tiempo`, dos
 *    vueltas y sin líneas
 *  - tabla: { hojas, pos }: con destino 'tabla' (P3.7), la altura es la posición, con el nombre de cada hoja
 *  - onCresta({ hz, cant }): se arrastra la cresta; de lado, más rápido o más lento; hacia afuera, más cantidad. `mover`: cuáles
 *  - vivo(): la nota que se oye, { x, dura, desde }, o null · otra: otro LFO detrás, punteado · chica: para respuestas y opciones · baja: menos alta
 */
export default function DibujoLfo({ lfo, destino = destinoDe(lfo), corte = 260, tabla = null, tiempo = null, tiempos = 4, color = 'var(--color-produccion)', onCresta, mover = ['hz', 'cant'], vivo, otra = null, chica = false, baja = false }) {
  const [W, H, base, cielo, m] = chica ? [120, 66, 58, 8, 6] : baja ? [300, 124, 98, 22, 16] : [300, 156, 128, 24, 16]
  const largo = tiempo ? tiempo * tiempos : 2 / lfo.hz
  /** A la izquierda caben los nombres de las hojas. */
  const mi = destino === 'tabla' && !chica ? 86 : m
  const util = W - mi - m
  const x = (t) => mi + (t / largo) * util
  const medio = (base + cielo) / 2
  const octavas = Math.log2(VISTA_HZ[1] / VISTA_HZ[0])
  const yHz = (f) => base - (Math.log2(f / VISTA_HZ[0]) / octavas) * (base - cielo)
  /** La altura de un nivel del LFO, según lo que mueve. */
  const alto = (l) =>
    ({
      filtro: (w) => yHz(llegaA(corte, l.filtro, w)),
      // De raíz: un vibrato de 30 cents también se tiene que ver.
      altura: (w) => medio - w * CANTIDAD.altura.en(l.altura) * ((base - cielo) / 2),
      volumen: (w) => cielo + l.volumen * w * (base - cielo),
      tabla: (w) => base - entre(tabla.pos + l.tabla * w, [0, 1]) * (base - cielo),
    })[destino]
  const trazo = (l, f0 = 0) => {
    const y = alto(l)
    const n = chica ? 160 : entre(Math.round(l.hz * largo * 40), [240, 800])
    return Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${x((i / n) * largo).toFixed(1)} ${y(nivelLfo(l, (i / n) * largo, destino, f0)).toFixed(1)}`).join('')
  }
  const y = alto(lfo)
  const cero = y(0)
  const jala = useRef(null)
  const partes = useRef({})
  const estado = useRef({})
  estado.current = { lfo, vivo, x, y, cero, largo, trazo }

  // El punto de oro va por fuera de React. Con un LFO por su cuenta, la curva empieza donde lo encontró la nota.
  const conVivo = Boolean(vivo)
  const curva = trazo(lfo)
  useEffect(() => {
    if (!conVivo) return
    let reloj = 0
    let puesta = null
    const tic = () => {
      const { lfo: l, vivo: v, x: ex, y: ye, cero: c, largo: T, trazo: tr } = estado.current
      const { oro, linea, relleno } = partes.current
      const nota = v()
      const f0 = nota ? faseLfo(l, nota.desde) : 0
      if (oro) {
        const suena = nota && nota.x <= nota.dura
        oro.style.opacity = suena ? 1 : 0
        if (suena) {
          // Una nota más larga que el dibujo sigue en sus últimas vueltas.
          const vueltas = Math.floor((T - l.entra) * l.hz + 0.01) / l.hz
          const px = nota.x <= T ? nota.x : vueltas > 0 ? T - vueltas + ((nota.x - T) % vueltas) : nota.x % T
          const alturaY = ye(nivelLfo(l, nota.x, destino, f0))
          oro.setAttribute('transform', `translate(${ex(px).toFixed(1)} ${alturaY.toFixed(1)})`)
          oro.firstChild.setAttribute('y2', (c - alturaY).toFixed(1))
        }
      }
      if (l.porNota === false && f0 !== puesta && linea) {
        puesta = f0
        const d = tr(l, f0)
        linea.setAttribute('d', d)
        relleno.setAttribute('d', `${d}L${ex(T)} ${c}L${ex(0)} ${c}Z`)
      }
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [conVivo, curva, destino])

  const cresta = enCresta(lfo, destino)
  /** Qué cresta se agarra: la primera que ya entró completa. */
  const cual = Math.max(0, Math.ceil((lfo.entra + 0.12 * largo) * lfo.hz - cresta - 0.001))
  const k = jala.current?.k ?? cual
  const xc = entre(x((k + cresta) / lfo.hz), [mi, W - m])
  const yc = y(1)
  const enDibujo = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]
  }
  const llevar = (px, py) => {
    const n = {}
    if (mover.includes('hz')) n.hz = (k + cresta) / Math.max(0.02 * largo, ((px - mi) / util) * largo)
    if (mover.includes('cant')) {
      const p = {
        filtro: () => 0.5 + Math.log2((VISTA_HZ[0] * 2 ** (((base - py) / (base - cielo)) * octavas)) / corte) / 10,
        altura: () => (medio - py) / ((base - cielo) / 2),
        volumen: () => (py - cielo) / (base - cielo),
        tabla: () => CANTIDAD.tabla.en((base - py) / (base - cielo) - tabla.pos),
      }[destino]()
      // Imán en cero, para poder apagarlo con el dedo.
      const v = CANTIDAD[destino].de(entre(p, [0, 1]))
      n.cant = Math.abs(CANTIDAD[destino].en(v) - CANTIDAD[destino].en(0)) < 0.02 ? 0 : v
    }
    onCresta(n)
  }
  const texto = `${mover.includes('hz') || !onCresta ? `${textoHzLfo(lfo.hz)}, ` : ''}cantidad ${CANTIDAD[destino].texto(lfo[destino])}`
  const gestos = onCresta
    ? {
        role: 'slider',
        tabIndex: 0,
        'aria-label': mover.length > 1 ? 'Velocidad y cantidad del LFO' : mover[0] === 'hz' ? 'Velocidad del LFO' : 'Cantidad del LFO',
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': Math.round(CANTIDAD[destino].en(lfo[destino]) * 100),
        'aria-valuetext': texto,
        onPointerDown: (e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          const [px, py] = enDibujo(e)
          jala.current = { k: cual, dx: px - xc, dy: py - yc }
        },
        onPointerMove: (e) => {
          if (!jala.current) return
          const [px, py] = enDibujo(e)
          llevar(px - jala.current.dx, py - jala.current.dy)
        },
        onPointerUp: () => (jala.current = null),
        onPointerCancel: () => (jala.current = null),
        onKeyDown: (e) => {
          const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key] ?? []
          if (dx === undefined) return
          e.preventDefault()
          llevar(xc + dx * (e.shiftKey ? 12 : 3), yc - dy * (e.shiftKey ? 12 : 3))
        },
      }
    : { role: 'img', 'aria-label': `LFO: ${DESTINOS_LFO[destino].toLowerCase()}, ${texto}` }
  const dice = {
    filtro: () => `${textoHz(corte)}${lfo.filtro ? ` → ${textoHz(llegaA(corte, lfo.filtro))}` : ''}`,
    altura: () => `su nota${lfo.altura ? ` ${textoAltura(lfo.altura)}` : ''}`,
    tabla: () => '',
    volumen: () => `100 %${lfo.volumen ? ` → ${Math.round((1 - lfo.volumen) * 100)} %` : ''}`,
  }[destino]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${onCresta ? 'cursor-grab' : ''}`}
      style={onCresta ? { touchAction: mover.includes('cant') ? 'none' : 'pan-y' } : undefined}
      data-dibujo-onda="lfo"
      data-lfo={[lfo.forma, +lfo.hz.toFixed(3), destino, +lfo[destino].toFixed(3), textoEntra(lfo.entra)].join()}
      {...gestos}
    >
      {destino === 'tabla' &&
        !chica &&
        hojasDe(tabla.hojas).map((id, i, l) => {
          const alturaY = base - (i / (l.length - 1)) * (base - cielo)
          return (
            <g key={id}>
              <line x1={mi} x2={W - m} y1={alturaY} y2={alturaY} strokeWidth="1.2" style={{ stroke: 'var(--color-zinc-200)' }} />
              <text x={mi - 8} y={alturaY + 4.5} textAnchor="end" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: 12.5 }}>
                {nombreCorto(id)}
              </text>
            </g>
          )
        })}
      {tiempo &&
        Array.from({ length: tiempos }, (_, i) => (
          <g key={i}>
            <line x1={x(i * tiempo)} x2={x(i * tiempo)} y1={cielo - 4} y2={base + 4} strokeWidth={chica ? 1 : i % 4 ? 1.2 : 2} style={{ stroke: 'var(--color-zinc-300)' }} />
            {!chica && (
              <text x={x(i * tiempo)} y={H - 7} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: 13 }}>
                {(i % 4) + 1}
              </text>
            )}
          </g>
        ))}
      {!chica && (
        <text x={W - m} y="16" textAnchor="end" className="font-dato" data-llega style={{ fill: 'var(--color-fijate-tinta)', fontSize: 13 }}>
          {dice()}
        </text>
      )}
      <path ref={(n) => (partes.current.relleno = n)} d={`${curva}L${x(largo)} ${cero}L${mi} ${cero}Z`} style={{ fill: claro(color) }} />
      <line x1={mi} x2={W - m} y1={cero} y2={cero} strokeWidth={chica ? 1.8 : 2.5} strokeDasharray="5 4" style={{ stroke: 'var(--color-fijate)' }} />
      {otra && <path d={trazo(otra)} fill="none" strokeWidth="2.5" strokeDasharray="4 5" style={{ stroke: 'var(--color-zinc-400)' }} />}
      <path ref={(n) => (partes.current.linea = n)} d={curva} data-trazo fill="none" strokeWidth={chica ? 2.5 : lfo.hz * largo > 14 ? 2 : 3} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: tinta(color) }} />
      {conVivo && (
        <g ref={(n) => (partes.current.oro = n)} data-vivo style={{ opacity: 0, pointerEvents: 'none' }}>
          <line x1="0" x2="0" y1="0" y2="0" strokeWidth="3" style={{ stroke: 'var(--color-fijate)' }} />
          <circle r="7" strokeWidth="2" style={{ fill: 'var(--color-fijate)', stroke: 'var(--color-zinc-900)' }} />
        </g>
      )}
      {onCresta && <circle data-cresta cx={xc} cy={yc} r="12" strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} />}
    </svg>
  )
}

/** Dos vueltas de una forma, para un botón. */
export function FormaLfo({ forma, className = 'w-full max-w-14' }) {
  const d = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${(2 + (i / 80) * 44).toFixed(1)} ${(20 - nivelLfo({ forma, hz: 1, entra: 0 }, (i / 80) * 1.999) * 16).toFixed(1)}`).join('')
  return (
    <svg viewBox="0 0 48 24" className={className} aria-hidden>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}
