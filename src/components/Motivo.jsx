import { useEffect, useRef, useState } from 'react'
import { quitarCadenas } from '../audio/efectos.js'
import { bucleCompases, latenciaAudio, tiempoAudio } from '../audio/engine.js'
import { ABAJO, ARRIBA, BPM_MOTIVO, COMPAS, FORMAS, eventosTiempo, puesta } from '../theory/motivo.js'
import { Bombilla, Repaso } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import { ponerLinea } from './Silueta.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'

/**
 * Unos compases en bucle (theory/motivo.js: { compases, acordes?, bpm?, tonica?, bateria? }): cada tiempo pregunta qué hay, así lo que se cambia entra enseguida.
 * `alOir(ms, compás, x)`: en cada cuadro, cuánto lleva sonando; `x` = el compás con su fracción. Devuelve `va` = el compás que suena y `linea` = ref de la línea azul; `enBucle()` = gira completo (no un compás suelto).
 * `alAcabar()`: lo que tenía fin llegó al final (parar antes no cuenta).
 * Una frase con `eventos(frase, tiempo)` dice ella misma qué suena (Vístelo, 7.1).
 * `tocar(c, true, frase)`: solo ese compás, una vez (o `n` compases: `tocar(c, 2, frase)`); con lo que acaba de cambiar, que aún no se dibuja.
 */
export function useMotivo(frase, alOir, alAcabar) {
  const [sonando, setSonando] = useState(false)
  const [va, setVa] = useState(null)
  const linea = useRef(null)
  const bucle = useRef(null)
  const vivo = useRef(null)
  const suelto = useRef(false)
  vivo.current = { frase, alOir, alAcabar }
  useEffect(() => () => bucle.current?.parar(), [])
  const tocar = (desde = 0, solo = false, nueva) => {
    bucle.current?.parar()
    if (nueva) vivo.current.frase = nueva
    quitarCadenas()
    const fin = solo ? 4 * Number(solo) : Infinity
    let reloj = 0
    let antes = performance.now()
    const b = bucleCompases((k) => (k < fin ? (vivo.current.frase.eventos ?? eventosTiempo)(vivo.current.frase, 4 * desde + k) : []), {
      bpm: frase.bpm ?? BPM_MOTIVO,
      tiempos: 1,
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj)
        ponerLinea(linea, null)
        setVa(null)
        setSonando(false)
      },
    })
    bucle.current = b
    suelto.current = Boolean(solo)
    setSonando(true)
    const cuadro = (ahora) => {
      const n = vivo.current.frase.compases.length
      const x = (tiempoAudio() - latenciaAudio() - b.inicio) / b.compas
      if (x >= fin) {
        b.parar()
        return vivo.current.alAcabar?.()
      }
      if (x >= 0) {
        const c = (desde + x / 4) % n
        ponerLinea(linea, c / n)
        setVa(Math.floor(c))
        vivo.current.alOir?.(Math.min(100, ahora - antes), Math.floor(c), c)
      }
      antes = ahora
      reloj = requestAnimationFrame(cuadro)
    }
    reloj = requestAnimationFrame(cuadro)
  }
  const parar = () => bucle.current?.parar()
  return { sonando, va, linea, tocar, parar, alternar: () => (bucle.current ? parar() : tocar()), empezar: () => bucle.current || tocar(), enBucle: () => Boolean(bucle.current) && !suelto.current }
}

/** Las notas de una idea en un cuadro que ocupa todo su lugar. `clase(i)` pinta cada una; `largo`: semicorcheas a lo ancho. */
export function Notas({ notas, abajo = ABAJO, arriba = ARRIBA, largo = COMPAS, alto = 8, clase = () => 'bg-melodia-relleno' }) {
  return notas.map(([p, d, e], i) => (
    <span
      key={i}
      className={`pointer-events-none absolute rounded-full transition-[top,left,width] duration-150 ${clase(i)}`}
      style={{ left: `calc(${(100 * p) / largo}% + 1px)`, width: `calc(${(100 * d) / largo}% - 2px)`, height: alto, top: `calc(${(100 * (arriba - e + 0.5)) / (arriba - abajo + 1)}% - ${alto / 2}px)` }}
    />
  ))
}
/** Las filas que hacen falta para verlas, con aire. */
const filasDe = (compases) => {
  const es = compases.flat().map((z) => z[2])
  const [a, b] = [Math.min(...es), Math.max(...es)]
  const falta = Math.max(0, 6 - (b - a)) / 2
  return { abajo: a - 1 - falta, arriba: b + 1 + falta }
}

