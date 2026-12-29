import { MotionContext, PresenceContext, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { claro, oscuro, tinta } from '../ui/color.js'
import { Candado, Check, Oreja } from '../ui/Iconos.jsx'
import Silueta from './Silueta.jsx'
import { dibujoOnda } from '../theory/ondas.js'

/**
 * VISTA PREVIA de un ejercicio (pestaña Entrenar; pedido del usuario: «una pequeña preview de cómo se juega»): una
 * escena mínima que se repite en bucle: lo que suena (celeste), el dedo que responde (círculo que se hunde) y el
 * acierto (verde con ✓). Solo se mueve mientras está en pantalla; con «reducir movimiento» o `quieta` se queda en el
 * último cuadro (la respuesta ya puesta). Solo opacidad y transform.
 */

/** Segundos por vuelta. */
const VUELTA = 4.2
/** Cuadro que se ve quieto (fracción de la vuelta). */
const QUIETO = 0.84

/**
 * Props de motion para algo que se ve entre `de` y `hasta` (fracciones de la vuelta). Con `pop`, entra creciendo.
 * Quieto: visible si lo está en el cuadro QUIETO.
 */
function fase(activo, de, hasta = 0.9, { pop = false, escala = 0.6 } = {}) {
  if (!activo) {
    const visto = de <= QUIETO && hasta > QUIETO
    return { initial: false, animate: { opacity: visto ? 1 : 0, scale: 1 }, transition: { duration: 0 } }
  }
  const sube = Math.min(de + 0.05, hasta)
  const baja = Math.min(hasta + 0.05, 0.99)
  return {
    initial: { opacity: 0 },
    animate: { opacity: [0, 0, 1, 1, 0, 0], ...(pop ? { scale: [escala, escala, 1, 1, 1, escala] } : {}) },
    transition: { duration: VUELTA, times: [0, de, sube, hasta, baja, 1], repeat: Infinity, ease: 'easeOut' },
  }
}

/** El dedo que toca: círculo que aparece, se hunde un instante y se va. */
function Dedo({ activo, en, className = '' }) {
  const props = activo
    ? {
        initial: { opacity: 0 },
        animate: { opacity: [0, 0, 0.9, 0.9, 0, 0], scale: [1.5, 1.5, 1, 0.82, 0.82, 1.5] },
        transition: { duration: VUELTA, times: [0, Math.max(0.01, en - 0.07), en - 0.02, en + 0.03, en + 0.09, 1], repeat: Infinity, ease: 'easeOut' },
      }
    : { initial: false, animate: { opacity: 0 } }
  return (
    <motion.span
      aria-hidden
      data-dedo
      className={`pointer-events-none absolute z-10 size-7 rounded-full border-[3px] border-blanco bg-zinc-900/35 shadow-[0_2px_8px_rgb(0_0_0/0.25)] ${className}`}
      {...props}
    />
  )
}

/** Capa verde con ✓ (acierto) sobre una pieza, desde `de`. */
function Acierto({ activo, de, redondo = 'rounded-xl', chico = false, children = null }) {
  return (
    <motion.span aria-hidden className={`absolute inset-0 flex items-center justify-center gap-1.5 bg-bien-relleno text-blanco ${redondo}`} {...fase(activo, de, 0.9)}>
      <Check className={children ? 'size-4 shrink-0' : chico ? 'size-3' : 'size-5'} />
      {children}
    </motion.span>
  )
}

/** Capa de oro: lo que se tocó y no era (como en los entrenadores: oro = fíjate). */
function Fallo({ activo, de, redondo = 'rounded-xl', solido = false, children = null }) {
  return (
    <motion.span
      aria-hidden
      className={`absolute inset-0 flex items-center justify-center ${solido ? 'bg-fijate' : 'border-2 border-fijate bg-fijate-suave text-fijate-tinta'} ${redondo}`}
      {...fase(activo, de, 0.9)}
    >
      {children}
    </motion.span>
  )
}

/** Tras un fallo, la respuesta buena se marca en verde suave (borde verde y ✓), como en los entrenadores. */
function Correcta({ activo, de, redondo = 'rounded-xl', children = null }) {
  return (
    <motion.span aria-hidden className={`absolute inset-0 flex items-center justify-center gap-1.5 border-2 border-bien bg-bien-suave text-bien-tinta ${redondo}`} {...fase(activo, de, 0.9)}>
      <Check className="size-4 shrink-0" />
      {children}
    </motion.span>
  )
}

/**
 * Azar de una vuelta (pedido del usuario: «que el tiempo de respuesta sea variado y que a veces se equivoquen»): cada
 * escena se monta de nuevo en cada vuelta y aquí sortea cuánto tarda en responder (`retraso`, fracción de la vuelta) y
 * si esta vez falla (`falla`, ~1 de cada 4). `k` sirve para elegir qué falla. Quieta: sin retraso ni fallo.
 */
function useAzar(activo, prob = 0.25) {
  const [a] = useState(() => ({ r: Math.random(), f: Math.random(), k: Math.random() }))
  if (!activo) return { retraso: 0, falla: false, k: 0 }
  return { retraso: (a.r - 0.5) * 0.2, falla: a.f < prob, k: a.k }
}

/** Capa celeste: «suena». */
function Suena({ activo, de, hasta, redondo = 'rounded-lg' }) {
  return <motion.span aria-hidden className={`absolute inset-0 bg-sky-500 ${redondo}`} {...fase(activo, de, hasta)} />
}

export default function VistaPrevia({ tipo, acento, quieta = false }) {
  const ref = useRef(null)
  const enVista = useInView(ref, { margin: '-8% 0px' })
  const reducir = useReducedMotion()
  const activo = !quieta && enVista && !reducir
  const Escena = ESCENAS[tipo]
  // Un ejemplo distinto en cada vuelta (pedido del usuario: «ejemplos variados»). La escena se vuelve a montar con
  // `key`, así su animación empieza de cero junto con el ejemplo nuevo (el cambio cae cuando todo está apagado).
  const [vuelta, setVuelta] = useState(0)
  useEffect(() => {
    if (!activo) return
    const t = setInterval(() => setVuelta((v) => v + 1), VUELTA * 1000)
    return () => clearInterval(t)
  }, [activo])
  return (
    <div
      ref={ref}
      aria-hidden
      data-vista-previa={tipo}
      data-animada={activo ? 'si' : 'no'}
      data-vuelta={vuelta}
      className="relative h-36 overflow-hidden rounded-[1.25rem] p-3"
      style={{ backgroundColor: claro(acento) }}
    >
      {/* Contextos limpios: la escena que se monta de nuevo en cada vuelta no hereda las variantes de la lista ni el
          `initial={false}` de la página (con ellos, motion no arrancaba sus animaciones al volver a montarla). */}
      <PresenceContext.Provider value={null}>
        <MotionContext.Provider value={SIN_VARIANTES}>
          {Escena && <Escena key={vuelta} activo={activo} acento={acento} n={vuelta} />}
        </MotionContext.Provider>
      </PresenceContext.Provider>
    </div>
  )
}

const SIN_VARIANTES = {}

/** El ejemplo `n` de una lista (da la vuelta). */
const cual = (lista, n) => lista[n % lista.length]

// ---------------------------------------------------------------------------
// Escenas
// ---------------------------------------------------------------------------

/** Dos respuestas apiladas; la `bien` se toca en `en` y se pone verde. */
function Respuestas({ activo, opciones, bien, en, titulo = false, falla = false, k = 0 }) {
  const tres = opciones.length > 2
  const otras = opciones.map((_, i) => i).filter((i) => i !== bien)
  const toca = falla ? otras[Math.floor(k * otras.length)] : bien
  return (
    <div className={`flex w-[42%] shrink-0 flex-col justify-center ${tres ? 'gap-1.5' : 'gap-2'}`}>
      {opciones.map((o, i) => (
        <span
          key={o}
          className={`relative grid place-items-center rounded-xl border-2 border-zinc-200 bg-white text-zinc-800 ${tres ? 'h-9' : 'h-11'} ${
            titulo ? 'font-titulo text-lg font-extrabold' : 'font-dato text-base font-medium'
          }`}
        >
          {o}
          {i === toca && toca === bien && (
            <Acierto activo={activo} de={en + 0.04} redondo="rounded-[0.6rem]">
              {o}
            </Acierto>
          )}
          {i === toca && toca !== bien && (
            <Fallo activo={activo} de={en + 0.04} redondo="rounded-[0.6rem]">
              {o}
            </Fallo>
          )}
          {i === bien && toca !== bien && (
            <Correcta activo={activo} de={en + 0.14} redondo="rounded-[0.6rem]">
              {o}
            </Correcta>
          )}
          {i === toca && <Dedo activo={activo} en={en} className="left-1/2 top-1/2 -ml-3.5 -mt-3.5" />}
        </span>
      ))}
    </div>
  )
}

/** Intervalos: suenan dos notas, una tras otra, en el piano; se elige su distancia. Una distinta en cada vuelta. */
const INTERVALOS = [
  { notas: [0, 7], opciones: ['3.ª M', '5.ª J'], bien: 1 },
  { notas: [2, 4], opciones: ['2.ª M', '6.ª m'], bien: 0 },
  { notas: [4, 9], opciones: ['3.ª m', '4.ª J'], bien: 1 },
  { notas: [9, 12], opciones: ['3.ª m', '7.ª M'], bien: 0 },
  { notas: [2, 11], opciones: ['4.ª J', '6.ª M'], bien: 1 },
  { notas: [7, 0], opciones: ['5.ª J', '2.ª m'], bien: 0 },
  { notas: [0, 12], opciones: ['5.ª J', '8.ª J'], bien: 1 },
]

function Intervalos({ activo, n }) {
  const v = cual(INTERVALOS, n)
  const { retraso, falla, k } = useAzar(activo)
  return (
    <ConPiano
      activo={activo}
      suenan={[
        { st: v.notas[0], de: 0.06, hasta: 0.2 },
        { st: v.notas[1], de: 0.24, hasta: 0.4 },
      ]}
    >
      <Respuestas activo={activo} opciones={v.opciones} bien={v.bien} en={0.5 + retraso} falla={falla} k={k} />
    </ConPiano>
  )
}

/**
 * Mini piano (pedido del usuario: las previas de Intervalos, Acordes, Funciones y Oído absoluto con el MISMO piano):
 * siempre 10 teclas blancas desde Do (Do a Mi de la octava de arriba) y del mismo tamaño. `suenan` = semitonos (0 = Do)
 * que se encienden en celeste, cada uno con `{ st, de, hasta }` o todos juntos (números, con `de` y `hasta`);
 * `tocada` = la tecla que toca el dedo en `en` y se pone verde.
 */
const BLANCAS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16]
const NEGRAS = [1, 3, 6, 8, 10, 13, 15]
function MiniPiano({ activo, suenan = [], de = 0.06, hasta = 0.4, tocada = null, correcta = tocada, en = 0.56, toques = [] }) {
  const blancas = BLANCAS.length
  const ultima = BLANCAS[blancas - 1]
  const ancho = 100 / blancas
  const luces = suenan.map((x) => (typeof x === 'number' ? { st: x, de, hasta } : x))
  const capas = (st, negra) => (
    <>
      {luces
        .filter((l) => l.st === st)
        .map((l, k) => (
          <Suena key={k} activo={activo} de={l.de} hasta={l.hasta} redondo="rounded-b-md" />
        ))}
      {tocada === st && tocada === correcta && <Acierto activo={activo} de={en + 0.04} redondo="rounded-b-md" chico={negra} />}
      {tocada === st && tocada !== correcta && <Fallo activo={activo} de={en + 0.04} redondo="rounded-b-md" solido />}
      {correcta === st && tocada !== correcta && <Acierto activo={activo} de={en + 0.14} redondo="rounded-b-md" chico={negra} />}
      {tocada === st && <Dedo activo={activo} en={en} className={`left-1/2 -ml-3.5 ${negra ? 'bottom-1' : 'bottom-2'}`} />}
      {/* `toques` («Toca el acorde»): varias teclas, una tras otra, cada una se queda en verde (o en oro si no era). */}
      {toques
        .filter((t) => t.st === st)
        .map((t) => (
          <span key={t.en}>
            {t.mal ? <Fallo activo={activo} de={t.en + 0.04} redondo="rounded-b-md" solido /> : <Acierto activo={activo} de={t.en + 0.04} redondo="rounded-b-md" chico={negra} />}
            <Dedo activo={activo} en={t.en} className={`left-1/2 -ml-3.5 ${negra ? 'bottom-1' : 'bottom-2'}`} />
          </span>
        ))}
    </>
  )
  return (
    <div className="tema-claro relative h-full flex-1 overflow-hidden rounded-xl border-2 border-zinc-300 bg-white" data-mini-piano>
      <div className="flex h-full">
        {BLANCAS.slice(0, blancas).map((st) => (
          <span key={st} data-tecla={st} className="relative h-full flex-1 border-r border-zinc-200 last:border-r-0">
            {capas(st, false)}
          </span>
        ))}
      </div>
      {NEGRAS.filter((st) => st < ultima).map((st) => {
        const abajo = BLANCAS.indexOf(st - 1)
        return (
          <span
            key={st}
            data-tecla={st}
            className="absolute top-0 h-[58%] rounded-b-md bg-zinc-800"
            style={{ left: `${(abajo + 1) * ancho - ancho * 0.31}%`, width: `${ancho * 0.62}%` }}
          >
            {capas(st, true)}
          </span>
        )
      })}
    </div>
  )
}

