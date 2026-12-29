// Prueba rápida «¿Ya lo sabes?»: Producción 5 «De la teoría a la canción» (módulo 10). 3 preguntas por lección (ver FORMATO.md).
import { arma, oir } from '../../theory/proyecto.js'
import { capas } from '../../theory/arreglo.js'
import { ARCOS, PARTES_ARCO, conPartes } from '../../theory/arco.js'
import { ajuste, cambiaUna, conClima, enRaya } from '../../theory/clima.js'
import { tramo } from '../../theory/partes.js'

export default {
  '10.1': [
    {
      pregunta: 'Son dos pedazos de **la misma canción**, uno detrás de otro. **¿Qué pasó?**',
      sonidos: [tramo([['V', 4], ['V', 4]], {}, 'Escuchar')],
      opciones: ['Volvió el verso, con otra letra', 'Entró el coro', 'Entró el puente', 'Entró el precoro'],
      correcta: 0,
      explicacion: 'La melodía es **la misma** y las palabras no: así vuelve un verso.',
    },
    {
      pregunta: 'La parte de en medio, **¿qué es?**',
      sonidos: [tramo([['V', 2], ['R', 4], ['C', 2]], {}, 'Escuchar')],
      opciones: ['Precoro', 'Puente', 'Intro', 'Otro verso'],
      correcta: 0,
      mezcla: { silueta: 'VRRC' },
      explicacion: 'Se va llenando y **se calla** justo antes del coro. El puente sale una sola vez, casi al final.',
    },
    {
      pregunta: 'A **120 BPM**: intro de **4** compases, verso de **16** y luego el coro. **¿En qué segundo llega?**',
      opciones: ['0:20', '0:40', '1:20'],
      ordenFijo: true,
      correcta: 1,
      explicacion: '20 compases × 4 tiempos × 60 ÷ 120 = **40 segundos**.',
    },
  ],
  '10.2': [
    {
      pregunta: 'Suena dos veces **el mismo coro**, igual de fuerte. **¿Por qué el segundo se siente más grande?**',
      sonidos: [tramo([['R', 2, 4], ['C', 2, 5], ['R', 2, 1, 1], ['C', 2, 5]], {}, 'Escuchar')],
      opciones: ['Lo de antes se vació', 'Le subieron el volumen', 'Le sumaron instrumentos', 'Va más rápido'],
      correcta: 0,
      mezcla: { arco: '4515' },
      explicacion: 'El coro es **la misma grabación**. Antes del segundo quedó casi nada, y un tiempo de silencio.',
    },
    {
      pregunta: 'Son seis partes de una canción. **¿Cómo va su energía?**',
      sonidos: [tramo(conPartes(PARTES_ARCO, ARCOS.olas.altos, 1), {}, 'Escuchar')],
      opciones: ['Va en olas', 'Sube todo el tiempo', 'Se va apagando', 'Siempre igual'],
      correcta: 0,
      mezcla: { arco: ARCOS.olas.altos },
      explicacion: 'Crece, **se vacía a la mitad** y vuelve a crecer.',
    },
    {
      pregunta: 'Un redoble muy bajito que va creciendo. **¿Qué tiene?**',
      sonidos: [tramo([['T', 4]], {}, 'Escuchar')],
      opciones: ['Poca energía y mucha tensión', 'Mucha energía y poca tensión', 'Mucha de las dos', 'Nada de las dos'],
      correcta: 0,
      explicacion: 'La energía es **cuánto suena**; la tensión, **cuánto pide** que pase algo.',
    },
  ],
  '10.3': [
    {
      pregunta: 'Verso y coro, y los dos suenan igual de llenos. **¿Qué haces primero para que el coro crezca?**',
      sonidos: [capas([['V', 2, 'mabhd'], ['C', 2, 'mabhd']], {}, 'Escuchar')],
      opciones: ['Callar algo en el verso', 'Subirle al coro', 'Poner otra melodía en el coro', 'Alargar el verso'],
      correcta: 0,
      mezcla: { capas: { quien: ['mbd', 'mabhd'] } },
      explicacion: 'Si antes hay menos, el coro **tiene a dónde llegar**, sin agregarle nada.',
    },
    {
      pregunta: 'Oye el piano junto a la melodía. **¿Qué trabajo hace?**',
      sonidos: [capas([['C', 4, 'me']], {}, 'Escuchar')],
      opciones: ['Contesta', 'Rellena en medio', 'Lleva el pulso', 'Sostiene abajo'],
      correcta: 0,
      explicacion: 'Solo aparece **cuando la melodía se calla**. Si tocara todo el tiempo, rellenaría.',
    },
    {
      pregunta: 'Dos partes seguidas. En la segunda, **¿quién se fue?**',
      sonidos: [capas([['V', 2, 'mabd'], ['V', 2, 'mad']], {}, 'Escuchar')],
      opciones: ['El bajo', 'La batería', 'Los acordes', 'La melodía'],
      correcta: 0,
      mezcla: { capas: { quien: ['mabd', 'mad'], cambia: 'b' } },
      explicacion: 'Se queda sin piso: sigue el bombo, pero ya **nadie sostiene abajo**.',
    },
  ],
  '10.4': [
    {
      pregunta: 'La misma melodía, dos veces. **¿Qué cambió?**',
      sonidos: [conClima(cambiaUna('toque', 2), { etiqueta: 'Escuchar' })],
      opciones: ['Lo que dura cada nota', 'El tempo', 'De mayor a menor', 'La octava'],
      correcta: 0,
      mezcla: { clima: enRaya('toque', cambiaUna('toque', 2)) },
      explicacion: 'Las notas se hicieron **cortas**. Parece ir más rápido, pero el pulso es el mismo.',
    },
    {
      pregunta: 'La voz ya está grabada: el tempo no se toca. **¿Cómo la haces más íntima?**',
      sonidos: [conClima(ajuste(0, 1, 1, 1, 1, 1), { etiqueta: 'Escuchar' })],
      opciones: ['Más suave, larga y tapada', 'Más aguda y brillante', 'Con notas más cortas', 'Más fuerte y grave'],
      correcta: 0,
      explicacion: 'Suave, larga y tapada: **como alguien que te habla de cerca**.',
    },
    {
      pregunta: 'Esta se baila, pero algo duele. **¿Por qué?**',
      sonidos: [conClima(ajuste(1, -1, 0, 0, 1, 0), { etiqueta: 'Escuchar' })],
      opciones: ['Va rápida, pero en menor', 'Va lenta, pero en mayor', 'Va rápida y muy aguda', 'Va lenta y muy fuerte'],
      correcta: 0,
      explicacion: 'El tempo **agita** y el modo **oscurece**: dos emociones a la vez.',
    },
  ],
  '10.5': [
    {
      pregunta: 'Oye este pedazo completo. **¿Qué le pasa?**',
      sonidos: [oir(arma('I1L2K2L2K2F2'), {}, 'Escuchar')],
      opciones: ['El coro no crece', 'Tarda en llegar', 'No termina', 'Algo se estorba'],
      correcta: 0,
      mezcla: { cancion: { cancion: arma('I1L2K2L2K2F2'), marca: [2, 4] } },
      explicacion: 'El verso ya lo tenía todo: el coro no tiene **nada que agregar**.',
    },
    {
      pregunta: 'Tienes notas sobre el volumen de la voz y sobre un verso que sobra. **¿Qué arreglas primero?**',
      opciones: ['El verso que sobra', 'El volumen de la voz', 'El máster', 'Da lo mismo'],
      correcta: 0,
      explicacion: 'Primero **la forma**. Si no, mezclas algo que vas a quitar.',
    },
    {
      pregunta: 'Se la vas a mandar a alguien. **¿Qué le preguntas?**',
      opciones: ['¿Qué le cambiarías?', '¿Te gusta?', '¿Verdad que quedó bien?', '¿Ya la subo?'],
      correcta: 0,
      explicacion: 'Las otras se contestan con sí o no. Esta te da **algo que hacer**.',
    },
  ],
}
