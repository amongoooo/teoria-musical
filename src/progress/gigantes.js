// «Tus notas» del Laboratorio de Gigantes (#/gigantes): fragmentos de letra y apuntes por canción.
// SOLO en este dispositivo (localStorage): no viajan con «Tu progreso» ni se suben nunca al repo.
import { useSyncExternalStore } from 'react'

const CLAVE = 'teoria-musical:gigantes:v1'
const VACIO = { notas: {} }

let cache = null
const oyentes = new Set()

function leer() {
  if (cache) return cache
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
    cache = d && typeof d.notas === 'object' ? d : VACIO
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
    // Sin almacenamiento (modo privado): las notas viven mientras la página esté abierta.
  }
  oyentes.forEach((f) => f())
}

function suscribir(f) {
  oyentes.add(f)
  // Otra pestaña cambió las notas.
  const alCambiar = (e) => {
    if (e.key === CLAVE) {
      cache = null
      f()
    }
  }
  window.addEventListener('storage', alCambiar)
  return () => {
    oyentes.delete(f)
    window.removeEventListener('storage', alCambiar)
  }
}

/** Todas las notas: { [cancionId]: texto }. */
export function useNotas() {
  return useSyncExternalStore(suscribir, leer, leer).notas
}

/** Guarda (o borra, si queda vacía) la nota de una canción. */
export function guardarNota(cancionId, texto) {
  const notas = { ...leer().notas }
  if (texto.trim()) notas[cancionId] = texto
  else delete notas[cancionId]
  escribir({ ...leer(), notas })
}
