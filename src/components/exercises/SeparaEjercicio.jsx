import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { AFINADO, CUANTAS, esUna, fallaSep, latidos, unisono, vocesDe } from '../../theory/capas.js'
import { frecuencia } from '../../theory/notas.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { DibujoLatido } from '../DibujoVoces.jsx'
import Rich from '../Rich.jsx'
import { useOscilador } from '../useOscilador.js'
import CasillasZona from './CasillasZona.jsx'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'
import { BotonBucle } from './SubidaEjercicio.jsx'

const NOTA = 'A3'
const OIR_ZONA = 900
const TOPE = 100

/**
 * Paso `separa` (S20 «Separa las voces», P3.2): unas voces de la misma nota que se juntan y se separan con el dedo.
 *  - objetivo { tipo: 'explorar', instruccion, elegir, zonas: [{ nombre, voces: [2, 3], desde, hasta }], tituloBien, mensaje }:
 *    se ve el latido. Con `elegir`, también cuántas voces. Una zona sin `voces` vale con cualquiera; `una: true` = suena como
 *    una sola. No puntúa.
 *  - objetivo { tipo: 'afinar', instruccion, rondas: [{ nota, de, rango: [min, max], explicacion, pista }] }: la segunda
 *    viene chueca; se afina de oído, SIN números, sin la otra línea y sin el latido dibujado (serían la respuesta). PUNTÚA.
 *  - objetivo { tipo: 'igualar', instruccion, voces, rondas: [{ valor, inicial, explicacion, pista }] } (S7): «Original · El
 *    tuyo». PUNTÚA.
 */
export default function SeparaEjercicio(props) {
  const { tipo } = props.paso.objetivo
  return tipo === 'afinar' ? <Afinar {...props} /> : tipo === 'igualar' ? <Igualar {...props} /> : <Explorar {...props} />
}

/** La tira que se arrastra: `lineas` en cents. `onMover(cents)` = dónde está el dedo. */
function Tira({ lineas, rango = [-50, 50], marcas = [], color, fijas = [], onMover, etiqueta, valor, textoValor, onTecla, centro = null }) {
  const jala = useRef(false)
  const [min, max] = rango
  const x = (c) => 22 + ((c - min) / (max - min)) * 256
  const mover = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const p = (((e.clientX - r.left) / r.width) * 300 - 22) / 256
    onMover(min + Math.max(0, Math.min(1, p)) * (max - min))
  }
  return (
    <svg
      viewBox="0 0 300 118"
      className={`h-auto w-full select-none rounded-xl bg-zinc-50 ${onMover ? 'cursor-ew-resize' : ''}`}
      style={{ touchAction: 'pan-y' }}
      role="slider"
      tabIndex={onMover ? 0 : -1}
      aria-label={etiqueta}
      aria-disabled={!onMover}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={valor}
      aria-valuetext={textoValor}
      data-tira
      onPointerDown={(e) => {
        if (!onMover) return
        e.currentTarget.setPointerCapture?.(e.pointerId)
        jala.current = true
        mover(e)
      }}
      onPointerMove={(e) => jala.current && onMover && mover(e)}
      onPointerUp={() => (jala.current = false)}
      onPointerCancel={() => (jala.current = false)}
      onKeyDown={(e) => {
        const lado = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]
        if (!lado || !onMover) return
        e.preventDefault()
        onTecla(lado * (e.shiftKey ? 5 : 1))
      }}
    >
      {marcas.map((c) => (
        <g key={c}>
          <line x1={x(c)} x2={x(c)} y1="10" y2="90" strokeWidth="1.5" style={{ stroke: c ? 'var(--color-zinc-200)' : 'var(--color-zinc-300)' }} />
          <text x={x(c)} y="109" textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-600)', fontSize: 13 }}>
            {c > 0 ? `+${c}` : `${c}`.replace('-', '−')}
          </text>
        </g>
      ))}
      {fijas.map((c, i) => (
        <line key={i} x1={x(c)} x2={x(c)} y1="16" y2="90" strokeWidth="5" strokeLinecap="round" style={{ stroke: 'var(--color-zinc-900)' }} data-fija />
      ))}
      {lineas.map((c, i) => (
        <g key={i} style={{ transform: `translateX(${x(c)}px)` }}>
          <line y1="24" y2="84" strokeWidth="5" strokeLinecap="round" style={{ stroke: color }} />
          <circle cy="24" r={centro === i || lineas.length < 4 ? 11 : 8} style={{ fill: color, stroke: 'var(--color-white)', strokeWidth: 2.5 }} />
        </g>
      ))}
    </svg>
  )
}

