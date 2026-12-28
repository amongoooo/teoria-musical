// EL ARCO DE UNA CANCIÓN (P5.2): cada parte lleva una altura del 1 (casi nada) al 5 (todo); juntas dibujan la línea. Las cuentas de «El arco» (S62)
// y «El salto» (S63). Qué suena en cada altura, en theory/partes.js. Sin dependencias del navegador.
import { MITAD, NIVELES_ALTURA } from './partes.js'

export { MITAD, NIVELES_ALTURA, saltoDb } from './partes.js'

/** '13524' → [1, 3, 5, 2, 4] (una lista se queda igual). */
export const alturas = (x) => (typeof x === 'string' ? [...x].map(Number) : x)
export const entre = (v, a, b) => Math.max(a, Math.min(b, v))
const enAltura = (v) => entre(Math.round(v), 1, NIVELES_ALTURA)

/** Pone una altura en la columna `c`. */
export const poner = (altos, c, v) => altos.map((a, i) => (i === c ? enAltura(v) : a))

/**
 * El pedazo i de un arco, para audio/partes.js: un compás. `es` = la parte de cada columna; `compases` = cuántos suenan de cada una (1 o 2).
 * null al final.
 */
export function pedazoArco(es, altos, i, compases = MITAD) {
  const c = Math.floor(i / compases)
  return c < es.length ? { id: es[c], alto: altos[c], compas: i % compases, compases: 1 } : null
}

/** De oído: las columnas que están a más de un escalón, o que no suben donde sube o no bajan donde baja. */
export function noVan(altos, es) {
  return es.flatMap((a, c) => {
    const va = c ? Math.sign(a - es[c - 1]) : 0
    return Math.abs(altos[c] - a) > 1 || (va && Math.sign(altos[c] - altos[c - 1]) !== va) ? [c] : []
  })
}

/** Lo que baja, como mínimo, justo antes de la cima. */
export const BAJA = 2
/** Que el último coro sea la cima: { que: 'igual' | 'salto', cols } (las columnas que estorban) o null. */
export function fallaCima(es, altos) {
  const cima = es.lastIndexOf('C')
  const cols = altos.flatMap((a, c) => (c !== cima && a >= altos[cima] ? [c] : []))
  if (cols.length) return { que: 'igual', cols }
  return altos[cima] - altos[cima - 1] < BAJA ? { que: 'salto', cols: [cima - 1] } : null
}

/** Cómo termina tu canción, y qué le falta a la línea para terminar así (texto o null). */
export const FINALES = [
  { id: 'todo', nombre: 'Con todo', va: (l) => l.at(-1) >= 4, falta: 'Sube la última' },
  { id: 'calma', nombre: 'En calma', va: (l) => l.at(-1) <= 2, falta: 'Baja la última' },
  { id: 'ganas', nombre: 'De golpe', va: (l) => l.at(-1) > l.at(-2), falta: 'Que la última suba y se corte ahí' },
]
export function faltaTuyo(altos, final) {
  if (new Set(altos).size < 3) return 'Todavía es casi una recta: mueve más partes'
  const f = FINALES.find((x) => x.id === final)
  if (!f) return '¿Cómo quieres que termine?'
  return f.va(altos) ? null : f.falta
}

/** Un arco guardado: { altos, final }, o null si no es de `n` partes o viene roto. */
export function limpiarArco(x, n) {
  const altos = x?.altos
  if (!Array.isArray(altos) || altos.length !== n || !altos.every((a) => Number.isInteger(a) && a >= 1 && a <= NIVELES_ALTURA)) return null
  return { altos, final: FINALES.some((f) => f.id === x.final) ? x.final : null }
}

/** El salto: lo que va antes del coro (`alto` 1–4) y los tiempos de silencio (`hueco`). */
export const HUECO = 4
export const enSalto = ({ alto, hueco }) => ({ alto: entre(Math.round(alto), 1, NIVELES_ALTURA - 1), hueco: entre(Math.round(hueco), 0, HUECO) })
/** El pedazo i del bucle: lo de antes (dos compases, con su silencio) y el coro, siempre igual. */
export const pedazoSalto = ({ alto, hueco }, i) => (i % 2 ? { id: 'C', alto: NIVELES_ALTURA, compas: 0, compases: MITAD } : { id: 'R', alto, hueco, compas: 0, compases: MITAD })
/** De oído: null, o { que: 'hueco' | 'alto', mas } (`mas` = al tuyo le sobra). La altura, a un escalón. */
export function fallaSalto(x, es) {
  if (x.hueco !== es.hueco) return { que: 'hueco', mas: x.hueco > es.hueco }
  return Math.abs(x.alto - es.alto) > 1 ? { que: 'alto', mas: x.alto > es.alto } : null
}

/** Cuatro arcos con las mismas seis partes. */
export const PARTES_ARCO = [...'VRCVPC']
export const ARCOS = {
  sube: { nombre: 'Sube todo el tiempo', altos: '112345', texto: 'Empieza casi sola y cada parte le gana a la anterior.' },
  olas: { nombre: 'Va en olas', altos: '135135', texto: 'Crece, se vacía y vuelve a crecer. La de casi todo el pop.' },
  cima: { nombre: 'Una sola cima', altos: '135421', texto: 'Llega arriba a la mitad y regresa a donde empezó.' },
  baja: { nombre: 'Se va apagando', altos: '554321', texto: 'Empieza con todo y termina casi en silencio.' },
}
export const conPartes = (es, altos, compases = MITAD) => alturas(altos).map((a, c) => [es[c], compases, a])
