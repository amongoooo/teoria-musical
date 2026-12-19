import { useImperativeHandle, useRef } from 'react'
import { tinta } from '../ui/color.js'

// EL DIBUJO DE LA DINÁMICA FINA (P2.6 «Dinámica fina»; propuesta aprobada: https://claude.ai/artifact/2n4R1ju2wxwcQRqBFHqVoT).
// Lo usa el Panel de efecto (components/PanelEfecto.jsx) con un transient shaper, una puerta o un de-esser
// (audio/dinamicaFina.js):
//  - Los últimos ~2,5 s corren de derecha a izquierda: lo que ENTRA (lo que oye el detector) en gris y lo que SALE en el
//    color del área.
//  - Puerta y de-esser: el UMBRAL es una línea de oro; en la puerta se ARRASTRA arriba y abajo con el dedo (S9 «Cierra la
//    puerta»), con `marcas` (el soplido en gris, el golpe más suave en verde) para ver dónde ponerla.
//  - Transitorio: debajo, una franja con lo que sube (color) y lo que baja (oro) en cada golpe.
//  - Al lado, la lectura: el golpe ±dB (transitorio), la luz de la puerta (verde = abierta) o lo que bajan las eses (GR).
// Todo lo que se mueve se pinta directo en el DOM (sin renders) desde el cuadro del panel: `pintar(info, conEfecto)`.

const DB_MIN = -72
const PUNTOS = 150
const TW = 300
const TH = 140
const GAN_H = 40
const GAN_MAX = 15
const GR_MAX = 20

/** Arriba (0 dB) → abajo (−72 dB), en 0–1. */
const alto = (db) => (0 - Math.max(DB_MIN, Math.min(0, db))) / -DB_MIN
const ny = (db) => (db === -Infinity ? TH : alto(db) * TH)

const NOMBRES = { transitorio: 'Transient shaper', puerta: 'Puerta', deesser: 'De-esser' }

/**
 * `tipo`: 'transitorio' | 'puerta' | 'deesser' · `valores` (para el umbral) · `apagada` = «Sin efecto» ·
 * `zona`: [3, 6] dB de reducción que se piden (de-esser, S4) · `onUmbral(db)`: el umbral se arrastra (puerta) · `marcas`: [{ db, nombre, tono: 'gris' | 'verde' }] ·
 * `ref` da { pintar(info, conEfecto), reiniciar() } (info.fina = el estado del procesador: { entra, sale, ganancia,
 * abierta, reduccion }).
 */
