import { useCallback, useEffect, useRef, useState } from 'react'
import { soloCanales } from '../audio/canales.js'
import { quitarCadenas } from '../audio/efectos.js'
import { startAudio, tiempoAudio } from '../audio/engine.js'
import { notaSostenida } from '../audio/ondas.js'
import { nombre } from '../theory/notas.js'

const ACENTO = 'var(--color-produccion)'
const NINGUNA = []
/** Píxeles que sube el dedo para llegar arriba del todo, y los primeros, que no cuentan. */
const [RECORRIDO, QUIETO] = [90, 6]
/** Do a Do: [nota sin octava, octava de más, tecla de la computadora]. */
const BLANCAS = [['C', 0, 'KeyZ'], ['D', 0, 'KeyX'], ['E', 0, 'KeyC'], ['F', 0, 'KeyV'], ['G', 0, 'KeyB'], ['A', 0, 'KeyN'], ['B', 0, 'KeyM'], ['C', 1, 'Comma']]
/** Las negras y entre qué blancas van (la línea n). */
const NEGRAS = [['C#', 1, 'KeyS'], ['D#', 2, 'KeyD'], ['F#', 4, 'KeyG'], ['G#', 5, 'KeyH'], ['A#', 6, 'KeyJ']]

/**
 * El teclado: varios dedos a la vez, y deslizar pasa a la tecla de al lado. En la computadora, Z…M y S D G H J. Con glide, la nota que se
 * encima a otra no golpea: la misma voz se desliza; al soltarla, vuelve a la que sigue abajo.
 *  - onda: con `dedo` (P3.10), subir el dedo sin soltar la hace temblar y brillar (en la computadora, la flecha ↑); la tecla ya no
 *    cambia al subir, solo de lado
 *  - tocarNota(nota): otra voz en lugar del sinte (un sample, P3.12; el mismo trato que `notaSostenida`) · marca: una nota con un punto de oro
 *  - alTocar(): deja puestos los efectos con los que suena (P3.13); sin ella, suena seco
 *  - suenan: notas encendidas · ultima: ref con la última que se tocó · onGesto('toca' | 'liga' | 'sube' | 'suelta', cuánto)
 */
