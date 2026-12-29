// Caja de ritmos (#/caja): recuerda el patrón, el tempo, el swing, la mezcla (P4.1, con el ancho de la P4.5), el bus (P4.2) los golpes (P4.3) y los ajustes de tu voz (P4.4) y el nombre de tu referencia (P4.6; sus audios van en audios.js) el empuje de tu máster (P4.7) y las partes de tu canción (P5.1; `patron` es la que se ve) y su carácter (P5.4: el punto y cómo estaba antes) (todo solo en este dispositivo; no viaja con «Tu progreso»).
import { limpiarBus } from '../theory/buses.js'
import { limpiarCaracter } from '../theory/caracter.js'
import { limpiarPartes } from '../theory/cancionCaja.js'
import { limpiarGolpes } from '../theory/kit.js'
import { limpiarMezcla } from '../theory/mezcla.js'
import { limpiarEmpuje } from '../theory/master.js'
import { limpiarVoz } from '../theory/vozCaja.js'
import { FILAS_CAJA, PATRONES, normalizar } from '../theory/rack.js'

const CLAVE = 'teoria-musical:caja:v1'

/** { patron, bpm, swing, mezcla, bus, golpes, voz, referencia, master, partes, caracter } guardados (los ocho últimos = null si no se ha movido nada); el boom bap de la P1.1 a 90 BPM si no hay nada. */
export function leerCaja() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE))
    if (d?.patron) return { patron: normalizar(d.patron, FILAS_CAJA), bpm: Number(d.bpm) || 90, swing: Math.max(0, Math.min(1, Number(d.swing) || 0)), mezcla: limpiarMezcla(d.mezcla), bus: limpiarBus(d.bus), golpes: limpiarGolpes(d.golpes), voz: limpiarVoz(d.voz), referencia: typeof d.referencia === 'string' ? d.referencia.slice(0, 20) : null, master: limpiarEmpuje(d.master), partes: limpiarPartes(d.partes), caracter: limpiarCaracter(d.caracter) }
  } catch {
    // Sin almacenamiento: empieza con el ejemplo.
  }
  return { patron: normalizar(PATRONES.boomBap, FILAS_CAJA), bpm: 90, swing: 0, mezcla: null, bus: null, golpes: null, voz: null, referencia: null, master: null, partes: null, caracter: null }
}

export function guardarCaja(datos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos))
  } catch {
    // Sin almacenamiento (modo privado): se pierde al salir.
  }
}
