// Lección 8.1 (se ve como A4.1) — Los modos. Abre Armonía 4.
// Propuesta aprobada: https://claude.ai/artifact/Lc8jzBJ2pMXVYaDhUooJkW (todo como se recomendó). Trae «La casa» (R19, paso `casa`) y «Su lugar» (P14, paso `suLugar`).
// Las mismas siete notas con otra casa: nombres, fórmula, su lugar en el círculo y cómo se fija una casa.
// Los siete modos y las maneras de fijar la casa (repetirla, alargarla, dejarla en el bajo, terminar en ella): https://viva.pressbooks.pub/openmusictheory/chapter/diatonic-modes/
// Quedan para la A4.2: la casa quieta y la nota que cambia, de claro a oscuro, los vaivenes de acordes, las canciones y nombrar un modo de oído. Los apodos son nuestros.
import { MODOS, blanca, nomBlanca, pasosDe, suenaCasa } from '../../theory/modos.js'

const en = (casa, etiqueta, mas = {}) => suenaCasa({ casa, etiqueta, ...mas })
const escala = (casa, etiqueta = 'Escuchar') => en(casa, etiqueta, { escala: true, bateria: false })
/** Una melodía sola, sin la casa debajo. */
const sola = (mel, etiqueta, mas = {}) => suenaCasa({ mel, casa: 1, debajo: null, etiqueta, ...mas })
const PIANO = { startOctave: 4, octaves: 2 }
const CAJAS = [
  { id: 'mayor', nombre: 'Más mayor', detalle: 'su 3.ª, a 2 tonos' },
  { id: 'menor', nombre: 'Más menor', detalle: 'su 3.ª, a tono y medio' },
]
const ficha = (i) => ({ nombre: MODOS[i].nombre, detalle: pasosDe(i).slice(0, 2).join(' '), sonido: escala(i), caja: MODOS[i].mayor ? 'mayor' : 'menor' })

