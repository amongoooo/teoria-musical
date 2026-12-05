import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { pararProgramado, programar } from '../audio/engine.js'
import Piano from '../components/Piano.jsx'
import Radar from '../components/Radar.jsx'
import {
  ARTISTAS,
  CANCIONES,
  DIMENSIONES,
  GENEROS,
  cancionesDeGenero,
  comparable,
  diferencias,
  enlaces,
  listaArtistas,
  listaCanciones,
  listaGeneros,
  radarArtista,
  valor,
} from '../content/gigantes.js'
import { guardarNota, useNotas } from '../progress/gigantes.js'
import { eventosProgresion, leerProgresion } from '../theory/progresion.js'
import { navegar, rutas } from '../router.js'
import { claro, oscuro, tinta } from '../ui/color.js'
import Hoja from '../ui/Hoja.jsx'
import { Atras, Bombilla, Check, Pluma, Reproducir } from '../ui/Iconos.jsx'
import { RESORTE, itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO } from '../ui/vidrio.js'

/**
 * LABORATORIO DE GIGANTES (#/gigantes; herramienta, se abre desde Herramientas): qué hace grandes a artistas y
 * canciones, en lo musical y en la letra, comparados con lo típico de su género. Datos en content/gigantes.js (las
 * canciones nuevas se agregan editando ese archivo; no hay botón de IA). Nunca muestra letras: los análisis
 * describen las técnicas con palabras propias, y lo que pegues va en «Tus notas» (solo en este teléfono).
 *
 * Rutas: #/gigantes (Canciones) · /artistas · /comparar(/A/B) · /generos, y las fichas /cancion/ID, /artista/ID y
 * /genero/ID. A y B de Comparar: 'c:<canción>', 'a:<artista>' (promedio) o 'g:<género>' (perfil típico).
 */
const VISTAS = [
  { id: 'canciones', texto: 'Canciones' },
  { id: 'artistas', texto: 'Artistas' },
  { id: 'comparar', texto: 'Comparar' },
  { id: 'generos', texto: 'Géneros' },
]

/** Color del perfil típico de un género: gris de estructura, siempre punteado. */
const COLOR_GENERO = 'var(--color-zinc-500)'
/** En Comparar, el color va con el lugar (A o B), no con lo elegido: así dos canciones del mismo artista se distinguen. */
const COLOR_A = 'var(--color-azul)'
const COLOR_B = 'var(--color-naranja)'

export const hrefGigantes = (...partes) => `#/gigantes${partes.filter(Boolean).map((p) => `/${p}`).join('')}`

