// Lección 13.1 (se ve como P3.1) — Ondas y timbre. Abre Producción 3 «Sound design».
// Propuesta aprobada: https://claude.ai/artifact/7SGCcR1hUhSCLAiAc7Y1sf («sí, como recomiendas»): la misma nota suena distinta
// según su forma, y la forma es una SUMA de armónicos (lo de la P2.9, desde el otro lado). Trae el oscilador (audio/ondas.js),
// «Nota o forma» (L21), «Arma la onda» (S18) y el ancho del pulso. Con ella se abre la práctica Timbre de Oído.
// Fuera: varios osciladores y desafinar (P3.2), el filtro (P3.3), las wavetables (P3.7).
import { dosOndas, lineaOnda, notaOnda } from '../../theory/ondas.js'

const CUATRO = ['Seno', 'Triángulo', 'Cuadrada', 'Sierra']
const CAMBIO = ['La nota', 'El timbre', 'Las dos cosas']
const pregunta = (forma) => [notaOnda(forma, { nota: 'A3', duracion: 1.8, etiqueta: 'Escuchar' })]

export default {
  id: '13.1',
  modulo: 13,
  titulo: 'Ondas y timbre',
  subtitulo: 'Una nota, muchas caras',
  minutos: 15,
  resumen: [
    'El **timbre** es lo que cambia cuando la nota y el volumen son los mismos.',
    'Una onda es una **suma de armónicos**. La primera barra es la nota; las demás le dan carácter.',
    '**Seno**: solo la nota. **Triángulo**: impares muy débiles. **Cuadrada**: impares fuertes. **Sierra**: todos.',
    'Una cuadrada más **angosta** suena nasal y delgada.',
    'El **ruido** no se repite: por eso no tiene nota. De ahí salen hats, cajas y subidas.',
    'La **sierra** se pone al frente; el **seno** se esconde detrás.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: 'Cuatro veces La',
      parrafos: ['La misma nota, con la misma fuerza, cuatro veces.'],
      sonidos: ['seno', 'triangulo', 'cuadrada', 'sierra'].map((f, i) => notaOnda(f, { etiqueta: `La ${i + 1}` })),
      nota: 'Lo que cambia se llama **timbre**: es la cara del sonido.',
    },

    {
      tipo: 'texto',
      titulo: 'Nota o forma',
      parrafos: ['Cambia la **nota** abajo y la **forma** arriba. ¿Qué le pasa al dibujo?'],
      notaOForma: true,
      nota: 'Más aguda = **más vueltas**. Otra forma = las mismas vueltas, **otro timbre**.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué cambió?',
      rondas: [
        { pregunta: 'Suenan dos, una tras otra. **¿Qué cambió?**', sonidos: [dosOndas([['A3', 'seno'], ['A3', 'sierra']])], opciones: CAMBIO, ordenFijo: true, correcta: 1, explicacion: '**El timbre**: las dos son La, primero redonda y luego brillante.', pista: 'Canta las dos. ¿Subiste la voz?' },
        { pregunta: 'Otras dos. **¿Qué cambió?**', sonidos: [dosOndas([['A3', 'cuadrada'], ['E4', 'cuadrada']])], opciones: CAMBIO, ordenFijo: true, correcta: 0, explicacion: '**La nota**: subió de La a Mi, con la misma cara.', pista: 'Canta las dos. ¿Subiste la voz?' },
        { pregunta: 'Las últimas. **¿Qué cambió?**', sonidos: [dosOndas([['E4', 'sierra'], ['A3', 'seno']])], opciones: CAMBIO, ordenFijo: true, correcta: 2, explicacion: '**Las dos cosas**: bajó de Mi a La y se volvió redonda.', pista: 'Fíjate primero en la altura y luego en el brillo.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Una onda es una suma',
      parrafos: ['Los **armónicos** otra vez. En la saturación se agregaban; aquí **arman** el sonido desde cero. Toca cada uno y luego todos juntos.'],
      armonicos: 'sierra',
      nota: 'Juntos no se oyen como ocho notas: se oyen como **un Do** con mucho brillo.',
    },

    {
      tipo: 'armar',
      titulo: 'Arma la onda',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Empiezas con la nota sola. **Pinta las demás barras** con el dedo.',
        zonas: [
          { nombre: 'Redonda', desde: 1, hasta: 1.35 },
          { nombre: 'Con cuerpo', desde: 1.6, hasta: 3.4 },
          { nombre: 'Brillante', desde: 4.2, hasta: 99 },
        ],
        tituloBien: '¡Tú mandas en el timbre!',
        mensaje: 'Entre más barras **a la derecha**, más brillo. La nota no se movió nunca.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Las cuatro recetas',
      parrafos: ['Cada forma tiene su receta. Fíjate en **qué barras faltan**.'],
      sonidos: [
        notaOnda('seno', { etiqueta: 'Seno: solo la nota', receta: true }),
        notaOnda('triangulo', { etiqueta: 'Triángulo: impares, muy débiles', receta: true }),
        notaOnda('cuadrada', { etiqueta: 'Cuadrada: impares, fuertes', receta: true }),
        notaOnda('sierra', { etiqueta: 'Sierra: todos', receta: true }),
      ],
      nota: 'Sin los pares (2, 4, 6…) suena **hueca**.',
    },

    {
      tipo: 'armar',
      titulo: 'De sierra a cuadrada',
      objetivo: {
        tipo: 'meta',
        rondas: [
          {
            de: 'sierra',
            a: 'cuadrada',
            instruccion: 'Esto es una sierra. **Quítale lo que sobra** para que quede cuadrada.',
            avisos: {
              pares: ['Todavía llevas armónicos pares.', 'Son los que quedaron en oro: bájalos hasta abajo.'],
              vacia: ['Te llevaste también impares.', 'La cuadrada los necesita. Sube los que están en oro.'],
              chueca: ['Los impares quedaron muy altos.', 'Cada uno va más bajo que el anterior.'],
              nota: ['Se fue la nota.', 'La primera barra se queda hasta arriba.'],
            },
            tituloBien: '¡Quedó cuadrada!',
            explicacion: 'Sierra **sin los pares** = cuadrada. El oído lo siente como un hueco.',
          },
          {
            de: 'cuadrada',
            a: 'triangulo',
            soloImpares: true,
            instruccion: 'Ahora de cuadrada a **triángulo**: los mismos armónicos, pero **mucho más débiles**.',
            avisos: {
              fuerte: ['Los impares siguen fuertes.', 'Baja los que están en oro: cada uno, mucho más que el anterior.'],
              seno: ['Eso ya es un seno.', 'Te quedaste solo con la nota. Deja un poquito del 3.'],
              nota: ['Se fue la nota.', 'La primera barra se queda hasta arriba.'],
            },
            tituloBien: '¡Eso es un triángulo!',
            explicacion: 'Mismos impares, pero caen muy rápido. Por eso suena casi como un **seno** con un poco más de cuerpo.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué onda es?',
      rondas: [
        { pregunta: 'De oído. **¿Qué onda es?**', sonidos: pregunta('sierra'), opciones: CUATRO, ordenFijo: true, correcta: 3, onda: { forma: 'sierra' }, explicacion: '**Sierra**: todos los armónicos. La más brillante.', pista: '¿Es redonda, hueca o brillante?' },
        { pregunta: 'Otra. **¿Cuál es?**', sonidos: pregunta('seno'), opciones: CUATRO, ordenFijo: true, correcta: 0, onda: { forma: 'seno' }, explicacion: '**Seno**: solo la nota, nada encima.', pista: 'Es de las redondas. ¿Tiene algo encima?' },
        { pregunta: 'Otra más. **¿Cuál es?**', sonidos: pregunta('cuadrada'), opciones: CUATRO, ordenFijo: true, correcta: 2, onda: { forma: 'cuadrada' }, explicacion: '**Cuadrada**: solo impares, y fuertes. Hueca, de videojuego.', pista: 'Tiene fuerza, pero suena hueca.' },
        { pregunta: 'La última. **¿Cuál es?**', sonidos: pregunta('triangulo'), opciones: CUATRO, ordenFijo: true, correcta: 1, onda: { forma: 'triangulo' }, explicacion: '**Triángulo**: casi un seno, con un poquito más de cuerpo.', pista: 'Es suave, pero no del todo limpia.' },
      ],
    },

    {
      tipo: 'ancho',
      titulo: 'La cuadrada que se adelgaza',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'La cuadrada pasa **la mitad** del tiempo arriba. Gira el **Ancho** para que pase menos.',
        zonas: [
          { nombre: 'Hueca', desde: 0.44, hasta: 0.5 },
          { nombre: 'Nasal', desde: 0.18, hasta: 0.32 },
          { nombre: 'Finita', desde: 0.05, hasta: 0.12 },
        ],
        tituloBien: '¡Es la misma onda!',
        mensaje: 'Al adelgazarla **aparecen los pares** y la nota pierde cuerpo. Con cualquier ancho que no sea 50 % se llama **pulso**.',
      },
    },

    {
      tipo: 'ancho',
      titulo: 'Iguala el ancho',
      objetivo: {
        tipo: 'igualar',
        instruccion: 'Escucha el **Original** y gira hasta que el tuyo suene **igual**.',
        rondas: [
          { valor: 0.25, inicial: 0.5, explicacion: 'Un cuarto del tiempo arriba: **nasal**, muy de videojuego.', pista: 'Cambia de uno a otro rápido y compara el cuerpo.' },
          { valor: 0.1, inicial: 0.4, explicacion: 'Muy angosta: **finita**, casi sin cuerpo.', pista: '¿Cuál de los dos tiene más cuerpo?' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'El ruido',
      parrafos: ['Una onda tiene nota porque **se repite**. El ruido no se repite nunca: no hay nota que cantar.'],
      sonidos: [notaOnda('blanco', { etiqueta: 'Ruido blanco: como un spray' }), notaOnda('rosa', { etiqueta: 'Ruido rosa: como lluvia' })],
      nota: 'De ruido se hacen **hats**, el «tsss» de una **caja**, el viento, las olas y las **subidas**.',
    },

    {
      tipo: 'texto',
      titulo: 'La misma línea, cuatro ondas',
      parrafos: ['La misma melodía sobre el mismo beat, con la misma energía. ¿Cuál se pone **al frente**?'],
      sonidos: ['seno', 'triangulo', 'cuadrada', 'sierra'].map((f, i) => lineaOnda(f, { beat: true, etiqueta: CUATRO[i] })),
      nota: 'El seno **se esconde** y la sierra **sale adelante**. Cambiar de onda también es mezclar.',
    },

    {
      tipo: 'clasificar',
      titulo: '¿Con cuál empiezas?',
      cajas: [
        { id: 'seno', nombre: 'Seno', detalle: 'Solo la nota' },
        { id: 'cuadrada', nombre: 'Cuadrada', detalle: 'Hueca' },
        { id: 'sierra', nombre: 'Sierra', detalle: 'Brillante' },
        { id: 'ruido', nombre: 'Ruido', detalle: 'Sin nota' },
      ],
      ayuda: 'Toca un sonido y luego su onda',
      rondas: [
        {
          pregunta: 'Quieres hacer cada sonido. **¿De qué onda partes?**',
          fichas: [
            { nombre: 'Un 808', caja: 'seno' },
            { nombre: 'Un pad brillante', caja: 'sierra' },
            { nombre: 'Un videojuego viejo', caja: 'cuadrada' },
            { nombre: 'Un hi-hat', caja: 'ruido' },
            { nombre: 'Unas cuerdas', caja: 'sierra' },
            { nombre: 'Una subida que sopla', caja: 'ruido' },
          ],
          explicacion: 'No es regla, es **punto de partida**: grave y limpio, **seno**; hueco, **cuadrada**; lleno, **sierra**; sin nota, **ruido**.',
        },
      ],
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Seno', emociones: 'Redondo, tranquilo, lejano', ejemplos: 'Subgraves, silbidos, momentos íntimos', sonido: lineaOnda('seno', { etiqueta: 'Escuchar' }) },
        { etiqueta: 'Sierra', emociones: 'Brillante, grande, al frente', ejemplos: 'Leads, pads, el drop de una canción', sonido: lineaOnda('sierra', { etiqueta: 'Escuchar' }) },
      ],
      nota: 'Si una parte se siente agresiva, prueba otra onda antes de bajarle el volumen.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        'Un **oscilador** es lo que hace la onda. Es lo primero de casi cualquier sinte.',
        '**3x Osc**: tres osciladores, cada uno con su fila de formas: seno, triángulo, cuadrada, sierra, sierra redondeada, **ruido** y una tuya.',
        '**Serum 2**: tres osciladores principales, más uno para el **sub** y otro para el **ruido**. En un oscilador principal, busca una tabla con las formas básicas y muévete por ella.',
        'El ancho del pulso suele llamarse **Pulse Width**. Si se mueve solo, **PWM**.',
      ],
      nota: 'En 3x Osc suenan los tres a la vez: **baja el volumen de dos** para oír uno.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una melodía, cuatro caras',
      minutos: 15,
      objetivo: 'Oír cómo cambia tu melodía sin mover una sola nota.',
      pasos: [
        'Escribe una **melodía corta** (o usa una tuya) de uno o dos compases.',
        'Ponla en **3x Osc** y deja sonando **un solo oscilador**.',
        'Pasa por **seno, triángulo, cuadrada y sierra**. No toques las notas ni el volumen.',
        'Hazlo otra vez con un oscilador de **Serum 2**.',
        'Quédate con una y escribe **por qué**.',
      ],
      consejo: 'Escúchala **con tu beat**, no sola: ahí se nota cuál sale adelante.',
      reflexion: '¿Qué onda elegiste y qué te hizo sentir?',
    },
  ],
}
