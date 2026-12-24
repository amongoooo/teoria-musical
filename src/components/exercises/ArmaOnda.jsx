import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { reproducir } from '../../audio/sonido.js'
import { BARRAS, NOMBRES_ONDA, altoBarra, amplitudDe, brillo, fallaOnda, loQueSuena, notaOnda, recetaDe, rmsDe } from '../../theory/ondas.js'
import { Check } from '../../ui/Iconos.jsx'
import { POP } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import DibujoOnda from '../DibujoOnda.jsx'
import Rich from '../Rich.jsx'
import { useOscilador } from '../useOscilador.js'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'
import { BotonBucle } from './SubidaEjercicio.jsx'

const W = 300
const H = 150
const [X0, ARRIBA, BASE] = [4, 8, 126]
const C = (W - 2 * X0) / BARRAS
const NOTA = 'A3'
/** Sonando dentro de una zona para que cuente (ms). */
const OIR_ZONA = 700

/**
 * Paso `armar` (S18 «Arma la onda», P3.1): 16 barras = los 16 primeros armónicos de un La. Se pintan con el dedo; la onda de
 * arriba y el sonido cambian al momento.
 *  - objetivo { tipo: 'explorar', instruccion, zonas: [{ nombre, desde, hasta }] (brillo), tituloBien, mensaje }: empieza con
 *    la nota sola; listo al oír cada zona. No puntúa.
 *  - objetivo { tipo: 'meta', rondas: [{ de: 'sierra', a: 'cuadrada', instruccion, avisos: { falla: [título, texto] },
 *    tituloBien, explicacion, soloImpares }] }: convertir una onda en otra. Dos intentos: oro (con las barras que fallan en
 *    oro) y luego la receta buena en ROJO, con la tuya punteada. PUNTÚA. Aquí cada toque mueve UNA barra (al pasar el dedo de
 *    lado se borrarían las vecinas); con `soloImpares`, las pares están fijas en cero y sí se pinta de corrido.
 * Con teclado: ← → eligen la barra, ↑ ↓ la mueven, Supr la quita.
 */
