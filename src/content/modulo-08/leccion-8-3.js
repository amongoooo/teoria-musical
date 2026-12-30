// Lección 8.3 (se ve como A4.3) — Préstamo modal.
// Propuesta aprobada: https://claude.ai/artifact/2qqeWv31pPcjKxsDHwAUAh (todo como se recomendó). Trae «Las dos casas» (R22, paso `dosCasas`), «También baja» (R23, paso `tambienBaja`) y P9 con `llega`.
// Solo de mayor hacia menor, siempre en Do. El protagonista es el iv menor; también iiø7, ♭III y ♭VII. El ♭VI solo sale al explorar.
// La teoría: https://viva.pressbooks.pub/openmusictheory/chapter/modal-mixture/. Las canciones, de Hooktheory: suenan sus acordes, nunca la grabación.
// Quedan para después: ♭VI–♭VII–I y la tercera de Picardía (A4.4), escribir para una escena (A4.5) y el V/vi de «Creep» (A5.1).
import { cantaDe, suenaPrestamo } from '../../theory/prestamo.js'

/** Un loop con su nota larga por compás. */
const loop = (acordes, etiqueta = 'Escuchar', de = acordes) => suenaPrestamo(acordes, { etiqueta, mel: cantaDe(de) })
/** Solo sus acordes, sin batería. */
const solos = (acordes, etiqueta = 'Escuchar') => suenaPrestamo(acordes, { etiqueta, bateria: false })
/** Dos notas, una después de la otra, sobre la casa. */
const dos = (a, b) => ({ etiqueta: 'Escuchar', notas: [['C3', 'G3', a], ['C3', 'G3', b]], intervalo: 0.9, duracion: 1 })
/** Acordes de una canción escritos nota por nota, uno por compás (el bajo primero), dos vueltas. */
const cancion = (l, bpm) => ({
  etiqueta: 'Escuchar',
  bpm,
  compases: 1,
  tiempos: 8 * l.length,
  metro: 4,
  porTiempo: 2,
  groove: [...l, ...l].flatMap((nota, c) => [
    { nota, inicio: 8 * c, duracion: 5, velocity: 0.55 },
    { nota: nota.slice(1), inicio: 8 * c + 5, duracion: 3, velocity: 0.45 },
  ]),
})
const TODOS = ['C', 'F', 'Fm', 'C']
const COMPASES = ['El 1', 'El 2', 'El 3', 'El 4']
const CASAS = [
  { id: 'mayor', nombre: 'Do mayor', detalle: 'La casa' },
  { id: 'menor', nombre: 'Do menor', detalle: 'Prestado' },
]
const ficha = (nombre, caja) => ({ nombre, caja, sonido: { notas: [suenaPrestamo([nombre]).groove[0].nota], duracion: 1.3 } })
const enCual = (acordes, de, correcta, explicacion) => ({ pregunta: '¿En qué compás está el **prestado**?', sonidos: [loop(acordes, 'Escuchar', de)], opciones: COMPASES, ordenFijo: true, correcta, explicacion })