/** El formato de las escenas con piano: el piano a la izquierda (siempre igual) y, a la derecha, lo que se responde. */
function ConPiano({ activo, suenan, de, hasta, tocada, correcta, en, children }) {
  return (
    <div className="flex h-full gap-3">
      <MiniPiano activo={activo} suenan={suenan} de={de} hasta={hasta} tocada={tocada} correcta={correcta} en={en} />
      {children}
    </div>
  )
}

/** Acordes: suenan tres teclas a la vez y se elige mayor o menor. Un acorde distinto en cada vuelta. */
const ACORDES = [
  { notas: [0, 4, 7], bien: 0 }, // C
  { notas: [2, 5, 9], bien: 1 }, // Dm
  { notas: [5, 9, 12], bien: 0 }, // F
  { notas: [4, 7, 11], bien: 1 }, // Em
  { notas: [2, 6, 9], bien: 0 }, // D
  { notas: [0, 3, 7], bien: 1 }, // Cm
  { notas: [4, 8, 11], bien: 0 }, // E
  { notas: [9, 12, 16], bien: 1 }, // Am
]

function Acordes({ activo, n }) {
  const v = cual(ACORDES, n)
  const { retraso, falla, k } = useAzar(activo)
  return (
    <ConPiano activo={activo} suenan={v.notas} de={0.08} hasta={0.42}>
      <Respuestas activo={activo} opciones={['Mayor', 'Menor']} bien={v.bien} en={0.5 + retraso} falla={falla} k={k} />
    </ConPiano>
  )
}

