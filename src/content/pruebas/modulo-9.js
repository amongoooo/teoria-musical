// Prueba rápida: preguntas del Módulo 9 (Armonía 5). Ver index.js de esta carpeta.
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
}
