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
import { Atras, Cerrar, Libro, Reproducir } from '../ui/Iconos.jsx'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO, VIDRIO_PANEL } from '../ui/vidrio.js'

/**
 * HISTORIA DE LA MÚSICA (#/historia; herramienta, se abre desde Herramientas; pedido del usuario 2026-12-19): el árbol de
 * los géneros de 1600 a hoy. Eje vertical = familias (bandas), eje horizontal = tiempo. Tres capas que se prenden y
 * apagan: TAMAÑO del punto = impacto en el mundo, MANCHA detrás = qué tan presente estuvo en cada época (hasta hoy) y
 * FONDO = de qué región del mundo viene (manchas difuminadas que se enciman). Datos en content/historia.js.
 *
 * El MAPA es el fondo de toda la pantalla (se mueve en las dos direcciones y tiene ZOOM: dos dedos, Ctrl + rueda o los
 * botones + y −) y los FILTROS flotan arriba en vidrio, siempre a la vista (pedido del usuario): buscar, Época (las
 * generaciones de tu familia según tu año de nacimiento, progress/historia.js), Capas y Región; cada uno abre su menú
 * flotante. Tocar un género enciende su linaje y abre su ficha en un panel que NO tapa el mapa (no es una Hoja modal);
 * el libro abre «Tu familia y tendencias» (lo que sonaba en cada generación, lo que se repite y hacia dónde va).
 */
const ACENTO = 'var(--color-neutro)'
const ANCHO_PANEL = 420
/** Alto de los filtros flotantes y de las dos tiras de años (arriba y abajo), en px. El mapa empieza debajo de
 *  los filtros y de la tira de arriba (TOPE, más la zona segura del iPhone; se mide en `vista.current.tope`). */
const FILTROS = 108
const EJE_ARRIBA = 40
const EJE_ABAJO = 26
const TOPE = FILTROS + EJE_ARRIBA
const ZMIN = 0.25
const ZMAX = 2.5
const limitar = (z) => Math.min(ZMAX, Math.max(ZMIN, z))
const esAncho = () => window.matchMedia('(min-width: 1024px)').matches

