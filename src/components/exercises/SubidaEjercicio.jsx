import { useEffect, useRef, useState } from 'react'
import { textoHz } from '../../audio/efectos.js'
import { acentoLeccion } from '../../content/index.js'
import { PUNTOS, SUBIDA, alturaEn, duracionTransicion, fallaSubida, hzDe } from '../../theory/cortes.js'
import { claro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import Rich from '../Rich.jsx'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'
import { useBufer } from './useBufer.js'

const W = 300
const H = 176
const [X0, XM, X1, ARRIBA, BASE] = [6, 196, 294, 26, 168]
const PLANA = Array(PUNTOS).fill(0.35)
const PARTES = { subida: 2, beat: 1 }

/**
 * Paso `subida` (S16 «Dibuja la subida», P2.11; propuesta: https://claude.ai/artifact/QdWBKiWMLwvRaJuSkPf3Vq): dos compases
 * de acordes y entra el beat. Con el dedo se dibuja cómo se abre el filtro de los acordes a lo largo de esos dos compases.
 * paso: { instruccion, avisos: { plana, abierta, pronto, corta: [título, texto] }, tituloBien, explicacion }
 * Dos intentos: oro con lo que falla (theory/cortes.js → `fallaSubida`); luego, la curva buena en ROJO y la tuya punteada.
 * PUNTÚA. Con teclado: ← → eligen el punto, ↑ ↓ lo mueven.
 */
export default function SubidaEjercicio({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const color = acentoLeccion(leccionId)
  useAvisarRonda(0)
  const [curva, setCurva] = useState(PLANA)
  const [mia, setMia] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null)
  const [foco, setFoco] = useState(null)
  const svg = useRef(null)
  const cabezal = useRef(null)
  const dedo = useRef(null)
  const { entra, total } = duracionTransicion(PARTES)
  const xDe = (s) => (s < entra ? X0 + (s / entra) * (XM - X0) : XM + ((s - entra) / (total - entra)) * (X1 - XM))
  const { sonando, oido, alternar } = useBufer({ id: 'transicion', ...PARTES, curva }, (s) => {
    const el = cabezal.current
    if (!el) return
    el.style.opacity = s === null || s < 0 ? 0 : 1
    if (s !== null) el.setAttribute('x', (xDe(s) - 1).toFixed(1))
  })
  const terminado = resultado !== null

  const y = (h) => BASE - h * (BASE - ARRIBA)
  const linea = (c) => Array.from({ length: 65 }, (_, i) => `${i ? 'L' : 'M'}${(X0 + ((XM - X0) * i) / 64).toFixed(1)} ${y(alturaEn(c, i / 64)).toFixed(1)}`).join('')

  const pintar = (e) => {
    const r = svg.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    const h = Math.max(0, Math.min(1, (BASE - ((e.clientY - r.top) / r.height) * H) / (BASE - ARRIBA)))
    const i = Math.max(0, Math.min(PUNTOS - 1, Math.floor(((x - X0) / (XM - X0)) * PUNTOS)))
    // Un dedo rápido se salta puntos: se rellenan en línea recta.
    const [j, k] = dedo.current ?? [i, h]
    const q = Math.abs(i - j)
    setCurva((c) => {
      const n = [...c]
      for (let z = 0; z <= q; z++) n[j + Math.sign(i - j) * z] = Math.round((q ? k + ((h - k) * z) / q : h) * 100) / 100
      return n
    })
    dedo.current = [i, h]
    setAviso(null)
  }
  const teclas = (e) => {
    if (terminado) return
    const lado = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    const sube = { ArrowUp: 0.05, ArrowDown: -0.05 }[e.key]
    if (!lado && !sube) return
    e.preventDefault()
    const i = foco ?? 0
    if (lado) return setFoco(Math.max(0, Math.min(PUNTOS - 1, i + lado)))
    setFoco(i)
    setAviso(null)
    setCurva((c) => c.map((h, k) => (k === i ? Math.round(Math.max(0, Math.min(1, h + sube)) * 100) / 100 : h)))
  }

  useEffect(() => {
    if (terminado) {
      return setAccion({
        label: 'Continuar',
        avanza: true,
        feedback: { tipo: resultado === 'bien' ? 'bien' : 'error', titulo: resultado === 'bien' ? paso.tituloBien : 'Así se abre mejor.', texto: paso.explicacion },
        onClick: () => {
          completar?.({ aciertos: resultado === 'bien' && intentos === 1 ? 1 : 0, total: 1 })
          siguiente()
        },
      })
    }
    setAccion({
      label: 'Comprobar',
      disabled: !oido,
      ayuda: oido || aviso ? null : sonando ? 'Escúchalo un momento' : 'Dale a Reproducir',
      feedback: aviso ? { tipo: 'mal', titulo: paso.avisos[aviso][0], texto: paso.avisos[aviso][1] } : null,
      onClick: () => {
        const falla = fallaSubida(curva)
        setIntentos(intentos + 1)
        if (!falla) {
          setAviso(null)
          setResultado('bien')
        } else if (intentos === 0) setAviso(falla)
        else {
          fallo?.(0)
          setMia(curva)
          setCurva(SUBIDA)
          setAviso(null)
          setResultado('rojo')
        }
      },
    })
  }, [terminado, resultado, oido, sonando, aviso, intentos, curva, paso, setAccion, siguiente, completar, fallo])

  const tono = resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color
  const tonoLinea = resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : tinta(color)
  return (
    <div className="flex flex-col gap-4" data-subida={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Rondas total={1} actual={0} hecha={terminado} />
      <p className="text-lg font-semibold leading-snug">
        <Rich>{paso.instruccion}</Rich>
      </p>
      <BotonBucle sonando={sonando} onClick={alternar} />
      <div className="rounded-3xl border border-zinc-200 bg-white p-3">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none rounded-2xl"
          style={{ touchAction: 'none' }}
          role="slider"
          tabIndex={terminado ? -1 : 0}
          aria-label={`Filtro, punto ${(foco ?? 0) + 1} de ${PUNTOS}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(curva[foco ?? 0] * 100)}
          aria-valuetext={textoHz(hzDe(curva[foco ?? 0]))}
          onKeyDown={teclas}
          onBlur={() => setFoco(null)}
          data-lienzo-subida
          onPointerDown={(e) => {
            if (terminado) return
            e.currentTarget.setPointerCapture?.(e.pointerId)
            dedo.current = null
            pintar(e)
            dedo.current ??= [0, 0]
          }}
          onPointerMove={(e) => dedo.current && !terminado && pintar(e)}
          onPointerUp={() => (dedo.current = null)}
          onPointerCancel={() => (dedo.current = null)}
        >
          <rect x={X0} y={ARRIBA} width={XM - X0} height={BASE - ARRIBA} rx="8" style={{ fill: 'var(--color-zinc-100)' }} />
          {[0.25, 0.5, 0.75].map((u) => (
            <line key={u} x1={X0 + u * (XM - X0)} x2={X0 + u * (XM - X0)} y1={ARRIBA} y2={BASE} strokeWidth={u === 0.5 ? 2 : 1} style={{ stroke: 'var(--color-zinc-200)' }} />
          ))}
          <text x={X0 + 6} y="17" style={{ fill: 'var(--color-zinc-600)', fontSize: 13, fontWeight: 600 }}>Filtro</text>
          <text x={X1} y="17" textAnchor="end" style={{ fill: 'var(--color-fijate-tinta)', fontSize: 13, fontWeight: 700 }}>Entra el beat</text>
          <path d={`${linea(curva)}L${XM} ${BASE}L${X0} ${BASE}Z`} style={{ fill: resultado ? tono : claro(color), opacity: resultado ? 0.2 : 1 }} />
          {mia && <path d={linea(mia)} data-otra-curva fill="none" strokeWidth="2" strokeDasharray="4 4" style={{ stroke: 'var(--color-zinc-400)' }} />}
          <path d={linea(curva)} fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: tonoLinea }} />
          {foco !== null && <circle cx={X0 + ((foco + 0.5) / PUNTOS) * (XM - X0)} cy={y(curva[foco])} r="7" strokeWidth="3" style={{ fill: 'var(--color-white)', stroke: tonoLinea }} />}
          {/* El beat: bombo (alto) y caja. */}
          {Array.from({ length: PARTES.beat * 4 }, (_, i) => {
            const a = (X1 - XM - 6) / (PARTES.beat * 4)
            const alto = i % 2 ? 84 : 122
            return <rect key={i} x={XM + 6 + i * a} y={BASE - alto} width={a - 4} height={alto} rx="4" style={{ fill: 'var(--color-zinc-300)' }} />
          })}
          <rect x={XM} y={ARRIBA - 4} width="3" height={BASE - ARRIBA + 4} rx="1.5" style={{ fill: 'var(--color-fijate)' }} />
          <rect ref={cabezal} x={X0} y={ARRIBA} width="2" height={BASE - ARRIBA} rx="1" style={{ fill: 'var(--color-sky-500)', opacity: 0 }} />
        </svg>
      </div>
    </div>
  )
}

/** El botón Reproducir / Parar de un bucle (S16 y S17). */
export function BotonBucle({ sonando, onClick }) {
  return (
    <Pulsable
      onClick={onClick}
      data-panel-play
      aria-pressed={sonando}
      className={`flex min-h-12 items-center gap-3 self-start rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
        sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
      }`}
    >
      <IconoPlay sonando={sonando} />
      {sonando ? 'Parar' : 'Reproducir'}
    </Pulsable>
  )
}
