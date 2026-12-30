// LOS VAIVENES DE LOS MODOS EN EL CÍRCULO (A4.2, https://claude.ai/artifact/5Lof34vFV2nFxzGr2b7u8e): cuatro plantillas de la barra de acordes en cualquier casa.
// Un modo se trata como una tonalidad más: la de su mayor (las mismas notas), con otra casa. Así séptimas, novenas, voces, melodía y «Llevar a…» sirven igual.
import { Note } from 'tonal'
import { COLORES, escalaDe } from './colorModos.js'
import { CIRCULO, armaduraMayor } from './escalas.js'
import { N_FILAS } from './contorno.js'
import { MODOS, casaDe, escalaModo, mayorDe, nombreModo } from './modos.js'
import { acordesDeTonalidad, romanoEn } from './progresion.js'

/** De los menores a los mayores, como en la lección. */
export const VAIVENES = ['dorico', 'frigio', 'lidio', 'mixolidio']

/**
 * El modo `id` con su casa en `tonica`, con la forma de `tonalidad()` de CirculoNodos y además:
 *  - modo · esc: sus siete semitonos (los usa progresion.js) · mayor: la que tiene sus notas
 *  - casa y color: el escalón de esa mayor donde viven su casa y su nota del color
 */
export function enCasaDe(tonica, id) {
  const { i, g, base } = COLORES[id]
  const mayor = mayorDe(CIRCULO.find((n) => Note.chroma(n) === Note.chroma(tonica)), i)
  return {
    id: `${mayor}:${id}`,
    modo: id,
    nombre: nombreModo(mayor, i),
    tonica: casaDe(mayor, i),
    menor: base === 'menor',
    esc: escalaDe(id),
    mayor,
    casa: i,
    color: (i + g) % 7,
    notas: escalaModo(mayor, i).slice(0, 7).map(Note.pitchClass),
    armadura: armaduraMayor(mayor),
  }
}
/** Sus dos acordes, y cómo se leen: 'i–IV'. */
export const acordesVaiven = (m) => [0, COLORES[m.modo].otro].map((k) => acordesDeTonalidad(m)[k])
export const numerosVaiven = (id) => {
  const m = enCasaDe('C', id)
  return acordesVaiven(m).map((a) => romanoEn(a, m).romano).join('–')
}
export const nombreCorto = (id) => MODOS[COLORES[id].i].nombre

/** El escalón de la mayor donde vive la casa. */
export const casaEn = ({ casa, menor }) => casa ?? (menor ? 5 : 0)
/** Tu melodía cuando la casa pasa de un escalón a otro: cada nota conserva su lugar desde la casa. Lo que se sale del dibujo cambia de octava. */
export function mudarMelodia(melodia, de, a) {
  if (de === a) return melodia
  const cabe = (g) => g >= 0 && g < N_FILAS
  const fuera = (d) => melodia.filter((g) => g !== null && !cabe(g + d)).length
  const d = [a - de, a - de - 7, a - de + 7].reduce((x, y) => (fuera(y) < fuera(x) ? y : x))
  return melodia.map((g) => (g === null ? null : [g + d, g + d - 7, g + d + 7, g + d - 14, g + d + 14].find(cabe)))
}
