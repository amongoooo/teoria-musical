// LA MELODÍA SOBRE TUS ACORDES (Círculo de quintas, M3.2): un punto por tiempo, en escalones de la tonalidad mayor (o de la relativa mayor, que
// tiene las mismas notas). `null` = silencio. No se guarda, como los acordes de la barra.
import { N_FILAS } from './contorno.js'
import { midi, nombre } from './notas.js'
import { enTono } from './sobreAcorde.js'

export const TIEMPOS = 4
/** Los compases que se ven a la vez: una fila de la barra de acordes. */
export const VISTA = 4
export const sinMelodia = () => Array(16 * TIEMPOS).fill(null)

/** Do mayor empieza en Do4; las tónicas de La hacia arriba, una octava abajo, para que ninguna quede chillona. */
const desde = (mayor) => (midi(`${mayor}4`) > 68 ? `${mayor}3` : `${mayor}4`)
export const notaDe = (mayor, g) => enTono(desde(mayor), g)

/** Las filas del dibujo en una tonalidad: su nombre y si es la casa. */
export function filasDe({ mayor, menor }) {
  const filas = Array.from({ length: N_FILAS }, (_, g) => ({ nombre: nombre(notaDe(mayor, g), { octava: false }), casa: g % 7 === (menor ? 5 : 0) }))
  return (g) => filas[g]
}