export default function Historia() {
  const [sel, setSel] = useState(null)
  const [mas, setMas] = useState(false)
  const [menu, setMenu] = useState(null)
  const [gen, setGen] = useState(null)
  const [nac, setNac] = useState(leerNacimiento)
  const [capas, setCapas] = useState({ im: true, pr: true, rg: true })
  const [reg, setReg] = useState(null)
  const [z, setZ] = useState(1)
  const [ancho, setAncho] = useState(esAncho)
  const wrap = useRef(null)
  const svg = useRef(null)
  const etiquetas = useRef(null)
  const interior = useRef(null)
  const tiras = useRef([])
  const vista = useRef({ z: 1, fin: 0, tope: TOPE })
  const T = () => vista.current.tope
  const reducir = useReducedMotion()
  const L = useMemo(() => acomodar(capas.im), [capas.im])
  const gens = useMemo(() => generaciones(nac), [nac])
  const panel = !!sel || mas

  /* ---------- zoom y movimiento del mapa ---------- */

  const fijarEtiquetas = () => {
    const w = wrap.current
    if (!w) return
    etiquetas.current?.setAttribute('transform', `translate(${w.scrollLeft / vista.current.z},0)`)
    // Las tiras de años (fuera del mapa) siguen al mapa de lado y al zoom.
    tiras.current.forEach((t) => {
      if (!t) return
      t.style.transform = `translateX(${-w.scrollLeft}px)`
      t.style.setProperty('--z', vista.current.z)
    })
  }
  /** Punto del mapa (sin zoom) que está bajo el punto (cx, cy) de la pantalla. */
  const enMapa = (cx, cy) => {
    const w = wrap.current
    const zz = vista.current.z
    return [(w.scrollLeft + cx) / zz, (w.scrollTop + cy - T()) / zz]
  }
  /** Pone el zoom `nz` dejando el punto (mx, my) del mapa bajo (cx, cy). Durante el gesto toca el DOM directo (no
   *  vuelve a pintar 99 géneros en cada cuadro) y al final lo guarda en el estado. */
  const ponerZoom = (nz, mx, my, cx, cy) => {
    const w = wrap.current
    const s = svg.current
    if (!w || !s) return
    nz = limitar(nz)
    vista.current.z = nz
    s.style.width = `${L.W * nz}px`
    s.style.height = `${L.H * nz}px`
    w.scrollLeft = mx * nz - cx
    w.scrollTop = my * nz + T() - cy
    fijarEtiquetas()
    clearTimeout(vista.current.fin)
    vista.current.fin = setTimeout(() => setZ(nz), 120)
  }
  const zoomEn = (nz, cx, cy) => {
    const [mx, my] = enMapa(cx, cy)
    ponerZoom(nz, mx, my, cx, cy)
  }
  /** Botones + y −: zoom alrededor del centro de lo que se ve, con una animación corta. */
  const botonZoom = (f) => {
    const w = wrap.current
    if (!w) return
    const visibleW = esAncho() && panel ? w.clientWidth - ANCHO_PANEL - 30 : w.clientWidth
    const cx = visibleW / 2
    const cy = T() + ((!esAncho() && sel ? w.clientHeight * 0.38 : w.clientHeight) - T()) / 2
    const [mx, my] = enMapa(cx, cy)
    const z0 = vista.current.z
    const z1 = limitar(z0 * f)
    if (reducir) return ponerZoom(z1, mx, my, cx, cy)
    const t0 = performance.now()
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / 240)
      ponerZoom(z0 + (z1 - z0) * (1 - (1 - k) ** 3), mx, my, cx, cy)
      if (k < 1) requestAnimationFrame(paso)
    }
    requestAnimationFrame(paso)
  }
  const api = useRef(null)
  api.current = { enMapa, ponerZoom, zoomEn, fijarEtiquetas, botonZoom }

  // Gestos del mapa: dos dedos = zoom (y mover), Ctrl + rueda (o pellizcar el trackpad) = zoom, arrastrar con el ratón =
  // mover. Un dedo mueve el mapa solo (scroll nativo).
  useEffect(() => {
    const w = wrap.current
    let pinza = null
    let raf = 0
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
    const centro = (t) => {
      const r = w.getBoundingClientRect()
      return [(t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top]
    }
    const tocar = (e) => {
      if (e.touches.length !== 2) return (pinza = null)
      const [cx, cy] = centro(e.touches)
      const [mx, my] = api.current.enMapa(cx, cy)
      pinza = { d: dist(e.touches), z: vista.current.z, mx, my }
    }
    const mover = (e) => {
      if (!pinza || e.touches.length !== 2) return
      e.preventDefault()
      const [cx, cy] = centro(e.touches)
      api.current.ponerZoom((pinza.z * dist(e.touches)) / pinza.d, pinza.mx, pinza.my, cx, cy)
    }
    const soltar = (e) => e.touches.length < 2 && (pinza = null)
    const rueda = (e) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      const r = w.getBoundingClientRect()
      api.current.zoomEn(vista.current.z * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top)
    }
    const gesto = (e) => e.preventDefault() // Safari: que no haga zoom a toda la página
    // Arrastrar con el ratón; si se movió, el clic que sigue no elige un género.
    let raton = null
    const bajar = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('input, button')) return
      raton = {
        x: e.clientX,
        y: e.clientY,
        l: w.scrollLeft,
        t: w.scrollTop,
        movio: false,
      }
    }
    const arrastrar = (e) => {
      if (!raton) return
      const dx = e.clientX - raton.x
      const dy = e.clientY - raton.y
      if (!raton.movio && Math.hypot(dx, dy) < 5) return
      raton.movio = true
      w.style.cursor = 'grabbing'
      w.scrollLeft = raton.l - dx
      w.scrollTop = raton.t - dy
    }
    const subir = () => {
      if (raton?.movio) {
        const tragar = (ev) => ev.stopPropagation()
        w.addEventListener('click', tragar, { capture: true, once: true })
        setTimeout(() => w.removeEventListener('click', tragar, { capture: true }), 0)
      }
      raton = null
      w.style.cursor = ''
    }
    const alMover = () => raf || (raf = requestAnimationFrame(() => ((raf = 0), api.current.fijarEtiquetas())))
    w.addEventListener('touchstart', tocar, { passive: true })
    w.addEventListener('touchmove', mover, { passive: false })
    w.addEventListener('touchend', soltar)
    w.addEventListener('touchcancel', soltar)
    w.addEventListener('wheel', rueda, { passive: false })
    w.addEventListener('gesturestart', gesto)
    w.addEventListener('gesturechange', gesto)
    w.addEventListener('pointerdown', bajar)
    window.addEventListener('pointermove', arrastrar)
    window.addEventListener('pointerup', subir)
    w.addEventListener('scroll', alMover, { passive: true })
    return () => {
      w.removeEventListener('touchstart', tocar)
      w.removeEventListener('touchmove', mover)
      w.removeEventListener('touchend', soltar)
      w.removeEventListener('touchcancel', soltar)
      w.removeEventListener('wheel', rueda)
      w.removeEventListener('gesturestart', gesto)
      w.removeEventListener('gesturechange', gesto)
      w.removeEventListener('pointerdown', bajar)
      window.removeEventListener('pointermove', arrastrar)
      window.removeEventListener('pointerup', subir)
      w.removeEventListener('scroll', alMover)
    }
  }, [])
  useEffect(() => fijarEtiquetas(), [L, z])
  // Cuánto mide de verdad el TOPE (con la zona segura de arriba del iPhone).
  useEffect(() => {
    const medir = () => {
      if (interior.current) vista.current.tope = parseFloat(getComputedStyle(interior.current).paddingTop) || TOPE
    }
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [])
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const cambio = () => setAncho(mq.matches)
    mq.addEventListener('change', cambio)
    return () => mq.removeEventListener('change', cambio)
  }, [])

  /* ---------- ir a un género ---------- */

  /** Lleva el mapa a un género. `centrar`: siempre (buscar, saltar desde la ficha); si no, solo si quedaría tapado. */
  const irA = (id, centrar = true) => {
    const p = L.pos[id]
    const w = wrap.current
    if (!p || !w) return
    const zz = vista.current.z
    const lg = esAncho()
    const visibleW = lg ? w.clientWidth - ANCHO_PANEL - 30 : w.clientWidth
    const abajo = lg ? w.clientHeight - 30 : w.clientHeight * 0.38 - 16
    const yMeta = lg ? w.clientHeight * 0.45 : T() + (w.clientHeight * 0.38 - T()) / 2
    const sx = p.x * zz - w.scrollLeft
    const sy = p.y * zz + T() - w.scrollTop
    const op = { behavior: reducir ? 'auto' : 'smooth' }
    if (centrar || sx < 30 || sx > visibleW - 60) op.left = Math.max(0, p.x * zz - visibleW * 0.3)
    if (centrar || sy < T() + 12 || sy > abajo) op.top = Math.max(0, p.y * zz + T() - yMeta)
    if (op.left !== undefined || op.top !== undefined) w.scrollTo(op)
  }
  const abrir = (id, centrar = true) => {
    setSel(id)
    setMas(false)
    setMenu(null)
    requestAnimationFrame(() => irA(id, centrar))
  }

  useEffect(() => {
    const tecla = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'Escape') setMenu((m) => (m ? null : (setSel(null), setMas(false), null)))
      if (e.key === '+' || e.key === '=') api.current.botonZoom(1.4)
      if (e.key === '-') api.current.botonZoom(1 / 1.4)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [])

  const deLado = (x) =>
    wrap.current?.scrollTo({
      left: Math.max(0, x * vista.current.z - 60),
      behavior: reducir ? 'auto' : 'smooth',
    })
  const elegirGen = (id) => {
    setGen(id)
    setMenu(null)
    const g = gens.find((x) => x.id === id)
    deLado(g ? xDe(g.a) : 0)
  }
  const elegirReg = (id) => {
    const nuevo = reg === id ? null : id
    setReg(nuevo)
    setMenu(null)
    if (!nuevo) return
    setCapas((c) => ({ ...c, rg: true }))
    const g = GENEROS.filter((x) => x.rg.some(([r, w]) => r === nuevo && w === 3)).sort((a, b) => b.im - a.im)[0]
    const w = wrap.current
    if (!g || !w) return
    const p = L.pos[g.id]
    const zz = vista.current.z
    w.scrollTo({
      left: Math.max(0, p.x * zz - w.clientWidth * 0.3),
      top: Math.max(0, p.y * zz + T() - w.clientHeight * 0.4),
      behavior: reducir ? 'auto' : 'smooth',
    })
  }
  const cambiarCapa = (k) => {
    setCapas((c) => ({ ...c, [k]: !c[k] }))
    if (k === 'rg') setReg(null)
  }
  const genElegida = gens.find((g) => g.id === gen)
  const abrirMas = () => {
    setMenu(null)
    setSel(null)
    setMas((m) => !m)
  }

  // Los botones de zoom flotan abajo a la derecha, encima de la ficha en el celular y a su lado en la computadora.
  const posZoom = ancho
    ? { bottom: 24 + EJE_ABAJO, right: panel ? ANCHO_PANEL + 32 : 16 }
    : {
        bottom: sel ? 'calc(62dvh + 12px)' : `calc(${20 + EJE_ABAJO}px + env(safe-area-inset-bottom))`,
        right: 12,
      }

  return (
    <div className="fixed inset-0 overflow-hidden bg-fondo" data-historia>
      <h1 className="sr-only">Historia de la música: el árbol de la música</h1>
      <Mapa
        L={L}
        z={z}
        capas={capas}
        sel={sel}
        gen={genElegida}
        gens={gens}
        reg={reg}
        refs={{ wrap, svg, etiquetas, interior }}
        relleno={{
          derecha: ancho && panel ? ANCHO_PANEL + 40 : 24,
          abajo: !ancho && panel ? '64dvh' : `calc(${EJE_ABAJO + 64}px + env(safe-area-inset-bottom))`,
        }}
        onTocar={() => setMenu(null)}
        onElegir={(id) => abrir(id, false)}
      />

      {/* Los años, siempre a la vista: una tira arriba (con las generaciones) y otra abajo */}
      <TiraAnios lado="arriba" refTira={(el) => ((tiras.current[0] = el), el && api.current.fijarEtiquetas())} z={z} gens={gens} gen={gen} />
      {(ancho || !panel) && (
        <TiraAnios lado="abajo" refTira={(el) => ((tiras.current[1] = el), el && api.current.fijarEtiquetas())} z={z} gens={gens} gen={gen} />
      )}

      {/* Filtros: flotan arriba, siempre a la vista */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flex flex-col gap-2 px-3 pt-3">
          <div className="flex items-center gap-2">
            <Pulsable
              href={rutas.herramientas()}
              aria-label="Volver a Herramientas"
              className={`pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
            >
              <Atras className="size-6" />
            </Pulsable>
            <Buscar onElegir={(id) => abrir(id)} />
            <Pulsable
              aria-label="Tu familia y tendencias"
              aria-pressed={mas}
              data-boton-mas
              onClick={abrirMas}
              className={`pointer-events-auto flex h-11 shrink-0 items-center gap-2 rounded-full px-3 font-semibold ${
                mas ? 'bg-zinc-900 text-white' : `text-zinc-800 ${VIDRIO_PANEL}`
              }`}
            >
              <Libro className="size-5" />
              <span className="hidden sm:inline">Tu familia y tendencias</span>
            </Pulsable>
          </div>
          <div className="relative">
            {/* Sin scroll de lado (en Chrome, el desenfoque de los botones dentro de un scroll tapa el mapa): si no caben,
                el nombre de la región se corta con «…». */}
            <div className="flex max-w-full items-center gap-2">
              <Chip id="epoca" menu={menu} setMenu={setMenu} activo={!!gen} claseActivo="border-2 border-fijate bg-fijate-suave">
                {genElegida ? genElegida.nombre : 'Época'}
              </Chip>
              <Chip id="capas" menu={menu} setMenu={setMenu}>
                Capas
                {/* Puntito de oro: hay alguna capa apagada */}
                {Object.values(capas).some((c) => !c) && <span data-capas-apagadas className="size-2 rounded-full bg-fijate" />}
              </Chip>
              <Chip
                id="region"
                menu={menu}
                setMenu={setMenu}
                activo={!!reg}
                estiloActivo={
                  reg
                    ? {
                        borderColor: REGION[reg].color,
                        background: `color-mix(in srgb, ${REGION[reg].color} 16%, var(--color-white))`,
                      }
                    : undefined
                }
                claseActivo="border-2"
                encoge
              >
                {reg && <span className="size-3 shrink-0 rounded-full" style={{ background: REGION[reg].color }} />}
                <span className="min-w-0 truncate">{reg ? (CORTO[reg] ?? REGION[reg].nombre) : 'Región'}</span>
              </Chip>
            </div>
            <AnimatePresence>
              {menu && (
                <motion.div
                  key={menu}
                  data-menu-abierto={menu}
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={reducir ? { duration: 0 } : RESORTE.pulsar}
                  className={`pointer-events-auto absolute top-full left-0 mt-2 max-h-[calc(100dvh-9rem)] w-[min(26rem,calc(100vw-1.5rem))] origin-top-left overflow-y-auto rounded-3xl p-3.5 ${VIDRIO_PANEL}`}
                >
                  {menu === 'epoca' && <MenuEpoca gens={gens} gen={gen} onGen={elegirGen} nac={nac} onNac={(n) => (setNac(n), guardarNacimiento(n))} />}
                  {menu === 'capas' && <MenuCapas capas={capas} onCapa={cambiarCapa} />}
                  {menu === 'region' && <MenuRegion reg={reg} onReg={elegirReg} />}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Zoom */}
      {!(mas && !ancho) && (
        <div className="fixed z-20 flex flex-col gap-2 transition-[bottom,right] duration-300" style={posZoom} data-zoom-historia>
          <BotonZoom etiqueta="Acercar" onClick={() => botonZoom(1.4)} desactivado={z >= ZMAX - 0.001} data-zoom="mas">
            <path d="M12 6v12M6 12h12" />
          </BotonZoom>
          <BotonZoom etiqueta="Alejar" onClick={() => botonZoom(1 / 1.4)} desactivado={z <= ZMIN + 0.001} data-zoom="menos">
            <path d="M6 12h12" />
          </BotonZoom>
        </div>
      )}

      <AnimatePresence>
        {sel && <PanelGenero key="panel" id={sel} gens={gens} onCerrar={() => setSel(null)} onElegir={abrir} />}
        {mas && <PanelMas key="mas" gens={gens} nac={nac} onCerrar={() => setMas(false)} onElegir={abrir} />}
      </AnimatePresence>
    </div>
  )
}

/* ---------- controles flotantes ---------- */

/** Nombre corto de una región para el botón de Región (el largo va en el menú y en la ficha). */
const CORTO = { ruk: 'Reino Unido', eeuu: 'EE. UU.' }

function Chip({ id, menu, setMenu, activo = false, claseActivo = '', estiloActivo, encoge = false, children }) {
  const abierto = menu === id
  return (
    <Pulsable
      data-menu={id}
      aria-expanded={abierto}
      onClick={() => setMenu(abierto ? null : id)}
      className={`pointer-events-auto flex h-11 items-center gap-1.5 rounded-full px-3.5 font-semibold ${encoge ? 'min-w-0' : 'shrink-0'} whitespace-nowrap text-zinc-800 ${activo ? claseActivo : VIDRIO_PANEL}`}
      style={activo ? estiloActivo : undefined}
    >
      {children}
      <svg viewBox="0 0 12 12" className={`size-3 shrink-0 transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`} aria-hidden>
        <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Pulsable>
  )
}

function BotonZoom({ etiqueta, onClick, desactivado, children, ...resto }) {
  return (
    <Pulsable
      aria-label={etiqueta}
      onClick={onClick}
      disabled={desactivado}
      {...resto}
      className={`grid size-12 place-items-center rounded-full text-zinc-800 ${VIDRIO_PANEL} ${desactivado ? 'opacity-40' : ''}`}
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
        {children}
      </svg>
    </Pulsable>
  )
}

function MenuEpoca({ gens, gen, onGen, nac, onNac }) {
  const opciones = [
    { id: null, nombre: 'Todo', rango: '1600–hoy' },
    ...gens.map((g) => ({
      id: g.id,
      nombre: g.nombre,
      rango: `${g.a}–${g.z >= AHORA ? 'hoy' : String(g.z).slice(2)}`,
    })),
  ]
  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center justify-between gap-3 font-semibold text-zinc-700">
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
          className="h-11 w-24 rounded-2xl border-2 border-zinc-200 bg-white px-3 font-dato text-base text-zinc-900 tabular-nums"
        />
      </label>
      <div role="group" aria-label="Generación" className="grid grid-cols-2 gap-1.5">
        {opciones.map((o) => {
          const activa = o.id === gen
          return (
            <Pulsable
              key={o.nombre}
              aria-pressed={activa}
              data-generacion={o.id ?? 'todo'}
              onClick={() => onGen(o.id)}
              className={`flex min-h-12 flex-col items-start justify-center rounded-2xl border-2 px-3 py-1 leading-tight ${
                activa ? 'border-fijate bg-fijate-suave text-zinc-900' : 'border-zinc-200 bg-white text-zinc-800'
              } ${o.id === null ? 'col-span-2' : ''}`}
            >
              <span className="font-semibold">{o.nombre}</span>
              <span className={`font-dato text-sm tabular-nums ${activa ? 'text-fijate-tinta' : 'text-zinc-500'}`}>{o.rango}</span>
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}

const normal = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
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
      if (!visto.has(k)) (visto.add(k), out.push({ g, artista }))
    }
    GENEROS.forEach((g) => normal(g.n).includes(t) && sumar(g, null))
    GENEROS.forEach((g) => [...g.a, ...(g.x || [])].forEach((a) => normal(a).includes(t) && sumar(g, sinParentesis(a))))
    return out.slice(0, 8)
  }, [q])
  return (
    <div className="pointer-events-auto relative min-w-0 flex-1 sm:max-w-sm">
      <label className={`flex h-11 items-center gap-2 rounded-full pr-2 pl-3.5 ${VIDRIO_PANEL}`}>
        <svg
          viewBox="0 0 24 24"
          className="size-5 shrink-0 text-zinc-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          aria-hidden
        >
          <circle cx="10.5" cy="10.5" r="6" />
          <path d="m15 15 5 5" />
        </svg>
        <span className="sr-only">Busca un género o artista</span>
        <input
          type="search"
          value={q}
          autoComplete="off"
          placeholder="Género o artista"
          data-buscar-historia
          onChange={(e) => (setQ(e.target.value), setAbierto(true))}
          onFocus={() => setAbierto(true)}
          onBlur={() => setTimeout(() => setAbierto(false), 150)}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-500"
        />
      </label>
      {abierto && q.trim().length >= 2 && (
        <div role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg">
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

/** Las tres capas, con su dibujito: así se entienden sin explicación. */
function MenuCapas({ capas, onCapa }) {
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
    <div role="group" aria-label="Capas del mapa" className="flex flex-col gap-1.5">
      {CAPAS.map((c) => (
        <Pulsable
          key={c.id}
          aria-pressed={capas[c.id]}
          data-capa={c.id}
          onClick={() => onCapa(c.id)}
          className={`flex min-h-12 items-center gap-2.5 rounded-2xl border-2 py-1 pr-3.5 pl-2 text-left font-semibold ${
            capas[c.id] ? 'border-zinc-900 bg-white text-zinc-900' : 'border-zinc-200 bg-white text-zinc-500'
          }`}
        >
          <svg viewBox="0 0 44 28" className={`h-7 w-11 shrink-0 fill-current ${capas[c.id] ? '' : 'opacity-40'}`} aria-hidden>
            {c.dibujo}
          </svg>
          <span className="flex-1">{c.texto}</span>
          <span aria-hidden className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${capas[c.id] ? 'bg-zinc-900' : 'bg-zinc-200'}`}>
            <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-[left] duration-200 ${capas[c.id] ? 'left-6' : 'left-1'}`} />
          </span>
        </Pulsable>
      ))}
    </div>
  )
}

function MenuRegion({ reg, onReg }) {
  return (
    <div role="group" aria-label="Regiones del mundo" className="flex flex-wrap gap-1.5">
      {REGIONES.map((r) => {
        const activa = reg === r.id
        return (
          <Pulsable
            key={r.id}
            aria-pressed={activa}
            data-region={r.id}
            onClick={() => onReg(r.id)}
            className={`flex min-h-11 items-center gap-1.5 rounded-full border-2 py-0.5 pr-3 pl-1 text-sm font-semibold text-zinc-800 ${activa ? '' : 'border-zinc-200 bg-white'}`}
            style={
              activa
                ? {
                    borderColor: r.color,
                    background: `color-mix(in srgb, ${r.color} 16%, var(--color-white))`,
                  }
                : undefined
            }
          >
            <span
              className="size-7 rounded-full"
              style={{
                background: `radial-gradient(circle, ${r.color} 0, transparent 72%)`,
              }}
            />
            {r.nombre}
          </Pulsable>
        )
      })}
    </div>
  )
}

/* ---------- el mapa (el fondo de toda la pantalla) ---------- */

const ANIOS = [1600, 1700, 1800, ...Array.from({ length: 13 }, (_, i) => 1900 + i * 10)]

/** Tira de años fija (arriba, con las generaciones de tu familia; o abajo). Se corre de lado y crece con el zoom desde
 *  `fijarEtiquetas` (transform y la variable --z), sin volver a pintarse en cada cuadro. */
function TiraAnios({ lado, refTira, z, gens, gen }) {
  const arriba = lado === 'arriba'
  const en = (x) => `calc(var(--z) * ${x}px)`
  return (
    <div
      aria-hidden
      data-eje={lado}
      className={`pointer-events-none fixed inset-x-0 z-10 overflow-hidden bg-fondo/85 backdrop-blur-sm ${arriba ? 'border-b' : 'border-t'} border-zinc-200`}
      style={
        arriba
          ? { top: `calc(${FILTROS}px + env(safe-area-inset-top))`, height: EJE_ARRIBA }
          : { bottom: 0, height: `calc(${EJE_ABAJO}px + env(safe-area-inset-bottom))` }
      }
    >
      <div ref={refTira} className="relative h-full" style={{ '--z': z }}>
        {arriba &&
          gens.map((g) => (
            <span
              key={g.id}
              className={`absolute top-0.5 -translate-x-1/2 text-xs font-semibold whitespace-nowrap ${gen === g.id ? 'text-fijate-tinta' : 'text-zinc-500'}`}
              style={{ left: en((xDe(Math.max(g.a, 1900)) + xDe(g.z)) / 2) }}
            >
              {g.nombre}
            </span>
          ))}
        {ANIOS.map((a) => (
          <span
            key={a}
            className="absolute font-dato text-[13px] text-zinc-500 tabular-nums"
            style={{ left: `calc(var(--z) * ${xDe(a)}px + 4px)`, ...(arriba ? { bottom: 3 } : { top: 3 }) }}
          >
            {a}
          </span>
        ))}
        <span
          className="absolute font-dato text-[13px] text-fijate-tinta"
          style={{ left: `calc(var(--z) * ${xDe(AHORA)}px + 6px)`, ...(arriba ? { bottom: 3 } : { top: 3 }) }}
        >
          Hoy
        </span>
      </div>
    </div>
  )
}

function Mapa({ L, z, capas, sel, gen, gens, reg, refs, relleno, onTocar, onElegir }) {
  const on = useMemo(() => (sel ? linaje(sel) : null), [sel])
  const tieneReg = (g) => !!reg && g.rg.some(([r]) => r === reg)
  // Qué se apaga: con un género elegido, lo que no es su linaje; con una generación, lo que no escuchaban; con una
  // región, lo que no viene de ella.
  const apagado = (g) => (on ? !on.has(g.id) : gen ? !loEscuchaban(g, gen) : reg ? !tieneReg(g) : false)
  const { W, H, pos, bandas, inventos } = L
  // Nombres: con un género elegido, el suyo entero, los de su linaje a media luz y los demás casi apagados.
  const luzNombre = (g) => (on ? (g.id === sel ? 1 : on.has(g.id) ? 0.55 : 0.14) : apagado(g) ? 0.22 : 1)
  const transicion = 'opacity .2s'

  return (
    <div
      ref={refs.wrap}
      onPointerDown={onTocar}
      className="absolute inset-0 overflow-auto overscroll-none select-none"
      style={{ touchAction: 'pan-x pan-y' }}
      data-mapa-historia
      data-sin-arrastre
    >
      <div
        ref={refs.interior}
        style={{
          width: 'max-content',
          padding: `calc(${TOPE}px + env(safe-area-inset-top)) ${relleno.derecha}px ${relleno.abajo} 0`,
        }}
      >
        <svg
          ref={refs.svg}
          viewBox={`0 0 ${W} ${H}`}
          className="block"
          style={{ width: W * z, height: H * z }}
          role="img"
          aria-label="Árbol de géneros musicales en el tiempo"
        >
          <defs>
            {REGIONES.map((r) => (
              <radialGradient key={r.id} id={`hist-rg-${r.id}`}>
                <stop offset="0" style={{ stopColor: r.color, stopOpacity: 0.42 }} />
                <stop offset="0.55" style={{ stopColor: r.color, stopOpacity: 0.17 }} />
                <stop offset="1" style={{ stopColor: r.color, stopOpacity: 0 }} />
              </radialGradient>
            ))}
          </defs>
          {bandas.map(
            (b, i) => i % 2 === 1 && <rect key={b.id} x="0" y={b.top} width={W} height={b.h} style={{ fill: 'var(--color-zinc-100)', opacity: 0.6 }} />,
          )}
          {gens.map((g) => {
            const a = xDe(Math.max(g.a, 1900))
            const zz = xDe(g.z)
            return (
              <rect
                key={g.id}
                x={a}
                y="0"
                width={Math.max(0, zz - a)}
                height={H}
                style={{
                  fill: gen?.id === g.id ? 'var(--color-fijate)' : 'var(--color-zinc-900)',
                  opacity: gen?.id === g.id ? 0.16 : 0.035,
                }}
              />
            )
          })}
          {ANIOS.map((a) => (
            <line key={a} x1={xDe(a)} x2={xDe(a)} y1="0" y2={H} style={{ stroke: 'var(--color-zinc-200)' }} />
          ))}
          <line x1={xDe(AHORA)} x2={xDe(AHORA)} y1="0" y2={H} strokeWidth="2" strokeDasharray="4 4" style={{ stroke: 'var(--color-fijate)' }} />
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
                  style={{
                    opacity: reg ? (m.r === reg ? 1 : 0.06) : on || gen ? 0.45 : 1,
                    transition: transicion,
                  }}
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
                style={{
                  fill: colorDe(g),
                  opacity: apagado(g) ? 0.05 : on || gen || reg ? 0.34 : 0.18,
                  transition: transicion,
                }}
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
                  style={{
                    stroke: colorDe(POR_ID[pid]),
                    opacity: encendida ? 1 : on || gen || reg ? 0.07 : 0.35,
                    transition: transicion,
                  }}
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
                style={{
                  opacity: apagado(g) ? 0.22 : 1,
                  transition: transicion,
                }}
                onClick={() => onElegir(g.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onElegir(g.id))}
              >
                <rect x={p.x - p.r - 4} y={p.y - 15} width={p.w + p.r * 2 + 14} height="30" fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.r}
                  strokeWidth={elegido ? 3.5 : 2.5}
                  style={{
                    fill: colorDe(g),
                    stroke: elegido ? 'var(--color-fijate)' : 'var(--color-fondo)',
                  }}
                />
              </g>
            )
          })}

          {/* Nombres de los géneros: encima de todas las líneas, con un borde del color del fondo para que se lean */}
          <g data-nombres>
            {GENEROS.map((g) => {
              const p = pos[g.id]
              const elegido = g.id === sel
              return (
                <text
                  key={g.id}
                  data-nombre={g.id}
                  x={p.x + p.r + 5}
                  y={p.y + 4.5}
                  fontSize="13"
                  paintOrder="stroke"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  className={`cursor-pointer ${elegido ? 'font-bold' : ''}`}
                  style={{ fill: 'var(--color-zinc-900)', stroke: 'var(--color-fondo)', opacity: luzNombre(g), transition: transicion }}
                  onClick={() => onElegir(g.id)}
                >
                  {g.n}
                </text>
              )
            })}
          </g>

          {/* Nombre de cada familia, fijo a la izquierda */}
          <g ref={refs.etiquetas}>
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
    </div>
  )
}

/* ---------- ficha del género ---------- */

function Ficha({ id, onElegir }) {
  const g = POR_ID[id]
  return (
    <Pulsable
      data-ir={id}
      onClick={() => onElegir(id)}
      className="flex min-h-10 items-center gap-2 rounded-full border-2 border-zinc-200 bg-white py-1 pr-3 pl-2.5 text-sm font-semibold text-zinc-800"
    >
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
        <rect
          key={x.id}
          x={xs(Math.max(x.a, A))}
          y="0"
          width={Math.max(0, xs(x.z) - xs(Math.max(x.a, A)))}
          height="56"
          style={{ fill: 'var(--color-zinc-900)', opacity: 0.05 }}
        />
      ))}
      <path d={`M${xs(g.pr[0][0])} 54L${puntos.join('L')}L${xs(finDe(g))} 54Z`} style={{ fill: colorDe(g), opacity: 0.35 }} />
      <path d={`M${puntos.join('L')}`} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" style={{ stroke: colorDe(g) }} />
    </svg>
  )
}

/** Búsqueda del artista en Spotify (abre la app si está instalada). Sin «(…)» ni «« … »» del nombre. */
const enSpotify = (a) => `https://open.spotify.com/search/${encodeURIComponent(sinParentesis(a))}`

function BotonSpotify() {
  return (
    <span className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-zinc-900 pr-3 pl-2 text-sm text-white">
      <Reproducir className="size-4" />
      Spotify
    </span>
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
      className="fixed inset-x-0 bottom-0 z-30 max-h-[62dvh] overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white px-5 pt-4 shadow-2xl lg:inset-x-auto lg:top-4 lg:right-4 lg:bottom-4 lg:max-h-none lg:w-[420px] lg:rounded-3xl"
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
          <span
            key={i}
            className="h-2 flex-1 rounded-full"
            style={{
              background: i < g.im ? colorDe(g) : 'var(--color-zinc-200)',
            }}
          />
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
              <span
                className="h-2 rounded-full"
                style={{
                  width: `${(w / 3) * 100}%`,
                  background: REGION[r].color,
                }}
              />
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
          <li key={a}>
            <Pulsable
              tipo="tarjeta"
              href={enSpotify(a)}
              target="_blank"
              rel="noopener noreferrer"
              data-spotify={sinParentesis(a)}
              aria-label={`${sinParentesis(a)} en Spotify`}
              className="flex min-h-11 items-center gap-3 rounded-xl bg-zinc-100 py-2 pr-2 pl-3 font-semibold text-zinc-800"
            >
              <span className="min-w-0 flex-1">{a}</span>
              <BotonSpotify />
            </Pulsable>
          </li>
        ))}
      </ul>
      {g.x?.length > 0 && (
        <>
          <h3 className="mt-5 font-titulo text-lg font-bold">También aportaron</h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {g.x.map((a) => (
              <Pulsable
                key={a}
                href={enSpotify(a)}
                target="_blank"
                rel="noopener noreferrer"
                data-spotify={sinParentesis(a)}
                aria-label={`${sinParentesis(a)} en Spotify`}
                className="flex min-h-10 items-center gap-1.5 rounded-full border-2 border-zinc-200 bg-white py-1 pr-3 pl-1.5 text-sm font-semibold text-zinc-800"
              >
                <span className="grid size-6 place-items-center rounded-full bg-zinc-900 text-white">
                  <Reproducir className="size-3.5" />
                </span>
                {sinParentesis(a)}
              </Pulsable>
            ))}
          </div>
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

/* ---------- tu familia y tendencias (el libro de arriba) ---------- */

function PanelMas({ gens, nac, onCerrar, onElegir }) {
  return (
    <motion.aside
      role="dialog"
      aria-label="Tu familia y tendencias"
      data-panel-mas
      initial={{ y: '105%' }}
      animate={{ y: 0 }}
      exit={{ y: '105%' }}
      transition={RESORTE.suave}
      className="fixed inset-x-0 bottom-0 z-30 max-h-[calc(100dvh-8.5rem)] overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white px-5 pt-4 shadow-2xl lg:inset-x-auto lg:top-4 lg:right-4 lg:bottom-4 lg:max-h-none lg:w-[420px] lg:rounded-3xl"
      style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="pt-1 font-titulo text-2xl font-bold leading-tight tracking-tight">Lo que sonaba en tu familia</h2>
        <Pulsable onClick={onCerrar} aria-label="Cerrar" className="grid size-11 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-700">
          <Cerrar className="size-5" />
        </Pulsable>
      </div>
      <Familia gens={gens} nac={nac} onElegir={onElegir} />
      <Ideas onElegir={onElegir} />
      <Tendencias />
      <p className="mt-6 text-sm leading-relaxed text-zinc-500">
        Fechas aproximadas: un género nace poco a poco. El impacto y la presencia (de 0 a 10, comparada con la música de su época) son estimaciones a partir de
        ventas, listas, radio y streaming; no hay una cifra de reproducciones comparable entre 1920 y hoy.
      </p>
    </motion.aside>
  )
}

function Familia({ gens, nac, onElegir }) {
  return (
    <section className="flex flex-col gap-3" data-familia-historia>
      <p className="text-zinc-600">
        Si naciste en <span className="font-dato">{nac}</span>, esto es lo que más sonaba cuando cada generación tenía entre 13 y 27 años.
      </p>
      {gens.map((x) => {
        const top = lomasDe(x)
        return (
          <article key={x.id} className="flex flex-col gap-2 rounded-3xl border-2 border-zinc-200 bg-white p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-titulo text-xl font-bold">{x.nombre}</h3>
              <span className="font-dato text-sm text-zinc-500 tabular-nums">
                {x.a}–{x.z >= AHORA ? 'hoy' : x.z}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {top.map((g) => (
                <Ficha key={g.id} id={g.id} onElegir={onElegir} />
              ))}
            </div>
            {top.length > 0 && (
              <p className="text-sm text-zinc-600">
                Por ejemplo:{' '}
                {top
                  .slice(0, 3)
                  .map((g) => sinParentesis(g.a[0]))
                  .join(', ')}
                .
              </p>
            )}
          </article>
        )
      })}
    </section>
  )
}

function Ideas({ onElegir }) {
  return (
    <section className="mt-6 flex flex-col gap-5 rounded-3xl bg-zinc-900 p-5 text-white">
      <div>
        <h2 className="font-titulo text-2xl font-bold tracking-tight">Lo que a la gente siempre le gusta</h2>
        <p className="mt-1 leading-relaxed opacity-75">Cambian los instrumentos y las modas, pero esto se repite en cada generación.</p>
      </div>
      {IDEAS.map((idea) => (
        <div key={idea.titulo} className="flex flex-col gap-1.5">
          <h3 className="font-titulo text-lg font-bold">{idea.titulo}</h3>
          <p className="leading-relaxed opacity-80">{idea.texto}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1 text-sm">
            {idea.generos.map((id, i) => (
              <span key={id} className="flex items-center gap-1">
                {i > 0 && (
                  <span aria-hidden className="opacity-50">
                    →
                  </span>
                )}
                <button type="button" onClick={() => onElegir(id)} className="min-h-9 rounded-full border border-current/40 px-2.5 py-0.5 opacity-90">
                  {POR_ID[id].n}
                </button>
              </span>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

function Tendencias() {
  return (
    <section className="mt-8 flex flex-col gap-2">
      <h2 className="font-titulo text-2xl font-bold tracking-tight">Hacia dónde va la música de tu época</h2>
      <p className="leading-relaxed text-zinc-600">Señales que ya se ven. Es una lectura de tendencias, no una predicción segura.</p>
      <div className="mt-1 flex flex-col">
        {TENDENCIAS.map((t) => (
          <div key={t.titulo} className="flex flex-col gap-1 border-t border-zinc-200 py-3.5">
            <b className="font-titulo text-lg leading-snug" style={{ color: tinta(ACENTO) }}>
              {t.titulo}
            </b>
            <p className="leading-relaxed text-zinc-600">{t.texto}</p>
          </div>
        ))}
      </div>
      <p className="text-sm leading-relaxed text-zinc-500">
        Contexto: Spotify cuenta una reproducción a partir de 30 segundos; Luminate (2023) reporta más de 100 000 canciones nuevas al día; los éxitos de las
        listas de EE. UU. bajaron de unos 4 min 30 s a principios de los 90 a cerca de 3 min 30 s (aprox.).
      </p>
    </section>
  )
}
