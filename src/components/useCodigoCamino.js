// El CÓDIGO DE TU CAMINO de este dispositivo (progress/codigoCamino.js): lecciones terminadas, retos de ruta hechos y
// metas cumplidas —las que llegaron con otro código y las que se miden aquí (nivel del entrenador, palabras, letras)—.
import { BLOQUES } from '../content/curso.js'
import { RUTAS, claveMeta } from '../content/rutas.js'
import { ORDEN, crearCodigoCamino } from '../progress/codigoCamino.js'
import { useProgreso } from '../progress/progreso.js'
import { useMedirMetas } from './rutaModulo.js'

/** Una parada de cada meta (la misma condición en varias rutas o bloques mide lo mismo). */
const PARADA_DE_META = new Map()
for (const p of [...Object.values(RUTAS).flatMap((r) => r.paradas), ...BLOQUES.flatMap((b) => b.paradas)]) {
  if (p.tipo === 'meta' && !PARADA_DE_META.has(claveMeta(p))) PARADA_DE_META.set(claveMeta(p), p)
}

/** La práctica que mide una meta: letras (vocabulario, cuaderno), ritmo (Seguir, Eco) u oído. */
const practicaDe = (p) => (p.clave ? 'letras' : ['seguir', 'eco'].includes(p.modo) ? 'ritmo' : 'oido')

const LECCIONES = ORDEN.filter((k) => !k.includes(':'))
const METAS = ORDEN.filter((k) => k.startsWith('meta:')).map((k) => k.slice(5))
const RETOS = ORDEN.filter((k) => k.startsWith('reto:')).map((k) => k.slice(5))

/** { codigo, cuenta: { lecciones, metas, retos } } con lo de este dispositivo; se vuelve a calcular al cambiar. */
export function useCodigoCamino() {
  const progreso = useProgreso()
  const { meta } = useMedirMetas()
  const lecciones = LECCIONES.filter((id) => progreso.lecciones[id]?.completada)
  const retos = RETOS.filter((id) => progreso.retos[id]?.hecho)
  const metas = METAS.filter((k) => {
    if (progreso.metas?.[k]) return true
    const p = PARADA_DE_META.get(k)
    if (!p) return false
    const m = meta(p, practicaDe(p))
    return m.valor >= m.meta
  })
  return { codigo: crearCodigoCamino({ lecciones, metas, retos }), cuenta: { lecciones: lecciones.length, metas: metas.length, retos: retos.length } }
}
