// Caja de ritmos (#/caja): recuerda el patrón, el tempo, el swing, la mezcla (P4.1, con el ancho de la P4.5), el bus (P4.2) los golpes (P4.3) y los ajustes de tu voz (P4.4) y el nombre de tu referencia (P4.6; sus audios van en audios.js) el empuje de tu máster (P4.7) y las partes de tu canción (P5.1; `patron` es la que se ve) y su carácter (P5.4: el punto y cómo estaba antes) y, en la P5.5, hasta seis canciones con nombre y sus notas (todo solo en este dispositivo; no viaja con «Tu progreso»).
import { limpiarBus } from '../theory/buses.js'
import { limpiarCaracter } from '../theory/caracter.js'
import { LARGO_NOMBRE, MAX_CANCIONES, limpiarNotas } from '../theory/cancionesCaja.js'
import { limpiarPartes } from '../theory/cancionCaja.js'
import { limpiarGolpes } from '../theory/kit.js'
import { limpiarMezcla } from '../theory/mezcla.js'
import { limpiarEmpuje } from '../theory/master.js'
import { limpiarVoz } from '../theory/vozCaja.js'
import { FILAS_CAJA, PATRONES, normalizar } from '../theory/rack.js'

const CLAVE = 'teoria-musical:caja:v1'

const CANCIONES = 'teoria-musical:canciones:v1'

const audio = (x) => (typeof x === 'string' && x.startsWith('caja-') ? x : null)
/** Una canción guardada, revisada (null si no lo es). `id` y `nombre` = null si aún no la guardas en «Tus canciones». */
function limpiar(d) {
  if (!d?.patron) return null
  const suya = typeof d.id === 'string' && d.id
  return {
    id: suya || null,
    nombre: suya ? String(d.nombre || 'Canción').slice(0, LARGO_NOMBRE) : null,
    patron: normalizar(d.patron, FILAS_CAJA),
    bpm: Number(d.bpm) || 90,
    swing: Math.max(0, Math.min(1, Number(d.swing) || 0)),
    mezcla: limpiarMezcla(d.mezcla),
    bus: limpiarBus(d.bus),
    golpes: limpiarGolpes(d.golpes),
    voz: limpiarVoz(d.voz),
    referencia: typeof d.referencia === 'string' ? d.referencia.slice(0, 20) : null,
    referenciaAudio: audio(d.referenciaAudio),
    master: limpiarEmpuje(d.master),
    partes: limpiarPartes(d.partes),
    caracter: limpiarCaracter(d.caracter),
    notas: limpiarNotas(d.notas),
  }
}

const leer = (clave) => {
  try {
    return JSON.parse(localStorage.getItem(clave))
  } catch {
    return null // Sin almacenamiento, o roto.
  }
}
const guardar = (clave, x) => {
  try {
    localStorage.setItem(clave, JSON.stringify(x))
  } catch {
    // Sin almacenamiento (modo privado): se pierde al salir.
  }
}

/** La canción de ahora; el boom bap de la P1.1 a 90 BPM si no hay nada. */
export const leerCaja = () => limpiar(leer(CLAVE)) ?? limpiar({ patron: PATRONES.boomBap, bpm: 90 })
export const guardarCaja = (datos) => guardar(CLAVE, datos)

/** Tus canciones guardadas. La de ahora puede ir atrasada aquí: la buena es la de `leerCaja` (theory/cancionesCaja.js → `con`). */
export function leerCanciones() {
  const l = leer(CANCIONES)
  return (Array.isArray(l) ? l : []).map(limpiar).filter((c) => c?.id).slice(0, MAX_CANCIONES)
}
export const guardarCanciones = (mias) => guardar(CANCIONES, mias)
