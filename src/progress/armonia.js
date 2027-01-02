// Tu loop con séptimas de la A3.1 (R13 «Vístelo a tu gusto») su color de la A3.2 (R14) sus esperas de la A3.3 (R15) y sus voces de la A3.4 (R16), sus otros acordes (R17) y su mano (R18) de la A3.5, tu casa (R19) de la A4.1 y tu idea en tres modos de la A4.2, tu préstamo (R22) de la A4.3 y tu final (R24) de la A4.4, tu mapa (R26) de la A4.5, tu empujón (R28) de la A5.1, tu cadena (R29) de la A5.2, tu bajo (R31) de la A5.3 y tu viaje (R32) de la A5.4, cada uno aparte. SOLO en este dispositivo (localStorage).
import { limpiarCadena } from '../theory/cadenas.js'
import { limpiarMapa } from '../theory/cine.js'
import { limpiarIdea } from '../theory/colorModos.js'
import { limpiarPaso } from '../theory/dePaso.js'
import { limpiarEmpujon } from '../theory/dominantes.js'
import { limpiarViaje } from '../theory/mediantes.js'
import { limpiarColor } from '../theory/extensiones.js'
import { limpiarFinal } from '../theory/llegada.js'
import { limpiarCasa } from '../theory/modos.js'
import { limpiarPrestamo } from '../theory/prestamo.js'
import { limpiarRearmonia } from '../theory/rearmoniza.js'
import { limpiarSeptimas } from '../theory/septimas.js'
import { limpiarEspera } from '../theory/suspendidos.js'
import { limpiarToque } from '../theory/toques.js'
import { limpiarVoces } from '../theory/voces.js'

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

/** { loop, altos: [12 | 11 | 10] × 4, pos: [altura de la nota de abajo] × 4 } o null si no hay (theory/voces.js). */
export const leerVoces = () => limpiarVoces(leer().voces)
export const guardarVoces = ({ loop, altos, pos }) => guardar({ voces: { loop, altos, pos } })

/** { loop, ac: [grado 0–6] × 4 } o null si no hay (theory/rearmoniza.js). */
export const leerRearmonia = () => limpiarRearmonia(leer().rearmonia)
export const guardarRearmonia = ({ loop, ac }) => guardar({ rearmonia: { loop, ac } })

/** { genero: 'lofi' | 'soul' | 'rnb', tarde, abre } (ms) o null si no hay (theory/toques.js). */
export const leerToque = () => limpiarToque(leer().toque)
export const guardarToque = ({ genero, tarde, abre }) => guardar({ toque: { genero, tarde, abre } })

/** { casa: 0 (Do) … 6 (Si), tuya: con tu melodía de la M3.1 } o null si no hay (theory/modos.js). */
export const leerCasa = () => limpiarCasa(leer().casa)
export const guardarCasa = ({ casa, tuya }) => guardar({ casa: { casa, tuya } })

/** { modo: 'dorico' | 'lidio' | 'frigio', notas: [{ p, d, g, mia, callada? }] } o null si no hay (theory/colorModos.js). */
export const leerIdea = () => limpiarIdea(leer().idea)
export const guardarIdea = ({ modo, notas }) => guardar({ idea: { modo, notas: notas.map(({ p, d, g, callada }) => ({ p, d, g, ...(callada ? { callada } : {}) })) } })

/** { loop: 'do' | 'pop' | 'noche', baja: compás } o null si no hay (theory/prestamo.js). */
export const leerPrestamo = () => limpiarPrestamo(leer().prestamo)
export const guardarPrestamo = ({ loop, baja }) => guardar({ prestamo: { loop, baja } })

/** { loop, va: [semitonos, semitonos], deMenor, luz } o null si no hay (theory/llegada.js). */
export const leerFinal = () => limpiarFinal(leer().final)
export const guardarFinal = ({ loop, va, deMenor, luz }) => guardar({ final: { loop, va, deMenor, luz } })

/** { modos: [id] × 3, nombres: [texto] × 3 } o null si no hay (theory/cine.js). */
export const leerMapa = () => limpiarMapa(leer().mapa)
export const guardarMapa = ({ modos, nombres }) => guardar({ mapa: { modos, nombres } })

/** { loop: 'do' | 'pop' | 'noche', con: [compases con empujón] } o null si no hay (theory/dominantes.js). */
export const leerEmpujon = () => limpiarEmpujon(leer().empujon)
export const guardarEmpujon = ({ loop, con }) => guardar({ empujon: { loop, con } })

/** { casa: 'Cmaj7', fichas: ['Em7 A7', …] } o null si no hay (theory/cadenas.js). */
export const leerCadena = () => limpiarCadena(leer().cadena)
export const guardarCadena = ({ casa, fichas }) => guardar({ cadena: { casa, fichas } })

/** { loop, pasos: [null | 'arriba' | 'abajo'] × 4 } o null si no hay (theory/dePaso.js). */
export const leerPaso = () => limpiarPaso(leer().bajo)
export const guardarPaso = ({ loop, pasos }) => guardar({ bajo: { loop, pasos } })

/** { tipo: 'mayor' | 'menor', ruta: [0–11] × 4 } o null si no hay (theory/mediantes.js). */
export const leerViaje = () => limpiarViaje(leer().viaje)
export const guardarViaje = ({ tipo, ruta }) => guardar({ viaje: { tipo, ruta } })

function guardar(x) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), ...x }))
  } catch {
    // Sin almacenamiento (modo privado): vive mientras el paso esté abierto.
  }
}
