import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AHORA,
  FAMILIA,
  GENEROS,
  HIJOS,
  IDEAS,
  PESO_REGION,
  POR_ID,
  REGION,
  REGIONES,
  TENDENCIAS,
  acomodar,
  caminoPresencia,
  colorDe,
  finDe,
  generaciones,
  linaje,
  loEscuchaban,
  lomasDe,
  manchasRegion,
  presencia,
  xDe,
} from '../content/historia.js'
import { guardarNacimiento, leerNacimiento } from '../progress/historia.js'
import { rutas } from '../router.js'
import { tinta } from '../ui/color.js'
import { Atras, Cerrar } from '../ui/Iconos.jsx'
import { RESORTE, itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO } from '../ui/vidrio.js'

/**
 * HISTORIA DE LA MÚSICA (#/historia; herramienta, se abre desde Herramientas; pedido del usuario 2026-12-19): el árbol de
 * los géneros de 1600 a hoy. Eje vertical = familias (bandas), eje horizontal = tiempo. Tres capas que se prenden y
 * apagan: TAMAÑO del punto = impacto en el mundo, MANCHA detrás = qué tan presente estuvo en cada época (hasta hoy) y
 * FONDO = de qué región del mundo viene (manchas difuminadas que se enciman). Tocar un género enciende su linaje (lo que
 * vino antes y lo que salió de él) y abre su ficha en un panel que NO tapa el mapa (no es una Hoja modal). Arriba, las
 * generaciones de tu familia según tu año de nacimiento (progress/historia.js). Datos en content/historia.js.
 */
const ACENTO = 'var(--color-neutro)'
const ANCHO_PANEL = 420

