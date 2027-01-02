// LA MELODÍA SOBRE TUS ACORDES (Círculo de quintas, M3.2): un punto por tiempo, en escalones de la tonalidad mayor (o de la relativa mayor, que
// tiene las mismas notas). `null` = silencio. No se guarda, como los acordes de la barra.
import { N_FILAS } from './contorno.js'
import { midi, nombre } from './notas.js'
import { notasDeCifrado } from './progresion.js'
import { enTono } from './sobreAcorde.js'

export const TIEMPOS = 4
/** Los compases que se ven a la vez: una fila de la barra de acordes. */
export const VISTA = 4
export const sinMelodia = () => Array(16 * TIEMPOS).fill(null)

/** Do mayor empieza en Do4; las tónicas de La hacia arriba, una octava abajo, para que ninguna quede chillona. */
const desde = (mayor) => (midi(`${mayor}4`) > 68 ? `${mayor}3` : `${mayor}4`)
export const notaDe = (mayor, g) => enTono(desde(mayor), g)

/** Las filas del dibujo en una tonalidad: su nombre y si es la casa; en un modo (vaivenCirculo.js), también si es la nota del color. */
export function filasDe({ mayor, menor, casa = menor ? 5 : 0, color }) {
  const filas = Array.from({ length: N_FILAS }, (_, g) => ({ nombre: nombre(notaDe(mayor, g), { octava: false }), casa: g % 7 === casa, color: g % 7 === color }))
  return (g) => filas[g]
}

/**
 * CONTESTAR (M3.4): copia cuatro compases en los cuatro que siguen y les cambia el final. La última nota va a la tónica si está en su acorde;
 * si no, a la más cercana de ese acorde. Si la pregunta ya terminaba ahí, cambia la de antes, para que no sea la misma.
 *  - t: { mayor, menor, casa? } de los acordes · n: compases a la vista · desde: el primer compás de la pregunta (0 u 8) · suenan: los acordes que se oyen, si una capa cambia los escritos
 * Con solo cuatro compases crece a ocho; si la respuesta no tiene acordes, repite los de la pregunta. Devuelve { melodia, acordes, n }, o null si no hay qué contestar.
 */
export function contestar({ melodia, acordes, n, desde = 0, suenan = acordes }, { mayor, menor, casa = menor ? 5 : 0 }) {
  const largo = VISTA * TIEMPOS
  const [a, b] = [desde * TIEMPOS, desde * TIEMPOS + largo]
  const copia = melodia.slice(a, b)
  const ultima = copia.findLastIndex((g) => g !== null)
  if (ultima < 0) return null
  const medio = desde + VISTA
  const repite = n <= medio || !suenan.slice(medio, medio + VISTA).some(Boolean)
  const nuevos = repite ? acordes.map((x, c) => (c >= medio && c < medio + VISTA ? acordes[c - VISTA] : x)) : acordes

  // El acorde que suena bajo la última nota: el de su compás, o el último que hubo antes.
  const debajo = notasDeCifrado(suenan.slice(repite ? desde : medio).slice(0, Math.floor(ultima / TIEMPOS) + 1).findLast(Boolean) ?? '')
  const suyas = debajo?.notas.map((x) => midi(x) % 12)
  const filas = Array.from({ length: N_FILAS }, (_, g) => g)
  const casas = filas.filter((g) => g % 7 === casa)
  const del = filas.filter((g) => suyas?.includes(midi(notaDe(mayor, g)) % 12))
  const sirven = !del.length || casas.some((g) => del.includes(g)) ? casas : del
  const cerca = (lista, x) => lista.reduce((m, g) => (Math.abs(g - x) < Math.abs(m - x) ? g : m))
  const fin = cerca(sirven, copia[ultima])
  if (fin === copia[ultima]) {
    const antes = copia.slice(0, ultima).findLastIndex((g) => g !== null)
    // Llega por paso, desde el otro lado; en la orilla del dibujo, desde dos escalones.
    if (antes >= 0) copia[antes] = [fin - 1, fin + 1, fin + 2, fin - 2].find((g) => filas.includes(g) && g !== copia[antes])
  }
  copia[ultima] = fin
  return { melodia: [...melodia.slice(0, b), ...copia, ...melodia.slice(b + largo)], acordes: nuevos, n: Math.max(n, medio + VISTA) }
}
