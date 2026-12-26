import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { espectro, soloCanales } from '../../audio/canales.js'
import { ponerMixer } from '../../audio/mixer.js'
import { PERILLAS, cadenaActual, ponerCadena, quitarCadenas, respuestaFiltro, textoHz } from '../../audio/efectos.js'
import { bucleSonido } from '../../audio/sonido.js'
import { acentoLeccion } from '../../content/index.js'
import { SONIDO_MEZCLA, rejillaHz, solape } from '../../theory/frecuencias.js'
import { tinta } from '../../ui/color.js'
import { Bombilla, Check } from '../../ui/Iconos.jsx'
import { POP, RESORTE } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import Perilla from '../Perilla.jsx'
import Rich from '../Rich.jsx'

/** Tiempo sonando con el EQ en su sitio para que cuente (ms). */
const OIR = 1000

/**
 * Paso `espacio` (S6 «Hacer espacio», P2.3; propuesta: https://claude.ai/artifact/H6T2RnBtTx45GZyC2zYzY1). Un beat suena en
 * bucle con un EQ puesto en UN SOLO CANAL (audio/canales.js: `ponerCadena(efectos, { canal })`); el otro sonido, el que
 * se tapa (`contra`), suena igual. Arriba, el espectro de los dos (su huella, movida por la curva real del EQ) con el
 * SOLAPE en oro, que se achica al hacer espacio. Se arrastra la curva o se giran las perillas; con el EQ dentro de `meta`
 * 1 s sonando = «¡Se oyen los dos!» en verde; pasado de `pasado`, el aviso en oro.
 *
 * paso: { fuente (beatMezcla), canal: '808', contra: 'bombo', efecto: { tipo: 'filtro', modo, frecuencia, realce, q },
 *         perillas: ['frecuencia', 'realce'], rango: { frecuencia: [40, 400] },
 *         objetivo: { instruccion, meta: { frecuencia: [80, 140], realce: [-6, -3] },
 *                     pasado: { clave: 'realce', menor: -7, texto } | { clave: 'frecuencia', mayor: 90, texto },
 *                     tituloBien, mensaje } }
 * No puntúa (como los paneles de efecto).
 */
