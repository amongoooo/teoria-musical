// Prueba rápida «¿Ya lo sabes?» · banco de Producción 2 (módulo 14, «Efectos»).
// 3 preguntas por lección (la prueba toma una al azar). Formato: rondas de `elegir` (src/content/FORMATO.md).
// Los sonidos con `efectos` pasan por la cadena de audio/efectos.js.
import { BEAT } from '../../theory/frecuencias.js'
import { con808 } from '../../theory/rack.js'

const AM = ['A3', 'C4', 'E4']
/** Un loop con aire (bombo, palmas y un acorde corto) para oír la cola de una reverb. */
const suelto = (mezcla, etiqueta) => ({
  ...con808({ kick: [0, 10], clap: [8] }, [], { bpm: 90, acordes: [{ notas: AM, paso: 0, pasos: 2 }], etiqueta }),
  efectos: [{ tipo: 'reverb', mezcla, decay: 2.5 }],
})
/** El beat entero de la P2.2 (una vuelta) con un EQ. */
const beatEq = (efectos) => ({ ...BEAT, compases: 1, etiqueta: 'Escuchar', efectos })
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
  ],  '14.2': [
    {
      pregunta: 'Los acordes **tapan** al 808 y todo suena turbio. **¿Por dónde empiezas?**',
      opciones: [
        'Un corte ancho de 3–5 dB en 200–500 Hz de los acordes',
        'Subir 6 dB los agudos de los acordes',
        'Un pasa-bajos en 1 kHz al 808',
        'Subir el volumen del 808',
      ],
      correcta: 0,
      explicacion: 'Eso es **barro** (200–500 Hz): primero **quita** en los acordes, luego decide si algo necesita subir.',
    },
    {
      pregunta: 'El beat con un EQ mal puesto. **¿Qué le pasa?**',
      sonidos: [beatEq([{ tipo: 'filtro', modo: 'highpass', frecuencia: 500 }])],
      opciones: ['Con barro', 'Chillón', 'Apagado', 'Delgado'],
      ordenFijo: true,
      correcta: 3,
      explicacion: '**Delgado**: un pasa-altos muy alto se llevó el 808 y el cuerpo.',
    },
    {
      pregunta: 'Un sonido tiene una frecuencia que **chilla** y no sabes dónde está. **¿Qué haces?**',
      opciones: [
        'Subo una campana angosta, la barro y corto donde chille',
        'Bajo todos los agudos con una estantería',
        'Subo una campana ancha en los graves',
        'Le pongo un pasa-altos en 2 kHz',
      ],
      correcta: 0,
      explicacion: '**Barrer**: campana angosta y subida, la mueves hasta que salte y ahí la **cortas**.',
    },
  ],
}
