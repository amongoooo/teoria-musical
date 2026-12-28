import { useEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { CADENA, EFECTOS_VOZ, FRASE, LARGO_VOZ, SR_VOZ, esEse, muestrasToma, picos } from '../theory/voz.js'
import { oscuro } from '../ui/color.js'
import { Check } from '../ui/Iconos.jsx'

const SEGUNDOS = LARGO_VOZ / SR_VOZ
/** Las eses, en su propio color. */
const AZUL = '#2f8ac2'
const BORDES = { oro: 'border-fijate', bien: 'border-bien-relleno', mal: 'border-mal' }
const MARCAS = { oro: 'var(--color-fijate)', bien: 'var(--color-bien)', mal: 'var(--color-mal)' }
/** El dibujo de cada efecto, en 30 × 30. */
const TRAZOS = {
  corte: 'M3 21C8 21 8 10 12 10H27',
  compresor: 'M6 8V22M12 12V18M18 12V18M24 12V18M9 5H27',
  brillo: 'M3 19H12C17 19 17 9 22 9H27',
  eses: 'M20 10C18 7 10 8 11 12C12 16 20 14 20 19C19 23 11 23 10 20',
  cuarto: 'M7 24V11L15 5L23 11V24ZM13 24V17H17V24',
}

/**
 * LA CADENA (S50, P4.4): los cinco efectos en fila; la voz entra por la izquierda. Arrastrar uno lo cambia de lugar.
 *  - orden: ['corte', …] · onOrden(orden) al soltar, si cambió (sin él, no se mueven) · onTocar(id): sin arrastrar
 *  - prende: tocar es prender o apagar (la Caja de ritmos) · elegido · apagados: en gris · oidos: con ✓ · marcas { id: 'oro' | 'bien' | 'mal' }
 *  - piezas: { id: { nombre, trazo } }, si no es la de la voz (la del máster, P4.7; los pasos para publicar, P4.8) · nombre: qué fila es
 */
export default function Cadena({ orden, onOrden, onTocar, elegido, apagados = [], oidos = [], marcas = {}, prende = false, color = 'var(--color-produccion)', piezas = EFECTOS_VOZ, nombre = 'La cadena, de izquierda a derecha' }) {
  const caja = useRef(null)
  const jala = useRef(null)
  const alSoltar = useRef(null)

  const lugar = (id) => orden.indexOf(id)
  const mover = (id, j) => {
    const otros = orden.filter((x) => x !== id)
    otros.splice(j, 0, id)
    return otros
  }
  const acomodar = (lista, suelto, x) => {
    for (const nodo of caja.current.children) {
      const { pieza } = nodo.dataset
      nodo.style.transform = pieza === suelto ? `translateX(${x}px) scale(1.06)` : `translateX(${lista.indexOf(pieza) * 100}%)`
      nodo.style.transition = pieza === suelto ? 'none' : ''
      nodo.style.zIndex = pieza === suelto ? 2 : ''
    }
  }
  const bajar = (e) => {
    const id = e.target.closest?.('[data-pieza]')?.dataset.pieza
    if (!id) return
    jala.current = { id, x: e.clientX, desde: lugar(id), hasta: lugar(id), va: false }
  }
  const arrastrar = (e) => {
    const a = jala.current
    if (!a || !onOrden) return
    const dx = e.clientX - a.x
    if (!a.va && Math.abs(dx) < 6) return
    // Se captura hasta que se mueve: antes, se comería el toque.
    if (!a.va) e.currentTarget.setPointerCapture(e.pointerId)
    a.va = true
    const ancho = caja.current.clientWidth / orden.length
    const x = Math.max(0, Math.min(ancho * (orden.length - 1), a.desde * ancho + dx))
    a.hasta = Math.round(x / ancho)
    acomodar(mover(a.id, a.hasta), a.id, x)
  }
  const soltar = () => {
    const a = jala.current
    jala.current = null
    if (!a?.va) return
    // El clic que sigue a un arrastre no cuenta.
    alSoltar.current = performance.now()
    const nuevo = mover(a.id, a.hasta)
    acomodar(nuevo)
    if (a.hasta !== a.desde) onOrden(nuevo)
  }

  return (
    <div className="relative -mx-0.5">
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-zinc-200" />
      <div ref={caja} className="relative h-23 select-none" style={{ touchAction: onOrden ? 'none' : undefined }} role="group" aria-label={nombre} data-cadena={orden.join()} onPointerDown={bajar} onPointerMove={arrastrar} onPointerUp={soltar} onPointerCancel={soltar} onPointerLeave={() => !jala.current?.va && (jala.current = null)}>
        {Object.keys(piezas).filter((id) => orden.includes(id)).map((id) => {
          const apagado = apagados.includes(id)
          const oido = oidos.includes(id)
          return (
            <button
              key={id}
              type="button"
              data-pieza={id}
              data-marca={marcas[id]}
              aria-pressed={prende ? !apagado : onTocar ? elegido === id : undefined}
              aria-label={`${piezas[id].nombre}, lugar ${lugar(id) + 1} de ${orden.length}${oido ? ', ya lo oíste' : ''}`}
              onClick={() => performance.now() - (alSoltar.current ?? -1e3) > 250 && onTocar?.(id)}
              onKeyDown={(e) => {
                const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
                const j = lugar(id) + d
                if (!d || !onOrden || j < 0 || j >= orden.length) return
                e.preventDefault()
                onOrden(mover(id, j))
              }}
              className="absolute inset-y-0 left-0 px-0.5 transition-transform duration-300 ease-[cubic-bezier(.2,1.2,.4,1)] motion-reduce:transition-none"
              style={{ width: `${100 / orden.length}%`, transform: `translateX(${lugar(id) * 100}%)` }}
            >
              <span className={`relative flex size-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 bg-white transition-colors duration-200 ${BORDES[marcas[id]] ?? (elegido === id ? 'border-zinc-800' : 'border-zinc-200')} ${apagado ? 'text-zinc-500' : 'text-zinc-800'}`}>
                <svg viewBox="0 0 30 30" aria-hidden className="size-9 rounded-full p-1.5 transition-colors duration-200" style={{ background: apagado ? 'var(--color-zinc-400)' : oscuro(color) }}>
                  <path d={piezas[id].trazo ?? TRAZOS[id]} fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--color-blanco)' }} />
                </svg>
                <span className="text-xs font-semibold tracking-tight">{piezas[id].nombre}</span>
                {oido && (
                  <span className="absolute -right-0.5 -top-1.5 grid size-5 place-items-center rounded-full bg-bien-relleno text-blanco">
                    <Check className="size-3" />
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Mueve la raya de lo que suena: `pone(nodo, vuelta)` en cada cuadro; sin sonido, no se ve. */
export function useRaya(donde, pone) {
  const raya = useRef(null)
  const quieto = useReducedMotion()
  const f = useRef()
  f.current = { donde, pone }
  const va = Boolean(donde) && !quieto
  useEffect(() => {
    if (!va) return
    let marco = 0
    const tic = () => {
      const v = f.current.donde()
      const n = raya.current
      if (n) {
        n.style.opacity = v === null ? 0 : 0.7
        if (v !== null) f.current.pone(n, v)
      }
      marco = requestAnimationFrame(tic)
    }
    marco = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(marco)
  }, [va])
  return raya
}

const AN = 340
const BARRAS = 113
const enX = (t) => (t / SEGUNDOS) * AN

/**
 * Lo que sale de la cadena: la frase, con sus eses en azul. `datos` = sus muestras (null: se está armando) · zonas [[desde, hasta], …] (s)
 * con su `marca` · donde(): la vuelta que suena.
 */
export function OndaVoz({ datos, zonas = [], marca, donde, color = 'var(--color-produccion)' }) {
  const alturas = useMemo(() => (datos ? picos(datos, BARRAS) : Array(BARRAS).fill(0)), [datos])
  const raya = useRaya(donde, (n, v) => n.setAttribute('transform', `translate(${(AN * v).toFixed(1)} 0)`))
  return (
    <svg viewBox={`0 0 ${AN} 118`} className="block w-full rounded-3xl border border-zinc-200 bg-white" role="img" aria-label="La voz que sale de la cadena; en azul, las eses" data-onda-voz={datos ? 'lista' : 'armando'}>
      {marca && zonas.map(([a, z]) => <rect key={a} x={enX(a)} width={enX(z - a)} y="0" height="98" rx="6" data-zona-voz={marca} style={{ fill: MARCAS[marca], opacity: 0.25 }} />)}
      {alturas.map((p, i) => {
        const h = Math.max(1, Math.min(46, p * 74))
        return <rect key={i} x={(3 * i + 0.9).toFixed(1)} y={(50 - h).toFixed(1)} width="2.2" height={(2 * h).toFixed(1)} rx="1.1" style={{ fill: esEse(((i + 0.5) * SEGUNDOS) / BARRAS) ? AZUL : color }} />
      })}
      {FRASE.map((s) => (
        <text key={s.paso} x={Math.max(21, enX((s.a + s.z) / 2))} y="112" textAnchor="middle" fontSize="13" fontWeight="600" style={{ fill: 'var(--color-zinc-700)' }}>
          {s.texto}
        </text>
      ))}
      <path ref={raya} d="M0 2V98" strokeWidth="2" opacity="0" style={{ stroke: 'var(--color-zinc-800)' }} />
    </svg>
  )
}

/** El primer compás de una toma, para una respuesta: { antes, ahora } (dos tomas); en gris, como estaba bien. */
export function OndaChica({ valores: { antes, ahora } }) {
  const [a, b] = [antes, ahora].map((v) => picos(muestrasToma(v), 48, 0, LARGO_VOZ / 2))
  return (
    <svg viewBox="0 0 145 84" className="block w-full" data-onda-chica aria-hidden>
      {b.map((p, i) => {
        const [h, era] = [p, a[i]].map((v) => Math.max(1, Math.min(40, v * 62)))
        return (
          <g key={i}>
            <rect x={3 * i} y={42 - era} width="2.6" height={2 * era} rx="1.3" style={{ fill: 'var(--color-zinc-300)' }} />
            <rect x={3 * i} y={42 - h} width="2.6" height={2 * h} rx="1.3" opacity="0.85" style={{ fill: esEse(((i + 0.5) * SEGUNDOS) / 96) ? AZUL : 'var(--color-produccion)' }} />
          </g>
        )
      })}
    </svg>
  )
}