/**
 * Toca el acorde: el acorde escrito a la derecha y en el piano se tocan sus notas una tras otra (cada una se queda en
 * verde); a veces una tecla que no está (en oro). Uno distinto en cada vuelta.
 */
const TOCAR = [
  { simbolo: 'C', notas: [0, 4, 7] },
  { simbolo: 'Fm', notas: [5, 8, 12] },
  { simbolo: 'A♯', notas: [10, 14, 5] },
  { simbolo: 'G♯m', notas: [8, 11, 15] },
  { simbolo: 'Dm7', notas: [2, 5, 9, 12] },
  { simbolo: 'Cmaj7', notas: [0, 4, 7, 11] },
  { simbolo: 'E°', notas: [4, 7, 10] },
  { simbolo: 'G7', notas: [7, 11, 14, 5] },
]

function Tocar({ activo, acento, n }) {
  const v = cual(TOCAR, n)
  const { retraso, falla, k } = useAzar(activo)
  const paso = 0.13
  const desde = 0.18 + retraso / 2
  // Al fallar, la última tecla se va un semitono (una que no está en el acorde).
  const malo = falla ? v.notas.length - 1 - Math.floor(k * 2) : -1
  const toques = v.notas.map((st, i) => {
    const otra = Math.min(16, st + 1)
    return i === malo && !v.notas.includes(otra) ? { st: otra, en: desde + i * paso, mal: true } : { st, en: desde + i * paso }
  })
  const fin = toques.findIndex((t) => t.mal)
  const vistos = fin >= 0 ? toques.slice(0, fin + 1) : toques
  const listo = desde + (vistos.length - 1) * paso + 0.08
  return (
    <div className="flex h-full gap-3">
      <MiniPiano activo={activo} toques={vistos} />
      <div className="relative grid w-[38%] shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-zinc-200 bg-white">
        <span className="font-titulo text-4xl font-extrabold tracking-tight" style={{ color: tinta(acento) }}>
          {v.simbolo}
        </span>
        {fin >= 0 ? (
          <Fallo activo={activo} de={listo} redondo="rounded-[0.6rem]">
            <span className="font-titulo text-4xl font-extrabold tracking-tight">{v.simbolo}</span>
          </Fallo>
        ) : (
          <Correcta activo={activo} de={listo} redondo="rounded-[0.6rem]">
            <span className="font-titulo text-4xl font-extrabold tracking-tight">{v.simbolo}</span>
          </Correcta>
        )}
      </div>
    </div>
  )
}