export default function EspacioEjercicio({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  const [valores, setValores] = useState(() => ({ ...paso.efecto }))
  const [sonando, setSonando] = useState(false)
  const [solo, setSolo] = useState(null) // null = juntos | id del canal
  const [listo, setListo] = useState(false)
  const estado = useRef({ valores: { ...paso.efecto }, antes: null, tiempo: 0, listo: false })
  const bucle = useRef(null)
  const cadena = useRef(null)
  const reloj = useRef(0)
  const vivos = useRef(null)
  const [vivo, setVivo] = useState(null)

  const evalua = evaluar(objetivo, valores)

  // Mientras suena: cuenta el tiempo con el EQ en su sitio y trae el espectro de verdad de los dos canales.
  const cuadro = (t) => {
    const e = estado.current
    const dt = e.antes === null ? 0 : Math.min(100, t - e.antes)
    e.antes = t
    if (!e.listo) {
      e.tiempo = evaluar(objetivo, e.valores) === 'bien' ? e.tiempo + dt : 0
      if (e.tiempo >= OIR) {
        e.listo = true
        setListo(true)
      }
    }
    // El espectro de verdad, uno de cada 3 cuadros (no hace falta más y ahorra batería).
    e.cuadros = (e.cuadros ?? 0) + 1
    if (vivos.current && e.cuadros % 3 === 0) setVivo({ canal: vivos.current.canal.valores(), contra: vivos.current.contra.valores() })
    reloj.current = requestAnimationFrame(cuadro)
  }

  const parar = () => bucle.current?.parar()
  useEffect(
    () => () => {
      parar()
      quitarCadenas()
      soloCanales(null)
    },
    [],
  )

  const empezar = () => {
    quitarCadenas()
    const c = ponerCadena([{ ...paso.efecto, ...estado.current.valores }], { canal: paso.canal })
    cadena.current = c
    // La voz con su beat trae su Mixer (P4.4).
    const mixer = paso.fuente.mixer && ponerMixer(paso.fuente.mixer)
    soloCanales(solo ? [solo] : null)
    const reducir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!reducir) {
      const hz = rejillaHz(72)
      vivos.current = { canal: espectro(paso.canal, hz), contra: espectro(paso.contra, hz) }
    }
    const b = bucleSonido(paso.fuente, {
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj.current)
        vivos.current?.canal.quitar()
        vivos.current?.contra.quitar()
        vivos.current = null
        setVivo(null)
        if (cadenaActual(paso.canal) === c) c.quitar()
        cadena.current = null
        if (mixer) setTimeout(mixer.quitar, 300)
        soloCanales(null)
        estado.current.antes = null
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
    reloj.current = requestAnimationFrame(cuadro)
  }

  const cambiar = (clave, valor) => {
    const nuevos = { ...estado.current.valores, [clave]: valor }
    estado.current.valores = nuevos
    setValores(nuevos)
    cadena.current?.poner(0, { [clave]: valor })
  }

  const elegirSolo = (id) => {
    setSolo(id)
    if (bucle.current) soloCanales(id ? [id] : null)
  }

  const ayuda = listo
    ? null
    : !sonando
      ? 'Dale a Reproducir'
      : evalua === 'pasado'
        ? null
        : evalua === 'bien'
          ? 'Escuchando…'
          : 'Mueve el EQ hasta que se oigan los dos'

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda,
      feedback: listo
        ? { tipo: 'bien', titulo: objetivo.tituloBien ?? '¡Se oyen los dos!', texto: objetivo.mensaje }
        : sonando && evalua === 'pasado'
          ? { tipo: 'mal', titulo: 'Te pasaste', texto: objetivo.pasado?.texto }
          : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, evalua, sonando, objetivo, setAccion, siguiente])

  const canal = SONIDO_MEZCLA[paso.canal]
  const contra = SONIDO_MEZCLA[paso.contra]
  const eq = (hz) => respuestaFiltro(valores, hz)
  const cuanto = solape(SONIDO_MEZCLA[paso.canal], SONIDO_MEZCLA[paso.contra], { eqA: eq })

  return (
    <div className="flex flex-col gap-4" data-espacio={paso.canal} data-estado-espacio={listo ? 'listo' : evalua}>
      {objetivo.instruccion && (
        <p className="text-lg font-semibold leading-snug">
          <Rich>{objetivo.instruccion}</Rich>
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pulsable
          onClick={() => (sonando ? parar() : empezar())}
          data-panel-play
          aria-pressed={sonando}
          className={`flex min-h-12 items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
            sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
          }`}
        >
          <IconoPlay sonando={sonando} />
          {sonando ? 'Parar' : 'Reproducir'}
        </Pulsable>
        <Solo opciones={[[null, 'Juntos'], [contra.id, contra.nombre], [canal.id, canal.nombre]]} elegido={solo} onElegir={elegirSolo} />
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="text-sm font-semibold text-zinc-600">
            EQ en el canal <strong className="text-zinc-900">{canal.nombre}</strong>
          </span>
          <span className="text-sm font-semibold text-zinc-600" data-solape={Math.round(cuanto * 100)}>
            Se tapan <strong className="font-dato font-medium tabular-nums text-zinc-900">{Math.round(cuanto * 100)}%</strong>
          </span>
        </div>
        <EspectroCanales canal={canal} contra={contra} valores={valores} vivo={vivo} rango={paso.rango} perillas={paso.perillas} color={color} onCambio={cambiar} />
        <Leyenda canal={canal} contra={contra} />
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 pt-1">
          {paso.perillas.map((clave) => {
            const p = PERILLAS[clave]
            const r = rangoDe(paso, clave)
            return (
              <Perilla
                key={clave}
                id={clave}
                etiqueta={p.nombre}
                valor={aPerillaEn(r, clave, valores[clave])}
                texto={p.texto(valores[clave])}
                paso={clave === 'realce' ? 1 / (r[1] - r[0]) : 0.01}
                onCambio={(x) => cambiar(clave, aValorEn(r, clave, x))}
                color={color}
              />
            )
          })}
        </div>
      </div>

      <Estado estado={listo ? 'listo' : evalua === 'bien' && sonando ? 'casi' : evalua} />
    </div>
  )
}

/** ¿Cómo va el EQ? 'bien' (dentro de la meta) | 'pasado' (de más) | 'tapado'. */
export function evaluar(objetivo, v) {
  const p = objetivo.pasado
  if (p && ((p.menor !== undefined && v[p.clave] < p.menor) || (p.mayor !== undefined && v[p.clave] > p.mayor))) return 'pasado'
  const dentro = Object.entries(objetivo.meta).every(([k, [a, b]]) => v[k] >= a && v[k] <= b)
  return dentro ? 'bien' : 'tapado'
}

// Rango de cada perilla (el de PERILLAS o el del paso: para el pasa-altos del bombo, desde 20 Hz).
const rangoDe = (paso, clave) => paso.rango?.[clave] ?? [PERILLAS[clave].min, PERILLAS[clave].max]
const esLog = (clave) => PERILLAS[clave].escala === 'log'
function aValorEn([min, max], clave, x) {
  const v = Math.max(0, Math.min(1, x))
  const r = esLog(clave) ? min * Math.pow(max / min, v) : min + (max - min) * v
  return clave === 'realce' ? Math.round(r) : r
}
function aPerillaEn([min, max], clave, valor) {
  const v = Math.max(min, Math.min(max, valor))
  return esLog(clave) ? Math.log(v / min) / Math.log(max / min) : (v - min) / (max - min)
}

// ---------------------------------------------------------------------------
// El espectro de los dos canales, el solape en oro y la curva del EQ
// ---------------------------------------------------------------------------

const F0 = 25
const F1 = 12000
const xDe = (hz) => Math.log(hz / F0) / Math.log(F1 / F0)
const hzDe = (x) => F0 * Math.pow(F1 / F0, Math.max(0, Math.min(1, x)))
const DB_MIN = -36
/** La curva del EQ se dibuja alrededor de esta altura (dB de la escala de las huellas) y con esta escala. */
const EQ_CERO = -6
const EQ_ESCALA = 1.4

function EspectroCanales({ canal, contra, valores, vivo, rango, perillas, color, onCambio }) {
  const svg = useRef(null)
  const arrastre = useRef(null)
  const W = 320
  const H = 170
  const arriba = 8
  const piso = H - 22
  const y = (db) => arriba + ((0 - Math.max(DB_MIN, Math.min(0, db))) / -DB_MIN) * (piso - arriba)
  const hz = rejillaHz(140, F0, F1)
  const eq = (f) => respuestaFiltro(valores, f)
  const camino = (fn) => hz.map((f, i) => `${i ? 'L' : 'M'}${(xDe(f) * W).toFixed(1)} ${y(fn(f)).toFixed(1)}`).join(' ')
  const area = (fn) => `${camino(fn)} L${W} ${piso} L0 ${piso} Z`
  const a = (f) => canal.huella(f) + eq(f)
  const b = (f) => contra.huella(f)
  const yEq = (db) => y(EQ_CERO + Math.max(-20, Math.min(20, db)) * EQ_ESCALA)
  const curvaEq = hz.map((f, i) => `${i ? 'L' : 'M'}${(xDe(f) * W).toFixed(1)} ${yEq(eq(f)).toFixed(1)}`).join(' ')
  const xc = xDe(valores.frecuencia) * W
  const conGanancia = valores.modo === 'peaking' || valores.modo === 'lowshelf' || valores.modo === 'highshelf'
  const yc = yEq(conGanancia ? (valores.modo === 'peaking' ? valores.realce ?? 0 : (valores.realce ?? 0) / 2) : eq(valores.frecuencia))
  const rf = rango?.frecuencia ?? [PERILLAS.frecuencia.min, PERILLAS.frecuencia.max]
  const rr = rango?.realce ?? [PERILLAS.realce.min, PERILLAS.realce.max]

  const desdeDedo = (e) => {
    const r = svg.current.getBoundingClientRect()
    if (perillas.includes('frecuencia')) onCambio('frecuencia', Math.max(rf[0], Math.min(rf[1], hzDe((e.clientX - r.left) / r.width))))
    if (conGanancia && perillas.includes('realce')) {
      const yy = ((e.clientY - r.top) / r.height) * H
      // De la altura a dB: la inversa de yEq.
      const huella = -((yy - arriba) / (piso - arriba)) * -DB_MIN
      const db = (huella - EQ_CERO) / EQ_ESCALA / (valores.modo === 'peaking' ? 1 : 0.5)
      onCambio('realce', Math.round(Math.max(rr[0], Math.min(rr[1], db))))
    }
  }

  // El espectro de verdad (lo que suena ahora), como una línea fina: de −90 a −25 dB del analizador a la escala del dibujo.
  const lineaViva = (lista) =>
    lista && rejillaHz(72).map((f, i) => `${i ? 'L' : 'M'}${(xDe(f) * W).toFixed(1)} ${y(((Math.max(-90, lista[i]) + 25) / 65) * -DB_MIN).toFixed(1)}`).join(' ')

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className="h-44 w-full select-none"
      style={{ touchAction: conGanancia ? 'none' : 'pan-y' }}
      role="img"
      aria-label={`Espectro de ${contra.nombre} y ${canal.nombre}; EQ del ${canal.nombre} en ${textoHz(valores.frecuencia)}${conGanancia ? `, ${valores.realce ?? 0} dB` : ''}. En oro, donde se tapan.`}
      data-espectro-canales
      data-frecuencia={Math.round(valores.frecuencia)}
      data-realce={valores.realce ?? 0}
      onPointerDown={(e) => {
        arrastre.current = e.pointerId
        e.currentTarget.setPointerCapture?.(e.pointerId)
        desdeDedo(e)
      }}
      onPointerMove={(e) => arrastre.current === e.pointerId && desdeDedo(e)}
      onPointerUp={() => (arrastre.current = null)}
      onPointerCancel={() => (arrastre.current = null)}
    >
      {[50, 100, 200, 500, 1000, 2000, 5000].map((f) => (
        <g key={f}>
          <line x1={xDe(f) * W} x2={xDe(f) * W} y1={arriba} y2={piso} style={{ stroke: 'var(--color-zinc-200)' }} strokeDasharray="3 4" />
          <text x={xDe(f) * W} y={H - 6} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 10 }}>
            {f >= 1000 ? `${f / 1000}k` : f}
          </text>
        </g>
      ))}
      <path d={area(b)} style={{ fill: contra.color, fillOpacity: 0.18, stroke: contra.color }} strokeWidth="2" />
      <path d={area(a)} style={{ fill: canal.color, fillOpacity: 0.18, stroke: canal.color, transition: 'd 120ms' }} strokeWidth="2" />
      <path d={area((f) => Math.min(a(f), b(f)))} data-solape-area style={{ fill: 'var(--color-fijate)', fillOpacity: 0.85 }} />
      {vivo && (
        <>
          <path d={lineaViva(vivo.contra)} fill="none" strokeWidth="1.2" style={{ stroke: contra.color, opacity: 0.7 }} />
          <path d={lineaViva(vivo.canal)} fill="none" strokeWidth="1.2" style={{ stroke: canal.color, opacity: 0.7 }} />
        </>
      )}
      <path d={curvaEq} fill="none" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" style={{ stroke: tinta(color) }} />
      <line x1={xc} x2={xc} y1={arriba} y2={piso} strokeWidth="1.5" style={{ stroke: tinta(color), opacity: 0.5 }} />
      <circle cx={xc} cy={yc} r="9" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} strokeWidth="3" />
    </svg>
  )
}

