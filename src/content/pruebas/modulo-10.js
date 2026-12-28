// Prueba rápida «¿Ya lo sabes?»: Producción 5 «De la teoría a la canción» (módulo 10). 3 preguntas por lección (ver FORMATO.md).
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
}