export default function ArmaOnda(props) {
  return props.paso.objetivo.tipo === 'meta' ? <Meta {...props} /> : <Explorar {...props} />
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const color = acentoLeccion(leccionId)
  const [barras, setBarras] = useState(() => recetaDe({ forma: 'seno' }))
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(zonas.map(() => 0))
  const { sonando, alternar, empezar } = useOscilador({ barras }, NOTA, (dt) => {
    const b = rmsDe(barras) < 0.05 ? 0 : brillo(barras)
    zonas.forEach((z, i) => {
      if (b < z.desde || b > z.hasta) return
      tiempo.current[i] += dt
      if (tiempo.current[i] >= OIR_ZONA) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    })
  })
  const listo = oidas.length === zonas.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Busca cada sonido (${oidas.length}/${zonas.length})` : 'Dale a Reproducir y pinta barras',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-4" data-armar={listo ? 'listo' : 'jugando'}>
      <p className="text-lg font-semibold leading-snug">
        <Rich>{objetivo.instruccion}</Rich>
      </p>
      <ul className="grid grid-cols-3 gap-2" aria-label="Lo que falta escuchar">
        {zonas.map((z, i) => {
          const ok = oidas.includes(i)
          return (
            <li key={z.nombre}>
              <motion.div
                initial={false}
                animate={ok ? POP : { scale: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                data-zona-efecto={z.nombre}
                data-oida={ok || undefined}
                className={`flex min-h-12 items-center justify-center gap-1 rounded-2xl border-2 px-1 text-center text-base font-semibold leading-tight transition-colors duration-200 ${ok ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-200 bg-white text-zinc-700'}`}
              >
                {ok && <Check className="size-4 shrink-0" />}
                {z.nombre}
              </motion.div>
            </li>
          )
        })}
      </ul>
      <Panel barras={barras} setBarras={setBarras} color={color} onPintar={empezar} />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Meta({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const rondas = paso.objetivo.rondas
  const color = acentoLeccion(leccionId)
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const ronda = rondas[r]
  const [barras, setBarras] = useState(() => recetaDe({ forma: rondas[0].de }))
  const [mia, setMia] = useState(null)
  const [aviso, setAviso] = useState(null) // { falla, barras }
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null)
  const [aciertos, setAciertos] = useState(0)
  const [oyeMeta, setOyeMeta] = useState(false)
  const { sonando, oido, setOido, alternar, empezar } = useOscilador({ barras }, NOTA)
  const terminado = resultado !== null

  const oirMeta = () => {
    reproducir(notaOnda({ barras: recetaDe({ forma: ronda.a }) }, { nota: NOTA }), { alParar: () => setOyeMeta(false) })
    setOyeMeta(true)
  }

  useEffect(() => {
    const ultima = r === rondas.length - 1
    if (terminado) {
      return setAccion({
        label: 'Continuar',
        avanza: ultima,
        feedback: { tipo: resultado === 'bien' ? 'bien' : 'error', titulo: resultado === 'bien' ? ronda.tituloBien : `Así es la ${ronda.a === 'triangulo' ? 'de triángulo' : NOMBRES_ONDA[ronda.a].toLowerCase()}.`, texto: ronda.explicacion },
        onClick: () => {
          if (ultima) {
            completar?.({ aciertos, total: rondas.length })
            return siguiente()
          }
          setR(r + 1)
          setBarras(recetaDe({ forma: rondas[r + 1].de }))
          setMia(null)
          setIntentos(0)
          setResultado(null)
          setOido(false)
        },
      })
    }
    setAccion({
      label: 'Comprobar',
      disabled: !oido,
      ayuda: oido || aviso ? null : sonando ? 'Escúchala un momento' : 'Dale a Reproducir',
      feedback: aviso ? { tipo: 'mal', titulo: ronda.avisos[aviso.falla][0], texto: ronda.avisos[aviso.falla][1] } : null,
      onClick: () => {
        const falla = fallaOnda(barras, ronda.a)
        setIntentos(intentos + 1)
        if (!falla) {
          setAviso(null)
          setResultado('bien')
          if (intentos === 0) setAciertos(aciertos + 1)
        } else if (intentos === 0) setAviso(falla)
        else {
          fallo?.(r)
          setMia(barras)
          setBarras(recetaDe({ forma: ronda.a }))
          setAviso(null)
          setResultado('rojo')
        }
      },
    })
  }, [terminado, resultado, oido, sonando, aviso, intentos, barras, r, ronda, rondas, aciertos, setOido, setAccion, siguiente, completar, fallo])

  return (
    <div className="flex flex-col gap-4" data-armar={resultado ?? (aviso ? `aviso-${aviso.falla}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={terminado} />
      <p className="text-lg font-semibold leading-snug">
        <Rich>{ronda.instruccion}</Rich>
      </p>
      <Panel
        barras={barras}
        setBarras={(f) => {
          setAviso(null)
          setBarras(f)
        }}
        color={resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color}
        meta={terminado ? null : { forma: ronda.a }}
        fijo={terminado}
        mia={mia}
        malas={aviso?.barras}
        una={!ronda.soloImpares}
        soloImpares={ronda.soloImpares}
        onPintar={empezar}
      />
      <div className="flex flex-wrap gap-2">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <Pulsable
          onClick={oirMeta}
          data-oir-meta
          aria-pressed={oyeMeta}
          className={`flex min-h-12 items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${oyeMeta ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'}`}
        >
          <IconoPlay sonando={oyeMeta} />
          La meta
        </Pulsable>
      </div>
    </div>
  )
}

/** La onda y sus barras, que se pintan. */
function Panel({ barras, setBarras, color, meta = null, fijo = false, mia = null, malas = [], una = false, soloImpares = false, onPintar }) {
  const svg = useRef(null)
  const dedo = useRef(null)
  const [foco, setFoco] = useState(null)
  const mueve = (i) => !(soloImpares && i % 2)

  const pintar = (e) => {
    const caja = svg.current.getBoundingClientRect()
    const x = ((e.clientX - caja.left) / caja.width) * W
    let h = Math.max(0, Math.min(1, (BASE - ((e.clientY - caja.top) / caja.height) * H) / (BASE - ARRIBA)))
    if (h < 0.06) h = 0
    const antes = dedo.current
    const i = una && antes ? antes[0] : Math.max(0, Math.min(BARRAS - 1, Math.floor((x - X0) / C)))
    // Un dedo rápido se salta barras: se rellenan en línea recta.
    const [j, k] = antes ?? [i, h]
    const q = Math.abs(i - j)
    setBarras((b) => {
      const n = [...b]
      for (let z = 0; z <= q; z++) {
        const donde = j + Math.sign(i - j) * z
        if (mueve(donde)) n[donde] = amplitudDe(q ? k + ((h - k) * z) / q : h)
      }
      return n
    })
    dedo.current = [i, h]
  }
  const teclas = (e) => {
    if (fijo) return
    const lado = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    const sube = { ArrowUp: 0.1, ArrowDown: -0.1, Delete: -1, Backspace: -1 }[e.key]
    if (!lado && !sube) return
    e.preventDefault()
    const i = foco ?? 0
    if (lado) return setFoco(Math.max(0, Math.min(BARRAS - 1, i + lado)))
    setFoco(i)
    if (mueve(i)) setBarras((b) => b.map((a, k) => (k === i ? amplitudDe(Math.max(0, Math.min(1, altoBarra(a) + sube)) < 0.05 ? 0 : Math.max(0, Math.min(1, altoBarra(a) + sube))) : a)))
  }

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">
      <DibujoOnda valores={{ barras }} color={color} otra={mia ? { barras: mia } : meta} />
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full select-none rounded-xl"
        style={{ touchAction: 'none' }}
        role="slider"
        tabIndex={fijo ? -1 : 0}
        aria-label={`Barra ${(foco ?? 0) + 1} de ${BARRAS}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(altoBarra(barras[foco ?? 0]) * 100)}
        data-barras={barras.map((a) => Math.round(altoBarra(a) * 100)).join(',')}
        onKeyDown={teclas}
        onBlur={() => setFoco(null)}
        onPointerDown={(e) => {
          if (fijo) return
          e.currentTarget.setPointerCapture?.(e.pointerId)
          dedo.current = null
          pintar(e)
          onPintar?.()
        }}
        onPointerMove={(e) => dedo.current && !fijo && pintar(e)}
        onPointerUp={() => (dedo.current = null)}
        onPointerCancel={() => (dedo.current = null)}
      >
        {barras.map((a, i) => {
          const h = Math.max(2.5, altoBarra(a) * (BASE - ARRIBA))
          const x = X0 + i * C
          const mala = malas?.includes(i)
          return (
            <g key={i} opacity={mueve(i) ? 1 : 0.45}>
              <rect x={x + 1} y={ARRIBA} width={C - 2} height={BASE - ARRIBA} rx="4" style={{ fill: mala ? 'var(--color-fijate-suave)' : foco === i ? 'var(--color-zinc-200)' : 'var(--color-zinc-100)' }} />
              {mia && <rect x={x + 1.75} y={BASE - altoBarra(mia[i]) * (BASE - ARRIBA)} width={C - 3.5} height={altoBarra(mia[i]) * (BASE - ARRIBA)} rx="3" fill="none" strokeWidth="1.5" strokeDasharray="3 3" style={{ stroke: 'var(--color-zinc-400)' }} />}
              <rect x={x + 1} y={BASE - h} width={C - 2} height={h} rx="3" style={{ fill: a < 0.001 ? 'var(--color-zinc-300)' : mala ? 'var(--color-fijate)' : i ? color : 'var(--color-zinc-900)' }} />
              <text x={x + C / 2} y={H - 8} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: 11.5 }}>
                {i + 1}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="min-h-6 text-center text-base text-zinc-600" data-que-suena>
        <Rich>{loQueSuena(barras)}</Rich>
      </p>
    </div>
  )
}
