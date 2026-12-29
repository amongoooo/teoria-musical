// Banco de «¿Ya lo sabes?» del módulo 6 (se ve como Melodía 3): 3 preguntas por lección.
import { linea } from '../../theory/contorno.js'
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
  '6.2': [
    {
      pregunta: 'Oye la frase completa. **¿Qué forma tiene?**',
      sonidos: [linea([6, 5, 3, 1, 0, 2, 4, 6])],
      opciones: ['Valle', 'Arco', 'Olas', 'Baja'],
      correcta: 0,
      mezcla: { linea: { gs: [6, 5, 3, 1, 0, 2, 4, 6] } },
      explicacion: 'Se agacha y se levanta **una sola vez**. En olas lo haría varias.',
    },
    {
      pregunta: 'La melodía salta de **Do a La**. ¿Qué la ayuda a que se pueda cantar?',
      opciones: ['Seguir con Sol', 'Seguir con el Do de arriba', 'Seguir con Mi', 'Repetir el salto'],
      correcta: 0,
      explicacion: 'Después de un salto grande, **un paso de regreso**. Los otros siguen saltando.',
    },
    {
      pregunta: 'Sube todo el tiempo, y sientes que **le falta algo**. ¿Por qué?',
      sonidos: [linea([0, 1, 2, 2, 3, 4, 5, 6])],
      opciones: ['La cima es la última: no hay regreso', 'Tiene dos cimas', 'Todo son saltos', 'Es una sola nota'],
      correcta: 0,
      mezcla: { linea: { gs: [0, 1, 2, 2, 3, 4, 5, 6], marcas: [7] } },
      explicacion: 'Llega a lo más alto **y se corta ahí**.',
    },
  ],
}
