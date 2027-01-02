// Piezas de las pestañas (Inicio, Aprender, Practicar y Herramientas; fase 3 del rediseño): antes vivían todas en
// pages/Inicio.jsx. Tu camino (anillo + botón), «Hoy» (racha y minutos), cuadritos de módulos y rutas y
// las tarjetitas de las herramientas (Círculo, Piano libre, Flow).
import { motion } from 'motion/react'
import { useXP } from './useXP.js'
import { Cuadrito } from './NavegadorModulos.jsx'
import { codigoLeccion, moduloDisponible, nombreModulo } from '../content/index.js'
import { META_SEGUNDOS } from '../progress/entrenamiento.js'
import { tiendaOido } from '../progress/oido.js'
import { tiendaRitmo } from '../progress/ritmo.js'
import { tiendaVocab } from '../progress/vocabulario.js'
import { rutas } from '../router.js'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { tinta } from '../ui/color.js'
import { Candado, Mas } from '../ui/Iconos.jsx'
import { HERRAMIENTAS } from '../content/rutas.js'
import { useRuta } from './rutaModulo.js'
import { ultimaTonalidad } from '../progress/circulo.js'
import { ultimaRueda } from '../progress/rueda.js'
import { tonalidadRueda } from '../theory/rueda.js'
import { MiniRueda } from './RuedaAcordes.jsx'
import Jarron from './Jarron.jsx'
import { MiniBingo } from './TarjetaBingo.jsx'
import { anioDeHoy, tarjetaDe, useTarjetas } from '../progress/bingo.js'
import { lineasDe, textoBingos, ver } from '../theory/bingo.js'
import { enJarras, jarraDe, rachaDe, textoCuenta, useBeats, useJarron } from '../progress/jarron.js'
import CirculoNodos, { tonalidad } from './CirculoNodos.jsx'
import { datosCasilla } from './CirculoQuintas.jsx'
import { COLOR_CIRCULO } from '../pages/Circulo.jsx'
import useTemblor from '../ui/useTemblor.js'
import BarraProgreso from '../ui/BarraProgreso.jsx'
import { AREAS, ORDEN_AREAS } from '../content/curso.js'
import Radar from './Radar.jsx'

/** Título de sección con aire de videojuego (como en el arranque del entrenador). */
export function Titulo({ children }) {
  return <h2 className="text-center font-juego text-2xl font-semibold uppercase tracking-wide text-zinc-800">{children}</h2>
}

/** Relieve sólido bajo bloques y tarjetas (como el labio de las islas). */
export const RELIEVE = '0 5px 0 var(--color-zinc-200)'

/** Anillo del curso: lo hecho de cada área, una detrás de otra en su color (y el reto de todo junto en neutro). Con `acento`, uno solo: `areas` = { hechas }. */
export function AnilloCurso({ areas, acento, total, tam = 84, grosor = 10 }) {
  const r = (100 - grosor) / 2
  const c = 2 * Math.PI * r
  let desde = 0
  return (
    <svg viewBox="0 0 100 100" style={{ width: tam, height: tam }} className="-rotate-90" aria-hidden>
      <circle cx="50" cy="50" r={r} fill="none" style={{ stroke: 'var(--color-zinc-100)' }} strokeWidth={grosor} />
      {(acento ? ['uno'] : [...ORDEN_AREAS, 'tres']).map((a, k) => {
        const largo = total ? ((acento ? areas.hechas : areas[a].hechas) / total) * c : 0
        const arco = (
          <motion.circle
            key={a}
            data-arco-curso={a}
            cx="50"
            cy="50"
            r={r}
            fill="none"
            style={{ stroke: acento ?? AREAS[a].acento }}
            strokeWidth={grosor}
            initial={{ strokeDasharray: `0 ${c}` }}
            animate={{ strokeDasharray: `${Math.max(0, largo - (largo > 2 ? 1.5 : 0))} ${c}` }}
            strokeDashoffset={-desde}
            transition={{ ...RESORTE.suave, delay: 0.25 + k * 0.1 }}
          />
        )
        desde += largo
        return arco
      })}
    </svg>
  )
}