const lineasDe = (capa) => (esUna(capa) ? [0] : vocesDe(capa).map((v) => v.cents))
const sepDeDedo = (c) => (Math.abs(c) < 1.5 ? 0 : Math.min(TOPE, Math.round(Math.abs(c) * 2)))
const teclaSep = (f) => (d) => f((s) => Math.max(0, Math.min(TOPE, s + d)))
const MARCAS = [-50, -25, 0, 25, 50]

function Instruccion({ texto }) {
  return (
    <p className="text-lg font-semibold leading-snug">
      <Rich>{texto}</Rich>
    </p>
  )
}

/** La separación (tira con sus cents) y, si se deja, el latido. */
function Panel({ capa, onSep, onTecla, sonando, color, latido = true, oculto = false }) {
  const l = esUna(capa) ? 0 : latidos(frecuencia(NOTA), capa.sep)
  return (
    <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
      <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
        Separación
        <span className="font-dato font-medium text-zinc-900" data-cents>
          {oculto ? '?' : `${esUna(capa) ? 0 : capa.sep} cents`}
        </span>
      </p>
      <div className="relative">
        <Tira
          lineas={lineasDe(capa)}
          marcas={MARCAS}
          color={color}
          etiqueta="Separación entre las voces"
          valor={oculto ? undefined : capa.sep}
          textoValor={oculto ? 'Escucha el original' : `${capa.sep} cents`}
          onMover={onSep && ((c) => onSep(sepDeDedo(c)))}
          onTecla={onTecla}
        />
        {oculto && <span className="pointer-events-none absolute -inset-1 grid place-items-center rounded-xl bg-white text-xl font-bold text-zinc-600">Escucha el original</span>}
      </div>
      {latido && (
        <>
          <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
            Late
            <span className="font-dato font-medium text-zinc-900" data-latidos>
              {l === 0 ? 'quieta' : capa.voces > 2 ? 'varios a la vez' : `${l.toFixed(1).replace('.', ',')} por segundo`}
            </span>
          </p>
          <DibujoLatido capa={capa} hz={frecuencia(NOTA)} sonando={sonando} color={color} />
        </>
      )}
    </div>
  )
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const color = acentoLeccion(leccionId)
  const [voces, setVoces] = useState(objetivo.elegir ? 1 : 2)
  const [sep, setSep] = useState(objetivo.elegir ? 24 : 0)
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(zonas.map(() => 0))
  const capa = { forma: 'sierra', voces, sep }
  const { sonando, alternar, empezar } = useOscilador(unisono(voces, sep), NOTA, (dt) =>
    zonas.forEach((z, i) => {
      const una = esUna(capa)
      if (z.una ? !una : una || sep < z.desde || sep > z.hasta || (z.voces && !z.voces.includes(voces))) return
      tiempo.current[i] += dt
      if (tiempo.current[i] >= OIR_ZONA) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    }),
  )
  const listo = oidas.length === zonas.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Escucha cada casilla (${oidas.length}/${zonas.length})` : objetivo.elegir ? 'Dale a Reproducir y suma voces' : 'Dale a Reproducir y separa las voces',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])
  const mover = (s) => {
    if (voces === 1) setVoces(2)
    setSep(s)
    empezar()
  }
  return (
    <div className="flex flex-col gap-4" data-separa={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      {objetivo.elegir && (
        <div className="grid grid-cols-5 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Cuántas voces">
          {CUANTAS.map((n) => (
            <Pulsable
              key={n}
              data-cuantas={n}
              aria-label={n === 1 ? '1 voz' : `${n} voces`}
              aria-pressed={voces === n}
              onClick={() => {
                setVoces(n)
                empezar({ onda: unisono(n, sep) })
              }}
              className={`min-h-11 rounded-xl font-dato text-lg font-medium transition-colors duration-200 ${voces === n ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}
            >
              {n}
            </Pulsable>
          ))}
        </div>
      )}
      <Panel capa={capa} onSep={mover} onTecla={teclaSep(setSep)} sonando={sonando} color={color} />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Igualar({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const { rondas, instruccion, voces } = paso.objetivo
  const color = acentoLeccion(leccionId)
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const ronda = rondas[r]
  const [sep, setSep] = useState(rondas[0].inicial)
  const [original, setOriginal] = useState(true)
  const [aviso, setAviso] = useState(null) // cómo es el original: 'junto' | 'separado'
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null)
  const [aciertos, setAciertos] = useState(0)
  const [oidos, setOidos] = useState({ original: false, tuyo: false })
  const terminado = resultado !== null
  const suenaOriginal = original && !terminado
  const tiempo = useRef(0)
  const { sonando, alternar, empezar } = useOscilador(unisono(voces, suenaOriginal ? ronda.valor : sep), NOTA, (dt) => {
    tiempo.current += dt
    if (tiempo.current < 600) return
    const cual = suenaOriginal ? 'original' : 'tuyo'
    setOidos((o) => (o[cual] ? o : { ...o, [cual]: true }))
  })
  const elegir = (si) => {
    tiempo.current = 0
    setOriginal(si)
    empezar({ onda: unisono(voces, si ? ronda.valor : sep) })
  }
  const mover = (f) => {
    setSep(f)
    setAviso(null)
    if (original) {
      tiempo.current = 0
      setOriginal(false)
    }
  }
  const listo = oidos.original && oidos.tuyo

  useEffect(() => {
    const ultima = r === rondas.length - 1
    if (terminado) {
      return setAccion({
        label: 'Continuar',
        avanza: ultima,
        feedback: { tipo: resultado === 'bien' ? 'bien' : 'error', titulo: `${resultado === 'bien' ? '¡Igual! ' : ''}Era ${ronda.valor} cents.`, texto: ronda.explicacion },
        onClick: () => {
          if (ultima) {
            completar?.({ aciertos, total: rondas.length })
            return siguiente()
          }
          setR(r + 1)
          setSep(rondas[r + 1].inicial)
          setOriginal(true)
          setIntentos(0)
          setResultado(null)
          setOidos({ original: false, tuyo: false })
          tiempo.current = 0
        },
      })
    }
    setAccion({
      label: 'Comprobar',
      disabled: !listo,
      ayuda: listo || aviso ? null : oidos.original ? 'Ahora escucha el tuyo' : 'Escucha el original',
      feedback: aviso ? { tipo: 'mal', titulo: aviso === 'junto' ? 'El original está más junto.' : 'El original está más separado.', texto: ronda.pista } : null,
      onClick: () => {
        const falla = fallaSep(sep, ronda.valor)
        setIntentos(intentos + 1)
        if (!falla) {
          setAviso(null)
          setResultado('bien')
          if (intentos === 0) setAciertos(aciertos + 1)
        } else if (intentos === 0) setAviso(falla)
        else {
          fallo?.(r)
          setAviso(null)
          setSep(ronda.valor)
          setResultado('rojo')
        }
      },
    })
  }, [terminado, resultado, listo, oidos, aviso, intentos, sep, r, ronda, rondas, aciertos, setAccion, siguiente, completar, fallo])

  return (
    <div className="flex flex-col gap-4" data-igualar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={terminado} />
      <Instruccion texto={instruccion} />
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-zinc-100 p-1">
        {[
          [true, 'Original', 'original'],
          [false, 'El tuyo', 'tuyo'],
        ].map(([si, texto, id]) => (
          <Pulsable
            key={id}
            data-ab={id}
            disabled={terminado}
            aria-pressed={suenaOriginal === si}
            onClick={() => elegir(si)}
            className={`min-h-11 rounded-xl text-base font-semibold transition-colors duration-200 ${suenaOriginal === si ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}
          >
            {texto}
          </Pulsable>
        ))}
      </div>
      <Panel
        capa={{ forma: 'sierra', voces, sep }}
        latido={false}
        oculto={suenaOriginal}
        sonando={sonando}
        color={resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color}
        onSep={terminado || suenaOriginal ? undefined : mover}
        onTecla={teclaSep(mover)}
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Afinar({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const { rondas, instruccion } = paso.objetivo
  const color = acentoLeccion(leccionId)
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const ronda = rondas[r]
  const [cents, setCents] = useState(rondas[0].de)
  const [aviso, setAviso] = useState(false)
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null)
  const [aciertos, setAciertos] = useState(0)
  const terminado = resultado !== null
  const { sonando, oido, setOido, alternar, empezar } = useOscilador({ capas: [{ forma: 'sierra' }, { forma: 'sierra', cents }] }, ronda.nota)
  const mover = (c) => {
    setCents(Math.round(Math.max(ronda.rango[0], Math.min(ronda.rango[1], c))))
    setAviso(false)
    empezar()
  }

  useEffect(() => {
    const ultima = r === rondas.length - 1
    if (terminado) {
      return setAccion({
        label: 'Continuar',
        avanza: ultima,
        feedback: { tipo: resultado === 'bien' ? 'bien' : 'error', titulo: resultado === 'bien' ? '¡Afinada!' : 'Aquí deja de latir.', texto: ronda.explicacion },
        onClick: () => {
          if (ultima) {
            completar?.({ aciertos, total: rondas.length })
            return siguiente()
          }
          setR(r + 1)
          setCents(rondas[r + 1].de)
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
      feedback: aviso ? { tipo: 'mal', titulo: 'Todavía late.', texto: ronda.pista } : null,
      onClick: () => {
        setIntentos(intentos + 1)
        if (Math.abs(cents) <= AFINADO) {
          setAviso(false)
          setResultado('bien')
          if (intentos === 0) setAciertos(aciertos + 1)
        } else if (intentos === 0) setAviso(true)
        else {
          fallo?.(r)
          setAviso(false)
          setCents(0)
          setResultado('rojo')
        }
      },
    })
  }, [terminado, resultado, oido, sonando, aviso, intentos, cents, r, ronda, rondas, aciertos, setOido, setAccion, siguiente, completar, fallo])

  const [min, max] = ronda.rango
  const lugar = Math.round(((cents - min) / (max - min)) * 100)
  return (
    <div className="flex flex-col gap-4" data-afinar={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={terminado} />
      <Instruccion texto={instruccion} />
      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">
        {/* La otra voz y el latido solo se ven en la respuesta: antes, serían la solución. */}
        <Tira
          lineas={[cents]}
          rango={ronda.rango}
          marcas={terminado ? [0] : []}
          fijas={terminado ? [0] : []}
          color={resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color}
          etiqueta="La segunda voz"
          valor={lugar}
          textoValor={`Lugar ${lugar} de 100`}
          onMover={terminado ? undefined : mover}
          onTecla={(d) => mover(cents + d)}
        />
        {terminado && (
          <p className="text-center font-dato text-base font-medium text-zinc-600" data-quedo>
            {cents === 0 ? '0 cents' : `A ${Math.abs(cents)} ${Math.abs(cents) === 1 ? 'cent' : 'cents'}`}
          </p>
        )}
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
