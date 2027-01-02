// Lección 9.2 (se ve como A5.2) — Cadenas de ii–V.
// Propuesta aprobada: https://claude.ai/artifact/LZ1CAebku1JzbeNLgJXubq (todo como se recomendó). Trae «El dominó» (R29, paso `domino`) y «La bajada» (R30, paso `bajada`).
// «Ficha» y «dominó» son apodos nuestros; el nombre de verdad también se dice. Que las fichas peguen es la regla del juego, no de toda la música.
// La teoría: https://viva.pressbooks.pub/openmusictheory/chapter/ii-v-i/. Las canciones, de Hooktheory y de ese libro: suenan sus acordes, nunca la grabación.
// Quedan para después: el tritono y los disminuidos (A5.3) y mudarse de tonalidad (A5.6).
import { suenaCadena, suenaCancion } from '../../theory/cadenas.js'

const cadena = (...piezas) => suenaCadena(piezas)
const con = (etiqueta, ...piezas) => suenaCadena(piezas, { etiqueta })
const original = (camino) => ({ etiqueta: 'Oír la original', href: `https://www.hooktheory.com/theorytab/view/${camino}` })
/** Una cadena que se calla antes de llegar, y tres casas para terminarla. */
const sinLlegar = (piezas, casas) => [con('La cadena', ...piezas), ...casas.map((c, i) => suenaCadena([c], { etiqueta: `Casa ${i + 1}`, bateria: false }))]
const TRES = ['Casa 1', 'Casa 2', 'Casa 3']