/**
 * El botón de TU CAMINO (pedido del usuario, 2026-12-29: «que ese botón guarde lo último que hiciste»): el módulo, la ruta o el Curso completo en el
 * que vas (components/caminoActual.js), con su % en un anillo. El del curso lleva los colores de las áreas y abre su pestaña de Aprender.
 */
export function BotonCamino({ camino: c }) {
  const porcentaje = Math.round((c.hechas / Math.max(1, c.total)) * 100)
  return (
    <Pulsable
      href={c.href}
      tipo="tarjeta"
      data-boton-camino={c.tipo}
      aria-label={`${c.nombre}${c.titulo === c.nombre ? '' : `, ${c.titulo}`}: ${porcentaje} %, ${c.dato}`}
      className="flex w-full items-center gap-3.5 rounded-[1.75rem] border-2 border-zinc-200 bg-white p-4 pr-3 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      <span className="relative grid size-19 shrink-0 place-items-center">
        <span className="absolute inset-0">
          <AnilloCurso areas={c.estado?.areas ?? c} acento={c.acento} total={c.total} tam={76} />
        </span>
        <span className="relative font-titulo text-xl font-extrabold tabular-nums">{porcentaje}%</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="font-juego text-xl font-semibold uppercase leading-tight tracking-wide text-zinc-900">{c.nombre}</span>
        {c.tipo === 'modulo' && <span className="text-base font-semibold leading-snug text-zinc-700">{c.titulo}</span>}
        <span className="font-dato text-sm font-medium tabular-nums text-zinc-500">{c.dato}</span>
        {c.estado && (
          <span className="flex flex-wrap gap-x-2.5 gap-y-1">
            {ORDEN_AREAS.map((a) => (
              <span key={a} className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: tinta(AREAS[a].acento) }}>
                <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: AREAS[a].acento }} aria-hidden />
                {AREAS[a].nombre}
              </span>
            ))}
          </span>
        )}
      </span>
      <span className="text-3xl font-semibold text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

/**
 * Avance de un cuadrito (módulo o ruta; pedido del usuario: «que el progreso se muestre por una barra»): barra del
 * color del área justo bajo el cuadrito (así quedan alineadas en la fila aunque los títulos ocupen 1 o 3 renglones).
 * El número va en el aria-label del cuadrito y en `data-avance` (pruebas).
 */
function AvanceCuadrito({ hechas, total, color, ...props }) {
  return <BarraProgreso valor={total ? hechas / total : 0} color={color} alto="h-2" className="mt-0.5 w-19" aria-hidden data-avance={`${hechas}/${total}`} {...props} />
}

/** Cuadrito de un módulo: abierto, con su barra de lecciones hechas; si aún no existe, con candado. */
export function CuadritoModulo({ modulo: m, progreso }) {
  const disponible = moduloDisponible(m)
  const hechas = m.lecciones.filter((l) => progreso.lecciones[l.id]?.completada).length
  const contenido = (
    <>
      <span className="relative">
        <Cuadrito modulo={m} disponible={disponible} hecho={disponible && hechas === m.lecciones.length} tam={76} />
        {!disponible && (
          <span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-zinc-400 text-white" aria-hidden>
            <Candado className="size-3.5" />
          </span>
        )}
      </span>
      {disponible && <AvanceCuadrito hechas={hechas} total={m.lecciones.length} color={m.acento} data-modulo-avance={m.numero} />}
      <span className={`line-clamp-3 text-base font-semibold leading-snug ${disponible ? 'text-zinc-900' : 'text-zinc-500'}`}>{m.titulo}</span>
    </>
  )
  if (!disponible) {
    return (
      <div className="flex flex-col items-center gap-2 px-1 pt-1 pb-2 text-center" aria-label={`${nombreModulo(m)}: ${m.titulo}. Próximamente`}>
        {contenido}
      </div>
    )
  }
  // Entra directo al módulo (pedido del usuario): «¿Ya lo sabes?» va en el globo de su insignia.
  return (
    <Pulsable
      href={rutas.modulo(m.numero)}
      tipo="tarjeta"
      data-cuadrito-modulo={m.numero}
      aria-label={`${nombreModulo(m)}: ${m.titulo}. ${hechas} de ${m.lecciones.length} lecciones`}
      className="flex min-h-11 w-full flex-col items-center gap-2 rounded-3xl px-1 pt-1 pb-2 text-center"
    >
      {contenido}
    </Pulsable>
  )
}

