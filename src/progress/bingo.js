// BINGO DEL AÑO (#/bingo): una tarjeta de 24 propósitos por año. localStorage `teoria-musical:bingo:v1` =
// { tarjetas: { 2027: [24 casillas] } }, solo en este dispositivo; el respaldo es la copia en texto (theory/bingo.js). Lo
// que cuenta Tu jarrón no se guarda aquí: se calcula al verla.
import { useSyncExternalStore } from 'react'
import { PRIMER_ANIO, limpiarTarjeta, tarjetaNueva } from '../theory/bingo.js'

const CLAVE = 'teoria-musical:bingo:v1'
const oyentes = new Set()
let estado = null

/** El año de la tarjeta de ahora. */
export const anioDeHoy = (d = new Date()) => Math.max(PRIMER_ANIO, d.getFullYear())

function leer() {
  if (estado) return estado
  estado = {}
  try {
    for (const [a, l] of Object.entries(JSON.parse(localStorage.getItem(CLAVE) ?? 'null')?.tarjetas ?? {})) {
      const t = /^\d{4}$/.test(a) && limpiarTarjeta(l)
      if (t) estado[a] = t
    }
  } catch {
    // Sin almacenamiento o dañado: tarjeta nueva.
  }
  return estado
}

/** La tarjeta de un año: la tuya o, si no la has tocado, la de empezar. */
const NUEVA = tarjetaNueva()
export const tarjetaDe = (tarjetas, anio) => tarjetas[anio] ?? NUEVA

export function guardarTarjeta(anio, celdas) {
  estado = { ...leer(), [anio]: celdas }
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ tarjetas: estado }))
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

/** { año: casillas } de los años que has tocado. */
export const useTarjetas = () => useSyncExternalStore(suscribir, leer, leer)
