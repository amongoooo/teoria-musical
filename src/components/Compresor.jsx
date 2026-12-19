import { motion } from 'motion/react'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { curvaCompresor } from '../audio/efectos.js'
import { claro, tinta } from '../ui/color.js'
import { RESORTE } from '../ui/movimiento.js'

// LOS DIBUJOS DEL COMPRESOR (P2.4 «Compresión: los cuatro controles»; propuesta aprobada:
// https://claude.ai/artifact/2kZjWm26vk26pdXFeQPACG). Los usa el Panel de efecto (components/PanelEfecto.jsx) cuando el
// efecto es un compresor, y la curva sola los pasos de texto y las preguntas (`compresor`).
//  - CurvaCompresor: entrada abajo, salida a la izquierda (−60…0 dB). La diagonal punteada = sin compresor; la del
//    área se dobla en el UMBRAL (línea de oro) según el ratio y la rodilla (la curva REAL del compresor del navegador,
//    `curvaCompresor`). En vivo, una bolita marca lo que suena: con ataque lento se despega de la curva un instante.
//  - LineaTiempo: los últimos ~2,5 s corren de derecha a izquierda: entrada en gris, salida en el color del área y la
//    REDUCCIÓN en oro colgando de arriba (se ve cómo entra con el ataque y cómo suelta con el release).
//  - MedidorReduccion (GR): barra de oro que cuelga hacia abajo, como en FL y casi todos los plugins; con `zona`, la zona
//    que se pide (S4 «reducción»).
//  - MedidorVolumen: dos barras, Sin y Con, para igualar el volumen con la Salida (S4 «volumen»).
// Todo lo que se mueve se pinta directo en el DOM (sin renders) desde el cuadro del panel: `pintar(info)`.

const DB_MIN = -60
const GR_MAX = 20
const PUNTOS = 150

// ---------------------------------------------------------------------------
// Curva
// ---------------------------------------------------------------------------

const W = 260
const H = 200
const IZQ = 8
const ARR = 10
const ABAJO = H - 24
const DER = W - 6
const sx = (db) => IZQ + ((Math.max(DB_MIN, Math.min(0, db)) - DB_MIN) / -DB_MIN) * (DER - IZQ)
const sy = (db) => ARR + ((0 - Math.max(DB_MIN, Math.min(0, db))) / -DB_MIN) * (ABAJO - ARR)

/**
 * La curva del compresor. `valores` = { umbral, ratio, rodilla }; `apagada` = «Sin efecto» (la diagonal en gris).
 * `punto` (dB que entra): la guía punteada hasta la curva (preguntas «¿Cuánto baja?»). `bolita`: ref a la que el panel
 * le mueve cx/cy en cada cuadro. `chica`: sin rótulos (tarjetas lado a lado).
 */
