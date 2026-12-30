// Banco de «¿Ya lo sabes?» del módulo 6 (se ve como Melodía 3): 3 preguntas por lección.
import { linea } from '../../theory/contorno.js'
import { frase, larga } from '../../theory/sobreAcorde.js'
import { PREGUNTA, RESPUESTA, acordesSola, compasesDe, con } from '../../theory/frases.js'
import { ACORDES_HOOK, BPM_HOOK, HOOK } from '../../theory/hook.js'
import { IDEA, enCompases, mover, suena, voltear } from '../../theory/motivo.js'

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
  '6.3': [
    {
      pregunta: 'Primero la idea, luego su cambio. **¿Qué le hicieron?**',
      sonidos: [suena({ compases: [IDEA, mover(voltear(IDEA), 1)], acordes: ['Am', 'C'] })],
      opciones: ['La voltearon', 'Solo la movieron', 'Le cambiaron el final', 'La estiraron'],
      correcta: 0,
      mezcla: { motivo: { antes: IDEA, ahora: mover(voltear(IDEA), 1) } },
      explicacion: 'Lo que subía **ahora baja**. Al moverla, el dibujo sería el mismo.',
    },
    {
      pregunta: 'Quieres que un motivo se reconozca aunque lo cambies. ¿Qué te conviene **dejar igual**?',
      opciones: ['Su ritmo', 'Su nota más alta', 'El instrumento', 'El acorde de abajo'],
      correcta: 0,
      explicacion: 'Suele bastar con **el ritmo**: con otras notas todavía suena a él.',
    },
    {
      pregunta: 'La idea termina en **Do**. Ahora el acorde es **G** y esa nota no descansa. ¿Qué haces?',
      opciones: ['La muevo un escalón, completa', 'Escribo otra idea', 'La toco más fuerte', 'La hago más rápida'],
      correcta: 0,
      explicacion: 'Un escalón abajo, Do se vuelve **Si**, que sí es de G. Y sigue siendo la misma idea.',
    },
  ],
  '6.4': [
    {
      pregunta: 'Oye la frase completa. **¿Cómo termina?**',
      sonidos: [suena({ compases: compasesDe(con(RESPUESTA, { 6: 2 })), acordes: acordesSola('C') })],
      opciones: ['A medias', 'Cerrada del todo', 'Abierta'],
      correcta: 0,
      mezcla: { frase: { notas: con(RESPUESTA, { 6: 2 }), casa: true } },
      explicacion: 'El acorde llega al I, pero la melodía se queda en **Mi**, la 3.ª. Para cerrar del todo faltaría **Do**.',
    },
    {
      pregunta: 'Tienes una frase que **deja la duda**. ¿Cuál es una respuesta muy usada?',
      opciones: ['La misma, con otro final', 'La misma, más fuerte', 'La misma, igualita', 'Un acorde largo'],
      correcta: 0,
      explicacion: '**Empieza igual**, para que se note de qué habla, y termina en la tónica.',
    },
    {
      pregunta: 'Esta frase quiere **preguntar**. En Do mayor, ¿qué la dejaría más abierta?',
      sonidos: [suena({ compases: compasesDe(PREGUNTA), acordes: ['C', 'G'] })],
      opciones: ['Terminar en Re, sobre G', 'Terminar en Do, sobre C', 'Terminar en Mi, sobre C', 'Terminar en Sol, sobre C'],
      correcta: 0,
      explicacion: 'Ni la nota ni el acorde están en casa. **Do sobre C** cierra; Mi y Sol, a medias.',
    },
  ],
  '6.5': [
    {
      pregunta: 'Tu hook tiene quince notas seguidas y nadie lo puede cantar. **¿Qué pruebas primero?**',
      opciones: ['Quitarle notas', 'Ponerle más saltos', 'Subirle el volumen', 'Hacerlo más rápido'],
      correcta: 0,
      explicacion: 'Muchas veces no le falta nada: **le sobra**. Sin aire no se puede cantar.',
    },
    {
      pregunta: 'Oye este hook. **¿En qué nota pondrías el título de la canción?**',
      sonidos: [suena({ compases: enCompases(HOOK), acordes: ACORDES_HOOK.slice(0, 2), bpm: BPM_HOOK })],
      opciones: ['En una larga', 'En la primera, que es corta', 'En la más corta', 'Entre dos cortas'],
      correcta: 0,
      explicacion: 'La palabra importante necesita tiempo: **una nota larga**, la más alta o la del final.',
    },
    {
      pregunta: 'Una melodía va **a puro paso** y no destaca. ¿Qué la hace más fácil de reconocer?',
      opciones: ['Un solo salto', 'Que todo salte', 'Más notas', 'Quitarle los silencios'],
      correcta: 0,
      explicacion: 'Con **un salto** se sigue cantando fácil y ya se nota. Si todo salta, nada destaca.',
    },
  ],
}
