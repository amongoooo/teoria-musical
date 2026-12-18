// APUNTES (Aprender › Apuntes; pedido del usuario, 2026-12-18; propuesta: https://claude.ai/artifact/1J3oWiHKhf6J29pzSmNsZu):
// la teoría de cada lección para releerla (su `resumen` y sus pasos de explicación) y las preguntas con BANDERA
// (progress/banderas.js). Ordenado como los módulos: área → módulo → lección (pedido del usuario).
import { getLeccion, leccionDisponible } from './index.js'
import { PREGUNTAS } from './pruebas/index.js'
import { leerClave } from '../progress/banderas.js'

/** Pasos que se releen en los apuntes: las explicaciones y los «¿Qué se siente?», con su índice en la lección. */
export const TIPOS_EXPLICACION = new Set(['texto', 'siente'])

export function explicaciones(id) {
  const leccion = getLeccion(id)
  return (leccion?.pasos ?? []).map((paso, i) => ({ paso, i })).filter(({ paso }) => TIPOS_EXPLICACION.has(paso.tipo))
}

/** Las lecciones de un módulo que ya existen (las «Próximamente» no salen en los apuntes). */
export const leccionesConApuntes = (modulo) => modulo.lecciones.filter((l) => leccionDisponible(l.id))

/**
 * De qué pregunta es una bandera: { texto, contexto, ronda, paso } o null si ya no existe (una lección que cambió).
 * `texto` = lo que se pregunta; `contexto` = el título del paso (o «¿Ya lo sabes?» si es del banco de la prueba).
 */
export function preguntaDeBandera(id, clave) {
  const donde = leerClave(clave)
  if (!donde) return null
  if ('banco' in donde) {
    const ronda = PREGUNTAS[id]?.[donde.banco]
    return ronda ? { texto: ronda.pregunta ?? 'Pregunta de «¿Ya lo sabes?»', contexto: '¿Ya lo sabes?', ronda, paso: null } : null
  }
  const paso = getLeccion(id)?.pasos[donde.paso]
  if (!paso) return null
  const rondas = paso.rondas ?? paso.objetivo?.rondas
  const ronda = rondas?.[donde.ronda] ?? null
  const texto = ronda?.pregunta ?? ronda?.instruccion ?? paso.objetivo?.instruccion ?? paso.titulo
  return { texto, contexto: paso.titulo !== texto ? paso.titulo : null, ronda, paso }
}