export default function DibujoFina({ ref, tipo, valores, color, apagada = false, onUmbral = null, marcas = [], zona = null }) {
  const pEntra = useRef(null)
  const pSale = useRef(null)
  const pSube = useRef(null)
  const pBaja = useRef(null)
  const lectura = useRef(null)
  const caja = useRef(null)
  const arrastre = useRef(null)
  const estado = useRef({ hist: [], gan: 0, gr: 0, abierta: true })
  const conUmbral = tipo !== 'transitorio'
  const umbral = valores.umbral ?? (tipo === 'puerta' ? -40 : -24)

  useImperativeHandle(ref, () => ({
    pintar({ fina }, conEfecto = true) {
      if (!fina) return
      const e = estado.current
      const entra = fina.entra ?? -Infinity
      const sale = conEfecto ? fina.sale ?? -Infinity : entra
      const gan = conEfecto ? fina.ganancia ?? 0 : 0
      const abierta = conEfecto ? fina.abierta !== false : true
      const red = conEfecto ? fina.reduccion ?? 0 : 0
      e.hist.push([entra, sale, tipo === 'transitorio' ? gan : 0])
      if (e.hist.length > PUNTOS) e.hist.splice(0, e.hist.length - PUNTOS)
      // Las lecturas caen despacio (se alcanzan a leer).
      e.gan = Math.abs(gan) >= Math.abs(e.gan) ? gan : e.gan * 0.94
      e.gr = Math.max(red, e.gr - 0.5)
      e.abierta = abierta
      const n = e.hist.length
      const x = (i) => ((TW * (PUNTOS - n + i)) / (PUNTOS - 1)).toFixed(1)
      let dE = `M${x(0)} ${TH}`
      let dS = ''
      e.hist.forEach(([a, b], i) => {
        dE += `L${x(i)} ${ny(a).toFixed(1)}`
        dS += `${i ? 'L' : 'M'}${x(i)} ${ny(b).toFixed(1)}`
      })
      dE += `L${x(n - 1)} ${TH}Z`
      pEntra.current?.setAttribute('d', dE)
      pSale.current?.setAttribute('d', dS)
      if (tipo === 'transitorio' && pSube.current) {
        const medio = GAN_H / 2
        const gy = (g) => (medio - (Math.max(-GAN_MAX, Math.min(GAN_MAX, g)) / GAN_MAX) * medio).toFixed(1)
        let dU = `M${x(0)} ${medio}`
        let dB = `M${x(0)} ${medio}`
        e.hist.forEach(([, , g], i) => {
          dU += `L${x(i)} ${gy(Math.max(0, g))}`
          dB += `L${x(i)} ${gy(Math.min(0, g))}`
        })
        dU += `L${x(n - 1)} ${medio}Z`
        dB += `L${x(n - 1)} ${medio}Z`
        pSube.current.setAttribute('d', dU)
        pBaja.current.setAttribute('d', dB)
      }
      pintarLectura(lectura.current, tipo, e)
    },
    reiniciar() {
      estado.current = { hist: [], gan: 0, gr: 0, abierta: true }
      for (const p of [pEntra, pSale, pSube, pBaja]) p.current?.setAttribute('d', '')
      pintarLectura(lectura.current, tipo, { gan: 0, gr: 0, abierta: true, quieto: true })
    },
  }))

  const desdeDedo = (ev) => {
    const r = caja.current.getBoundingClientRect()
    const y = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))
    onUmbral(Math.round(Math.max(-70, Math.min(0, y * DB_MIN))))
  }

  const trazo = apagada ? 'var(--color-zinc-400)' : tinta(color)
  return (
    <div className="flex flex-col gap-3" data-dibujo-fina={tipo}>
      <div className="flex items-stretch gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div
            ref={caja}
            className="relative h-40 select-none overflow-hidden rounded-xl bg-zinc-50"
            style={onUmbral ? { touchAction: 'none' } : undefined}
            role={onUmbral ? 'slider' : 'img'}
            aria-label={conUmbral ? `${NOMBRES[tipo]}: umbral ${Math.round(umbral)} dB` : `${NOMBRES[tipo]}: lo que entra en gris y lo que sale en color`}
            aria-valuemin={onUmbral ? -70 : undefined}
            aria-valuemax={onUmbral ? 0 : undefined}
            aria-valuenow={onUmbral ? Math.round(umbral) : undefined}
            tabIndex={onUmbral ? 0 : undefined}
            data-arrastra-umbral={onUmbral ? 'si' : undefined}
            onKeyDown={
              onUmbral
                ? (ev) => {
                    if (ev.key === 'ArrowUp') onUmbral(Math.min(0, Math.round(umbral) + 1))
                    else if (ev.key === 'ArrowDown') onUmbral(Math.max(-70, Math.round(umbral) - 1))
                    else return
                    ev.preventDefault()
                  }
                : undefined
            }
            onPointerDown={(ev) => {
              if (!onUmbral) return
              arrastre.current = ev.pointerId
              ev.currentTarget.setPointerCapture?.(ev.pointerId)
              desdeDedo(ev)
            }}
            onPointerMove={(ev) => arrastre.current === ev.pointerId && desdeDedo(ev)}
            onPointerUp={() => (arrastre.current = null)}
            onPointerCancel={() => (arrastre.current = null)}
          >
            <svg viewBox={`0 0 ${TW} ${TH}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
              {[-12, -24, -36, -48, -60].map((db) => (
                <line key={db} x1="0" x2={TW} y1={ny(db)} y2={ny(db)} vectorEffect="non-scaling-stroke" strokeDasharray="2 5" style={{ stroke: 'var(--color-zinc-200)' }} />
              ))}
              <path ref={pEntra} d="" style={{ fill: 'var(--color-zinc-200)' }} />
              <path ref={pSale} d="" fill="none" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ stroke: trazo }} />
            </svg>
            {marcas.map((m) => (
              <div
                key={m.nombre}
                data-marca={m.tono ?? 'gris'}
                className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed"
                style={{ top: `${alto(m.db) * 100}%`, borderColor: m.tono === 'verde' ? 'var(--color-bien-relleno)' : 'var(--color-zinc-400)' }}
              >
                <span className={`absolute left-1.5 top-0.5 rounded-md px-1.5 text-sm font-semibold ${m.tono === 'verde' ? 'bg-bien-suave text-bien' : 'bg-zinc-100 text-zinc-600'}`}>{m.nombre}</span>
              </div>
            ))}
            {conUmbral && !apagada && (
              <div className="pointer-events-none absolute inset-x-0 border-t-2 border-fijate" style={{ top: `${alto(umbral) * 100}%` }} data-umbral={Math.round(umbral)}>
                <span className="absolute right-1.5 top-1 rounded-md bg-fijate-suave px-1.5 font-dato text-sm font-medium tabular-nums text-fijate-tinta">{`${umbral < 0 ? '−' : ''}${Math.abs(Math.round(umbral))} dB`}</span>
                {onUmbral && <span className="absolute -top-[11px] left-1/2 size-5 -translate-x-1/2 rounded-full border-[3px] border-fijate bg-white shadow-sm" />}
              </div>
            )}
          </div>
          {tipo === 'transitorio' && (
            <svg viewBox={`0 0 ${TW} ${GAN_H}`} preserveAspectRatio="none" className="h-10 w-full rounded-xl bg-zinc-50" aria-hidden data-franja-golpe>
              <line x1="0" x2={TW} y1={GAN_H / 2} y2={GAN_H / 2} vectorEffect="non-scaling-stroke" style={{ stroke: 'var(--color-zinc-300)' }} />
              <path ref={pSube} d="" style={{ fill: apagada ? 'var(--color-zinc-300)' : tinta(color) }} />
              <path ref={pBaja} d="" style={{ fill: apagada ? 'var(--color-zinc-300)' : 'var(--color-fijate)' }} />
            </svg>
          )}
        </div>
        <Lectura refLectura={lectura} tipo={tipo} color={color} zona={zona} />
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-600" aria-hidden>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded bg-zinc-200" />
          {tipo === 'deesser' ? 'Eses que entran' : 'Entra'}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: tinta(color) }} />
          {tipo === 'deesser' ? 'Eses que salen' : 'Sale'}
        </li>
        {conUmbral && (
          <li className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-fijate" />
            Umbral
          </li>
        )}
        {tipo === 'transitorio' && (
          <>
            <li className="flex items-center gap-1.5">
              <span className="size-3 rounded" style={{ background: tinta(color) }} />
              Sube
            </li>
            <li className="flex items-center gap-1.5">
              <span className="size-3 rounded bg-fijate" />
              Baja
            </li>
          </>
        )}
      </ul>
    </div>
  )
}

/** La lectura al lado del dibujo: el golpe ±dB, la luz de la puerta o lo que bajan las eses. */
function Lectura({ refLectura, tipo, color, zona }) {
  if (tipo === 'puerta') {
    return (
      <div ref={refLectura} className="group flex w-14 shrink-0 flex-col items-center justify-center gap-2" data-luz-puerta="abierta">
        <span className="size-8 rounded-full border-4 border-zinc-200 bg-zinc-200 transition-colors duration-100 group-data-[luz-puerta=abierta]:border-bien-suave group-data-[luz-puerta=abierta]:bg-bien-relleno" />
        <span data-lectura-texto className="text-center text-sm font-semibold text-zinc-700">
          Abierta
        </span>
      </div>
    )
  }
  const etiqueta = tipo === 'deesser' ? 'Eses' : 'Golpe'
  return (
    <div className="flex w-12 shrink-0 flex-col items-center gap-1.5" data-lectura={tipo}>
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{etiqueta}</span>
      <div ref={refLectura} className="relative w-6 flex-1 overflow-hidden rounded-full bg-zinc-100" style={{ '--sube': '0%', '--baja': '0%' }}>
        {tipo === 'deesser' && zona && (
          <span
            data-zona-reduccion
            className="absolute inset-x-0 border-y-2"
            style={{ top: `${(zona[0] / GR_MAX) * 100}%`, height: `${((zona[1] - zona[0]) / GR_MAX) * 100}%`, background: `color-mix(in oklab, ${color} 30%, transparent)`, borderColor: tinta(color) }}
          />
        )}
        {tipo === 'transitorio' && <span className="absolute inset-x-0 top-1/2 h-px bg-zinc-300" />}
        {tipo === 'transitorio' && <span className="absolute inset-x-1 bottom-1/2 rounded-t-full" style={{ height: 'var(--sube)', background: tinta(color) }} />}
        <span className={`absolute inset-x-1 rounded-b-full bg-fijate ${tipo === 'transitorio' ? 'top-1/2' : 'top-0'}`} style={{ height: 'var(--baja)' }} />
      </div>
      <span data-lectura-texto className="font-dato text-sm tabular-nums text-zinc-900">
        0
      </span>
    </div>
  )
}

function pintarLectura(el, tipo, e) {
  if (!el) return
  const txt = (el.querySelector('[data-lectura-texto]') ?? el.parentElement?.querySelector('[data-lectura-texto]'))
  if (tipo === 'puerta') {
    el.dataset.luzPuerta = e.abierta ? 'abierta' : 'cerrada'
    if (txt) txt.textContent = e.abierta ? 'Abierta' : 'Cerrada'
    return
  }
  if (tipo === 'deesser') {
    el.style.setProperty('--baja', `${(Math.min(GR_MAX, e.gr) / GR_MAX) * 100}%`)
    if (txt) txt.textContent = e.gr >= 0.05 ? `−${e.gr.toFixed(1).replace('.', ',')}` : '0'
    return
  }
  const g = Math.max(-GAN_MAX, Math.min(GAN_MAX, e.gan))
  el.style.setProperty('--sube', `${(Math.max(0, g) / GAN_MAX) * 50}%`)
  el.style.setProperty('--baja', `${(Math.max(0, -g) / GAN_MAX) * 50}%`)
  if (txt) txt.textContent = Math.abs(g) < 0.05 ? '0' : `${g > 0 ? '+' : '−'}${Math.abs(g).toFixed(1).replace('.', ',')}`
}
