// Sintetizador (#/sintetizador): el sonido de ahora y los guardados (hasta MAX_MIOS). Solo en este dispositivo: no viajan con el
// código de tu camino (decisión del usuario, P3.4).
import { MAX_MIOS, SONIDO, limpiarSonido } from '../theory/sinte.js'

const CLAVE = 'teoria-musical:sinte:v1'

/** { actual, mios: [sonido…], fondo: el id del que acompaña, o null }; el Pluck si no hay nada. */
export function leerSinte() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE))
    if (d) return { actual: limpiarSonido(d.actual) ?? SONIDO.pluck, mios: (Array.isArray(d.mios) ? d.mios : []).map(limpiarSonido).filter(Boolean).slice(0, MAX_MIOS), fondo: typeof d.fondo === 'string' ? d.fondo : null }
  } catch {
    // Sin almacenamiento: empieza con el Pluck.
  }
  return { actual: SONIDO.pluck, mios: [], fondo: null }
}

/** ¿Se guardó? (en modo privado no hay dónde) */
export function guardarSinte(datos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos))
    return true
  } catch {
    return false
  }
}
