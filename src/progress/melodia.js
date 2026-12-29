// «La tuya» de la M3.1 (R4): tu melodía sobre cuatro acordes, para seguirla en la M3.2. SOLO en este dispositivo (localStorage).
import { limpiarMelodia } from '../theory/sobreAcorde.js'

const CLAVE = 'teoria-musical:melodia:v1'

/** { acordes: ['Am', …], notas: [{ p, d, g, mia, callada? }] } o null si no hay. */
export function leerMelodia() {
  try {
    return limpiarMelodia(JSON.parse(localStorage.getItem(CLAVE) ?? 'null'))
  } catch {
    return null
  }
}

export function guardarMelodia({ acordes, notas }) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ acordes, notas: notas.map(({ p, d, g, callada }) => ({ p, d, g, ...(callada ? { callada } : {}) })) }))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras el paso esté abierto.
  }
}
