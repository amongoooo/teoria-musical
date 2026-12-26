import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../../audio/canales.js'
import { cadenaActual, ponerCadena, quitarCadenas, textoHz } from '../../audio/efectos.js'
import { bucleSonido } from '../../audio/sonido.js'
import { acentoLeccion } from '../../content/index.js'
import { SITIO, TAPADA, armonicoEn, fallaPunto, fallaSigue, fallaSitio, filtroSitio, notaArmonico } from '../../theory/filtro.js'
import { frecuencia } from '../../theory/notas.js'
import { LINEA } from '../../theory/ondas.js'
import { claro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import DibujoFiltro from '../DibujoFiltro.jsx'
import Perilla from '../Perilla.jsx'
import Rich from '../Rich.jsx'
import { useMelodia } from '../useMelodia.js'
import { useOscilador } from '../useOscilador.js'
import CasillasZona from './CasillasZona.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const OIR_ZONA = 1000
/** Lo que hay que quedarse en un armónico para atraparlo (ms). */
const ATRAPA = 350

/**
 * Paso `punto` (S21 «El punto del filtro», P3.3): un punto sobre la curva; de lado, el corte; hacia arriba, la resonancia.
 *  - objetivo { tipo: 'explorar', instruccion, filtro, ambos, pendientes, zonas: [{ nombre, corte: [de, a], reso: [de, a], pend }],
 *    tituloBien, mensaje }: sobre una melodía. `ambos` = también la resonancia; `pendientes` = botones de 12 y 24 dB. No puntúa.
 *  - { tipo: 'atrapar', instruccion, filtro, nota, rango, cuantos, … }: el pico resalta un armónico; quedarse en él lo atrapa. No
 *    puntúa.
 *  - { tipo: 'igualar', instruccion, ambos, rondas: [{ corte, reso, inicial, explicacion }] } (S7): «Original · El tuyo». PUNTÚA.
 *  - { tipo: 'sigue', instruccion, filtro, linea, avisos: { apaga, grita }, tituloBien, tituloMal, explicacion }: cuánto sube el
 *    corte con la nota. PUNTÚA.
 *  - { tipo: 'sitio', instruccion, inicial, solucion, avisos: { tapa, perdido }, … }: el filtro de un acorde que tapa a la
 *    melodía. PUNTÚA.
 */
export default function PuntoFiltro(props) {
  const { tipo } = props.paso.objetivo
  const Modo = { explorar: Explorar, atrapar: Atrapar, igualar: Igualar, sigue: Sigue, sitio: Sitio }[tipo]
  return <Modo {...props} />
}

const sierra = (filtro) => ({ forma: 'sierra', filtro })
export const colorDe = (resultado, color) => (resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color)

export function Instruccion({ texto }) {
  return (
    <p className="text-lg font-semibold leading-snug">
      <Rich>{texto}</Rich>
    </p>
  )
}

/** Control segmentado: opciones [[valor, texto, id]]; dos por fila, o las que diga `columnas` (un número, o sus anchos: '2fr 1fr'). */
export function Segmentado({ opciones, elegido, onElegir, nombre, disabled = false, columnas = 2 }) {
  return (
    <div className="grid gap-1 rounded-2xl bg-zinc-100 p-1" style={{ gridTemplateColumns: typeof columnas === 'string' ? columnas : `repeat(${columnas}, minmax(0, 1fr))` }} role="group" aria-label={nombre}>
      {opciones.map(([valor, texto, id]) => (
        <Pulsable
          key={id}
          data-ab={id}
          disabled={disabled}
          aria-pressed={elegido === valor}
          onClick={() => onElegir(valor)}
          className={`min-h-11 rounded-xl text-base font-semibold transition-colors duration-200 ${elegido === valor ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}
        >
          {texto}
        </Pulsable>
      ))}
    </div>
  )
}

/** El dibujo con lo que marca: el corte y, si se mueve, la resonancia. `oculto` = suena el original (sería la respuesta). */
function Panel({ filtro, ambos, oculto = false, children, ...dibujo }) {
  return (
    <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
      <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
        <span>
          Corte{' '}
          <span className="font-dato font-medium text-zinc-900" data-corte>
            {oculto ? '?' : textoHz(filtro.corte)}
          </span>
        </span>
        {ambos && (
          <span>
            Resonancia{' '}
            <span className="font-dato font-medium text-zinc-900" data-reso>
              {oculto ? '?' : `${Math.round(filtro.reso * 100)} %`}
            </span>
          </span>
        )}
      </p>
      <div className="relative">
        <DibujoFiltro valores={sierra(filtro)} ambos={ambos} {...dibujo} onPunto={oculto ? undefined : dibujo.onPunto} />
        {oculto && <span className="pointer-events-none absolute -inset-1 grid place-items-center rounded-xl bg-white text-xl font-bold text-zinc-600">Escucha el original</span>}
      </div>
      {children}
    </div>
  )
}

const dentro = (x, rango) => !rango || (x >= rango[0] && x <= rango[1])

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas, ambos = false } = objetivo
  const color = acentoLeccion(leccionId)
  const [filtro, setFiltro] = useState({ reso: 0, pend: 12, ...objetivo.filtro })
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(zonas.map(() => 0))
  const { sonando, alternar, empezar, nota } = useMelodia(sierra(filtro), LINEA, (dt) =>
    zonas.forEach((z, i) => {
      if (!dentro(filtro.corte, z.corte) || !dentro(filtro.reso, z.reso) || (z.pend && z.pend !== filtro.pend)) return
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
      ayuda: listo ? null : oidas.length ? `Busca cada sonido (${oidas.length}/${zonas.length})` : 'Dale a Reproducir y arrastra el punto',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])
  const poner = (cambio) => {
    const nuevo = { ...filtro, ...cambio }
    setFiltro(nuevo)
    empezar({ onda: sierra(nuevo) })
  }
  return (
    <div className="flex flex-col gap-4" data-filtro-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      {objetivo.pendientes && (
        <Segmentado
          nombre="Pendiente"
          opciones={[
            [12, '12 dB', '12'],
            [24, '24 dB', '24'],
          ]}
          elegido={filtro.pend}
          onElegir={(pend) => poner({ pend })}
        />
      )}
      <Panel filtro={filtro} ambos={ambos} hz={frecuencia(nota)} color={color} onPunto={poner} />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Atrapar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { nota, cuantos } = objetivo
  const hz = frecuencia(nota)
  const color = acentoLeccion(leccionId)
  const [filtro, setFiltro] = useState({ pend: 12, ...objetivo.filtro })
  const [atrapados, setAtrapados] = useState([])
  const quieto = useRef({ k: null, ms: 0 })
  const { sonando, alternar, empezar } = useOscilador(sierra(filtro), nota, (dt) => {
    const k = armonicoEn(filtro.corte, hz)
    const q = quieto.current
    if (q.k !== k) quieto.current = { k, ms: 0 }
    else if (k) {
      q.ms += dt
      if (q.ms >= ATRAPA) setAtrapados((l) => (l.includes(k) || l.length >= cuantos ? l : [...l, k]))
    }
  })
  const listo = atrapados.length >= cuantos
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : atrapados.length ? `Busca otro (${atrapados.length}/${cuantos})` : 'Dale a Reproducir y barre despacio',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, atrapados.length, cuantos, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-4" data-filtro-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <ul className="grid grid-cols-4 gap-2" aria-label="Armónicos atrapados">
        {Array.from({ length: cuantos }, (_, i) => {
          const k = atrapados[i]
          return (
            <li
              key={i}
              data-atrapado={k}
              className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 leading-tight transition-colors duration-200 ${k ? 'border-fijate bg-fijate-suave text-fijate-tinta' : 'border-dashed border-zinc-300'}`}
            >
              {k && (
                <>
                  <span className="text-base font-bold">{notaArmonico(k, hz)}</span>
                  <span className="font-dato text-sm">{k}</span>
                </>
              )}
            </li>
          )
        })}
      </ul>
      <Panel
        filtro={filtro}
        hz={hz}
        color={color}
        rango={objetivo.rango}
        oro={atrapados}
        onPunto={(c) => {
          const nuevo = { ...filtro, ...c }
          setFiltro(nuevo)
          empezar({ onda: sierra(nuevo) })
        }}
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const COMO_ES = {
  tapado: ['El original está más tapado.', 'Ciérralo: el corte, a la izquierda.'],
  abierto: ['El original está más abierto.', 'Ábrelo: el corte, a la derecha.'],
  suave: ['El original tiene menos pico.', 'Baja la resonancia.'],
  pico: ['El original tiene más pico.', 'Sube la resonancia.'],
}

function Igualar({ paso, leccionId, ...visor }) {
  const { rondas, instruccion, ambos = false } = paso.objetivo
  const color = acentoLeccion(leccionId)
  const inicio = (x) => ({ reso: x.reso, ...x.inicial, igual: true })
  const [tuyo, setTuyo] = useState(() => inicio(rondas[0]))
  const [original, setOriginal] = useState(true)
  const [oidos, setOidos] = useState({ original: false, tuyo: false })
  const tiempo = useRef(0)
  const juicio = useJuicio({
    ...visor,
    rondas,
    listo: oidos.original && oidos.tuyo,
    ayuda: oidos.original ? 'Ahora escucha el tuyo' : 'Escucha el original',
    falla: (x) => fallaPunto(tuyo, x),
    aviso: (f) => COMO_ES[f],
    respuesta: (res, x) => [`${res === 'bien' ? '¡Igual! ' : ''}Era ${textoHz(x.corte)}${ambos ? ` y ${Math.round(x.reso * 100)} %` : ''}.`, x.explicacion],
    resolver: (x) => setTuyo({ corte: x.corte, reso: x.reso, igual: true }),
    pasar: (x) => {
      setTuyo(inicio(x))
      setOriginal(true)
      setOidos({ original: false, tuyo: false })
      tiempo.current = 0
    },
  })
  const { r, ronda, resultado, aviso, limpiar } = juicio
  const suenaOriginal = original && !resultado
  const ondaDe = (si) => sierra(si ? { corte: ronda.corte, reso: ronda.reso, igual: true } : tuyo)
  const { sonando, alternar, empezar, nota } = useMelodia(ondaDe(suenaOriginal), LINEA, (dt) => {
    tiempo.current += dt
    if (tiempo.current < 600) return
    const cual = suenaOriginal ? 'original' : 'tuyo'
    setOidos((o) => (o[cual] ? o : { ...o, [cual]: true }))
  })
  return (
    <div className="flex flex-col gap-4" data-igualar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={instruccion} />
      <Segmentado
        nombre="Qué suena"
        disabled={Boolean(resultado)}
        opciones={[
          [true, 'Original', 'original'],
          [false, 'El tuyo', 'tuyo'],
        ]}
        elegido={suenaOriginal}
        onElegir={(si) => {
          tiempo.current = 0
          setOriginal(si)
          empezar({ onda: ondaDe(si) })
        }}
      />
      <Panel
        filtro={tuyo}
        ambos={ambos}
        oculto={suenaOriginal}
        hz={frecuencia(nota)}
        color={colorDe(resultado, color)}
        onPunto={
          resultado
            ? undefined
            : (c) => {
                setTuyo((t) => ({ ...t, ...c }))
                limpiar()
              }
        }
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const UNA_RONDA = [{}]

function Sigue({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const { linea, avisos } = objetivo
  const color = acentoLeccion(leccionId)
  const [sigue, setSigue] = useState(0)
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Escucha las tres notas',
    falla: () => fallaSigue(sigue),
    aviso: (f) => avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => setSigue(1),
  })
  const filtro = { reso: 0, pend: 24, ...objetivo.filtro, sigue }
  const { sonando, alternar, empezar, nota } = useMelodia(sierra(filtro), linea, (dt) => {
    tiempo.current += dt
    if (tiempo.current > 2700) setOido(true) // una vuelta entera
  })
  const trazo = colorDe(resultado, color)
  return (
    <div className="flex flex-col gap-4" data-sigue={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <ul className="grid grid-cols-3 gap-2" aria-label="Las notas">
        {linea.map(([n], i) => {
          const suena = sonando && nota === n
          return (
            <li key={n} data-suena={suena || undefined} className="grid min-h-11 place-items-center rounded-2xl text-base font-semibold transition-colors duration-150" style={suena ? { background: claro(color), color: tinta(color) } : { background: 'var(--color-zinc-100)', color: 'var(--color-zinc-600)' }}>
              {['Grave', 'Media', 'Aguda'][i]}
            </li>
          )
        })}
      </ul>
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <DibujoFiltro valores={sierra(filtro)} hz={frecuencia(nota)} color={trazo} />
        <div className="mx-auto w-44">
          <Perilla
            id="sigue"
            etiqueta="Sigue a la nota"
            valor={sigue / 2}
            texto={`${Math.round(sigue * 100)} %`}
            color={trazo}
            onCambio={
              resultado
                ? undefined
                : (v) => {
                    setSigue(v * 2)
                    limpiar()
                    empezar()
                  }
            }
          />
        </div>
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Sitio({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  const [corte, setCorte] = useState(objetivo.inicial)
  const [sonando, setSonando] = useState(false)
  const [oido, setOido] = useState(false)
  const bucle = useRef(null)
  const cadena = useRef(null)
  const poner = (hz) => {
    setCorte(hz)
    cadena.current?.poner(0, { frecuencia: hz })
  }
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: sonando ? 'Escúchalo un momento' : 'Dale a Reproducir',
    falla: () => fallaSitio(corte),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => poner(objetivo.solucion),
  })
  useEffect(() => {
    if (!sonando) return
    const t = setTimeout(() => setOido(true), 1500)
    return () => clearTimeout(t)
  }, [sonando])
  useEffect(
    () => () => {
      bucle.current?.parar()
      quitarCadenas()
    },
    [],
  )
  const empezar = (hz = corte) => {
    if (bucle.current) return
    quitarCadenas()
    soloCanales(null)
    const c = ponerCadena([{ tipo: 'filtro', modo: 'lowpass', frecuencia: hz, q: 0 }], { canal: 'acordes' })
    cadena.current = c
    const b = bucleSonido(TAPADA, {
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        if (cadenaActual('acordes') === c) c.quitar()
        cadena.current = null
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
  }
  return (
    <div className="flex flex-col gap-4" data-sitio={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-meta={SITIO.join()}>
      <Instruccion texto={objetivo.instruccion} />
      <Panel
        filtro={filtroSitio(corte)}
        color={colorDe(resultado, color)}
        etiqueta="Corte del filtro del acorde"
        onPunto={
          resultado
            ? undefined
            : ({ corte: hz }) => {
                poner(hz)
                limpiar()
                empezar(hz)
              }
        }
      />
      <BotonBucle sonando={sonando} onClick={() => (bucle.current ? bucle.current.parar() : empezar())} />
    </div>
  )
}