export default {
  id: '9.2',
  modulo: 9,
  titulo: 'Cadenas de ii–V',
  subtitulo: 'El camino largo a casa',
  minutos: 17,
  resumen: [
    'Un **ii–V** puede llevar a otro **ii–V**, y a otro. Aquí a cada uno le decimos **ficha**.',
    'En los libros es una **cadena** o secuencia de ii–V.',
    'Dos fichas **pegan** si la segunda empieza donde quería ir el V7 de la primera: A7 quiere Re, y ahí está Dm7.',
    'Si la casa se vuelve **menor**, ya es el principio de otra ficha.',
    'Por dentro solo **bajan dos voces**: la 3.ª y la 7.ª de cada acorde.',
    'Hacia una casa menor, el ii suele llevar **♭5**: Bm7♭5 – E7 – Am.',
    'Para armarla, empieza por la casa y **ve hacia atrás**.',
  ],
  pasos: [
    // --- Una llegada que sigue ---
    {
      tipo: 'siente',
      titulo: '¿Ya llegaste?',
      frase: 'El mismo ii–V, dos veces. ¿Dónde descansas?',
      lados: [
        { etiqueta: 'Aquí', emociones: 'Ya. Casa.', sonido: cadena('Dm7 G7', 'Cmaj7', 'Dm7 G7', 'Cmaj7') },
        { etiqueta: 'Aquí no', emociones: 'Se oscurece y el camino sigue', sonido: cadena('Dm7 G7', 'Cm7 F7', 'B♭maj7', 'B♭maj7') },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Llegó o siguió?',
      rondas: [
        { pregunta: '¿En cuál la casa se volvió **el principio de otra cosa**?', sonidos: [cadena('Dm7 G7', 'Cm7 F7'), cadena('Dm7 G7', 'Cmaj7')], correcta: 0, mezclar: true, explicacion: 'Donde esperabas **Cmaj7** llegó **Cm7**, y se fue con F7.' },
        { pregunta: 'Otra casa. ¿En cuál **descansas**?', sonidos: [cadena('Gm7 C7', 'Fmaj7'), cadena('Gm7 C7', 'Fm7 B♭7')], correcta: 0, mezclar: true, explicacion: 'Ahí llegó **Fmaj7**. En la otra, Fa se volvió menor y siguió.' },
      ],
    },

    {
      tipo: 'torre',
      titulo: 'La casa se vuelve menor',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: 'De **llegada** a **salida**: bajan dos notas.', desde: { ter: 4, qui: 7, sep: 11 }, es: { ter: 3, qui: 7, sep: 10 }, bien: '¡Cm7!', explicacion: 'La **3.ª** y la **7.ª** bajaron medio tono. Cmaj7 descansa; Cm7 ya va a otro lado.' },
          { idea: 'Y de regreso: de Cm7 a la **casa**.', desde: { ter: 3, qui: 7, sep: 10 }, es: { ter: 4, qui: 7, sep: 11 }, bien: '¡Cmaj7!', explicacion: 'Las mismas dos notas, de vuelta. Do y Sol **nunca se movieron**.' },
        ],
      },
    },

    // --- Las fichas ---
    {
      tipo: 'texto',
      titulo: 'Una ficha quiere a otra',
      parrafos: [
        'Un **ii–V** es una **ficha**: **Em7 · A7**.',
        'A7 quiere ir a **Re**. Si lo que sigue es **Dm7 · G7**, pegan.',
        'Una detrás de otra, son una **cadena de ii–V**.',
      ],
      sonidos: [con('Pegan', 'Em7 A7', 'Dm7 G7', 'Cmaj7'), con('No pegan', 'Em7 A7', 'B♭m7 E♭7', 'Cmaj7')],
    },

    {
      tipo: 'domino',
      titulo: 'Arma la cadena',
      objetivo: {
        tipo: 'armar',
        rondas: [
          {
            idea: 'Dos fichas y llegas a **Do**.',
            fila: [null, null, 'Cmaj7'],
            mano: ['Am7 D7', 'Dm7 G7', 'Em7 A7'],
            sol: ['Em7 A7', 'Dm7 G7'],
            bien: '¡Pegan!',
            explicacion: 'A7 quería ir a **Re** y G7 a **Do**. Las dos llegaron.',
          },
          {
            idea: 'Tres fichas hasta **Si♭**.',
            fila: [null, null, null, 'B♭maj7'],
            mano: ['Dm7 G7', 'Gm7 C7', 'Cm7 F7', 'Am7 D7', 'Em7 A7'],
            sol: ['Em7 A7', 'Dm7 G7', 'Cm7 F7'],
            bien: '¡Las tres!',
            explicacion: 'Es la misma ficha, cada vez **un tono más abajo**.',
          },
          {
            idea: 'Sal de **Do** y llega a **La♭**.',
            fila: ['Cmaj7', null, null, 'A♭maj7'],
            mano: ['B♭m7 E♭7', 'Dm7 G7', 'Cm7 F7', 'Am7 D7'],
            sol: ['Cm7 F7', 'B♭m7 E♭7'],
            bien: '¡Llegaste!',
            explicacion: 'Cmaj7 se volvió **Cm7**: la casa ya era el principio de la ficha.',
          },
        ],
      },
    },

    {
      tipo: 'circulo',
      titulo: 'El camino en el círculo',
      intro: 'Cada acorde está **un lugar a la izquierda** del anterior.',
      rondas: [
        { pregunta: '**Em7 – A7** ya sonaron. ¿Dónde está la que sigue?', resaltar: ['E', 'A'], correcta: 'D', menores: false, pista: 'Un lugar más, hacia el mismo lado.', explicacion: 'Mi, La, **Re**: una quinta abajo cada vez.' },
        { pregunta: '**Cm7 – F7**. ¿Cuál es su casa?', resaltar: ['C', 'F'], correcta: 'Bb', menores: false, pista: 'Un lugar a la izquierda de Fa.', explicacion: 'Do, Fa, **Si♭**. Cm7 – F7 – B♭maj7.' },
        { pregunta: '**Dos fichas**: la primera empieza en **Si**. ¿A qué casa llegan?', resaltar: ['B'], correcta: 'G', menores: false, pista: 'Dos fichas son cuatro acordes. Cuenta cuatro lugares desde Si.', explicacion: 'Si, Mi, La, Re, **Sol**: Bm7 – E7 – Am7 – D7 – Gmaj7.' },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Se rompió?',
      rondas: [
        { pregunta: '¿En cuál **no pega** una ficha?', sonidos: [cadena('Em7 A7', 'C♯m7 F♯7', 'Cmaj7'), cadena('Em7 A7', 'Dm7 G7', 'Cmaj7')], correcta: 0, mezclar: true, explicacion: 'A7 quería ir a Re y apareció **C♯m7**. Se oye como un brinco.' },
        { pregunta: 'Más larga. ¿En cuál hay un **brinco**?', sonidos: [cadena('Am7 D7', 'Gm7 C7', 'A♭m7 D♭7', 'Fmaj7'), cadena('Bm7 E7', 'Am7 D7', 'Gm7 C7', 'Fmaj7')], correcta: 0, mezclar: true, explicacion: 'C7 quería ir a Fa y llegó **A♭m7**. La otra baja un tono por ficha, sin parar.' },
      ],
    },

    // --- Dos voces que bajan ---
    {
      tipo: 'texto',
      titulo: 'Quita casi todo',
      parrafos: ['La misma cadena, con solo **dos notas** por acorde: su **3.ª** y su **7.ª**.', 'Sigue sonando completa. Esas dos dicen qué acorde es y a dónde va.'],
      sonidos: [con('Completa', 'Em7 A7', 'Dm7 G7', 'Cmaj7'), suenaCadena(['Em7 A7', 'Dm7 G7', 'Cmaj7'], { etiqueta: 'Solo dos notas', guias: true })],
    },

    {
      tipo: 'bajada',
      titulo: 'La bajada',
      objetivo: {
        rondas: [
          {
            idea: 'Dibuja la voz de **abajo**.',
            compases: ['Em7 A7', 'Dm7 G7', 'Cmaj7'],
            sol: [[74, 73, 72, 71, 71], [67, 67, 65, 65, 64]],
            mueve: [1],
            bien: '¡Eso!',
            explicacion: 'Se espera un acorde y luego baja: **Sol, Fa, Mi**.',
          },
          {
            idea: 'Ahora, la de **arriba**.',
            compases: ['Dm7 G7', 'Cm7 F7', 'B♭maj7'],
            sol: [[72, 71, 70, 69, 69], [65, 65, 63, 63, 62]],
            mueve: [0],
            bien: '¡Esa!',
            explicacion: 'Medio tono en cada acorde: **Do, Si, Si♭, La**.',
          },
          {
            idea: 'Las **dos**, hasta Fa.',
            compases: ['Am7 D7', 'Gm7 C7', 'Fmaj7'],
            sol: [[67, 66, 65, 64, 64], [60, 60, 58, 58, 57]],
            mueve: [0, 1],
            bien: '¡Las dos!',
            explicacion: 'Otra tonalidad y **el mismo dibujo**. Por eso se reconoce.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Una casa menor',
      parrafos: [
        '**Bm7♭5 – E7 – Am**: es la misma ficha, con el color de la menor.',
        'En el ii cambia **una sola nota**: Fa♯ baja a **Fa**, que es de La menor.',
        'Con **Bm7** también se usa. Suena menos oscura.',
      ],
      sonidos: [con('Con Bm7♭5', 'Bm7♭5 E7', 'Am'), con('Con Bm7', 'Bm7 E7', 'Am')],
    },

    {
      tipo: 'domino',
      titulo: 'Mayor o menor',
      objetivo: {
        tipo: 'armar',
        rondas: [
          {
            idea: 'La casa es **La menor**.',
            fila: [null, null, 'Am'],
            mano: ['Bm7♭5 E7', 'Am7 D7', 'C♯m7 F♯7', 'Bm7 E7'],
            sol: ['C♯m7 F♯7', 'Bm7♭5 E7'],
            bien: '¡Llegaste!',
            explicacion: 'Antes de Am valen las dos: **Bm7♭5** es más oscura y **Bm7**, más suave.',
          },
          {
            idea: 'Que **Re** suene oscura y la casa, **Do mayor**, clara.',
            fila: [null, null, 'Cmaj7'],
            mano: ['Dm7♭5 G7', 'Dm7 G7', 'Am7 D7', 'Em7♭5 A7'],
            sol: ['Em7♭5 A7', 'Dm7 G7'],
            bien: '¡Así!',
            explicacion: 'Em7♭5 lleva a **Re menor** y Dm7, a **Do mayor**. Dm7♭5 también existe ahí: es un préstamo de Do menor.',
          },
        ],
      },
    },

    // --- En tu música ---
    {
      tipo: 'texto',
      titulo: 'Ya las habías oído',
      parrafos: ['Toca cada una: suenan **sus acordes**.'],
      fichas: {
        nombre: 'Canción',
        dato: 'Fichas',
        filas: [
          {
            nombre: '«Yesterday»',
            texto: 'The Beatles · F – Em7 – A7 – Dm, en Fa. Una ficha hacia una casa menor.',
            dato: '1',
            sonido: suenaCancion([['F', 4], ['Em7', 2], ['A7', 2], ['Dm', 4]], { bpm: 98 }),
            enlace: original('the-beatles/yesterday'),
          },
          {
            nombre: '«Bluesette»',
            texto: 'Toots Thielemans · B♭maj7 – Am7♭5 – D7 – Gm7 – C7 – Fm7 – B♭7 – E♭maj7. Tres seguidas, y todas pegan.',
            dato: '3',
            sonido: suenaCancion([['B♭maj7', 3], ['Am7♭5', 3], ['D7', 3], ['Gm7', 3], ['C7', 3], ['Fm7', 3], ['B♭7', 3], ['E♭maj7', 3]], { bpm: 150, metro: 3 }),
            enlace: original('toots-thielemans/bluesette'),
          },
          {
            nombre: '«Afternoon in Paris»',
            texto: 'John Lewis · Cmaj7 – Cm7 – F7 – B♭maj7 – B♭m7 – E♭7 – A♭maj7. Cada casa se vuelve menor y sale otra vez.',
            dato: '2',
            sonido: suenaCancion([['Cmaj7', 4], ['Cm7', 2], ['F7', 2], ['B♭maj7', 4], ['B♭m7', 2], ['E♭7', 2], ['A♭maj7', 4]], { bpm: 120 }),
            enlace: { etiqueta: 'Ver el análisis', href: 'https://viva.pressbooks.pub/openmusictheory/chapter/ii-v-i/' },
          },
          {
            nombre: '«Satin Doll»',
            texto: 'Duke Ellington · Dm7 – G7, dos veces, y luego Em7 – A7. **No pegan**, y suena de maravilla.',
            dato: '4',
            sonido: suenaCancion([['Dm7', 2], ['G7', 2], ['Dm7', 2], ['G7', 2], ['Em7', 2], ['A7', 2], ['Em7', 2], ['A7', 2]], { bpm: 120 }),
            enlace: original('duke-ellington/satin-doll'),
          },
        ],
      },
      nota: 'Que peguen es la regla de este juego. En tu música, **un brinco** también vale.',
    },

    {
      tipo: 'elegir',
      titulo: '¿A dónde va?',
      intro: 'La cadena se calla justo antes de llegar.',
      rondas: [
        { pregunta: '¿Cuál es su casa?', sonidos: sinLlegar(['Em7 A7', 'Dm7 G7'], ['E♭maj7', 'Cmaj7', 'F♯maj7']), opciones: TRES, ordenFijo: true, correcta: 1, explicacion: 'Em7 – A7 – Dm7 – G7 – **Cmaj7**. G7 quería ir a Do.' },
        { pregunta: '¿Y la de esta?', sonidos: sinLlegar(['Am7 D7', 'Gm7 C7'], ['Bmaj7', 'A♭maj7', 'Fmaj7']), opciones: TRES, ordenFijo: true, correcta: 2, explicacion: 'Am7 – D7 – Gm7 – C7 – **Fmaj7**. C7 quería ir a Fa.' },
        { pregunta: 'Esta es más **oscura**.', sonidos: sinLlegar(['C♯m7 F♯7', 'Bm7♭5 E7'], ['Am', 'Cm', 'E♭m']), opciones: TRES, ordenFijo: true, correcta: 0, explicacion: 'Bm7♭5 – E7 – **Am**. El ♭5 ya avisaba que la casa era menor.' },
      ],
    },

    {
      tipo: 'elegir',
      titulo: 'Comprueba la idea',
      rondas: [
        {
          pregunta: '¿Cuándo **pegan** dos fichas?',
          opciones: ['Cuando la segunda empieza donde quería ir el V7 de la primera', 'Cuando las dos tienen el mismo V7', 'Cuando las dos son de la misma tonalidad'],
          correcta: 0,
          explicacion: 'A7 quiere ir a **Re**: la que sigue empieza en Re.',
        },
        {
          pregunta: '¿Qué ficha va **antes de Dm7 · G7**?',
          opciones: ['Em7 · A7', 'Am7 · D7', 'Cm7 · F7', 'Gm7 · C7'],
          correcta: 0,
          pista: 'Busca el V7 que quiere ir a Re.',
          explicacion: 'El V7 de Re es **A7**, y su ii es **Em7**.',
        },
        {
          pregunta: 'De **Cmaj7** a **Cm7**, ¿qué cambia?',
          opciones: ['La 3.ª y la 7.ª bajan medio tono', 'Solo baja la 3.ª', 'Baja el acorde entero'],
          correcta: 0,
          explicacion: 'Mi baja a **Mi♭** y Si a **Si♭**. Y la casa ya es el principio de otra ficha.',
          piano: { de: { acorde: 'C4', tipo: 'maj7' }, a: { acorde: 'C4', tipo: 'm7' } },
        },
      ],
    },

    {
      tipo: 'domino',
      titulo: 'Tu cadena',
      objetivo: { tipo: 'libre', mensaje: 'Queda guardada en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una ficha, copiada',
      minutos: 20,
      objetivo: 'Una cadena de tres fichas hasta Cmaj7, sin brincos entre acordes.',
      pasos: [
        'En el **Piano roll**, escribe **Cmaj7** en el compás 4.',
        'En el compás 3, su ficha: **Dm7** medio compás y **G7** el otro medio, cada uno con su bajo.',
        'Copia esa ficha al compás 2 y, con ella seleccionada, **Shift + ↑ dos veces**: ya es **Em7 · A7**.',
        'Cópiala al compás 1 y súbela dos más: **F♯m7 · B7**.',
        'Escúchala completa. Suena bien, pero **brinca** en cada ficha.',
        'Cambia de **octava** algunas notas hasta que cada voz se mueva un tono o menos.',
        'Ponle un **beat**.',
        'Escribe en una nota **en qué momento sentiste que ya ibas a llegar**.',
      ],
      consejo: 'Para empezar en otra casa, selecciona todo y súbelo o bájalo: la cadena no cambia.',
      reflexion: '¿En qué acorde sentiste que ya ibas a llegar?',
    },
  ],
}