export default function Historia() {
  const [sel, setSel] = useState(null)
  const [gen, setGen] = useState(null)
  const [nac, setNac] = useState(leerNacimiento)
  const [capas, setCapas] = useState({ im: true, pr: true, rg: true })
  const [reg, setReg] = useState(null)
  const wrap = useRef(null)
  const reducir = useReducedMotion()
  const L = useMemo(() => acomodar(capas.im), [capas.im])
  const gens = useMemo(() => generaciones(nac), [nac])

  const ancho = () => window.matchMedia('(min-width: 1024px)').matches
  const mover = (opciones) => window.scrollTo({ ...opciones, behavior: reducir ? 'auto' : 'smooth' })
  /** Lleva el mapa hasta un género (de lado dentro del mapa; de arriba abajo, la página). */
  const irA = (id, deLado = true) => {
    const p = L.pos[id]
    const w = wrap.current
    if (!p || !w) return
    const visible = ancho() ? w.clientWidth - ANCHO_PANEL - 30 : w.clientWidth
    if (deLado) w.scrollTo({ left: Math.max(0, p.x - visible * 0.3), behavior: reducir ? 'auto' : 'smooth' })
    const top = w.getBoundingClientRect().top + window.scrollY + p.y
    mover({ top: Math.max(0, top - window.innerHeight * (ancho() ? 0.4 : 0.14)) })
  }
  const abrir = (id, deLado = true) => {
    setSel(id)
    requestAnimationFrame(() => irA(id, deLado))
  }

  useEffect(() => {
    const cerrar = (e) => e.key === 'Escape' && setSel(null)
    window.addEventListener('keydown', cerrar)
    return () => window.removeEventListener('keydown', cerrar)
  }, [])

  const elegirGen = (id) => {
    setGen(id)
    const g = gens.find((x) => x.id === id)
    wrap.current?.scrollTo({ left: g ? Math.max(0, xDe(g.a) - 60) : 0, behavior: reducir ? 'auto' : 'smooth' })
  }
  const elegirReg = (id) => {
    const nuevo = reg === id ? null : id
    setReg(nuevo)
    if (!nuevo) return
    const g = GENEROS.filter((x) => x.rg.some(([r, w]) => r === nuevo && w === 3)).sort((a, b) => b.im - a.im)[0]
    if (g) wrap.current?.scrollTo({ left: Math.max(0, L.pos[g.id].x - wrap.current.clientWidth * 0.3), behavior: reducir ? 'auto' : 'smooth' })
  }
  const cambiarCapa = (k) => {
    setCapas((c) => ({ ...c, [k]: !c[k] }))
    if (k === 'rg') setReg(null)
  }

  return (
    <div className="flex min-h-dvh flex-col" data-historia>
      <header className="pointer-events-none sticky top-0 z-20">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 pt-3 pb-2">
          <Pulsable
            href={rutas.herramientas()}
            aria-label="Volver a Herramientas"
            className={`pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
          >
            <Atras className="size-6" />
          </Pulsable>
        </div>
      </header>

      <motion.main variants={lista} initial="oculta" animate="visible" className="flex w-full flex-col pb-24">
        <motion.section variants={itemLista} className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-5 pt-1 pb-5">
          <div className="flex flex-col gap-1">
            <span className="font-juego text-base uppercase tracking-wide text-zinc-500">Historia de la música</span>
            <h1 className="font-titulo text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">El árbol de la música</h1>
            <p className="mt-2 max-w-2xl text-lg leading-relaxed text-zinc-600">
              400 años de géneros que se mezclan, de los tambores de África occidental a los corridos tumbados. Toca uno.
            </p>
          </div>
          <Generaciones gens={gens} gen={gen} onGen={elegirGen} nac={nac} onNac={(n) => (setNac(n), guardarNacimiento(n))} onBuscar={(id) => abrir(id)} />
          <Capas capas={capas} onCapa={cambiarCapa} reg={reg} onReg={elegirReg} />
        </motion.section>

        <motion.div variants={itemLista}>
          <Mapa L={L} capas={capas} sel={sel} gen={gens.find((g) => g.id === gen)} gens={gens} reg={reg} wrap={wrap} onElegir={(id) => abrir(id, false)} />
        </motion.div>
        <p className="mx-auto w-full max-w-5xl px-5 pt-3 text-sm leading-relaxed text-zinc-500">
          Fechas aproximadas: un género nace poco a poco. El impacto y la presencia (de 0 a 10, comparada con la música de su
          época) son estimaciones a partir de ventas, listas, radio y streaming; no hay una cifra de reproducciones comparable
          entre 1920 y hoy.
        </p>

        <Familia gens={gens} nac={nac} onElegir={abrir} />
        <Ideas onElegir={abrir} />
        <Tendencias />
      </motion.main>

      <AnimatePresence>{sel && <PanelGenero key="panel" id={sel} gens={gens} onCerrar={() => setSel(null)} onElegir={abrir} />}</AnimatePresence>
    </div>
  )
}

/* ---------- controles ---------- */

function Generaciones({ gens, gen, onGen, nac, onNac, onBuscar }) {
  const opciones = [{ id: null, nombre: 'Todo', rango: '1600–hoy' }, ...gens.map((g) => ({ id: g.id, nombre: g.nombre, rango: `${g.a}–${g.z >= AHORA ? 'hoy' : String(g.z).slice(2)}` }))]
  return (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
      <div role="group" aria-label="Generación" className="flex flex-wrap gap-1.5">
        {opciones.map((o) => {
          const activa = o.id === gen
          return (
            <Pulsable
              key={o.nombre}
              aria-pressed={activa}
              data-generacion={o.id ?? 'todo'}
              onClick={() => onGen(o.id)}
              className={`flex min-h-12 flex-col items-center justify-center rounded-2xl border-2 px-3.5 py-1 leading-tight ${
                activa ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-800'
              }`}
            >
              <span className="font-semibold">{o.nombre}</span>
              <span className={`font-dato text-sm tabular-nums ${activa ? 'opacity-75' : 'text-zinc-500'}`}>{o.rango}</span>
            </Pulsable>
          )
        })}
      </div>
      <label className="flex flex-col gap-1 text-sm font-semibold text-zinc-600">
        Naciste en
        <input
          type="number"
          inputMode="numeric"
          min={1940}
          max={2020}
          defaultValue={nac}
          data-nacimiento
          onChange={(e) => {
            const n = Math.round(Number(e.target.value))
            if (n >= 1940 && n <= 2020) onNac(n)
          }}
          className="h-12 w-24 rounded-2xl border-2 border-zinc-200 bg-white px-3 font-dato text-base text-zinc-900 tabular-nums"
        />
      </label>
      <Buscar onElegir={onBuscar} />
    </div>
  )
}

const normal = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const sinParentesis = (s) => s.replace(/ \(.*\)$/, '').replace(/ «.*»$/, '')

/** Busca géneros y artistas («Bad Bunny» → Urbano latino). */
function Buscar({ onElegir }) {
  const [q, setQ] = useState('')
  const [abierto, setAbierto] = useState(false)
  const res = useMemo(() => {
    const t = normal(q.trim())
    if (t.length < 2) return []
    const out = []
    const visto = new Set()
    const sumar = (g, artista) => {
      const k = g.id + (artista || '')
      if (!visto.has(k)) visto.add(k), out.push({ g, artista })
    }
    GENEROS.forEach((g) => normal(g.n).includes(t) && sumar(g, null))
    GENEROS.forEach((g) => [...g.a, ...(g.x || [])].forEach((a) => normal(a).includes(t) && sumar(g, sinParentesis(a))))
    return out.slice(0, 8)
  }, [q])
  return (
    <div className="relative min-w-0 flex-1 basis-48 sm:max-w-sm">
      <label className="flex flex-col gap-1 text-sm font-semibold text-zinc-600">
        Busca un género o artista
        <input
          type="search"
          value={q}
          autoComplete="off"
          placeholder="Bad Bunny, salsa, techno…"
          data-buscar-historia
          onChange={(e) => (setQ(e.target.value), setAbierto(true))}
          onFocus={() => setAbierto(true)}
          onBlur={() => setTimeout(() => setAbierto(false), 150)}
          className="h-12 w-full rounded-2xl border-2 border-zinc-200 bg-white px-3 text-base text-zinc-900 placeholder:text-zinc-500"
        />
      </label>
      {abierto && q.trim().length >= 2 && (
        <div role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg">
          {res.length ? (
            res.map(({ g, artista }) => (
              <button
                key={g.id + (artista || '')}
                type="button"
                role="option"
                aria-selected={false}
                data-resultado={g.id}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (setAbierto(false), setQ(''), onElegir(g.id))}
                className="flex min-h-11 w-full items-center gap-2.5 border-b border-zinc-100 px-3.5 py-2 text-left last:border-0"
              >
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: colorDe(g) }} />
                <span className="min-w-0 flex-1 truncate text-zinc-900">{artista || g.n}</span>
                <span className="shrink-0 text-sm text-zinc-500">{artista ? g.n : <span className="font-dato">{g.y}</span>}</span>
              </button>
            ))
          ) : (
            <p className="px-3.5 py-3 text-zinc-500">Sin resultados</p>
          )}
        </div>
      )}
    </div>
  )
}

/** Las tres capas (con su dibujito: así se entienden sin explicación) y, con la de regiones, las regiones. */
function Capas({ capas, onCapa, reg, onReg }) {
  const CAPAS = [
    {
      id: 'im',
      texto: 'Tamaño = impacto',
      dibujo: (
        <>
          <circle cx="8" cy="14" r="3" />
          <circle cx="20" cy="14" r="5" />
          <circle cx="35" cy="14" r="8" />
        </>
      ),
    },
    {
      id: 'pr',
      texto: 'Mancha = presencia en el tiempo',
      dibujo: (
        <>
          <path d="M4 14C10 13 14 7 22 6S36 9 42 8V20C36 19 30 23 22 22S10 15 4 14Z" opacity=".35" />
          <circle cx="5" cy="14" r="3.5" />
        </>
      ),
    },
    {
      id: 'rg',
      texto: 'Fondo = región del mundo',
      dibujo: (
        <>
          <ellipse cx="16" cy="14" rx="14" ry="11" opacity=".35" />
          <ellipse cx="28" cy="14" rx="14" ry="11" opacity=".25" />
        </>
      ),
    },
  ]
  return (
    <div className="flex flex-col gap-2.5">
      <div role="group" aria-label="Capas del mapa" className="flex flex-wrap gap-1.5">
        {CAPAS.map((c) => (
          <Pulsable
            key={c.id}
            aria-pressed={capas[c.id]}
            data-capa={c.id}
            onClick={() => onCapa(c.id)}
            className={`flex min-h-11 items-center gap-2 rounded-2xl border-2 py-1 pr-3.5 pl-2 font-semibold ${
              capas[c.id] ? 'border-zinc-900 bg-white text-zinc-900' : 'border-zinc-200 bg-white text-zinc-500'
            }`}
          >
            <svg viewBox="0 0 44 28" className={`h-7 w-11 shrink-0 fill-current ${capas[c.id] ? '' : 'opacity-40'}`} aria-hidden>
              {c.dibujo}
            </svg>
            {c.texto}
          </Pulsable>
        ))}
      </div>
      {capas.rg && (
        <div role="group" aria-label="Regiones del mundo" className="flex flex-wrap gap-1.5">
          {REGIONES.map((r) => {
            const activa = reg === r.id
            return (
              <Pulsable
                key={r.id}
                aria-pressed={activa}
                data-region={r.id}
                onClick={() => onReg(r.id)}
                className={`flex min-h-10 items-center gap-1.5 rounded-full border-2 py-0.5 pr-3 pl-1 text-sm font-semibold text-zinc-800 ${activa ? '' : 'border-zinc-200 bg-white'}`}
                style={activa ? { borderColor: r.color, background: `color-mix(in srgb, ${r.color} 16%, var(--color-white))` } : undefined}
              >
                <span className="size-7 rounded-full" style={{ background: `radial-gradient(circle, ${r.color} 0, transparent 72%)` }} />
                {r.nombre}
              </Pulsable>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ---------- el mapa ---------- */

const ANIOS = [1600, 1700, 1800, ...Array.from({ length: 13 }, (_, i) => 1900 + i * 10)]

function Mapa({ L, capas, sel, gen, gens, reg, wrap, onElegir }) {
  const etiquetas = useRef(null)
  // Los nombres de las familias se quedan a la izquierda al deslizar el mapa (sin volver a pintar).
  useEffect(() => {
    const w = wrap.current
    let raf = 0
    const fijar = () => {
      raf = 0
      etiquetas.current?.setAttribute('transform', `translate(${w.scrollLeft},0)`)
    }
    const alMover = () => raf || (raf = requestAnimationFrame(fijar))
    w.addEventListener('scroll', alMover, { passive: true })
    fijar()
    return () => w.removeEventListener('scroll', alMover)
  }, [wrap, L])

  const on = useMemo(() => (sel ? linaje(sel) : null), [sel])
  const tieneReg = (g) => !!reg && g.rg.some(([r]) => r === reg)
  // Qué se apaga: con un género elegido, lo que no es su linaje; con una generación, lo que no escuchaban; con una
  // región, lo que no viene de ella.
  const apagado = (g) => (on ? !on.has(g.id) : gen ? !loEscuchaban(g, gen) : reg ? !tieneReg(g) : false)
  const { W, H, pos, bandas, ejes, inventos } = L
  const transicion = 'opacity .2s'

  return (
    <div ref={wrap} className="overflow-x-auto overscroll-x-contain border-y border-zinc-200 bg-fondo" data-mapa-historia data-sin-arrastre>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block" role="img" aria-label="Árbol de géneros musicales en el tiempo">
        <defs>
          {REGIONES.map((r) => (
            <radialGradient key={r.id} id={`hist-rg-${r.id}`}>
              <stop offset="0" style={{ stopColor: r.color, stopOpacity: 0.42 }} />
              <stop offset="0.55" style={{ stopColor: r.color, stopOpacity: 0.17 }} />
              <stop offset="1" style={{ stopColor: r.color, stopOpacity: 0 }} />
            </radialGradient>
          ))}
        </defs>
        {bandas.map((b, i) => i % 2 === 1 && <rect key={b.id} x="0" y={b.top} width={W} height={b.h} style={{ fill: 'var(--color-zinc-100)', opacity: 0.6 }} />)}
        {gens.map((g) => {
          const a = xDe(Math.max(g.a, 1900))
          const z = xDe(g.z)
          return (
            <rect
              key={g.id}
              x={a}
              y="0"
              width={Math.max(0, z - a)}
              height={H}
              style={{ fill: gen?.id === g.id ? 'var(--color-fijate)' : 'var(--color-zinc-900)', opacity: gen?.id === g.id ? 0.16 : 0.035 }}
            />
          )
        })}
        {ANIOS.map((a) => (
          <line key={a} x1={xDe(a)} x2={xDe(a)} y1="0" y2={H} style={{ stroke: 'var(--color-zinc-200)' }} />
        ))}
        <line x1={xDe(AHORA)} x2={xDe(AHORA)} y1="0" y2={H} strokeWidth="2" strokeDasharray="4 4" style={{ stroke: 'var(--color-fijate)' }} />
        {ejes.map((ay, i) => (
          <g key={ay} className="font-dato" fontSize="13">
            {ANIOS.map((a) => (
              <text key={a} x={xDe(a) + 4} y={ay} style={{ fill: 'var(--color-zinc-500)' }}>
                {a}
              </text>
            ))}
            <text x={xDe(AHORA) + 6} y={ay} style={{ fill: 'var(--color-fijate-tinta)' }}>
              Hoy
            </text>
            {(i === 0 || i === ejes.length - 1) &&
              gens.map((g) => (
                <text
                  key={g.id}
                  x={(xDe(Math.max(g.a, 1900)) + xDe(g.z)) / 2}
                  y={i === 0 ? ay - 22 : ay + 20}
                  textAnchor="middle"
                  className="font-sans font-semibold"
                  style={{ fill: gen?.id === g.id ? 'var(--color-fijate-tinta)' : 'var(--color-zinc-500)' }}
                >
                  {g.nombre}
                </text>
              ))}
          </g>
        ))}

        {/* Fondo: de qué región del mundo viene (se enciman) */}
        {capas.rg &&
          GENEROS.map((g) =>
            manchasRegion(g, pos[g.id]).map((m) => (
              <ellipse
                key={g.id + m.r}
                data-region-mancha={m.r}
                cx={m.cx}
                cy={m.cy}
                rx={m.rx}
                ry={m.ry}
                fill={`url(#hist-rg-${m.r})`}
                style={{ opacity: reg ? (m.r === reg ? 1 : 0.06) : on || gen ? 0.45 : 1, transition: transicion }}
              />
            )),
          )}

        {/* Mancha de presencia de cada género, hasta hoy */}
        {capas.pr &&
          GENEROS.map((g) => (
            <path
              key={g.id}
              data-presencia={g.id}
              d={caminoPresencia(g, pos[g.id])}
              style={{ fill: colorDe(g), opacity: apagado(g) ? 0.05 : on || gen || reg ? 0.34 : 0.18, transition: transicion }}
            />
          ))}

        {/* Ramas: de cada padre a su hijo, del color del padre */}
        {GENEROS.flatMap((g) =>
          g.p.map((pid) => {
            const a = pos[pid]
            const b = pos[g.id]
            const dx = Math.max(30, (b.x - a.x) / 2)
            const encendida = on && on.has(pid) && on.has(g.id)
            return (
              <path
                key={pid + g.id}
                d={`M${a.x} ${a.y}C${a.x + dx} ${a.y},${b.x - dx} ${b.y},${b.x} ${b.y}`}
                fill="none"
                strokeWidth={encendida ? 2.6 : 1.6}
                style={{ stroke: colorDe(POR_ID[pid]), opacity: encendida ? 1 : on || gen || reg ? 0.07 : 0.35, transition: transicion }}
              />
            )
          }),
        )}

        {inventos.map((t) => (
          <g key={t.y}>
            <rect x={t.x - 5} y={t.yy - 5} width="10" height="10" transform={`rotate(45 ${t.x} ${t.yy})`} style={{ fill: 'var(--color-zinc-500)' }} />
            <text x={t.x + 12} y={t.yy + 4.5} fontSize="13" style={{ fill: 'var(--color-zinc-600)' }}>
              <tspan className="font-dato">{t.y}</tspan> · {t.n}
            </text>
          </g>
        ))}

        {/* Géneros */}
        {GENEROS.map((g) => {
          const p = pos[g.id]
          const elegido = g.id === sel
          return (
            <g
              key={g.id}
              data-genero={g.id}
              tabIndex={0}
              role="button"
              aria-label={`${g.n}, ${g.y}`}
              aria-pressed={elegido}
              className="cursor-pointer outline-none"
              style={{ opacity: apagado(g) ? 0.22 : 1, transition: transicion }}
              onClick={() => onElegir(g.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onElegir(g.id))}
            >
              <rect x={p.x - p.r - 4} y={p.y - 15} width={p.w + p.r * 2 + 14} height="30" fill="transparent" />
              <circle cx={p.x} cy={p.y} r={p.r} strokeWidth={elegido ? 3.5 : 2.5} style={{ fill: colorDe(g), stroke: elegido ? 'var(--color-fijate)' : 'var(--color-fondo)' }} />
              <text x={p.x + p.r + 5} y={p.y + 4.5} fontSize="13" className={elegido ? 'font-bold' : undefined} style={{ fill: 'var(--color-zinc-900)' }}>
                {g.n}
              </text>
            </g>
          )
        })}

        {/* Nombre de cada familia, fijo a la izquierda */}
        <g ref={etiquetas}>
          {bandas.map((b) => (
            <g key={b.id}>
              <rect x="8" y={b.top + 6} width={b.nombre.length * 8 + 32} height="26" rx="13" style={{ fill: 'var(--color-fondo)', opacity: 0.92 }} />
              <circle cx="22" cy={b.top + 19} r="5" style={{ fill: b.color }} />
              <text x="33" y={b.top + 24} fontSize="14" className="font-titulo font-bold" style={{ fill: 'var(--color-zinc-900)' }}>
                {b.nombre}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}

/* ---------- ficha del género ---------- */

function Ficha({ id, onElegir }) {
  const g = POR_ID[id]
  return (
    <Pulsable data-ir={id} onClick={() => onElegir(id)} className="flex min-h-10 items-center gap-2 rounded-full border-2 border-zinc-200 bg-white py-1 pr-3 pl-2.5 text-sm font-semibold text-zinc-800">
      <span className="size-2.5 rounded-full" style={{ background: colorDe(g) }} />
      {g.n}
    </Pulsable>
  )
}

/** Presencia del género en el tiempo, en chico, con las franjas de las generaciones de tu familia. */
function MiniPresencia({ g, gens }) {
  const A = Math.min(g.pr[0][0], 1900)
  const xs = (t) => ((t - A) / (AHORA - A)) * 300
  const ys = (v) => 54 - v * 5
  const puntos = []
  for (let t = Math.max(A, g.pr[0][0]); t <= finDe(g); t += 2) puntos.push(`${xs(t).toFixed(1)} ${ys(presencia(g, t)).toFixed(1)}`)
  puntos.push(`${xs(finDe(g))} ${ys(presencia(g, finDe(g)))}`)
  return (
    <svg viewBox="0 0 300 56" preserveAspectRatio="none" className="mt-2 block h-14 w-full" aria-label="Presencia en el tiempo">
      {gens.map((x) => (
        <rect key={x.id} x={xs(Math.max(x.a, A))} y="0" width={Math.max(0, xs(x.z) - xs(Math.max(x.a, A)))} height="56" style={{ fill: 'var(--color-zinc-900)', opacity: 0.05 }} />
      ))}
      <path d={`M${xs(g.pr[0][0])} 54L${puntos.join('L')}L${xs(finDe(g))} 54Z`} style={{ fill: colorDe(g), opacity: 0.35 }} />
      <path d={`M${puntos.join('L')}`} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" style={{ stroke: colorDe(g) }} />
    </svg>
  )
}

function PanelGenero({ id, gens, onCerrar, onElegir }) {
  const g = POR_ID[id]
  const caja = useRef(null)
  // Con llaves: en Chromium nuevo scrollTo devuelve una promesa, y React la tomaría por la limpieza del efecto.
  useEffect(() => {
    caja.current?.scrollTo(0, 0)
  }, [id])
  const quien = gens.filter((x) => loEscuchaban(g, x)).map((x) => x.quien)
  const quienTexto = quien.length > 1 ? `${quien.slice(0, -1).join(', ')} y ${quien.at(-1)}` : quien[0]
  const hijos = (HIJOS[id] || []).slice().sort((a, b) => POR_ID[a].y - POR_ID[b].y)
  return (
    <motion.aside
      ref={caja}
      role="dialog"
      aria-label={`Ficha de ${g.n}`}
      data-panel-historia={id}
      initial={{ y: '105%' }}
      animate={{ y: 0 }}
      exit={{ y: '105%' }}
      transition={RESORTE.suave}
      className="fixed inset-x-0 bottom-0 z-30 max-h-[70dvh] overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white px-5 pt-4 shadow-2xl lg:inset-x-auto lg:top-4 lg:right-4 lg:bottom-4 lg:max-h-none lg:w-[420px] lg:rounded-3xl"
      style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-sm font-semibold text-zinc-700">
          <span className="size-2.5 rounded-full" style={{ background: colorDe(g) }} />
          {FAMILIA[g.f].nombre}
        </span>
        <Pulsable onClick={onCerrar} aria-label="Cerrar la ficha" className="grid size-11 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-700">
          <Cerrar className="size-5" />
        </Pulsable>
      </div>
      <h2 className="mt-2 font-titulo text-3xl font-extrabold leading-tight tracking-tight">{g.n}</h2>
      <p className="text-zinc-600">
        <span className="font-dato tabular-nums">{g.y}</span> · {g.o}
      </p>

      <div className="mt-4 rounded-2xl bg-fijate-suave p-3.5">
        <p className="text-zinc-800">
          Su mejor época:{' '}
          <b className="font-dato font-medium tabular-nums">
            {g.pk[0]}–{g.pk[1] >= AHORA ? 'hoy' : g.pk[1]}
          </b>
          {quienTexto && (
            <>
              <br />
              La escuchaban: <b>{quienTexto}</b>
            </>
          )}
        </p>
        <MiniPresencia g={g} gens={gens} />
        <div className="mt-1 flex justify-between font-dato text-sm text-zinc-600 tabular-nums">
          <span>{Math.min(g.pr[0][0], 1900)}</span>
          <span>Presencia hoy: {Math.round(presencia(g, AHORA))}/10</span>
          <span>hoy</span>
        </div>
      </div>

      <h3 className="mt-5 font-titulo text-lg font-bold">Impacto en el mundo: {g.im} de 10</h3>
      <div className="mt-1.5 flex gap-1" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-2 flex-1 rounded-full" style={{ background: i < g.im ? colorDe(g) : 'var(--color-zinc-200)' }} />
        ))}
      </div>

      <h3 className="mt-5 font-titulo text-lg font-bold">De dónde viene y dónde pegó</h3>
      <div className="mt-1.5 flex flex-col gap-1.5">
        {g.rg.map(([r, w]) => (
          <div key={r} className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)] items-center gap-3">
            <span className="flex items-center gap-2 font-semibold text-zinc-800">
              <span className="size-3 shrink-0 rounded-full" style={{ background: REGION[r].color }} />
              {REGION[r].nombre}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 rounded-full" style={{ width: `${(w / 3) * 100}%`, background: REGION[r].color }} />
              <span className="shrink-0 text-sm text-zinc-500">{PESO_REGION[w]}</span>
            </span>
          </div>
        ))}
      </div>

      <p className="mt-5 text-lg leading-relaxed text-zinc-700">{g.d}</p>
      <h3 className="mt-4 font-semibold text-zinc-900">Cómo suena</h3>
      <p className="text-zinc-600">{g.s}</p>
      <h3 className="mt-3 font-semibold text-zinc-900">Por qué le gustó a la gente</h3>
      <p className="text-zinc-600">{g.g}</p>

      <h3 className="mt-5 font-titulo text-lg font-bold">Los que más influyeron</h3>
      <ul className="mt-1.5 flex flex-col gap-1.5">
        {g.a.map((a) => (
          <li key={a} className="rounded-xl bg-zinc-100 px-3 py-2 font-semibold text-zinc-800">
            {a}
          </li>
        ))}
      </ul>
      {g.x?.length > 0 && (
        <>
          <h3 className="mt-5 font-titulo text-lg font-bold">También aportaron</h3>
          <p className="text-zinc-600">{g.x.join(' · ')}</p>
        </>
      )}
      <h3 className="mt-5 font-titulo text-lg font-bold">Viene de</h3>
      {g.p.length ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {g.p.map((p) => (
            <Ficha key={p} id={p} onElegir={onElegir} />
          ))}
        </div>
      ) : (
        <p className="text-zinc-600">Es una de las raíces del árbol.</p>
      )}
      <h3 className="mt-5 font-titulo text-lg font-bold">Dio origen a</h3>
      {hijos.length ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {hijos.map((k) => (
            <Ficha key={k} id={k} onElegir={onElegir} />
          ))}
        </div>
      ) : (
        <p className="text-zinc-600">Todavía está creciendo: sus hijos quizá aún no tienen nombre.</p>
      )}
    </motion.aside>
  )
}