export function CurvaCompresor({ valores, color, apagada = false, punto = null, bolita = null, chica = false }) {
  const { umbral = -24, ratio = 4, rodilla = 6 } = valores
  let d = ''
  for (let i = 0; i <= 120; i++) {
    const x = DB_MIN + (i * -DB_MIN) / 120
    const y = apagada ? x : curvaCompresor(x, { umbral, ratio, rodilla })
    d += `${i ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`
  }
  const area = `${d} L${sx(0)} ${ABAJO} L${sx(DB_MIN)} ${ABAJO} Z`
  const yPunto = punto === null ? null : curvaCompresor(punto, { umbral, ratio, rodilla })
  const trazo = apagada ? 'var(--color-zinc-400)' : tinta(color)
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`${chica ? 'h-auto' : 'h-48'} w-full select-none`}
      role="img"
      aria-label={`Curva del compresor: umbral ${umbral} dB, ratio ${ratio.toFixed(1)} a 1${rodilla ? `, rodilla ${Math.round(rodilla)} dB` : ''}`}
      data-curva-compresor={`${umbral}|${Math.round(ratio * 10) / 10}|${Math.round(rodilla)}`}
    >
      {[-48, -36, -24, -12].map((v) => (
        <g key={v}>
          <line x1={sx(v)} x2={sx(v)} y1={ARR} y2={ABAJO} style={{ stroke: 'var(--color-zinc-100)' }} />
          <line x1={IZQ} x2={DER} y1={sy(v)} y2={sy(v)} style={{ stroke: 'var(--color-zinc-100)' }} />
          {!chica && (
            <text x={sx(v)} y={H - 6} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 12 }}>
              {v}
            </text>
          )}
        </g>
      ))}
      {!chica && (
        <>
          <text x={DER} y={H - 6} textAnchor="end" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 12 }}>
            0 dB
          </text>
          <text x={DER - 4} y={ABAJO - 8} textAnchor="end" style={{ fill: 'var(--color-zinc-500)', fontSize: 12 }}>
            entra →
          </text>
          <text x={IZQ + 6} y={ARR + 14} style={{ fill: 'var(--color-zinc-500)', fontSize: 12 }}>
            ↑ sale
          </text>
        </>
      )}
      <line x1={IZQ} x2={DER} y1={ABAJO} y2={ABAJO} style={{ stroke: 'var(--color-zinc-200)' }} />
      {/* Sin compresor: lo que entra, sale. */}
      <line x1={sx(DB_MIN)} y1={sy(DB_MIN)} x2={sx(0)} y2={sy(0)} strokeWidth="1.5" strokeDasharray="4 4" style={{ stroke: 'var(--color-zinc-300)' }} />
      <path d={area} style={{ fill: apagada ? 'var(--color-zinc-100)' : claro(color), opacity: 0.7, transition: 'fill 200ms' }} />
      {!apagada && (
        <g data-umbral={umbral}>
          <line x1={sx(umbral)} x2={sx(umbral)} y1={ARR} y2={ABAJO} strokeWidth="2" strokeDasharray="4 3" style={{ stroke: 'var(--color-fijate)' }} />
          {!chica && umbral > -54 && (
            <text x={sx(umbral) - 4} y={ARR + 32} textAnchor="end" style={{ fill: 'var(--color-fijate-tinta)', fontSize: 12, fontWeight: 600 }}>
              umbral
            </text>
          )}
        </g>
      )}
      <path d={d} fill="none" strokeWidth="3" strokeLinejoin="round" style={{ stroke: trazo }} />
      {punto !== null && (
        <g data-punto={punto}>
          <line x1={sx(punto)} x2={sx(punto)} y1={ABAJO} y2={sy(yPunto)} strokeWidth="1.5" strokeDasharray="3 3" style={{ stroke: 'var(--color-zinc-500)' }} />
          <line x1={IZQ} x2={sx(punto)} y1={sy(yPunto)} y2={sy(yPunto)} strokeWidth="1.5" strokeDasharray="3 3" style={{ stroke: 'var(--color-zinc-500)' }} />
          <circle cx={sx(punto)} cy={ABAJO} r="5" style={{ fill: 'var(--color-zinc-700)' }} />
          <circle cx={sx(punto)} cy={sy(yPunto)} r="7" strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: trazo }} />
        </g>
      )}
      {bolita && <circle ref={bolita} cx={sx(DB_MIN)} cy={sy(DB_MIN)} r="8" strokeWidth="3" opacity="0" style={{ fill: 'var(--color-white)', stroke: trazo }} data-bolita />}
    </svg>
  )
}