/** Lección del curso que abre el explorador del círculo (pedido del usuario: «se desbloquea al desbloquear la rueda en el curso»). */
const LECCION_CIRCULO = codigoLeccion(HERRAMIENTAS.circulo.leccion)

/**
 * Entrada al explorador del círculo de quintas: tarjetita con un mini círculo de nodos (la última tonalidad vista,
 * con sus 7 notas prendidas), «Explorar», su nombre y su armadura. Hasta terminar la 3.5 va punteada y gris, con
 * candado, los nodos apagados y «Termina la 3.5»; al tocarla tiembla. En modo administrador siempre está abierta.
 */
export function TarjetaCirculo({ abierta }) {
  const [ref, temblar] = useTemblor()
  const id = ultimaTonalidad()
  const t = tonalidad(id)
  const mini = (
    <span className="relative w-20 shrink-0" aria-hidden>
      <CirculoNodos color={COLOR_CIRCULO} seleccion={abierta ? id : null} mini />
      {!abierta && (
        <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-zinc-400 text-white">
          <Candado className="size-3.5" />
        </span>
      )}
    </span>
  )
  if (!abierta) {
    return (
      <div ref={ref}>
        <Pulsable
          tipo="tarjeta"
          onClick={temblar}
          data-tarjeta-circulo="bloqueada"
          aria-label={`Círculo de quintas: se abre al terminar la lección ${LECCION_CIRCULO}`}
          className="flex w-full items-center gap-4 rounded-3xl border-2 border-dashed border-zinc-300 p-3 pr-4 text-left"
        >
          {mini}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-juego text-lg uppercase tracking-wide text-zinc-500">Círculo de quintas</span>
            <span className="text-base font-semibold text-zinc-500">Termina la {LECCION_CIRCULO}</span>
          </span>
        </Pulsable>
      </div>
    )
  }
  return (
    <Pulsable
      href={rutas.circulo()}
      tipo="tarjeta"
      data-tarjeta-circulo="abierta"
      aria-label={`Explorar el círculo de quintas: ${t.nombre}`}
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      {mini}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Círculo de quintas</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta(COLOR_CIRCULO) }}>
          {t.nombre}
        </span>
        <span className="font-dato text-sm font-medium text-zinc-500">
          {t.textoArmadura} · ↔ {datosCasilla(t.relativa).nombre}
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

/** Tarjetita de la Rueda de acordes (Herramientas; siempre abierta): el disco con su ventana y la tonalidad en la que quedó. */
export function TarjetaRueda() {
  const { k, menor } = ultimaRueda()
  const t = tonalidadRueda(k, menor)
  return (
    <Pulsable
      href={rutas.rueda()}
      tipo="tarjeta"
      data-tarjeta-rueda
      aria-label={`Rueda de acordes: ${t.nombre}`}
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      <MiniRueda color="var(--color-armonia)" menor={menor} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Rueda de acordes</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta('var(--color-armonia)') }}>
          {t.nombre}
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

/** Tarjetita del Piano libre (Herramientas; pedido del usuario: «que el piano salga también en tarjetita como el círculo»). */
export function TarjetaPiano() {
  return (
    <Pulsable
      href={rutas.piano()}
      tipo="tarjeta"
      data-tarjeta-piano
      aria-label="Piano libre"
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      <MiniPiano />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Piano libre</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta('var(--color-melodia)') }}>
          Toca lo que quieras
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

/** Dibujito de un teclado (5 blancas y 3 negras), siempre claro como el Piano. */
export function MiniPiano() {
  const negras = [7.25, 17.25, 37.25] // entre Do-Re, Re-Mi y Fa-Sol
  return (
    <span className="tema-claro grid size-20 shrink-0 place-items-center" aria-hidden>
      <svg viewBox="0 0 50 34" className="w-full">
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={i * 10 + 0.5} y={0.5} width={9} height={33} rx={2} style={{ fill: 'var(--color-white)', stroke: 'var(--color-zinc-300)' }} />
        ))}
        {negras.map((x) => (
          <rect key={x} x={x} y={0.5} width={5.5} height={20} rx={1.5} style={{ fill: 'var(--color-zinc-800)' }} />
        ))}
      </svg>
    </span>
  )
}