/* ---------- abajo del mapa ---------- */

function Familia({ gens, nac, onElegir }) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-5 pt-10" data-familia-historia>
      <h2 className="font-titulo text-2xl font-bold tracking-tight sm:text-3xl">Lo que sonaba en tu familia</h2>
      <p className="max-w-2xl text-lg leading-relaxed text-zinc-600">
        Si naciste en <span className="font-dato">{nac}</span>, esto es lo que más sonaba cuando cada generación tenía entre 13 y 27 años.
      </p>
      <div className="mt-1 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3">
        {gens.map((x) => {
          const top = lomasDe(x)
          return (
            <article key={x.id} className="flex flex-col gap-2 rounded-3xl border-2 border-zinc-200 bg-white p-4">
              <h3 className="font-titulo text-xl font-bold">{x.nombre}</h3>
              <p className="-mt-1 text-sm text-zinc-500">
                Jóvenes entre <span className="font-dato">{x.a}</span> y <span className="font-dato">{x.z >= AHORA ? 'hoy' : x.z}</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {top.map((g) => (
                  <Ficha key={g.id} id={g.id} onElegir={onElegir} />
                ))}
              </div>
              {top.length > 0 && <p className="text-sm text-zinc-600">Por ejemplo: {top.slice(0, 3).map((g) => sinParentesis(g.a[0])).join(', ')}.</p>}
            </article>
          )
        })}
      </div>
    </section>
  )
}

