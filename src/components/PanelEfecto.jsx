import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../audio/canales.js'
import { PERILLAS, aPerilla, aValor, cadenaActual, ponerCadena, quitarCadenas, respuestaFiltro, textoHz } from '../audio/efectos.js'
import { bucleCompases } from '../audio/engine.js'
import { formaGroove } from '../theory/bateria.js'
import { claro, tinta } from '../ui/color.js'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'
import Perilla from './Perilla.jsx'

/**
 * PANEL DE EFECTO (Producción 2 «Efectos»; plan aprobado: https://claude.ai/artifact/QjZjc3snSWkmUaxRknYbgE): un loop
 * (`fuente`, un sonido con `groove`, p. ej. `con808` de theory/rack.js) que suena en bucle a través de una cadena de
 * efectos (audio/efectos.js), con sus PERILLAS (las del Channel rack) y un dibujo de lo que hace el efecto:
 *  - filtro → la curva sobre las frecuencias (se arrastra de lado con el dedo, como en un EQ de verdad)
 *  - fader / ganancia → el medidor de picos (verde, oro, rojo = pasa del techo) con la zona que se pide
 *  - reverb → el golpe seco y la cola (alto = mezcla, largo = decay)
 * Arriba, «Reproducir» y, con `comparar`, «Con efecto · Sin efecto» (con `igualar`, al mismo volumen).
 *
 * Props:
 *  - fuente: sonido con `groove` (se repite entero) · efectos: [{ tipo, …valores }]
 *  - perillas: ['frecuencia'] (claves de los valores del efecto `efecto`, por defecto el 0; ids de PERILLAS)
 *  - comparar, igualar · zona: [-6, -3] (medidor) · color
 *  - onValores(valores) al girar · onPico(db, t) en cada cuadro mientras suena · onSonando(sí) · onComparar(conEfecto)
 */