export default function Gigantes({ id = null }) {
  const [vista, detalle, extra] = String(id ?? '').split('/')
  if (vista === 'cancion' && CANCIONES[detalle]) return <FichaCancion id={detalle} />
  if (vista === 'artista' && ARTISTAS[detalle]) return <FichaArtista id={detalle} />
  if (vista === 'genero' && GENEROS[detalle]) return <FichaGenero id={detalle} />
  const actual = VISTAS.some((v) => v.id === vista) ? vista : 'canciones'
  return (
    <div className="flex min-h-dvh flex-col" data-gigantes={actual}>
      <header className="pointer-events-none sticky top-0 z-20">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 pt-3 pb-2">
          <BotonAtras href={rutas.herramientas()} etiqueta="Volver a Herramientas" />
          <Selector actual={actual} />
        </div>
      </header>
      <motion.main key={actual} variants={lista} initial="oculta" animate="visible" className="mx-auto flex w-full max-w-2xl flex-col gap-7 px-5 pt-3 pb-24">
        <motion.header variants={itemLista} className="flex flex-col gap-1">
          <span className="font-juego text-base uppercase tracking-wide text-zinc-500">Laboratorio de Gigantes</span>
          <h1 className="font-titulo text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">{VISTAS.find((v) => v.id === actual).texto}</h1>
        </motion.header>
        {actual === 'artistas' ? (
          <Artistas />
        ) : actual === 'comparar' ? (
          <Comparar inicialA={detalle} inicialB={extra} />
        ) : actual === 'generos' ? (
          <Generos />
        ) : (
          <Canciones />
        )}
      </motion.main>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Piezas
// ---------------------------------------------------------------------------

function BotonAtras({ href, etiqueta }) {
  return (
    <Pulsable href={href} aria-label={etiqueta} className={`pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}>
      <Atras className="size-6" />
    </Pulsable>
  )
}

/** Canciones | Artistas | Comparar | Géneros: la píldora de vidrio de Aprender, con la marca que se desliza. */
function Selector({ actual }) {
  return (
    <LayoutGroup id="selector-gigantes">
      <div role="tablist" aria-label="Laboratorio de Gigantes" className={`pointer-events-auto flex h-12 min-w-0 flex-1 gap-0.5 rounded-full p-1 ${VIDRIO}`}>
        {VISTAS.map((v) => {
          const activa = v.id === actual
          return (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={activa}
              data-vista-gigantes={v.id}
              onClick={() => !activa && navegar(hrefGigantes(v.id === 'canciones' ? null : v.id))}
              className={`relative min-w-0 flex-1 rounded-full text-[15px] font-bold transition-colors ${activa ? 'text-zinc-900' : 'text-zinc-500'}`}
              style={{ touchAction: 'manipulation' }}
            >
              {activa && <motion.span layoutId="marca-gigantes" className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgb(16_18_28/0.14)]" transition={RESORTE.pulsar} />}
              <span className="relative">{v.texto}</span>
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}

/** Nombre de un grupo con su cuadrito de color (como las áreas de Aprender). */
function NombreGrupo({ color, children, href }) {
  const contenido = (
    <>
      <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: color }} aria-hidden />
      <span className="min-w-0 flex-1">{children}</span>
      {href && (
        <span className="text-xl text-zinc-400" aria-hidden>
          ›
        </span>
      )}
    </>
  )
  const clase = 'flex items-center gap-2 text-sm font-semibold uppercase tracking-wider'
  return href ? (
    <Pulsable href={href} className={`${clase} min-h-11`} style={{ color: tinta(color) }}>
      {contenido}
    </Pulsable>
  ) : (
    <h2 className={clase} style={{ color: tinta(color) }}>
      {contenido}
    </h2>
  )
}

/** Tarjeta de superficie con título pequeño (los bloques de las fichas). */
function Bloque({ titulo, children, className = '', ...props }) {
  return (
    <motion.section variants={itemLista} className={`flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-5 ${className}`} {...props}>
      {titulo && <h2 className="font-titulo text-2xl font-bold tracking-tight">{titulo}</h2>}
      {children}
    </motion.section>
  )
}

/** Un apartado de texto: etiqueta pequeña y el párrafo. */
function Apartado({ titulo, children }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{titulo}</h3>
      <p className="text-lg leading-relaxed text-zinc-700">{children}</p>
    </div>
  )
}

function ChipGenero({ id, principal = true }) {
  const g = GENEROS[id]
  if (!g) return null
  return (
    <Pulsable
      href={hrefGigantes('genero', id)}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-base font-semibold ${principal ? 'border-zinc-300 bg-white text-zinc-800' : 'border-dashed border-zinc-300 text-zinc-600'}`}
    >
      {g.nombre}
      <span className="text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

/** Leyenda: muestra de línea (sólida o punteada) + nombre. */
function Leyenda({ items }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((it) => (
        <li key={it.nombre} className="flex items-center gap-2.5 text-base font-semibold text-zinc-800">
          <svg viewBox="0 0 28 12" className="w-7 shrink-0" aria-hidden>
            <line x1={2} y1={6} x2={26} y2={6} style={{ stroke: it.color }} strokeWidth={3} strokeLinecap="round" strokeDasharray={it.punteada ? '4 4' : undefined} />
          </svg>
          <span className="min-w-0">
            {it.nombre}
            {it.detalle && <span className="font-normal text-zinc-500"> · {it.detalle}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Las 6 dimensiones en filas (la vista en tabla del radar): una barra por serie y sus números en DM Mono.
 * La de B va más delgada y, si es un género, en gris.
 */
function Filas({ a, b, colorA, colorB }) {
  return (
    <ul className="flex flex-col gap-3" data-filas-radar>
      {DIMENSIONES.map((d) => (
        <li key={d.id} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-base font-semibold text-zinc-800">{d.nombre}</span>
            <span className="font-dato text-base font-medium tabular-nums text-zinc-900">
              {valor(a[d.id] ?? 0)}
              {b && <span className="text-zinc-500"> · {valor(b[d.id] ?? 0)}</span>}
            </span>
          </div>
          <Barra v={a[d.id]} color={colorA} alto="h-2.5" />
          {b && <Barra v={b[d.id]} color={colorB} alto="h-1.5" />}
        </li>
      ))}
    </ul>
  )
}

function Barra({ v = 0, color, alto }) {
  return (
    <div className={`${alto} overflow-hidden rounded-full bg-zinc-100`}>
      <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${(Math.max(0, Math.min(10, v)) / 10) * 100}%` }} transition={RESORTE.suave} style={{ backgroundColor: color }} />
    </div>
  )
}

/** «La mayor diferencia está en…» entre A y B (nombres ya escritos para la frase). */
function MayorDiferencia({ a, b, nombreA, nombreB }) {
  const [mayor, segunda] = diferencias(a, b)
  if (!mayor || Math.abs(mayor.dif) < 0.5) {
    return <p className="text-lg leading-relaxed text-zinc-700">Son casi iguales: ninguna dimensión se separa más de medio punto.</p>
  }
  const lado = (x) => (x.dif > 0 ? `${nombreA} va más alto` : `${nombreB} va más alto`)
  return (
    <p className="text-lg leading-relaxed text-zinc-700" data-mayor-diferencia={mayor.id}>
      La mayor diferencia está en <strong className="font-bold text-zinc-900">{mayor.nombre}</strong> ({valor(mayor.a)} contra {valor(mayor.b)}): {lado(mayor)}.
      {segunda && Math.abs(segunda.dif) >= 1 && (
        <>
          {' '}Le sigue <strong className="font-bold text-zinc-900">{segunda.nombre}</strong> ({valor(segunda.a)} contra {valor(segunda.b)}).
        </>
      )}
    </p>
  )
}

/** Tarjeta de una canción en las listas: mini radar (sobre su género) + título, disco y género. */
function TarjetaCancion({ c, notas }) {
  const a = ARTISTAS[c.artistId]
  const g = GENEROS[c.genre]
  return (
    <Pulsable
      href={hrefGigantes('cancion', c.id)}
      tipo="tarjeta"
      data-tarjeta-cancion={c.id}
      className="flex items-center gap-3 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
    >
      <Radar mini className="size-20 shrink-0" series={[...(g ? [{ valores: g.radar, color: COLOR_GENERO, punteada: true }] : []), { valores: c.radar, color: a.color }]} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-titulo text-xl font-bold leading-tight text-zinc-900">{c.title}</span>
        <span className="text-base text-zinc-600">
          {c.album} · <span className="font-dato font-medium tabular-nums">{c.year}</span>
        </span>
        <span className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-zinc-500">
          {g?.nombre}
          {notas[c.id] && (
            <span className="inline-flex items-center gap-1 text-zinc-700">
              <Pluma className="size-4" /> Con notas
            </span>
          )}
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

// ---------------------------------------------------------------------------
// Canciones · Artistas · Géneros (listas)
// ---------------------------------------------------------------------------

function Canciones() {
  const notas = useNotas()
  return listaArtistas().map((a) => (
    <motion.section key={a.id} variants={itemLista} className="flex flex-col gap-2" data-grupo-artista={a.id}>
      <NombreGrupo color={a.color} href={hrefGigantes('artista', a.id)}>
        {a.name}
      </NombreGrupo>
      <ul className="flex flex-col gap-3">
        {listaCanciones(a.id).map((c) => (
          <li key={c.id}>
            <TarjetaCancion c={c} notas={notas} />
          </li>
        ))}
      </ul>
    </motion.section>
  ))
}

function Artistas() {
  return (
    <ul className="flex flex-col gap-3">
      {listaArtistas().map((a) => (
        <motion.li key={a.id} variants={itemLista}>
          <Pulsable
            href={hrefGigantes('artista', a.id)}
            tipo="tarjeta"
            data-tarjeta-artista={a.id}
            className="flex items-center gap-3 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
          >
            <Radar mini className="size-20 shrink-0" series={[{ valores: radarArtista(a.id), color: a.color }]} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta(a.color) }}>
                {a.name}
              </span>
              <span className="text-base text-zinc-600">{a.origen}</span>
              <span className="font-dato text-sm font-medium text-zinc-500">
                {listaCanciones(a.id).length} {listaCanciones(a.id).length === 1 ? 'canción' : 'canciones'}
              </span>
            </span>
            <span className="text-2xl text-zinc-400" aria-hidden>
              ›
            </span>
          </Pulsable>
        </motion.li>
      ))}
    </ul>
  )
}

function Generos() {
  return (
    <>
      <motion.p variants={itemLista} className="-mt-3 text-lg leading-relaxed text-zinc-600">
        El perfil típico de cada género: el punto de partida para ver qué hace distinta a una canción.
      </motion.p>
      <ul className="flex flex-col gap-3">
        {listaGeneros().map((g) => (
          <motion.li key={g.id} variants={itemLista}>
            <Pulsable
              href={hrefGigantes('genero', g.id)}
              tipo="tarjeta"
              data-tarjeta-genero={g.id}
              className="flex items-center gap-3 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
            >
              <Radar mini className="size-20 shrink-0" series={[{ valores: g.radar, color: COLOR_GENERO, punteada: true }]} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-titulo text-xl font-bold leading-tight text-zinc-900">{g.nombre}</span>
                <span className="font-dato text-sm font-medium text-zinc-500">{g.tempo.split(/[;,(]/)[0]}</span>
              </span>
              <span className="text-2xl text-zinc-400" aria-hidden>
                ›
              </span>
            </Pulsable>
          </motion.li>
        ))}
      </ul>
    </>
  )
}

// ---------------------------------------------------------------------------
// Ficha de una canción
// ---------------------------------------------------------------------------

/**
 * Cabecera de una ficha (pedido del usuario: «que su nombre se vea todo el tiempo arriba»): la flechita ‹ y, en cuanto
 * el título grande se mete bajo la cabecera, a su lado una píldora de vidrio con el nombre (y en la canción, el artista
 * en su color), como en iOS. Lo que va pasando por debajo del título grande se desvanece (nunca se ven los dos).
 */
function CabeceraFicha({ href, etiqueta, titulo, subtitulo, color }) {
  const visible = useTituloFicha(titulo)
  return (
    <header className="pointer-events-none sticky top-0 z-20" data-cabecera-ficha>
      <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 pt-3 pb-2">
        <BotonAtras href={href} etiqueta={etiqueta} />
        <AnimatePresence>
          {visible && (
            <motion.div
              key="nombre"
              data-nombre-fijo
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ ...RESORTE.suave, opacity: { duration: 0.15 } }}
              className={`flex h-11 min-w-0 flex-1 flex-col justify-center rounded-full px-4 ${VIDRIO}`}
            >
              <span className="truncate font-titulo text-base font-bold leading-tight text-zinc-900">{titulo}</span>
              {subtitulo && (
                <span className="truncate text-sm font-semibold leading-tight" style={{ color: tinta(color) }}>
                  {subtitulo}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

/** true cuando el título grande de la ficha ([data-titulo-ficha]) ya tocó la cabecera; esconde lo que pasa debajo. */
function useTituloFicha(clave) {
  const [escondido, setEscondido] = useState(false)
  useEffect(() => {
    let frame = 0
    const revisar = () => {
      const h1 = document.querySelector('[data-titulo-ficha]')
      const bloque = h1?.parentElement
      if (!h1 || !bloque) return setEscondido(false)
      const lim = document.querySelector('[data-cabecera-ficha]')?.getBoundingClientRect().bottom ?? 64
      let tapado = false
      for (const hijo of bloque.children) {
        const esconder = hijo.getBoundingClientRect().top < lim - 2
        hijo.style.transition = 'opacity 180ms ease-out'
        hijo.style.opacity = esconder ? '0' : ''
        if (hijo === h1) tapado = esconder
      }
      setEscondido(tapado)
    }
    const alDesplazar = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(revisar)
    }
    revisar()
    window.addEventListener('scroll', alDesplazar, { passive: true })
    window.addEventListener('resize', alDesplazar)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', alDesplazar)
      window.removeEventListener('resize', alDesplazar)
    }
  }, [clave])
  return escondido
}

function Dato({ titulo, children, dato = false }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-2xl bg-zinc-100 px-3.5 py-2.5">
      <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{titulo}</span>
      <span className={`text-base leading-snug text-zinc-900 ${dato ? 'font-dato font-medium tabular-nums' : 'font-semibold'}`}>{children}</span>
    </div>
  )
}

const MUSICA = [
  ['tonalidad', 'Tonalidad'],
  ['acordes', 'Acordes'],
  ['ritmo', 'Ritmo'],
  ['forma', 'Forma'],
  ['melodia', 'Melodía'],
  ['produccion', 'Producción'],
]
const LETRA = [
  ['tema', 'Tema'],
  ['perspectiva', 'Perspectiva'],
  ['imagenes', 'Imágenes'],
  ['rima', 'Rima'],
  ['gancho', 'Gancho'],
]

function FichaCancion({ id }) {
  const c = CANCIONES[id]
  const a = ARTISTAS[c.artistId]
  const g = GENEROS[c.genre]
  const [parte, setParte] = useState('musica')
  const links = enlaces(c)
  return (
    <div className="flex min-h-dvh flex-col" data-ficha-cancion={id}>
      <CabeceraFicha href={hrefGigantes()} etiqueta="Volver a Canciones" titulo={c.title} subtitulo={a.name} color={a.color} />
      <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-5 pt-2 pb-24">
        <motion.header variants={itemLista} className="flex flex-col gap-1">
          <a href={hrefGigantes('artista', c.artistId)} className="self-start text-base font-bold" style={{ color: tinta(a.color) }}>
            {a.name} ›
          </a>
          <h1 data-titulo-ficha className="font-titulo text-4xl font-extrabold leading-none tracking-tight text-balance sm:text-5xl">
            {c.title}
          </h1>
          <p className="text-lg text-zinc-600">
            {c.album} · <span className="font-dato font-medium tabular-nums">{c.year}</span>
          </p>
        </motion.header>

        <motion.div variants={itemLista} className="grid grid-cols-2 gap-2">
          <Dato titulo="Tonalidad" dato>
            {c.key}
          </Dato>
          <Dato titulo="Tempo" dato>
            {c.bpm}
          </Dato>
          <div className="col-span-2">
            <Dato titulo="Sensación">{c.feel}</Dato>
          </div>
        </motion.div>
        <motion.div variants={itemLista} className="flex flex-wrap gap-2">
          <ChipGenero id={c.genre} />
          {c.genre2 && <ChipGenero id={c.genre2} principal={false} />}
        </motion.div>

        {c.progresion && <Tocala prog={c.progresion} color={a.color} tonalidad={c.key} />}

        <Bloque titulo="Su radar">
          <Leyenda
            items={[
              { nombre: c.title, color: a.color },
              ...(g ? [{ nombre: `Típico del ${g.corto}`, color: COLOR_GENERO, punteada: true }] : []),
            ]}
          />
          <Radar
            className="w-full"
            etiqueta={`Radar de ${c.title}${g ? ` sobre el perfil típico del ${g.corto}` : ''}`}
            series={[...(g ? [{ valores: g.radar, color: COLOR_GENERO, punteada: true }] : []), { valores: c.radar, color: a.color }]}
          />
          {g && <MayorDiferencia a={c.radar} b={g.radar} nombreA="la canción" nombreB={`el ${g.corto} típico`} />}
          <Filas a={c.radar} b={g?.radar} colorA={a.color} colorB={COLOR_GENERO} />
        </Bloque>

        <Bloque titulo="Por qué pega" style={{ backgroundColor: claro(a.color), borderColor: 'transparent' }}>
          <p className="text-xl leading-relaxed text-zinc-800">{c.porQuePega}</p>
        </Bloque>

        <Bloque>
          <Segmentado
            opciones={[
              { id: 'musica', texto: 'Música' },
              { id: 'letra', texto: 'Letra' },
            ]}
            actual={parte}
            onCambiar={setParte}
            nombre="ficha"
          />
          <motion.div key={parte} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={RESORTE.suave} className="flex flex-col gap-5 pt-2" data-parte={parte}>
            {(parte === 'letra' ? LETRA : MUSICA).map(([k, t]) => (
              <Apartado key={k} titulo={t}>
                {(parte === 'letra' ? c.letra : c.musica)?.[k]}
              </Apartado>
            ))}
          </motion.div>
        </Bloque>

        <Bloque titulo={g ? `Comparada con el ${g.corto}` : 'Comparada con su género'}>
          <p className="text-lg leading-relaxed text-zinc-700">{c.vsGenero}</p>
          {g && (
            <Pulsable
              href={hrefGigantes('comparar', `c:${id}`, `g:${c.genre}`)}
              data-comparar-genero
              className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-zinc-200 px-4 text-base font-bold text-zinc-800"
            >
              Comparar lado a lado ›
            </Pulsable>
          )}
        </Bloque>

        <Bloque titulo="Qué robarle para tu música">
          <ol className="flex flex-col gap-3">
            {c.robar.map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full font-dato text-base font-medium text-blanco" style={{ backgroundColor: 'var(--color-neutro-relleno)' }}>
                  {i + 1}
                </span>
                <span className="pt-0.5 text-lg leading-relaxed text-zinc-700">{t}</span>
              </li>
            ))}
          </ol>
        </Bloque>

        <Notas id={id} />

        <motion.section variants={itemLista} className="grid grid-cols-2 gap-2">
          <Pulsable href={links.genius} target="_blank" rel="noopener noreferrer" data-enlace="genius" className="flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 border-zinc-200 bg-white px-3 text-center">
            <span className="text-base font-bold text-zinc-900">Leer la letra ↗</span>
            <span className="text-sm text-zinc-500">en Genius</span>
          </Pulsable>
          <Pulsable href={links.spotify} target="_blank" rel="noopener noreferrer" data-enlace="spotify" className="flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 border-zinc-200 bg-white px-3 text-center">
            <span className="text-base font-bold text-zinc-900">Escucharla ↗</span>
            <span className="text-sm text-zinc-500">en Spotify</span>
          </Pulsable>
        </motion.section>

        {c.fuente && (
          <motion.p variants={itemLista} className="text-sm leading-relaxed text-zinc-500">
            Fuente: {c.fuente}
          </motion.p>
        )}
      </motion.main>
    </div>
  )
}

/** Control segmentado pequeño (dentro de una tarjeta): la opción elegida en blanco sobre gris. */
function Segmentado({ opciones, actual, onCambiar, nombre }) {
  return (
    <LayoutGroup id={`segmentado-${nombre}`}>
      <div role="tablist" className="flex h-12 gap-1 rounded-full bg-zinc-100 p-1">
        {opciones.map((o) => {
          const activa = o.id === actual
          return (
            <button
              key={o.id}
              type="button"
              role="tab"
              aria-selected={activa}
              data-segmento={o.id}
              onClick={() => onCambiar(o.id)}
              className={`relative flex-1 rounded-full text-base font-bold transition-colors ${activa ? 'text-zinc-900' : 'text-zinc-500'}`}
              style={{ touchAction: 'manipulation' }}
            >
              {activa && <motion.span layoutId={`marca-${nombre}`} className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgb(16_18_28/0.14)] dark:bg-zinc-300" transition={RESORTE.pulsar} />}
              <span className="relative">{o.texto}</span>
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}

/** «Tus notas»: fragmentos de letra y apuntes de esta canción, guardados solo en este teléfono (progress/gigantes.js). */
function Notas({ id }) {
  const notas = useNotas()
  const [texto, setTexto] = useState(() => notas[id] ?? '')
  return (
    <Bloque titulo="Tus notas" data-notas>
      <textarea
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value)
          guardarNota(id, e.target.value)
        }}
        placeholder="Pega aquí un fragmento de la letra o apunta lo que escuchas: un acorde, una rima, una idea para robar."
        aria-label="Tus notas de esta canción"
        className="min-h-40 w-full resize-y rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-lg leading-relaxed text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-zinc-400"
      />
      <p className="flex items-center gap-1.5 text-sm text-zinc-500">
        {texto.trim() && <Check className="size-4 text-bien-tinta" />}
        {texto.trim() ? 'Guardadas en este teléfono.' : 'Se guardan solas, solo en este teléfono.'}
      </p>
    </Bloque>
  )
}

/**
 * «Tócala» (pedido del usuario): la progresión de la canción (`progresion` en content/gigantes.js, leída con
 * theory/progresion.js) con el piano de la app. Una ficha por acorde (cifrado y grado): la que suena se enciende en el
 * color del artista y el Piano marca sus teclas (todo el acorde cabe en la octava de Do4: en el celular se ve entero);
 * tocar una ficha la toca sola. «Tocar la progresión» la toca dos vueltas, con el bajo abajo; un sonido a la vez
 * (engine.js → `programar`). Si la progresión no es segura, «Aproximada» en oro.
 */
function Tocala({ prog, color, tonalidad }) {
  const p = useMemo(() => leerProgresion(prog), [prog])
  const [sonando, setSonando] = useState(null) // índice del acorde que suena
  const [entera, setEntera] = useState(false) // suena la progresión entera
  const [marcado, setMarcado] = useState(0) // el acorde que muestra el piano
  const [senal, setSenal] = useState(null)
  const sesion = useRef(null)
  // Al salir de la ficha, si sigue sonando, se para.
  useEffect(() => () => sesion.current?.activa && sesion.current.parar(), [])
  if (!p) return null

  const encender = (i) => {
    setSonando(i)
    setMarcado(i)
    setSenal((s) => ({ notas: p.acordes[i].notas, n: (s?.n ?? 0) + 1 }))
  }
  const sonar = (eventos, alTerminar) => {
    const yo = { activa: true }
    const { parar } = programar(eventos, {
      alSonar: (e) => encender(e.acorde),
      alParar: () => {
        yo.activa = false
        setSonando(null)
        alTerminar?.()
      },
    })
    yo.parar = parar
    sesion.current = yo
  }
  const tocarTodo = () => {
    if (entera) return pararProgramado()
    sonar(eventosProgresion(p), () => setEntera(false))
    setEntera(true)
  }
  const tocarUno = (i) => {
    const a = p.acordes[i]
    sonar([{ t: 0, nota: [a.bajo, ...a.notas], duracion: Math.min(2, p.compas), velocidad: 0.75, acorde: i }])
  }
  const aviso = prog.aprox === 'boceto' ? 'Boceto' : prog.aprox ? 'Aproximada' : null

  return (
    <Bloque data-tocala>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="font-titulo text-2xl font-bold tracking-tight">Tócala</h2>
        {aviso && (
          <span data-aproximada className="inline-flex items-center gap-1 rounded-full bg-fijate-suave px-3 py-1 text-sm font-semibold text-fijate-tinta">
            <Bombilla className="size-4" />
            {aviso}
          </span>
        )}
      </div>
      <p className="text-base text-zinc-600">
        {tonalidad} · <span className="font-dato font-medium tabular-nums">{p.bpm} BPM</span>
        {prog.parte && <> · {prog.parte}</>}
      </p>
      <ul className="flex flex-wrap gap-2">
        {p.acordes.map((a, i) => {
          const luz = sonando === i
          return (
            <li key={i} className="flex min-w-[4.5rem] flex-grow">
              <Pulsable
                onClick={() => tocarUno(i)}
                aria-pressed={luz}
                aria-label={`${a.cifrado}${a.grado ? `, ${a.grado}` : ''}`}
                data-ficha-acorde={i}
                data-sonando={luz || undefined}
                animate={{ scale: luz ? 1.06 : 1 }}
                className={`flex min-h-16 w-full flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-3 py-2 transition-colors duration-100 ${luz ? 'border-transparent text-blanco' : 'border-zinc-200 bg-white text-zinc-900'}`}
                style={luz ? { backgroundColor: oscuro(color) } : undefined}
              >
                <span className="font-dato text-lg font-medium leading-tight whitespace-nowrap">{a.cifrado}</span>
                {a.grado && <span className={`text-sm font-semibold leading-tight whitespace-nowrap ${luz ? 'text-blanco' : 'text-zinc-500'}`}>{a.grado}</span>}
              </Pulsable>
            </li>
          )
        })}
      </ul>
      <Piano startOctave={4} octaves={1} marcadas={p.acordes[marcado].notas} senalar={senal} />
      <Pulsable
        onClick={tocarTodo}
        data-tocar-progresion
        data-sonando={entera || undefined}
        className="flex min-h-14 items-center justify-center gap-2.5 rounded-2xl px-5 text-lg font-bold text-blanco"
        style={{ backgroundColor: oscuro(color) }}
      >
        {entera ? <span aria-hidden className="size-4 rounded-[3px] bg-current" /> : <Reproducir className="size-5" />}
        {entera ? 'Parar' : 'Tocar la progresión'}
      </Pulsable>
      {prog.fuente && <p className="text-sm leading-relaxed text-zinc-500">Fuente: {prog.fuente}</p>}
    </Bloque>
  )
}

// ---------------------------------------------------------------------------
// Ficha de un artista
// ---------------------------------------------------------------------------

/** «Botánica (EP, 2020), Braille con Méne (EP, 2021)» → cada disco aparte (sin cortar dentro de los paréntesis). */
const discos = (texto) => String(texto ?? '').split(/,\s*(?![^()]*\))/).filter(Boolean)

function FichaArtista({ id }) {
  const a = ARTISTAS[id]
  const promedio = radarArtista(id)
  const notas = useNotas()
  const suyas = listaCanciones(id)
  return (
    <div className="flex min-h-dvh flex-col" data-ficha-artista={id}>
      <CabeceraFicha href={hrefGigantes('artistas')} etiqueta="Volver a Artistas" titulo={a.name} />
      <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-5 pt-2 pb-24">
        <motion.header variants={itemLista} className="flex flex-col gap-1">
          <span className="font-juego text-base uppercase tracking-wide text-zinc-500">Artista</span>
          <h1 data-titulo-ficha className="font-titulo text-4xl font-extrabold leading-none tracking-tight sm:text-5xl" style={{ color: tinta(a.color) }}>
            {a.name}
          </h1>
          <p className="text-lg text-zinc-600">{a.origen}</p>
          <p className="font-dato text-base font-medium text-zinc-500">{a.activo}</p>
        </motion.header>

        <Bloque titulo="Su firma" style={{ backgroundColor: claro(a.color), borderColor: 'transparent' }}>
          <p className="text-xl leading-relaxed text-zinc-800">{a.firma}</p>
        </Bloque>

        <Bloque>
          <Apartado titulo="Voz">{a.voz}</Apartado>
          <Apartado titulo="Temas">{a.temas}</Apartado>
          <Apartado titulo="Producción">{a.produccion}</Apartado>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Discos clave</h3>
            <ul className="flex flex-wrap gap-2">
              {discos(a.discos).map((d) => (
                <li key={d} className="rounded-full bg-zinc-100 px-3.5 py-1.5 text-base font-semibold text-zinc-800">
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </Bloque>

        <Bloque titulo="Su radar promedio">
          <Leyenda items={[{ nombre: a.name, color: a.color, detalle: `promedio de ${suyas.length} ${suyas.length === 1 ? 'canción' : 'canciones'}` }]} />
          <Radar className="w-full" etiqueta={`Radar promedio de ${a.name}`} series={[{ valores: promedio, color: a.color }]} />
          <Filas a={promedio} colorA={a.color} />
          <Pulsable
            href={hrefGigantes('comparar', `a:${id}`, ultimaB(`a:${id}`))}
            className="flex min-h-12 items-center justify-center rounded-2xl border-2 border-zinc-200 px-4 text-base font-bold text-zinc-800"
          >
            Comparar con… ›
          </Pulsable>
        </Bloque>

        <motion.section variants={itemLista} className="flex flex-col gap-2">
          <NombreGrupo color={a.color}>Sus canciones</NombreGrupo>
          <ul className="flex flex-col gap-3">
            {suyas.map((c) => (
              <li key={c.id}>
                <TarjetaCancion c={c} notas={notas} />
              </li>
            ))}
          </ul>
        </motion.section>
      </motion.main>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Ficha de un género
// ---------------------------------------------------------------------------

function FichaGenero({ id }) {
  const g = GENEROS[id]
  const notas = useNotas()
  const suyas = cancionesDeGenero(id)
  return (
    <div className="flex min-h-dvh flex-col" data-ficha-genero={id}>
      <CabeceraFicha href={hrefGigantes('generos')} etiqueta="Volver a Géneros" titulo={g.nombre} />
      <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-5 pt-2 pb-24">
        <motion.header variants={itemLista} className="flex flex-col gap-1">
          <span className="font-juego text-base uppercase tracking-wide text-zinc-500">Perfil típico</span>
          <h1 data-titulo-ficha className="font-titulo text-4xl font-extrabold leading-none tracking-tight text-balance sm:text-5xl">
            {g.nombre}
          </h1>
        </motion.header>

        <Bloque titulo="Su radar">
          <Leyenda items={[{ nombre: `Típico del ${g.corto}`, color: COLOR_GENERO, punteada: true }]} />
          <Radar className="w-full" etiqueta={`Perfil típico del ${g.corto}`} series={[{ valores: g.radar, color: COLOR_GENERO, punteada: true }]} />
          <Filas a={g.radar} colorA={COLOR_GENERO} />
          <p className="text-sm leading-relaxed text-zinc-500">Un promedio aproximado para comparar, no una regla.</p>
        </Bloque>

        <Bloque>
          <Apartado titulo="Tempo">{g.tempo}</Apartado>
          <Apartado titulo="Armonía">{g.armonia}</Apartado>
          <Apartado titulo="Letra">{g.letra}</Apartado>
          <Apartado titulo="Forma">{g.forma}</Apartado>
          <Apartado titulo="Sonido">{g.sonido}</Apartado>
        </Bloque>

        {suyas.length > 0 && (
          <motion.section variants={itemLista} className="flex flex-col gap-2">
            <NombreGrupo color={COLOR_GENERO}>Canciones del laboratorio</NombreGrupo>
            <ul className="flex flex-col gap-3">
              {suyas.map((c) => (
                <li key={c.id}>
                  <TarjetaCancion c={c} notas={notas} />
                </li>
              ))}
            </ul>
          </motion.section>
        )}
      </motion.main>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Comparar
// ---------------------------------------------------------------------------

/** La última comparación (mientras la app esté abierta): volver a la pestaña la conserva. */
let ultima = null
const PRIMERA = listaCanciones()[0]
const porDefecto = () => ultima ?? { a: `c:${PRIMERA.id}`, b: `g:${PRIMERA.genre}` }
/** Para «Comparar con…» desde un artista: lo último que estuvo en B, si no es él mismo. */
const ultimaB = (a) => {
  const b = porDefecto().b
  return b !== a ? b : `g:${PRIMERA.genre}`
}

function Comparar({ inicialA, inicialB }) {
  const [sel, setSel] = useState(() => {
    const d = porDefecto()
    return { a: comparable(inicialA) ? inicialA : d.a, b: comparable(inicialB) ? inicialB : d.b }
  })
  const [eligiendo, setEligiendo] = useState(null)
  const cambiar = (nueva) => {
    setSel(nueva)
    ultima = nueva
    // La URL dice qué se compara (para volver o compartir) sin recargar la página.
    window.history.replaceState(null, '', hrefGigantes('comparar', nueva.a, nueva.b))
  }
  const A = comparable(sel.a)
  const B = comparable(sel.b)
  const genero = A.tipo === 'c' ? CANCIONES[A.id].genre : null
  return (
    <>
      <motion.div variants={itemLista} className="flex flex-col gap-2">
        <Lado letra="A" item={A} color={COLOR_A} onTocar={() => setEligiendo('a')} />
        <div className="flex justify-center">
          <Pulsable
            onClick={() => cambiar({ a: sel.b, b: sel.a })}
            aria-label="Intercambiar A y B"
            data-intercambiar
            className="grid size-11 place-items-center rounded-full border-2 border-zinc-200 bg-white text-xl font-bold text-zinc-700"
          >
            ⇅
          </Pulsable>
        </div>
        <Lado letra="B" item={B} color={COLOR_B} onTocar={() => setEligiendo('b')} />
        {genero && sel.b !== `g:${genero}` && (
          <Pulsable onClick={() => cambiar({ ...sel, b: `g:${genero}` })} data-con-su-genero className="min-h-11 self-center rounded-full px-4 text-base font-bold" style={{ color: tinta(COLOR_B) }}>
            Contra su género
          </Pulsable>
        )}
      </motion.div>

      <Bloque>
        <Leyenda
          items={[
            { nombre: A.nombre, detalle: A.detalle, color: COLOR_A, punteada: A.punteada },
            { nombre: B.nombre, detalle: B.detalle, color: COLOR_B, punteada: B.punteada },
          ]}
        />
        <Radar
          className="w-full"
          etiqueta={`${A.nombre} contra ${B.nombre}`}
          series={[
            { valores: B.radar, color: COLOR_B, punteada: B.punteada },
            { valores: A.radar, color: COLOR_A, punteada: A.punteada },
          ]}
        />
        <MayorDiferencia a={A.radar} b={B.radar} nombreA={A.nombre} nombreB={B.nombre} />
        <Filas a={A.radar} b={B.radar} colorA={COLOR_A} colorB={COLOR_B} />
      </Bloque>

      <Hoja abierta={eligiendo !== null} onCerrar={() => setEligiendo(null)} etiqueta={`Elegir ${eligiendo === 'b' ? 'B' : 'A'}`}>
        <Elegir
          lado={eligiendo}
          actual={eligiendo ? sel[eligiendo] : null}
          onElegir={(clave) => {
            cambiar({ ...sel, [eligiendo]: clave })
            setEligiendo(null)
          }}
        />
      </Hoja>
    </>
  )
}

/** Un lado de la comparación (A o B): su color de lugar, qué es y tocar para cambiarlo. */
function Lado({ letra, item, color, onTocar }) {
  return (
    <Pulsable
      onClick={onTocar}
      tipo="tarjeta"
      data-lado={letra}
      aria-label={`${letra}: ${item.nombre}. Cambiar`}
      className="flex min-h-16 items-center gap-3 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full font-titulo text-xl font-bold text-blanco" style={{ backgroundColor: color === COLOR_A ? 'var(--color-azul-relleno)' : 'var(--color-naranja-relleno)' }}>
        {letra}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-titulo text-xl font-bold leading-tight text-zinc-900">{item.nombre}</span>
        <span className="truncate text-base text-zinc-600">{item.detalle}</span>
      </span>
      <span className="text-base font-bold text-zinc-500">Cambiar</span>
    </Pulsable>
  )
}

/** Lista para elegir qué va en A o en B: canciones (por artista), artistas (promedio) y géneros (perfil típico). */
function Elegir({ lado, actual, onElegir }) {
  const fila = (clave, nombre, detalle) => (
    <li key={clave}>
      <Pulsable
        onClick={() => onElegir(clave)}
        data-elegir={clave}
        aria-current={clave === actual ? 'true' : undefined}
        className={`flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 py-2 text-left ${clave === actual ? 'bg-zinc-100' : ''}`}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-lg font-semibold leading-tight text-zinc-900">{nombre}</span>
          {detalle && <span className="text-base text-zinc-500">{detalle}</span>}
        </span>
        {clave === actual && <Check className="size-5 text-bien-tinta" />}
      </Pulsable>
    </li>
  )
  const titulo = (t) => <h3 className="px-4 pt-2 text-sm font-semibold uppercase tracking-wider text-zinc-500">{t}</h3>
  return (
    <div className="flex flex-col gap-2">
      <h2 data-foco tabIndex={-1} className="font-titulo text-3xl font-bold tracking-tight outline-none">
        Elegir {lado === 'b' ? 'B' : 'A'}
      </h2>
      {titulo('Canciones')}
      <ul className="flex flex-col">{listaCanciones().map((c) => fila(`c:${c.id}`, c.title, ARTISTAS[c.artistId]?.name))}</ul>
      {titulo('Promedio de un artista')}
      <ul className="flex flex-col">{listaArtistas().map((a) => fila(`a:${a.id}`, a.name, null))}</ul>
      {titulo('Perfil de un género')}
      <ul className="flex flex-col">{listaGeneros().map((g) => fila(`g:${g.id}`, g.nombre, null))}</ul>
    </div>
  )
}
