// BANDERAS (pedido del usuario, 2026-12-18; propuesta: https://claude.ai/artifact/1J3oWiHKhf6J29pzSmNsZu): las
// preguntas marcadas para repasar. Se pone SOLA cuando una pregunta de una lección sale en rojo (el 2.º fallo) o
// cuando fallas una de la prueba rápida, y A MANO con el botón de la bandera (aunque aciertes). Viven en Aprender ›
// Apuntes. Solo en este dispositivo (no viajan con el código de tu camino ni con «Tu progreso»).
//
// Forma: {
//   lecciones: {
//     '3.4': {
//       'p5:r2': { origen: 'fallo' | 'mano', fecha: 'AAAA-MM-DD', racha: 0 },   // paso 5, pregunta (ronda) 2
//       'b1':    { origen: 'fallo', fecha, racha: 0 },                         // pregunta 1 del banco de «¿Ya lo sabes?»
//     }
//   }
// }
// `racha` = aciertos a la primera seguidos en el repaso de Apuntes (con 2, la bandera baja sola); `ultima` = la clave
// de la pregunta hermana que salió la última vez (la siguiente es otra; content/apuntes.js → `preguntaHermana`).
import { useSyncExternalStore } from 'react'

const CLAVE = 'teoria-musical:banderas:v1'
const VACIO = { lecciones: {} }
/** Aciertos seguidos en el repaso para que la bandera baje sola (la regla de «bien 2 veces» de los niveles). */
export const ACIERTOS_PARA_BAJAR = 2

let cache = null
const oyentes = new Set()

function leer() {
  if (cache) return cache
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE))
    cache = datos && typeof datos === 'object' && datos.lecciones ? datos : VACIO
  } catch {
    cache = VACIO
  }
  return cache
}

function escribir(nuevo) {
  cache = nuevo
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevo))
  } catch {
    // Modo privado o almacenamiento lleno: sigue en memoria.
  }
  oyentes.forEach((fn) => fn())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CLAVE) return
    cache = null
    oyentes.forEach((fn) => fn())
  })
}

function suscribir(fn) {
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}

/** Hook: todas las banderas; se actualiza solo. */
export function useBanderas() {
  return useSyncExternalStore(suscribir, leer, leer)
}

export function getBanderas() {
  return leer()
}

/** La clave de una pregunta de la lección: paso y ronda ('p5:r2'). */
export const claveRonda = (paso, ronda = 0) => `p${paso}:r${ronda}`
/** La clave de una pregunta del banco de la prueba rápida ('b1'). */
export const claveBanco = (i) => `b${i}`
/** De una clave a { paso, ronda } o { banco }. */
export function leerClave(clave) {
  const m = /^p(\d+):r(\d+)$/.exec(clave)
  if (m) return { paso: Number(m[1]), ronda: Number(m[2]) }
  const b = /^b(\d+)$/.exec(clave)
  return b ? { banco: Number(b[1]) } : null
}

const hoy = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** La bandera de una pregunta (o null). */
export function bandera(leccion, clave, datos = leer()) {
  return datos.lecciones[leccion]?.[clave] ?? null
}

/**
 * Pone la bandera. `origen`: 'fallo' (sola) o 'mano'. Si ya estaba, un fallo nuevo la deja como fallo y vuelve a
 * empezar la cuenta del repaso.
 */
export function ponerBandera(leccion, clave, origen = 'mano') {
  const datos = leer()
  const suyas = datos.lecciones[leccion] ?? {}
  const antes = suyas[clave]
  if (antes && origen === 'mano') return
  const nueva = { origen: antes?.origen === 'fallo' ? 'fallo' : origen, fecha: hoy(), racha: 0 }
  escribir({ ...datos, lecciones: { ...datos.lecciones, [leccion]: { ...suyas, [clave]: nueva } } })
}

/** Quita la bandera (a mano o al bajar sola). */
export function quitarBandera(leccion, clave) {
  const datos = leer()
  const suyas = { ...(datos.lecciones[leccion] ?? {}) }
  if (!(clave in suyas)) return
  delete suyas[clave]
  const lecciones = { ...datos.lecciones }
  if (Object.keys(suyas).length) lecciones[leccion] = suyas
  else delete lecciones[leccion]
  escribir({ ...datos, lecciones })
}

/** El botón de la bandera: la pone (a mano) o la quita. Devuelve si quedó puesta. */
export function alternarBandera(leccion, clave) {
  if (bandera(leccion, clave)) {
    quitarBandera(leccion, clave)
    return false
  }
  ponerBandera(leccion, clave, 'mano')
  return true
}

/**
 * Resultado de una pregunta del repaso de Apuntes: a la primera suma a la racha (con ACIERTOS_PARA_BAJAR, baja); un
 * fallo la vuelve a 0. `mostrada` = la clave de la pregunta hermana que salió (se guarda como `ultima`, para que la
 * próxima vez salga otra). Devuelve { racha, bajo } (o null si ya no tenía bandera).
 */
export function resultadoRepaso(leccion, clave, bien, mostrada = null) {
  const b = bandera(leccion, clave)
  if (!b) return null
  const racha = bien ? (b.racha ?? 0) + 1 : 0
  if (racha >= ACIERTOS_PARA_BAJAR) {
    quitarBandera(leccion, clave)
    return { racha, bajo: true }
  }
  const datos = leer()
  const nueva = { ...b, racha, ...(mostrada ? { ultima: mostrada } : {}) }
  escribir({ ...datos, lecciones: { ...datos.lecciones, [leccion]: { ...datos.lecciones[leccion], [clave]: nueva } } })
  return { racha, bajo: false }
}

/** Cuántas banderas tiene una lección (o una lista de lecciones). */
export function cuantasBanderas(ids, datos = leer()) {
  return [].concat(ids).reduce((n, id) => n + Object.keys(datos.lecciones[id] ?? {}).length, 0)
}

/** Todas las banderas en una lista: [{ leccion, clave, ...bandera }], de la más vieja a la más nueva. */
export function listaBanderas(datos = leer()) {
  return Object.entries(datos.lecciones)
    .flatMap(([leccion, suyas]) => Object.entries(suyas).map(([clave, b]) => ({ leccion, clave, ...b })))
    .sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0))
}