/** Funciones (en Do mayor): suena primero Do (la casa) y luego un acorde; se elige si es T, S o D. Uno por vuelta. */
const FUNCIONES = [
  { notas: [7, 11, 14], bien: 2 }, // G → D
  { notas: [5, 9, 12], bien: 1 }, // F → S
  { notas: [9, 12, 16], bien: 0 }, // Am → T
  { notas: [2, 5, 9], bien: 1 }, // Dm → S
  { notas: [4, 7, 11], bien: 0 }, // Em → T
  { notas: [11, 14, 5], bien: 2 }, // B° → D
]
const CASA = [0, 4, 7]

function Funciones({ activo, n }) {
  const v = cual(FUNCIONES, n)
  const { retraso, falla, k } = useAzar(activo)
  return (
    <ConPiano
      activo={activo}
      suenan={[...CASA.map((st) => ({ st, de: 0.04, hasta: 0.18 })), ...v.notas.map((st) => ({ st, de: 0.24, hasta: 0.42 }))]}
    >
      <Respuestas activo={activo} opciones={['T', 'S', 'D']} bien={v.bien} en={0.52 + retraso} falla={falla} k={k} titulo />
    </ConPiano>
  )
}

/**
 * Frecuencias: el espectro suena parejo y luego una banda sube (la barra crece); se toca cuál fue, de graves a
 * agudos. Una banda distinta en cada vuelta.
 */
const FRECUENCIAS = [2, 0, 1, 2, 1, 0]
const TRES_BANDAS = [
  { nombre: 'Graves', color: '#5b3fb0' },
  { nombre: 'Medios', color: '#d0464f' },
  { nombre: 'Agudos', color: '#e0703a' },
]

function Frecuencias({ activo, n }) {
  const bien = cual(FRECUENCIAS, n)
  const { retraso, falla, k } = useAzar(activo)
  return (
    <div className="flex h-full items-stretch gap-3">
      <div className="relative flex flex-1 items-end justify-center gap-2 rounded-xl bg-white px-3 pb-2 pt-3">
        {TRES_BANDAS.map((b, i) => (
          <span key={b.nombre} className="relative flex h-full flex-1 items-end">
            <motion.span
              className="w-full origin-bottom rounded-md"
              style={{ background: b.color, height: '88%' }}
              initial={false}
              animate={
                activo
                  ? { scaleY: i === bien ? [0.4, 0.4, 0.4, 1, 1, 0.4] : 0.4 }
                  : { scaleY: i === bien ? 1 : 0.4 }
              }
              transition={activo ? { duration: VUELTA, times: [0, 0.04, 0.22, 0.28, 0.9, 0.98], repeat: Infinity, ease: 'easeOut' } : { duration: 0 }}
            />
          </span>
        ))}
        <Suena activo={activo} de={0.04} hasta={0.44} redondo="rounded-xl opacity-15" />
      </div>
      <Respuestas activo={activo} opciones={TRES_BANDAS.map((b) => b.nombre)} bien={bien} en={0.56 + retraso} falla={falla} k={k} />
    </div>
  )
}

/** Oído absoluto: suena una nota (oreja que late) y se toca su tecla; luego sale su nombre. Una nota por vuelta. */
const ABSOLUTO = [9, 2, 6, 11, 4, 13, 7, 10, 16, 3, 0, 8, 14, 5, 1]
const NOMBRES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si']

function Absoluto({ activo, acento, n }) {
  const nota = cual(ABSOLUTO, n)
  const { retraso, falla, k } = useAzar(activo)
  // Al fallar, toca una tecla cercana (1 o 2 semitonos arriba o abajo, dentro del piano).
  const salto = [-2, -1, 1, 2][Math.floor(k * 4)]
  const tocada = falla ? Math.min(16, Math.max(0, nota + salto)) : nota
  const en = 0.5 + retraso
  const late = activo
    ? { animate: { scale: [1, 1, 1.18, 1, 1.18, 1, 1] }, transition: { duration: VUELTA, times: [0, 0.05, 0.12, 0.19, 0.26, 0.33, 1], repeat: Infinity } }
    : { animate: { scale: 1 } }
  return (
    <ConPiano activo={activo} tocada={tocada} correcta={nota} en={en}>
      <div className="flex w-[42%] shrink-0 flex-col items-center justify-center gap-2">
        <motion.span className="grid size-14 place-items-center rounded-full text-blanco" style={{ backgroundColor: oscuro(acento) }} {...late}>
          <Oreja className="size-8" />
        </motion.span>
        <motion.span className="font-titulo text-lg font-extrabold text-bien-tinta" {...fase(activo, en + 0.14, 0.9, { pop: true })}>
          {NOMBRES[nota % 12]}
        </motion.span>
      </div>
    </ConPiano>
  )
}

const CUENTA = ['1', 'y', '2', 'y', '3', 'y', '4', 'y']

/** Seguir: la cuenta avanza (celeste) y se tocan los golpes con aro (verde); el pad se ilumina con cada toque. */
const SEGUIR = [
  [0, 3, 4, 6],
  [0, 2, 4, 6],
  [0, 3, 6],
  [1, 2, 5, 7],
  [0, 4, 5, 7],
  [0, 1, 4, 6],
  [2, 3, 6, 7],
  [0, 2, 3, 5, 6],
]

