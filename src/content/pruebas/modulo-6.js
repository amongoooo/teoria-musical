// Banco de «¿Ya lo sabes?» del módulo 6 (se ve como Melodía 3): 3 preguntas por lección.
import { frase, larga } from '../../theory/sobreAcorde.js'

export default {
  '6.1': [
    {
      pregunta: 'Sobre **F**, ¿qué nota larga descansa?',
      opciones: ['La', 'Sol', 'Si', 'Re'],
      correcta: 0,
      explicacion: 'F es **Fa · La · Do**. Las otras tres quedan en medio y piden moverse.',
    },
    {
      pregunta: 'Oye la nota larga sobre **C**. ¿Qué hace?',
      sonidos: [larga('C', 3)],
      opciones: ['Pide moverse', 'Descansa'],
      correcta: 0,
      mezcla: { sobre: { acorde: [0, 2, 4], notas: [[0, 8, 3]] } },
      explicacion: 'Es **Fa**: no es de C y tiene a Mi a un semitono.',
    },
    {
      pregunta: 'La de fuera cae en **el tiempo 1**, dura y luego baja a una del acorde. ¿Qué es?',
      sonidos: [frase(['C'], [[0, 4, 1], [4, 4, 0]])],
      opciones: ['Apoyada', 'De paso', 'Vecina'],
      correcta: 0,
      mezcla: { sobre: { acorde: [0, 2, 4], notas: [[0, 4, 1], [4, 4, 0]] } },
      explicacion: 'De paso y vecina son **cortas** y van entre dos que descansan. Esta **cae fuerte** y luego resuelve.',
    },
  ],
}
