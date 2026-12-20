import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AHORA, FAMILIA, GENEROS, POR_ID, acomodoAvance, anioAvance, xAvance } from '../content/historia.js'
import { guardarHasta, leerHasta, pedirGenero, useEstudiados } from '../progress/historia.js'
import { rutas } from '../router.js'
import BarraProgreso from '../ui/BarraProgreso.jsx'
import Hoja from '../ui/Hoja.jsx'
import { Atras, Check, MarcaBien } from '../ui/Iconos.jsx'
import { RESORTE, SALTO } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO } from '../ui/vidrio.js'

/**
 * MI AVANCE de la Historia de la música (#/historia/avance; propuesta aprobada:
 * https://claude.ai/artifact/C123Hds7pb48xeBAzymFsx). El mapa en chico, para ver toda la historia de un vistazo: una fila
 * por familia con solo sus puntitos (sin nombres, ramas ni manchas; los que se enciman, en carriles). Lo estudiado = verde
 * con ✓; antes de la LÍNEA «Estudiaste hasta…» (se arrastra, con imán en las décadas) lo que falta lleva aro de oro y
 * después queda velado en gris. Se marca a mano (aquí tocando un puntito, en «Lo que falta» o en la ficha del mapa) y
 * solo con los dominados del Árbol de géneros (`DEL_ARBOL`). Todo en teoria-musical:historia:v1 (progress/historia.js).
 */

const RADIO_TOQUE = 22
const ALTO_EJE = 48

/** «Lo estudié»: en la ficha del mapa y en el globito de Mi avance. Los dominados del Árbol no se desmarcan aquí. */
export function BotonEstudie({ id, av, chico = false }) {
  const reducir = useReducedMotion()
  if (av.delArbol(id))
    return (
      <p
        data-del-arbol={id}
        className={`flex ${chico ? 'min-h-12 text-base' : 'min-h-14 text-lg'} items-center justify-center gap-2 rounded-2xl bg-bien-suave px-3 text-center font-semibold text-bien-tinta`}
      >
        <MarcaBien className="size-6" />
        Lo dominaste en el Árbol de géneros
      </p>
    )
  const si = av.mio(id)
  return (
    <Pulsable
      onClick={() => av.alternar(id)}
      aria-pressed={si}
      data-estudie={id}
      className={`flex w-full ${chico ? 'min-h-12 text-base' : 'min-h-14 text-lg'} items-center justify-center gap-2.5 rounded-2xl border-2 font-bold transition-colors duration-200 ${
        si ? 'border-bien bg-bien-suave text-bien-tinta' : 'border-zinc-200 bg-white text-zinc-800'
      }`}
    >
      <motion.span
        animate={si && !reducir ? SALTO : { scale: 1 }}
        transition={{ duration: 0.3 }}
        className={`grid size-6 place-items-center rounded-full border-2 ${si ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-300'}`}
      >
        {si && <Check className="size-4" grosor={3.2} />}
      </motion.span>
      Lo estudié
    </Pulsable>
  )
}