export default {
  id: '8.1',
  modulo: 8,
  titulo: 'Los modos',
  subtitulo: 'Las mismas siete notas, con otra casa',
  minutos: 17,
  resumen: [
    'Un **modo** son las siete notas de una escala mayor con **otra casa**.',
    'En las teclas blancas: Do **jónico**, Re **dórico**, Mi **frigio**, Fa **lidio**, Sol **mixolidio**, La **eólico**, Si **locrio**.',
    'La fórmula es la misma, **empezada en otro punto**.',
    'En el círculo, cada modo vive **siempre a los mismos lugares** de su mayor.',
    'La casa se fija: **repítela**, **alárgala**, déjala **en el bajo** o **termina** en ella.',
  ],
  pasos: [
    // --- Mismas notas, otra casa ---
    {
      tipo: 'elegir',
      titulo: '¿Qué cambió?',
      intro: 'Solo una cosa.',
      rondas: [
        {
          pregunta: '¿Qué cambió de la **1** a la **2**?',
          sonidos: [en(0, '1'), en(1, '2')],
          opciones: ['La melodía', 'El bajo', 'El tempo'],
          correcta: 1,
          explicacion: 'La melodía es **idéntica**. El bajo pasó de Do a **Re**, y con él, la casa.',
        },
      ],
    },

    {
      tipo: 'casa',
      titulo: 'Las siete casas',
      objetivo: { tipo: 'explorar', tituloBien: 'Siete casas, las mismas teclas.', mensaje: 'La melodía nunca cambió. Cambió **dónde descansa**.' },
    },

    {
      tipo: 'texto',
      titulo: 'Dos ya las conocías',
      parrafos: ['Con la casa en **Do** es la escala mayor. Con la casa en **La**, la menor.'],
      sonidos: [escala(0, 'Casa en Do: mayor'), escala(5, 'Casa en La: menor')],
      nota: 'Las otras cinco también tienen nombre. Ahí vamos.',
    },

    {
      tipo: 'casa',
      titulo: 'Encuentra la casa',
      objetivo: {
        tipo: 'buscar',
        rondas: [
          { idea: '¿Dónde está la casa del **original**?', desde: 0, es: 4, bien: '¡En Sol!', explicacion: 'Con la casa en Sol se llama **mixolidio**.' },
          { idea: 'Otra. ¿Y **esta**?', desde: 4, es: 1, bien: '¡En Re!', explicacion: 'Con la casa en Re se llama **dórico**.' },
        ],
      },
    },

    // --- Siete nombres ---
    {
      tipo: 'texto',
      titulo: 'Cómo se llaman',
      parrafos: ['Cada casa le da su nombre a la escala. A cada una se le dice **modo**.'],
      fichas: {
        nombre: 'Modo',
        dato: 'Casa',
        filas: MODOS.map((m, i) => ({ nombre: m.nombre[0].toUpperCase() + m.nombre.slice(1), texto: `${m.apodo[0].toUpperCase()}${m.apodo.slice(1)}.`, dato: nomBlanca(i), sonido: escala(i) })),
      },
      nota: 'Eso es **en las teclas blancas**. Enseguida, en cualquier tonalidad.',
    },

    {
      tipo: 'tocar',
      titulo: 'La fórmula, corrida',
      intro: 'La de la mayor, **T T S T T T S**, empezada en otro punto.',
      objetivo: {
        tipo: 'formula',
        rondas: [
          { desde: 'D4', pasos: pasosDe(1), titulo: '¡Re dórico!', mensaje: '**T S T T T S T**: la misma, empezando en el segundo paso.' },
          { desde: 'G4', pasos: pasosDe(4), titulo: '¡Sol mixolidio!', mensaje: '**T T S T T S T**: ahora desde el quinto. Todas blancas otra vez.' },
        ],
      },
      piano: PIANO,
    },

    {
      tipo: 'casa',
      titulo: 'Por su nombre',
      objetivo: {
        tipo: 'buscar',
        rondas: [
          { idea: 'Pon la casa en el **frigio**.', nombre: true, desde: 0, es: 2, pista: 'El frigio empieza **apretado**: su primer paso es **S**.', bien: '¡Mi frigio!', explicacion: 'Empieza con un **semitono**: Mi–Fa.' },
          { idea: 'Ahora, en el **lidio**.', nombre: true, desde: 5, es: 3, pista: 'El lidio empieza con **tres tonos** seguidos.', bien: '¡Fa lidio!', explicacion: '**T T T** al empezar: Fa, Sol, La, Si.' },
        ],
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Más mayor o más menor?',
      ayuda: 'Escucha un modo y toca su caja',
      rondas: [
        {
          pregunta: 'Decide **la tercera nota**.',
          cajas: CAJAS,
          fichas: [0, 1, 2, 3, 4, 5].map(ficha),
          explicacion: 'Si empieza con **T T**, su 3.ª es mayor: jónico, lidio y mixolidio. Los otros tres la tienen menor.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'El que no descansa',
      parrafos: ['El **locrio** tiene la 5.ª **medio tono corta**. Sin una 5.ª firme, la casa se tambalea.'],
      sonidos: [
        { etiqueta: 'La y su 5.ª', notas: [[blanca(26), blanca(30)]], duracion: 1.8 },
        { etiqueta: 'Si y su 5.ª', notas: [[blanca(27), blanca(31)]], duracion: 1.8 },
        en(6, 'La melodía en Si'),
      ],
      nota: 'Por eso casi nadie vive ahí. Basta con saber que existe.',
    },

    // --- En cualquier tonalidad ---
    {
      tipo: 'suLugar',
      titulo: 'Su lugar no cambia',
      objetivo: {
        tipo: 'encontrar',
        rondas: [
          { mayor: 'C', modo: 1, pista: 'En las teclas blancas ya lo tocaste. **Cuenta** cuántos lugares hay desde Do.' },
          { mayor: 'G', modo: 1, pista: 'Las siete giraron juntas. **Los mismos lugares**, ahora desde Sol.' },
          { mayor: 'Bb', modo: 3, pista: 'En Do mayor, el lidio era Fa. ¿**De qué lado** de Do queda?' },
          { mayor: 'D', modo: 2, pista: 'En Do mayor, el frigio era Mi: **cuatro lugares** a la derecha.' },
        ],
      },
    },

    {
      tipo: 'circulo',
      titulo: '¿De qué mayor sale?',
      intro: 'Al revés: tienes la casa y buscas **las notas**.',
      rondas: [
        { pregunta: '**Sol dórico**. ¿De qué mayor son sus notas?', correcta: 'F', menores: false, resaltar: ['G'], pista: 'El dórico va dos lugares **a la derecha** de su mayor: cuenta hacia atrás.', explicacion: 'Dos lugares antes de Sol está **Fa**. Sol dórico = las notas de Fa mayor.' },
        { pregunta: '¿Y **La mixolidio**?', correcta: 'D', menores: false, resaltar: ['A'], pista: 'El mixolidio va **un lugar** a la derecha de su mayor.', explicacion: 'Un lugar antes de La está **Re**.' },
        { pregunta: '¿Y **Si frigio**?', correcta: 'G', menores: false, resaltar: ['B'], pista: 'El frigio va **cuatro lugares** a la derecha de su mayor.', explicacion: 'Cuatro lugares antes de Si está **Sol**.' },
      ],
    },

    {
      tipo: 'tocar',
      titulo: 'Tócalo',
      intro: '**Sol dórico**: las notas de Fa mayor, desde Sol.',
      objetivo: {
        tipo: 'formula',
        rondas: [{ desde: 'G4', pasos: pasosDe(1), titulo: '¡Sol dórico!', mensaje: 'El **Si♭** viene de Fa mayor. Lo demás, blancas.' }],
      },
      piano: PIANO,
    },

    // --- Que se sienta la casa ---
    {
      tipo: 'texto',
      titulo: 'Cómo se fija',
      parrafos: ['Las mismas notas no dicen **dónde descansar**. Eso lo dices tú. Aquí, la casa es **Re**.'],
      sonidos: [
        sola([[0, 29, 2], [2, 31, 2], [4, 29, 2], [6, 32, 2], [8, 29, 2], [10, 33, 2], [12, 29, 2], [14, 31, 2]], 'Repetirla', { compases: 1 }),
        sola([[0, 31, 2], [2, 30, 2], [4, 29, 10], [14, 30, 2], [16, 32, 2], [18, 31, 2], [20, 29, 10]], 'Alargarla'),
        en(1, 'Dejarla en el bajo', { debajo: 'bajo' }),
        sola([[0, 33, 2], [2, 32, 2], [4, 31, 2], [6, 32, 2], [8, 33, 4], [12, 31, 2], [14, 30, 2], [16, 29, 8]], 'Terminar en ella'),
      ],
      nota: 'Con **dos** de estas ya se siente. El bajo es la más fuerte.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Dónde descansa?',
      intro: 'Sin bajo. Luego oyes **tres notas sueltas**.',
      rondas: [
        [[[0, 29, 4], [4, 31, 2], [6, 32, 2], [8, 33, 4], [12, 32, 2], [14, 31, 2], [16, 29, 4], [20, 30, 2], [22, 28, 2], [24, 29, 8]], [28, 31, 29], 2, 'Era **Re**: empieza ahí, vuelve y termina ahí. Re dórico.'],
        [[[0, 32, 4], [4, 34, 2], [6, 35, 2], [8, 36, 4], [12, 34, 2], [14, 33, 2], [16, 32, 6], [22, 31, 2], [24, 32, 8]], [32, 33, 31], 0, 'Era **Sol**: la más repetida y la más larga. Sol mixolidio.'],
        [[[0, 30, 4], [4, 31, 2], [6, 30, 2], [8, 32, 4], [12, 31, 2], [14, 30, 2], [16, 32, 2], [18, 33, 2], [20, 31, 2], [22, 30, 10]], [29, 30, 31], 1, 'Era **Mi**. Ese Fa, pegadito arriba, es el frigio.'],
      ].map(([mel, sueltas, correcta, explicacion]) => ({ pregunta: '¿Cuál es su **casa**?', sonidos: [sola(mel, 'Escuchar', { sueltas })], opciones: ['La 1.ª', 'La 2.ª', 'La 3.ª'], ordenFijo: true, correcta, explicacion })),
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      frase: 'La misma melodía, tres casas. Ponle una palabra a cada una.',
      lados: [
        { etiqueta: 'En Re', emociones: 'Dórico', ejemplos: '¿Triste? ¿O no tanto?', sonido: en(1, 'Escuchar') },
        { etiqueta: 'En Mi', emociones: 'Frigio', ejemplos: '¿Qué está por pasar?', sonido: en(2, 'Escuchar') },
        { etiqueta: 'En Fa', emociones: 'Lidio', ejemplos: '¿Dónde estás?', sonido: en(3, 'Escuchar') },
      ],
    },

    {
      tipo: 'casa',
      titulo: 'Tu casa',
      objetivo: { tipo: 'libre', tituloBien: 'Ahí vive tu melodía.', mensaje: 'Se queda guardada en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una melodía, tres casas',
      minutos: 20,
      objetivo: 'Una melodía que no cambia y tres bajos distintos.',
      pasos: [
        'Escribe una melodía de **cuatro compases** solo con teclas blancas.',
        'En otro canal, pon una nota de bajo **larga** en **Do**.',
        '**Clona el patrón** y cambia el bajo a **Re**.',
        'Otra vez, ahora en **Fa** o en **Sol**.',
        'Oye los tres y **elige uno**.',
        'Haz que la melodía **termine** en la nota de tu bajo.',
        'Calla el bajo. ¿Todavía se siente la casa?',
        'Si no, **alarga o repite** esa nota en la melodía.',
      ],
      consejo: 'La melodía no se toca hasta el final. Lo que cambia es el bajo.',
      reflexion: '¿Cuál casa le quedó mejor, y qué palabra le pondrías?',
    },
  ],
}
