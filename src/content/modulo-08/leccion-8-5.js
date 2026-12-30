// Lección 8.5 (se ve como A4.5) — Modos para cine y videojuegos.
// Propuesta aprobada: https://claude.ai/artifact/D4qHKDLXpFzsm81kh2G8De (todo como se recomendó). Trae «El mapa» (R26, paso `mundo`) y «La escena» (R27, paso `escena`).
// La casa se queda en Do. «Más oscuro» = más notas bajas (A4.2); nunca se califica qué emoción es cada modo.
// Los cuatro ejemplos se leyeron en Hooktheory: aquí suena uno nuestro en su modo, nunca la pieza, y el botón lleva a la original.
import { modoDe, oscuro, suenaMundo } from '../../theory/cine.js'
import { suenaColor } from '../../theory/colorModos.js'

const tema = (modo, etiqueta = 'Escuchar', x = {}) => suenaMundo([[modo, 2]], { etiqueta, ...x })
const doble = (a, b) => suenaMundo([[a, 2], [b, 2]])
/** `b` entra en su compás (semicorchea 32) o antes, cortando. */
const pasa = (a, b, corte) => suenaMundo([[a, 2], [b, 2]], { corte })
const acordes = (l, bajo, etiqueta, veces) => suenaColor({ esc: modoDe('mayor').esc, acordes: l, bajo, etiqueta, veces, bpm: 104 })
const ACLARO = ['Aclaró', 'Oscureció']
const haciaDonde = (a, b, explicacion) => ({ pregunta: 'El tema suena dos veces. ¿Y la segunda?', sonidos: [doble(a, b)], opciones: ACLARO, ordenFijo: true, correcta: oscuro(b) < oscuro(a) ? 0 : 1, explicacion })
const ejemplo = (nombre, texto, modo, tonica, camino) => ({ nombre, texto, dato: modoDe(modo).nombre, sonido: tema(modo), enlace: { etiqueta: `Oír la original${tonica ? ` (en ${tonica})` : ''}`, href: `https://www.hooktheory.com/theorytab/view/${camino}` } })

