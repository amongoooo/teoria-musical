// Tu loop con séptimas de la A3.1 (R13 «Vístelo a tu gusto»). SOLO en este dispositivo (localStorage).
import { limpiarSeptimas } from '../theory/septimas.js'

const CLAVE = 'teoria-musical:armonia:v1'

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? 'null') ?? {}
  } catch {
    return {}
  }
}

/** { loop, altos: [12 | 11 | 10 por acorde] } o null si no hay (theory/septimas.js). */
export const leerSeptimas = () => limpiarSeptimas(leer().septimas)
export function guardarSeptimas({ loop, altos }) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), septimas: { loop, altos } }))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras el paso esté abierto.
  }
}
