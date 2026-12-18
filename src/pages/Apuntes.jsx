import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { initPiano, pararRitmo, releaseAll, toneStop } from '../audio/engine.js'
import { Cuadrito } from '../components/NavegadorModulos.jsx'
import PasoSiente from '../components/pasos/PasoSiente.jsx'
import PasoTexto from '../components/pasos/PasoTexto.jsx'
import Rich from '../components/Rich.jsx'
import { explicaciones, leccionesConApuntes, preguntaDeBandera } from '../content/apuntes.js'
import { acentoLeccion, codigoLeccion, getLeccion, moduloDeLeccion, nombreModulo } from '../content/index.js'
import { cuantasBanderas, quitarBandera, useBanderas } from '../progress/banderas.js'
import { useProgreso } from '../progress/progreso.js'
import { rutas } from '../router.js'
import { claro, tinta } from '../ui/color.js'
import { Atras, Bandera } from '../ui/Iconos.jsx'
import { RESORTE, itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO } from '../ui/vidrio.js'

/**
 * APUNTES (Aprender › Apuntes; pedido del usuario, 2026-12-18; propuesta: https://claude.ai/artifact/1J3oWiHKhf6J29pzSmNsZu).
 * La lista va en pages/Aprender.jsx (área → módulo → lección, como los módulos: `ModuloApuntes`); esta página
 * (#/apuntes/ID) es la de UNA lección: lo que aprendiste (su `resumen`), sus explicaciones para releer (los pasos
 * `texto` y `siente`, tal cual y con sus sonidos) y sus preguntas con bandera (progress/banderas.js).
 */