export default function PanelEfecto({ fuente, efectos, efecto = 0, perillas = [], comparar = false, igualar = false, zona = null, color = 'var(--color-produccion)', onValores, onPico, onSonando, onComparar }) {
  const [valores, setValores] = useState(() => ({ ...efectos[efecto] }))
  const [sonando, setSonando] = useState(false)
  const [conEfecto, setConEfecto] = useState(true)
  const cadena = useRef(null)
  const bucle = useRef(null)
  const reloj = useRef(0)
  const medidor = useRef(null)
  const actual = useRef({})
  actual.current = { valores, conEfecto, onPico, igualar }
  const tipo = efectos[efecto].tipo

  const parar = () => bucle.current?.parar()
  useEffect(() => () => parar(), [])

  const empezar = () => {
    const lista = efectos.map((e, i) => (i === efecto ? { ...e, ...actual.current.valores } : { ...e }))
    // Solo esta cadena (en la salida general): fuera las de los canales que hubieran quedado, y todos los canales abiertos.
    quitarCadenas()
    soloCanales(null)
    const c = ponerCadena(lista)
    c.conEfecto(actual.current.conEfecto)
    cadena.current = c
    const forma = formaGroove(fuente.groove, fuente)
    const bpm = fuente.bpm ?? 90
    const paso = 60 / bpm / forma.porTiempo
    const eventos = forma.eventos.map((e) => ({
      nota: e.nota,
      t: e.inicio / forma.porTiempo,
      duracion: Math.max(0.1, (e.duracion ?? 1) * paso * 0.95),
      velocity: e.velocity ?? 0.8,
      ...(e.inst ? { inst: e.inst, slide: e.slide, saturado: e.saturado } : {}),
    }))
    const b = bucleCompases(() => eventos, {
      bpm,
      tiempos: forma.casillas / forma.porTiempo,
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj.current)
        if (cadenaActual() === c) c.quitar()
        cadena.current = null
        setSonando(false)
        onSonando?.(false)
        pintarMedidor(-Infinity)
      },
    })
    bucle.current = b
    setSonando(true)
    onSonando?.(true)
    const cuadro = () => {
      const db = c.pico()
      if (actual.current.igualar) c.igualar()
      pintarMedidor(db)
      actual.current.onPico?.(db, performance.now())
      reloj.current = requestAnimationFrame(cuadro)
    }
    reloj.current = requestAnimationFrame(cuadro)
  }

  // El medidor se pinta directo (sin renders): la barra cae despacio, el pico se queda un momento.
  const caida = useRef({ nivel: -Infinity, pico: -Infinity, hasta: 0, clip: 0 })
  const pintarMedidor = (db) => {
    const el = medidor.current
    if (!el) return
    const k = caida.current
    const ahora = performance.now()
    k.nivel = Math.max(db, (k.nivel === -Infinity ? -60 : k.nivel) - 0.6)
    if (db >= k.pico || ahora > k.hasta) {
      k.pico = db
      k.hasta = ahora + 900
    }
    if (db > 0.05) k.clip = ahora + 1200
    el.style.setProperty('--nivel', `${posMedidor(k.nivel) * 100}%`)
    el.style.setProperty('--pico', `${posMedidor(k.pico) * 100}%`)
    el.dataset.clip = ahora < k.clip ? 'si' : 'no'
    const txt = el.querySelector('[data-pico-texto]')
    if (txt) txt.textContent = k.pico === -Infinity || k.pico < -60 ? '−∞' : `${k.pico > 0 ? '+' : k.pico < 0 ? '−' : ''}${Math.abs(k.pico).toFixed(1)} dB`
  }

  const alternar = () => (sonando ? parar() : empezar())

  const cambiar = (clave, valor) => {
    // Desde lo último puesto (no desde el render): la curva cambia frecuencia y ganancia en el mismo gesto.
    const nuevos = { ...actual.current.valores, [clave]: valor }
    actual.current.valores = nuevos
    setValores(nuevos)
    cadena.current?.poner(efecto, { [clave]: valor })
    onValores?.(nuevos)
  }

  const elegirAB = (si) => {
    setConEfecto(si)
    cadena.current?.conEfecto(si)
    onComparar?.(si)
  }

  return (
    <div className="flex flex-col gap-3" data-panel-efecto={tipo} data-sonando={sonando || undefined} data-con-efecto={conEfecto ? 'si' : 'no'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pulsable
          onClick={alternar}
          data-panel-play
          aria-pressed={sonando}
          className={`flex min-h-12 items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
            sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
          }`}
        >
          <IconoPlay sonando={sonando} />
          {sonando ? 'Parar' : 'Reproducir'}
        </Pulsable>
        {comparar && <ConSin conEfecto={conEfecto} onElegir={elegirAB} />}
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-4">
        {tipo === 'filtro' && (
          <CurvaFiltro valores={valores} color={color} apagada={!conEfecto} onCambio={cambiar} />
        )}
        {(tipo === 'fader' || tipo === 'ganancia') && <Medidor refMedidor={medidor} zona={zona} color={color} />}
        {tipo === 'reverb' && <ColaReverb mezcla={valores.mezcla ?? 0.3} decay={valores.decay ?? 2.5} color={color} apagada={!conEfecto} />}

        {perillas.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {perillas.map((clave) => {
              const p = PERILLAS[clave]
              return (
                <Perilla
                  key={clave}
                  id={clave}
                  etiqueta={p.nombre}
                  valor={aPerilla(clave, valores[clave])}
                  texto={p.texto(valores[clave])}
                  paso={p.paso ? p.paso / (p.max - p.min) : 0.01}
                  onCambio={(x) => cambiar(clave, aValor(clave, x))}
                  color={color}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

/** «Con efecto · Sin efecto»: control segmentado con la píldora que se desliza. */
function ConSin({ conEfecto, onElegir }) {
  const opciones = [
    [true, 'Con efecto'],
    [false, 'Sin efecto'],
  ]
  return (
    <div role="radiogroup" aria-label="Comparar" className="grid grid-cols-2 gap-1 rounded-2xl bg-zinc-100 p-1">
      {opciones.map(([si, nombre]) => {
        const activa = conEfecto === si
        return (
          <button
            key={nombre}
            type="button"
            role="radio"
            aria-checked={activa}
            data-ab={si ? 'con' : 'sin'}
            onClick={() => onElegir(si)}
            className={`relative min-h-11 rounded-xl px-3 text-sm font-bold whitespace-nowrap transition-colors duration-200 ${activa ? 'text-zinc-900' : 'text-zinc-500'}`}
          >
            {activa && <motion.span layoutId="ab-efecto" transition={RESORTE.pulsar} className="absolute inset-0 rounded-xl bg-white shadow-sm" />}
            <span className="relative">{nombre}</span>
          </button>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Curva del filtro
// ---------------------------------------------------------------------------

const F_MIN = 20
const F_MAX = 20000
const xDe = (hz) => Math.log(hz / F_MIN) / Math.log(F_MAX / F_MIN)
const hzDe = (x) => F_MIN * Math.pow(F_MAX / F_MIN, Math.max(0, Math.min(1, x)))
const DB_ABAJO = -36
/** Las formas que cortan (pasa-bajos, pasa-altos, pasa-banda) se dibujan hacia abajo; las que suben o bajan, alrededor de 0 dB. */
const CORTA = { lowpass: true, highpass: true, bandpass: true }
const NOMBRE_FILTRO = { lowpass: 'Pasa-bajos', highpass: 'Pasa-altos', bandpass: 'Pasa-banda', peaking: 'Campana', lowshelf: 'Estantería de graves', highshelf: 'Estantería de agudos' }
const DB_CAMPANA = 18

/**
 * La curva de un filtro o una banda de EQ, calculada como la que suena (`respuestaFiltro`). Se arrastra de lado (la
 * frecuencia) y, en una campana o una estantería, también arriba y abajo (la ganancia). Sin `onCambio` solo se ve
 * (`chica`: más baja, para las tarjetas de components/CurvasFiltro.jsx).
 */
export function CurvaFiltro({ valores, color, apagada = false, onCambio, chica = false }) {
  const { modo = 'lowpass', frecuencia, realce = 0 } = valores
  const svg = useRef(null)
  const arrastre = useRef(null)
  const W = chica ? 200 : 300
  const H = chica ? 100 : 120
  const arriba = 18
  const piso = chica ? H - 8 : H - 22
  const corta = CORTA[modo]
  // Cortes: 0 dB arriba y DB_ABAJO en el piso. Campana y estanterías: 0 dB en medio, ±DB_CAMPANA a los bordes.
  const y0 = corta ? arriba + 6 : (arriba - 6 + piso) / 2
  const yDe = corta ? (db) => y0 - db * ((piso - y0) / -DB_ABAJO) : (db) => y0 - (db * (piso - arriba + 6)) / 2 / DB_CAMPANA
  const dbEn = (hz) => {
    if (apagada) return 0
    const db = respuestaFiltro(valores, hz)
    return corta ? Math.max(DB_ABAJO, db) : Math.max(-DB_CAMPANA, Math.min(DB_CAMPANA, db))
  }
  const puntos = []
  for (let i = 0; i <= 150; i++) {
    const x = i / 150
    puntos.push([x * W, yDe(dbEn(hzDe(x)))])
  }
  const linea = puntos.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = corta ? `${linea} L${W} ${piso} L0 ${piso} Z` : `${linea} L${W} ${y0} L0 ${y0} Z`
  const xc = xDe(frecuencia) * W
  const yc = yDe(modo === 'peaking' ? realce : modo === 'lowshelf' || modo === 'highshelf' ? realce / 2 : dbEn(frecuencia))
  const conGanancia = !corta

  const desdeDedo = (e) => {
    const r = svg.current.getBoundingClientRect()
    const hz = hzDe((e.clientX - r.left) / r.width)
    onCambio('frecuencia', Math.max(PERILLAS.frecuencia.min, Math.min(PERILLAS.frecuencia.max, hz)))
    if (conGanancia) {
      const y = ((e.clientY - r.top) / r.height) * H
      const db = ((y0 - y) * 2 * DB_CAMPANA) / (piso - arriba + 6) / (modo === 'peaking' ? 1 : 0.5)
      onCambio('realce', Math.round(Math.max(PERILLAS.realce.min, Math.min(PERILLAS.realce.max, db))))
    }
  }
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className={`${chica ? 'h-auto' : 'h-32'} w-full select-none`}
      style={onCambio ? { touchAction: conGanancia ? 'none' : 'pan-y' } : undefined}
      role="img"
      aria-label={`${NOMBRE_FILTRO[modo]} en ${textoHz(frecuencia)}${conGanancia ? `, ${realce > 0 ? '+' : ''}${realce} dB` : ''}`}
      data-curva-filtro={Math.round(frecuencia)}
      data-modo={modo}
      onPointerDown={(e) => {
        if (!onCambio) return
        arrastre.current = e.pointerId
        e.currentTarget.setPointerCapture?.(e.pointerId)
        desdeDedo(e)
      }}
      onPointerMove={(e) => arrastre.current === e.pointerId && desdeDedo(e)}
      onPointerUp={() => (arrastre.current = null)}
      onPointerCancel={() => (arrastre.current = null)}
    >
      {[100, 1000, 10000].map((hz) => (
        <g key={hz}>
          <line x1={xDe(hz) * W} x2={xDe(hz) * W} y1={arriba - 6} y2={piso} style={{ stroke: 'var(--color-zinc-200)' }} strokeDasharray="3 4" />
          {!chica && <text x={xDe(hz) * W} y={H - 6} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 11 }}>
            {textoHz(hz)}
          </text>}
        </g>
      ))}
      {!corta && <line x1={0} x2={W} y1={y0} y2={y0} style={{ stroke: 'var(--color-zinc-300)' }} strokeWidth="1.5" />}
      <path d={area} style={{ fill: apagada ? 'var(--color-zinc-100)' : claro(color), transition: 'fill 200ms' }} />
      <path d={linea} fill="none" strokeWidth="3" strokeLinejoin="round" style={{ stroke: apagada ? 'var(--color-zinc-400)' : tinta(color) }} />
      {!apagada && (
        <>
          <line x1={xc} x2={xc} y1={arriba - 6} y2={piso} strokeWidth="2" style={{ stroke: tinta(color) }} />
          <circle cx={xc} cy={yc} r="9" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} strokeWidth="3" />
        </>
      )}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Medidor de picos
// ---------------------------------------------------------------------------

const M_MIN = -30
const M_MAX = 6
const posMedidor = (db) => (db === -Infinity ? 0 : Math.max(0, Math.min(1, (db - M_MIN) / (M_MAX - M_MIN))))

function Medidor({ refMedidor, zona, color }) {
  const p0 = posMedidor(0)
  const p3 = posMedidor(-3)
  return (
    <div ref={refMedidor} data-medidor data-clip="no" className="group flex flex-col gap-2" style={{ '--nivel': '0%', '--pico': '0%' }}>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Pico</span>
        <span className="flex items-center gap-2">
          <span className="rounded-full bg-mal-relleno px-2 py-0.5 text-xs font-bold text-blanco opacity-0 transition-opacity duration-150 group-data-[clip=si]:opacity-100" aria-hidden>
            Clip
          </span>
          <span data-pico-texto className="font-dato text-xl font-medium tabular-nums text-zinc-900">
            −∞
          </span>
        </span>
      </div>
      <div className="relative h-7 overflow-hidden rounded-lg bg-zinc-100">
        {zona && (
          <span
            data-zona
            className="absolute inset-y-0 border-x-2"
            style={{ left: `${posMedidor(zona[0]) * 100}%`, width: `${(posMedidor(zona[1]) - posMedidor(zona[0])) * 100}%`, background: `color-mix(in oklab, ${color} 30%, transparent)`, borderColor: tinta(color) }}
          />
        )}
        {/* La barra: verde hasta −3, oro hasta 0 y rojo pasando el techo (recortada al nivel). */}
        <span
          className="absolute inset-y-1.5 left-0 right-0 rounded-md"
          style={{
            background: `linear-gradient(90deg, var(--color-bien-relleno) ${p3 * 100}%, var(--color-fijate) ${p3 * 100}% ${p0 * 100}%, var(--color-mal) ${p0 * 100}%)`,
            clipPath: 'inset(0 calc(100% - var(--nivel)) 0 0 round 6px)',
          }}
        />
        <span className="absolute inset-y-0 w-[3px] -translate-x-1/2 rounded-full bg-zinc-900" style={{ left: 'var(--pico)' }} />
        <span className="absolute inset-y-0 w-0.5 bg-mal" style={{ left: `${p0 * 100}%` }} aria-hidden />
      </div>
      <div className="relative h-4 font-dato text-xs text-zinc-500" aria-hidden>
        {[-24, -12, -6, 0, 6].map((db) => (
          <span key={db} className="absolute -translate-x-1/2" style={{ left: `${posMedidor(db) * 100}%` }}>
            {db > 0 ? `+${db}` : db}
          </span>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Reverb: el golpe seco y su cola
// ---------------------------------------------------------------------------

function ColaReverb({ mezcla, decay, color, apagada }) {
  const W = 300
  const H = 110
  const base = H - 18
  const m = apagada ? 0 : mezcla
  const seco = 1 - m * 0.85
  const largo = Math.min(1, Math.log(decay / 0.3) / Math.log(8 / 0.3)) * (W - 40) + 20
  const barras = 26
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-28 w-full" role="img" aria-label={`Reverb: mezcla ${Math.round(m * 100)} %, decay ${decay.toFixed(1)} s`} data-cola-reverb={Math.round(m * 100)}>
      <line x1="0" x2={W} y1={base} y2={base} style={{ stroke: 'var(--color-zinc-200)' }} />
      {/* El golpe (lo seco). */}
      <rect x="6" width="12" rx="3" y={base - seco * (base - 8)} height={seco * (base - 8)} style={{ fill: 'var(--color-zinc-900)', transition: 'all 150ms' }} />
      {/* La cola (lo mojado): barras que se apagan a lo largo del decay. */}
      {Array.from({ length: barras }, (_, i) => {
        const x = 24 + (i / barras) * largo
        const h = m * (base - 8) * 0.75 * Math.exp(-3.2 * (i / barras))
        return <rect key={i} x={x} width={Math.max(2, largo / barras - 3)} rx="2" y={base - h} height={h} style={{ fill: tinta(color), opacity: 0.35 + 0.65 * (1 - i / barras), transition: 'all 150ms' }} />
      })}
      <text x="12" y={H - 3} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 11 }}>
        seco
      </text>
      <text x={24 + largo / 2} y={H - 3} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 11 }}>
        cola
      </text>
    </svg>
  )
}
