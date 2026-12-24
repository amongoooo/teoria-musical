// Banco de la prueba rápida «¿Ya lo sabes?» — Producción 3 «Sound design» (3 preguntas por lección).
import { con, unisono } from '../../theory/capas.js'
import { conEnv, loopEnv } from '../../theory/envolvente.js'
import { filtrada } from '../../theory/filtro.js'
import { notaOnda } from '../../theory/ondas.js'

export default {
  '13.1': [
    {
      pregunta: 'Escucha. **¿Qué onda es?**',
      sonidos: [notaOnda('cuadrada', { nota: 'A3', duracion: 1.8, etiqueta: 'Escuchar' })],
      opciones: ['Seno', 'Triángulo', 'Cuadrada', 'Sierra'],
      ordenFijo: true,
      correcta: 2,
      onda: { forma: 'cuadrada' },
      explicacion: '**Cuadrada**: solo armónicos impares, y fuertes. Por eso suena hueca.',
    },
    {
      pregunta: 'A una **sierra** le quitas todos los armónicos **pares**. **¿Qué te queda?**',
      opciones: ['Una cuadrada', 'Un seno', 'Ruido blanco', 'Otra sierra, una octava arriba'],
      correcta: 0,
      explicacion: 'La cuadrada lleva los mismos **impares** que la sierra, sin los pares.',
    },
    {
      pregunta: '¿Por qué el **ruido** no tiene nota?',
      opciones: ['Porque nunca se repite', 'Porque solo lleva agudos', 'Porque suena muy bajito', 'Porque es una sola frecuencia'],
      correcta: 0,
      explicacion: 'La nota sale de una vuelta que **se repite**. El ruido no repite nada.',
    },
  ],
  '13.2': [
    {
      pregunta: 'Primero sola, luego con otra sierra encima. **¿Qué le sumaron?**',
      sonidos: [notaOnda('sierra', { duracion: 1.4, etiqueta: 'Sin sumar' }), notaOnda(con({ octava: 1 }), { duracion: 1.8, etiqueta: 'Con la suma' })],
      opciones: ['Una octava arriba', 'Una quinta', 'La misma nota, desafinada', 'Una octava abajo'],
      correcta: 0,
      onda: con({ octava: 1 }),
      explicacion: '**Una octava arriba**: más brillo, y se sigue oyendo una sola nota.',
    },
    {
      pregunta: 'Dos sierras en la misma nota, a **12 cents**. ¿Por qué suena así?',
      sonidos: [notaOnda(unisono(2, 12), { duracion: 3, etiqueta: 'Escuchar' })],
      opciones: ['A ratos se suman y a ratos se borran', 'Una está una octava arriba', 'Tiene un delay', 'Alguien le mueve el volumen'],
      correcta: 0,
      explicacion: 'Una va un poquito más rápido que la otra. Ese ir y venir es el **latido**.',
    },
    {
      pregunta: 'Tu bajo tiene **unísono de 7 voces** y pierde fuerza a ratos. **¿Qué haces?**',
      opciones: ['Dejar una sola voz en el grave', 'Subirle el volumen', 'Ponerle más voces', 'Separar más las voces'],
      correcta: 0,
      explicacion: 'En el grave el latido es muy lento. **Una voz abajo** y lo ancho arriba.',
    },
  ],
  '13.3': [
    {
      pregunta: 'Antes y después. **¿Qué se movió en el filtro?**',
      sonidos: [notaOnda(filtrada({ corte: 1100 }), { duracion: 1.6, etiqueta: 'Antes' }), notaOnda(filtrada({ corte: 1100, reso: 0.95 }), { duracion: 1.6, etiqueta: 'Después' })],
      opciones: ['Subió la resonancia', 'Se abrió el corte', 'Se cerró el corte', 'Cambió la nota'],
      correcta: 0,
      onda: filtrada({ corte: 1100, reso: 0.95 }),
      explicacion: 'Hay un pico justo en el corte: eso es la **resonancia**.',
    },
    {
      pregunta: 'Cierras un **pasa-bajos** sobre una sierra hasta dejar solo la nota. **¿A qué se parece?**',
      opciones: ['A un seno', 'A una cuadrada', 'A ruido', 'A la misma sierra, más aguda'],
      correcta: 0,
      explicacion: 'Sin armónicos, lo que queda es un **seno**.',
    },
    {
      pregunta: 'Tu sinte suena bien abajo, pero **las notas agudas se apagan**. ¿Qué haces?',
      opciones: ['Que el corte siga a la nota', 'Subirle la resonancia', 'Cambiar a un pasa-altos', 'Cerrar más el filtro'],
      correcta: 0,
      explicacion: 'Con el corte quieto, las agudas quedan **del lado que se quita**. Si sube con la nota, todas brillan igual.',
    },
  ],
  '13.4': [
    {
      pregunta: 'Antes y después. **¿Qué parte de la envolvente cambió?**',
      sonidos: [loopEnv('golpes', conEnv({ a: 0.005, d: 0.3, s: 0.8, r: 0.08 }), { etiqueta: 'Antes' }), loopEnv('golpes', conEnv({ a: 0.005, d: 0.3, s: 0.8, r: 2 }), { etiqueta: 'Después' })],
      opciones: ['El release', 'El ataque', 'El decay', 'El sustain'],
      correcta: 0,
      onda: conEnv({ a: 0.005, d: 0.3, s: 0.8, r: 2 }),
      explicacion: 'Sigue sonando **después** de soltar la tecla: eso es el **release**.',
    },
    {
      pregunta: 'Tienes el **sustain al 100 %** y mueves el **decay**. ¿Qué pasa?',
      opciones: ['Nada', 'La nota entra más lento', 'La nota se queda sonando al soltar', 'La nota se apaga sola'],
      correcta: 0,
      explicacion: 'El decay es lo que tarda en **bajar** al sustain. Si el sustain está hasta arriba, no hay a dónde bajar.',
    },
    {
      pregunta: 'Tu bajo hace un **clic** al empezar y al terminar cada nota. **¿Qué haces?**',
      opciones: ['Darle unos milisegundos de ataque y de release', 'Bajarle el volumen', 'Subirle el sustain', 'Darle medio segundo de ataque'],
      correcta: 0,
      explicacion: 'Truena porque aparece y se corta **de golpe**. Con 5 a 20 ms en cada orilla se quita y sigue pegando.',
    },
  ],
}