function Ideas({ onElegir }) {
  return (
    <section className="mt-12 bg-zinc-900 py-10 text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-5">
        <h2 className="font-titulo text-2xl font-bold tracking-tight sm:text-3xl">Lo que a la gente siempre le gusta</h2>
        <p className="max-w-2xl text-lg leading-relaxed opacity-75">Cambian los instrumentos y las modas, pero esto se repite en cada generación.</p>
        <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-x-8 gap-y-6">
          {IDEAS.map((idea) => (
            <div key={idea.titulo} className="flex flex-col gap-1.5">
              <h3 className="font-titulo text-xl font-bold">{idea.titulo}</h3>
              <p className="leading-relaxed opacity-80">{idea.texto}</p>
              <div className="mt-1 flex flex-wrap items-center gap-1 text-sm">
                {idea.generos.map((id, i) => (
                  <span key={id} className="flex items-center gap-1">
                    {i > 0 && <span aria-hidden className="opacity-50">→</span>}
                    <button type="button" onClick={() => onElegir(id)} className="min-h-9 rounded-full border border-current/40 px-2.5 py-0.5 opacity-90">
                      {POR_ID[id].n}
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Tendencias() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-5 pt-10">
      <h2 className="font-titulo text-2xl font-bold tracking-tight sm:text-3xl">Hacia dónde va la música de tu época</h2>
      <p className="max-w-2xl text-lg leading-relaxed text-zinc-600">Señales que ya se ven. Es una lectura de tendencias, no una predicción segura.</p>
      <div className="mt-2 flex flex-col">
        {TENDENCIAS.map((t) => (
          <div key={t.titulo} className="grid gap-1 border-t border-zinc-200 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] sm:gap-6">
            <b className="font-titulo text-lg leading-snug" style={{ color: tinta(ACENTO) }}>
              {t.titulo}
            </b>
            <p className="leading-relaxed text-zinc-600">{t.texto}</p>
          </div>
        ))}
      </div>
      <p className="text-sm leading-relaxed text-zinc-500">
        Contexto: Spotify cuenta una reproducción a partir de 30 segundos; Luminate (2023) reporta más de 100 000 canciones nuevas al día;
        los éxitos de las listas de EE. UU. bajaron de unos 4 min 30 s a principios de los 90 a cerca de 3 min 30 s (aprox.).
      </p>
    </section>
  )
}
