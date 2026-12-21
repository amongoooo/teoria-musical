import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  AHORA,
  FAMILIA,
  GENEROS,
  HIJOS,
  IDEAS,
  INVENTO,
  INVENTOS_DE,
  PESO_REGION,
  POR_ID,
  REGION,
  REGIONES,
  CARRILES,
  SAMPLE,
  SAMPLES,
  SAMPLES_DE,
  TIPOS_SAMPLE,
  cancionesDe,
  llegadas,
  partesCancion,
  FILAS,
  TENDENCIAS,
  acomodar,
  caminoFamilia,
  caminoPresencia,
  colorDe,
  finDe,
  generaciones,
  linaje,
  loEscuchaban,
  lomasDe,
  manchasRegion,
  presencia,
  sinParentesis,
  textoTramos,
  tramosDe,
  xDe,
} from '../content/historia.js'
import {
  guardarNacimiento,
  guardarPlegadas,
  guardarRegiones,
  leerNacimiento,
  leerPlegadas,
  leerRegiones,
  tomarGeneroPedido,
  tomarSamplePedido,
  useEstudiados,
} from '../progress/historia.js'
import { BotonEstudie } from './HistoriaAvance.jsx'
import { rutas } from '../router.js'
import { startAudio } from '../audio/engine.js'
import { BREAKS } from '../theory/rack.js'
import { tinta } from '../ui/color.js'
import { Atras, Cerrar, Check, Libro, Reproducir } from '../ui/Iconos.jsx'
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
 *
 * Mejoras del 2026-12-20 (propuesta aprobada: https://claude.ai/artifact/WP7zB3i2Jy5QiJAVTyEwmR): las REGIONES son
 * botones de ida y vuelta (varias a la vez, se guardan; lo apagado en gris), los INVENTOS van en 7 carriles con su ficha
 * (qué cambió, ejemplos y los géneros que ayudó a crear, unidos con una línea punteada) y, al abrir un género, sus filas de
 * abajo bajan con un resorte y sobre su línea salen sus ARTISTAS en sus años de mayor actividad (una barrita por etapa;
 * tocarla lleva a su botón de Spotify en la ficha).
 *
 * Ajustes del 2026-12-20 (pedido del usuario): una sola tira de años, abajo, con su muesca bajo cada línea y el número
 * centrado; el zoom sube con los demás botones y junto a él, PLEGAR: cada familia y cada carril de inventos se pliega en
 * una línea con solo sus puntos (tocar su nombre o la línea la abre) y el botón pliega o despliega todas a la vez.
 */
const ACENTO = 'var(--color-neutro)'
const ANCHO_PANEL = 420
/** Alto de los filtros flotantes y de la tira de años (abajo, con las generaciones), en px. El mapa empieza debajo de
 *  los filtros (TOPE, más la zona segura del iPhone; se mide en `vista.current.tope`). */
const FILTROS = 108
const EJE_ABAJO = 42
const TOPE = FILTROS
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
  const [capas, setCapas] = useState({ im: true, pr: true, rg: true, sm: false })
  const [regs, setRegs] = useState(() => leerRegiones(REGIONES.map((r) => r.id)))
  const [inv, setInv] = useState(null)
  const [samp, setSamp] = useState(null)
  const [artista, setArtista] = useState(null)
  const [plegadas, setPlegadas] = useState(() => leerPlegadas(FILAS))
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
  const L = useMemo(() => acomodar(capas.im, sel, plegadas), [capas.im, sel, plegadas])
  const ultimoL = useRef(L)
  ultimoL.current = L
  const gens = useMemo(() => generaciones(nac), [nac])
  const panel = !!sel || mas || !!inv || !!samp
  const av = useEstudiados()

  /* ---------- zoom y movimiento del mapa ---------- */

  const fijarEtiquetas = () => {
    const w = wrap.current
    if (!w) return
    etiquetas.current?.setAttribute('transform', `translate(${w.scrollLeft / vista.current.z},0)`)
    // La tira de años (fuera del mapa) sigue al mapa de lado y al zoom.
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
    const LL = ultimoL.current
    const p = LL.pos[id]
    const w = wrap.current
    if (!p || !w) return
    const zz = vista.current.z
    const lg = esAncho()
    const visibleW = lg ? w.clientWidth - ANCHO_PANEL - 30 : w.clientWidth
    const abajo = lg ? w.clientHeight - 30 : w.clientHeight * 0.38 - 16
    // Con sus artistas arriba, el género va más abajo para que se vean (en el celular, justo encima de la ficha).
    const hueco = LL.artistas?.id === id ? (p.y - LL.artistas.top) * zz : 0
    const yMeta = lg
      ? Math.max(w.clientHeight * 0.45, T() + 16 + hueco)
      : Math.min(abajo - 10, Math.max(T() + (w.clientHeight * 0.38 - T()) / 2, T() + 8 + hueco))
    const sx = p.x * zz - w.scrollLeft
    const sy = p.y * zz + T() - w.scrollTop
    const op = { behavior: reducir ? 'auto' : 'smooth' }
    if (centrar || sx < 30 || sx > visibleW - 60) op.left = Math.max(0, p.x * zz - visibleW * 0.3)
    if (centrar || sy < T() + 12 || sy > abajo) op.top = Math.max(0, p.y * zz + T() - yMeta)
    if (op.left !== undefined || op.top !== undefined) w.scrollTo(op)
  }
  // Ir al género cuando ya se acomodó con el espacio de sus artistas (el acomodo nuevo llega en el render siguiente).
  const pendiente = useRef(null)
  const abrir = (id, centrar = true) => {
    desplegar([POR_ID[id].f])
    setSel(id)
    setInv(null)
    setSamp(null)
    setArtista(null)
    setMas(false)
    setMenu(null)
    pendiente.current = { id, centrar }
    if (id === sel) requestAnimationFrame(() => irA(id, centrar))
  }
  // «Ver en el mapa» desde Mi avance: abre su ficha al llegar.
  useEffect(() => {
    const id = tomarGeneroPedido()
    if (id && POR_ID[id]) abrir(id)
    // De vuelta de «Tócalo en la Caja de ritmos»: la ficha del sample otra vez.
    const sm = tomarSamplePedido()
    if (sm && SAMPLE[sm]) abrirSample(sm)
  }, [])
  useEffect(() => {
    const ir = pendiente.current
    if (!ir || sel !== ir.id) return
    pendiente.current = null
    requestAnimationFrame(() => irA(ir.id, ir.centrar))
  }, [L, sel])
  /* ---------- plegar filas ---------- */

  const ponerPlegadas = (lista) => {
    const nuevo = FILAS.filter((id) => lista.includes(id))
    setPlegadas(nuevo)
    guardarPlegadas(nuevo)
  }
  /** Abre estas filas si estaban plegadas (al ir a un género o a un invento). */
  const desplegar = (ids) => ids.some((id) => plegadas.includes(id)) && ponerPlegadas(plegadas.filter((id) => !ids.includes(id)))
  /** Tocar el nombre de una fila (o su línea plegada) la abre o la pliega; «inventos» = los 7 carriles juntos. */
  const alternarFila = (id) => {
    const ids = id === 'inventos' ? CARRILES.map((c) => c.id) : [id]
    const plegar = ids.some((x) => !plegadas.includes(x))
    ponerPlegadas(plegar ? [...plegadas, ...ids] : plegadas.filter((x) => !ids.includes(x)))
  }
  const todoPlegado = plegadas.length === FILAS.length
  const plegarTodo = () => ponerPlegadas(todoPlegado ? [] : FILAS)

  /** Un invento: su ficha y, en el mapa, los géneros que ayudó a crear. */
  const abrirInvento = (id) => {
    desplegar([INVENTO[id].c])
    setInv(id)
    setSel(null)
    setSamp(null)
    setMas(false)
    setMenu(null)
    requestAnimationFrame(() => {
      const t = ultimoL.current.inventos.find((x) => x.id === id)
      const w = wrap.current
      if (!t || !w) return
      const zz = vista.current.z
      const lg = esAncho()
      const visibleW = lg ? w.clientWidth - ANCHO_PANEL - 30 : w.clientWidth
      const yMeta = lg ? w.clientHeight * 0.5 : T() + (w.clientHeight * 0.38 - T()) * 0.7
      w.scrollTo({
        left: Math.max(0, t.x * zz - visibleW * 0.3),
        top: Math.max(0, t.yy * zz + T() - yMeta),
        behavior: reducir ? 'auto' : 'smooth',
      })
    })
  }

  /** Un sample: su ficha y, en el mapa, su rombo con las líneas a los géneros que lo usaron (y esos encendidos). */
  const abrirSample = (id) => {
    const s = SAMPLE[id]
    desplegar([POR_ID[s.de].f, ...Object.keys(s.g).map((g) => POR_ID[g].f)])
    setSamp(id)
    setSel(null)
    setInv(null)
    setMas(false)
    setMenu(null)
    requestAnimationFrame(() => {
      const t = ultimoL.current.samples.find((x) => x.id === id)
      const w = wrap.current
      if (!t || !w) return
      const zz = vista.current.z
      const lg = esAncho()
      const visibleW = lg ? w.clientWidth - ANCHO_PANEL - 30 : w.clientWidth
      const yMeta = lg ? w.clientHeight * 0.35 : T() + (w.clientHeight * 0.38 - T()) * 0.35
      w.scrollTo({
        left: Math.max(0, t.x * zz - visibleW * 0.2),
        top: Math.max(0, t.yy * zz + T() - yMeta),
        behavior: reducir ? 'auto' : 'smooth',
      })
    })
  }

  useEffect(() => {
    const tecla = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'Escape') setMenu((m) => (m ? null : (setSel(null), setMas(false), setInv(null), setSamp(null), null)))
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
  /** Regiones: botones de ida y vuelta; el menú se queda abierto y la elección se guarda. Al prender una, el mapa va a
   *  su género más grande. */
  const elegirReg = (id) => {
    const prende = !regs.includes(id)
    const nuevo = REGIONES.map((r) => r.id).filter((r) => (r === id ? prende : regs.includes(r)))
    setRegs(nuevo)
    guardarRegiones(nuevo)
    if (!prende) return
    setCapas((c) => ({ ...c, rg: true }))
    const g = GENEROS.filter((x) => x.rg.some(([r, w]) => r === id && w === 3)).sort((a, b) => b.im - a.im)[0]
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
  const todasReg = () => {
    setRegs([])
    guardarRegiones([])
  }
  const cambiarCapa = (k) => setCapas((c) => ({ ...c, [k]: !c[k] }))
  const genElegida = gens.find((g) => g.id === gen)
  const abrirMas = () => {
    setMenu(null)
    setSel(null)
    setInv(null)
    setSamp(null)
    setMas((m) => !m)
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
        regs={regs}
        inv={inv}
        samp={samp}
        reducir={reducir}
        plegadas={plegadas}
        onFila={alternarFila}
        refs={{ wrap, svg, etiquetas, interior }}
        relleno={{
          derecha: ancho && panel ? ANCHO_PANEL + 40 : 24,
          abajo: !ancho && panel ? '64dvh' : `calc(${EJE_ABAJO + 64}px + env(safe-area-inset-bottom))`,
        }}
        onTocar={() => setMenu(null)}
        onElegir={(id) => abrir(id, false)}
        onInvento={abrirInvento}
        onSample={abrirSample}
        onArtista={(n) => setArtista({ n, vez: Date.now() })}
      />

      {/* Los años (con las generaciones de tu familia), siempre a la vista en una tira abajo */}
      {(ancho || !panel) && (
        <TiraAnios refTira={(el) => ((tiras.current[0] = el), el && api.current.fijarEtiquetas())} z={z} gens={gens} gen={gen} />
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
            <Buscar
              onElegir={(id) => abrir(id)}
              onCancion={(id, t) => (abrir(id), setArtista({ n: `♪${t}`, vez: Date.now() }))}
              onSample={abrirSample}
            />
            {/* Mi avance: la palomita verde y cuántos géneros llevas */}
            <Pulsable
              href={rutas.historiaAvance()}
              aria-label={`Mi avance: ${av.total} géneros estudiados`}
              data-boton-avance
              className={`pointer-events-auto flex h-11 shrink-0 items-center gap-1.5 rounded-full pr-3 pl-2 font-semibold text-zinc-800 ${VIDRIO_PANEL}`}
            >
              <span className="grid size-6 place-items-center rounded-full bg-bien-relleno text-blanco">
                <Check className="size-4" grosor={3.2} />
              </span>
              <span className="hidden sm:inline">Mi avance</span>
              <span className="font-dato font-medium tabular-nums" data-avance-total>
                {av.total}
              </span>
            </Pulsable>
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
            {/* Plegar y zoom: en el celular, una columna a la derecha bajo el libro; desde 640 px, en esta fila */}
            {!(mas && !ancho) && (
              <div
                data-zoom-historia
                className={`pointer-events-auto flex shrink-0 rounded-full max-sm:absolute max-sm:top-[calc(env(safe-area-inset-top)+4rem)] max-sm:right-3 max-sm:flex-col ${VIDRIO_PANEL}`}
              >
                <BotonMapa
                  etiqueta={todoPlegado ? 'Desplegar todas las filas' : 'Plegar todas las filas'}
                  onClick={plegarTodo}
                  data-plegar-todo={todoPlegado ? 'desplegar' : 'plegar'}
                >
                  {todoPlegado ? <path d="M12 10V3M8.5 6.5 12 3l3.5 3.5M12 14v7M8.5 17.5 12 21l3.5-3.5" /> : <path d="M12 3v7M8.5 6.5 12 10l3.5-3.5M12 21v-7M8.5 17.5 12 14l3.5 3.5" />}
                  <path d="M5 12h14" />
                </BotonMapa>
                <BotonMapa etiqueta="Acercar" onClick={() => botonZoom(1.4)} desactivado={z >= ZMAX - 0.001} data-zoom="mas">
                  <path d="M12 6v12M6 12h12" />
                </BotonMapa>
                <BotonMapa etiqueta="Alejar" onClick={() => botonZoom(1 / 1.4)} desactivado={z <= ZMIN + 0.001} data-zoom="menos">
                  <path d="M6 12h12" />
                </BotonMapa>
              </div>
            )}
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
                {['im', 'pr', 'rg'].some((k) => !capas[k]) && <span data-capas-apagadas className="size-2 rounded-full bg-fijate" />}
              </Chip>
              <Chip
                id="region"
                menu={menu}
                setMenu={setMenu}
                activo={regs.length > 0}
                estiloActivo={
                  regs.length === 1
                    ? {
                        borderColor: REGION[regs[0]].color,
                        background: `color-mix(in srgb, ${REGION[regs[0]].color} 16%, var(--color-white))`,
                      }
                    : { borderColor: 'var(--color-zinc-800)', background: 'var(--color-white)' }
                }
                claseActivo="border-2"
                encoge
              >
                {regs.length > 0 && (
                  <span className="flex shrink-0" aria-hidden>
                    {regs.slice(0, 3).map((r, i) => (
                      <span
                        key={r}
                        className="size-3 rounded-full ring-2 ring-white"
                        style={{ background: REGION[r].color, marginLeft: i ? -4 : 0 }}
                      />
                    ))}
                  </span>
                )}
                <span className={`min-w-0 truncate ${regs.length > 1 ? 'text-sm' : ''}`} data-region-texto>
                  {regs.length === 0 ? 'Región' : regs.length === 1 ? (CORTO[regs[0]] ?? REGION[regs[0]].nombre) : `${regs.length} regiones`}
                </span>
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
                  {menu === 'region' && <MenuRegion regs={regs} onReg={elegirReg} onTodas={todasReg} />}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {sel && (
          <PanelGenero
            key="panel"
            id={sel}
            gens={gens}
            artista={artista}
            av={av}
            onCerrar={() => setSel(null)}
            onElegir={abrir}
            onInvento={abrirInvento}
            onSample={abrirSample}
          />
        )}
        {inv && <PanelInvento key="invento" id={inv} onCerrar={() => setInv(null)} onElegir={abrir} />}
        {samp && <PanelSample key="sample" id={samp} onCerrar={() => setSamp(null)} onElegir={abrir} />}
        {mas && <PanelMas key="mas" gens={gens} nac={nac} onCerrar={() => setMas(false)} onElegir={abrir} />}
      </AnimatePresence>
    </div>
  )
}

/* ---------- controles flotantes ---------- */

/** Nombre corto de una región para el botón de Región (el largo va en el menú y en la ficha). */
const CORTO = { ruk: 'Reino Unido', eeuu: 'EE. UU.' }
const CARRIL = Object.fromEntries(CARRILES.map((c) => [c.id, c.nombre]))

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

/** Un botón del grupo de arriba (plegar, acercar, alejar): sin fondo propio, el vidrio es del grupo. */
function BotonMapa({ etiqueta, onClick, desactivado, children, ...resto }) {
  return (
    <Pulsable
      aria-label={etiqueta}
      title={etiqueta}
      onClick={onClick}
      disabled={desactivado}
      {...resto}
      className={`grid size-11 place-items-center rounded-full text-zinc-800 ${desactivado ? 'opacity-35' : ''}`}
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

/**
 * Busca géneros, artistas, canciones clave y samples («Bad Bunny» → Urbano latino y sus canciones; «Amen» → el sample).
 * Una canción abre su género y la resalta en la ficha; un sample abre su ficha y su rombo en el mapa.
 */
function Buscar({ onElegir, onCancion, onSample }) {
  const [q, setQ] = useState('')
  const [abierto, setAbierto] = useState(false)
  // Cerrar la lista al salir, pero no si se vuelve a escribir antes (si no, se cierra sola recién abierta).
  const cierre = useRef(null)
  const abrirLista = () => (clearTimeout(cierre.current), setAbierto(true))
  const res = useMemo(() => {
    const t = normal(q.trim())
    if (t.length < 2) return []
    const out = []
    const visto = new Set()
    const sumar = (r) => !visto.has(r.k) && (visto.add(r.k), out.push(r))
    GENEROS.forEach((g) => normal(g.n).includes(t) && sumar({ k: g.id, tipo: 'genero', g }))
    GENEROS.forEach((g) =>
      [...g.a, ...(g.x || [])].forEach(
        (a) => normal(a).includes(t) && sumar({ k: g.id + sinParentesis(a), tipo: 'artista', g, texto: sinParentesis(a) }),
      ),
    )
    SAMPLES.forEach(
      (sm) => (normal(sm.n).includes(t) || normal(sm.o).includes(t)) && sumar({ k: 's:' + sm.id, tipo: 'sample', g: POR_ID[sm.de], sm }),
    )
    GENEROS.forEach((g) =>
      cancionesDe(g.id).forEach(
        (c) => (normal(c.t).includes(t) || normal(c.a).includes(t)) && sumar({ k: g.id + '♪' + c.t, tipo: 'cancion', g, c }),
      ),
    )
    return out.slice(0, 10)
  }, [q])
  const elegir = (r) => {
    setAbierto(false)
    setQ('')
    if (r.tipo === 'sample') onSample(r.sm.id)
    else if (r.tipo === 'cancion') onCancion(r.g.id, r.c.t)
    else onElegir(r.g.id)
  }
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
        <span className="sr-only">Busca un género, artista, canción o sample</span>
        <input
          type="search"
          value={q}
          autoComplete="off"
          placeholder="Género, artista, canción…"
          data-buscar-historia
          onChange={(e) => (setQ(e.target.value), abrirLista())}
          onFocus={abrirLista}
          onBlur={() => (cierre.current = setTimeout(() => setAbierto(false), 150))}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-500"
        />
      </label>
      {abierto && q.trim().length >= 2 && (
        <div role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg">
          {res.length ? (
            res.map((r) => (
              <button
                key={r.k}
                type="button"
                role="option"
                aria-selected={false}
                data-resultado={r.tipo === 'sample' ? undefined : r.g.id}
                data-resultado-tipo={r.tipo}
                data-resultado-sample={r.tipo === 'sample' ? r.sm.id : undefined}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => elegir(r)}
                className="flex min-h-11 w-full items-center gap-2.5 border-b border-zinc-100 px-3.5 py-2 text-left last:border-0"
              >
                {r.tipo === 'sample' ? (
                  <RomboSample s={r.sm} className="mx-px size-2.5" />
                ) : r.tipo === 'cancion' ? (
                  <span aria-hidden className="w-2.5 shrink-0 text-center font-bold leading-none" style={{ color: colorDe(r.g) }}>
                    ♪
                  </span>
                ) : (
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: colorDe(r.g) }} />
                )}
                <span className="min-w-0 flex-1 truncate text-zinc-900">
                  {r.tipo === 'genero' ? r.g.n : r.tipo === 'artista' ? r.texto : r.tipo === 'sample' ? r.sm.n : r.c.t}
                  {r.tipo === 'cancion' && <span className="text-zinc-500"> · {r.c.a}</span>}
                </span>
                <span className="shrink-0 text-sm text-zinc-500">
                  {r.tipo === 'genero' ? (
                    <span className="font-dato">{r.g.y}</span>
                  ) : r.tipo === 'sample' ? (
                    'Sample'
                  ) : r.tipo === 'cancion' ? (
                    <span className="font-dato">{r.c.y}</span>
                  ) : (
                    r.g.n
                  )}
                </span>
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
    {
      id: 'sm',
      texto: 'Rombo = sample que viajó',
      dibujo: (
        <>
          <path d="M8 20C16 19 26 9 38 8" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="3.5" y="15.5" width="9" height="9" rx="1.5" transform="rotate(45 8 20)" />
          <rect x="34.5" y="4.5" width="7" height="7" rx="1" transform="rotate(45 38 8)" fill="none" stroke="currentColor" strokeWidth="1.8" />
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

/** Regiones: botones de ida y vuelta (varias a la vez). Sin ninguna prendida, todas en su color (se ve todo); con alguna,
 *  lo prendido va relleno de su color y lo apagado en gris. */
function MenuRegion({ regs, onReg, onTodas }) {
  const alguna = regs.length > 0
  return (
    <div className="flex flex-col gap-2.5">
      <div role="group" aria-label="Regiones del mundo" className="flex flex-wrap gap-1.5">
        {REGIONES.map((r) => {
          const activa = regs.includes(r.id)
          const gris = alguna && !activa
          return (
            <Pulsable
              key={r.id}
              aria-pressed={activa}
              data-region={r.id}
              onClick={() => onReg(r.id)}
              className={`flex min-h-11 items-center gap-1.5 rounded-full border-2 py-0.5 pr-3 pl-1 text-sm font-semibold transition-colors ${
                activa ? 'text-zinc-900' : gris ? 'border-zinc-200 bg-white text-zinc-500' : 'border-zinc-200 bg-white text-zinc-800'
              }`}
              style={
                activa
                  ? {
                      borderColor: r.color,
                      background: `color-mix(in srgb, ${r.color} 18%, var(--color-white))`,
                    }
                  : undefined
              }
            >
              <span
                className="size-7 rounded-full transition-[background] duration-200"
                style={{
                  background: `radial-gradient(circle, ${gris ? 'var(--color-zinc-400)' : r.color} 0, transparent 72%)`,
                }}
              />
              {r.nombre}
            </Pulsable>
          )
        })}
      </div>
      {alguna && (
        <Pulsable
          onClick={onTodas}
          data-region-todas
          className="flex min-h-11 items-center justify-center self-start rounded-full bg-zinc-100 px-4 text-sm font-semibold text-zinc-800"
        >
          Ver todas
        </Pulsable>
      )}
    </div>
  )
}

/* ---------- el mapa (el fondo de toda la pantalla) ---------- */

const ANIOS = [1600, 1700, 1800, ...Array.from({ length: 13 }, (_, i) => 1900 + i * 10)]

/** Tira de años fija abajo: una muesca justo bajo la línea de cada año, el número centrado en ella y, debajo, las
 *  generaciones de tu familia. Se corre de lado y crece con el zoom desde `fijarEtiquetas` (transform y la variable --z),
 *  sin volver a pintarse en cada cuadro. */
function TiraAnios({ refTira, z, gens, gen }) {
  const en = (x) => `calc(var(--z) * ${x}px)`
  return (
    <div
      aria-hidden
      data-eje="abajo"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-10 overflow-hidden border-t border-zinc-200 bg-fondo/85 backdrop-blur-sm"
      style={{ height: `calc(${EJE_ABAJO}px + env(safe-area-inset-bottom))` }}
    >
      <div ref={refTira} className="relative" style={{ '--z': z, height: EJE_ABAJO }}>
        {ANIOS.map((a) => (
          <span key={a} data-muesca={a} className="absolute top-0 h-1.5 w-px -translate-x-1/2 bg-zinc-400" style={{ left: en(xDe(a)) }} />
        ))}
        {/* Con poco zoom, el 2020 se encimaría con «Hoy» */}
        {ANIOS.filter((a) => a !== 2020 || z >= 0.6).map((a) => (
          <span
            key={a}
            data-anio={a}
            className="absolute top-1.5 -translate-x-1/2 font-dato text-[13px] text-zinc-500 tabular-nums"
            style={{ left: a === 1600 ? `max(20px, ${en(xDe(a))})` : en(xDe(a)) }}
          >
            {a}
          </span>
        ))}
        <span className="absolute top-0 h-1.5 w-0.5 -translate-x-1/2 bg-fijate" style={{ left: en(xDe(AHORA)) }} />
        <span className="absolute top-1.5 -translate-x-1/2 font-dato text-[13px] text-fijate-tinta" style={{ left: en(xDe(AHORA)) }}>
          Hoy
        </span>
        {gens.map((g) => (
          <span
            key={g.id}
            className={`absolute bottom-1 -translate-x-1/2 text-xs font-semibold whitespace-nowrap ${gen === g.id ? 'text-fijate-tinta' : 'text-zinc-500'}`}
            style={{ left: en((xDe(Math.max(g.a, 1900)) + xDe(g.z)) / 2) }}
          >
            {g.nombre}
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * Las filas bajan o suben con un resorte al abrir o cerrar un género (FLIP): React pinta ya el acomodo nuevo y aquí cada
 * pieza que cambió de altura arranca donde estaba y llega a su lugar con una animación del navegador (no vuelve a pintar
 * 134 géneros en cada cuadro). Las ramas cuyas dos puntas se mueven distinto se desvanecen y vuelven al llegar.
 */
function useFlip(svg, L, reducir) {
  const antes = useRef(L)
  useLayoutEffect(() => {
    const A = antes.current
    antes.current = L
    const s = svg.current
    if (!s || A === L || reducir || !s.animate) return
    const op = { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    const mover = (sel, d) => {
      if (Math.abs(d) < 0.5) return
      s.querySelectorAll(sel).forEach((el) => el.animate([{ transform: `translateY(${d}px)` }, { transform: 'translateY(0px)' }], op))
    }
    const aparecer = (sel) => s.querySelectorAll(sel).forEach((el) => el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }], op))
    const dy = {}
    for (const id in L.pos) dy[id] = (A.pos[id]?.y ?? L.pos[id].y) - L.pos[id].y
    for (const id in dy) mover(`[data-genero="${id}"],[data-nombre="${id}"],[data-presencia="${id}"],[data-manchas="${id}"],[data-sample-origen="${id}"]`, dy[id])
    const banda = Object.fromEntries(A.bandas.map((b) => [b.id, b.top]))
    for (const b of L.bandas) mover(`[data-banda="${b.id}"],[data-etiqueta="${b.id}"]`, banda[b.id] - b.top)
    const carril = Object.fromEntries(A.carriles.map((c) => [c.id, c.top]))
    for (const c of L.carriles) mover(`[data-carril="${c.id}"]`, carril[c.id] - c.top)
    const inv = Object.fromEntries(A.inventos.map((t) => [t.id, t.yy]))
    for (const t of L.inventos) mover(`[data-invento="${t.id}"]`, inv[t.id] - t.yy)
    s.querySelectorAll('[data-rama]').forEach((el) => {
      const [p, h] = el.dataset.rama.split('>')
      if (Math.abs(dy[p] - dy[h]) < 0.5) mover(`[data-rama="${p}>${h}"]`, dy[h])
      else el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }], op)
    })
    if (L.artistas && L.artistas.id !== A.artistas?.id) {
      mover('[data-artistas]', dy[L.artistas.id])
      aparecer('[data-artistas]')
    }
    aparecer('[data-union]')
    aparecer('[data-arco-sample]')
  }, [L, reducir, svg])
}

/** Un ejemplo con «canción» lleva su búsqueda en Spotify («Marvin Gaye, «Sexual Healing» (1982)» → «Marvin Gaye Sexual
 *  Healing»); los demás (una época, un estudio) no. */
const busquedaEjemplo = (e) => {
  const c = e.match(/«([^»]+)»/)
  if (!c) return null
  const quien = e.split(',')[0]
  return quien.includes('«') ? c[1] : `${quien} ${c[1]}`
}

function Mapa({ L, z, capas, sel, gen, gens, regs, inv, samp, reducir, plegadas, refs, relleno, onTocar, onElegir, onInvento, onSample, onArtista, onFila }) {
  useFlip(refs.svg, L, reducir)
  const on = useMemo(() => (sel ? linaje(sel) : null), [sel])
  const deInvento = useMemo(() => (inv ? new Set(INVENTO[inv].g) : samp ? new Set([SAMPLE[samp].de, ...Object.keys(SAMPLE[samp].g)]) : null), [inv, samp])
  const delGenero = useMemo(() => new Set(sel ? INVENTOS_DE[sel] || [] : []), [sel])
  const hayReg = regs.length > 0
  const tieneReg = (g) => g.rg.some(([r]) => regs.includes(r))
  // Qué se apaga: con un género elegido, lo que no es su linaje; con un invento, lo que no ayudó a crear; con una
  // generación, lo que no escuchaban; con regiones prendidas, lo que no viene de ninguna de ellas.
  const apagado = (g) =>
    on ? !on.has(g.id) : deInvento ? !deInvento.has(g.id) : gen ? !loEscuchaban(g, gen) : hayReg ? !tieneReg(g) : false
  const { W, H, pos, bandas, inventos, carriles, artistas, samples } = L
  const filtro = !!(on || deInvento || gen || hayReg)
  // Nombres: con un género elegido, el suyo entero, los de su linaje a media luz y los demás casi apagados.
  const luzNombre = (g) => (on ? (g.id === sel ? 1 : on.has(g.id) ? 0.55 : 0.14) : apagado(g) ? 0.22 : 1)
  const luzInvento = (t) => (inv ? (t.id === inv ? 1 : 0.3) : sel ? (delGenero.has(t.id) ? 1 : 0.3) : samp ? 0.3 : 1)
  // Samples: los del género elegido (los que nacieron ahí, con todas sus llegadas, y los que usa, con su llegada a él),
  // el elegido con todas, y con la capa prendida, todos los rombos (los demás a media luz).
  const delSel = new Set(sel ? SAMPLES_DE[sel] || [] : [])
  const arcos = samples.flatMap((s) =>
    s.id === samp || (sel && s.de === sel) ? s.llegan.map((l) => [s, l]) : delSel.has(s.id) ? s.llegan.filter((l) => l.g === sel).map((l) => [s, l]) : [],
  )
  const rombos = samples.filter((s) => capas.sm || s.id === samp || delSel.has(s.id))
  // Nombres de los rombos que no se enciman en la misma línea (el elegido primero); los demás quedan solo con su rombo.
  const conNombre = new Set()
  const ocupado = {}
  for (const s of [...rombos].sort((a, b) => (b.id === samp) - (a.id === samp) || a.x - b.x)) {
    const ancho = (s.n.length + 7) * 6.8
    const fila = (ocupado[s.yy] ||= [])
    if (fila.some(([a, b]) => s.x < b + 10 && s.x + ancho > a - 10)) continue
    fila.push([s.x, s.x + ancho])
    conNombre.add(s.id)
  }
  const luzSample = (s) => (s.id === samp || delSel.has(s.id) ? 1 : samp || sel || inv ? 0.3 : 1)
  const transicion = 'opacity .2s'
  // Líneas punteadas de cada invento a los géneros que ayudó a crear (el invento elegido, o los del género elegido).
  const uniones = inv ? INVENTO[inv].g.map((g) => [inv, g]) : sel ? [...delGenero].map((t) => [t, sel]) : []
  const posInv = Object.fromEntries(inventos.map((t) => [t.id, t]))
  const gArt = artistas ? POR_ID[artistas.id] : null
  // Filas plegadas: solo los puntos sobre su línea (sin nombres, manchas ni ramas; las del linaje elegido sí se ven).
  const pleg = (g) => !!pos[g.id].plegado
  const carrilesPlegados = carriles.filter((c) => c.plegada)
  const inventosPlegados = carriles.length > 0 && carrilesPlegados.length === carriles.length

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
            {/* Las regiones apagadas: el mismo fondo, en gris */}
            <radialGradient id="hist-rg-gris">
              <stop offset="0" style={{ stopColor: 'var(--color-zinc-400)', stopOpacity: 0.3 }} />
              <stop offset="0.55" style={{ stopColor: 'var(--color-zinc-400)', stopOpacity: 0.12 }} />
              <stop offset="1" style={{ stopColor: 'var(--color-zinc-400)', stopOpacity: 0 }} />
            </radialGradient>
          </defs>
          {bandas.map(
            (b, i) => i % 2 === 1 && <rect key={b.id} data-banda={b.id} x="0" y={b.top} width={W} height={b.h} style={{ fill: 'var(--color-zinc-100)', opacity: 0.6 }} />,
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
          {/* Cada familia plegada: su línea, gruesa según lo que pesó la familia en cada época (0 antes de nacer) */}
          {bandas
            .filter((b) => b.plegada)
            .map((b) => (
              <path key={b.id} data-linea-plegada={b.id} d={caminoFamilia(b.id, b.top + 42)} style={{ fill: b.color, opacity: 0.45 }} />
            ))}
          {carrilesPlegados.map((c) => (
            <line key={c.id} data-linea-plegada={c.id} x1="0" x2={xDe(AHORA)} y1={c.top + 30} y2={c.top + 30} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-400)', opacity: 0.6 }} />
          ))}
          {/* Fondo: de qué región del mundo viene (se enciman). Con regiones prendidas, las demás en gris. */}
          {capas.rg &&
            GENEROS.map((g) => (
              <g key={g.id} data-manchas={g.id}>
                {manchasRegion(g, pos[g.id]).map((m) => {
                  const prendida = !hayReg || regs.includes(m.r)
                  return (
                    <ellipse
                      key={m.r}
                      data-region-mancha={m.r}
                      data-gris={prendida ? undefined : ''}
                      cx={m.cx}
                      cy={m.cy}
                      rx={m.rx}
                      ry={m.ry}
                      fill={prendida ? `url(#hist-rg-${m.r})` : 'url(#hist-rg-gris)'}
                      style={{
                        opacity: pleg(g) ? 0 : hayReg ? (prendida ? 1 : 0.5) : on || gen || deInvento ? 0.45 : 1,
                        transition: transicion,
                      }}
                    />
                  )
                })}
              </g>
            ))}

          {/* Mancha de presencia de cada género, hasta hoy */}
          {capas.pr &&
            GENEROS.map((g) => (
              <path
                key={g.id}
                data-presencia={g.id}
                d={caminoPresencia(g, pos[g.id])}
                style={{
                  fill: colorDe(g),
                  opacity: pleg(g) ? 0 : apagado(g) ? 0.05 : filtro ? 0.34 : 0.18,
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
              const escondida = !encendida && (pleg(g) || pleg(POR_ID[pid]))
              return (
                <path
                  key={pid + g.id}
                  data-rama={`${pid}>${g.id}`}
                  d={`M${a.x} ${a.y}C${a.x + dx} ${a.y},${b.x - dx} ${b.y},${b.x} ${b.y}`}
                  fill="none"
                  strokeWidth={encendida ? 2.6 : 1.6}
                  style={{
                    stroke: colorDe(POR_ID[pid]),
                    opacity: escondida ? 0 : encendida ? 1 : filtro ? 0.07 : 0.35,
                    transition: transicion,
                  }}
                />
              )
            }),
          )}

          {/* Inventos ↔ géneros: línea punteada (al elegir un invento o un género que tiene los suyos) */}
          <g data-uniones>
            {uniones.map(([t, g]) => {
              const a = posInv[t]
              const b = pos[g]
              const dy = (a.yy - b.y) / 2
              return (
                <path
                  key={t + g}
                  data-union={`${t}:${g}`}
                  d={`M${b.x} ${b.y}C${b.x} ${b.y + dy},${a.x} ${a.yy - dy},${a.x} ${a.yy}`}
                  fill="none"
                  strokeWidth="1.8"
                  strokeDasharray="5 5"
                  style={{ stroke: 'var(--color-zinc-500)', opacity: 0.75 }}
                />
              )
            })}
          </g>

          {/* Inventos en sus carriles */}
          {inventos.map((t) => {
            const elegido = t.id === inv
            return (
              <g
                key={t.id}
                data-invento={t.id}
                tabIndex={0}
                role="button"
                aria-label={`${t.n}, ${t.y}`}
                aria-pressed={elegido}
                className="cursor-pointer outline-none"
                style={{ opacity: luzInvento(t), transition: transicion, pointerEvents: t.plegado ? 'none' : undefined }}
                onClick={() => onInvento(t.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onInvento(t.id))}
              >
                <rect x={t.x - 8} y={t.yy - 13} width={(t.n.length + 7) * 7.2 + 14} height="26" fill="transparent" />
                <rect
                  x={t.x - 5.5}
                  y={t.yy - 5.5}
                  width="11"
                  height="11"
                  rx="1.5"
                  transform={`rotate(45 ${t.x} ${t.yy})`}
                  strokeWidth={elegido ? 3 : 0}
                  style={{ fill: 'var(--color-zinc-600)', stroke: 'var(--color-fijate)' }}
                />
                <text
                  x={t.x + 12}
                  y={t.yy + 4.5}
                  fontSize="13"
                  paintOrder="stroke"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  className={elegido ? 'font-bold' : ''}
                  style={{ fill: 'var(--color-zinc-800)', stroke: 'var(--color-fondo)', opacity: t.plegado ? 0 : 1, transition: transicion }}
                >
                  <tspan className="font-dato" style={{ fill: 'var(--color-zinc-500)' }}>
                    {t.y}
                  </tspan>{' '}
                  · {t.n}
                </text>
              </g>
            )
          })}

          {/* Samples: línea punteada del color de donde nació a cada género que lo usó (rombo hueco al llegar) */}
          <g data-arcos-samples>
            {arcos.map(([s, l]) => {
              const dx = Math.max(30, (l.x - s.x) / 2)
              const color = colorDe(POR_ID[s.de])
              return (
                <g key={s.id + l.g} data-arco-sample={`${s.id}:${l.g}`}>
                  <path
                    d={`M${s.x} ${s.yy}C${s.x + dx} ${s.yy},${l.x - dx} ${l.yy},${l.x} ${l.yy}`}
                    fill="none"
                    strokeWidth="2.2"
                    strokeDasharray="5 6"
                    strokeLinecap="round"
                    style={{ stroke: color, opacity: 0.9 }}
                  />
                  <rect
                    x={l.x - 5}
                    y={l.yy - 5}
                    width="10"
                    height="10"
                    rx="1.5"
                    transform={`rotate(45 ${l.x} ${l.yy})`}
                    strokeWidth="2.2"
                    style={{ fill: 'var(--color-fondo)', stroke: color }}
                  />
                </g>
              )
            })}
          </g>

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
                  pointerEvents: pleg(g) ? 'none' : undefined,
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
                  style={{
                    fill: 'var(--color-zinc-900)',
                    stroke: 'var(--color-fondo)',
                    opacity: pleg(g) ? 0 : luzNombre(g),
                    transition: transicion,
                    pointerEvents: pleg(g) ? 'none' : undefined,
                  }}
                  onClick={() => onElegir(g.id)}
                >
                  {g.n}
                </text>
              )
            })}
          </g>

          {/* Rombos de los samples donde nacieron (relleno del color de su género) con su año y su nombre */}
          <g data-rombos-samples>
            {rombos.map((s) => {
              const elegido = s.id === samp
              return (
                <g
                  key={s.id}
                  data-sample={s.id}
                  data-sample-origen={s.de}
                  tabIndex={0}
                  role="button"
                  aria-label={`Sample: ${s.n}, ${s.y}`}
                  aria-pressed={elegido}
                  className="cursor-pointer outline-none"
                  style={{ opacity: luzSample(s), transition: transicion }}
                  onClick={() => onSample(s.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSample(s.id))}
                >
                  <rect x={s.x - 11} y={s.yy - 11} width="22" height="22" fill="transparent" />
                  {conNombre.has(s.id) && <rect x={s.x - 10} y={s.yy + 8} width={(s.n.length + 7) * 6.8 + 14} height="20" fill="transparent" />}
                  <rect
                    x={s.x - 7}
                    y={s.yy - 7}
                    width="14"
                    height="14"
                    rx="2"
                    transform={`rotate(45 ${s.x} ${s.yy})`}
                    strokeWidth={elegido ? 3.2 : 2.5}
                    style={{ fill: colorDe(POR_ID[s.de]), stroke: elegido ? 'var(--color-fijate)' : 'var(--color-fondo)' }}
                  />
                  <text
                    data-nombre-sample
                    x={s.x + 2}
                    y={s.yy + 22}
                    opacity={conNombre.has(s.id) ? 1 : 0}
                    fontSize="12"
                    paintOrder="stroke"
                    strokeWidth="4"
                    strokeLinejoin="round"
                    className="font-bold"
                    style={{ fill: 'var(--color-zinc-900)', stroke: 'var(--color-fondo)', pointerEvents: conNombre.has(s.id) ? undefined : 'none' }}
                  >
                    <tspan className="font-dato font-normal" style={{ fill: 'var(--color-zinc-500)' }}>
                      {s.y}
                    </tspan>{' '}
                    · {s.n}
                  </text>
                </g>
              )
            })}
          </g>

          {/* Una fila plegada se abre tocándola en cualquier parte de su línea */}
          <g data-zonas-plegadas>
            {[...bandas.filter((b) => b.plegada), ...carrilesPlegados].map((b) => (
              <rect
                key={b.id}
                data-abrir-fila={b.id}
                x="0"
                y={b.top}
                width={W}
                height={b.h}
                fill="transparent"
                className="cursor-pointer"
                onClick={() => onFila(b.id)}
              />
            ))}
          </g>

          {/* Artistas del género elegido, en sus años de mayor actividad: una barrita por etapa y su nombre encima */}
          {artistas && (
            <g data-artistas={artistas.id}>
              {artistas.lista.map((o) => (
                <g
                  key={o.n}
                  data-artista={o.n}
                  tabIndex={0}
                  role="button"
                  aria-label={`${o.n}, ${textoTramos(o.t)}: ver en la ficha`}
                  className="cursor-pointer outline-none"
                  onClick={() => onArtista(o.n)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onArtista(o.n))}
                >
                  <rect
                    x={o.x0 - 4}
                    y={o.y - 19}
                    width={Math.max(...o.barras.map((b) => b.x + b.w)) - o.x0 + 8}
                    height="24"
                    fill="transparent"
                  />
                  <rect x={o.x0 - 4} y={o.y - 19} width={o.n.length * 6.8 + 8} height="24" fill="transparent" />
                  {o.barras.map((b, i) => (
                    <rect
                      key={i}
                      x={b.x}
                      y={o.y - 3}
                      width={b.w}
                      height="6"
                      rx="3"
                      style={{ fill: colorDe(gArt), opacity: i ? 0.7 : 1 }}
                    />
                  ))}
                  <text
                    x={o.x0}
                    y={o.y - 7}
                    fontSize="12"
                    paintOrder="stroke"
                    strokeWidth="4"
                    strokeLinejoin="round"
                    className="font-semibold"
                    style={{ fill: 'var(--color-zinc-900)', stroke: 'var(--color-fondo)' }}
                  >
                    {o.n}
                  </text>
                </g>
              ))}
              {/* Sus canciones clave: una nota en su año y el título */}
              {artistas.canciones.map((c) => (
                <g
                  key={c.t}
                  data-cancion={c.t}
                  tabIndex={0}
                  role="button"
                  aria-label={`${c.t}, ${c.a}, ${c.y}: ver en la ficha`}
                  className="cursor-pointer outline-none"
                  onClick={() => onArtista(`♪${c.t}`)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onArtista(`♪${c.t}`))}
                >
                  <rect x={c.x - 7} y={c.yy - 17} width={c.t.length * 6.6 + 20} height="22" fill="transparent" />
                  <circle cx={c.x} cy={c.yy} r="4.2" style={{ fill: colorDe(gArt) }} />
                  <rect x={c.x + 2.6} y={c.yy - 14} width="1.8" height="14" style={{ fill: colorDe(gArt) }} />
                  <text
                    x={c.x + 9}
                    y={c.yy + 4}
                    fontSize="12"
                    paintOrder="stroke"
                    strokeWidth="4"
                    strokeLinejoin="round"
                    className="font-semibold italic"
                    style={{ fill: 'var(--color-zinc-800)', stroke: 'var(--color-fondo)' }}
                  >
                    {c.t}
                  </text>
                </g>
              ))}
            </g>
          )}

          {/* Nombre de cada familia y de cada carril de inventos, fijo a la izquierda */}
          <g ref={refs.etiquetas}>
            {bandas.map((b) => {
              const plegada = b.id === 'inventos' ? inventosPlegados : !!b.plegada
              const ancho = b.nombre.length * 8 + 50
              return (
                <g
                  key={b.id}
                  data-etiqueta={b.id}
                  data-plegada={plegada ? '' : undefined}
                  tabIndex={0}
                  role="button"
                  aria-expanded={!plegada}
                  aria-label={`${b.nombre}: ${plegada ? 'desplegar' : 'plegar'}`}
                  className="cursor-pointer outline-none"
                  onClick={() => onFila(b.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onFila(b.id))}
                >
                  <rect x="8" y={b.top + 6} width={ancho} height="26" rx="13" style={{ fill: 'var(--color-fondo)', opacity: 0.92 }} />
                  <circle cx="22" cy={b.top + 19} r="5" style={{ fill: b.color }} />
                  <text x="33" y={b.top + 24} fontSize="14" className="font-titulo font-bold" style={{ fill: 'var(--color-zinc-900)' }}>
                    {b.nombre}
                  </text>
                  <Flechita x={ancho - 4} y={b.top + 19} plegada={plegada} />
                </g>
              )
            })}
            {carriles.map((c) => (
              <g
                key={c.id}
                data-carril={c.id}
                data-plegada={c.plegada ? '' : undefined}
                tabIndex={0}
                role="button"
                aria-expanded={!c.plegada}
                aria-label={`${c.nombre}: ${c.plegada ? 'desplegar' : 'plegar'}`}
                className="cursor-pointer outline-none"
                onClick={() => onFila(c.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onFila(c.id))}
              >
                <rect x="10" y={c.top} width={c.nombre.length * 8.4 + 30} height="22" fill="transparent" />
                <text
                  x="16"
                  y={c.top + 14}
                  fontSize="12"
                  paintOrder="stroke"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  className="font-semibold"
                  style={{ fill: 'var(--color-zinc-500)', stroke: 'var(--color-fondo)' }}
                >
                  {c.nombre.toUpperCase()}
                </text>
                <Flechita x={c.nombre.length * 8.4 + 26} y={c.top + 10} plegada={c.plegada} chica />
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}

/** Flechita de una fila: hacia abajo = abierta, hacia la derecha = plegada. */
function Flechita({ x, y, plegada, chica = false }) {
  const k = chica ? 0.8 : 1
  return (
    <path
      d={`M${-3.5 * k} ${-2 * k}L0 ${2 * k}L${3.5 * k} ${-2 * k}`}
      transform={`translate(${x} ${y}) rotate(${plegada ? -90 : 0})`}
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ stroke: 'var(--color-zinc-500)' }}
    />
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

/** Búsqueda de una canción en WhoSampled: qué samplea y quién la sampleó. */
const enWhoSampled = (a, t) => `https://www.whosampled.com/search/?q=${encodeURIComponent(`${sinParentesis(a)} ${t}`)}`

/**
 * Una canción (las clave de un género, la original de un sample): año, título y artista, y dos botones: Spotify y
 * «¿Qué samplea?» (su búsqueda en WhoSampled). `luz` = resaltada en oro (al tocar su ♪ en el mapa).
 */
function FilaCancion({ y, a, t, luz = false }) {
  return (
    <div
      data-resaltado={luz ? '' : undefined}
      className={`flex flex-col gap-1.5 rounded-xl border-2 py-2 pr-2 pl-3 text-zinc-800 transition-colors duration-300 ${luz ? 'border-fijate bg-fijate-suave' : 'border-transparent bg-zinc-100'}`}
    >
      <div className="flex min-w-0 items-baseline gap-3">
        <span className="w-10 shrink-0 font-dato text-sm text-zinc-500 tabular-nums">{y}</span>
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="font-semibold">{t}</span>
          <span className="text-sm text-zinc-500">{a}</span>
        </span>
      </div>
      <div className="flex flex-wrap justify-end gap-1.5">
        <Pulsable
          href={enWhoSampled(a, t)}
          target="_blank"
          rel="noopener noreferrer"
          data-whosampled={`${a} ${t}`}
          aria-label={`¿Qué samplea «${t}», de ${a}? En WhoSampled`}
          className="flex min-h-11 items-center gap-2 rounded-full border-2 border-zinc-300 bg-white pr-3.5 pl-3 text-sm font-semibold text-zinc-800"
        >
          <span aria-hidden className="size-2.5 rotate-45 rounded-[2px] bg-zinc-500" />
          ¿Qué samplea?
        </Pulsable>
        <Pulsable
          href={enSpotify(`${a} ${t}`)}
          target="_blank"
          rel="noopener noreferrer"
          data-spotify={`${a} ${t}`}
          aria-label={`${t}, de ${a}, en Spotify`}
          className="flex min-h-11 items-center"
        >
          <BotonSpotify />
        </Pulsable>
      </div>
    </div>
  )
}

function PanelGenero({ id, gens, artista, av, onCerrar, onElegir, onInvento, onSample }) {
  const g = POR_ID[id]
  const caja = useRef(null)
  const reducir = useReducedMotion()
  // Con llaves: en Chromium nuevo scrollTo devuelve una promesa, y React la tomaría por la limpieza del efecto.
  useEffect(() => {
    caja.current?.scrollTo(0, 0)
  }, [id])
  // Al tocar un artista en el mapa: la ficha baja hasta él y su botón de Spotify se resalta en oro un momento.
  const [resaltado, setResaltado] = useState(null)
  useEffect(() => {
    if (!artista) return
    setResaltado(artista.n)
    const el = caja.current?.querySelector(`[data-artista-ficha="${CSS.escape(artista.n)}"]`)
    el?.scrollIntoView({ block: 'center', behavior: reducir ? 'auto' : 'smooth' })
    const t = setTimeout(() => setResaltado(null), 1800)
    return () => clearTimeout(t)
  }, [artista, reducir])
  const maquinas = INVENTOS_DE[id] || []
  const canciones = cancionesDe(id)
  const samples = SAMPLES_DE[id] || []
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
      <div className="mt-3">
        <BotonEstudie id={id} av={av} />
      </div>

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
        {g.a.map((a) => {
          const t = tramosDe(id, a)
          const luz = resaltado === sinParentesis(a)
          return (
            <li key={a} data-artista-ficha={sinParentesis(a)}>
              <Pulsable
                tipo="tarjeta"
                href={enSpotify(a)}
                target="_blank"
                rel="noopener noreferrer"
                data-spotify={sinParentesis(a)}
                data-resaltado={luz ? '' : undefined}
                aria-label={`${sinParentesis(a)} en Spotify`}
                className={`flex min-h-11 items-center gap-3 rounded-xl border-2 py-2 pr-2 pl-3 font-semibold text-zinc-800 transition-colors duration-300 ${
                  luz ? 'border-fijate bg-fijate-suave' : 'border-transparent bg-zinc-100'
                }`}
              >
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span>{a}</span>
                  {t && <span className="font-dato text-sm font-normal text-zinc-500 tabular-nums">{textoTramos(t)}</span>}
                </span>
                <BotonSpotify />
              </Pulsable>
            </li>
          )
        })}
      </ul>
      {canciones.length > 0 && (
        <>
          <h3 className="mt-5 font-titulo text-lg font-bold">Canciones clave</h3>
          <ul className="mt-1.5 flex flex-col gap-1.5" data-canciones-ficha>
            {canciones.map((c) => (
              <li key={c.t} data-artista-ficha={`♪${c.t}`}>
                <FilaCancion y={c.y} a={c.a} t={c.t} luz={resaltado === `♪${c.t}`} />
              </li>
            ))}
          </ul>
        </>
      )}
      {g.x?.length > 0 && (
        <>
          <h3 className="mt-5 font-titulo text-lg font-bold">También aportaron</h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {g.x.map((a) => {
              const t = tramosDe(id, a)
              const luz = resaltado === sinParentesis(a)
              return (
                <Pulsable
                  key={a}
                  href={enSpotify(a)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-spotify={sinParentesis(a)}
                  data-artista-ficha={t ? sinParentesis(a) : undefined}
                  data-resaltado={luz ? '' : undefined}
                  aria-label={`${sinParentesis(a)} en Spotify`}
                  className={`flex min-h-10 items-center gap-1.5 rounded-full border-2 py-1 pr-3 pl-1.5 text-sm font-semibold text-zinc-800 transition-colors duration-300 ${
                    luz ? 'border-fijate bg-fijate-suave' : 'border-zinc-200 bg-white'
                  }`}
                >
                  <span className="grid size-6 place-items-center rounded-full bg-zinc-900 text-white">
                    <Reproducir className="size-3.5" />
                  </span>
                  {sinParentesis(a)}
                  {t && <span className="font-dato font-normal text-zinc-500 tabular-nums">{textoTramos(t)}</span>}
                </Pulsable>
              )
            })}
          </div>
        </>
      )}
      {samples.length > 0 && (
        <>
          <h3 className="mt-5 font-titulo text-lg font-bold">Sus samples</h3>
          <div className="mt-1.5 flex flex-col gap-1.5" data-samples-ficha>
            {samples.map((k) => (
              <FilaSample key={k} id={k} desde={id} onSample={onSample} />
            ))}
          </div>
        </>
      )}
      {maquinas.length > 0 && (
        <>
          <h3 className="mt-5 font-titulo text-lg font-bold">Las máquinas de su sonido</h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {maquinas.map((t) => (
              <FichaInvento key={t} id={t} onInvento={onInvento} />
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

/* ---------- ficha de un invento ---------- */

/** Rombo del invento (como en el mapa). */
const Rombo = ({ className = 'size-2.5' }) => <span aria-hidden className={`${className} shrink-0 rotate-45 rounded-[2px] bg-zinc-600`} />

function FichaInvento({ id, onInvento }) {
  const t = INVENTO[id]
  return (
    <Pulsable
      data-ir-invento={id}
      onClick={() => onInvento(id)}
      className="flex min-h-10 items-center gap-2 rounded-full border-2 border-zinc-200 bg-white py-1 pr-3 pl-3 text-sm font-semibold text-zinc-800"
    >
      <Rombo className="size-2" />
      {t.n}
      <span className="font-dato font-normal text-zinc-500 tabular-nums">{t.y}</span>
    </Pulsable>
  )
}

function PanelInvento({ id, onCerrar, onElegir }) {
  const t = INVENTO[id]
  const caja = useRef(null)
  useEffect(() => {
    caja.current?.scrollTo(0, 0)
  }, [id])
  const carril = CARRIL[t.c]
  return (
    <motion.aside
      ref={caja}
      role="dialog"
      aria-label={`Ficha de ${t.n}`}
      data-panel-invento={id}
      initial={{ y: '105%' }}
      animate={{ y: 0 }}
      exit={{ y: '105%' }}
      transition={RESORTE.suave}
      className="fixed inset-x-0 bottom-0 z-30 max-h-[62dvh] overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white px-5 pt-4 shadow-2xl lg:inset-x-auto lg:top-4 lg:right-4 lg:bottom-4 lg:max-h-none lg:w-[420px] lg:rounded-3xl"
      style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-sm font-semibold text-zinc-700">
          <Rombo className="size-2" />
          {carril}
        </span>
        <Pulsable onClick={onCerrar} aria-label="Cerrar la ficha" className="grid size-11 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-700">
          <Cerrar className="size-5" />
        </Pulsable>
      </div>
      <h2 className="mt-2 font-titulo text-3xl font-extrabold leading-tight tracking-tight">{t.n}</h2>
      <p className="font-dato text-zinc-600 tabular-nums">{t.y}</p>
      <h3 className="mt-4 font-titulo text-lg font-bold">Qué cambió</h3>
      <p className="text-lg leading-relaxed text-zinc-700">{t.q}</p>
      {t.e.length > 0 && (
        <>
          <h3 className="mt-5 font-titulo text-lg font-bold">Dónde se oye</h3>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {t.e.map((e) => {
              const q = busquedaEjemplo(e)
              return (
                <li key={e}>
                  {q ? (
                    <Pulsable
                      tipo="tarjeta"
                      href={`https://open.spotify.com/search/${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-spotify={q}
                      aria-label={`${e} en Spotify`}
                      className="flex min-h-11 items-center gap-3 rounded-xl bg-zinc-100 py-2 pr-2 pl-3 font-semibold text-zinc-800"
                    >
                      <span className="min-w-0 flex-1">{e}</span>
                      <BotonSpotify />
                    </Pulsable>
                  ) : (
                    <p className="flex min-h-11 items-center rounded-xl border-2 border-zinc-100 px-3 py-2 text-zinc-700">{e}</p>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
      <h3 className="mt-5 font-titulo text-lg font-bold">Ayudó a crear</h3>
      {t.g.length ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {t.g.map((g) => (
            <Ficha key={g} id={g} onElegir={onElegir} />
          ))}
        </div>
      ) : (
        <p className="text-zinc-600">Cambió cómo escuchamos todos los géneros, no uno en especial.</p>
      )}
    </motion.aside>
  )
}

/* ---------- ficha de un sample ---------- */

/** Rombo de un sample: relleno del color del género donde nació. */
const RomboSample = ({ s, className = 'size-3' }) => (
  <span aria-hidden className={`${className} shrink-0 rotate-45 rounded-[2px]`} style={{ background: colorDe(POR_ID[s.de]) }} />
)

/** Un sample en la ficha de un género: de dónde viene o, si nació ahí, a dónde llegó. Tocarlo abre su ficha. */
function FilaSample({ id, desde, onSample }) {
  const s = SAMPLE[id]
  const { a } = partesCancion(s.o)
  const nacio = s.de === desde
  const lista = (ids) => ids.map((g) => POR_ID[g].n).join(', ')
  return (
    <Pulsable
      tipo="tarjeta"
      data-ir-sample={id}
      onClick={() => onSample(id)}
      className="flex min-h-11 items-center gap-3 rounded-xl bg-zinc-100 py-2 pr-3 pl-3.5 text-left text-zinc-800"
    >
      <RomboSample s={s} />
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="font-semibold">{s.n}</span>
        <span className="text-sm text-zinc-500">
          {a}, <span className="font-dato tabular-nums">{s.y}</span> · {nacio ? `nació aquí → ${lista(Object.keys(s.g))}` : `del ${POR_ID[s.de].n}`}
        </span>
      </span>
      <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m9 6 6 6-6 6" />
      </svg>
    </Pulsable>
  )
}

function PanelSample({ id, onCerrar, onElegir }) {
  const s = SAMPLE[id]
  const caja = useRef(null)
  useEffect(() => {
    caja.current?.scrollTo(0, 0)
  }, [id])
  const { a, t } = partesCancion(s.o)
  return (
    <motion.aside
      ref={caja}
      role="dialog"
      aria-label={`Ficha del sample ${s.n}`}
      data-panel-sample={id}
      initial={{ y: '105%' }}
      animate={{ y: 0 }}
      exit={{ y: '105%' }}
      transition={RESORTE.suave}
      className="fixed inset-x-0 bottom-0 z-30 max-h-[62dvh] overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white px-5 pt-4 shadow-2xl lg:inset-x-auto lg:top-4 lg:right-4 lg:bottom-4 lg:max-h-none lg:w-[420px] lg:rounded-3xl"
      style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-sm font-semibold text-zinc-700">
          <RomboSample s={s} className="size-2.5" />
          Sample · {TIPOS_SAMPLE[s.t]}
        </span>
        <Pulsable onClick={onCerrar} aria-label="Cerrar la ficha" className="grid size-11 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-700">
          <Cerrar className="size-5" />
        </Pulsable>
      </div>
      <h2 className="mt-2 font-titulo text-3xl font-extrabold leading-tight tracking-tight">{s.n}</h2>
      <h3 className="mt-4 font-titulo text-lg font-bold">La original</h3>
      <div className="mt-1.5">
        <FilaCancion y={s.y} a={a} t={t} />
      </div>
      {BREAKS[id] && (
        <Pulsable
          href={rutas.caja(id)}
          onClick={() => startAudio()}
          data-tocalo={id}
          className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-fijate bg-fijate-suave px-4 py-2.5 text-center text-lg font-bold text-fijate-tinta"
        >
          <RomboSample s={s} className="size-3" />
          Tócalo en la Caja de ritmos
        </Pulsable>
      )}
      <p className="mt-4 text-lg leading-relaxed text-zinc-700">{s.q}</p>
      <h3 className="mt-5 font-titulo text-lg font-bold">Nació en</h3>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        <Ficha id={s.de} onElegir={onElegir} />
      </div>
      <h3 className="mt-5 font-titulo text-lg font-bold">Viajó a</h3>
      <div className="mt-1.5 flex flex-wrap gap-1.5" data-viajo-a>
        {llegadas(s).map(([g]) => (
          <Ficha key={g} id={g} onElegir={onElegir} />
        ))}
      </div>
      {s.e.length > 0 && (
        <>
          <h3 className="mt-5 font-titulo text-lg font-bold">Dónde se oye</h3>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {s.e.map((e) => {
              const q = busquedaEjemplo(e)
              return (
                <li key={e}>
                  {q ? (
                    <Pulsable
                      tipo="tarjeta"
                      href={`https://open.spotify.com/search/${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-spotify={q}
                      aria-label={`${e} en Spotify`}
                      className="flex min-h-11 items-center gap-3 rounded-xl bg-zinc-100 py-2 pr-2 pl-3 font-semibold text-zinc-800"
                    >
                      <span className="min-w-0 flex-1">{e}</span>
                      <BotonSpotify />
                    </Pulsable>
                  ) : (
                    <p className="flex min-h-11 items-center rounded-xl border-2 border-zinc-100 px-3 py-2 text-zinc-700">{e}</p>
                  )}
                </li>
              )
            })}
          </ul>
        </>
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
