// TU JARRÓN (#/jarron; pedido del usuario, 2026-12-30: compararse consigo mismo y no con otros productores). Cada beat
// terminado es un puñito de arena: SOLO se guarda el nombre del archivo y su fecha, nada de música. Solo en este
// dispositivo; el respaldo es la lista en texto (`textoLista` → `leerLista`), que también sirve para traer los de antes.
import { useSyncExternalStore } from 'react'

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

// ——— La tienda ———
const oyentes = new Set()
let estado = null

function leer() {
  if (estado) return estado
  try {
    estado = limpiarBeats(JSON.parse(localStorage.getItem(CLAVE) ?? 'null')?.beats)
  } catch {
    estado = []
  }
  return estado
}

export function guardarBeats(beats) {
  estado = beats
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ beats }))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras la app esté abierta.
  }
  oyentes.forEach((f) => f())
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

/** Tus beats, del más viejo al más nuevo. */
export const useBeats = () => useSyncExternalStore(suscribir, leer, leer)
