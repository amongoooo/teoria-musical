// Banco de la prueba rápida «¿Ya lo sabes?» — Producción 3 «Sound design» (3 preguntas por lección).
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
}