function Seguir({ activo, acento, n }) {
  const golpes = cual(SEGUIR, n)
  const { retraso, falla, k } = useAzar(activo, 0.35)
  // El tempo cambia un poco en cada vuelta y, a veces, un golpe sale a destiempo (oro, como «casi» en el entrenador).
  const paso = 0.075 + (retraso + 0.1) * 0.1
  const t = (i) => 0.06 + i * paso
  const tarde = falla ? golpes[Math.floor(k * golpes.length)] : null
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="grid grid-cols-8 gap-1">
        {CUENTA.map((c, i) => (
          <span
            key={i}
            className={`relative grid h-9 place-items-center rounded-lg border-2 bg-white font-dato font-medium ${i % 2 ? 'text-sm text-zinc-500' : 'text-base text-zinc-800'}`}
            style={{ borderColor: golpes.includes(i) ? oscuro(acento) : 'var(--color-zinc-200)' }}
          >
            <Suena activo={activo} de={t(i)} hasta={t(i) + 0.075} />
            <span className="relative">{c}</span>
            {golpes.includes(i) && i !== tarde && <Acierto activo={activo} de={t(i) + 0.03} redondo="rounded-md" />}
            {i === tarde && <Fallo activo={activo} de={t(i) + 0.05} redondo="rounded-md" solido />}
          </span>
        ))}
      </div>
      <Pad activo={activo} acento={acento} toques={golpes.map((i) => t(i) + (i === tarde ? 0.045 : 0.02))} />
    </div>
  )
}

/** Pad de goma pequeño (marco oscuro), que se ilumina en cada toque, con el dedo encima. */
function Pad({ activo, acento, toques, children }) {
  return (
    <div className="relative flex-1 rounded-2xl p-1.5" style={{ backgroundColor: '#17181f' }}>
      <div className="relative grid h-full place-items-center overflow-hidden rounded-xl" style={{ background: 'radial-gradient(circle at 50% 35%, #f1eee8, #d5d0c6)', color: '#2b2c34' }}>
        {toques.map((en, k) => (
          <motion.span key={k} className="absolute inset-0" style={{ background: `radial-gradient(circle, color-mix(in oklab, ${acento} 60%, transparent), transparent 75%)` }} {...fase(activo, en, en + 0.04)} />
        ))}
        {children}
      </div>
      {toques.map((en, k) => (
        <Dedo key={k} activo={activo} en={en} className="left-1/2 top-1/2 -ml-3.5 -mt-3.5" />
      ))}
    </div>
  )
}

/** Eco: arriba suena un compás (celeste); abajo lo repites (verde). */
const ECO = [
  [0, 1, 3],
  [0, 2, 3],
  [0, 2],
  [1, 3],
  [0, 1, 2],
  [0, 3],
  [1, 2, 3],
  [0, 1, 2, 3],
]

function Eco({ activo, acento, n }) {
  const golpes = cual(ECO, n)
  const { retraso, falla, k } = useAzar(activo, 0.35)
  // A veces se olvida un golpe al repetirlo (casilla con borde de oro, como «falta» en el entrenador).
  const olvida = falla ? golpes[Math.floor(k * golpes.length)] : null
  const tuyo = 0.48 + retraso * 0.6
  const fila = (etiqueta, desde, bien) => (
    <div className="flex items-center gap-2">
      <span className="grid w-9 shrink-0 place-items-center" style={{ color: tinta(acento) }}>
        {etiqueta}
      </span>
      <div className="grid flex-1 grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="relative grid h-9 place-items-center rounded-lg border-2 bg-white font-dato text-base font-medium text-zinc-800"
            style={{ borderColor: golpes.includes(i) ? oscuro(acento) : 'var(--color-zinc-200)' }}
          >
            {!bien && golpes.includes(i) && <Suena activo={activo} de={desde + i * 0.09} hasta={desde + i * 0.09 + 0.07} />}
            <span className="relative">{i + 1}</span>
            {bien && i === olvida && <Fallo activo={activo} de={desde + i * 0.09} redondo="rounded-md" />}
            {bien && golpes.includes(i) && i !== olvida && (
              <>
                <Acierto activo={activo} de={desde + i * 0.09} redondo="rounded-md" />
                <Dedo activo={activo} en={desde + i * 0.09 - 0.01} className="left-1/2 top-1/2 -ml-3.5 -mt-3.5" />
              </>
            )}
          </span>
        ))}
      </div>
    </div>
  )
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      {fila(<Oreja className="size-6" />, 0.06, false)}
      {fila(<span className="font-juego text-base uppercase">Tú</span>, tuyo, true)}
    </div>
  )
}

/** Cuaderno: cuatro versos y su rima se pinta. Un esquema distinto en cada vuelta (ABAB, AABB, ABBA). */
const CUADERNOS = [
  [['noche', 1], ['calle', 2], ['coche', 1], ['valle', 2]],
  [['luna', 1], ['cuna', 1], ['mar', 2], ['lugar', 2]],
  [['cielo', 1], ['fuego', 2], ['juego', 2], ['suelo', 1]],
  [['barrio', 1], ['esquina', 2], ['diario', 1], ['camina', 2]],
  [['ciudad', 1], ['verdad', 1], ['ayer', 2], ['volver', 2]],
  [['camino', 1], ['olvido', 2], ['destino', 1], ['latido', 2]],
]
const ANCHOS = ['w-[46%]', 'w-[34%]', 'w-[40%]', 'w-[30%]']

