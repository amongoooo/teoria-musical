// Prueba rápida «¿Ya lo sabes?» · banco de Producción 2 (módulo 14, «Efectos»).
// 3 preguntas por lección (la prueba toma una al azar). Formato: rondas de `elegir` (src/content/FORMATO.md).
// Los sonidos con `efectos` pasan por la cadena de audio/efectos.js.
import { con808 } from '../../theory/rack.js'

const AM = ['A3', 'C4', 'E4']
/** Un loop con aire (bombo, palmas y un acorde corto) para oír la cola de una reverb. */
const suelto = (mezcla, etiqueta) => ({
  ...con808({ kick: [0, 10], clap: [8] }, [], { bpm: 90, acordes: [{ notas: AM, paso: 0, pasos: 2 }], etiqueta }),
  efectos: [{ tipo: 'reverb', mezcla, decay: 2.5 }],
})
export default {
  '14.1': [
    {
      pregunta: 'Pruebas un compresor y con él todo **suena mejor**, pero también más fuerte. **¿Qué haces?**',
      opciones: [
        'Igualo el volumen y vuelvo a comparar',
        'Lo dejo: más fuerte es mejor',
        'Subo todo lo demás para que esté parejo',
        'Le subo el Mix al 100 %',
      ],
      correcta: 0,
      explicacion: 'El oído cree que **más fuerte es mejor**: compara siempre **al mismo volumen** (Output, Trim o Auto gain).',
    },
    {
      pregunta: 'La misma reverb. **¿Cuánto Mix tiene?**',
      sonidos: [suelto(1, 'Escuchar')],
      opciones: ['Poca', 'Media', 'Toda'],
      ordenFijo: true,
      correcta: 2,
      explicacion: '**Toda**: solo queda la cola y el golpe se va lejos. Casi siempre se usa poca.',
    },
    {
      pregunta: 'Quieres que la batería, la voz y los acordes compartan **la misma reverb**. **¿Cómo la pones?**',
      opciones: ['Por envío, en un bus', 'Un insert en cada canal', 'En el máster', 'Antes del EQ de cada canal'],
      correcta: 0,
      explicacion: 'Por **envío**: cada canal manda una copia al bus de la reverb, y eliges cuánto le toca a cada uno.',
    },
  ],
}

