// Lección 6.2 (se ve como M3.2) — Contorno: saltos y pasos.
// Propuesta aprobada: https://claude.ai/artifact/C72S7AShNt27b1Uzb4Rauu (todo como se recomendó). Entera en Do mayor y con el ritmo ya puesto, para que lo
// único que cambie sea la forma. Trae «La línea» (R5, paso `linea`) y «El elástico» (R6, paso `elastico`).
// Una cima, más pasos que saltos y regresar por paso tras un salto son reglas de contrapunto (Open Music Theory), no leyes: la lección lo dice.
import { FORMAS, linea } from '../../theory/contorno.js'

/** Una pregunta de «¿Qué le pasa a esta?». */
const lePasa = (gs, correcta, explicacion, marcas) => ({
  pregunta: '¿Qué le pasa a esta melodía?',
  sonidos: [linea(gs)],
  opciones: ['No se mueve', 'Brinca todo el tiempo', 'Sube y nunca llega'],
  correcta,
  mezcla: { linea: { gs, marcas } },
  explicacion,
})
const pareja = (id, gs) => ({ sonido: linea(gs), nombre: FORMAS[id].nombre, linea: gs })

export default {
  id: '6.2',
  modulo: 6,
  titulo: 'Contorno: saltos y pasos',
  subtitulo: 'La forma que dibuja una melodía y a dónde llega',
  minutos: 16,
  resumen: [
    'Una melodía es **una línea** que sube y baja: ese dibujo es su contorno.',
    'Un **paso** va a la nota vecina y camina. Un **salto** se brinca al menos una y llama la atención.',
    'Después de un salto grande, **regresa por pasos**.',
    'Deja **una sola cima**, y que caiga en la palabra que importa.',
    'Son costumbres, no leyes: rómpelas cuando sepas qué ganas.',
  ],
  pasos: [
    // --- La forma ---
    {
      tipo: 'siente',
      titulo: 'Las mismas notas',
      lados: [
        { etiqueta: 'Una', emociones: 'Se queda en la cabeza', ejemplos: 'Sube, llega y regresa', linea: { gs: [0, 2, 4, 5, 4, 2, 1, 0] } },
        { etiqueta: 'La otra', emociones: 'Se te va', ejemplos: 'Las mismas, en otro orden', linea: { gs: [4, 0, 5, 2, 0, 4, 1, 2] } },
      ],
      nota: 'Las dos usan **las mismas ocho notas y el mismo ritmo**. Lo único que cambia es el dibujo: eso es el **contorno**.',
    },

    {
      tipo: 'linea',
      titulo: 'Dibuja y suena',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Pasa el dedo. Haz una que **suba**, una que **baje** y una que **vaya y vuelva**.',
        tituloBien: 'Tres formas, el mismo ritmo.',
        mensaje: 'Ninguna nota está mal: todas son de la escala. Cambiaste **hacia dónde va**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Cinco formas',
      parrafos: ['Casi cualquier frase se parece a una de estas.'],
      lineas: Object.values(FORMAS),
    },

    {
      tipo: 'emparejar',
      titulo: '¿Cuál es su dibujo?',
      rondas: [
        {
          pregunta: 'Oye cada frase y ponle su dibujo.',
          parejas: [pareja('sube', [1, 2, 3, 3, 4, 6, 7, 8]), pareja('baja', [8, 7, 5, 4, 4, 3, 2, 0]), pareja('arco', [1, 3, 4, 6, 7, 6, 3, 1]), pareja('valle', [6, 5, 3, 1, 0, 1, 3, 6])],
          explicacion: 'No hizo falta saber qué notas eran: **bastó con seguir la línea**.',
        },
      ],
    },

    {
      tipo: 'linea',
      titulo: 'Dibuja lo que oyes',
      objetivo: {
        tipo: 'oido',
        rondas: [
          {
            idea: 'Sigue la original con el dedo. **Cuenta la forma**, no la nota exacta.',
            linea: [0, 1, 2, 4, 5, 4, 2, 0],
            bien: '¡Eso! En gris, la original.',
            explicacion: 'Es **un arco**: sube cuatro veces y baja tres.',
          },
          {
            idea: 'Otra. Ojo: hay un lugar donde **se queda**.',
            linea: [6, 4, 2, 1, 1, 3, 5, 4],
            bien: '¡Eso! Hasta la que se repite.',
            explicacion: 'Baja, **se queda abajo una nota más** y sube. Repetir también dibuja.',
          },
        ],
      },
    },

    // --- Pasos y saltos ---
    {
      tipo: 'elastico',
      titulo: 'El elástico',
      objetivo: {
        tipo: 'explorar',
        forma: 'arco',
        desde: 1,
        instruccion: 'Es **la misma forma**. Estírala y encógela: arrastra hacia arriba o hacia abajo.',
        tituloBien: 'La misma forma, cuatro caracteres.',
        mensaje: 'Sin moverse casi habla. Con puro salto, **cuesta cantarla**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Paso o salto',
      parrafos: ['Un **paso** va a la nota vecina de la escala. Un **salto** se brinca al menos una.'],
      lineas: [
        { nombre: 'Por pasos', texto: 'Camina: es fácil de cantar.', linea: [2, 3, 4, 3, 2, 1, 2, 1] },
        { nombre: 'Con un salto', texto: 'Llama la atención justo ahí.', linea: [2, 3, 2, 1, 6, 5, 4, 3], marcas: [4] },
      ],
      nota: 'Se suele decir que los pasos calman y los saltos emocionan. Es una **costumbre**: con otro ritmo puede sentirse al revés.',
    },

    {
      tipo: 'elastico',
      titulo: '¿Cuánto la estiraron?',
      objetivo: {
        tipo: 'igualar',
        rondas: [
          {
            idea: 'Oye la original y **estira la tuya** hasta que suene igual.',
            forma: 'arco',
            desde: 0,
            es: 2,
            bien: '¡Eso! Camina en la punta y salta en las orillas.',
            explicacion: 'Mezcla las dos cosas, como **muchas melodías que se cantan**.',
          },
          {
            idea: 'Ahora un valle. **¿Cuánto se mueve?**',
            forma: 'valle',
            desde: 3,
            es: 1,
            bien: '¡Eso! No se salta ninguna nota.',
            explicacion: 'Va siempre **a la nota vecina**: baja tres y sube tres.',
          },
        ],
      },
    },

    {
      tipo: 'linea',
      titulo: 'Salta y regresa',
      pista: 'Un salto grande va de Do a Fa, o más lejos: **tres filas de distancia**.',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Esta solo camina. Ponle **un salto grande** y luego regresa **por un paso**.',
            pide: 'salta',
            desde: [0, 1, 2, 1, 2, 3, 2, 1],
            sol: [0, 1, 5, 4, 3, 2, 1, 0],
            avisos: { falta: 'Falta el salto grande: **tres filas o más** entre una nota y la que sigue.', regresa: 'Ya saltaste. Ahora la que sigue va a **la vecina, de regreso**.' },
            bien: '¡Eso! El salto llama y el paso lo recoge.',
            explicacion: 'Regresar por paso después de un salto grande es una regla vieja de los libros. **No es ley**, pero ayuda a cantarla.',
          },
          {
            idea: 'Ahora **salta hacia abajo** y regresa subiendo.',
            pide: 'salta',
            rumbo: -1,
            desde: [5, 4, 3, 4, 5, 4, 3, 4],
            sol: [5, 4, 0, 1, 2, 3, 4, 4],
            avisos: {
              falta: 'Falta el salto grande: **tres filas o más** entre una nota y la que sigue.',
              rumbo: 'Ese salto va hacia arriba. Aquí lo quieres **hacia abajo**.',
              regresa: 'Ya saltaste. Ahora la que sigue **sube a la vecina**.',
            },
            bien: '¡Eso! Se cae y se levanta.',
            explicacion: 'Es lo mismo al revés: **un salto y luego pasos** hacia el otro lado.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le pasa a esta?',
      rondas: [
        lePasa([4, 4, 4, 5, 4, 4, 4, 4], 0, 'Casi todo es **la misma nota**. Puede servir para hablar encima, pero no dibuja nada.'),
        lePasa([0, 5, 1, 7, 2, 8, 3, 6], 1, 'Si todo salta, **ningún salto llama la atención**. Y nadie la puede cantar.'),
        lePasa([0, 1, 1, 2, 3, 4, 5, 6], 2, 'La más alta es **la última**: sube, sube y se corta ahí.', [7]),
      ],
    },

    // --- La cima ---
    {
      tipo: 'linea',
      titulo: 'Una sola cima',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'La nota más alta sale **dos veces** y ninguna se siente como llegada. Deja una.',
            pide: 'cima',
            desde: [2, 4, 5, 4, 2, 5, 4, 2],
            sol: [2, 4, 5, 4, 2, 4, 3, 2],
            avisos: { varias: 'Las de oro están **igual de arriba**.', final: 'La cima quedó **hasta el final** y ya no hay regreso.' },
            bien: '¡Eso! Ahora se oye a dónde iba.',
            explicacion: 'Con bajar una, **la otra se vuelve la llegada**.',
          },
          {
            idea: 'Aquí llega **tres veces**. Que llegue una sola, **en la segunda mitad**.',
            pide: 'cima',
            entre: [4, 6],
            desde: [1, 3, 5, 3, 5, 3, 5, 1],
            sol: [1, 3, 4, 3, 4, 3, 6, 1],
            avisos: { varias: 'Las de oro están **igual de arriba**.', final: 'La cima quedó **hasta el final** y ya no hay regreso.', lugar: 'Ya es una sola, pero **llega muy pronto**.' },
            bien: '¡Eso! Las de antes se vuelven intentos.',
            explicacion: 'Casi llega, casi llega… **y llega**. Guardar la más alta hace esperar.',
          },
        ],
      },
    },

    {
      tipo: 'linea',
      titulo: 'Que se oiga esa palabra',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'La cima cae en «buscarte». Llévala a la que importa: **«nunca»**.',
            pide: 'palabra',
            letra: ['Ya', 'nun', 'ca', 'vuel', 'vo a', 'bus', 'car', 'te'],
            palabra: [1, 2],
            fuerte: 1,
            desde: [2, 1, 2, 3, 4, 5, 6, 4],
            sol: [2, 6, 5, 4, 3, 2, 1, 0],
            avisos: { varias: 'Las de oro están **igual de arriba**. Deja una sola.', acento: 'Ahí se oye **«nuncá»**. La sílaba fuerte es la otra.', otra: 'La nota más alta todavía está **en otra palabra**.' },
            bien: '¡Eso! Misma letra, y ahora pesa «nunca».',
            explicacion: 'La cima va en **nun**, la sílaba fuerte.',
          },
          {
            idea: 'Ahora que pese **«mañana»**.',
            pide: 'palabra',
            letra: ['Tal', 'vez', 'ma', 'ña', 'na', 'te', 've', 'a'],
            palabra: [2, 3, 4],
            fuerte: 3,
            desde: [2, 3, 2, 1, 2, 4, 6, 3],
            sol: [1, 2, 4, 6, 4, 3, 2, 1],
            avisos: { varias: 'Las de oro están **igual de arriba**. Deja una sola.', acento: { 2: 'Ahí se oye **«máñana»**. Busca la sílaba fuerte.', 4: 'Ahí se oye **«mañaná»**. Busca la sílaba fuerte.' }, otra: 'La nota más alta todavía está **en otra palabra**.' },
            bien: '¡Eso! Se oye antes que las demás.',
            explicacion: 'La cima va en **ña**. Alargar esa nota, o callar antes, también la haría pesar.',
          },
        ],
      },
    },

    {
      tipo: 'siente',
      titulo: 'Dónde pones la cima',
      lados: [
        { etiqueta: 'Al principio', emociones: 'Lo suelta todo de golpe', ejemplos: 'Un grito que se va apagando', linea: { gs: [4, 7, 5, 4, 3, 2, 1, 0], marcas: [1] } },
        { etiqueta: 'Casi al final', emociones: 'Te hace esperar', ejemplos: 'Juntar valor para decirlo', linea: { gs: [0, 1, 2, 3, 4, 5, 7, 4], marcas: [6] } },
      ],
      nota: 'Es **la misma frase al revés**. Un verso puede llegar pronto, y el coro guardarse lo más alto.',
    },

    {
      tipo: 'linea',
      titulo: 'Tu línea',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Dibuja la tuya sobre **cuatro acordes**. Aquí no hay respuesta correcta.',
        acordes: ['C', 'G', 'Am', 'F'],
        tituloBien: 'Esa es tu línea.',
        mensaje: 'Se queda en tu dispositivo. Tararéala: si la recuerdas sin ver, **va bien**.',
      },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: la misma frase, dos veces',
      minutos: 20,
      objetivo: 'Oír en tu propia melodía qué hace un salto grande.',
      pasos: [
        'Pon un **loop de cuatro acordes** tuyo.',
        'En otro canal, abre el Piano roll y prende las notas fantasma (**Alt + V**) para ver los acordes detrás.',
        'Elige tu escala en **Snap to scale**.',
        'Escribe **ocho notas** que se muevan solo por pasos.',
        'Duplícalas con **Ctrl + B**. En la copia, mete **un salto grande** y regresa por pasos.',
        'Revisa que la nota **más alta** salga una sola vez.',
        'Apaga todo y **tararea las dos**.',
      ],
      consejo: 'Cambia solo las alturas: con **el mismo ritmo** se oye mejor qué hizo el salto.',
      reflexion: '¿Cuál de las dos te salió sin pensar?',
    },
  ],
}