const dice = ({ f, p }) => FORMAS[f].nombre + (p ? `, ${Math.abs(p)} ${Math.abs(p) === 1 ? 'escalón' : 'escalones'} más ${p > 0 ? 'arriba' : 'abajo'}` : '')

/**
 * CUATRO VECES (R7, M3.3): una idea sobre cuatro acordes. Se toca un compás para elegirlo y se arrastra para moverlo; el primero no cambia.
 *  - idea, veces: [{ f, p }], acordes · elegido, onElegir(c) · onMover(c, p): sin él no se arrastra
 *  - oro: [compases] · estado: 'bien' | 'rojo', con `corregidos: [c]` · avisa(c): esa última nota pide moverse
 */
export default function CuatroVeces({ idea, veces, acordes, elegido = null, onElegir, onMover, suena, oro = [], avisa = () => false, estado = null, corregidos = [] }) {
  const jala = useRef(null)
  return (
    <div
      className="relative grid w-full select-none grid-cols-4 overflow-hidden rounded-3xl border border-zinc-200 bg-white"
      style={{ touchAction: onMover ? 'none' : undefined }}
      role="group"
      aria-label="Cuatro veces"
      data-aire
      data-veces={veces.map((v) => `${v.f}:${v.p}`).join()}
      onPointerDown={(e) => {
        const c = Number(e.target.closest('[data-compas]')?.dataset.compas ?? -1)
        if (c < 0 || !onElegir) return
        onElegir(c)
        if (!onMover || !c) return
        e.currentTarget.setPointerCapture(e.pointerId)
        jala.current = { c, y: e.clientY, p: veces[c].p, fila: e.currentTarget.querySelector('[data-lienzo]').clientHeight / (ARRIBA - ABAJO + 1) }
      }}
      onPointerMove={(e) => {
        const j = jala.current
        if (!j) return
        const p = j.p + Math.round((j.y - e.clientY) / j.fila)
        if (p !== veces[j.c].p) onMover?.(j.c, p)
      }}
      onPointerUp={() => (jala.current = null)}
      onPointerCancel={() => (jala.current = null)}
    >
      {veces.map((v, c) => {
        const notas = puesta(idea, v)
        const deOro = oro.includes(c)
        const roja = estado === 'rojo' && corregidos.includes(c)
        const color = !c ? 'bg-zinc-500' : roja ? 'bg-mal-relleno' : estado ? 'bg-bien-relleno' : 'bg-melodia-relleno'
        return (
          <button
            key={c}
            type="button"
            data-compas={c}
            data-oro={deOro || undefined}
            aria-pressed={elegido === c}
            aria-label={`Compás ${c + 1}, ${acordes[c]}: ${dice(v)}${deOro ? ', por revisar' : ''}`}
            onClick={(e) => !e.detail && onElegir?.(c)}
            onKeyDown={(e) => {
              const mas = { ArrowUp: 1, ArrowDown: -1 }[e.key]
              if (!mas || !onMover || !c) return
              e.preventDefault()
              onElegir(c)
              onMover(c, v.p + mas)
            }}
            className={`relative flex flex-col ${c ? 'border-l border-zinc-200' : 'bg-zinc-100'} ${deOro ? 'bg-fijate-suave' : ''} ${onMover && c ? 'cursor-grab' : ''}`}
          >
            <span className="relative block h-36 w-full" data-lienzo>
              <Notas notas={notas} clase={(i) => (i === notas.length - 1 && avisa(c) ? 'bg-fijate ring-2 ring-zinc-900' : color)} />
            </span>
            <span className={`flex w-full items-center justify-center gap-1 py-1 font-dato text-base font-medium ${suena === c ? 'bg-sky-100 text-sky-900' : deOro ? 'text-fijate-tinta' : 'text-zinc-700'}`}>
              {deOro && <Bombilla className="size-4" />}
              {roja && <Repaso className="size-4 text-mal-tinta" />}
              {acordes[c]}
            </span>
            {elegido === c && !estado && <span className="pointer-events-none absolute inset-0 border-2 border-zinc-900" style={{ borderRadius: c === 0 ? '1.4rem 0 0 1.4rem' : c === 3 ? '0 1.4rem 1.4rem 0' : 0 }} />}
          </button>
        )
      })}
    </div>
  )
}
/** Encima de `CuatroVeces` (que la recorta): la línea de lo que suena. */
export const ConLinea = ({ linea, children }) => (
  <div className="relative">
    {children}
    <span ref={linea} className="pointer-events-none absolute inset-y-0 z-20 w-0.5 rounded-full bg-sky-500 opacity-0" />
  </div>
)

