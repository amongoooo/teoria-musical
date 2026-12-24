// Banco de la prueba rápida «¿Ya lo sabes?» — Producción 3 «Sound design» (3 preguntas por lección).
import { con, unisono } from '../../theory/capas.js'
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
}
