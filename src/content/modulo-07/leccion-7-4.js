// Lección 7.4 (se ve como A3.4) — Conducción de voces.
// Propuesta aprobada: https://claude.ai/artifact/1uqLANbHY5m2YsUd3cy6a7 (todo como se recomendó). Trae «Mueve lo justo» (P13, paso `justo`) y «Los hilos» (R16, paso `hilos`).
// Todo con séptimas. Las extensiones son la A3.2; los sus, la A3.3; los géneros que viven de esto, la A3.5.
// Las voces se mueven poco y el bajo salta: https://viva.pressbooks.pub/openmusictheory/chapter/jazz-voicings/ · «nadie salta más de un paso» es regla nuestra, para calificar.
// Una, dos o tres notas según la distancia: comprobado con todas las parejas de séptimas de la escala mayor (docs/pruebas/voces.mjs).
import { acordes, arriba, deUnoAOtro, suenaVoces, todas } from '../../theory/voces.js'
import { midi } from '../../theory/notas.js'

const l = (texto) => texto.split(' ')
/** Dos acordes seguidos, escritos con sus notas. */
const dos = (a, b) => ({ sonidos: [deUnoAOtro(l(a), l(b))], mezcla: { hilos: { vs: [l(a), l(b)], marca: true } } })
const ficha = (nombre, texto, dato, a, b) => ({ nombre, texto, dato, sonido: deUnoAOtro(l(a), l(b)) })
/** Una progresión y el dibujo de su voz de arriba, para emparejar. */
const suLinea = (nombre, texto, pos) => ({ nombre, sonido: suenaVoces(texto, pos), linea: arriba(todas(acordes(texto), l(pos).map(midi))) })

const LOOP = 'Cmaj7 Am7 Fmaj7 G7'
const POP = 'Am7 Fmaj7 Cmaj7 G7'
const REGADO = 'C4 A3 F4 G3'
const JUNTO = 'C4 C4 C4 D4'