function Cuaderno({ activo, n }) {
  const versos = cual(CUADERNOS, n).map(([palabra, rima], i) => ({ ancho: ANCHOS[(i + n) % ANCHOS.length], palabra, rima }))
  const { retraso } = useAzar(activo)
  const cada = 0.14 + retraso * 0.25
  return (
    <div className="flex h-full flex-col justify-center gap-1.5 rounded-xl bg-white px-3">
      {versos.map((v, i) => {
        const de = 0.12 + i * cada
        return (
          <div key={i} className="flex h-6 items-center gap-2">
            <span className={`h-2 rounded-full bg-zinc-200 ${v.ancho}`} />
            <span className="relative rounded-md px-1 text-base font-semibold leading-6 text-zinc-800">
              <motion.span aria-hidden className="absolute inset-0 rounded-md" style={{ backgroundColor: `var(--color-rima-${v.rima}-suave)` }} {...fase(activo, de, 0.9)} />
              <span className="relative">{v.palabra}</span>
            </span>
            <motion.span
              className="ml-auto font-dato text-base font-medium"
              style={{ color: `var(--color-rima-${v.rima}-tinta)` }}
              {...fase(activo, de + 0.03, 0.9, { pop: true })}
            >
              {v.rima === 1 ? 'A' : 'B'}
            </motion.span>
          </div>
        )
      })}
    </div>
  )
}

/** Vocabulario: una palabra y dos significados; se toca el bueno. Una palabra distinta en cada vuelta (del vocabulario). */
const VOCABULARIO = [
  { palabra: 'Madrugada', opciones: ['Primeras horas del día', 'Una calle sin salida'], bien: 0 },
  { palabra: 'Esquina', opciones: ['Dinero suelto', 'Donde se juntan dos calles'], bien: 1 },
  { palabra: 'Anhelo', opciones: ['Deseo muy fuerte de algo', 'Sombra débil'], bien: 0 },
  { palabra: 'Feria', opciones: ['Oscuridad profunda', 'Dinero suelto, el cambio'], bien: 1 },
  { palabra: 'Penumbra', opciones: ['Sombra débil', 'Parte de una ciudad'], bien: 0 },
  { palabra: 'Nostalgia', opciones: ['Orilla de la calle', 'Tristeza al recordar'], bien: 1 },
  { palabra: 'Barrio', opciones: ['Parte de una ciudad', 'Deseo muy fuerte'], bien: 0 },
]

function Vocabulario({ activo, acento, n }) {
  const v = cual(VOCABULARIO, n)
  const { retraso, falla } = useAzar(activo)
  const toca = falla ? 1 - v.bien : v.bien
  const en = 0.46 + retraso
  return (
    <div className="flex h-full flex-col gap-2">
      <span className="text-center font-titulo text-2xl font-extrabold leading-tight" style={{ color: tinta(acento) }}>
        {v.palabra}
      </span>
      {v.opciones.map((t, i) => (
        <span key={t} className="relative flex h-9 items-center rounded-xl border-2 border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-800">
          {t}
          {i === toca && toca === v.bien && (
            <motion.span aria-hidden className="absolute inset-0 flex items-center gap-2 rounded-[0.6rem] bg-bien-relleno px-3 text-blanco" {...fase(activo, en + 0.04, 0.9)}>
              <Check className="size-4" /> {t}
            </motion.span>
          )}
          {i === toca && toca !== v.bien && (
            <motion.span aria-hidden className="absolute inset-0 flex items-center rounded-[0.6rem] border-2 border-fijate bg-fijate-suave px-3 text-fijate-tinta" {...fase(activo, en + 0.04, 0.9)}>
              {t}
            </motion.span>
          )}
          {i === v.bien && toca !== v.bien && (
            <motion.span aria-hidden className="absolute inset-0 flex items-center gap-2 rounded-[0.6rem] border-2 border-bien bg-bien-suave px-3 text-bien-tinta" {...fase(activo, en + 0.14, 0.9)}>
              <Check className="size-4" /> {t}
            </motion.span>
          )}
          {i === toca && <Dedo activo={activo} en={en} className="right-6 top-1/2 -mt-3.5" />}
        </span>
      ))}
    </div>
  )
}

/**
 * Árbol de géneros: el tronco pasa sus tres pruebas (los puntitos se llenan de verde), queda dominado (✓) y sus ramas
 * se abren: las líneas se vuelven verdes y los candados se cambian por el contorno del área con un destello en oro.
 */
const ARBOLES = [
  { tronco: 'Pop', ramas: ['Rock', 'Funk'] },
  { tronco: 'Boom bap', ramas: ['Lo-fi', 'Trap', 'D&B'] },
  { tronco: 'House', ramas: ['Techno', 'Garage'] },
  { tronco: 'Dembow', ramas: ['Afro', 'Moombah'] },
]

