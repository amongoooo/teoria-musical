// Tu loop con séptimas de la A3.1 (R13 «Vístelo a tu gusto») su color de la A3.2 (R14) y sus esperas de la A3.3 (R15), cada uno aparte. SOLO en este dispositivo (localStorage).
import { limpiarColor } from '../theory/extensiones.js'
import { limpiarSeptimas } from '../theory/septimas.js'
import { limpiarEspera } from '../theory/suspendidos.js'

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
export const guardarSeptimas = ({ loop, altos }) => guardar({ septimas: { loop, altos } })

/** { loop, septimas, notas: [fila por acorde], una } o null si no hay (theory/extensiones.js). */
export const leerColor = () => limpiarColor(leer().color)
export const guardarColor = ({ loop, septimas, notas, una }) => guardar({ color: { loop, septimas, notas, una } })

/** { loop, mitades: [4 | 3 | 2] × 8, nueves: [bool] × 4 } o null si no hay (theory/suspendidos.js). */
export const leerEspera = () => limpiarEspera(leer().espera)
export const guardarEspera = ({ loop, mitades, nueves }) => guardar({ espera: { loop, mitades, nueves } })

function guardar(x) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), ...x }))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras el paso esté abierto.
  }
}
