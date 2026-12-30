// Prueba rápida: preguntas del Módulo 8 (Armonía 4). Ver index.js de esta carpeta.
import { suenaMundo } from '../../theory/cine.js'
import { suenaVaiven } from '../../theory/colorModos.js'
import { suenaLlegada } from '../../theory/llegada.js'
import { suenaCasa } from '../../theory/modos.js'
import { cantaDe, suenaPrestamo } from '../../theory/prestamo.js'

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
  '8.2': [
    {
      pregunta: '¿Qué nota vuelve **dórica** a Do menor?',
      opciones: ['La', 'Re♭', 'Si', 'Mi'],
      correcta: 0,
      explicacion: 'El dórico es la menor con la **6.ª arriba**: La en vez de La♭.',
    },
    {
      pregunta: 'La casa es **C**. ¿Con qué acorde suena **lidio**?',
      opciones: ['D', 'F', 'G', 'B♭'],
      correcta: 0,
      explicacion: 'D lleva **Fa♯**, la nota que hace distinto al lidio. Con B♭ sería mixolidio.',
    },
    {
      pregunta: '¿Qué **modo** es?',
      sonidos: [suenaVaiven('frigio', { mel: [[0, 4, 0], [4, 4, 2], [8, 8, 4], [16, 4, 3], [20, 4, 2], [24, 8, 1]] })],
      opciones: ['Frigio', 'Dórico', 'Lidio', 'Mixolidio'],
      correcta: 0,
      explicacion: 'Casa menor y **Re♭** pegado a ella: frigio.',
    },
  ],
  '8.3': [
    {
      pregunta: 'En **Do mayor**, ¿cuál es el **iv** prestado?',
      opciones: ['Fm', 'Am', 'F', 'B♭'],
      correcta: 0,
      explicacion: 'Fm viene de **Do menor**: baja el La de F a **La♭**.',
    },
    {
      pregunta: '¿En qué compás está el **prestado**?',
      sonidos: [suenaPrestamo(['C', 'E♭', 'F', 'G'], { mel: cantaDe(['C', 'Em', 'F', 'G']) })],
      opciones: ['El 1', 'El 2', 'El 3', 'El 4'],
      ordenFijo: true,
      correcta: 1,
      explicacion: 'Era **E♭**, el ♭III, justo después de la casa.',
    },
    {
      pregunta: 'Cambias F por **Fm** y la melodía canta **La** ahí. ¿Qué haces?',
      opciones: ['Bajarla a La♭', 'Subirla a Si', 'Bajar toda la melodía', 'Nada: no choca'],
      correcta: 0,
      explicacion: 'Baja **solo esa**, mientras dura Fm. En los demás compases, La se queda.',
    },
  ],
  '8.4': [
    {
      pregunta: 'En **Do mayor**, ¿qué acordes son **♭VI – ♭VII – I**?',
      opciones: ['A♭ – B♭ – C', 'Am – B° – C', 'F – G – C', 'E♭ – F – C'],
      correcta: 0,
      explicacion: 'Los dos vienen de **Do menor**, y el bajo sube de tono en tono hasta la casa.',
    },
    {
      pregunta: 'La canción venía en menor. ¿Cómo **terminó**?',
      sonidos: [suenaLlegada({ deMenor: true, va: [5, 7], luz: true })],
      opciones: ['Con tercera de Picardía', 'En la misma casa menor', 'Con la subida', 'Sin llegar a casa'],
      correcta: 0,
      explicacion: 'La última casa es **mayor**: Mi♭ subió a Mi.',
    },
    {
      pregunta: 'Tu canción en Do menor acaba en **C**. ¿Qué última nota **roza** con él?',
      opciones: ['Mi♭', 'Mi', 'Sol', 'Do'],
      correcta: 0,
      explicacion: 'C trae **Mi**, a medio tono de Mi♭. Súbela a Mi, o canta Do o Sol.',
    },
  ],
  '8.5': [
    {
      pregunta: 'En un juego pasas del pueblo a la cueva y la música cambia de modo. ¿**Cuándo** debe entrar el cambio?',
      opciones: ['En el siguiente compás', 'En ese mismo instante', 'Cuando acabe la canción', 'Tras un silencio'],
      correcta: 0,
      explicacion: 'Si espera al compás, el pulso sigue y **no se siente cortado**.',
    },
    {
      pregunta: 'A **100 BPM**, algo pasa en el segundo **12**. ¿Con qué compás de cuatro tiempos cae?',
      opciones: ['El 6', 'El 5', 'El 10', 'El 12'],
      correcta: 0,
      explicacion: 'Cada compás dura **2,4 segundos** (240 ÷ 100). Pasan cinco enteros y empieza el **6**.',
    },
    {
      pregunta: 'El tema suena dos veces con la misma casa. ¿A qué modo **pasó**?',
      sonidos: [suenaMundo([['menor', 2], ['frigio', 2]])],
      opciones: ['Frigio', 'Dórico', 'Lidio', 'Mixolidio'],
      correcta: 0,
      explicacion: 'De menor a **frigio**: bajó el Re a **Re♭**, y con él su acorde.',
    },
  ],
}
