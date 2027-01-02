// PRUEBA RÁPIDA «¿Ya lo sabes?» (pedido del usuario; plan aprobado: https://claude.ai/artifact/Hn3bNT88iiZFcRiBGj1Bct).
// Una pregunta por lección: las que aciertas se pueden SALTAR (cuentan como hechas; ver progress/progreso.js →
// `saltarLecciones`). Se abre al tocar el cuadrito de un módulo o de una ruta (components/HojaEntrada.jsx):
//   #/prueba/modulo/3                → las lecciones del módulo 3
//   #/prueba/ruta/acordes/triadas    → las lecciones del tramo «Tríadas» (vuelve a la ruta de acordes)
//   #/prueba/leccion/4.1             → lo que pide la 4.1 (sus prerrequisitos de content/catalogo.js; vuelve a la 4.1)
// Las preguntas: 3 por lección en los bancos de esta carpeta (modulo-N.js, letras.js); cada prueba toma una al azar.
// Una lección nueva trae sus 3 preguntas: añádelas al banco de su módulo (si no tiene, la prueba no la incluye).
import { acentoLeccion, codigoLeccion, getLeccion, getModulo, leccionDisponible, nombreModulo } from '../index.js'
import { infoLeccion } from '../catalogo.js'
import { RUTAS, TRAMOS } from '../rutas.js'
import { rutas } from '../../router.js'
import letras from './letras.js'
import modulo1 from './modulo-1.js'
import modulo2 from './modulo-2.js'
import modulo3 from './modulo-3.js'
import modulo4 from './modulo-4.js'
import modulo5 from './modulo-5.js'
import modulo6 from './modulo-6.js'
import modulo7 from './modulo-7.js'
import modulo8 from './modulo-8.js'
import modulo9 from './modulo-9.js'
import modulo10 from './modulo-10.js'
import modulo12 from './modulo-12.js'
import modulo13 from './modulo-13.js'
import modulo14 from './modulo-14.js'
import modulo15 from './modulo-15.js'
import { ponerPianos } from '../pianosRespuesta.js'

/** id de lección → sus preguntas (rondas de `elegir`, o de `circulo` con `tipo: 'circulo'`). */
export const PREGUNTAS = { ...modulo1, ...modulo2, ...modulo3, ...modulo4, ...modulo5, ...modulo6, ...modulo7, ...modulo8, ...modulo9, ...modulo10, ...modulo12, ...modulo13, ...modulo14, ...modulo15, ...letras }
// El mini piano de la respuesta (content/pianosRespuesta.js): las preguntas del banco que lo llevan.
ponerPianos({ banco: PREGUNTAS })

/** ¿Esta lección entra en las pruebas? (existe y tiene preguntas). */
const conPreguntas = (id) => leccionDisponible(id) && PREGUNTAS[id]?.length > 0

/**
 * Lo que mide una prueba según su id ('modulo/3' o 'ruta/acordes/triadas'): { id, clave, etiqueta, titulo,
 * acento, volver, lecciones: [ids] } o null si no existe. `clave` = dónde se guarda su último resultado.
 */
export function datosPrueba(id) {
  const [tipo, a, b] = String(id).split('/')
  if (tipo === 'modulo') {
    const m = getModulo(a)
    if (!m) return null
    return {
      id,
      clave: `M${m.numero}`,
      etiqueta: nombreModulo(m),
      titulo: m.titulo,
      acento: m.acento,
      volver: rutas.modulo(m.numero),
      lecciones: m.lecciones.map((l) => l.id).filter(conPreguntas),
    }
  }
  if (tipo === 'ruta') {
    const ruta = RUTAS[a]
    const tramo = TRAMOS[b]
    const n = ruta?.tramos.indexOf(b) ?? -1
    if (!tramo || n < 0) return null
    return {
      id,
      clave: `T-${b}`,
      etiqueta: ruta.tramos.length > 1 ? `Tramo ${n + 1} · ${ruta.titulo}` : ruta.titulo,
      titulo: tramo.titulo,
      acento: ruta.acento, // el tramo toma el color de la ruta
      volver: rutas.ruta(ruta.id),
      lecciones: tramo.paradas.filter((p) => p.tipo === 'leccion').map((p) => p.id).filter(conPreguntas),
    }
  }
  if (tipo === 'leccion') {
    const leccion = getLeccion(a)
    if (!leccion) return null
    return {
      id,
      clave: `L-${leccion.id}`,
      etiqueta: `Antes de la ${codigoLeccion(leccion.id)}`,
      titulo: leccion.titulo,
      acento: acentoLeccion(leccion.id),
      volver: rutas.leccion(leccion.id),
      lecciones: (infoLeccion(leccion.id)?.requiere ?? []).filter(conPreguntas),
    }
  }
  return null
}

/** Las lecciones de la prueba que aún no están hechas (las únicas que pregunta). */
export const pendientes = (prueba, progreso) => (prueba?.lecciones ?? []).filter((id) => !progreso.lecciones[id]?.completada)

/** id de la prueba de un módulo, de un tramo de una ruta o de lo que pide una lección. */
export const pruebaModulo = (numero) => `modulo/${numero}`
export const pruebaRequisitos = (leccion) => `leccion/${leccion}`
export const pruebaTramo = (ruta, tramo) => `ruta/${ruta}/${tramo}`

/**
 * Las preguntas de una prueba: una al azar de cada lección pendiente, en el orden del curso.
 * Cada una: { leccion, paso } con `paso` listo para el componente de su tipo (una sola ronda).
 */
export function armarPreguntas(prueba, progreso, azar = Math.random) {
  return pendientes(prueba, progreso).map((id) => {
    const banco = PREGUNTAS[id]
    const i = Math.floor(azar() * banco.length)
    const { tipo = 'elegir', ...ronda } = banco[i]
    return { leccion: id, banco: i, paso: { tipo, rondas: [ronda] } }
  })
}
