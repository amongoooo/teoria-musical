// RUEDA DE ACORDES (#/rueda; propuesta aprobada: https://claude.ai/artifact/7n9iSLJDhPpVzJS5NQ17WL): tres anillos que
// giran juntos —mayores, menores y disminuidos— y una ventana quieta que encierra los 7 acordes de la tonalidad.
// Todo se cuenta en pasos del círculo de quintas (k = 0 Do, 1 Sol… 11 Fa): un paso = 30° del disco.
import { Key, Note } from 'tonal'
import { CIRCULO, armaduraMayor, relativaMenor } from './escalas.js'
import { nombre, notaDesdeMidi } from './notas.js'

export const PASO = 30
const mod = (a, n) => ((a % n) + n) % n

/** Los tres anillos: el tipo de acorde, lo que se le añade al cifrado y los semitonos de su 3.ª y su 5.ª. */
export const ANILLOS = {
  mayor: { sufijo: '', terceras: [4, 7] },
  menor: { sufijo: 'm', terceras: [3, 7] },
  dis: { sufijo: '°', terceras: [3, 6] },
}

/** Los 7 lugares de la ventana: anillo, ángulo desde arriba, grado en la mayor (0–6) y su número en mayor y en su relativa menor. */
export const LUGARES = [
  { anillo: 'mayor', g: -30, grado: 3, mayor: 'IV', menor: 'VI' },
  { anillo: 'mayor', g: 0, grado: 0, mayor: 'I', menor: 'III' },
  { anillo: 'mayor', g: 30, grado: 4, mayor: 'V', menor: 'VII' },
  { anillo: 'menor', g: -15, grado: 1, mayor: 'ii', menor: 'iv' },
  { anillo: 'menor', g: 0, grado: 2, mayor: 'iii', menor: 'v' },
  { anillo: 'menor', g: 15, grado: 5, mayor: 'vi', menor: 'i' },
  { anillo: 'dis', g: 0, grado: 6, mayor: 'vii°', menor: 'ii°' },
]

/** Las casillas del disco: 12 mayores, 24 menores (cada una sale dos veces: es iii de una tonalidad y vi de la de antes) y 12 disminuidos. */
export const CASILLAS = CIRCULO.flatMap((_, k) => [
  { anillo: 'mayor', g: k * PASO, k, grado: 0 },
  { anillo: 'menor', g: k * PASO, k, grado: 2 },
  { anillo: 'menor', g: k * PASO + PASO / 2, k, grado: 5 },
  { anillo: 'dis', g: k * PASO, k, grado: 6 },
])

const ESCALAS = CIRCULO.map((t) => Key.majorKey(t).scale)
const signos = (n) => n.replace(/#/g, '♯').replace(/b/g, '♭')

/** La tonalidad que está en la ventana con el disco girado `ang` grados. */
export const kDe = (ang) => mod(Math.round(-ang / PASO), 12)

/** El ángulo (el más cercano a `cerca`) que pone la tonalidad k en la ventana. */
export const anguloDe = (k, cerca = 0) => -k * PASO + 360 * Math.round((cerca + k * PASO) / 360)

/** El lugar de la ventana en el que cae una casilla con la tonalidad k (o undefined si quedó fuera). */
export const lugarDe = (casilla, k) => LUGARES.find((l) => l.anillo === casilla.anillo && mod(k * PASO + l.g - casilla.g, 360) === 0)

/** La raíz de una casilla, escrita como toca: dentro de la ventana, con la ortografía de esa tonalidad (Re♯m en Fa♯, Mi♭m en Re♭). */
export function raizDe(casilla, k) {
  const l = lugarDe(casilla, k)
  return l ? ESCALAS[k][l.grado] : ESCALAS[casilla.k][casilla.grado]
}

/** El cifrado de una casilla: 'C', 'F♯m', 'B°'. */
export const cifradoDe = (casilla, k) => signos(raizDe(casilla, k)) + ANILLOS[casilla.anillo].sufijo

/** Las notas que suenan: el acorde con su raíz entre Do3 y Si3, y la raíz otra vez arriba. */
export function notasDe(casilla, k) {
  const raiz = 48 + Note.chroma(raizDe(casilla, k))
  return [0, ...ANILLOS[casilla.anillo].terceras, 12].map((s) => notaDesdeMidi(raiz + s))
}

/** Datos de la tonalidad k: su nombre, el de su pareja (la relativa) y su armadura. */
export function tonalidadRueda(k, menor) {
  const n = (m) => `${nombre(`${m ? relativaMenor(CIRCULO[k]) : CIRCULO[k]}4`, { octava: false })} ${m ? 'menor' : 'mayor'}`
  const a = armaduraMayor(CIRCULO[k])
  return { nombre: n(menor), pareja: n(!menor), armadura: a.cantidad ? `${a.cantidad}${a.signo}` : 'sin ♯ ni ♭' }
}