export default {
  id: '8.3',
  modulo: 8,
  titulo: 'Préstamo modal',
  subtitulo: 'Un acorde de Do menor, de visita en Do mayor',
  minutos: 16,
  resumen: [
    'Un **préstamo modal** es un acorde de la menor de visita en la mayor, con la misma casa.',
    'La menor baja tres notas: en Do, **Mi, La y Si**.',
    'El más famoso es el **iv menor**: Fm en Do. Su La♭ quiere bajar a Sol.',
    'También se prestan **iiø7**, **♭III** y **♭VII**.',
    'Si la melodía toca esa misma nota, **también baja**, solo mientras dura el acorde.',
    'Con **uno** basta. Si los cambias todos, ya te mudaste a menor.',
  ],
  pasos: [
    {
      tipo: 'elegir',
      titulo: '¿Dónde cambió?',
      intro: 'El mismo loop, dos veces.',
      rondas: [
        {
          pregunta: '¿Qué compás cambió en el **2**?',
          sonidos: [loop(['C', 'Am', 'F', 'C'], '1'), loop(['C', 'Am', 'Fm', 'C'], '2', ['C', 'Am', 'F', 'C'])],
          opciones: COMPASES,
          ordenFijo: true,
          correcta: 2,
          explicacion: 'Donde había F, ahora hay **Fm**. Una nota más abajo, y duele tantito.',
        },
      ],
    },

    {
      tipo: 'dosCasas',
      titulo: 'Las dos casas',
      objetivo: { tipo: 'explorar', loop: ['C', 'Am', 'F', 'G'], tituloBien: 'Eso es prestar.', mensaje: 'Un acorde de **Do menor** de visita en **Do mayor**. Se llama **préstamo modal**.' },
    },

    {
      tipo: 'texto',
      titulo: 'Tres notas de diferencia',
      parrafos: ['Do mayor y Do menor tienen la misma casa. La menor **baja tres notas**, medio tono cada una.'],
      fichas: {
        nombre: 'En Do mayor',
        dato: 'En Do menor',
        filas: [
          { nombre: 'Mi', texto: 'La trae ♭III', dato: 'Mi♭', sonido: dos('E4', 'Eb4') },
          { nombre: 'La', texto: 'La traen iv y iiø7', dato: 'La♭', sonido: dos('A4', 'Ab4') },
          { nombre: 'Si', texto: 'La traen ♭III y ♭VII', dato: 'Si♭', sonido: dos('B4', 'Bb4') },
        ],
      },
    },

    {
      tipo: 'dosCasas',
      titulo: '¿Cuál pidieron?',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: '¿Cuál viene de abajo?', loop: ['C', 'Am', 'F', 'C'], es: 2, bien: 'Fm, el iv menor.', explicacion: 'La baja a **La♭** y se siente agridulce.' },
          { idea: 'Otro loop. ¿Cuál es?', loop: ['C', 'Em', 'F', 'C'], es: 1, bien: 'E♭, el ♭III.', explicacion: 'Entra con **más luz** de la que esperabas.' },
          { idea: '¿Y en este?', loop: ['C', 'F', 'B°', 'C'], es: 2, bien: 'B♭, el ♭VII.', explicacion: 'Regresa a casa **sin prisa**.' },
        ],
      },
    },

    // --- El iv menor ---
    {
      tipo: 'texto',
      titulo: 'La nota que baja',
      parrafos: ['**La – La♭ – Sol**. Fm pone un escalón en medio, y por eso la vuelta a casa se siente tan suave.', 'F y Fm hacen el **mismo trabajo**: salir de casa. Solo cambia el color.'],
      sonidos: [solos(['F', 'C'], 'F – C'), solos(['F', 'Fm', 'C'], 'F – Fm – C')],
    },

    {
      tipo: 'tocar',
      titulo: 'Llega a casa',
      piano: { startOctave: 4, octaves: 2 },
      objetivo: {
        tipo: 'descansar',
        rondas: [
          { acorde: 'Fm', a: 'C', voces: ['F2', 'Ab3', 'C4', 'F4'], llega: ['C2', 'G3', 'C4', 'E4'], nota: 'Ab4', va: 'G4', bien: '¡A Sol!', explicacion: 'Baja **medio tono**. Es lo que hace llorar al iv menor.' },
          { acorde: 'Dm7♭5', a: 'C', voces: ['D2', 'Ab3', 'C4'], llega: ['C2', 'G3', 'C4', 'E4'], nota: 'F4', va: 'E4', bien: '¡A Mi!', explicacion: 'Dm7♭5 es un **Fm con Re** en el bajo. Se siente casi igual.' },
          { acorde: 'B♭', a: 'C', voces: ['Bb2', 'F3', 'Bb3', 'D4'], llega: ['C3', 'G3', 'C4', 'E4'], nota: 'Bb4', va: 'C5', bien: '¡A Do!', explicacion: 'Si♭ sube **un tono entero**. Por eso el ♭VII no tiene prisa.' },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿F o Fm?',
      rondas: [
        { pregunta: '¿Cuál trae **Fm**?', sonidos: [solos(['C', 'F', 'C']), solos(['C', 'Fm', 'C'])], correcta: 1, mezclar: true, explicacion: 'Solos se oye claro: Fm **oscurece** un momento.' },
        { pregunta: 'Con beat. ¿Cuál trae **Fm**?', sonidos: [suenaPrestamo(['C', 'G', 'F', 'C']), suenaPrestamo(['C', 'G', 'Fm', 'C'])], correcta: 1, mezclar: true, explicacion: 'Busca la nota que baja **justo antes** de la casa.' },
        { pregunta: 'Con melodía. ¿Cuál trae **Fm**?', sonidos: [loop(['Am', 'F', 'C', 'G']), loop(['Am', 'Fm', 'C', 'G'], 'Escuchar', ['Am', 'F', 'C', 'G'])], correcta: 1, mezclar: true, explicacion: 'La melodía es la misma. Lo que cambia es **el piso**.' },
      ],
    },

    // --- La familia ---
    {
      tipo: 'texto',
      titulo: 'Toda la familia',
      parrafos: ['Los que más se prestan, en Do:'],
      fichas: {
        nombre: 'Acorde',
        dato: 'Número',
        filas: [
          { nombre: 'Fm', texto: 'Agridulce', dato: 'iv', sonido: loop(['C', 'F', 'Fm', 'C'], 'Escuchar', ['C', 'F', 'F', 'C']) },
          { nombre: 'Dm7♭5', texto: 'Un Fm con Re abajo', dato: 'iiø7', sonido: suenaPrestamo(['C', 'F', 'Dm7♭5', 'C']) },
          { nombre: 'E♭', texto: 'Más luz', dato: '♭III', sonido: suenaPrestamo(['C', 'E♭', 'F', 'C']) },
          { nombre: 'B♭', texto: 'Sin prisa', dato: '♭VII', sonido: suenaPrestamo(['C', 'F', 'B♭', 'C']) },
        ],
      },
      nota: 'El **♭** dice que su raíz bajó medio tono.',
    },

    {
      tipo: 'clasificar',
      titulo: '¿De qué casa viene?',
      cajas: CASAS,
      rondas: [
        { pregunta: '¿Cuáles son **prestados** en Do mayor?', fichas: [ficha('F', 'mayor'), ficha('Fm', 'menor'), ficha('Em', 'mayor'), ficha('E♭', 'menor')], explicacion: 'Fm trae **La♭** y E♭ trae **Mi♭ y Si♭**. Esas notas no son de Do mayor.' },
        { pregunta: '¿Y de estos?', fichas: [ficha('Dm', 'mayor'), ficha('Dm7♭5', 'menor'), ficha('B♭', 'menor'), ficha('G', 'mayor'), ficha('Am', 'mayor')], explicacion: 'Dm7♭5 trae **La♭** y B♭ trae **Si♭**. Si lleva una de las tres, es prestado.' },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿En qué compás?',
      rondas: [
        enCual(['C', 'Fm', 'C', 'G'], ['C', 'F', 'C', 'G'], 1, '**Fm** en el 2: el iv menor, muy pronto.'),
        enCual(['C', 'Am', 'F', 'B♭'], ['C', 'Am', 'F', 'B°'], 3, '**B♭** al final: el loop vuelve a empezar sin prisa.'),
        enCual(['C', 'G', 'E♭', 'F'], ['C', 'G', 'Em', 'F'], 2, '**E♭** en el 3: se enciende de pronto.'),
      ],
    },

    // --- La melodía ---
    {
      tipo: 'tambienBaja',
      titulo: 'También baja',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'Baja solo las que chocan.', acordes: ['C', 'Am', 'Fm', 'C'], prestado: 2, mel: ['G4', 'E4', 'A4', 'C5', 'A4', 'G4', 'G4', 'E4'], bien: '¡Solo una!', explicacion: 'Fm trae **La♭**, así que la melodía también. En Am, La se queda.' },
          { idea: 'Otra vez. ¿Cuál choca?', acordes: ['C', 'F', 'B♭', 'C'], prestado: 2, mel: ['E4', 'G4', 'A4', 'C5', 'D5', 'B4', 'C5', 'G4'], bien: '¡Esa!', explicacion: 'B♭ trae **Si♭**. El La de F no tenía por qué moverse.' },
          { idea: 'Aquí hay más de una.', acordes: ['C', 'E♭', 'F', 'C'], prestado: 1, mel: ['C4', 'E4', 'E4', 'B4', 'A4', 'C5', 'B4', 'C5'], bien: '¡Las dos!', explicacion: 'E♭ baja **Mi♭ y Si♭**. Al volver a C, Si regresa.' },
        ],
      },
    },

    // --- En tu música ---
    {
      tipo: 'texto',
      titulo: 'Con uno basta',
      parrafos: ['El préstamo sorprende porque **lo demás sigue en mayor**. Si los cambias todos, ya no es visita: te mudaste a Do menor.'],
      sonidos: [suenaPrestamo(TODOS, { etiqueta: 'Uno: C – F – Fm – C' }), suenaPrestamo(['Cm', 'A♭', 'Fm', 'Gm'], { etiqueta: 'Todos: Cm – A♭ – Fm – Gm' })],
    },

    {
      tipo: 'texto',
      titulo: 'Ya los habías oído',
      parrafos: ['Toca cada una: suenan **sus acordes**.'],
      fichas: {
        nombre: 'Canción',
        dato: 'Prestado',
        filas: [
          { nombre: '«Wake Me Up When September Ends»', texto: 'Green Day · G – Em7 – G/D – C – Cm, en Sol', dato: 'iv', sonido: cancion([['G2', 'B3', 'D4', 'G4'], ['E2', 'B3', 'D4', 'G4'], ['D2', 'B3', 'D4', 'G4'], ['C2', 'C4', 'E4', 'G4'], ['C2', 'C4', 'Eb4', 'G4']], 105) },
          { nombre: '«Don’t Look Back in Anger»', texto: 'Oasis · F – Dm7♭5/F – C, antes del coro, en Do', dato: 'iiø7', sonido: cancion([['F2', 'A3', 'C4', 'F4'], ['F2', 'Ab3', 'C4', 'D4'], ['C2', 'G3', 'C4', 'E4']], 82) },
          { nombre: '«In My Life»', texto: 'The Beatles · A – F♯m – D – G – A, en La', dato: '♭VII', sonido: cancion([['A2', 'A3', 'C#4', 'E4'], ['F#2', 'A3', 'C#4', 'F#4'], ['D2', 'A3', 'D4', 'F#4'], ['G2', 'B3', 'D4', 'G4'], ['A2', 'A3', 'C#4', 'E4']], 103) },
          { nombre: '«Pink + White»', texto: 'Frank Ocean · Cmaj7 – Bm7 – Amaj7, en La', dato: '♭III', sonido: cancion([['C3', 'G3', 'B3', 'E4'], ['B2', 'F#3', 'A3', 'D4'], ['A2', 'G#3', 'C#4', 'E4']], 80) },
        ],
      },
      nota: '«Pink + White» tiene **dos lecturas**: préstamo en La mayor, o La dórico que termina en mayor.',
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      frase: 'Los tres salen de la misma casa. ¿Qué palabra les pondrías tú?',
      lados: [
        { etiqueta: 'iv', emociones: 'Agridulce', sonido: loop(['C', 'F', 'Fm', 'C'], 'Escuchar', ['C', 'F', 'F', 'C']) },
        { etiqueta: '♭III', emociones: 'Una luz inesperada', sonido: loop(['C', 'E♭', 'F', 'C'], 'Escuchar', ['C', 'Em', 'F', 'C']) },
        { etiqueta: '♭VII', emociones: 'Sin prisa', sonido: loop(['C', 'F', 'B♭', 'C'], 'Escuchar', ['C', 'F', 'B°', 'C']) },
      ],
    },

    {
      tipo: 'dosCasas',
      titulo: 'Tu préstamo',
      objetivo: { tipo: 'libre', tituloBien: 'Ese es tuyo.', mensaje: 'Queda guardado en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu iv menor',
      minutos: 20,
      objetivo: 'Un loop en mayor que, una sola vez, se vuelve agridulce.',
      pasos: [
        'Escribe cuatro compases: **C, Am, F, C**.',
        'Ponles una melodía corta encima.',
        '**Clona el patrón**.',
        'En la copia, baja el **La** del tercer compás a **La♭**: F ya es **Fm**.',
        'Si la melodía toca La en ese compás, **bájala también**.',
        'En la **Playlist**, pon tres veces el original y al final la copia.',
        'Óyelo seguido y espera el momento.',
        'Prueba la copia en **otro lugar** y quédate con el que más te guste.',
      ],
      consejo: 'Si no se nota, deja la batería más **callada** en ese compás.',
      reflexion: '¿Qué te hizo sentir ese acorde?',
    },
  ],
}
