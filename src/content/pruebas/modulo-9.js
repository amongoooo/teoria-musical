// Prueba rápida: preguntas del Módulo 9 (Armonía 5). Ver index.js de esta carpeta.
import { suenaAcordes, suenaCamino } from '../../theory/dePaso.js'
import { suenaCadena } from '../../theory/cadenas.js'
import { suenaEmpujon } from '../../theory/dominantes.js'

export default {
  '9.1': [
    {
      pregunta: 'En Do mayor, ¿qué acorde es **V7/V**?',
      opciones: ['D7', 'G7', 'A7', 'E7'],
      correcta: 0,
      explicacion: 'Es el V7 del acorde **V**. El V de Do es G, y el V7 de Sol es **D7**.',
    },
    {
      pregunta: 'Un compás trae un **empujón**. ¿A qué acorde llega?',
      sonidos: [suenaEmpujon(['C', 'F', ['Em', 'E7'], 'Am'])],
      opciones: ['F', 'Em', 'Am'],
      correcta: 2,
      explicacion: 'Em se vuelve **E7** medio compás y empuja a **Am**: Sol♯ sube a La.',
    },
    {
      pregunta: '¿Qué nota de **Dm7** mueves para que empuje a **G**?',
      opciones: ['Fa a Fa♯', 'Re a Re♯', 'La a La♭', 'Do a Do♯'],
      correcta: 0,
      explicacion: 'Con **Fa♯** ya es D7, y Fa♯ está medio tono abajo de Sol.',
    },
  ],
  '9.2': [
    {
      pregunta: '¿Qué sigue en la cadena **Am7 – D7 – …**?',
      opciones: ['Gm7 – C7', 'Em7 – A7', 'Dm7 – G7', 'Fm7 – B♭7'],
      correcta: 0,
      explicacion: 'D7 quiere ir a **Sol**, y ahí empieza Gm7 – C7.',
    },
    {
      pregunta: '¿En cuál la casa se vuelve **menor y sigue**?',
      sonidos: [suenaCadena(['Dm7 G7', 'Cm7 F7']), suenaCadena(['Dm7 G7', 'Cmaj7']), suenaCadena(['Dm7 G7', 'Am7'])],
      correcta: 0,
      mezclar: true,
      explicacion: 'Llegó **Cm7** en lugar de Cmaj7, y se fue con F7.',
    },
    {
      pregunta: 'En una cadena de ii–V, ¿qué hacen la 3.ª y la 7.ª de cada acorde?',
      opciones: ['Bajan poco a poco', 'Suben poco a poco', 'Saltan una quinta', 'Nunca se mueven'],
      correcta: 0,
      explicacion: 'Cada voz se queda o baja un tono o menos: por eso suena tan **suave**.',
    },
  ],
  '9.3': [
    {
      pregunta: '¿Cuál es el **doble** de G7 (su sustituto tritonal)?',
      opciones: ['D♭7', 'D7', 'C7', 'A♭7'],
      correcta: 0,
      explicacion: 'Está a tres tonos y lleva las mismas **Si y Fa**.',
    },
    {
      pregunta: '¿Cómo llegó al último acorde?',
      sonidos: [suenaCamino(['C', 'C♯°7', 'Dm'])],
      opciones: ['Con un °7, desde abajo', 'Con un 7, desde arriba', 'Con su V7'],
      correcta: 0,
      explicacion: 'C – **C♯°7** – Dm: el bajo sube Do, Do♯, Re.',
    },
    {
      pregunta: '¿Cuántos acordes **°7** de verdad distintos hay?',
      opciones: ['3', '4', '7', '12'],
      correcta: 0,
      explicacion: 'Cada uno tiene **cuatro nombres**: 12 entre 4 son 3.',
    },
  ],
  '9.4': [
    {
      pregunta: '¿Cuál es una **mediante cromática** de C?',
      opciones: ['A♭', 'F', 'Am', 'B♭'],
      correcta: 0,
      explicacion: 'Es mayor como C, está a 4 semitonos y **Do** se queda. Am es de casa, y B♭ no comparte ninguna.',
    },
    {
      pregunta: 'De C saltó y regresó. ¿Cuántas notas se quedaron?',
      sonidos: [suenaAcordes('C', 'E♭m', 'C')],
      opciones: ['Dos', 'Una', 'Ninguna'],
      correcta: 2,
      explicacion: 'Fue **E♭m**: se mueven las tres, por eso suena a otro mundo.',
      piano: { de: { acorde: 'C4', tipo: 'mayor' }, a: { acorde: 'Eb4', tipo: 'menor' } },
    },
    {
      pregunta: 'En **C – E – C**, ¿qué hace E?',
      opciones: ['Salta: es color', 'Empuja: es un V7', 'Es el IV de C'],
      correcta: 0,
      explicacion: 'Empujaría si fuera a **Am**. Aquí regresa, con **Mi** quieto.',
    },
  ],
}