/** Las cuatro formas de la idea, con su dibujo. */
export function Formas({ idea, elegida, onElegir }) {
  const todas = Object.keys(FORMAS).map((f) => [f, FORMAS[f].hace(idea)])
  const filas = filasDe(todas.map((z) => z[1]))
  return (
    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Qué forma tiene">
      {todas.map(([f, notas]) => (
        <Pulsable
          key={f}
          data-forma={f}
          aria-pressed={elegida === f}
          disabled={!onElegir}
          onClick={() => onElegir(f)}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-white px-1 py-1.5 text-center text-sm font-semibold leading-tight transition-colors duration-200 disabled:opacity-50 ${elegida === f ? 'border-zinc-900 text-zinc-900' : 'border-zinc-200 text-zinc-600'}`}
        >
          <span className="relative block h-7 w-4/5">
            <Notas notas={notas} {...filas} alto={5} />
          </span>
          {FORMAS[f].nombre}
        </Pulsable>
      ))}
    </div>
  )
}

/** Unos compases que suenan, solo para ver. `gris`: cuántos del principio son la idea. `letra`: una sílaba por nota, debajo y en zigzag para que quepan (en negritas las que empiezan con *). */
export function MotivoSuena({ gris = 1, letra, ...frase }) {
  const { compases } = frase
  const { sonando, alternar, linea } = useMotivo(frase)
  const n = compases.length
  const seguidas = compases.flatMap((l, c) => l.map(([p, d, e]) => [p + c * COMPAS, d, e]))
  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-24 overflow-hidden rounded-2xl bg-zinc-50" role="img" aria-label="El dibujo de la melodía" data-motivo>
        {compases.slice(1).map((_, c) => (
          <span key={c} className="absolute inset-y-0 border-l border-zinc-200" style={{ left: `${(100 * (c + 1)) / n}%` }} />
        ))}
        <Notas notas={seguidas} {...filasDe(compases)} largo={n * COMPAS} clase={(i) => (i < compases.slice(0, gris).flat().length ? 'bg-zinc-500' : 'bg-melodia-relleno')} />
        <span ref={linea} className="pointer-events-none absolute inset-y-0 w-0.5 rounded-full bg-sky-500 opacity-0" />
      </div>
      {letra && (
        <p className="relative -mt-2 h-10 text-sm text-zinc-800" aria-label={letra.join('-').replaceAll('*', '')}>
          {letra.map((s, i) => (
            <span key={i} aria-hidden className={`absolute ${s[0] === '*' ? 'font-bold text-melodia-tinta' : ''}`} style={{ left: `${(100 * seguidas[i][0]) / (n * COMPAS)}%`, top: 20 * (i % 2) }}>
              {s.replace('*', '')}
            </span>
          ))}
        </p>
      )}
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
/** Tarjetas que suenan (`texto` con `motivos`): [{ nombre, texto, compases, … }]. */
export const TarjetasMotivo = ({ motivos }) => (
  <div className="grid gap-3 sm:grid-cols-2">
    {motivos.map(({ nombre, texto, ...frase }) => (
      <section key={nombre} className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-4" data-tarjeta-motivo={nombre}>
        <div>
          <h3 className="font-titulo text-xl font-bold tracking-tight">{nombre}</h3>
          <p className="text-base leading-snug text-zinc-600">{texto}</p>
        </div>
        <MotivoSuena {...frase} />
      </section>
    ))}
  </div>
)

/** En la respuesta: arriba la idea, abajo cómo quedó. `ahora` puede durar dos compases. */
export function MotivoChico({ antes, ahora }) {
  const filas = filasDe([antes, ahora])
  const largo = Math.max(COMPAS, ...ahora.map(([p, d]) => p + d))
  return (
    <div className="flex flex-col gap-1" role="img" aria-label="Arriba la idea, abajo cómo quedó" data-motivo-chico>
      {[[antes, 'bg-zinc-500'], [ahora, 'bg-melodia-relleno']].map(([notas, color], i) => (
        <div key={i} className="relative h-11 rounded-lg bg-zinc-100">
          <Notas notas={notas} {...filas} largo={largo} alto={5} clase={() => color} />
        </div>
      ))}
    </div>
  )
}
