import { useCallback, useEffect, useRef, useState } from 'react'
import { soloCanales } from '../../audio/canales.js'
import { quitarCadenas, textoHz } from '../../audio/efectos.js'
import { latenciaAudio, pararProgramado, startAudio, tiempoAudio } from '../../audio/engine.js'
import { notaSostenida } from '../../audio/ondas.js'
import { acentoLeccion } from '../../content/index.js'
import { FALLAS, PARTES as TIEMPOS, bajoClic, conEnv, fallaIgualar, loopEnv, parteEn, textoEnv } from '../../theory/envolvente.js'
import { FALLAS_FM, conFm, loopFm } from '../../theory/fm.js'
import { RANGO_CORTE } from '../../theory/filtro.js'
import { FALLAS_MUEVE, FIRME, conCamino, textoCant } from '../../theory/mueve.js'
import { frecuencia } from '../../theory/notas.js'
import { claro, oscuro, tinta } from '../../ui/color.js'
import { Check } from '../../ui/Iconos.jsx'
import DibujoEnvolvente from '../DibujoEnvolvente.jsx'
import DibujoFiltro from '../DibujoFiltro.jsx'
import Perilla from '../Perilla.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const OIR_ZONA = 1000
const PARTES = { ...TIEMPOS, cant: 'Cantidad', corte: 'Corte' }
const textoParte = (k, v) => (k === 'cant' ? textoCant(v) : k === 'corte' ? textoHz(v) : textoEnv(k, v))

/**
 * Paso `envolvente` (S22 «La envolvente», P3.4): los puntos A, D y R sobre el dibujo, con una frase en bucle.
 *  - objetivo { tipo: 'dedo', instruccion, env, nota, corto, largo, tituloBien, mensaje } (L24 «El dedo en la tecla»): una tecla
 *    grande; un punto recorre el dibujo mientras se presiona. Listo con un toque corto y uno largo. No puntúa.
 *  - { tipo: 'explorar', instruccion, env, partes, frase, clic, zonas: [{ nombre, a: [de, a], d, s, r }], … }. No puntúa.
 *  - { tipo: 'igualar', instruccion, partes, frase, rondas: [{ env, inicial, partes, explicacion }] } (S7). PUNTÚA.
 *  - { tipo: 'arreglar', instruccion, falla: 'llega' | 'enciman' | 'pluck', env, partes, frase, beat, solucion, avisos, … }. PUNTÚA.
 * `frase` = una de FRASES (theory/envolvente.js); `clic` = un bajo de seno que truena sin ataque.
 *
 * Con `filtro: { corte, reso, vol, … }` (S23 «El camino del filtro», P3.5) la envolvente mueve el CORTE (theory/mueve.js): las partes
 * suman `cant` (octavas) y `corte` (una perilla). En `dedo` (L25 «La mano que abre el filtro») la curva del filtro se mueve encima.
 * Con `filtro.mueve` el filtro ya está puesto y lo que se arregla es el VOLUMEN, con un control «Volumen · Filtro» para ver los dos.
 *
 * Con `fm: { r, cant, vol }` (S23, P3.8) la envolvente mueve la CANTIDAD de una pareja de FM (theory/fm.js); `frase` = una de FRASES_FM.
 */