export default {
  id: '8.5',
  modulo: 8,
  titulo: 'Modos para cine y videojuegos',
  subtitulo: 'La casa se queda y la historia cambia',
  minutos: 17,
  resumen: [
    'Si la **casa**, el tempo y la melodía se quedan, cambiar de modo **es el mismo mundo con otra luz**.',
    'El cambio espera al **siguiente compás**: así no se siente cortado.',
    'Un **vaivén** da vueltas sin cerrar. Un V – I cierra, y al repetirse se nota.',
    'El peligro entra como **capa**: bombo y bajo encima de lo mismo.',
    'Un compás dura **240 ÷ BPM** segundos. A 120, son 2.',
    'Para que un golpe caiga justo, mueve el **tempo** hasta que ahí empiece un compás.',
  ],
  pasos: [
    // --- La misma puerta ---
    {
      tipo: 'siente',
      titulo: '¿Entrarías?',
      escena: 'puerta',
      frase: 'Alguien llega a una puerta cerrada. ¿Qué hay detrás?',
      lados: [
        { etiqueta: '1', emociones: 'Quizá un jardín', sonido: tema('lidio') },
        { etiqueta: '2', emociones: 'Quizá un viaje', sonido: tema('dorico') },
        { etiqueta: '3', emociones: 'Quizá mejor no', sonido: tema('frigio') },
      ],
    },

    {
      tipo: 'mundo',
      titulo: 'Camina',
      objetivo: { tipo: 'explorar', modos: ['lidio', 'dorico', 'frigio'], tituloBien: 'La música te sigue.', mensaje: 'El modo nuevo esperó al **siguiente compás** para entrar.' },
    },

    {
      tipo: 'texto',
      titulo: 'Qué se quedó quieto',
      parrafos: ['La **casa**, el **tempo** y la **melodía** no cambiaron. Solo unas notas subieron o bajaron medio tono.', 'Por eso parece el mismo mundo, con otra luz.'],
      sonidos: [suenaMundo([['lidio', 2], ['dorico', 2], ['frigio', 2]], { etiqueta: 'Lidio, dórico, frigio' })],
      nota: 'En los videojuegos esto se llama **música adaptativa**: cambia con lo que haces.',
    },

    // --- Música que te sigue ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál cambió a tiempo?',
      rondas: [
        { pregunta: '¿Cuál **esperó** al compás?', sonidos: [pasa('mayor', 'dorico', 32), pasa('mayor', 'dorico', 26)], correcta: 0, mezclar: true, explicacion: 'El otro cortó el tema **a la mitad** y se perdió el pulso.' },
        { pregunta: '¿Y aquí?', sonidos: [pasa('menor', 'lidio', 32), pasa('menor', 'lidio', 23)], correcta: 0, mezclar: true, explicacion: 'Hasta un cambio **grande** se siente natural si llega con el compás.' },
      ],
    },

    {
      tipo: 'mundo',
      titulo: 'Cada zona, su color',
      objetivo: {
        tipo: 'repartir',
        rondas: [
          { idea: 'Que **oscurezca** en cada zona.', de: ['mayor', 'mayor', 'mayor'], es: ['mayor', 'dorico', 'frigio'], regla: 'oscurece', bien: 'Cada vez más oscuro.', explicacion: 'Cada zona **baja** alguna nota más. La casa nunca se movió.' },
          { idea: 'Todo en **menor**, y en la cueva se aclara.', de: ['menor', 'menor', 'mayor'], es: ['menor', 'frigio', 'dorico'], regla: 'respira', bien: 'La cueva respira.', explicacion: 'Siguen siendo tres zonas en **menor**. Dórico es la más clara.' },
          { idea: 'Del pueblo en **mayor** a la cueva más oscura, por un bosque en **menor**.', de: ['dorico', 'mayor', 'dorico'], es: ['mixolidio', 'menor', 'frigio'], regla: 'baja', bien: 'De la luz a la cueva.', explicacion: 'Se entra con luz y se acaba a oscuras, **sin un solo corte**.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Sin final',
      parrafos: ['Un jugador puede quedarse diez minutos en el pueblo. Tu música tiene que **dar vueltas** sin cansar.', 'Un V – I **cierra**, y al volver a empezar se nota la costura. Un vaivén nunca cierra.'],
      sonidos: [acordes(['C', 'F', 'G', 'C'], ['C2', 'F2', 'G2', 'C2'], 'Con final: C – F – G – C', 2), acordes(['C', 'D'], null, 'Sin final: C – D', 4)],
    },

    {
      tipo: 'mundo',
      titulo: 'Se acerca algo',
      objetivo: { tipo: 'explorar', enemigo: true, modos: ['mixolidio', 'dorico', 'frigio'], tituloBien: 'Llegó y se fue.', mensaje: 'Es una **capa**: bombo y bajo encima de lo mismo. Al quitarla, nada se cortó.' },
    },

    // --- Música para una escena ---
    {
      tipo: 'texto',
      titulo: 'El momento',
      parrafos: ['En el cine, lo que pasa en la pantalla tiene un **segundo exacto**.'],
      escena: { t: 8, hay: 'jardin', va: 'menor', viene: 'lidio', bpm: 120, versiones: [['Antes', 3], ['Justo', 4], ['Después', 5]] },
      nota: 'Llegar antes o después también se usa: **avisa** o **deja en suspenso**. Pero que sea a propósito.',
    },

    {
      tipo: 'escena',
      titulo: 'Que caiga justo',
      objetivo: {
        rondas: [
          { idea: 'Se abre a **un jardín**.', t: 8, hay: 'jardin', va: 'menor', viene: 'lidio', es: [120, 4], bien: '¡Justo!', explicacion: 'A 120, **cuatro** compases son 8 segundos. A 90 también cae, con **tres**.' },
          { idea: 'Algo te mira. Ve lento: a **90 o menos**.', t: 9, hay: 'ojos', va: 'menor', viene: 'frigio', max: 90, es: [80, 3], bien: '¡Justo!', explicacion: 'A 80, **tres** compases son 9 segundos.' },
          { idea: '¡La salida! Corre: a **110 o más**.', t: 7.5, hay: 'salida', va: 'dorico', viene: 'mixolidio', min: 110, es: [128, 4], bien: '¡Justo!', explicacion: 'A 128, **cuatro** compases son 7,5 segundos.' },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿En qué compás?',
      intro: 'Un compás dura **240 ÷ BPM** segundos.',
      rondas: [
        { pregunta: 'A **120**, algo pasa en el segundo **8**. ¿Con qué compás cae?', sonidos: [suenaMundo([['menor', 4], ['lidio', 1, { golpe: true }]], { bpm: 120, etiqueta: 'Oír y contar' })], opciones: ['El 3', 'El 4', 'El 5', 'El 8'], ordenFijo: true, correcta: 2, explicacion: 'Cada compás dura **2 segundos**. Pasan cuatro enteros y el golpe abre el **5**.' },
        { pregunta: 'A **80**, algo pasa en el segundo **6**. ¿Con qué compás cae?', sonidos: [suenaMundo([['dorico', 2], ['frigio', 1, { golpe: true }]], { bpm: 80, etiqueta: 'Oír y contar' })], opciones: ['El 2', 'El 3', 'El 4', 'El 6'], ordenFijo: true, correcta: 1, explicacion: 'Cada compás dura **3 segundos**. Pasan dos enteros y el golpe abre el **3**.' },
      ],
    },

    // --- El tema vuelve ---
    {
      tipo: 'texto',
      titulo: 'Un tema, cuatro historias',
      parrafos: ['El héroe tiene **su melodía**. Se reconoce siempre, y siempre le pasa otra cosa.'],
      sonidos: [tema('dorico', 'Sale de viaje: dórico'), tema('lidio', 'Encuentra algo: lidio'), tema('mixolidio', 'Descansa: mixolidio'), tema('frigio', 'Lo siguen: frigio')],
      nota: 'La historia de cada uno la inventamos nosotros. **¿Tú qué le pondrías?**',
    },

    {
      tipo: 'emparejar',
      titulo: '¿Cómo viene el héroe?',
      rondas: [
        {
          pregunta: 'El mismo tema en cuatro modos',
          parejas: ['lidio', 'mixolidio', 'dorico', 'frigio'].map((m) => ({ sonido: tema(m), nombre: modoDe(m).nombre })),
          explicacion: 'Primero, ¿**mayor o menor**? Luego, su nota: **Fa♯** en lidio, **Si♭** en mixolidio, **La** en dórico, **Re♭** en frigio.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Aclaró u oscureció?',
      rondas: [
        haciaDonde('menor', 'lidio', 'De menor a **lidio**: de las notas más bajas a las más altas.'),
        haciaDonde('mayor', 'dorico', 'De mayor a **dórico**: bajaron el Mi y el Si.'),
        haciaDonde('frigio', 'dorico', 'De frigio a **dórico**: subieron el Re♭ y el La♭. Sigue en menor.'),
      ],
    },

    // --- En tu música ---
    {
      tipo: 'texto',
      titulo: 'Ya los habías oído',
      parrafos: ['Al tocarlos suena **un ejemplo nuestro** en el mismo modo. La original está en su botón.'],
      fichas: {
        nombre: 'Pieza',
        dato: 'Modo',
        filas: [
          ejemplo('Tema de Yoda', 'John Williams · Star Wars', 'lidio', 'Do', 'john-williams/yodas-theme'),
          ejemplo('Good Egg Galaxy', 'Super Mario Galaxy · casi todo', 'mixolidio', 'Do', 'nintendo/super-mario-galaxy---good-egg-galaxy'),
          ejemplo('Mundo Oscuro', 'Koji Kondo · Zelda: A Link to the Past', 'dorico', 'Do', 'koji-kondo/dark-world-theme---the-legend-of-zelda-alttp'),
          ejemplo('Castillo de Hyrule', 'Koji Kondo · The Legend of Zelda', 'frigio', 'Sol', 'koji-kondo/legend-of-zelda---hyrule-castle'),
        ],
      },
    },

    {
      tipo: 'mundo',
      titulo: 'Tu mapa',
      objetivo: { tipo: 'libre', mensaje: 'Ese mundo es tuyo. Queda guardado en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: ponle música a una escena',
      minutos: 25,
      objetivo: 'Que la música cambie justo cuando pasa algo en un video tuyo.',
      pasos: [
        'Elige un video tuyo de unos **15 segundos** donde pase algo: se abre una puerta, alguien voltea, salta tu perro.',
        'Anota el **segundo exacto** en que pasa.',
        'Busca un tempo en el que ahí **empiece un compás**: a 120, cuatro compases son 8 segundos.',
        'Haz un patrón de un compás con el bajo en **Do** y una melodía corta en Do menor.',
        '**Clónalo** y cambia una nota: La♭ por **La** (dórico), o Re por **Re♭** (frigio) si da miedo.',
        'En la Playlist pon el primero **hasta ese compás**, y desde ahí el segundo.',
        'Reproduce el video **sin sonido** y tu música al mismo tiempo.',
        'Cambia el segundo patrón por uno en **lidio** y vuelve a verlo. Escribe abajo qué historia cuenta cada uno.',
      ],
      consejo: 'Si te cuesta arrancarlos juntos, cuenta **3, 2, 1** en voz alta y dale a los dos.',
      reflexion: '¿Qué historia contaba tu video con cada modo?',
    },
  ],
}
