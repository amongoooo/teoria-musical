// MINI PIANO DE LA RESPUESTA (entrega 3 de Banderas y Apuntes; propuesta: https://claude.ai/artifact/1J3oWiHKhf6J29pzSmNsZu).
// Una pregunta de escalas, armaduras, relativas o acordes lleva un dato corto `piano` y de aquí salen sus notas:
//   { escala: 'E', tipo: 'minor' }            → la escala (tipo de Tonal: 'major' por defecto, 'minor', 'harmonic minor',
//                                                'melodic minor', 'major pentatonic', 'minor pentatonic'), desde la octava 4
//   { acorde: 'D4', tipo: 'menor', inversion } → el acorde (tipos de theory/acordes.js: mayor, menor, dis, aum, dom7…)
//   { notas: ['C#4'], raiz }                   → notas sueltas (p. ej. un enarmónico)
//   { de: {…}, a: {…} }                        → un CAMBIO: se ven las notas de `a`; las nuevas en oro y las de antes punteadas
// Sin `de`, las alteraciones (♯ y ♭) van en oro: es lo que hay que recordar.
import { Note } from 'tonal'
import { inversion, triada } from './acordes.js'
import { escala } from './escalas.js'

const conOctava = (n, o = 4) => (/\d/.test(n) ? n : `${n}${o}`)

/** Las notas de un dato (sin el cambio): { notas: ['E4', …], raiz: 'E4' | null, junto }. */
function notasDe(dato) {
  if (dato.escala) {
    const notas = escala(conOctava(dato.escala), dato.tipo ?? 'major').slice(0, -1) // sin repetir la tónica arriba
    return { notas, raiz: notas[0], junto: false, clase: 'escala' }
  }
  if (dato.acorde) {
    const fundamental = triada(conOctava(dato.acorde), dato.tipo ?? 'mayor')
    const notas = dato.inversion ? inversion(fundamental, dato.inversion) : fundamental
    return { notas, raiz: fundamental[0], junto: true, clase: 'acorde' }
  }
  if (dato.notas) return { notas: dato.notas.map((n) => conOctava(n)), raiz: dato.raiz ? conOctava(dato.raiz) : null, junto: false, clase: 'notas' }
  throw new Error(`Dato de piano sin escala, acorde ni notas: ${JSON.stringify(dato)}`)
}

const midiDe = (n) => Note.midi(n)
const clase = (m) => ((m % 12) + 12) % 12
const alterada = (n) => /[#b]/.test(Note.pitchClass(n))

/**
 * Lo que dibuja el mini piano: { notas (con octava, en orden), midis, raiz (midi o null), oro (midis), antes (midis),
 * junto (acorde: suenan a la vez al final), clase ('escala' | 'acorde' | 'notas'), desde y hasta (midis del teclado:
 * unas dos octavas centradas en las notas, de blanca a blanca) }.
 */
export function notasPiano(piano) {
  const cambio = Boolean(piano.de && piano.a)
  const ahora = notasDe(cambio ? piano.a : piano)
  const midis = ahora.notas.map(midiDe)
  let oro
  let antes = []
  if (cambio) {
    const previo = notasDe(piano.de)
    const clasesAntes = new Set(previo.notas.map((n) => clase(midiDe(n))))
    const clasesAhora = new Set(midis.map(clase))
    oro = midis.filter((m) => !clasesAntes.has(clase(m)))
    antes = previo.notas.map(midiDe).filter((m) => !clasesAhora.has(clase(m)))
  } else {
    oro = ahora.notas.filter(alterada).map(midiDe)
  }
  // El teclado: unas dos octavas CENTRADAS en las notas (con aire a los lados), de una blanca a otra.
  const todas = [...midis, ...antes]
  const lo = Math.min(...todas)
  const hi = Math.max(...todas)
  const ancho = Math.max(23, hi - lo + 4)
  let desde = Math.round((lo + hi) / 2 - ancho / 2)
  if (esNegra(desde)) desde--
  let hasta = desde + ancho
  if (esNegra(hasta)) hasta++
  return {
    notas: ahora.notas,
    midis,
    raiz: ahora.raiz ? midiDe(ahora.raiz) : null,
    oro,
    antes,
    junto: ahora.junto,
    clase: ahora.clase,
    cambio,
    desde,
    hasta,
  }
}

/** ¿Es negra la tecla? */
export const esNegra = (m) => [1, 3, 6, 8, 10].includes(clase(m))
