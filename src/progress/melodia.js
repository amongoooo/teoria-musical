// «La tuya» de la M3.1 (R4) y «Tu línea» de la M3.2 (R5): cuatro acordes y tu melodía encima. SOLO en este dispositivo (localStorage).
// La de la M3.2 va aparte (`linea`): seguirla no borra la de antes. «Tu motivo» de la M3.3 (`motivo`) y tu pregunta con su respuesta de la M3.4 (`frase`) y tu hook de la M3.5 (`hook`), también.
import { N_FILAS } from '../theory/contorno.js'
import { limpiarFrase } from '../theory/frases.js'
import { limpiarHook } from '../theory/hook.js'
import { limpiarMotivo } from '../theory/motivo.js'
import { limpiarMelodia } from '../theory/sobreAcorde.js'

const CLAVE = 'teoria-musical:melodia:v1'

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? 'null') ?? {}
  } catch {
    return {}
  }
}
function guardar(x) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), ...x }))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras el paso esté abierto.
  }
}
const sola = ({ acordes, notas }) => ({ acordes, notas: notas.map(({ p, d, g, callada }) => ({ p, d, g, ...(callada ? { callada } : {}) })) })

/** { acordes: ['Am', …], notas: [{ p, d, g, mia, callada? }] } o null si no hay. */
export const leerMelodia = () => limpiarMelodia(leer())
export const guardarMelodia = (x) => guardar(sola(x))

export const leerLinea = () => limpiarMelodia(leer().linea, N_FILAS)
export const guardarLinea = (x) => guardar({ linea: sola(x) })

/** { idea: [[p, d, e]], veces: [{ f, p }] | null } o null si no hay (theory/motivo.js). */
export const leerMotivo = () => limpiarMotivo(leer().motivo)
/** Otra idea se queda con las mismas cuatro veces si caben (`limpiarMotivo`). */
export const guardarMotivo = (x) => guardar({ motivo: { ...leer().motivo, ...x } })

/** { frases: [pregunta, respuesta], ac: [último acorde de cada una] } o null si no hay (theory/frases.js). */
export const leerFrase = () => limpiarFrase(leer().frase)
export const guardarFrase = (frase) => guardar({ frase })

/** { notas: [[p, d, e]], callan: [índices], letra } o null si no hay (theory/hook.js). */
export const leerHook = () => limpiarHook(leer().hook)
export const guardarHook = (hook) => guardar({ hook })