export default function TecladoSinte({ octava, onda, suenan = NINGUNA, ultima, onGesto, tocarNota, marca, alTocar }) {
  const dedos = useRef(new Map()) // dedo (o tecla) → { nota, voz, desde }
  const [abajo, setAbajo] = useState([])
  const ahora = useRef(onda)
  ahora.current = onda
  const suya = useRef(tocarNota)
  suya.current = tocarNota
  const conEfectos = useRef(alTocar)
  conEfectos.current = alTocar
  const gesto = useRef(onGesto)
  gesto.current = onGesto
  const estela = useRef(null)
  const nadie = useRef(null)
  ultima ??= nadie
  /** Lleva una voz a otra nota; false si ya casi no se oye. */
  const ligar = (voz, nota) => {
    const pudo = voz.deslizar(nota, ahora.current.glide)
    if (pudo) voz.nota = nota
    return pudo
  }
  /** El dedo sube (0–1): su voz tiembla y brilla. */
  const expresar = (d, cuanto) => {
    d.sube = Math.max(0, Math.min(1, cuanto))
    d.voz.expresar(d.sube)
    gesto.current?.('sube', d.sube)
    const e = estela.current
    if (!e) return
    e.style.opacity = d.sube > 0.02 && d.x !== undefined ? 0.75 : 0
    if (d.x !== undefined) e.style.left = `${d.x}px`
    e.style.height = `${Math.round(d.sube * 100)}%`
  }
  const pintar = () => setAbajo([...dedos.current.values()].map((d) => d.nota))

  const soltar = useCallback((id) => {
    const d = dedos.current.get(id)
    if (!d) return
    dedos.current.delete(id)
    // Los dedos que llevan la misma voz, ligada.
    const [otro, sigue] = [...dedos.current].findLast(([, x]) => x.voz === d.voz) ?? []
    if (sigue) {
      if (d.voz.nota === d.nota) ligar(d.voz, sigue.nota)
      if (ultima.current?.id === id) ultima.current.id = otro
    } else {
      d.voz.soltar()
      if (ultima.current?.id === id) ultima.current = { ...ultima.current, id: null, dura: tiempoAudio() - d.desde }
    }
    if (estela.current) estela.current.style.opacity = 0
    if (!dedos.current.size) gesto.current?.('suelta', 0)
    pintar()
  }, [ultima])
  const tocar = useCallback((id, nota) => {
    const antes = dedos.current.get(id)
    if (antes?.nota === nota) return
    const previa = ahora.current.glide > 0 && (antes ?? [...dedos.current.values()].at(-1))
    if (previa && ligar(previa.voz, nota)) {
      // Al final de la lista: la última que se tocó.
      dedos.current.delete(id)
      dedos.current.set(id, { ...previa, x: antes?.x, y0: antes?.y0, nota })
      ultima.current = { id, desde: previa.desde, dura: null }
      gesto.current?.('liga', previa.sube ?? 0)
      return pintar()
    }
    soltar(id)
    startAudio()
    ;(conEfectos.current ?? quitarCadenas)()
    soloCanales(null)
    const desde = tiempoAudio()
    dedos.current.set(id, { nota, voz: Object.assign(suya.current ? suya.current(nota) : notaSostenida(nota, ahora.current, 0.6), { nota }), desde })
    ultima.current = { id, desde, dura: null }
    gesto.current?.('toca', 0)
    pintar()
  }, [soltar, ultima])

  useEffect(() => {
    const todas = () => [...dedos.current.keys()].forEach(soltar)
    const conTecla = Object.fromEntries([...BLANCAS.map(([n, o, k]) => [k, `${n}${octava + o}`]), ...NEGRAS.map(([n, , k]) => [k, `${n}${octava}`])])
    const flecha = (cuanto) => (e) => {
      if (e.code !== 'ArrowUp' || !ahora.current.dedo || !dedos.current.size) return false
      e.preventDefault()
      if (!e.repeat) expresar([...dedos.current.values()].at(-1), cuanto)
      return true
    }
    const [arriba, regresa] = [flecha(1), flecha(0)]
    const baja = (e) => {
      if (arriba(e)) return
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !conTecla[e.code] || e.target.closest?.('input, [role="dialog"]')) return
      e.preventDefault()
      tocar(e.code, conTecla[e.code])
    }
    const sube = (e) => regresa(e) || soltar(e.code)
    window.addEventListener('keydown', baja)
    window.addEventListener('keyup', sube)
    window.addEventListener('blur', todas)
    document.addEventListener('visibilitychange', todas)
    return () => {
      todas()
      window.removeEventListener('keydown', baja)
      window.removeEventListener('keyup', sube)
      window.removeEventListener('blur', todas)
      document.removeEventListener('visibilitychange', todas)
    }
  }, [octava, soltar, tocar])

  const notaEn = (e, y = e.clientY) => document.elementFromPoint(e.clientX, y)?.closest('[data-tecla]')?.dataset.tecla
  const enTeclado = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    return Math.max(0, Math.min(r.width, e.clientX - r.left))
  }
  const encendida = (n) => abajo.includes(n) || suenan.includes(n)
  const color = (n) => (encendida(n) ? { background: ACENTO } : undefined)
  return (
    <div
      className="relative h-32 touch-none select-none overflow-hidden rounded-2xl border border-zinc-300 bg-zinc-300"
      style={{ WebkitTouchCallout: 'none' }}
      role="group"
      aria-label="Teclado"
      data-teclado
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        const n = notaEn(e)
        if (!n) return
        // El dedo no se queda atado a su primera tecla.
        if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId)
        e.currentTarget.setPointerCapture?.(e.pointerId)
        tocar(e.pointerId, n)
        Object.assign(dedos.current.get(e.pointerId), { y0: e.clientY, x: enTeclado(e) })
      }}
      onPointerMove={(e) => {
        const d = dedos.current.get(e.pointerId)
        if (!d) return
        const n = notaEn(e, onda.dedo ? d.y0 : undefined)
        if (n) tocar(e.pointerId, n)
        const suyo = dedos.current.get(e.pointerId)
        if (!onda.dedo || !suyo) return
        Object.assign(suyo, { y0: d.y0, x: enTeclado(e) })
        expresar(suyo, (d.y0 - e.clientY - QUIETO) / RECORRIDO)
      }}
      onPointerUp={(e) => soltar(e.pointerId)}
      onPointerCancel={(e) => soltar(e.pointerId)}
    >
      <div className="flex h-full gap-px">
        {BLANCAS.map(([n, o]) => {
          const nota = `${n}${octava + o}`
          return (
            <div key={nota} data-tecla={nota} data-on={encendida(nota) || undefined} aria-label={nombre(nota)} className="relative flex flex-1 items-end justify-center rounded-b-lg bg-blanco pb-1.5 text-sm font-semibold text-[#6b7080]" style={color(nota)}>
              {marca === nota && <span data-marca-tecla className="absolute bottom-8 size-3 rounded-full bg-fijate" aria-hidden />}
              <span style={encendida(nota) ? { color: 'var(--color-blanco)' } : undefined}>{n === 'C' ? `Do${octava + o}` : ''}</span>
            </div>
          )
        })}
      </div>
      {NEGRAS.map(([n, i]) => {
        const nota = `${n}${octava}`
        return <div key={nota} data-tecla={nota} data-on={encendida(nota) || undefined} aria-label={nombre(nota)} className="absolute top-0 h-[60%] w-[8%] -translate-x-1/2 rounded-b-md bg-[#1b1d27]" style={{ left: `${(i / 8) * 100}%`, ...color(nota) }} />
      })}
      {Boolean(onda.dedo) && <span ref={estela} data-estela className="pointer-events-none absolute bottom-0 w-11 -translate-x-1/2 rounded-t-full bg-fijate opacity-0 transition-opacity duration-150" aria-hidden />}
    </div>
  )
}
