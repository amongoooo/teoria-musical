// Historia de la música (#/historia): recuerda tu año de nacimiento (para las generaciones), las regiones prendidas y las filas plegadas,
// los géneros que estudiaste y hasta qué año (Mi avance), solo en este dispositivo:
// { nacimiento, regiones: ['caribe', 'mexico'], plegadas: ['pop', 'grabar'], estudiados: ['ska'], hasta: 1970 }.
import { useMemo, useState } from 'react'
import { DEL_ARBOL, GENEROS } from '../content/historia.js'
import { dominado, usarGeneros } from './generos.js'

const CLAVE = 'teoria-musical:historia:v1'

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {}
  } catch {
    return {}
  }
}
function guardar(cambio) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), ...cambio }))
  } catch {
    // Sin almacenamiento (modo privado): se queda como está mientras la página siga abierta.
  }
}

export function leerNacimiento() {
  const n = leer().nacimiento
  return n >= 1940 && n <= 2020 ? n : 2003
}
export const guardarNacimiento = (nacimiento) => guardar({ nacimiento })

/** Regiones prendidas (botones de ida y vuelta del menú Región); ninguna = se ve todo. */
export function leerRegiones(validas) {
  const r = leer().regiones
  return Array.isArray(r) ? r.filter((id) => validas.includes(id)) : []
}
export const guardarRegiones = (regiones) => guardar({ regiones })

/** Filas plegadas del mapa (familias y carriles de inventos): solo sus puntos sobre una línea. */
export function leerPlegadas(validas) {
  const p = leer().plegadas
  return Array.isArray(p) ? p.filter((id) => validas.includes(id)) : []
}
export const guardarPlegadas = (plegadas) => guardar({ plegadas })

/** «Mi avance»: los géneros que marcaste como estudiados (a mano; los del Árbol de géneros se leen aparte). */
export function leerEstudiados(validos) {
  const e = leer().estudiados
  return Array.isArray(e) ? e.filter((id) => validos.includes(id)) : []
}
export const guardarEstudiados = (estudiados) => guardar({ estudiados })

/** Hasta qué año dice que estudió (la línea de «Mi avance»); null = aún no la mueve (empieza en 1900). */
export function leerHasta() {
  const h = leer().hasta
  return Number.isInteger(h) && h >= 1600 && h <= 2100 ? h : null
}
export const guardarHasta = (hasta) => guardar({ hasta })

/** «Ver en el mapa» desde Mi avance: el género que la Historia abre al volver (solo en memoria). */
let pedido = null
export const pedirGenero = (id) => (pedido = id)
export function tomarGeneroPedido() {
  const id = pedido
  pedido = null
  return id
}

/** Volver de «Tócalo en la Caja de ritmos»: el sample cuya ficha la Historia abre al volver (solo en memoria). */
let samplePedido = null
export const pedirSample = (id) => (samplePedido = id)
export function tomarSamplePedido() {
  const id = samplePedido
  samplePedido = null
  return id
}

const IDS = GENEROS.map((g) => g.id)
/** Hook de «Mi avance»: lo que marcaste a mano + los dominados del Árbol de géneros (se leen, no se copian). */
export function useEstudiados() {
  const generos = usarGeneros()
  const [mios, setMios] = useState(() => leerEstudiados(IDS))
  const arbol = useMemo(
    () => new Set(Object.entries(DEL_ARBOL).filter(([a]) => dominado(a, generos)).map(([, h]) => h)),
    [generos],
  )
  const mio = new Set(mios)
  const estudiado = (id) => mio.has(id) || arbol.has(id)
  return {
    estudiado,
    delArbol: (id) => arbol.has(id),
    mio: (id) => mio.has(id),
    total: IDS.filter(estudiado).length,
    alternar: (id) =>
      setMios((m) => {
        const nuevo = m.includes(id) ? m.filter((x) => x !== id) : [...m, id]
        guardarEstudiados(nuevo)
        return nuevo
      }),
  }
}
