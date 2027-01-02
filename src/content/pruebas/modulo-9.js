// Prueba rápida: preguntas del Módulo 9 (Armonía 5). Ver index.js de esta carpeta.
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
}
