// TU JARRÓN (#/jarron; pedido del usuario, 2026-12-30: compararse consigo mismo y no con otros productores). Cada beat
// terminado es una pelotita: SOLO se guarda el nombre del archivo y su fecha, nada de música. Solo en este
// dispositivo. Los LOOPS van en la misma lista con `l: 1` (pelotitas chicas; pedido del usuario, 2027-01-02). El respaldo es la lista en texto (`textoLista` → `leerLista`), que también sirve para traer los de antes.
import { useMemo, useSyncExternalStore } from 'react'
import { POR_JARRON, PREMIOS, VALE_LOOP, acomodar, formaDe, vidrioDe } from '../theory/pelotitas.js'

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

/** Uno de la lista: un loop lleva `l: 1`; un beat, nada. */
const uno = (id, { n, f, l }) => ({ id, n: limpioNombre(n), f, ...(l && { l: 1 }) })

/** Deja solo lo bueno ({ id, n: nombre, f: fecha, l?: 1 si es un loop }), en orden de fecha. */
export function limpiarBeats(l) {
  if (!Array.isArray(l)) return []
  const ids = new Set()
  return ordenar(
    l.filter((b) => {
      if (!b || !Number.isInteger(b.id) || ids.has(b.id) || !/^\d{4}-\d{2}-\d{2}$/.test(b.f) || !fechaValida(...b.f.split('-'), '9999')) return false
      ids.add(b.id)
      return true
    }).map((b) => uno(b.id, b)),
  )
}

const siguiente = (beats) => beats.reduce((m, b) => Math.max(m, b.id), 0) + 1
export const conBeat = (beats, dato) => ordenar([...beats, uno(siguiente(beats), dato)])
export const conCambio = (beats, id, dato) => ordenar(beats.map((b) => (b.id === id ? uno(id, dato) : b)))

// ——— Las cuentas: un beat vale 1 y un loop, ¼ (cuatro loops = un beat) ———
/** { beats, loops, puntos } de una lista. */
export function cuentaDe(todos) {
  const loops = todos.filter((b) => b.l).length
  return { beats: todos.length - loops, loops, puntos: todos.length - loops + loops * VALE_LOOP }
}
const plural = (n, palabra) => `${n} ${palabra}${n === 1 ? '' : 's'}`
/** «12 beats», «3 loops» o «12 beats y 3 loops». */
export function textoCuenta(todos) {
  const { beats, loops } = cuentaDe(todos)
  return [(beats > 0 || !loops) && plural(beats, 'beat'), loops > 0 && plural(loops, 'loop')].filter(Boolean).join(' y ')
}
/** «12¼ puntos», «1 punto», «¼ de punto». */
export function textoPuntos(p) {
  const n = `${Math.floor(p) || ''}${['', '¼', '½', '¾'][(p % 1) * 4]}` || '0'
  return p > 0 && p < 1 ? `${n} de punto` : `${n} ${p === 1 ? 'punto' : 'puntos'}`
}
/** Las jarras, en orden de fecha: se cierra la que llega a 50 (siempre hay una, aunque esté vacía). */
export function enJarras(todos) {
  const jarras = [[]]
  let lleva = 0
  for (const b of todos) {
    if (lleva >= POR_JARRON) {
      jarras.push([])
      lleva = 0
    }
    jarras.at(-1).push(b)
    lleva += b.l ? VALE_LOOP : 1
  }
  return jarras
}

/** Tu lista en texto: «2026-12-30 trap lluvia.flp» y, si es un loop, «2026-12-30 (loop) lluvia.flp». */
export const textoLista = (beats) => beats.map((b) => `${b.f} ${b.l ? '(loop) ' : ''}${b.n}`.trim()).join('\n')

const ANIO = String.raw`(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})`
const DIA = String.raw`(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})`
// La fecha va al principio o al final de la línea (un nombre puede traer otra en medio); día/mes/año o año-mes-día.
const FORMAS = [
  [new RegExp(`^${ANIO}(?!\\d)`), false],
  [new RegExp(`^${DIA}(?!\\d)`), true],
  [new RegExp(`(?<!\\d)${ANIO}$`), false],
  [new RegExp(`(?<!\\d)${DIA}$`), true],
]

/** Lee una lista pegada: { beats: [{ n, f, l? }], mal: líneas sin una fecha que sirva }. */
export function leerLista(texto, tope = hoy()) {
  const beats = []
  let mal = 0
  for (const linea of texto.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
    let bueno = null
    for (const [forma, alReves] of FORMAS) {
      const m = linea.match(forma)
      const f = m && (alReves ? fechaValida(m[3], m[2], m[1], tope) : fechaValida(m[1], m[2], m[3], tope))
      if (!f) continue
      const n = linea.replace(forma, '').replace(/^[\s,;|·–—-]+|[\s,;|·–—-]+$/g, '')
      const loop = /^\(loop\)/i
      bueno = { n: limpioNombre(n.replace(loop, '')), f, ...(loop.test(n) && { l: 1 }) }
      break
    }
    if (bueno) beats.push(bueno)
    else mal++
  }
  return { beats, mal }
}

/** Suma una lista sin repetir los que ya están (mismo nombre y fecha, tantas veces como ya estén). */
export function conLista(beats, nuevos) {
  const clave = (b) => `${b.f} ${b.l ? 1 : 0} ${b.n}`
  const hay = new Map()
  beats.forEach((b) => hay.set(clave(b), (hay.get(clave(b)) ?? 0) + 1))
  let id = siguiente(beats)
  const suma = []
  for (const b of nuevos) {
    const quedan = hay.get(clave(b)) ?? 0
    if (quedan) hay.set(clave(b), quedan - 1)
    else suma.push(uno(id++, b))
  }
  return { beats: ordenar([...beats, ...suma]), nuevos: suma.length, suma }
}

// ——— La racha: días seguidos con al menos un beat o un loop de esa fecha ———
/** El día que está `n` días después (o antes) de 'AAAA-MM-DD'. */
export function otroDia(f, n) {
  const [a, m, d] = f.split('-').map(Number)
  return hoy(new Date(a, m - 1, d + n))
}
/** { dias, mejor, hoy }: la de ayer sigue viva hasta medianoche; `hoy` = hoy ya hay algo. */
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

// ——— Cómo se ven las jarras: 1 beat = 1 punto, 1 loop = ¼ ———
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
export function verJarras() {
  const { puntos } = cuentaDe(leer().beats)
  if (puntos !== leer().visto) guardar({ visto: puntos })
}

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

/** { beats: del más viejo al más nuevo (también los loops), jarras, visto }. */
export const useJarron = () => useSyncExternalStore(suscribir, leer, leer)
/** Solo los beats, sin loops (el Bingo cuenta beats terminados). */
export function useBeats() {
  const { beats } = useJarron()
  return useMemo(() => beats.filter((b) => !b.l), [beats])
}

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
  const todos = acomodar(ids, ya, forma, new Set(beats.filter((b) => b.l).map((b) => b.id)))
  guardarSitios(forma, todos)
  return todos
}