export default function Apuntes({ id }) {
  const leccion = getLeccion(id)
  const banderas = useBanderas()
  const progreso = useProgreso()

  useEffect(() => {
    initPiano()
    return () => {
      releaseAll()
      toneStop()
      pararRitmo()
    }
  }, [])

  if (!leccion) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-5 py-6">
        <BotonVolver />
        <p className="text-lg text-zinc-600">Esa lección no existe.</p>
      </main>
    )
  }

  const acento = acentoLeccion(id) ?? 'var(--color-zinc-900)'
  const modulo = moduloDeLeccion(id)
  const textos = explicaciones(id)
  const marcadas = Object.entries(banderas.lecciones[id] ?? {})
    .map(([clave, b]) => ({ clave, ...b, pregunta: preguntaDeBandera(id, clave) }))
    .filter((b) => b.pregunta)
  const hecha = progreso.lecciones[id]?.completada

  return (
    <div className="flex min-h-dvh flex-col" data-apuntes={id}>
      <header className="pointer-events-none sticky top-0 z-10">
        <div className="mx-auto flex max-w-2xl px-4 pt-3 pb-2">
          <BotonVolver />
        </div>
      </header>

      <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 pt-2 pb-16">
        <motion.header variants={itemLista} className="flex flex-col gap-3">
          <p className="inline-flex items-center gap-2 self-start rounded-full bg-zinc-100 py-1 pr-3 pl-2.5 text-sm font-bold text-zinc-700">
            <span className="font-dato" style={{ color: tinta(acento) }}>
              {codigoLeccion(id)}
            </span>
            {modulo ? `${nombreModulo(modulo)} · ${modulo.titulo}` : 'Lección'}
          </p>
          <h1 className="font-titulo text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{leccion.titulo}</h1>
        </motion.header>

        {leccion.resumen?.length > 0 && (
          <motion.section variants={itemLista} className="flex flex-col gap-3" data-lo-que-aprendiste>
            <Subtitulo>Lo que aprendiste</Subtitulo>
            <ul className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-5">
              {leccion.resumen.map((r, i) => (
                <li key={i} className="flex gap-3 text-lg leading-relaxed text-zinc-700">
                  <span className="mt-[0.6em] size-2 shrink-0 rounded-full" style={{ backgroundColor: acento }} aria-hidden />
                  <span>
                    <Rich>{r}</Rich>
                  </span>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        {marcadas.length > 0 && (
          <motion.section variants={itemLista} className="flex flex-col gap-3" data-banderas-leccion>
            <BotonRepasar id={id} n={marcadas.length} />
            <Subtitulo>
              <span className="inline-flex items-center gap-1.5 text-mal-tinta">
                <Bandera llena className="size-[18px]" />
                Tus banderas · {marcadas.length}
              </span>
            </Subtitulo>
            <ul className="flex flex-col gap-2">
              <AnimatePresence initial={false}>
                {marcadas.map((b) => (
                  <motion.li
                    key={b.clave}
                    layout
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={RESORTE.suave}
                    data-bandera={b.clave}
                    className="flex items-center gap-3 rounded-3xl border border-zinc-200 bg-white py-3 pr-2 pl-4"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-base font-semibold leading-snug text-zinc-900">
                        <Rich>{b.pregunta.texto}</Rich>
                      </span>
                      <span className="text-sm text-zinc-500">
                        {[b.pregunta.contexto?.replace(/\*/g, ''), b.origen === 'fallo' ? 'La fallaste' : 'La marcaste', cuando(b.fecha)].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                    <Pulsable
                      onClick={() => quitarBandera(id, b.clave)}
                      aria-label="Quitar la bandera"
                      data-quitar-bandera={b.clave}
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-mal-suave text-mal-tinta"
                    >
                      <Bandera llena className="size-[22px]" />
                    </Pulsable>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </motion.section>
        )}

        {textos.length > 0 && (
          <motion.section variants={itemLista} className="flex flex-col gap-3" data-explicaciones>
            <Subtitulo>Las explicaciones · {textos.length}</Subtitulo>
            <ul className="flex flex-col gap-2">
              {textos.map(({ paso, i }) => (
                <li key={i}>
                  <Explicacion paso={paso} leccionId={id} />
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        <motion.div variants={itemLista}>
          <Pulsable
            href={rutas.leccion(id)}
            data-ir-leccion
            className="grid min-h-14 place-items-center rounded-2xl border-2 border-zinc-200 bg-white px-6 text-center text-lg font-semibold text-zinc-800"
          >
            {hecha ? `Hacer la ${codigoLeccion(id)} otra vez` : `Hacer la ${codigoLeccion(id)}`}
          </Pulsable>
        </motion.div>
      </motion.main>
    </div>
  )
}

/** ‹ de vidrio: vuelve a Aprender › Apuntes. */
function BotonVolver() {
  return (
    <Pulsable
      href={rutas.aprender('apuntes')}
      aria-label="Volver a Apuntes"
      className={`pointer-events-auto grid size-11 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
    >
      <Atras className="size-6" />
    </Pulsable>
  )
}

function Subtitulo({ children }) {
  return <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{children}</h2>
}

/** Una explicación de la lección, plegada: el título del paso; al tocarlo, el paso tal cual (texto, sonidos, dibujos). */
function Explicacion({ paso, leccionId }) {
  const [abierta, setAbierta] = useState(false)
  const Paso = paso.tipo === 'siente' ? PasoSiente : PasoTexto
  return (
    <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white" data-explicacion={abierta ? 'abierta' : 'cerrada'}>
      <Pulsable
        tipo="tarjeta"
        onClick={() => setAbierta((a) => !a)}
        aria-expanded={abierta}
        className="flex min-h-14 w-full items-center gap-3 px-5 py-3 text-left"
      >
        <span className="flex-1 text-lg font-semibold leading-snug text-zinc-900">{paso.titulo}</span>
        <Flechita abierta={abierta} />
      </Pulsable>
      <AnimatePresence initial={false}>
        {abierta && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={RESORTE.suave}
          >
            <div className="flex flex-col gap-4 px-5 pb-5">
              {paso.intro && (
                <p className="text-lg leading-relaxed text-zinc-600">
                  <Rich>{paso.intro}</Rich>
                </p>
              )}
              <Paso paso={paso} leccionId={leccionId} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** › que gira hacia abajo al abrir (texto, como las demás flechas de la app). */
function Flechita({ abierta }) {
  return (
    <motion.span aria-hidden className="text-2xl leading-none text-zinc-400" animate={{ rotate: abierta ? 90 : 0 }} transition={RESORTE.pulsar}>
      ›
    </motion.span>
  )
}

/**
 * «Repasar lo marcado» (entrega 2): botón rojo con la bandera y cuántas hay; abre el repaso de Apuntes (pages/Repasar.jsx)
 * de todas (`id` vacío) o de una lección. Nada si no hay banderas.
 */
export function BotonRepasar({ id = null, n }) {
  if (!n) return null
  return (
    <Pulsable
      href={rutas.repasar(id)}
      data-boton-repasar={id ?? 'todo'}
      className="flex min-h-16 w-full items-center gap-3 rounded-3xl bg-mal-relleno py-3 pr-3 pl-4 text-left text-blanco"
    >
      <Bandera llena className="size-7 shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-lg font-semibold leading-snug">{id ? 'Repasar' : 'Repasar lo marcado'}</span>
        <span className="text-sm opacity-85">Con preguntas parecidas</span>
      </span>
      <span className="grid h-9 min-w-9 shrink-0 place-items-center rounded-full bg-blanco/20 px-2.5 font-dato text-base font-medium tabular-nums">{n}</span>
    </Pulsable>
  )
}

/** Cuántas banderas, en una pildorita roja con la bandera (nada si no hay). */
export function CuentaBanderas({ n }) {
  if (!n) return null
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mal-suave py-0.5 pr-2.5 pl-2 text-sm font-bold text-mal-tinta" aria-label={`${n} con bandera`}>
      <Bandera llena className="size-4" />
      <span className="font-dato tabular-nums">{n}</span>
    </span>
  )
}

/**
 * Un módulo en Aprender › Apuntes: tarjeta con su cuadrito, nombre y banderas; al tocarla se despliegan sus lecciones
 * (las hechas abren sus apuntes; las que faltan, en gris, abren la lección).
 */
export function ModuloApuntes({ modulo, progreso, banderas }) {
  const lecciones = leccionesConApuntes(modulo)
  const [abierto, setAbierto] = useState(false)
  const total = cuantasBanderas(lecciones.map((l) => l.id), banderas)
  return (
    <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white" data-modulo-apuntes={modulo.numero}>
      <Pulsable
        tipo="tarjeta"
        onClick={() => setAbierto((a) => !a)}
        aria-expanded={abierto}
        className="flex min-h-20 w-full items-center gap-3 px-3 py-3 text-left"
      >
        <Cuadrito modulo={modulo} tam={48} className="rounded-2xl!" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-semibold" style={{ color: tinta(modulo.acento) }}>
            {nombreModulo(modulo)}
          </span>
          <span className="text-lg font-semibold leading-snug text-zinc-900">{modulo.titulo}</span>
        </span>
        <CuentaBanderas n={total} />
        <Flechita abierta={abierto} />
      </Pulsable>
      <AnimatePresence initial={false}>
        {abierto && (
          <motion.ol
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={RESORTE.suave}
            className="flex flex-col gap-1.5 px-3"
          >
            {lecciones.map((l, i) => {
              const hecha = progreso.lecciones[l.id]?.completada
              const n = cuantasBanderas(l.id, banderas)
              return (
                <li key={l.id} className={i === lecciones.length - 1 ? 'pb-3' : ''}>
                  <Pulsable
                    tipo="tarjeta"
                    href={hecha ? rutas.apuntes(l.id) : rutas.leccion(l.id)}
                    data-leccion-apuntes={l.id}
                    data-hecha={hecha ? 'si' : 'no'}
                    className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2"
                    style={{ backgroundColor: hecha ? claro(modulo.acento) : 'var(--color-zinc-100)' }}
                  >
                    <span className="w-11 shrink-0 font-dato text-sm font-medium" style={{ color: hecha ? tinta(modulo.acento) : 'var(--color-zinc-500)' }}>
                      {codigoLeccion(l.id)}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className={`text-base font-semibold leading-snug ${hecha ? 'text-zinc-900' : 'text-zinc-500'}`}>{l.titulo}</span>
                      {!hecha && <span className="text-sm text-zinc-500">Hazla primero</span>}
                    </span>
                    {hecha && <CuentaBanderas n={n} />}
                    <span aria-hidden className="text-xl leading-none text-zinc-400">
                      ›
                    </span>
                  </Pulsable>
                </li>
              )
            })}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  )
}

/** «hoy», «ayer» o «12 dic». */
function cuando(fecha) {
  if (!fecha) return null
  const [a, m, d] = fecha.split('-').map(Number)
  const dia = new Date(a, m - 1, d)
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const dias = Math.round((hoy - dia) / 86400000)
  if (dias === 0) return 'hoy'
  if (dias === 1) return 'ayer'
  return `${d} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][m - 1]}`
}
