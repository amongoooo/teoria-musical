// Cortadora (#/cortadora): el corte de ahora y los guardados (hasta MAX_CORTES). Solo en este dispositivo: no viajan con el código de tu
// camino (decisión del usuario, P3.11). Los audios van aparte (audios.js).
import { MAX_CORTES, limpiarCorte } from '../theory/cortadora.js'

const CLAVE = 'teoria-musical:cortadora:v1'

/** { actual: corte | null, mios: [corte…] } */
export function leerCortadora() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE))
    if (d) return { actual: limpiarCorte(d.actual), mios: (Array.isArray(d.mios) ? d.mios : []).map(limpiarCorte).filter(Boolean).slice(0, MAX_CORTES) }
  } catch {
    // Sin almacenamiento: empieza con la batería.
  }
  return { actual: null, mios: [] }
}
export function guardarCortadora(datos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos))
  } catch {
    // Sin almacenamiento (modo privado): se pierde al salir.
  }
}