/** Varias curvas lado a lado, con su nombre (paso de texto `compresor: [{ nombre, umbral, ratio, rodilla }]`). */
export function CurvasCompresor({ curvas, color }) {
  const lista = Array.isArray(curvas) ? curvas : [curvas]
  return (
    <div className={`grid gap-3 ${lista.length > 1 ? 'grid-cols-2' : ''}`}>
      {lista.map((c, i) => (
        <figure key={i} className="flex flex-col gap-1 rounded-2xl border border-zinc-200 bg-white p-3">
          {c.nombre && <figcaption className="font-titulo text-base font-semibold">{c.nombre}</figcaption>}
          <CurvaCompresor valores={c} color={color} chica={lista.length > 1} punto={c.punto ?? null} />
        </figure>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Línea de tiempo
// ---------------------------------------------------------------------------

const TW = 300
const TH = 150
const nivelY = (db) => TH - 4 - Math.max(0, (Math.max(-48, db) + 48) / 48) * (TH * 0.66)
const grY = (r) => (Math.min(GR_MAX, r) / GR_MAX) * (TH * 0.34)

function LineaTiempo({ refEntrada, refSalida, refReduccion, color }) {
  return (
    <svg viewBox={`0 0 ${TW} ${TH}`} preserveAspectRatio="none" className="h-48 w-full" role="img" aria-label="Línea de tiempo: lo que entra en gris, lo que sale en color y lo que baja el compresor en oro desde arriba" data-linea-tiempo>
      <line x1="0" x2={TW} y1={TH - 4} y2={TH - 4} style={{ stroke: 'var(--color-zinc-200)' }} />
      <path ref={refEntrada} d="" style={{ fill: 'var(--color-zinc-200)' }} />
      <path ref={refReduccion} d="" style={{ fill: 'var(--color-fijate)' }} />
      <path ref={refSalida} d="" fill="none" strokeWidth="2" strokeLinejoin="round" style={{ stroke: tinta(color) }} />
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Medidores
// ---------------------------------------------------------------------------

/** El medidor de reducción (GR): cuelga hacia abajo, de 0 a 20 dB. `zona`: [3, 6] (dB de reducción). */
function MedidorReduccion({ refBarra, refTexto, zona, color }) {
  return (
    <div className="flex w-12 shrink-0 flex-col items-center gap-1.5" data-medidor-reduccion>
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">GR</span>
      <div className="relative w-6 flex-1 overflow-hidden rounded-full bg-zinc-100">
        {zona && (
          <span
            data-zona-reduccion
            className="absolute inset-x-0 border-y-2"
            style={{ top: `${(zona[0] / GR_MAX) * 100}%`, height: `${((zona[1] - zona[0]) / GR_MAX) * 100}%`, background: `color-mix(in oklab, ${color} 30%, transparent)`, borderColor: tinta(color) }}
          />
        )}
        <span ref={refBarra} className="absolute inset-x-1 top-0 rounded-b-full bg-fijate" style={{ height: '0%' }} />
      </div>
      <span ref={refTexto} data-reduccion-texto className="font-dato text-sm tabular-nums text-zinc-900">
        0
      </span>
    </div>
  )
}

const V_MIN = -40
const posVol = (db) => (db === -Infinity ? 0 : Math.max(0, Math.min(1, (db - V_MIN) / -V_MIN)))

/** Dos barras: el volumen Sin efecto y Con efecto (promedio). Se igualan con la perilla Salida. */
export function MedidorVolumen({ refMedidor, color }) {
  const fila = (clave, nombre, fondo) => (
    <div className="grid grid-cols-[3rem_1fr_4.5rem] items-center gap-2">
      <span className="text-sm font-semibold text-zinc-600">{nombre}</span>
      <div className="relative h-5 overflow-hidden rounded-md bg-zinc-100">
        <span className="absolute inset-y-1 left-0 rounded" style={{ width: `var(--${clave}, 0%)`, background: fondo }} />
      </div>
      <span data-volumen-texto={clave} className="text-right font-dato text-sm tabular-nums text-zinc-900">
        −∞
      </span>
    </div>
  )
  return (
    <div ref={refMedidor} className="flex flex-col gap-2" data-medidor-volumen>
      <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Volumen</span>
      {fila('sin', 'Sin', 'var(--color-zinc-500)')}
      {fila('con', 'Con', tinta(color))}
    </div>
  )
}

/** Pinta el medidor de volumen (niveles = { entrada, efecto } en dB). */
export function pintarVolumen(el, niveles) {
  if (!el) return
  const texto = (db) => (db === -Infinity || db < -60 ? '−∞' : `${db < 0 ? '−' : ''}${Math.abs(db).toFixed(1).replace('.', ',')} dB`)
  el.style.setProperty('--sin', `${posVol(niveles.entrada) * 100}%`)
  el.style.setProperty('--con', `${posVol(niveles.efecto) * 100}%`)
  const t = el.querySelectorAll('[data-volumen-texto]')
  if (t[0]) t[0].textContent = texto(niveles.entrada)
  if (t[1]) t[1].textContent = texto(niveles.efecto)
}

// ---------------------------------------------------------------------------
// El dibujo del Panel de efecto
// ---------------------------------------------------------------------------

/**
 * El dibujo del compresor en el Panel de efecto: Curva o Tiempo (o las dos con un control segmentado: `vista: 'ambas'`)
 * y, al lado, el medidor de reducción. `ref` da { pintar(info, conEfecto), reiniciar() } (info = { reduccion, entrada,
 * salida } en dB, del cuadro del panel).
 */
export function DibujoCompresor({ ref, valores, color, apagada, vista = 'curva', zona = null }) {
  const [ver, setVer] = useState(vista === 'tiempo' ? 'tiempo' : 'curva')
  const bolita = useRef(null)
  const barra = useRef(null)
  const texto = useRef(null)
  const pEntrada = useRef(null)
  const pSalida = useRef(null)
  const pReduccion = useRef(null)
  const estado = useRef({ hist: [], entrada: -Infinity, gr: 0 })
  const verRef = useRef(ver)
  verRef.current = ver

  useEffect(() => setVer(vista === 'tiempo' ? 'tiempo' : 'curva'), [vista])

  useImperativeHandle(ref, () => ({
    pintar({ reduccion = 0, entrada = -Infinity, salida = -Infinity }, conEfecto = true) {
      const e = estado.current
      const red = conEfecto ? reduccion : 0
      // La bolita: el pico que entra (con caída suave) y, debajo, lo que baja el compresor AHORA.
      e.entrada = Math.max(entrada, (e.entrada === -Infinity ? DB_MIN : e.entrada) - 0.9)
      e.gr = Math.max(red, e.gr - 0.6)
      e.hist.push([entrada, salida, red])
      if (e.hist.length > PUNTOS) e.hist.splice(0, e.hist.length - PUNTOS)
      if (barra.current) barra.current.style.height = `${(Math.min(GR_MAX, e.gr) / GR_MAX) * 100}%`
      if (texto.current) texto.current.textContent = e.gr >= 0.05 ? `−${e.gr.toFixed(1).replace('.', ',')}` : '0'
      if (verRef.current === 'curva' && bolita.current) {
        const b = bolita.current
        const visible = e.entrada > DB_MIN + 1
        b.setAttribute('opacity', visible ? '1' : '0')
        b.setAttribute('cx', sx(e.entrada).toFixed(1))
        b.setAttribute('cy', sy(e.entrada - red).toFixed(1))
      }
      if (verRef.current === 'tiempo' && pEntrada.current) {
        const n = e.hist.length
        const x = (i) => (TW * (PUNTOS - n + i)) / (PUNTOS - 1)
        let dE = `M${x(0).toFixed(1)} ${TH - 4}`
        let dS = ''
        let dR = `M${x(0).toFixed(1)} 0`
        e.hist.forEach(([a, b, r], i) => {
          const xi = x(i).toFixed(1)
          dE += `L${xi} ${nivelY(a).toFixed(1)}`
          dS += `${i ? 'L' : 'M'}${xi} ${nivelY(b).toFixed(1)}`
          dR += `L${xi} ${grY(r).toFixed(1)}`
        })
        dE += `L${x(n - 1).toFixed(1)} ${TH - 4}Z`
        dR += `L${x(n - 1).toFixed(1)} 0Z`
        pEntrada.current.setAttribute('d', dE)
        pSalida.current.setAttribute('d', dS)
        pReduccion.current.setAttribute('d', dR)
      }
    },
    reiniciar() {
      estado.current = { hist: [], entrada: -Infinity, gr: 0 }
      if (barra.current) barra.current.style.height = '0%'
      if (texto.current) texto.current.textContent = '0'
      bolita.current?.setAttribute('opacity', '0')
      for (const p of [pEntrada, pSalida, pReduccion]) p.current?.setAttribute('d', '')
    },
  }))

  return (
    <div className="flex flex-col gap-3" data-dibujo-compresor={ver}>
      {vista === 'ambas' && (
        <div role="radiogroup" aria-label="Dibujo" className="grid grid-cols-2 gap-1 self-start rounded-2xl bg-zinc-100 p-1">
          {[
            ['curva', 'Curva'],
            ['tiempo', 'Tiempo'],
          ].map(([id, nombre]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={ver === id}
              data-vista={id}
              onClick={() => setVer(id)}
              className={`relative min-h-11 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${ver === id ? 'text-zinc-900' : 'text-zinc-500'}`}
            >
              {ver === id && <motion.span layoutId="vista-compresor" transition={RESORTE.pulsar} className="absolute inset-0 rounded-xl bg-white shadow-sm" />}
              <span className="relative">{nombre}</span>
            </button>
          ))}
        </div>
      )}
      <div className="flex items-stretch gap-3">
        <div className="min-w-0 flex-1">
          {ver === 'curva' ? (
            <CurvaCompresor valores={valores} color={color} apagada={apagada} bolita={bolita} />
          ) : (
            <LineaTiempo refEntrada={pEntrada} refSalida={pSalida} refReduccion={pReduccion} color={color} />
          )}
        </div>
        <MedidorReduccion refBarra={barra} refTexto={texto} zona={zona} color={color} />
      </div>
      {ver === 'tiempo' && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-600" aria-hidden>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded bg-zinc-200" />
            Entra
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded" style={{ background: tinta(color) }} />
            Sale
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded bg-fijate" />
            Lo que baja
          </li>
        </ul>
      )}
    </div>
  )
}
