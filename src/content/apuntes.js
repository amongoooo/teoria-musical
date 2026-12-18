// APUNTES (Aprender › Apuntes; pedido del usuario, 2026-12-18; propuesta: https://claude.ai/artifact/1J3oWiHKhf6J29pzSmNsZu):
// la teoría de cada lección para releerla (su `resumen` y sus pasos de explicación) y las preguntas con BANDERA
// (progress/banderas.js). Ordenado como los módulos: área → módulo → lección (pedido del usuario).
import { getLeccion, leccionDisponible } from './index.js'
import { PREGUNTAS } from './pruebas/index.js'
import { claveBanco, claveRonda, leerClave, listaBanderas } from '../progress/banderas.js'
import { rondasDe, soloRonda } from './actividad.js'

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

/**
 * La PREGUNTA HERMANA de una bandera (el repaso de Apuntes pregunta lo mismo con otras palabras, no lo mismo):
 *   1. otra ronda del mismo paso que no sea la marcada ni la última que salió (`ultima`);
 *   2. una del banco de «¿Ya lo sabes?» de esa lección (tampoco la última);
 *   3. lo mismo, aunque sea la última que salió;
 *   4. la marcada, solo si no hay otra.
 * Una bandera del banco no es de ningún paso: busca solo en el banco. Devuelve { clave, paso, titulo, intro, misma } con `paso` listo para el componente (una ronda) o null.
 */
export function preguntaHermana(id, clave, { ultima = null, azar = Math.random } = {}) {
  const donde = leerClave(clave)
  if (!donde) return null
  const banco = PREGUNTAS[id] ?? []
  const delBanco = banco.map((_, i) => claveBanco(i))
  let paso = null
  let rondas = []
  if ('paso' in donde) {
    paso = getLeccion(id)?.pasos[donde.paso]
    if (!paso) return null
    rondas = Array.from({ length: rondasDe(paso) }, (_, r) => claveRonda(donde.paso, r))
  }
  const otras = (claves, sinUltima) => claves.filter((c) => c !== clave && (!sinUltima || c !== ultima))
  const turnos = [otras(rondas, true), otras(delBanco, true), otras(rondas, false), otras(delBanco, false), [clave]]
  const candidatas = turnos.find((t) => t.length > 0)
  const elegida = candidatas[Math.floor(azar() * candidatas.length)]
  const misma = elegida === clave
  const e = leerClave(elegida)
  if ('banco' in e) {
    if (!banco[e.banco]) return null
    const { tipo = 'elegir', ...ronda } = banco[e.banco]
    return { clave: elegida, paso: { tipo, rondas: [ronda] }, titulo: null, intro: null, misma }
  }
  return { clave: elegida, paso: soloRonda(paso, e.ronda), titulo: paso.titulo, intro: paso.intro ?? null, misma, indice: e.paso }
}

/** Cuántas preguntas trae como mucho un repaso de Apuntes (las banderas más viejas primero). */
export const MAX_REPASO = 10

/**
 * Las preguntas de un repaso de Apuntes: de todas las banderas o de una lección (`leccion`), las más viejas primero.
 * Cada una: { leccion, clave (la bandera), hermana }.
 */
export function armarRepaso({ leccion = null, datos, azar = Math.random } = {}) {
  return listaBanderas(datos)
    .filter((b) => (!leccion || b.leccion === leccion) && leccionDisponible(b.leccion))
    .map((b) => ({ leccion: b.leccion, clave: b.clave, racha: b.racha ?? 0, hermana: preguntaHermana(b.leccion, b.clave, { ultima: b.ultima, azar }) }))
    .filter((p) => p.hermana)
    .slice(0, MAX_REPASO)
}
