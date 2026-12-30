// Prueba rápida: preguntas del Módulo 8 (Armonía 4). Ver index.js de esta carpeta.
import { suenaCasa } from '../../theory/modos.js'

export default {
  '8.1': [
    {
      pregunta: '¿De qué escala mayor son las notas de **La dórico**?',
      opciones: ['Sol mayor', 'La mayor', 'Do mayor', 'Re mayor'],
      correcta: 0,
      explicacion: 'El dórico vive en el **2.º grado** de su mayor, y La es el 2.º de **Sol**.',
    },
    {
      pregunta: '**T T S T T S T**. ¿Qué modo es?',
      opciones: ['Mixolidio', 'Lidio', 'Dórico', 'Jónico'],
      correcta: 0,
      explicacion: 'Es la de Sol a Sol en las teclas blancas. La mayor **termina en S**; esta, en T.',
    },
    {
      pregunta: 'La frase y luego tres notas sueltas. ¿Cuál es su **casa**?',
      sonidos: [suenaCasa({ casa: 2, debajo: null, mel: [[0, 30, 4], [4, 32, 2], [6, 31, 2], [8, 30, 4], [12, 29, 2], [14, 31, 2], [16, 33, 2], [18, 32, 2], [20, 31, 2], [22, 30, 10]], sueltas: [31, 29, 30] })],
      opciones: ['La 1.ª', 'La 2.ª', 'La 3.ª'],
      ordenFijo: true,
      correcta: 2,
      explicacion: 'Era **Mi**: empieza ahí, vuelve y termina ahí. Es Mi **frigio**.',
    },
  ],
}
