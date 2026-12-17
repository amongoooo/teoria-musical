// Progreso del usuario guardado en localStorage (sin cuentas ni servidor).
//
// Forma de los datos:
// {
//   version: 1,
//   lecciones: {
//     '1.1': { paso: 3, completada: true, fecha: '2026-11-08', aciertos: 8, total: 10, mejor: 9 }  // mejor = la XP
//   },
//   retos: {
//     '1.1': { hecho: true, fecha: '2026-11-08', nota: 'Al subir se siente…' }
//   },
//   pruebas: {            // prueba rápida «¿Ya lo sabes?» (content/pruebas/): el último resultado de cada una
//     'M3': { fecha: '2026-11-14', aciertos: 5, total: 7 }
//   },
//   metas: { 'seguir:5:2': true }   // metas de rutas abiertas con el código de tu camino (content/rutas.js → claveMeta)
// }
// Una lección que llegó con el CÓDIGO DE TU CAMINO: { completada: true, otroDispositivo: true, fecha } (sin aciertos;
// si luego se hace aquí, `completarLeccion` le quita `otroDispositivo`).
// Una lección SALTADA con la prueba rápida: { completada: true, saltada: true, fecha } (cuenta como hecha para el
// desbloqueo, las rutas y las herramientas; si luego se hace de verdad, `completarLeccion` le quita `saltada`).
import { useSyncExternalStore } from 'react'

const CLAVE = 'teoria-musical:progreso:v1'
const VACIO = { version: 1, lecciones: {}, retos: {} }

let cache = null
const listeners = new Set()

function leer() {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(CLAVE)
    const data = raw ? JSON.parse(raw) : null
    cache = data && typeof data === 'object' ? { ...VACIO, ...data } : VACIO
  } catch {
    cache = VACIO
  }
  return cache
}

function escribir(next) {
  cache = next
  try {
    localStorage.setItem(CLAVE, JSON.stringify(next))
  } catch {
    // Modo privado o almacenamiento lleno: seguimos en memoria.
  }
  listeners.forEach((fn) => fn())
}

function hoy() {
  return new Date().toISOString().slice(0, 10)
}

// Si el progreso cambia en otra pestaña, refrescamos.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CLAVE) return
    cache = null
    listeners.forEach((fn) => fn())
  })
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Hook: devuelve todo el progreso y se actualiza solo. */
export function useProgreso() {
  return useSyncExternalStore(subscribe, leer, leer)
}

export function getProgreso() {
  return leer()
}

export function getLeccion(id) {
  return leer().lecciones[id] ?? null
}

/** Guarda en qué paso va el usuario (para continuar donde lo dejó). */
export function guardarPaso(id, paso) {
  const p = leer()
  const actual = p.lecciones[id] ?? {}
  if (actual.paso === paso) return
  escribir({ ...p, lecciones: { ...p.lecciones, [id]: { ...actual, paso } } })
}

/**
 * Preguntas que salieron en rojo (dos fallos) en la lección a medias: [[paso, ronda], …]. Se repasan al final de la
 * lección y se borran al completarla. Solo en este dispositivo (no se sincroniza).
 */
export function guardarFalladas(id, falladas) {
  const p = leer()
  const actual = p.lecciones[id] ?? {}
  escribir({ ...p, lecciones: { ...p.lecciones, [id]: { ...actual, falladas } } })
}

/** Vuelve a empezar una lección desde el paso 1 (conserva si ya estaba completada). */
export function reiniciarLeccion(id) {
  guardarPaso(id, 0)
}

/** Marca una lección como completada con sus aciertos. */
export function completarLeccion(id, { aciertos = 0, total = 0 } = {}) {
  const p = leer()
  const actual = p.lecciones[id] ?? {}
  escribir({
    ...p,
    lecciones: {
      ...p.lecciones,
      // `mejor`: los aciertos a la primera más altos (la XP de la lección no baja si la repites peor).
      [id]: { ...sinSaltada(actual), paso: 0, completada: true, fecha: hoy(), aciertos, total, mejor: Math.max(actual.completada && !actual.saltada ? (actual.mejor ?? actual.aciertos ?? 0) : 0, aciertos) },
    },
  })
}

function sinSaltada({ saltada, falladas, otroDispositivo, ...resto }) {
  return resto
}

/**
 * Prueba rápida: marca como hechas (saltadas) las lecciones que se dominan. Nunca toca las que ya están completadas.
 * `clave` y `resultado` ({ aciertos, total }) guardan el último resultado de esa prueba.
 */
export function saltarLecciones(ids, clave, resultado) {
  const p = leer()
  const lecciones = { ...p.lecciones }
  for (const id of ids) {
    if (lecciones[id]?.completada) continue
    lecciones[id] = { ...lecciones[id], paso: 0, completada: true, saltada: true, fecha: hoy() }
  }
  const previa = clave ? p.pruebas?.[clave] : null
  const mejor = Math.max(previa?.mejor ?? previa?.aciertos ?? 0, resultado?.aciertos ?? 0)
  const pruebas = clave ? { ...p.pruebas, [clave]: { fecha: hoy(), ...resultado, mejor } } : p.pruebas
  escribir({ ...p, lecciones, ...(pruebas ? { pruebas } : {}) })
}

/** Último resultado de una prueba rápida (o null). */
export function getPrueba(clave) {
  return leer().pruebas?.[clave] ?? null
}

export function estaCompletada(id) {
  return Boolean(leer().lecciones[id]?.completada)
}

export function getReto(id) {
  return leer().retos[id] ?? null
}

/** Guarda el reto de FL Studio de una lección (hecho y nota de reflexión). */
export function guardarReto(id, cambios) {
  const p = leer()
  const actual = p.retos[id] ?? {}
  const next = { ...actual, ...cambios }
  if (cambios.hecho && !actual.hecho) next.fecha = hoy()
  escribir({ ...p, retos: { ...p.retos, [id]: next } })
}

/**
 * Código de tu camino (progress/codigoCamino.js): marca como hechas las lecciones, retos y metas que llegan de otro
 * dispositivo. Nunca quita nada. Las lecciones quedan completadas (con `otroDispositivo`, sin aciertos: no estaban aquí).
 * Devuelve cuántas cosas eran NUEVAS aquí: { lecciones, retos, metas }.
 */
export function abrirCamino({ lecciones = [], retos = [], metas = [] }) {
  const p = leer()
  const nuevas = { lecciones: 0, retos: 0, metas: 0 }
  const ls = { ...p.lecciones }
  for (const id of lecciones) {
    if (ls[id]?.completada) continue
    ls[id] = { ...sinSaltada(ls[id] ?? {}), paso: 0, completada: true, fecha: hoy(), otroDispositivo: true }
    nuevas.lecciones++
  }
  const rs = { ...p.retos }
  for (const id of retos) {
    if (rs[id]?.hecho) continue
    rs[id] = { ...rs[id], hecho: true, fecha: hoy() }
    nuevas.retos++
  }
  const ms = { ...(p.metas ?? {}) }
  for (const k of metas) {
    if (ms[k]) continue
    ms[k] = true
    nuevas.metas++
  }
  escribir({ ...p, lecciones: ls, retos: rs, metas: ms })
  return nuevas
}

/** Reemplaza el progreso entero (lo usa la importación, ya combinado). */
export function importarProgreso(datos) {
  escribir({ ...VACIO, ...datos, version: 1 })
}

/** Borra todo el progreso (útil para pruebas). */
export function reiniciarProgreso() {
  escribir(VACIO)
}