function Generos({ activo, acento, n }) {
  const { tronco, ramas } = cual(ARBOLES, n)
  const xs = ramas.map((_, i) => ((i + 1) * 100) / (ramas.length + 1))
  const dom = 0.46
  return (
    <div className="relative h-full">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        {xs.map((x) => (
          <g key={x}>
            <path d={`M50 30 C50 48 ${x} 44 ${x} 60`} fill="none" strokeWidth="3" vectorEffect="non-scaling-stroke" style={{ stroke: 'var(--color-zinc-300)' }} />
            <motion.path d={`M50 30 C50 48 ${x} 44 ${x} 60`} fill="none" strokeWidth="3" vectorEffect="non-scaling-stroke" style={{ stroke: 'var(--color-bien)' }} {...fase(activo, dom + 0.08)} />
          </g>
        ))}
      </svg>
      {/* El tronco: tres puntitos (las pruebas) que se llenan y luego el ✓ */}
      <div className="absolute left-1/2 top-0 flex -translate-x-1/2 items-center gap-2">
        <span className="relative grid size-10 place-items-center rounded-xl border-[3px] bg-white" style={{ borderColor: acento }}>
          <span className="flex gap-0.5">
            {[0, 1, 2].map((k) => (
              <span key={k} className="relative size-1.5 rounded-full bg-zinc-200">
                <motion.span className="absolute inset-0 rounded-full bg-bien" {...fase(activo, 0.1 + k * 0.11, 0.9, { pop: true, escala: 0.2 })} />
              </span>
            ))}
          </span>
          <Acierto activo={activo} de={dom} redondo="rounded-[0.6rem]" />
          {[0, 1, 2].map((k) => (
            <Dedo key={k} activo={activo} en={0.1 + k * 0.11} className="left-1/2 top-1/2 -ml-3.5 -mt-3.5" />
          ))}
        </span>
        <span className="font-titulo text-base font-bold text-zinc-800">{tronco}</span>
      </div>
      {/* Las ramas: de candado a abiertas, con un destello en oro */}
      {ramas.map((r, i) => (
        <div key={r} className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center gap-0.5" style={{ left: `${xs[i]}%` }}>
          <span className="relative grid size-9 place-items-center rounded-xl bg-zinc-100 text-zinc-500">
            <Candado className="size-4" />
            <motion.span className="absolute inset-0 rounded-xl border-[3px] bg-white" style={{ borderColor: acento }} {...fase(activo, dom + 0.14 + i * 0.05, 0.9, { pop: true })} />
            <motion.span className="absolute -inset-1 rounded-[0.9rem] border-[3px] border-fijate" {...fase(activo, dom + 0.14 + i * 0.05, dom + 0.3 + i * 0.05)} />
          </span>
          <span className="text-sm font-bold leading-tight text-zinc-700">{r}</span>
        </div>
      ))}
    </div>
  )
}

/**
 * Dinámica: suenan A y luego B, cada una con sus golpes (barras). En la comprimida, los golpes fuertes quedan más
 * parejos con los suaves; se toca la que tiene compresión.
 */
const DINAMICA = [1, 0, 0, 1, 1, 0]
const GOLPES = [1, 0.32, 0.72, 0.24, 0.95, 0.4, 0.8, 0.3]
const comprimir = (h) => (h > 0.45 ? 0.45 + (h - 0.45) * 0.25 : h) * 1.35

function Dinamica({ activo, acento, n }) {
  const bien = cual(DINAMICA, n)
  const { retraso, falla, k } = useAzar(activo)
  const lados = [0, 1].map((i) => (i === bien ? GOLPES.map(comprimir) : GOLPES))
  return (
    <div className="flex h-full items-stretch gap-3">
      <div className="flex flex-1 flex-col gap-2">
        {lados.map((alturas, i) => (
          <div key={i} className="relative flex flex-1 items-end gap-1 rounded-xl bg-white px-2 pb-1.5 pt-2">
            <Suena activo={activo} de={0.04 + i * 0.22} hasta={0.24 + i * 0.22} redondo="rounded-xl opacity-15" />
            <span className="relative w-4 self-center font-titulo text-sm font-extrabold text-zinc-500">{i ? 'B' : 'A'}</span>
            {alturas.map((h, j) => (
              <span key={j} className="relative flex-1 rounded-sm" style={{ height: `${Math.min(1, h) * 100}%`, background: acento, opacity: 0.35 + 0.65 * Math.min(1, h) }} />
            ))}
          </div>
        ))}
      </div>
      <Respuestas activo={activo} opciones={['A', 'B']} bien={bien} en={0.56 + retraso} titulo falla={falla} k={k} />
    </div>
  )
}

/** Espacio: suena un golpe y su cola se apaga pronto o tarde; se elige cuánto duró. */
const DURACIONES = [2, 0, 1, 2, 1, 0]
const COLAS = [2.2, 6, 16]

function Espacio({ activo, acento, n }) {
  const bien = cual(DURACIONES, n)
  const { retraso, falla, k } = useAzar(activo)
  const barras = 18
  return (
    <div className="flex h-full items-stretch gap-3">
      <div className="relative flex flex-1 items-end gap-[3px] rounded-xl bg-white px-2 pb-2 pt-3">
        <span className="h-full w-2 shrink-0 rounded-full bg-zinc-900" />
        {Array.from({ length: barras }, (_, j) => {
          const h = Math.exp(-j / COLAS[bien])
          return (
            <span key={j} className="relative flex-1 rounded-sm bg-zinc-200" style={{ height: `${Math.max(0.03, h * 0.85) * 100}%` }}>
              <motion.span className="absolute inset-0 rounded-sm" style={{ background: acento }} {...fase(activo, 0.05 + j * 0.018)} />
            </span>
          )
        })}
      </div>
      <Respuestas activo={activo} opciones={['Corta', 'Media', 'Larga']} bien={bien} en={0.56 + retraso} titulo falla={falla} k={k} />
    </div>
  )
}

/** Timbre: se dibuja una onda mientras suena y se elige cuál es. */
const ONDAS = [2, 0, 1, 0, 2, 1]
const FORMAS_PREVIA = ['seno', 'cuadrada', 'sierra']

