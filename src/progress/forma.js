// «Tu mapa» de la P5.1 (S61), su arco (P5.2, S62) y sus capas (P5.3, S64): la forma de tu canción. SOLO en este dispositivo (localStorage).
import { limpiarArco } from '../theory/arco.js'
import { limpiarCapas } from '../theory/arreglo.js'
import { limpiarMapa } from '../theory/forma.js'

const CLAVE = 'teoria-musical:forma:v1'

const leer = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
  } catch {
    return null
  }
}
const guardar = (x) => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(x))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras el paso esté abierto.
  }
}
/** [['I', 1], ['V', 4], …] o null si no hay. */
export const leerMapa = () => limpiarMapa(leer()?.mapa)
/** Cambiar el mapa borra su arco y sus capas: sus partes ya son otras. */
export const guardarMapa = (mapa) => guardar({ mapa })

/** El arco del mapa: { altos: [1–5 por parte], final } o null si no hay uno para `mapa`. */
export const leerArco = (mapa) => limpiarArco(leer(), mapa.length)
export const guardarArco = (mapa, { altos, final }) => guardar({ ...leer(), mapa, altos, final })

/** Quién toca en cada parte del mapa: ['a', 'mbd', …], o null si no hay. */
export const leerCapas = (mapa) => limpiarCapas(leer()?.capas, mapa.length)
export const guardarCapas = (mapa, capas) => guardar({ ...leer(), mapa, capas })