export default function EnvolventeEjercicio(props) {
  const Modo = { dedo: Dedo, explorar: Explorar, igualar: Igualar, arreglar: Arreglar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** La onda de un paso: la envolvente en el volumen o, con `filtro`, en el corte. */
const ondaCon = ({ filtro, clic, fm }, env) => {
  if (fm) return conFm(fm.r, fm.cant, { mueve: env, vol: fm.vol })
  if (!filtro) return clic ? bajoClic(env) : conEnv(env)
  const { mueve, vol = FIRME, ...resto } = filtro
  return conCamino(mueve ?? env, { ...resto, vol: mueve ? env : vol, corte: env.corte ?? filtro.corte })
}
const loopDe = ({ fm }, frase, onda, otra) => (fm ? loopFm : loopEnv)(frase, onda, otra)
/** Lo que el dibujo necesita para enseñar el camino del filtro o de la cantidad. */
const caminoDe = ({ filtro, fm }, env) => (fm ? { fm: fm.cant, vol: fm.vol } : filtro && !filtro.mueve ? { corte: env.corte ?? filtro.corte, vol: filtro.vol } : {})

const [CORTE_MIN, CORTE_MAX] = RANGO_CORTE
/** El corte de donde sale el filtro, en una perilla (como la del Sintetizador). */
function PerillaCorte({ corte, color, onCorte }) {
  return <Perilla id="corte" etiqueta="Corte" color={color} paso={0.01} valor={Math.log(corte / CORTE_MIN) / Math.log(CORTE_MAX / CORTE_MIN)} texto={textoHz(corte)} onCambio={onCorte && ((p) => onCorte(CORTE_MIN * (CORTE_MAX / CORTE_MIN) ** p))} />
}

/** El dibujo con lo que marcan sus partes. `oculto` = suena el original (sería la respuesta). */
function Panel({ env, mover = [], oculto = false, children, ...dibujo }) {
  return (
    <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
      <p className="flex flex-wrap justify-between gap-x-3 text-base font-semibold text-zinc-600">
        {mover.filter((k) => k !== 'corte').map((k) => (
          <span key={k} className="whitespace-nowrap">
            {PARTES[k]}{' '}
            <span className="font-dato font-medium text-zinc-900" data-valor={k}>
              {oculto ? '?' : textoParte(k, env[k])}
            </span>
          </span>
        ))}
      </p>
      <div className="relative">
        <DibujoEnvolvente env={env} {...dibujo} partes={mover} onEnv={oculto ? undefined : dibujo.onEnv} vivo={oculto ? undefined : dibujo.vivo} />
        {oculto && <span className="pointer-events-none absolute -inset-1 grid place-items-center rounded-xl bg-white text-xl font-bold text-zinc-600">Escucha el original</span>}
      </div>
      {children}
    </div>
  )
}

const dentro = (env, zona) => ['a', 'd', 's', 'r', 'cant'].every((k) => !zona[k] || (env[k] >= zona[k][0] && env[k] <= zona[k][1]))

function Dedo({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { env, nota = 'A3', corto = 0.3, largo = 1.3, filtro } = objetivo
  const nombres = objetivo.partes ?? TIEMPOS
  const color = acentoLeccion(leccionId)
  const [oidas, setOidas] = useState([])
  const [abajo, setAbajo] = useState(false)
  const [parte, setParte] = useState(null)
  const tecla = useRef(null) // { voz, desde, dura }
  const listo = oidas.length === 2

  const vivo = useCallback(() => {
    const k = tecla.current
    if (!k) return null
    return { x: Math.max(0, tiempoAudio() - latenciaAudio() - k.desde), dura: k.dura ?? Infinity }
  }, [])
  // En qué parte va, para encender su nombre.
  useEffect(() => {
    let reloj = 0
    const tic = () => {
      const v = vivo()
      setParte(v ? parteEn(env, v.x, v.dura) : null)
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [env, vivo])

  const presionar = () => {
    if (abajo) return
    startAudio()
    pararProgramado()
    quitarCadenas()
    soloCanales(null)
    tecla.current?.voz.soltar()
    tecla.current = { voz: notaSostenida(nota, ondaCon(objetivo, env)), desde: tiempoAudio(), dura: null }
    setAbajo(true)
  }
  const soltar = useCallback(() => {
    const k = tecla.current
    if (!k || k.dura !== null) return
    k.voz.soltar()
    k.dura = tiempoAudio() - k.desde
    setAbajo(false)
    const i = k.dura <= corto ? 0 : k.dura >= largo ? 1 : -1
    if (i >= 0) setOidas((o) => (o.includes(i) ? o : [...o, i]))
  }, [corto, largo])
  useEffect(() => () => tecla.current?.voz.soltar(), [])

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      flotante: true, // lo que falta lo dice la tecla: un aviso la taparía
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, objetivo, setAccion, siguiente])

  return (
    <div className="flex flex-col gap-3" data-dedo={listo ? 'listo' : 'jugando'} data-parte={parte ?? undefined}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        {filtro && <DibujoFiltro valores={ondaCon(objetivo, env)} mueve={env} vivo={vivo} hz={frecuencia(nota)} color={color} baja />}
        <ul className={`grid gap-1 ${filtro ? 'grid-cols-3' : 'grid-cols-4'}`} aria-label="Las partes">
          {Object.entries(nombres).map(([k, nombre]) => (
            <li
              key={k}
              className="grid min-h-9 place-items-center rounded-xl text-base font-semibold transition-colors duration-100"
              style={parte === k ? { background: oscuro(color), color: 'var(--color-blanco)' } : { color: 'var(--color-zinc-600)' }}
            >
              {nombre}
            </li>
          ))}
        </ul>
        <DibujoEnvolvente env={env} color={color} vivo={vivo} {...caminoDe(objetivo, env)} />
      </div>
      <button
        type="button"
        data-tecla-grande
        aria-pressed={abajo}
        className="flex h-19 w-full touch-none select-none flex-col items-center justify-center gap-1 rounded-3xl border-2 text-xl font-bold transition-[transform,background-color] duration-100"
        style={{ background: abajo ? claro(color) : 'var(--color-white)', borderColor: abajo ? tinta(color) : 'var(--color-zinc-300)', color: abajo ? tinta(color) : 'var(--color-zinc-800)', transform: abajo ? 'translateY(3px)' : undefined, WebkitTouchCallout: 'none' }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          presionar()
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onBlur={soltar}
        onKeyDown={(e) => {
          if (e.key !== ' ') return
          e.preventDefault()
          if (!e.repeat) presionar()
        }}
        onKeyUp={(e) => e.key === ' ' && soltar()}
      >
        {abajo ? (oidas.includes(0) ? 'Aguanta…' : 'Suéltala') : listo ? 'Otra vez' : oidas.includes(0) ? 'Ahora déjala abajo' : oidas.includes(1) ? 'Ahora, un toque corto' : 'Toca y suelta'}
        <span className="flex gap-4 text-base font-semibold">
          {['Corto', 'Largo'].map((x, i) => (
            <span key={x} data-zona-efecto={x} data-oida={oidas.includes(i) || undefined} className={`flex items-center gap-1.5 ${oidas.includes(i) ? 'text-bien-tinta' : 'text-zinc-600'}`}>
              <span className={`grid size-5 place-items-center rounded-full border-2 ${oidas.includes(i) ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-300'}`}>{oidas.includes(i) && <Check className="size-3.5" />}</span>
              {x}
            </span>
          ))}
        </span>
      </button>
    </div>
  )
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas, partes, frase = 'linea' } = objetivo
  const color = acentoLeccion(leccionId)
  const [env, setEnv] = useState(objetivo.env)
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(zonas.map(() => 0))
  const ondaDe = (e) => ondaCon(objetivo, e)
  const { sonando, alternar, empezar, vivo } = useBucleOnda((onda) => loopDe(objetivo, frase, onda), ondaDe(env), (dt) =>
    zonas.forEach((z, i) => {
      if (!dentro(env, z)) return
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
  return (
    <div className="flex flex-col gap-4" data-env-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Panel
        env={env}
        mover={partes}
        color={color}
        vivo={vivo}
        {...caminoDe(objetivo, env)}
        onEnv={(n) => {
          const nuevo = { ...env, ...n }
          setEnv(nuevo)
          empezar(ondaDe(nuevo))
        }}
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const COMO_ES = {
  cMas: ['El original se abre más.', 'Más cantidad: sube el punto.'],
  cMenos: ['El original se abre menos.', 'Menos cantidad: baja el punto.'],
  aPega: ['El original pega más rápido.', 'Menos ataque: el punto, a la izquierda.'],
  aEntra: ['El original entra más despacio.', 'Más ataque: el punto, a la derecha.'],
  dRapido: ['El original se apaga más rápido.', 'Menos decay: el punto, a la izquierda.'],
  dLento: ['El original se apaga más despacio.', 'Más decay: el punto, a la derecha.'],
  sBajo: ['El original se queda más abajo.', 'Menos sustain: baja el punto.'],
  sAlto: ['El original se queda más arriba.', 'Más sustain: sube el punto.'],
  rCorto: ['El original se corta antes.', 'Menos release: el punto, a la izquierda.'],
  rLargo: ['El original se queda sonando más.', 'Más release: el punto, a la derecha.'],
}

function Igualar({ paso, leccionId, ...visor }) {
  const { rondas, instruccion, frase = 'linea' } = paso.objetivo
  const ondaDe = (e) => ondaCon(paso.objetivo, e)
  const color = acentoLeccion(leccionId)
  const inicio = (x) => ({ ...x.env, ...x.inicial })
  const [tuyo, setTuyo] = useState(() => inicio(rondas[0]))
  const [original, setOriginal] = useState(true)
  const [oidos, setOidos] = useState({ original: false, tuyo: false })
  const tiempo = useRef(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oidos.original && oidos.tuyo,
    ayuda: oidos.original ? 'Ahora escucha el tuyo' : 'Escucha el original',
    falla: (x) => fallaIgualar(tuyo, x.env, x.partes),
    aviso: (f) => COMO_ES[f],
    respuesta: (res, x) => [`${res === 'bien' ? '¡Igual! ' : ''}Era ${x.partes.map((k) => `${PARTES[k].toLowerCase()} ${textoParte(k, x.env[k])}`).join(' y ')}.`, x.explicacion],
    resolver: (x) => setTuyo(x.env),
    pasar: (x) => {
      setTuyo(inicio(x))
      setOriginal(true)
      setOidos({ original: false, tuyo: false })
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const { sonando, alternar, empezar, vivo } = useBucleOnda((onda) => loopEnv(frase, onda), ondaDe(suenaOriginal ? ronda.env : tuyo), (dt) => {
    tiempo.current += dt
    if (tiempo.current < 1000) return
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
          empezar(ondaDe(si ? ronda.env : tuyo))
        }}
      />
      <Panel
        env={tuyo}
        mover={ronda.partes}
        oculto={suenaOriginal}
        color={colorDe(resultado, color)}
        vivo={vivo}
        {...caminoDe(paso.objetivo, tuyo)}
        onEnv={
          resultado
            ? undefined
            : (n) => {
                setTuyo((t) => ({ ...t, ...n }))
                limpiar()
              }
        }
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const UNA_RONDA = [{}]

function Arreglar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const { partes, frase, beat = false, avisos, filtro } = objetivo
  const color = acentoLeccion(leccionId)
  const [env, setEnv] = useState(objetivo.env)
  const [suyo, setSuyo] = useState(null) // lo del usuario, detrás de la respuesta en rojo
  const [oido, setOido] = useState(false)
  const [ver, setVer] = useState('filtro') // con `filtro.mueve`: cuál de las dos envolventes se ve
  const tiempo = useRef(0)
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchalo',
    falla: () => ({ ...FALLAS, ...FALLAS_MUEVE, ...FALLAS_FM })[objetivo.falla](env, filtro),
    aviso: (f) => avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setSuyo(env)
      setEnv({ ...env, ...objetivo.solucion })
      setVer('volumen')
    },
  })
  const { sonando, alternar, empezar, vivo } = useBucleOnda((onda) => loopDe(objetivo, frase, onda, { beat }), ondaCon(objetivo, env), (dt) => {
    tiempo.current += dt
    if (tiempo.current > 1500) setOido(true)
  })
  const mover = (n) => {
    const nuevo = { ...env, ...n }
    setEnv(nuevo)
    limpiar()
    empezar(ondaCon(objetivo, nuevo))
  }
  const enFiltro = filtro?.mueve && ver === 'filtro'
  return (
    <div className="flex flex-col gap-4" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      {filtro?.mueve && (
        <Segmentado
          nombre="Qué mueve la envolvente"
          opciones={[
            ['volumen', 'Volumen', 'volumen'],
            ['filtro', 'Filtro', 'filtro'],
          ]}
          elegido={ver}
          onElegir={setVer}
        />
      )}
      {enFiltro ? (
        <Panel env={filtro.mueve} corte={filtro.corte} vol={env} color={color} vivo={vivo} />
      ) : (
        <Panel env={env} mover={partes} otra={suyo} color={colorDe(resultado, color)} vivo={vivo} {...caminoDe(objetivo, env)} onEnv={resultado ? undefined : mover}>
          {partes.includes('corte') && <PerillaCorte corte={env.corte} color={colorDe(resultado, color)} onCorte={resultado ? undefined : (corte) => mover({ corte })} />}
        </Panel>
      )}
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
