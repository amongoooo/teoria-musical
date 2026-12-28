// «Tu mapa» de la P5.1 (S61): la forma de tu canción. SOLO en este dispositivo (localStorage).
import { limpiarMapa } from '../theory/forma.js'

const CLAVE = 'teoria-musical:forma:v1'

/** [['I', 1], ['V', 4], …] o null si no hay. */
export function leerMapa() {
  try {
    return limpiarMapa(JSON.parse(localStorage.getItem(CLAVE) ?? 'null')?.mapa)
  } catch {
    return null
  }
}
export function guardarMapa(mapa) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ mapa }))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras el paso esté abierto.
  }
}