export default function HistoriaAvance() {
  const reducir = useReducedMotion()
  const av = useEstudiados()
  const guardado = useRef(leerHasta())
  const [hasta, setHasta] = useState(guardado.current ?? 1900)
  const [movida, setMovida] = useState(guardado.current !== null)
  const [sel, setSel] = useState(null)
  const [lista, setLista] = useState(null)
  const [montado, setMontado] = useState(false)
  const [W, setW] = useState(0)
  const zona = useRef(null)
  const mapa = useRef(null)
  const eje = useRef(null)
  const arrastre = useRef(false)

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)))
    ro.observe(zona.current)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const t = setTimeout(() => setMontado(true), 400)
    return () => clearTimeout(t)
  }, [])
  const L = useMemo(() => (W ? acomodoAvance(W) : null), [W])

  const ponerHasta = (a) => {
    const n = Math.max(1600, Math.min(AHORA, a))
    setHasta(n)
    setMovida(true)
    guardarHasta(n)
  }

  /* ---------- la cuenta ---------- */
  const antes = GENEROS.filter((g) => g.y <= hasta)
  const hechos = antes.filter((g) => av.estudiado(g.id)).length
  const despues = GENEROS.filter((g) => g.y > hasta && av.estudiado(g.id)).length
  const alDia = antes.length > 0 && hechos === antes.length
  const faltan = antes.length - hechos
  const colorLinea = alDia ? 'var(--color-bien-relleno)' : 'var(--color-zinc-900)'

  /* ---------- gestos ---------- */
  const xDe = (el, e) => e.clientX - el.getBoundingClientRect().left
  const enMapa = (e) => {
    if (!L) return
    const r = mapa.current.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    let mejor = null
    let d0 = RADIO_TOQUE
    for (const f of L.filas)
      for (const p of f.pts) {
        const d = Math.hypot(p.x - x, p.yy - y)
        if (d < d0) [d0, mejor] = [d, p.id]
      }
    // Cerca de la línea se arrastra la línea, salvo que el dedo caiga justo en un puntito (los de 1600 viven en la orilla).
    if (Math.abs(x - xAvance(hasta, W)) < RADIO_TOQUE && d0 > 10) {
      arrastre.current = mapa.current
      mapa.current.setPointerCapture(e.pointerId)
      setSel(null)
      e.preventDefault()
      return
    }
    setSel(mejor)
  }
  const enEje = (e) => {
    arrastre.current = eje.current
    eje.current.setPointerCapture(e.pointerId)
    setSel(null)
    ponerHasta(anioAvance(xDe(eje.current, e), W))
  }
  const mover = (e) => {
    if (!arrastre.current) return
    const a = anioAvance(xDe(arrastre.current, e), W)
    if (a !== hasta) ponerHasta(a)
  }
  const soltar = () => (arrastre.current = false)
  const teclaEje = (e) => {
    const paso = e.shiftKey ? 10 : 1
    const k = { ArrowRight: paso, ArrowUp: paso, ArrowLeft: -paso, ArrowDown: -paso }[e.key]
    if (k) ponerHasta(hasta + k)
    else if (e.key === 'Home') ponerHasta(1600)
    else if (e.key === 'End') ponerHasta(AHORA)
    else return
    e.preventDefault()
  }
  useEffect(() => {
    const t = (e) => e.key === 'Escape' && setSel(null)
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  }, [])

  const abrirLista = () => {
    setSel(null)
    setLista(GENEROS.filter((g) => g.y <= hasta && !av.estudiado(g.id)).map((g) => g.id))
  }
  const verEnMapa = (id) => {
    pedirGenero(id)
    location.hash = rutas.historia()
  }

  const xl = W ? xAvance(hasta, W) : 0
  const anios = W < 520 ? [1950, 2000] : W < 900 ? [1920, 1940, 1960, 1980, 2000, 2020] : Array.from({ length: 12 }, (_, i) => 1910 + i * 10)
  const marcas = W < 700 ? [1600, 1900, ...anios] : [1600, 1700, 1800, 1900, ...anios]
  const pSel = sel && L ? L.filas.flatMap((f) => f.pts).find((p) => p.id === sel) : null

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-fondo" data-avance>
      <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-3 pt-3" style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top))' }}>
        <Pulsable
          href={rutas.historia()}
          aria-label="Volver al mapa"
          className={`grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
        >
          <Atras className="size-6" />
        </Pulsable>
        <h1 className="font-titulo text-3xl font-extrabold tracking-tight">Mi avance</h1>
      </div>

      {/* El mapa compacto: se desplaza de arriba abajo si no cabe, nunca de lado */}
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pt-2">
        <motion.div
          ref={zona}
          className="relative mx-auto w-full max-w-5xl px-3"
          initial={reducir ? false : { scale: 1.12, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={RESORTE.suave}
          style={{ transformOrigin: '50% 0' }}
        >
          <div className="relative">
            {L && (
              <svg
                ref={mapa}
                width={W}
                height={L.H}
                data-mapa-avance
                className="block select-none"
                style={{ touchAction: 'pan-y' }}
                onPointerDown={enMapa}
                onPointerMove={mover}
                onPointerUp={soltar}
                onPointerCancel={soltar}
                role="img"
                aria-label={`Tus géneros estudiados: ${av.total}`}
              >
                {/* Debajo del velo: la línea de cada familia y lo que aún no estudias */}
                {L.filas.map((f) => (
                  <line key={f.id} x1="10" x2={W - 10} y1={f.linea} y2={f.linea} strokeWidth="2" strokeLinecap="round" style={{ stroke: f.color, opacity: 0.35 }} />
                ))}
                {L.filas.flatMap((f) =>
                  f.pts
                    .filter((p) => !av.estudiado(p.id))
                    .map((p) => {
                      const falta = p.y <= hasta
                      return (
                        <motion.circle
                          key={`${p.id}:${falta ? 'f' : 'l'}`}
                          data-punto={p.id}
                          data-estado={falta ? 'falta' : 'luego'}
                          cx={p.x}
                          cy={p.yy}
                          r={falta ? 4.5 : 3.5}
                          strokeWidth={falta ? 2.2 : 0}
                          initial={montado && !reducir ? { scale: 0.3 } : false}
                          animate={{ scale: 1 }}
                          transition={RESORTE.rebote}
                          style={{
                            fill: falta ? 'var(--color-white)' : 'var(--color-zinc-300)',
                            stroke: 'var(--color-fijate)',
                            transformBox: 'fill-box',
                            transformOrigin: 'center',
                          }}
                        />
                      )
                    }),
                )}
                {/* El velo: lo que viene después de la línea */}
                <rect x={xl} y="0" width={Math.max(0, W - xl)} height={L.H} style={{ fill: 'var(--color-fondo)', opacity: 0.6 }} pointerEvents="none" />
                <line x1={xl} x2={xl} y1="0" y2={L.H} strokeWidth="2.5" data-linea-avance pointerEvents="none" style={{ stroke: colorLinea }} />
                {/* Encima: nombres (con halo, para que la línea no los cruce), cuentas y lo estudiado */}
                {L.filas.map((f) => {
                  const tot = f.pts.filter((p) => p.y <= hasta)
                  const he = tot.filter((p) => av.estudiado(p.id)).length
                  const completa = tot.length > 0 && he === tot.length
                  return (
                    <g key={f.id} data-fila-avance={f.id}>
                      <circle cx="4" cy={f.top + 9} r="4" style={{ fill: f.color }} />
                      <text
                        x="13"
                        y={f.top + 13.5}
                        className="text-[13px] font-semibold"
                        strokeWidth="4"
                        strokeLinejoin="round"
                        style={{ fill: 'var(--color-zinc-600)', stroke: 'var(--color-fondo)', paintOrder: 'stroke' }}
                      >
                        {f.nombre}
                      </text>
                      <text
                        x={W}
                        y={f.top + 13.5}
                        textAnchor="end"
                        data-cuenta-fila
                        strokeWidth="4"
                        strokeLinejoin="round"
                        className="font-dato text-[13px] font-medium tabular-nums"
                        style={{ fill: completa ? 'var(--color-bien-tinta)' : 'var(--color-zinc-500)', stroke: 'var(--color-fondo)', paintOrder: 'stroke' }}
                      >
                        {he}/{tot.length}
                      </text>
                    </g>
                  )
                })}
                {L.filas.flatMap((f) =>
                  f.pts
                    .filter((p) => av.estudiado(p.id))
                    .map((p) => (
                      <motion.g
                        key={`${p.id}:h`}
                        data-punto={p.id}
                        data-estado="hecho"
                        initial={montado && !reducir ? { scale: 0.3 } : false}
                        animate={{ scale: 1 }}
                        transition={RESORTE.rebote}
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                      >
                        <circle cx={p.x} cy={p.yy} r="5.5" style={{ fill: 'var(--color-bien-relleno)' }} />
                        <path
                          d={`M${p.x - 2.6} ${p.yy + 0.1}l1.8 1.8 3.4-3.6`}
                          fill="none"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ stroke: 'var(--color-blanco)' }}
                        />
                      </motion.g>
                    )),
                )}
                {pSel && <circle cx={pSel.x} cy={pSel.yy} r="9" fill="none" pointerEvents="none" strokeWidth="2" style={{ stroke: 'var(--color-zinc-900)' }} />}
              </svg>
            )}

            {/* Globito del puntito elegido: nombre, año y «Lo estudié» */}
            <AnimatePresence>
              {pSel && (
                <motion.div
                  key={sel}
                  data-globo-avance={sel}
                  initial={{ opacity: 0, y: pSel.yy > 180 ? 8 : -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={reducir ? { duration: 0 } : RESORTE.pulsar}
                  className="absolute z-10 grid w-60 gap-2 rounded-3xl border border-zinc-200 bg-white p-3 shadow-xl"
                  style={{
                    left: Math.max(0, Math.min(W - 240, pSel.x - 120)),
                    ...(pSel.yy > 180 ? { bottom: L.H - pSel.yy + 14 } : { top: pSel.yy + 14 }),
                  }}
                >
                  <p className="font-titulo text-lg leading-tight font-bold">{POR_ID[sel].n}</p>
                  <p className="text-zinc-600">
                    <span className="font-dato tabular-nums">{POR_ID[sel].y}</span> · {FAMILIA[POR_ID[sel].f].nombre}
                  </p>
                  <BotonEstudie id={sel} av={av} chico />
                  <Pulsable onClick={() => verEnMapa(sel)} data-ver-mapa className="min-h-11 rounded-2xl text-center font-semibold text-zinc-700">
                    Ver en el mapa ›
                  </Pulsable>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Los años y la píldora de la línea: siempre a la vista; se arrastra */}
      <div className="mx-auto w-full max-w-5xl px-3">
        {W > 0 && (
          <svg
            ref={eje}
            width={W}
            height={ALTO_EJE}
            data-eje-avance
            role="slider"
            tabIndex={0}
            aria-label="Estudiaste hasta el año"
            aria-valuemin={1600}
            aria-valuemax={AHORA}
            aria-valuenow={hasta}
            className="block cursor-ew-resize select-none rounded-xl"
            style={{ touchAction: 'none' }}
            onPointerDown={enEje}
            onPointerMove={mover}
            onPointerUp={soltar}
            onPointerCancel={soltar}
            onKeyDown={teclaEje}
          >
            {marcas.map((a) => {
              const x = xAvance(a, W)
              return (
                <g key={a}>
                  <line x1={x} x2={x} y1="0" y2="5" style={{ stroke: 'var(--color-zinc-400)' }} />
                  <text x={x} y="20" textAnchor={a === 1600 ? 'start' : 'middle'} className="font-dato text-[12px] font-medium" style={{ fill: 'var(--color-zinc-500)' }}>
                    {a}
                  </text>
                </g>
              )
            })}
            <line x1={xl} x2={xl} y1="0" y2="10" strokeWidth="2.5" style={{ stroke: colorLinea }} />
            <motion.g
              data-pildora-avance
              animate={!movida && !reducir ? { scale: [1, 1.16, 1, 1.16, 1] } : { scale: 1 }}
              transition={{ duration: 1.1, delay: 0.7 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            >
              <rect x={Math.max(1, Math.min(W - 71, xl - 35))} y="10" width="70" height="34" rx="17" style={{ fill: colorLinea }} />
              {alDia && (
                <path
                  d={`M${Math.max(1, Math.min(W - 71, xl - 35)) + 12} 27.5l3.2 3.2 6-6.4`}
                  fill="none"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ stroke: 'var(--color-blanco)' }}
                />
              )}
              <text
                x={Math.max(1, Math.min(W - 71, xl - 35)) + (alDia ? 43 : 35)}
                y="32"
                textAnchor="middle"
                className="font-dato text-[15px] font-medium tabular-nums"
                style={{ fill: alDia ? 'var(--color-blanco)' : 'var(--color-white)' }}
              >
                {hasta}
              </text>
            </motion.g>
          </svg>
        )}
      </div>

      {/* La cuenta */}
      <div className="mx-auto w-full max-w-5xl px-3 pt-2" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}>
        <div data-tarjeta-avance className="grid gap-2 rounded-3xl border border-zinc-200 bg-white p-4 shadow-[0_8px_28px_-12px_rgb(0_0_0/0.25)]">
          <p className="flex items-baseline gap-2 text-zinc-600">
            Estudiaste hasta
            <b className={`font-dato text-3xl font-medium tabular-nums ${alDia ? 'text-bien-tinta' : 'text-zinc-900'}`} data-hasta>
              {hasta}
            </b>
          </p>
          <p className="text-lg text-zinc-800" data-cuenta-avance>
            <b className="font-dato font-medium tabular-nums">{hechos}</b> de <b className="font-dato font-medium tabular-nums">{antes.length}</b> géneros
          </p>
          <BarraProgreso valor={antes.length ? hechos / antes.length : 0} color="var(--color-bien)" fondo="bg-zinc-100" />
          <div className="mt-1 flex flex-wrap gap-2">
            {alDia ? (
              <span data-al-dia className="flex min-h-11 items-center gap-2 rounded-full bg-bien-suave px-3.5 font-semibold text-bien-tinta">
                <MarcaBien className="size-5" />
                Al día
              </span>
            ) : (
              <Pulsable
                onClick={abrirLista}
                data-faltan
                className="flex min-h-11 items-center gap-2 rounded-full bg-fijate-suave px-3.5 font-semibold text-fijate-tinta"
              >
                <span className="size-3 rounded-full border-2 border-fijate" />
                <span>
                  Te faltan <span className="font-dato font-medium tabular-nums">{faltan}</span>
                </span>
              </Pulsable>
            )}
            {despues > 0 && (
              <span data-despues className="flex min-h-11 items-center gap-2 rounded-full bg-bien-suave px-3.5 font-semibold text-bien-tinta">
                <span className="size-3 rounded-full bg-bien-relleno" />
                <span>
                  +<span className="font-dato font-medium tabular-nums">{despues}</span> después
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      <Hoja abierta={!!lista} onCerrar={() => setLista(null)} etiqueta="Lo que falta">
        {lista && <ListaFalta ids={lista} hasta={hasta} av={av} />}
      </Hoja>
    </div>
  )
}

/** «Lo que falta»: los géneros sin estudiar antes de la línea, por familia; el círculo los marca de un toque (la lista
 *  no cambia mientras está abierta, para poder desmarcar). */
function ListaFalta({ ids, hasta, av }) {
  const familias = Object.values(FAMILIA).filter((f) => ids.some((id) => POR_ID[id].f === f.id))
  return (
    <div className="px-5 pb-8" data-lista-falta>
      <h2 className="font-titulo text-2xl font-bold tracking-tight">
        Lo que falta hasta <span className="font-dato font-medium">{hasta}</span>
      </h2>
      {familias.map((f) => (
        <section key={f.id} className="mt-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold tracking-wider text-zinc-500 uppercase">
            <span className="size-2.5 rounded-full" style={{ background: f.color }} />
            {f.nombre}
          </h3>
          <ul className="mt-1">
            {ids
              .filter((id) => POR_ID[id].f === f.id)
              .sort((a, b) => POR_ID[a].y - POR_ID[b].y)
              .map((id) => {
                const si = av.estudiado(id)
                return (
                  <li key={id}>
                    <Pulsable
                      onClick={() => av.alternar(id)}
                      aria-pressed={si}
                      data-falta-item={id}
                      className="flex min-h-12 w-full items-center gap-3 border-b border-zinc-100 text-left"
                    >
                      <span
                        className={`grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200 ${
                          si ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-fijate'
                        }`}
                      >
                        {si && <Check className="size-4" grosor={3.2} />}
                      </span>
                      <span className="flex-1 font-semibold text-zinc-800">{POR_ID[id].n}</span>
                      <span className="font-dato text-zinc-500 tabular-nums">{POR_ID[id].y}</span>
                    </Pulsable>
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
    </div>
  )
}
