import { useEffect, useMemo, useRef, useState } from 'react'
import { bucleCompases, latenciaAudio, melodiaAhora, tiempoAudio } from '../audio/engine.js'
import { quitarCadenas } from '../audio/efectos.js'
import { reproducir } from '../audio/sonido.js'
import { esColor } from '../theory/colorModos.js'
import { BPM_SOBRE, CASILLAS, FILAS, acordeEn, descansa, eventosCompas, filaDe, larga, nom, quieta } from '../theory/sobreAcorde.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'
import { ponerLinea } from './Silueta.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'

const ALTO_FILA = 26
const N = FILAS.length

/**
 * El bucle de unos acordes con su melodía: cada compás pregunta qué hay, así lo que se mueve se oye en la vuelta que sigue.
 * `modo` = en un modo de Do (A4.2) · `linea` = ref de la línea azul · `alCompas(i | null)` al entrar a cada compás.
 */
export function useSobre({ acordes, notas, linea, alCompas, modo = null }) {
  const [sonando, setSonando] = useState(false)
  const bucle = useRef(null)
  const vivo = useRef(null)
  vivo.current = { acordes, notas, alCompas, modo }
  useEffect(() => () => bucle.current?.parar(), [])
  const alternar = () => {
    if (bucle.current) return bucle.current.parar()
    quitarCadenas()
    let reloj = 0
    let antes = null
    const b = bucleCompases((k) => eventosCompas(vivo.current.acordes, vivo.current.notas, k, { modo: vivo.current.modo }), {
      bpm: BPM_SOBRE,
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj)
        ponerLinea(linea, null)
        vivo.current.alCompas?.(null)
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
    const cuadro = () => {
      const n = vivo.current.acordes.length
      const k = Math.max(0, (tiempoAudio() - latenciaAudio() - b.inicio) / b.compas)
      ponerLinea(linea, (k % n) / n)
      const c = Math.floor(k)
      if (c !== antes) {
        antes = c
        vivo.current.alCompas?.(c % n)
      }
      reloj = requestAnimationFrame(cuadro)
    }
    reloj = requestAnimationFrame(cuadro)
  }
  return {
    sonando,
    alternar,
    parar: () => bucle.current?.parar(),
    empezar: () => bucle.current || alternar(),
    /** La nota que se mueve suena ya: con su acorde si el bucle está callado, sola si no. */
    oir: (acorde, g) => (bucle.current ? melodiaAhora(filaDe(g, modo), 0.5) : reproducir({ ...larga(acorde, g, undefined, modo), bpm: 150 })),
  }
}

/** Las franjas: las notas del acorde de cada compás. */
function Franjas({ acordes, suena }) {
  return acordes.map((a, c) =>
    FILAS.map((_, g) =>
      descansa(a, g) ? (
        <span
          key={`${c}-${g}`}
          className={`pointer-events-none absolute bg-melodia-suave transition-opacity duration-150 ${suena == null || suena === c ? '' : 'opacity-60'}`}
          style={{ left: `${(100 * c) / acordes.length}%`, width: `${100 / acordes.length}%`, bottom: `${(100 * g) / N}%`, height: `${100 / N}%` }}
        />
      ) : null,
    ),
  )
}

/**
 * LA MELODÍA SOBRE EL ACORDE (R4, M3.1): el Piano roll con las notas del acorde como franjas que cambian en cada compás. La nota en su franja
 * descansa (turquesa); fuera, pide moverse (oro).
 *  - acordes, notas (theory/sobreAcorde.js) · linea: ref de la línea azul · suena: el compás que suena
 *  - onMover(i, g) y elegida, onElegir(i): sin `onMover`, solo se ve · corregidas: [i] en rojo · hechos: { compás: true } con ✓
 *  - modo: 'dorico'… = las filas de ese modo, con la nota del color en oro (A4.2); ahí el oro ya no dice «pide moverse»
 */
export default function SobreAcorde({ acordes, notas, linea, suena = null, elegida = null, onElegir, onMover, corregidas = [], hechos = null, modo = null, etiqueta = 'Melodía' }) {
  const area = useRef(null)
  const jala = useRef(null)
  const total = acordes.length * CASILLAS
  const dedo = (e) => {
    const b = area.current.getBoundingClientRect()
    return { p: ((e.clientX - b.left) / b.width) * total, g: Math.max(0, Math.min(N - 1, N - 1 - Math.floor(((e.clientY - b.top) / b.height) * N))) }
  }
  const mueve = (i, g) => {
    const x = Math.max(0, Math.min(N - 1, g))
    if (notas[i].g !== x) onMover(i, x)
  }
  const gestos = onMover && {
    onPointerDown: (e) => {
      const { p, g } = dedo(e)
      const lejos = (z) => Math.max(z.p - p, p - z.p - z.d, 0)
      const i = notas.flatMap((z, j) => (z.mia ? [j] : [])).sort((a, b) => lejos(notas[a]) - lejos(notas[b]) || Math.abs(notas[a].g - g) - Math.abs(notas[b].g - g))[0]
      e.currentTarget.setPointerCapture(e.pointerId)
      jala.current = { i, g, de: notas[i].g, movio: false }
      onElegir?.(i)
    },
    onPointerMove: (e) => {
      const j = jala.current
      if (!j) return
      const { g } = dedo(e)
      if (g !== j.g) j.movio = true
      if (j.movio) mueve(j.i, j.de + g - j.g)
    },
    // Tocar sin arrastrar lleva la nota a la altura del dedo.
    onPointerUp: () => {
      const j = jala.current
      jala.current = null
      if (j && !j.movio) mueve(j.i, j.g)
    },
    onPointerCancel: () => (jala.current = null),
  }
  return (
    <div className="flex w-full select-none flex-col gap-1" data-sobre={notas.map((z) => (z.callada ? '-' : z.g)).join()}>
      <div className="flex">
        <span className="w-9 shrink-0" />
        {acordes.map((a, c) => (
          <span key={c} data-acorde={a} className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-0.5 font-dato text-base font-medium ${suena === c ? 'bg-sky-100 text-sky-900' : 'text-zinc-700'}`}>
            {a}
            {hechos?.[c] && (
              <span className="text-bien-tinta" data-hecho={c} aria-label="listo">
                ✓
              </span>
            )}
          </span>
        ))}
      </div>
      <div className="flex">
        <div className="flex w-9 shrink-0 flex-col-reverse" aria-hidden>
          {FILAS.map((f, g) => (
            <span key={f} data-fila-color={(modo && esColor(modo, g)) || undefined} className={`grid flex-1 place-items-center text-xs ${modo && esColor(modo, g) ? 'rounded-md bg-fijate font-bold text-negro' : 'font-medium text-zinc-600'}`}>
              {nom(g, modo)}
            </span>
          ))}
        </div>
        <div
          ref={area}
          role="group"
          aria-label={etiqueta}
          data-aire
          data-area-sobre
          className={`relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-zinc-200 bg-white ${onMover ? 'cursor-grab' : ''}`}
          style={{ height: N * ALTO_FILA, touchAction: onMover ? 'none' : undefined, backgroundImage: 'linear-gradient(var(--color-zinc-200) 1px, transparent 1px)', backgroundSize: `100% ${ALTO_FILA}px`, backgroundPosition: '0 -1px' }}
          {...gestos}
        >
          <Franjas acordes={acordes} suena={suena} />
          {acordes.slice(1).map((_, c) => (
            <span key={c} className="pointer-events-none absolute inset-y-0 border-l-2 border-zinc-300" style={{ left: `${(100 * (c + 1)) / acordes.length}%` }} />
          ))}
          {notas.map((z, i) => {
            const mia = Boolean(z.mia && onMover)
            const Tipo = mia ? 'button' : 'span'
            const bien = modo ? !esColor(modo, z.g) : quieta(acordes, z)
            const roja = corregidas.includes(i)
            return (
              <Tipo
                key={i}
                {...(mia ? { type: 'button', onFocus: () => onElegir?.(i), 'aria-pressed': elegida === i } : {})}
                aria-label={`${nom(z.g, modo)} sobre ${acordeEn(acordes, z.p)}${z.callada ? ', callada' : modo ? (bien ? '' : ', la nota del color') : bien ? ', descansa' : ', pide moverse'}`}
                data-nota={i}
                data-descansa={bien || undefined}
                className={`absolute rounded-md transition-[bottom,background-color] duration-100 ${z.callada ? 'border-2 border-dashed border-zinc-400 bg-transparent' : roja ? 'bg-mal-relleno' : bien ? 'bg-melodia-relleno' : 'bg-fijate'} ${
                  mia ? `border-2 ${elegida === i ? 'z-10 border-zinc-900 ring-2 ring-zinc-900/20' : 'border-zinc-900/60'}` : ''
                }`}
                style={{ left: `calc(${(100 * z.p) / total}% + 1px)`, width: `calc(${(100 * z.d) / total}% - 2px)`, bottom: `calc(${(100 * z.g) / N}% + 3px)`, height: `calc(${100 / N}% - 6px)` }}
              />
            )
          })}
          <span ref={linea} className="pointer-events-none absolute inset-y-0 z-20 w-0.5 rounded-full bg-sky-500 opacity-0" />
        </div>
      </div>
    </div>
  )
}

/** El play y, al lado, Subir · Bajar la nota elegida (y lo que se sume). Todo en una fila: cabe sobre la barra de abajo. */
export function BotonesNota({ g, onMover, suena, disabled = false, children }) {
  const boton = 'min-h-11 rounded-2xl border border-zinc-200 bg-white px-3 text-base font-semibold text-zinc-800 disabled:opacity-40'
  return (
    <div className="flex items-center gap-2">
      <Pulsable onClick={suena.alternar} data-panel-play aria-pressed={suena.sonando} aria-label={suena.sonando ? 'Parar' : 'Reproducir'} className={`grid size-12 shrink-0 place-items-center rounded-full ${suena.sonando ? 'bg-sky-100' : ''}`}>
        <IconoPlay sonando={suena.sonando} />
      </Pulsable>
      <div className="grid flex-1 auto-cols-fr grid-flow-col gap-2">
      <Pulsable className={boton} disabled={disabled || g >= N - 1} onClick={() => onMover(g + 1)}>
        Subir
      </Pulsable>
      <Pulsable className={boton} disabled={disabled || g <= 0} onClick={() => onMover(g - 1)}>
        Bajar
      </Pulsable>
      {children}
      </div>
    </div>
  )
}

/** Un ejemplo que suena, solo para ver (pasos `texto` con `sobre`): { nombre, texto, acordes, notas: [{ p, d, g }] }. */
function EjemploSobre({ nombre, texto, acordes, notas }) {
  const linea = useRef(null)
  const { sonando, alternar } = useSobre({ acordes, notas, linea })
  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-4">
      <div>
        <h3 className="font-titulo text-xl font-bold tracking-tight">{nombre}</h3>
        <p className="text-base leading-snug text-zinc-600">{texto}</p>
      </div>
      <SobreAcorde acordes={acordes} notas={notas} linea={linea} etiqueta={nombre} />
      <BotonBucle sonando={sonando} onClick={alternar} />
    </section>
  )
}
export const EjemplosSobre = ({ ejemplos }) => (
  <div className="grid gap-3 sm:grid-cols-2">
    {ejemplos.map((e) => (
      <EjemploSobre key={e.nombre} {...e} />
    ))}
  </div>
)

/** Un compás en chiquito, para la respuesta: acorde = escalones que descansan (0–6), notas = [[p, d, g]] en escalones desde la tónica. */
export function SobreChico({ acorde, notas }) {
  const filas = useMemo(() => {
    const gs = notas.map((z) => z[2])
    const [a, b] = [Math.min(...gs) - 2, Math.max(...gs) + 2]
    return Array.from({ length: b - a + 1 }, (_, i) => a + i)
  }, [notas])
  const [w, h] = [160, 116]
  const alto = h / filas.length
  const suya = (g) => acorde.includes(((g % 7) + 7) % 7)
  const y = (g) => h - (g - filas[0] + 1) * alto
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full" role="img" aria-label="La melodía sobre las notas del acorde" data-sobre-chico>
      {filas.filter(suya).map((g) => (
        <rect key={g} x="0" y={y(g)} width={w} height={alto} fill="var(--color-melodia-suave)" />
      ))}
      {notas.map(([p, d, g], i) => (
        <rect key={i} x={(p / CASILLAS) * w + 1.5} y={y(g) + 1} width={(d / CASILLAS) * w - 3} height={alto - 2} rx="2.5" fill={suya(g) ? 'var(--color-melodia-relleno)' : 'var(--color-fijate)'} />
      ))}
    </svg>
  )
}
