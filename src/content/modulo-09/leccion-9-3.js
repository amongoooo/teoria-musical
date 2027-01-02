// Lección 9.3 (se ve como A5.3) — Sustitución tritonal y disminuidos de paso.
// Propuesta aprobada: https://claude.ai/artifact/Fa8zPZf6M8gcqw6HGukCGU (todo como se recomendó). Trae «La pareja» (P16, paso `pareja`) y «El bajo camina» (R31, paso `bajoCamina`).
// «Pareja», «doble» y «escalón» son apodos nuestros; los nombres de verdad también se dicen. Que desde abajo vaya un °7 y desde arriba un 7 es la regla del juego, no de toda la música.
// La teoría: https://viva.pressbooks.pub/openmusictheory/chapter/substitutions/. Las canciones, de Hooktheory: suenan sus acordes, nunca la grabación.
// Quedan fuera: qué escala va con cada acorde, los disminuidos que vuelven al mismo acorde y el °7 para mudarse de tonalidad (A5.6).
import { suenaCancion } from '../../theory/cadenas.js'
import { caminoChico, suenaAcordes, suenaCamino } from '../../theory/dePaso.js'

const camino = (...piezas) => suenaCamino(piezas)
const con = (etiqueta, ...piezas) => suenaCamino(piezas, { etiqueta })
const original = (ruta) => ({ etiqueta: 'Oír la original', href: `https://www.hooktheory.com/theorytab/view/${ruta}` })
/** Una nota larga cantada sobre G7 o sobre D♭7, y la llegada a C. */
const canta = (etiqueta, acorde, nota) => ({ etiqueta, notas: [[...acorde, nota], ['C3', 'E4', 'G4', 'C5']], intervalo: 1.9, duracion: 1.85 })
const G7 = ['G2', 'F4', 'G4', 'B4']
const Db7 = ['Db3', 'F4', 'Ab4', 'B4']
const POR = ['Desde arriba', 'Desde abajo', 'Con su V7']
const llego = (piezas, correcta, explicacion) => ({ pregunta: '¿Cómo llegó al **último** acorde?', sonidos: [camino(...piezas)], opciones: POR, ordenFijo: true, correcta, explicacion, mezcla: caminoChico(piezas, [2]) })

