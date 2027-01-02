// TU JARRÓN (#/jarron; pedido del usuario, 2026-12-30: compararse consigo mismo y no con otros productores). Cada beat
// terminado es una pelotita: SOLO se guarda el nombre del archivo y su fecha, nada de música. Solo en este
// dispositivo; el respaldo es la lista en texto (`textoLista` → `leerLista`), que también sirve para traer los de antes.
import { useSyncExternalStore } from 'react'
import { PREMIOS, acomodar, formaDe, vidrioDe } from '../theory/pelotitas.js'

const CLAVE = 'teoria-musical:jarron:v1'
export const LARGO_NOMBRE = 80

const dos = (n) => String(n).padStart(2, '0')
/** La fecha local de hoy, 'AAAA-MM-DD'. */
export const hoy = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`

/** 'AAAA-MM-DD' si el día existe y no es del futuro; si no, null. */
export function fechaValida(a, m, d, tope = hoy()) {
  const f = new Date(Number(a), Number(m) - 1, Number(d))
  if (f.getFullYear() !== Number(a) || f.getMonth() !== Number(m) - 1 || f.getDate() !== Number(d)) return null
  const s = hoy(f)
  return Number(a) >= 1980 && s <= tope ? s : null
}

const limpioNombre = (n) => String(n ?? '').replace(/\s+/g, ' ').trim().slice(0, LARGO_NOMBRE)
const ordenar = (l) => [...l].sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : a.id - b.id))

/** Deja solo beats buenos ({ id, n: nombre, f: fecha }), en orden de fecha. */
export function limpiarBeats(l) {
  if (!Array.isArray(l)) return []
  const ids = new Set()
  return ordenar(
    l.filter((b) => {
      if (!b || !Number.isInteger(b.id) || ids.has(b.id) || !/^\d{4}-\d{2}-\d{2}$/.test(b.f) || !fechaValida(...b.f.split('-'), '9999')) return false
      ids.add(b.id)
      return true
    }).map(({ id, n, f }) => ({ id, n: limpioNombre(n), f })),
  )
}

const siguiente = (beats) => beats.reduce((m, b) => Math.max(m, b.id), 0) + 1
export const conBeat = (beats, { n, f }) => ordenar([...beats, { id: siguiente(beats), n: limpioNombre(n), f }])
export const conCambio = (beats, id, { n, f }) => ordenar(beats.map((b) => (b.id === id ? { id, n: limpioNombre(n), f } : b)))

/** Tu lista en texto: una línea por beat, «2026-12-30 trap lluvia.flp». */
export const textoLista = (beats) => beats.map((b) => `${b.f} ${b.n}`.trim()).join('\n')

const ANIO = String.raw`(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})`
const DIA = String.raw`(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})`
// La fecha va al principio o al final de la línea (un nombre puede traer otra en medio); día/mes/año o año-mes-día.
const FORMAS = [
  [new RegExp(`^${ANIO}(?!\\d)`), false],
  [new RegExp(`^${DIA}(?!\\d)`), true],
  [new RegExp(`(?<!\\d)${ANIO}$`), false],
  [new RegExp(`(?<!\\d)${DIA}$`), true],
]

/** Lee una lista pegada: { beats: [{ n, f }], mal: líneas sin una fecha que sirva }. */
export function leerLista(texto, tope = hoy()) {
  const beats = []
  let mal = 0
  for (const linea of texto.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
    let bueno = null
    for (const [forma, alReves] of FORMAS) {
      const m = linea.match(forma)
      const f = m && (alReves ? fechaValida(m[3], m[2], m[1], tope) : fechaValida(m[1], m[2], m[3], tope))
      if (!f) continue
      bueno = { n: limpioNombre(linea.replace(forma, '').replace(/^[\s,;|·–—-]+|[\s,;|·–—-]+$/g, '')), f }
      break
    }
    if (bueno) beats.push(bueno)
    else mal++
  }
  return { beats, mal }
}

/** Suma una lista sin repetir los que ya están (mismo nombre y fecha, tantas veces como ya estén). */
export function conLista(beats, nuevos) {
  const clave = (b) => `${b.f} ${b.n}`
  const hay = new Map()
  beats.forEach((b) => hay.set(clave(b), (hay.get(clave(b)) ?? 0) + 1))
  let id = siguiente(beats)
  const suma = []
  for (const b of nuevos) {
    const quedan = hay.get(clave(b)) ?? 0
    if (quedan) hay.set(clave(b), quedan - 1)
    else suma.push({ id: id++, n: b.n, f: b.f })
  }
  return { beats: ordenar([...beats, ...suma]), nuevos: suma.length }
}

// ——— La racha: días seguidos con al menos un beat de esa fecha ———
/** El día que está `n` días después (o antes) de 'AAAA-MM-DD'. */
export function otroDia(f, n) {
  const [a, m, d] = f.split('-').map(Number)
  return hoy(new Date(a, m - 1, d + n))
}
/** { dias, mejor, hoy }: la de ayer sigue viva hasta medianoche; `hoy` = hoy ya hay beat. */
export function rachaDe(beats, dia = hoy()) {
  const dias = new Set(beats.map((b) => b.f))
  const desde = (f) => {
    let n = 0
    while (dias.has(otroDia(f, -n))) n++
    return n
  }
  let mejor = 0
  let va = 0
  let antes = null
  for (const f of [...dias].sort()) {
    va = antes && otroDia(antes, 1) === f ? va + 1 : 1
    mejor = Math.max(mejor, va)
    antes = f
  }
  return { dias: desde(dias.has(dia) ? dia : otroDia(dia, -1)), mejor, hoy: dias.has(dia) }
}

// ——— Las jarras: 1 beat = 1 punto ———
/** Lo que se abrió desde la última vez que viste tus jarras (`visto` = puntos de entonces). */
export const porEstrenar = (puntos, visto) => PREMIOS.filter((p) => p.puntos <= puntos && p.puntos > visto)
/** Cómo se ve la jarra número `j` (una nueva sale como la de antes). */
export const jarraDe = (jarras, j) => jarras[Math.min(j, jarras.length - 1)] ?? { forma: 'jarron', vidrio: 'claro' }
export const conJarra = (jarras, j, cambio) => Array.from({ length: Math.max(jarras.length, j + 1) }, (_, k) => (k === j ? { ...jarraDe(jarras, k), ...cambio } : jarraDe(jarras, k)))

// ——— La tienda ———
const oyentes = new Set()
let estado = null

const limpiarJarras = (l) => (Array.isArray(l) ? l.map((x) => ({ forma: formaDe(x?.forma).id, vidrio: vidrioDe(x?.vidrio).id })) : [])

function leer() {
  if (estado) return estado
  let d = null
  try {
    d = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
  } catch {
    // Sin almacenamiento o dañado: empieza vacío.
  }
  estado = { beats: limpiarBeats(d?.beats), jarras: limpiarJarras(d?.jarras), visto: Number(d?.visto) || 0 }
  return estado
}

function guardar(cambio) {
  estado = { ...leer(), ...cambio }
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras la app esté abierta.
  }
  oyentes.forEach((f) => f())
}
export const guardarBeats = (beats) => guardar({ beats })
export const guardarJarra = (j, cambio) => guardar({ jarras: conJarra(leer().jarras, j, cambio) })
export const verJarras = () => leer().beats.length !== leer().visto && guardar({ visto: leer().beats.length })

const suscribir = (f) => {
  // Otra pestaña lo cambió.
  const deFuera = (e) => {
    if (e.key !== CLAVE && e.key !== null) return
    estado = null
    f()
  }
  oyentes.add(f)
  window.addEventListener('storage', deFuera)
  return () => {
    oyentes.delete(f)
    window.removeEventListener('storage', deFuera)
  }
}

/** { beats: del más viejo al más nuevo, jarras, visto }. */
export const useJarron = () => useSyncExternalStore(suscribir, leer, leer)
export const useBeats = () => useJarron().beats

// ——— Dónde quedó cada pelotita (aparte: cambia cada vez que las revuelves) ———
const CLAVE_SITIOS = 'teoria-musical:jarron-sitios:v1'
let sitios = null
function leerSitios() {
  if (sitios) return sitios
  try {
    sitios = JSON.parse(localStorage.getItem(CLAVE_SITIOS) ?? 'null')
  } catch {
    sitios = null
  }
  if (!sitios || typeof sitios !== 'object' || Array.isArray(sitios)) sitios = {}
  return sitios
}
/** Guarda los sitios de una jarra: { id: [x, y] }, con la forma en la que valen. */
export function guardarSitios(forma, nuevos) {
  const vivos = new Set(leer().beats.map((b) => String(b.id)))
  sitios = Object.fromEntries(Object.entries(leerSitios()).filter(([id]) => vivos.has(id)))
  for (const [id, [x, y]] of Object.entries(nuevos)) if (vivos.has(id)) sitios[id] = [x, y, forma]
  try {
    localStorage.setItem(CLAVE_SITIOS, JSON.stringify(sitios))
  } catch {
    // Sin almacenamiento: se acomodan solas la próxima vez.
  }
}
/** Los sitios de estos beats en esa forma; los que falten se acomodan (menos `menos`, que va a caer) y se guardan. */
export function sitiosDe(beats, forma, menos = null) {
  const ids = beats.map((b) => b.id).filter((id) => id !== menos)
  const ya = {}
  for (const id of ids) {
    const s = leerSitios()[id]
    if (Array.isArray(s) && s[2] === forma && Number.isFinite(s[0]) && Number.isFinite(s[1])) ya[id] = [s[0], s[1]]
  }
  if (Object.keys(ya).length === ids.length) return ya
  const todos = acomodar(ids, ya, forma)
  guardarSitios(forma, todos)
  return todos
}