function Leyenda({ canal, contra }) {
  const item = (c, nombre, extra = {}) => (
    <span className="flex items-center gap-1.5">
      <span className="size-3 rounded" style={{ background: c, ...extra }} />
      {nombre}
    </span>
  )
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-600" aria-hidden>
      {item(contra.color, contra.nombre)}
      {item(canal.color, `${canal.nombre} (con EQ)`)}
      {item('var(--color-fijate)', 'Se tapan')}
    </div>
  )
}

/** «Juntos · Bombo · 808»: control segmentado con la píldora que se desliza. */
function Solo({ opciones, elegido, onElegir }) {
  return (
    <div role="radiogroup" aria-label="Qué suena" className="grid grid-flow-col gap-1 rounded-2xl bg-zinc-100 p-1">
      {opciones.map(([id, nombre]) => {
        const activa = elegido === id
        return (
          <button
            key={nombre}
            type="button"
            role="radio"
            aria-checked={activa}
            data-solo={id ?? 'juntos'}
            onClick={() => onElegir(id)}
            className={`relative min-h-11 rounded-xl px-3 text-sm font-bold whitespace-nowrap transition-colors duration-200 ${activa ? 'text-zinc-900' : 'text-zinc-500'}`}
          >
            {activa && <motion.span layoutId="solo-espacio" transition={RESORTE.pulsar} className="absolute inset-0 rounded-xl bg-white shadow-sm" />}
            <span className="relative">{id ? `Solo ${nombre}` : nombre}</span>
          </button>
        )
      })}
    </div>
  )
}

/** La ficha de cómo va: se tapan (gris), de más (oro), ya casi (borde verde) o se oyen los dos (verde). */
function Estado({ estado }) {
  const bien = estado === 'listo'
  const casi = estado === 'casi'
  const pasado = estado === 'pasado'
  return (
    <motion.div
      initial={false}
      animate={bien ? POP : { scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      data-ficha-espacio={estado}
      className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 px-3 text-center text-base font-semibold transition-colors duration-200 ${
        bien ? 'border-bien-relleno bg-bien-relleno text-blanco' : casi ? 'border-bien-relleno bg-white text-zinc-800' : pasado ? 'border-fijate bg-fijate-suave text-fijate-tinta' : 'border-zinc-200 bg-white text-zinc-700'
      }`}
    >
      {bien && <Check className="size-4 shrink-0" />}
      {pasado && <Bombilla className="size-4 shrink-0" />}
      {bien || casi ? 'Se oyen los dos' : pasado ? 'De más' : 'Se tapan'}
    </motion.div>
  )
}