/** Cuadrito de una ruta (como el de un módulo, con su ícono): barra de paradas hechas; sin paradas aún, con candado. */
export function CuadritoRuta({ id }) {
  const { ruta, modulo, estado } = useRuta(id)
  const disponible = modulo.disponible
  const contenido = (
    <>
      <span className="relative">
        <Cuadrito modulo={modulo} disponible={disponible} hecho={disponible && estado.hechas === estado.total} tam={76} />
        {!disponible && (
          <span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-zinc-400 text-white" aria-hidden>
            <Candado className="size-3.5" />
          </span>
        )}
      </span>
      {disponible && <AvanceCuadrito hechas={estado.hechas} total={estado.total} color={modulo.acento} data-ruta-inicio={id} />}
      <span className={`text-base font-semibold leading-snug ${disponible ? 'text-zinc-900' : 'text-zinc-500'}`}>{ruta.nombre}</span>
    </>
  )
  if (!disponible) {
    return (
      <div className="flex flex-col items-center gap-2 px-1 pt-1 pb-2 text-center" aria-label={`${ruta.titulo}. Próximamente`} data-cuadrito-ruta={id}>
        {contenido}
      </div>
    )
  }
  // Entra directo a la ruta (pedido del usuario): «¿Ya lo sabes?» va en el globo de su insignia.
  return (
    <Pulsable
      href={rutas.ruta(id)}
      tipo="tarjeta"
      aria-label={`${ruta.titulo}: ${estado.hechas} de ${estado.total} paradas`}
      data-cuadrito-ruta={id}
      className="flex min-h-11 w-full flex-col items-center gap-2 rounded-3xl px-1 pt-1 pb-2 text-center"
    >
      {contenido}
    </Pulsable>
  )
}

/** Las prácticas con su memoria propia (racha y minutos de hoy): Oído, Ritmo y Letras (vocabulario). */
export const TIENDAS_PRACTICA = [
  { id: 'oido', tienda: tiendaOido, acento: 'var(--color-melodia)' },
  { id: 'ritmo', tienda: tiendaRitmo, acento: 'var(--color-ritmo)' },
  { id: 'letras', tienda: tiendaVocab, acento: 'var(--color-letras)' },
]

/**
 * «HOY» (Inicio y Practicar): la racha más larga de tus prácticas en la letra de juego y, al lado, los minutos de hoy
 * con una barrita por práctica (el color de su área; verde al cumplir sus 5 minutos). Con `href`, lleva a Practicar.
 */
