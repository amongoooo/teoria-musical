// POR DÓNDE ESTUDIAS (pedido del usuario, 2026-12-29: «yo uso la app por módulos […] que ese botón guarde lo último que hiciste»): el último módulo,
// ruta o Curso completo en el que ABRISTE algo —una lección, una práctica o una prueba—; pasar a mirar no cuenta. Inicio sigue por ahí. SOLO en este
// dispositivo (localStorage): { tipo: 'modulo' | 'ruta' | 'curso', id }.
import { useSyncExternalStore } from 'react'

const CLAVE = 'teoria-musical:camino:v1'
const oyentes = new Set()
let cache

function leer() {
  if (cache !== undefined) return cache
  try {
    const x = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
    cache = ['modulo', 'ruta', 'curso'].includes(x?.tipo) ? { tipo: x.tipo, id: x.id ?? null } : null
  } catch {
    cache = null
  }
  return cache
}

const mismo = (a, b) => a?.tipo === b?.tipo && String(a?.id ?? '') === String(b?.id ?? '')

/** La página en la que estás parado: { tipo, id }. Se vuelve «lo último» al abrir algo desde ella. */
let pisado = null
export const pisarCamino = (camino) => {
  pisado = camino
}

function guardar(camino) {
  if (mismo(camino, leer())) return
  cache = camino
  try {
    localStorage.setItem(CLAVE, JSON.stringify(camino))
  } catch {
    // Sin almacenamiento: vale mientras la app esté abierta.
  }
  oyentes.forEach((f) => f())
}

/**
 * Lo que se abre, para saber por dónde vas (la llama App.jsx en cada página). `moduloDe(id)` = el número del módulo de una lección.
 * Una lección abierta desde una ruta o el curso va `guiada`; la de un módulo solo cuenta si se entró por ese módulo (no al repasar una suelta).
 */
export function seguirCamino(ruta, { guia, moduloDe }) {
  if (ruta.pagina === 'modulo') return pisarCamino({ tipo: 'modulo', id: Number(ruta.id) })
  if (ruta.pagina === 'ruta') return pisarCamino({ tipo: 'ruta', id: ruta.id })
  if (ruta.pagina === 'curso' || (ruta.pagina === 'aprender' && !ruta.id)) return pisarCamino({ tipo: 'curso', id: null })
  if (!pisado) return
  const deModulo = pisado.tipo === 'modulo'
  if (ruta.pagina === 'leccion' && (deModulo ? !ruta.guiada && moduloDe(ruta.id) === pisado.id : ruta.guiada)) guardar(pisado)
  else if (ruta.pagina === 'prueba' && ruta.id === `modulo/${pisado.id}`) guardar(pisado)
  else if (guia && !deModulo) guardar(pisado)
}

export const useUltimoCamino = () =>
  useSyncExternalStore((f) => {
    oyentes.add(f)
    return () => oyentes.delete(f)
  }, leer)