export default {
  id: '9.3',
  modulo: 9,
  titulo: 'Sustitución tritonal y disminuidos de paso',
  subtitulo: 'Un bajo que llega de medio en medio',
  minutos: 17,
  resumen: [
    'Cada V7 tiene un **doble** a tres tonos: comparten la **3.ª** y la **7.ª**. G7 y D♭7 llevan Si y Fa.',
    'Cambiar uno por el otro es la **sustitución tritonal**: el bajo llega **desde arriba**, bajando medio tono.',
    'También se escribe **subV7** o ♭II7.',
    'Si la melodía choca con el acorde nuevo, **quédate con el V7**.',
    'Para subir, pon un **disminuido de paso** medio tono abajo: C – **C♯°7** – Dm.',
    'Solo hay **tres** °7 distintos. Cada uno tiene cuatro nombres.',
    'C♯°7 empuja porque es **A7♭9 sin su La**.',
  ],
  pasos: [
    // --- Desde arriba ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál baja sin saltar?',
      rondas: [
        {
          pregunta: 'Oye el **bajo**. ¿En cuál baja de medio en medio?',
          sonidos: [camino('Dm7 D♭7', 'C'), camino('Dm7 G7', 'C')],
          correcta: 0,
          mezclar: true,
          explicacion: '**Re, Re♭, Do**. En la otra salta a Sol y luego a Do.',
          mezcla: caminoChico(['Dm7 D♭7', 'C'], [1]),
        },
      ],
    },

    {
      tipo: 'pareja',
      titulo: 'Gira el acorde',
      objetivo: { tipo: 'explorar', desde: 9, es: [7, 1], va: 'C', tituloBien: 'G7 y D♭7.', mensaje: 'Quedan **enfrente** uno del otro, llevan Si y Fa, y los dos van a **C**.' },
    },

    {
      tipo: 'texto',
      titulo: 'Mismo empuje, otro bajo',
      parrafos: [
        'En los dos, **Si** sube a Do y **Fa** baja a Mi. Eso es lo que empuja.',
        'Cambiar **G7** por **D♭7** se llama **sustitución tritonal**: sus bajos están a tres tonos.',
        'También lo verás como **subV7** o **♭II7**.',
      ],
      sonidos: [con('Con G7', 'Dm7 G7', 'C'), con('Con D♭7', 'Dm7 D♭7', 'C')],
    },

    {
      tipo: 'pareja',
      titulo: 'Encuentra a su doble',
      objetivo: {
        tipo: 'doble',
        rondas: [
          { dado: 0, desde: 2, bien: '¡G♭7!', explicacion: 'Está **justo enfrente** de C7. Comparten Mi y Si♭.' },
          { dado: 2, desde: 4, bien: '¡A♭7!', explicacion: 'Otra vez enfrente. Comparten **Fa♯** (o Sol♭) y Do.' },
          { dado: 9, menor: true, desde: 7, bien: '¡E♭7!', explicacion: 'A7 y **E♭7** comparten Do♯ y Sol. Los dos pueden ir a Dm.' },
        ],
      },
    },

    {
      tipo: 'tocar',
      titulo: 'Ármalo',
      objetivo: {
        tipo: 'acorde',
        rondas: [
          { raiz: 'Db4', tipo: 'dom7', cifrado: true, mensaje: '**D♭7** = Re♭ · Fa · La♭ · Do♭ (la tecla de **Si**). El doble de G7.' },
          { raiz: 'Ab3', tipo: 'dom7', cifrado: true, mensaje: '**A♭7** = La♭ · Do · Mi♭ · Sol♭. El doble de D7.' },
        ],
      },
      piano: { startOctave: 3, octaves: 3 },
    },

    // --- ¿Cuándo conviene? ---
    {
      tipo: 'elegir',
      titulo: '¿En cuál lo cambiaron?',
      rondas: [
        {
          pregunta: 'Más largo. ¿En cuál hay **dobles**?',
          sonidos: [camino('Em7 E♭7', 'Dm7 D♭7', 'C'), camino('Em7 A7', 'Dm7 G7', 'C')],
          correcta: 0,
          mezclar: true,
          explicacion: 'Cambiaron A7 por **E♭7** y G7 por **D♭7**: el bajo baja cinco teclas seguidas.',
          mezcla: caminoChico(['Em7 E♭7', 'Dm7 D♭7', 'C'], [1, 3]),
        },
        {
          pregunta: 'La segunda vez cambiaron **un** acorde. ¿Cuál?',
          sonidos: [con('Como estaba', 'Am7 D7', 'Gm7 C7', 'F'), con('Cambiado', 'Am7 D7', 'Gm7 G♭7', 'F')],
          opciones: ['D7', 'Gm7', 'C7'],
          ordenFijo: true,
          correcta: 2,
          pista: 'Oye en qué momento el bajo deja de saltar.',
          explicacion: 'C7 pasó a ser **G♭7**: el bajo hizo Sol, Sol♭, Fa.',
          mezcla: caminoChico(['Am7 D7', 'Gm7 G♭7', 'F'], [3]),
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Te deja la melodía?',
      rondas: [
        {
          pregunta: 'La melodía canta **Sol**. ¿Cabe sobre D♭7?',
          sonidos: [canta('Sobre G7', G7, 'G5'), canta('Sobre D♭7', Db7, 'G5')],
          opciones: ['Cabe', 'Roza'],
          ordenFijo: true,
          correcta: 0,
          explicacion: 'Sol queda a **tres tonos** de Re♭. Suena a jazz, pero no choca.',
        },
        {
          pregunta: 'Ahora canta **Re**. ¿Cabe sobre D♭7?',
          sonidos: [canta('Sobre G7', G7, 'D5'), canta('Sobre D♭7', Db7, 'D5')],
          opciones: ['Cabe', 'Roza'],
          ordenFijo: true,
          correcta: 1,
          explicacion: 'Re está a **medio tono** del bajo, Re♭. Ahí mueve la nota o quédate con G7.',
        },
      ],
    },

    // --- Desde abajo ---
    {
      tipo: 'texto',
      titulo: 'El escalón que falta',
      parrafos: [
        'De **C** a **Dm** hay una tecla en medio: Do♯.',
        'Ponle encima un **°7** y el bajo sube de medio en medio.',
        'Es un **disminuido de paso**.',
      ],
      sonidos: [con('Directo', 'C', 'Dm'), con('Con escalón', 'C C♯°7', 'Dm')],
    },

    {
      tipo: 'bajoCamina',
      titulo: 'Sube sin saltar',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Que el bajo suba **de medio en medio**.',
            fijos: [[0, ''], [2, 'm'], [4, 'm']],
            con: [[0, '7'], [2, '7']],
            sol: [[1, '°7'], [3, '°7']],
            bien: '¡Sube parejo!',
            explicacion: '**C♯°7** empuja a Dm y **D♯°7**, a Em.',
          },
          {
            idea: 'Ahora, de **F** a **Am**.',
            fijos: [[5, ''], [7, ''], [9, 'm']],
            con: [[5, '7'], [9, '7']],
            sol: [[6, '°7'], [8, '°7']],
            bien: '¡Eso!',
            explicacion: '**F♯°7** y **G♯°7**: siempre medio tono abajo del que sigue.',
          },
        ],
      },
    },

    {
      tipo: 'pareja',
      titulo: 'Cuatro nombres',
      objetivo: { tipo: 'cuadro', desde: 0, tituloBien: 'Solo hay tres.', mensaje: 'Un °7 parte la octava en **cuatro partes iguales**. Al girarlo tres teclas, vuelve a ser el mismo.' },
    },

    {
      tipo: 'texto',
      titulo: '¿De dónde sale?',
      parrafos: [
        '**C♯°7** es Do♯ · Mi · Sol · Si♭.',
        'Ponle un **La** abajo y ya es **A7♭9**: el V7 de Dm con una nota más.',
        'Por eso empuja a **Dm**: es un V7 **sin su bajo**.',
      ],
      sonidos: [
        suenaAcordes('C♯°7', 'Dm'),
        { etiqueta: 'A7♭9 – Dm', notas: [['A2', 'C#4', 'E4', 'G4', 'Bb4'], ['D3', 'D4', 'F4', 'A4']], intervalo: 1.05, duracion: 1 },
      ],
    },

    {
      tipo: 'bajoCamina',
      titulo: 'Ida y vuelta',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Ahora **baja** hasta C.',
            fijos: [[4, 'm7'], [2, 'm7'], [0, '']],
            con: [[4, '°7'], [2, '°7']],
            sol: [[3, '7'], [1, '7']],
            bien: '¡Hasta abajo!',
            explicacion: 'Desde arriba van los **dobles**: E♭7 en lugar de A7 y D♭7 en lugar de G7. A un acorde menor también se baja con un °7.',
          },
          {
            idea: 'Sube a **Dm** y regresa a **C**.',
            fijos: [[0, ''], [2, 'm'], [0, '']],
            con: [[0, '7'], [2, '°7']],
            sol: [[1, '°7'], [1, '7']],
            bien: '¡Ida y vuelta!',
            explicacion: 'La misma tecla, con dos acordes: **C♯°7** para subir y **D♭7** para bajar.',
          },
        ],
      },
    },

    // --- En tu música ---
    {
      tipo: 'elegir',
      titulo: '¿Por dónde llegó?',
      rondas: [
        llego(['C Am7', 'D♭7 C'], 0, 'Re♭ **baja** a Do: D♭7 – C.'),
        llego(['F Am7', 'F♯°7 G'], 1, 'Fa♯ **sube** a Sol: F♯°7 – G.'),
        llego(['C Dm7', 'G7 C'], 2, 'De Sol a Do el bajo **salta**: G7 – C, el V7 de siempre.'),
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Ya los habías oído',
      parrafos: ['Toca cada una: suenan **sus acordes**.'],
      fichas: {
        nombre: 'Canción',
        dato: 'Llega',
        filas: [
          {
            nombre: '«The Girl from Ipanema»',
            texto: 'Astrud Gilberto y Stan Getz · E♭m7 – D7 – D♭maj7, en Re♭. El D7 está donde iría A♭7.',
            dato: 'de arriba',
            sonido: suenaCancion([['E♭m7', 4], ['D7', 4], ['D♭maj7', 4]], { bpm: 126 }),
            enlace: original('astrud-gilberto-and-stan-getz/the-girl-from-ipanema'),
          },
          {
            nombre: '«Toxic»',
            texto: 'Britney Spears · Cm – E♭7 – D7 – D♭7 – Cm. Tres 7 seguidos, cada uno medio tono abajo.',
            dato: 'de arriba',
            sonido: suenaCancion([['Cm', 4], ['E♭7', 4], ['D7', 2], ['D♭7', 2], ['Cm', 4]], { bpm: 143 }),
            enlace: original('britney-spears/toxic'),
          },
          {
            nombre: '«Till There Was You»',
            texto: 'The Beatles · F – F♯°7 – Gm, en Fa. El escalón, tal cual.',
            dato: 'de abajo',
            sonido: suenaCancion([['F', 4], ['F♯°7', 4], ['Gm', 4]], { bpm: 120 }),
            enlace: original('the-beatles/till-there-was-you'),
          },
          {
            nombre: '«If I Fell»',
            texto: 'The Beatles · F♯m – F° – Em7 – A7, en Re. Un disminuido para **bajar**, y sin séptima.',
            dato: 'de arriba',
            sonido: suenaCancion([['F♯m', 2], ['F°', 2], ['Em7', 2], ['A7', 2]], { bpm: 104 }),
            enlace: original('the-beatles/if-i-fell'),
          },
        ],
      },
      nota: 'Desde abajo un °7 y desde arriba un 7 es la regla de este juego. En tu música, **prueba los dos**.',
    },

    {
      tipo: 'bajoCamina',
      titulo: 'Tu bajo',
      objetivo: { tipo: 'libre', mensaje: 'Queda guardado en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un bajo que camina',
      minutos: 25,
      objetivo: 'Cuatro compases en los que el bajo se mueva de medio en medio.',
      pasos: [
        'En el **Piano roll**, un acorde por compás: **C, Dm, G7, C**.',
        'En otro canal, un **bajo** con la nota de cada uno.',
        '**Duplica** el patrón y trabaja en la copia.',
        'Parte el primer compás y pon **C♯°7** en la segunda mitad: Do♯ y tres notas más, cada una **3 semitonos** arriba.',
        'Cambia **G7** por **D♭7**: Re♭ y de ahí sube 4, 3 y 3 semitonos.',
        'El bajo queda así: **Do, Do♯, Re, Re♭, Do**.',
        'Ponle una melodía y **compara** los dos patrones.',
        'Si la melodía roza con D♭7, muévela o regresa a G7. **Anota con cuál te quedas** y por qué.',
      ],
      consejo: 'Baja un poco el volumen de los acordes y oye primero solo el bajo.',
      reflexion: '¿Con cuál te quedaste, G7 o D♭7, y por qué?',
    },
  ],
}
