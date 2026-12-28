// «Tu ficha» de la P4.8 (S59): lo que hay que tener a la mano para subir una canción. SOLO en este dispositivo (localStorage).
import { fichaNueva, limpiarFicha } from '../theory/ficha.js'

const CLAVE = 'teoria-musical:ficha:v1'

export function leerFicha() {
  try {
    return limpiarFicha(JSON.parse(localStorage.getItem(CLAVE) ?? 'null'))
  } catch {
    return fichaNueva()
  }
}
export function guardarFicha(ficha) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(ficha))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras el paso esté abierto.
  }
}