function Timbre({ activo, acento, n }) {
  const bien = cual(ONDAS, n)
  const { retraso, falla, k } = useAzar(activo)
  const d = dibujoOnda({ forma: FORMAS_PREVIA[bien] }, 2, 160)
    .map((y, i) => `${i ? 'L' : 'M'}${(4 + (112 * i) / 160).toFixed(1)} ${(40 - y * 26).toFixed(1)}`)
    .join('')
  return (
    <div className="flex h-full items-stretch gap-3">
      <div className="grid flex-1 place-items-center rounded-xl bg-white px-2">
        <svg viewBox="0 0 120 80" className="w-full" fill="none" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
          <path d={d} style={{ stroke: 'var(--color-zinc-200)' }} />
          <motion.path d={d} style={{ stroke: acento }} {...fase(activo, 0.08)} />
        </svg>
      </div>
      <Respuestas activo={activo} opciones={['Seno', 'Cuadrada', 'Sierra']} bien={bien} en={0.56 + retraso} titulo falla={falla} k={k} />
    </div>
  )
}

/** Mezcla: tres sonidos en su lugar; uno se acerca y se elige cuál fue. */
const QUIEN = [2, 0, 1, 2, 1, 0]
const LUGARES_PREVIA = [[60, 58], [32, 34], [88, 34]]

function Mezcla({ activo, acento, n }) {
  const bien = cual(QUIEN, n)
  const { retraso, falla, k } = useAzar(activo)
  return (
    <div className="flex h-full items-stretch gap-3">
      <div className="grid flex-1 place-items-center rounded-xl bg-white px-2">
        <svg viewBox="0 0 120 84" className="w-full" fill="none">
          <path d="M26 6H94L114 80H6Z" style={{ fill: 'var(--color-zinc-100)', stroke: 'var(--color-zinc-200)' }} strokeWidth="2" strokeLinejoin="round" />
          {LUGARES_PREVIA.map(([x, y], i) => (
            <g key={i}>
              {i === bien && <circle cx={x} cy={y - 16} r="8" style={{ stroke: acento }} strokeWidth="2" strokeDasharray="3 3" />}
              <motion.circle
                cx={x}
                cy={y}
                r="9"
                style={{ fill: i === bien ? acento : 'var(--color-zinc-400)' }}
                animate={i !== bien ? {} : activo ? { y: [-16, -16, 6, 6], scale: [0.9, 0.9, 1.2, 1.2] } : { y: 6, scale: 1.2 }}
                transition={i === bien && activo ? { duration: VUELTA, times: [0, 0.2, 0.34, 1], repeat: Infinity, ease: 'easeInOut' } : { duration: 0 }}
              />
            </g>
          ))}
        </svg>
      </div>
      <Respuestas activo={activo} opciones={['Bombo', 'Caja', 'Melodía']} bien={bien} en={0.5 + retraso} titulo falla={falla} k={k} />
    </div>
  )
}

/** Forma: una canción que avanza por sus partes; se elige qué volvió. */
const SUENA_PREVIA = ['VCVP', 'VRC', 'VCPC', 'VCP']
const PARTE_PREVIA = ['Verso', 'Precoro', 'Coro', 'Puente']
const FORMA_BIEN = [3, 2, 2, 3]

function Forma({ activo, acento, n }) {
  const bien = cual(FORMA_BIEN, n)
  const { retraso, falla, k } = useAzar(activo)
  return (
    <div className="flex h-full items-stretch gap-3">
      <div className="relative grid flex-1 place-items-center overflow-hidden rounded-xl bg-white px-2">
        <Silueta mapa={cual(SUENA_PREVIA, n)} color={acento} alto={64} />
        <motion.span
          className="absolute inset-y-1 left-2 w-0.5 rounded-full bg-sky-500"
          animate={activo ? { left: ['4%', '94%', '94%'], opacity: [1, 1, 0] } : { left: '94%', opacity: 0 }}
          transition={activo ? { duration: VUELTA, times: [0.05, 0.45, 0.5], repeat: Infinity, ease: 'linear' } : { duration: 0 }}
        />
      </div>
      <Respuestas activo={activo} opciones={PARTE_PREVIA.filter((_, i) => i > 0)} bien={bien - 1} en={0.5 + retraso} titulo falla={falla} k={k} />
    </div>
  )
}

/** Melodía: una nota larga sobre las franjas del acorde; se elige si descansa. [escalón, descansa] */
const NOTAS_PREVIA = [[2, true], [3, false], [4, true], [1, false], [0, true], [5, false]]

function MelodiaSobre({ activo, n }) {
  const [g, si] = cual(NOTAS_PREVIA, n)
  const { retraso, falla, k } = useAzar(activo)
  return (
    <div className="flex h-full items-stretch gap-3">
      <div className="relative flex-1 overflow-hidden rounded-xl bg-white">
        {[0, 2, 4].map((f) => (
          <span key={f} className="absolute inset-x-0 h-1/6 bg-melodia-suave" style={{ bottom: `${(f * 100) / 6}%` }} />
        ))}
        <motion.span
          className="absolute left-2 h-[12%] rounded-md bg-zinc-700"
          style={{ bottom: `${(g * 100) / 6 + 2.3}%` }}
          animate={activo ? { width: ['0%', '88%', '88%'] } : { width: '88%' }}
          transition={activo ? { duration: VUELTA, times: [0.06, 0.42, 1], repeat: Infinity, ease: 'linear' } : { duration: 0 }}
        />
      </div>
      <Respuestas activo={activo} opciones={['Descansa', 'Se mueve']} bien={si ? 0 : 1} en={0.5 + retraso} titulo falla={falla} k={k} />
    </div>
  )
}

const ESCENAS = {
  melodia: MelodiaSobre,
  intervalos: Intervalos,
  acordes: Acordes,
  tocar: Tocar,
  funciones: Funciones,
  frecuencias: Frecuencias,
  dinamica: Dinamica,
  espacio: Espacio,
  timbre: Timbre,
  mezcla: Mezcla,
  forma: Forma,
  absoluto: Absoluto,
  seguir: Seguir,
  eco: Eco,
  generos: Generos,
  cuaderno: Cuaderno,
  vocabulario: Vocabulario,
}