export function TarjetaHoy({ href = null }) {
  const datos = TIENDAS_PRACTICA.map(({ id, tienda, acento }) => {
    const estado = tienda.usar()
    return { id, acento, racha: tienda.rachaActual(estado), segundos: tienda.datosDeHoy(estado).segundos }
  })
  const racha = Math.max(...datos.map((d) => d.racha))
  const minutos = Math.floor(datos.reduce((s, d) => s + d.segundos, 0) / 60)
  const xpHoy = useXP().hoy
  const contenido = (
    <>
      <span className="flex w-14 shrink-0 flex-col items-center font-juego leading-none text-zinc-900">
        <span className="text-4xl font-semibold tabular-nums">{racha}</span>
        <span className="text-base text-zinc-500">{racha === 1 ? 'día' : 'días'}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-2.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-titulo text-xl font-bold text-zinc-900">Hoy</span>
          <span className="font-dato text-sm font-medium tabular-nums text-zinc-500" data-xp-hoy={xpHoy}>
            {minutos} min · +{xpHoy} XP
          </span>
        </span>
        <span className="flex gap-1.5" aria-hidden>
          {datos.map((d, i) => {
            const avance = Math.min(1, d.segundos / META_SEGUNDOS)
            return (
              <span key={d.id} className="h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-100" data-hoy={d.id}>
                <motion.span
                  className="block h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${avance * 100}%`, backgroundColor: avance >= 1 ? 'var(--color-bien)' : d.acento }}
                  transition={{ ...RESORTE.suave, delay: 0.3 + i * 0.08 }}
                />
              </span>
            )
          })}
        </span>
      </span>
    </>
  )
  const clase = 'flex w-full items-center gap-4 rounded-[1.75rem] bg-white p-4 text-left'
  const etiqueta = `Hoy: racha de ${racha} ${racha === 1 ? 'día' : 'días'}, ${minutos} minutos de práctica, ${xpHoy} XP`
  if (!href) {
    return (
      <div className={clase} aria-label={etiqueta} data-tarjeta-hoy>
        {contenido}
      </div>
    )
  }
  return (
    <Pulsable href={href} tipo="tarjeta" className={clase} aria-label={etiqueta} data-tarjeta-hoy>
      {contenido}
      <span className="text-3xl font-semibold text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

/** «Tu jarrón» en Inicio: el jarrón de ahora y cuántos beats y loops llevas; el + abre directo la hoja para anotar uno. */
export function TarjetaJarron() {
  const { beats, jarras } = useJarron()
  const todas = enJarras(beats)
  const j = todas.length - 1
  const loops = beats.some((b) => b.l)
  const { dias } = rachaDe(beats)
  return (
    <div className="flex items-center gap-2 rounded-[1.75rem] bg-white pr-4" data-tarjeta-jarron>
      <Pulsable href={rutas.jarron()} tipo="tarjeta" className="flex min-w-0 flex-1 items-center gap-4 py-3 pl-4">
        <span className="flex w-14 shrink-0 justify-center">
          <Jarron key={j} beats={todas[j]} jarra={jarraDe(jarras, j)} className="w-12" />
        </span>
        <span className="flex flex-col">
          <span className="font-titulo text-xl font-bold text-zinc-900">Tu jarrón</span>
          <span className="text-base text-zinc-500">
            {textoCuenta(beats)}
            {/* Con loops ya no cabe en una línea: la racha baja entera. */}
            {dias > 0 && <span className={`font-semibold text-produccion-tinta ${loops ? 'block' : ''}`}>{loops ? 'Racha' : ' · racha'} {dias}</span>}
          </span>
        </span>
      </Pulsable>
      <Pulsable href={rutas.jarron(true)} aria-label="Anotar un beat o un loop" data-nuevo-beat className="grid size-12 shrink-0 place-items-center rounded-full bg-produccion-relleno text-blanco">
        <Mas className="size-6" />
      </Pulsable>
    </div>
  )
}

/** El bingo del año en Inicio: la tarjeta en chiquito y cuántos propósitos van. */
export function TarjetaDelBingo() {
  const beats = useBeats()
  const tarjetas = useTarjetas()
  const anio = anioDeHoy()
  const vistas = ver(tarjetaDe(tarjetas, anio), anio, beats)
  const lineas = lineasDe(vistas).length
  return (
    <Pulsable href={rutas.bingo()} tipo="tarjeta" className="flex items-center gap-4 rounded-[1.75rem] bg-white px-4 py-3.5" data-tarjeta-bingo>
      <MiniBingo vistas={vistas} />
      <span className="flex flex-col">
        <span className="font-titulo text-xl font-bold text-zinc-900">Bingo {anio}</span>
        <span className="text-base text-zinc-500">
          {vistas.filter((x) => x.f).length - 1} de 24{lineas > 0 && ` · ${textoBingos(lineas)}`}
        </span>
      </span>
    </Pulsable>
  )
}

/** Lección que abre el Flow (la pestaña Flow de cada letra del cuaderno). */
const LECCION_FLOW = codigoLeccion(HERRAMIENTAS.flow.leccion)

/**
 * Tarjetita del FLOW (Herramientas): ocho casillas del compás con las tónicas marcadas. Hasta terminar la 2.4, punteada
 * y gris con candado («Termina la 2.4») y tiembla al tocarla; abierta, lleva al cuaderno de letras (el Flow es la
 * tercera pestaña de cada letra).
 */
export function TarjetaFlow({ abierta }) {
  const [ref, temblar] = useTemblor()
  const acento = 'var(--color-letras)'
  const dibujo = (
    <span className="relative grid size-20 shrink-0 place-items-center" aria-hidden>
      <svg viewBox="0 0 80 40" className="w-full">
        {Array.from({ length: 8 }, (_, i) => (
          <rect
            key={i}
            x={i * 10 + 1}
            y={6}
            width={8}
            height={28}
            rx={3}
            style={{
              fill: abierta && i % 2 === 0 ? acento : 'none',
              stroke: abierta ? (i % 2 === 0 ? acento : 'var(--color-zinc-300)') : 'var(--color-zinc-300)',
            }}
            strokeWidth={2}
          />
        ))}
      </svg>
      {!abierta && (
        <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-zinc-400 text-white">
          <Candado className="size-3.5" />
        </span>
      )}
    </span>
  )
  if (!abierta) {
    return (
      <div ref={ref}>
        <Pulsable
          tipo="tarjeta"
          onClick={temblar}
          data-tarjeta-flow="bloqueada"
          aria-label={`Flow: se abre al terminar la lección ${LECCION_FLOW}`}
          className="flex w-full items-center gap-4 rounded-3xl border-2 border-dashed border-zinc-300 p-3 pr-4 text-left"
        >
          {dibujo}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-juego text-lg uppercase tracking-wide text-zinc-500">Flow</span>
            <span className="text-base font-semibold text-zinc-500">Termina la {LECCION_FLOW}</span>
          </span>
        </Pulsable>
      </div>
    )
  }
  return (
    <Pulsable
      href={rutas.letras()}
      tipo="tarjeta"
      data-tarjeta-flow="abierta"
      aria-label="Flow: tus versos sobre el beat"
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      {dibujo}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Flow</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta(acento) }}>
          Tus versos sobre el beat
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

const LECCION_CAJA = codigoLeccion(HERRAMIENTAS.caja.leccion)

/**
 * Tarjetita de la CAJA DE RITMOS (Herramientas; área Producción): un mini Channel rack. Punteada, con candado y que
 * tiembla hasta terminar la P1.1, como la del Flow.
 */
export function TarjetaCaja({ abierta }) {
  const [ref, temblar] = useTemblor()
  const acento = 'var(--color-produccion)'
  // Un compás en miniatura: bombo, palmas y hats (como el boom bap de la P1.1).
  const filas = [
    [0, 7, 10],
    [4, 12],
    [0, 2, 4, 6, 8, 10, 12, 14],
  ]
  const dibujo = (
    <span className="relative grid size-20 shrink-0 place-items-center" aria-hidden>
      <svg viewBox="0 0 80 40" className="w-full">
        {filas.flatMap((pasos, f) =>
          Array.from({ length: 16 }, (_, p) => (
            <rect
              key={`${f}-${p}`}
              x={p * 5 + Math.floor(p / 4) * 0.6}
              y={4 + f * 11.5}
              width={3.8}
              height={9}
              rx={1.2}
              style={{ fill: abierta && pasos.includes(p) ? acento : Math.floor(p / 4) % 2 ? 'var(--color-zinc-300)' : 'var(--color-zinc-200)' }}
            />
          )),
        )}
      </svg>
      {!abierta && (
        <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-zinc-400 text-white">
          <Candado className="size-3.5" />
        </span>
      )}
    </span>
  )
  if (!abierta) {
    return (
      <div ref={ref}>
        <Pulsable
          tipo="tarjeta"
          onClick={temblar}
          data-tarjeta-caja="bloqueada"
          aria-label={`Caja de ritmos: se abre al terminar la lección ${LECCION_CAJA}`}
          className="flex w-full items-center gap-4 rounded-3xl border-2 border-dashed border-zinc-300 p-3 pr-4 text-left"
        >
          {dibujo}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-juego text-lg uppercase tracking-wide text-zinc-500">Caja de ritmos</span>
            <span className="text-base font-semibold text-zinc-500">Termina la {LECCION_CAJA}</span>
          </span>
        </Pulsable>
      </div>
    )
  }
  return (
    <Pulsable
      href={rutas.caja()}
      tipo="tarjeta"
      data-tarjeta-caja="abierta"
      aria-label="Caja de ritmos: tu beat en el Channel rack"
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      {dibujo}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Caja de ritmos</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta(acento) }}>
          Tu beat en el Channel rack
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

const LECCION_SINTE = codigoLeccion(HERRAMIENTAS.sinte.leccion)

/** Tarjetita del SINTETIZADOR (Herramientas; área Producción): una sierra dentro de su envolvente. Con candado hasta la P3.4. */
export function TarjetaSinte({ abierta }) {
  const [ref, temblar] = useTemblor()
  const acento = 'var(--color-produccion)'
  // Una nota: la sierra que entra, baja y se va.
  const alto = (x) => (x < 14 ? x / 14 : x < 50 ? 0.5 + 0.5 * Math.exp(-(x - 14) / 9) : 0.5 * Math.exp(-(x - 50) / 8))
  const onda = Array.from({ length: 13 }, (_, i) => [2 + i * 6, alto(2 + i * 6)]).map(([x, a]) => `L${x} ${20 - 17 * a}L${x} ${20 + 17 * a}`).join('')
  const dibujo = (
    <span className="relative grid size-20 shrink-0 place-items-center" aria-hidden>
      <svg viewBox="0 0 80 40" className="w-full">
        <path d={`M2 20${onda}`} fill="none" strokeWidth="2.5" strokeLinejoin="round" style={{ stroke: abierta ? acento : 'var(--color-zinc-300)' }} />
      </svg>
      {!abierta && (
        <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-zinc-400 text-white">
          <Candado className="size-3.5" />
        </span>
      )}
    </span>
  )
  if (!abierta) {
    return (
      <div ref={ref}>
        <Pulsable
          tipo="tarjeta"
          onClick={temblar}
          data-tarjeta-sinte="bloqueada"
          aria-label={`Sintetizador: se abre al terminar la lección ${LECCION_SINTE}`}
          className="flex w-full items-center gap-4 rounded-3xl border-2 border-dashed border-zinc-300 p-3 pr-4 text-left"
        >
          {dibujo}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-juego text-lg uppercase tracking-wide text-zinc-500">Sintetizador</span>
            <span className="text-base font-semibold text-zinc-500">Termina la {LECCION_SINTE}</span>
          </span>
        </Pulsable>
      </div>
    )
  }
  return (
    <Pulsable
      href={rutas.sintetizador()}
      tipo="tarjeta"
      data-tarjeta-sinte="abierta"
      aria-label="Sintetizador: haz tus propios sonidos"
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      {dibujo}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Sintetizador</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta(acento) }}>
          Haz tus propios sonidos
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

const LECCION_CORTADORA = codigoLeccion(HERRAMIENTAS.cortadora.leccion)

/** Tarjetita de la CORTADORA (Herramientas; área Producción): una onda con dos cortes. Con candado hasta la P3.11. */
export function TarjetaCortadora({ abierta }) {
  const [ref, temblar] = useTemblor()
  const acento = 'var(--color-produccion)'
  // Tres golpes que se apagan, separados por sus cortes.
  const onda = Array.from({ length: 19 }, (_, i) => [4 + i * 4, 1 + 15 * Math.exp(-(i % 7) / 2.2)]).map(([x, a]) => `M${x} ${20 - a}V${20 + a}`).join('')
  const dibujo = (
    <span className="relative grid size-20 shrink-0 place-items-center" aria-hidden>
      <svg viewBox="0 0 80 40" className="w-full">
        <path d={onda} fill="none" strokeWidth="2.2" strokeLinecap="round" style={{ stroke: abierta ? acento : 'var(--color-zinc-300)' }} />
        <path d="M30 2V38M58 2V38" strokeWidth="2" style={{ stroke: abierta ? 'var(--color-zinc-900)' : 'var(--color-zinc-400)' }} />
      </svg>
      {!abierta && (
        <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-zinc-400 text-white">
          <Candado className="size-3.5" />
        </span>
      )}
    </span>
  )
  if (!abierta) {
    return (
      <div ref={ref}>
        <Pulsable
          tipo="tarjeta"
          onClick={temblar}
          data-tarjeta-cortadora="bloqueada"
          aria-label={`Cortadora: se abre al terminar la lección ${LECCION_CORTADORA}`}
          className="flex w-full items-center gap-4 rounded-3xl border-2 border-dashed border-zinc-300 p-3 pr-4 text-left"
        >
          {dibujo}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-juego text-lg uppercase tracking-wide text-zinc-500">Cortadora</span>
            <span className="text-base font-semibold text-zinc-500">Termina la {LECCION_CORTADORA}</span>
          </span>
        </Pulsable>
      </div>
    )
  }
  return (
    <Pulsable
      href={rutas.cortadora()}
      tipo="tarjeta"
      data-tarjeta-cortadora="abierta"
      aria-label="Cortadora: corta un sonido y tócalo en otro orden"
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      {dibujo}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Cortadora</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta(acento) }}>
          Corta y toca los pedazos
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

/**
 * Tarjetita del Laboratorio de Gigantes (Herramientas; siempre abierta): un radar de muestra sobre el perfil típico
 * de su género, en el neutro de «Todo junto» (el laboratorio mira música y letra a la vez).
 */
export function TarjetaGigantes() {
  const acento = 'var(--color-neutro)'
  return (
    <Pulsable
      href={rutas.gigantes()}
      tipo="tarjeta"
      data-tarjeta-gigantes
      aria-label="Laboratorio de Gigantes: qué hace grande a una canción"
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      <Radar
        mini
        className="size-20 shrink-0"
        series={[
          { valores: { armonia: 7, gancho: 5, rima: 4, narrativa: 6, energia: 4, experimento: 6 }, color: 'var(--color-zinc-500)', punteada: true },
          { valores: { armonia: 7, gancho: 4, rima: 6, narrativa: 8, energia: 6, experimento: 9 }, color: acento },
        ]}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Laboratorio de Gigantes</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta(acento) }}>
          Qué hace grande a una canción
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}

/**
 * Tarjetita de la Historia de la música (Herramientas; siempre abierta): un trocito del árbol —tres géneros que nacen
 * uno de otro, con su mancha de presencia— en el neutro de «Todo junto» (la historia mira todos los géneros a la vez).
 */
export function TarjetaHistoria() {
  const acento = 'var(--color-neutro)'
  return (
    <Pulsable
      href={rutas.historia()}
      tipo="tarjeta"
      data-tarjeta-historia
      aria-label="Historia de la música: de dónde viene lo que escuchas"
      className="flex items-center gap-4 rounded-3xl border-2 border-zinc-200 bg-white p-3 pr-4 text-left"
      style={{ boxShadow: RELIEVE }}
    >
      <svg viewBox="0 0 80 80" className="size-20 shrink-0" aria-hidden>
        <rect width="80" height="80" rx="18" style={{ fill: 'var(--color-zinc-100)' }} />
        <path d="M14 22C30 22 26 40 40 40S52 58 66 58" fill="none" strokeWidth="2" style={{ stroke: 'var(--color-tierra)' }} />
        <path d="M40 40C52 40 54 24 66 24" fill="none" strokeWidth="2" style={{ stroke: 'var(--color-azul)' }} />
        <path d="M40 40C48 37 56 35 74 34V46C56 45 48 43 40 40Z" style={{ fill: 'var(--color-azul)', opacity: 0.25 }} />
        <path d="M66 58C69 55 71 53 74 52V64C71 63 69 61 66 58Z" style={{ fill: 'var(--color-celeste)', opacity: 0.35 }} />
        <circle cx="14" cy="22" r="5" style={{ fill: 'var(--color-tierra)' }} />
        <circle cx="40" cy="40" r="8" style={{ fill: 'var(--color-azul)' }} />
        <circle cx="66" cy="24" r="4.5" style={{ fill: 'var(--color-rojo)' }} />
        <circle cx="66" cy="58" r="6.5" style={{ fill: 'var(--color-celeste)' }} />
      </svg>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-juego text-lg uppercase tracking-wide text-zinc-800">Historia de la música</span>
        <span className="font-titulo text-xl font-bold leading-tight" style={{ color: tinta(acento) }}>
          De dónde viene lo que escuchas
        </span>
      </span>
      <span className="text-2xl text-zinc-400" aria-hidden>
        ›
      </span>
    </Pulsable>
  )
}
