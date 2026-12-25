// Prueba rápida «¿Ya lo sabes?»: Producción 4 «Mezcla y máster» (módulo 15). 3 preguntas por lección (ver FORMATO.md).
import { enSitio, loopMezcla } from '../../theory/mezcla.js'

const LEJOS = enSitio({ melodia: [0, 0.36] })

export default {
  '15.1': [
    {
      pregunta: 'Un compás normal y otro con **un sonido movido**. **¿Qué pasó?**',
      sonidos: [loopMezcla(enSitio(), { despues: LEJOS, etiqueta: 'Antes y después' })],
      opciones: ['La melodía se alejó', 'La melodía se acercó', 'La caja se alejó', 'El bombo se acercó'],
      correcta: 0,
      mezcla: { antes: enSitio(), ahora: LEJOS },
      explicacion: 'Con menos volumen, la melodía se va **al fondo**. Lo demás no se movió.',
    },
    {
      pregunta: 'La voz no se entiende y el máster ya está cerca del techo. **¿Qué pruebas primero?**',
      opciones: ['Bajar lo que la tapa', 'Subir más la voz', 'Subir el máster', 'Ponerle reverb a la voz'],
      correcta: 0,
      explicacion: 'Antes de subir lo que falta, **baja lo que estorba**: se entiende igual y no pega en el techo.',
    },
    {
      pregunta: 'Los hats y una guitarra están a la **izquierda** y la mezcla se ladea. **¿Qué haces?**',
      opciones: ['Pasar uno a la derecha', 'Pasar el bombo a la derecha', 'Subir la guitarra', 'Bajar toda la mezcla'],
      correcta: 0,
      explicacion: 'Por cada cosa de un lado, algo que **pese parecido** del otro. El bombo sostiene desde el centro.',
    },
  ],
}