export default {
  id: '7.4',
  modulo: 7,
  titulo: 'Conducción de voces',
  subtitulo: 'Cada nota de un acorde sigue su propio camino',
  minutos: 16,
  resumen: [
    'De un acorde a otro, cada voz **se queda**, da **un paso** o **salta**.',
    'Con séptimas: a una tercera se mueve **1** nota; a una cuarta o quinta, **2**; al vecino, **3**.',
    'Las voces se mueven poco. El **bajo** sí salta.',
    'La voz de **arriba** es la que se tararea: elígela como una melodía.',
    'Mover todo **en bloque** también vale: suena a sample, con más golpe.',
  ],
  pasos: [
    // --- ¿Quién se mueve? ---
    {
      tipo: 'elegir',
      titulo: '¿Cuántas cambiaron?',
      intro: 'Dos acordes de cuatro notas.',
      rondas: [
        {
          pregunta: 'De **Cmaj7** a **Am7**, ¿cuántas notas cambian?',
          ...dos('C4 E4 G4 B4', 'C4 E4 G4 A4'),
          opciones: ['Una', 'Dos', 'Tres', 'Las cuatro'],
          ordenFijo: true,
          correcta: 0,
          explicacion: 'Solo **Si** baja a **La**. Do, Mi y Sol son de los dos.',
        },
      ],
    },

    {
      tipo: 'justo',
      titulo: 'Mueve lo justo',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { de: 'Cmaj7', a: 'Am7', desde: 'C4 E4 G4 B4', asi: 'C4 E4 G4 A4', min: 1, explicacion: 'Solo el **Si** bajó a La. Las otras tres son de los dos acordes.' },
          { de: 'Dm7', a: 'G7', desde: 'C4 D4 F4 A4', asi: 'B3 D4 F4 G4', min: 2, explicacion: '**Re y Fa** se quedan. Do y La bajan un paso.' },
          { de: 'Fmaj7', a: 'G7', desde: 'C4 E4 F4 A4', asi: 'B3 D4 F4 G4', min: 3, explicacion: 'Solo **Fa** se queda. Con el acorde vecino comparten una nada más.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Una, dos o tres',
      parrafos: ['Mira qué tan lejos queda la **fundamental** y ya sabes cuántas se mueven.'],
      fichas: {
        nombre: 'Camino',
        dato: 'Se mueven',
        filas: [
          ficha('Una tercera', 'Cmaj7 → Am7', '1', 'C4 E4 G4 B4', 'C4 E4 G4 A4'),
          ficha('Cuarta o quinta', 'Dm7 → G7', '2', 'C4 D4 F4 A4', 'B3 D4 F4 G4'),
          ficha('El vecino', 'Fmaj7 → G7', '3', 'C4 E4 F4 A4', 'B3 D4 F4 G4'),
        ],
      },
      nota: 'Va con las **séptimas de una misma escala**.',
    },

    {
      tipo: 'elegir',
      titulo: 'Dilo antes de tocar',
      intro: 'Cuenta desde la fundamental.',
      rondas: [
        {
          pregunta: 'De **Em7** a **Cmaj7**, ¿cuántas **se quedan**?',
          opciones: ['Una', 'Dos', 'Tres'],
          ordenFijo: true,
          correcta: 2,
          mezcla: dos('D4 E4 G4 B4', 'C4 E4 G4 B4').mezcla,
          explicacion: 'De Mi a Do hay una **tercera**: solo Re baja a Do.',
        },
        {
          pregunta: 'De **Am7** a **Dm7**, ¿cuántas **se quedan**?',
          opciones: ['Una', 'Dos', 'Tres'],
          ordenFijo: true,
          correcta: 1,
          mezcla: dos('C4 E4 G4 A4', 'C4 D4 F4 A4').mezcla,
          explicacion: 'De La a Re hay una **cuarta**: La y Do se quedan.',
        },
        {
          pregunta: 'De **G7** a **Am7**, ¿cuántas **se quedan**?',
          opciones: ['Una', 'Dos', 'Tres'],
          ordenFijo: true,
          correcta: 0,
          mezcla: dos('B3 D4 F4 G4', 'C4 E4 G4 A4').mezcla,
          explicacion: 'Son **vecinos**: solo comparten Sol.',
        },
      ],
    },

    // --- Cuatro voces a la vez ---
    {
      tipo: 'hilos',
      titulo: 'Que nadie salte',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'De puntos = **salta**. Quítalos todos.', acordes: LOOP, pide: 'nadie', desde: REGADO, asi: JUNTO, bien: 'Nadie salta.', explicacion: 'Los mismos cuatro acordes, y la mano **casi no se mueve**.' },
          { idea: 'Ahora en **La menor**.', acordes: 'Am7 Fmaj7 Dm7 Em7', pide: 'nadie', desde: 'A3 F4 D4 E4', asi: 'C4 C4 C4 D4', bien: 'Nadie salta.', explicacion: 'Entre Am7 y Fmaj7, y entre Fmaj7 y Dm7, se mueve **una sola**.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'El bajo sí salta',
      parrafos: ['Las voces se quedan cerca. El **bajo** va de una fundamental a otra, y ese salto **se siente bien**.'],
      sonidos: [suenaVoces(LOOP, JUNTO, { etiqueta: 'Las voces', solo: 'voces' }), suenaVoces(LOOP, JUNTO, { etiqueta: 'El bajo', solo: 'bajo' }), suenaVoces(LOOP, JUNTO, { etiqueta: 'Juntos' })],
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué voz se movió?',
      intro: 'Solo cambia **una** nota.',
      rondas: [
        { pregunta: '¿Cuál se movió?', ...dos('F4 A4 C5 E5', 'F4 A4 C5 D5'), opciones: ['La de arriba', 'Una de en medio', 'La de abajo'], ordenFijo: true, correcta: 0, explicacion: 'Arriba, **Mi** bajó a **Re**.' },
        { pregunta: '¿Y aquí?', ...dos('D4 E4 G4 B4', 'C4 E4 G4 B4'), opciones: ['La de arriba', 'Una de en medio', 'La de abajo'], ordenFijo: true, correcta: 2, explicacion: 'Abajo, **Re** bajó a **Do**.' },
        { pregunta: '¿Y en este?', ...dos('C4 E4 F4 A4', 'C4 D4 F4 A4'), opciones: ['La de arriba', 'Una de en medio', 'La de abajo'], ordenFijo: true, correcta: 1, explicacion: 'En medio, **Mi** bajó a **Re**. Es la que más se esconde.' },
      ],
    },

    // --- La de arriba canta ---
    {
      tipo: 'texto',
      titulo: 'Lo que se tararea',
      parrafos: ['Son los mismos acordes. Solo cambia **cuál nota queda arriba**, y ya parece otra canción.'],
      sonidos: [suenaVoces(LOOP, 'C4 C4 C4 B3', { etiqueta: 'Arriba: Si · La · La · Sol' }), suenaVoces(LOOP, 'E4 E4 E4 F4', { etiqueta: 'Arriba: Do · Do · Do · Re' })],
      nota: 'Suele ser **la que más se oye**.',
    },

    {
      tipo: 'hilos',
      titulo: 'Que baje',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'La de arriba **nunca sube**, y nadie salta.', acordes: 'Dm7 G7 Cmaj7 Am7', pide: 'baja', desde: 'D4 G4 C4 A3', asi: 'D4 D4 C4 C4', bien: 'Baja sin brincos.', explicacion: 'Arriba queda una línea que **se queda o baja un paso**.' },
        ],
      },
    },

    {
      tipo: 'hilos',
      titulo: 'La melodía manda',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'Que la de arriba caiga **en su aro**.', acordes: 'Fmaj7 G7 Em7 Am7', pide: 'canta', mel: ['A4', 'B4', 'B4', 'C5'], desde: 'F4 G4 E4 A3', asi: 'C4 D4 D4 E4', bien: 'Los acordes cantan.', explicacion: '**La · Si · Si · Do**: la melodía eligió la posición de cada acorde.' },
          { idea: 'Otra melodía, ahora en **Sol**.', acordes: 'Gmaj7 Em7 Cmaj7 D7', pide: 'canta', mel: ['B4', 'B4', 'C5', 'D5'], desde: 'G3 E4 C4 D4', asi: 'D4 D4 E4 F#4', bien: 'Los acordes cantan.', explicacion: '**Si · Si · Do · Re**: sube poco a poco hasta el D7.' },
        ],
      },
    },

    {
      tipo: 'emparejar',
      titulo: '¿Cuál es su línea?',
      rondas: [
        {
          pregunta: 'Sigue la de arriba.',
          parejas: [suLinea('Casi quieta', LOOP, 'C4 C4 C4 B3'), suLinea('Sube', LOOP, 'B3 C4 E4 F4'), suLinea('Baja', LOOP, 'G4 E4 C4 B3')],
          explicacion: 'Los mismos cuatro acordes con **tres melodías**.',
        },
        {
          pregunta: 'Otro loop. Sigue la de arriba.',
          parejas: [suLinea('Sube y regresa', POP, 'A3 E4 C4 B3'), suLinea('Baja y regresa', POP, 'G4 C4 C4 F4'), suLinea('Se queda y sube', POP, 'E4 E4 E4 F4')],
          explicacion: 'Con la posición de cada acorde **decides el dibujo**.',
        },
      ],
    },

    // --- Romper la regla ---
    {
      tipo: 'texto',
      titulo: 'Todos en bloque',
      parrafos: ['Un sample de un acorde, tocado en varias teclas: **todas las voces saltan juntas**, lo mismo y a la vez.'],
      sonidos: [suenaVoces('Am7 Cm7 Dm7 Cm7', 'A3 C4 D4 C4', { etiqueta: 'El mismo Am7, en otras teclas' })],
      nota: 'Se sale de la escala, y **es a propósito**. Es muy común en house y en beats con samples.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Hilos o bloque?',
      intro: '¿Cada voz por su lado, o todas juntas?',
      rondas: [
        { pregunta: '¿Cuál va **en bloque**?', sonidos: [suenaVoces('Dm7 Em7 Fmaj7 Em7', 'D4 E4 F4 E4'), suenaVoces('Dm7 Em7 Fmaj7 Em7', 'D4 D4 E4 D4')], mezclar: true, correcta: 0, explicacion: 'Todas suben y bajan **lo mismo**. En la otra, algunas notas se quedan.' },
        { pregunta: '¿Cuál va **por hilos**?', sonidos: [suenaVoces(POP, 'E4 E4 E4 D4'), suenaVoces(POP, 'A3 F4 C4 G3')], mezclar: true, correcta: 0, explicacion: 'Cada voz se queda o da **un paso**. La otra brinca completa.' },
      ],
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      intro: 'El mismo loop, de las dos formas.',
      lados: [
        { etiqueta: 'Por hilos', emociones: 'Conectado, suave', ejemplos: 'Un acorde se derrite en el otro.', sonido: suenaVoces(LOOP, JUNTO) },
        { etiqueta: 'En bloque', emociones: 'Cortado, con golpe', ejemplos: 'Cada acorde llega y se planta.', sonido: suenaVoces(LOOP, REGADO) },
      ],
    },

    {
      tipo: 'hilos',
      titulo: 'Tu loop, voz por voz',
      objetivo: {
        tipo: 'libre',
        tituloBien: 'Ese es tuyo.',
        mensaje: 'Se queda guardado en este teléfono.',
      },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu loop, voz por voz',
      minutos: 20,
      objetivo: 'Cuatro acordes en los que cada voz tiene su camino.',
      pasos: [
        'Abre un loop tuyo de cuatro acordes **con séptima**.',
        '**Clona el patrón** y trabaja en la copia.',
        'Pon el **bajo en otro canal**, con la fundamental de cada acorde.',
        'En el **Piano roll**, pinta de un color distinto cada voz, de abajo arriba.',
        'Donde un color salte, sube o baja esa nota una octava con **Ctrl + ↑ o ↓**.',
        'Oye solo el color de **arriba**: ¿se puede tararear?',
        'Si no, cambia de posición un acorde y vuelve a oírlo.',
        'Compara los dos patrones.',
      ],
      consejo: 'Si queda muy plano, deja **un solo salto**: ahí es donde se va a notar.',
      reflexion: '¿Qué canta tu voz de arriba?',
    },
  ],
}
