// POR DÓNDE SIGUE CADA QUIEN (pedido del usuario, 2026-12-29): con lo último que hizo, a dónde lo manda Inicio; y si ya lo terminó, qué sigue.
// Sin navegador (se prueba en node).
import { MODULOS_POR_AREA, estadoLeccion, getModulo, leccionDisponible, moduloDeLeccion } from './index.js'
import { BLOQUES } from './curso.js'
import { ORDEN_RUTAS, RUTAS, rutaDisponible } from './rutas.js'

/** Las lecciones de un módulo que ya existen, y la que sigue (o null si ya las hizo todas). */
export function avanceModulo(m, progreso) {
  const hay = m.lecciones.filter((l) => leccionDisponible(l.id))
  return { hechas: hay.filter((l) => progreso.lecciones[l.id]?.completada).length, total: hay.length, sigue: hay.find((l) => estadoLeccion(l.id, progreso) !== 'hecha') ?? null }
}

/** Los demás de una lista, empezando por el que va después de `id` y dando la vuelta. */
const despuesDe = (lista, i) => [...lista.slice(i + 1), ...lista.slice(0, i)]

/** El módulo al que le falta algo después de `numero`: primero los que siguen en su área; luego, los de las demás. */
export function moduloQueSigue(numero, progreso) {
  const i = MODULOS_POR_AREA.findIndex((m) => m.numero === Number(numero))
  const falta = despuesDe(MODULOS_POR_AREA, i).filter((m) => avanceModulo(m, progreso).sigue)
  const suya = MODULOS_POR_AREA[i]?.area
  return falta.find((m) => m.area === suya) ?? falta[0] ?? null
}

const DEL_CURSO = new Set(BLOQUES.flatMap((b) => b.paradas).filter((p) => p.tipo === 'leccion').map((p) => p.id))

/**
 * Sin nada guardado (quien ya usaba la app): se adivina con su lección más reciente. Si es del Curso completo, el curso; si no, su módulo.
 * Una a medias cuenta como la más reciente.
 */
export function adivinarCamino(progreso) {
  const suyas = Object.entries(progreso.lecciones).filter(([id, l]) => leccionDisponible(id) && !l.otroDispositivo && (l.completada || l.paso > 0))
  const clave = ([, l]) => (l.completada ? (l.fecha ?? '') : '9999')
  // Del mismo día, la última que se agregó.
  const ultima = suyas.reduce((a, b) => (a && clave(a) > clave(b) ? a : b), null)
  if (!ultima || DEL_CURSO.has(ultima[0])) return { tipo: 'curso', id: null }
  return { tipo: 'modulo', id: moduloDeLeccion(ultima[0])?.numero ?? null }
}

/**
 * A dónde va Inicio: { camino, termino }. `termino` = el camino que ya acabó, si por eso se recomienda otro. `acabada(id)` = si a una ruta ya no le
 * falta nada; `cursoAcabado`, lo mismo del curso.
 */
export function caminoQueSigue(ultimo, progreso, { acabada, cursoAcabado }) {
  const inicio = ultimo ?? adivinarCamino(progreso)
  const curso = { tipo: 'curso', id: null }
  if (inicio.tipo === 'modulo') {
    const m = getModulo(inicio.id)
    if (!m) return { camino: curso }
    if (avanceModulo(m, progreso).sigue) return { camino: inicio }
    const otro = moduloQueSigue(m.numero, progreso)
    return otro ? { camino: { tipo: 'modulo', id: otro.numero }, termino: inicio } : { camino: inicio, termino: inicio }
  }
  const [primero] = MODULOS_POR_AREA.filter((m) => avanceModulo(m, progreso).sigue)
  const unModulo = primero ? { tipo: 'modulo', id: primero.numero } : null
  if (inicio.tipo === 'ruta') {
    if (!rutaDisponible(RUTAS[inicio.id])) return { camino: curso }
    if (!acabada(inicio.id)) return { camino: inicio }
    const otra = despuesDe(ORDEN_RUTAS, ORDEN_RUTAS.indexOf(inicio.id)).find((id) => rutaDisponible(RUTAS[id]) && !acabada(id))
    return { camino: otra ? { tipo: 'ruta', id: otra } : (unModulo ?? inicio), termino: inicio }
  }
  return cursoAcabado ? { camino: unModulo ?? curso, termino: curso } : { camino: curso }
}
