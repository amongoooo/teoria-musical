// Lección 8.4 (se ve como A4.4) — ♭VI–♭VII–I y tercera de Picardía.
// Propuesta aprobada: https://claude.ai/artifact/3B7af2quD6gRCUyyBNXVjc (todo como se recomendó). Trae «La subida» (R24, paso `llegada`), «La última casa» (R25, paso `ultimaCasa`) y P8 con ♭VI y ♭VII.
// La teoría: https://viva.pressbooks.pub/openmusictheory/chapter/modal-schemas/ (cadencia eólica) y …/chapter/modal-mixture/ (Picardía). «La subida» es apodo nuestro.
// Las canciones, de Hooktheory; la fanfarria de Mario, de Open Music Theory: suenan sus acordes, nunca la grabación.
// Quedan para después: escribir para una escena (A4.5) y cambiar de tonalidad en el último coro (Armonía 5).
import { suenaCasas, suenaLlegada } from '../../theory/llegada.js'

/** Una llegada en Do: los semitonos de sus dos acordes de en medio. */
const llega = (va, etiqueta, x = {}) => suenaLlegada({ va, ...x }, etiqueta)
const deMenor = (va, luz, etiqueta, x = {}) => suenaLlegada({ va, deMenor: true, luz, ...x }, etiqueta)
/** Acordes de una canción escritos nota por nota (el bajo primero), uno por compás; el último, largo. */
const cancion = (l, bpm) => ({
  etiqueta: 'Escuchar',
  bpm,
  compases: 1,
  tiempos: 4 * l.length + 2,
  metro: 4,
  porTiempo: 2,
  groove: l.flatMap((nota, c) =>
    c === l.length - 1
      ? [{ nota, inicio: 8 * c, duracion: 11, velocity: 0.6 }]
      : [
          { nota, inicio: 8 * c, duracion: 5, velocity: 0.55 },
          { nota: nota.slice(1), inicio: 8 * c + 5, duracion: 3, velocity: 0.45 },
        ],
  ),
})
const FINALES = ['Auténtica (V – I)', 'Plagal (IV – I)', 'La subida (♭VI – ♭VII – I)']
const queFinal = (va, correcta, explicacion, x) => ({ pregunta: '¿Cómo llega a casa?', sonidos: [llega(va, 'Escuchar', x)], opciones: FINALES, ordenFijo: true, correcta, explicacion })
const queCasa = (va, luz, explicacion) => ({ pregunta: 'La canción viene en menor. ¿En qué casa **acabó**?', sonidos: [deMenor(va, luz)], opciones: ['Mayor: se prendió', 'Menor: sigue igual'], ordenFijo: true, correcta: luz ? 0 : 1, explicacion })
const cualDe = (sonido, correcta, explicacion) => ({ pregunta: '¿Qué oíste?', sonidos: [sonido], opciones: ['La subida', 'Picardía', 'Ninguna de las dos'], ordenFijo: true, correcta, explicacion })

export default {
  id: '8.4',
  modulo: 8,
  titulo: '♭VI–♭VII–I y tercera de Picardía',
  subtitulo: 'Dos finales que llegan a mayor desde el lado menor',
  minutos: 16,
  resumen: [
    '**♭VI – ♭VII – I**: dos acordes prestados que suben a casa **de tono en tono**. En Do: A♭ – B♭ – C.',
    'Se llama **cadencia eólica**, y le dicen «cadencia Mario».',
    'La **tercera de Picardía**: una canción menor cuya **última casa es mayor**. En Do: Mi♭ sube a Mi.',
    'La subida viene de una canción **mayor**; la Picardía, de una **menor**. Se pueden juntar.',
    'La Picardía sorprende **una vez, al final**.',
    'Si la casa se vuelve mayor, la voz canta **Do, Mi o Sol**: Mi♭ roza.',
  ],
  pasos: [
    // --- Un final que sube ---
    {
      tipo: 'elegir',
      titulo: '¿Qué cambió?',
      intro: 'La misma salida, dos finales.',
      rondas: [
        {
          pregunta: '¿Qué cambió en el **2**?',
          sonidos: [llega([5, 7], '1'), llega([8, 10], '2')],
          opciones: ['Cómo llega a la casa', 'La casa del final', 'La velocidad', 'Nada'],
          ordenFijo: true,
          correcta: 0,
          explicacion: 'Las dos acaban en **C**. La segunda llega desde otro lado, y se siente más grande.',
        },
      ],
    },

    {
      tipo: 'llegada',
      titulo: 'Arma la subida',
      objetivo: { tipo: 'explorar', es: [8, 10], tituloBien: 'Esa es la subida.', mensaje: '**A♭ – B♭ – C**. En números, **♭VI – ♭VII – I**.' },
    },

    {
      tipo: 'texto',
      titulo: 'Dos prestados y a casa',
      parrafos: ['A♭ y B♭ vienen de **Do menor**. Pero la casa es **C**, mayor: por eso suena a triunfo.', 'El bajo sube **La♭, Si♭, Do**: dos pasos iguales. En G – C empuja el Si, a medio tono de casa; aquí empuja la subida.'],
      sonidos: [llega([7, 7], 'G – C'), llega([8, 10], 'A♭ – B♭ – C')],
      nota: '«La subida» es apodo nuestro. Se llama **cadencia eólica**, y también le dicen «cadencia Mario».',
    },

    {
      tipo: 'llegada',
      titulo: '¿Cómo llegó?',
      objetivo: {
        tipo: 'igualar',
        rondas: [
          { idea: '¿Cómo llega la original?', tonica: 'C4', es: [8, 7], oido: true, bien: 'A♭ – G – C.', explicacion: 'Baja **medio tono** y luego salta a casa. Ya no es la subida.' },
          { idea: 'Ahora en Sol, de oído.', tonica: 'G3', es: [3, 10], oido: true, bien: 'B♭ – F – G.', explicacion: 'Salta lejos y llega **por un tono**: el ♭VII.' },
          { idea: 'Arma **la subida** en La.', tonica: 'A3', es: [8, 10], bien: 'F – G – A.', explicacion: 'La misma forma en otra casa: **dos tonos seguidos**.' },
        ],
      },
    },

    {
      tipo: 'tocar',
      titulo: 'Tócala',
      piano: { startOctave: 4, octaves: 2 },
      objetivo: {
        tipo: 'acorde',
        rondas: [
          { romano: '♭VI', tonalidad: 'C4', mensaje: 'La♭ · Do · Mi♭: **comparte el Do** con la casa.' },
          { romano: '♭VII', tonalidad: 'G4', mensaje: 'Fa · La · Do: un tono debajo de Sol.' },
          { romano: '♭VI', tonalidad: 'D4', mensaje: 'Si♭ · Re · Fa. Luego sigue C, y ya estás en Re.' },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué final es?',
      rondas: [
        queFinal([5, 7], 0, 'F – **G** – C: el V empuja a casa.'),
        queFinal([8, 10], 2, 'A♭ – B♭ – C: el bajo sube **de tono en tono**.'),
        queFinal([9, 5], 1, 'Am – **F** – C: vuelve sin prisa, como un amén.'),
        queFinal([8, 10], 2, 'En Sol: E♭ – F – G. La forma es **la misma**.', { tonica: 'G3' }),
      ],
    },

    // --- Una nota y se prende ---
    {
      tipo: 'texto',
      titulo: 'La misma subida, dos casas',
      parrafos: ['Ahora la canción viene en **Do menor**. Solo se mueve una nota: **Mi♭ sube a Mi**.', 'Acabar en mayor una canción menor se llama **tercera de Picardía**.'],
      sonidos: [deMenor([8, 10], false, 'A♭ – B♭ – Cm'), deMenor([8, 10], true, 'A♭ – B♭ – C')],
      nota: 'Era común en los siglos XVI y XVII. De dónde viene el nombre, **nadie lo sabe**.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Mayor o menor?',
      rondas: [
        queCasa([8, 10], true, 'A♭ – B♭ – **C**: subió y se prendió.'),
        queCasa([5, 7], false, 'Fm – G – **Cm**: la casa de siempre.'),
        queCasa([8, 5], true, 'A♭ – Fm – **C**: llega suave y aun así se prende.'),
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Una vez, no siempre',
      parrafos: ['La misma canción llega **tres veces** a casa. Si siempre está prendida, ya no sorprende.'],
      sonidos: [suenaCasas({ luz: [true, true, true] }, 'Todas en mayor'), suenaCasas({ luz: [false, false, true] }, 'Solo la última')],
      nota: 'Es un consejo, no una ley: hay canciones que prenden la casa **a la mitad**.',
    },

    {
      tipo: 'ultimaCasa',
      titulo: '¿Cuál se prendió?',
      objetivo: {
        tipo: 'prender',
        rondas: [
          { idea: '¿Cuál casa es mayor en la original?', de: [0, 0, 0], es: [0, 1, 0], oido: true, bien: 'La segunda.', explicacion: 'Su **Mi♭ subió a Mi**. Luego la tercera la vuelve a apagar.' },
          { idea: 'Deja **una sola** en mayor, donde más pese.', de: [1, 1, 1], es: [0, 0, 1], bien: 'La última.', explicacion: 'Después ya no suena **nada que la borre**.' },
        ],
      },
    },

    {
      tipo: 'ultimaCasa',
      titulo: 'Que la melodía quepa',
      objetivo: {
        tipo: 'voz',
        rondas: [
          { idea: 'La casa ya es **C**, pero la voz roza.', de: [0, 0, 1], voz: 3, bien: 'Ya descansa.', explicacion: 'Valen **Do, Mi y Sol**. Con Mi se oye clarito la luz. En un blues, Mi♭ sobre C **gusta**.' },
          { idea: 'Ahora la casa es **Cm**. ¿Y la voz?', de: [0, 0, 0], voz: 4, bien: 'Ya descansa.', explicacion: 'En Cm valen **Do, Mi♭ y Sol**. La voz y la casa cambian **juntas**.' },
        ],
      },
    },

    // --- En tu música ---
    {
      tipo: 'texto',
      titulo: 'Ya los habías oído',
      parrafos: ['Toca cada una: suenan **sus acordes**.'],
      fichas: {
        nombre: 'Canción',
        dato: 'Final',
        filas: [
          { nombre: 'Fanfarria de «Super Mario Bros.»', texto: 'Koji Kondo · A♭ – B♭ – C, en Do', dato: 'Subida', sonido: cancion([['Ab2', 'C4', 'Eb4', 'Ab4'], ['Bb2', 'D4', 'F4', 'Bb4'], ['C3', 'E4', 'G4', 'C5']], 150) },
          { nombre: '«Lady Madonna»', texto: 'The Beatles · F – G – A, en La', dato: 'Subida', sonido: cancion([['F2', 'A3', 'C4', 'F4'], ['G2', 'B3', 'D4', 'G4'], ['A2', 'C#4', 'E4', 'A4']], 110) },
          { nombre: '«P.S. I Love You»', texto: 'The Beatles · B♭ – C – D, en Re', dato: 'Subida', sonido: cancion([['Bb2', 'Bb3', 'D4', 'F4'], ['C3', 'C4', 'E4', 'G4'], ['D3', 'D4', 'F#4', 'A4']], 130) },
          { nombre: '«And I Love Her»', texto: 'The Beatles · Gm – F – Gm – D, al final', dato: 'Picardía', sonido: cancion([['G2', 'Bb3', 'D4', 'G4'], ['F2', 'A3', 'C4', 'F4'], ['G2', 'Bb3', 'D4', 'G4'], ['D2', 'A3', 'D4', 'F#4']], 112) },
        ],
      },
      nota: '«And I Love Her» cambia de tonalidad varias veces. Es su **final** el que va de Re menor a Re mayor.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Subida o Picardía?',
      intro: 'La pista está **antes**: ¿venía en mayor o en menor?',
      rondas: [
        cualDe(deMenor([5, 7], true, 'Escuchar', { loop: 'pop' }), 1, 'Venía en **menor** y la última casa fue **mayor**.'),
        cualDe(llega([8, 10], 'Escuchar', { loop: 'do' }), 0, 'Venía en **mayor** y llegó por A♭ y B♭.'),
        cualDe(deMenor([8, 10], false, 'Escuchar', { loop: 'pop' }), 2, 'Sube A♭ – B♭, pero acaba en **Cm**: nunca se prende.'),
      ],
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      frase: 'Los dos acaban en la misma casa. ¿Qué palabra les pondrías tú?',
      lados: [
        { etiqueta: 'La subida', emociones: 'Triunfo', sonido: llega([8, 10], 'Escuchar') },
        { etiqueta: 'Picardía', emociones: 'Una luz al final', sonido: deMenor([5, 7], true, 'Escuchar') },
      ],
    },

    {
      tipo: 'llegada',
      titulo: 'Tu final',
      objetivo: { tipo: 'libre', mensaje: 'Ese es tuyo. Queda guardado en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una luz al final',
      minutos: 20,
      objetivo: 'Una canción menor que, en su último acorde, se vuelve mayor.',
      pasos: [
        'Haz un loop de cuatro compases: **Cm, A♭, Fm, G**.',
        'Escribe encima una melodía corta.',
        'Repítelo **tres veces** en la Playlist.',
        '**Clona el patrón** para el final y cambia sus dos últimos compases por **A♭ y B♭**.',
        'Agrega **un compás más** con C mayor: Do, Mi y Sol.',
        'Si la melodía acaba en Mi♭, súbela a **Mi**, o cámbiala por Do o Sol.',
        'Deja sonar largo ese acorde y **calla la batería**.',
        'Escucha todo. Luego prueba el mismo final en **Cm** y quédate con el que más te guste.',
      ],
      consejo: 'Si la luz no se nota, revisa que el **Mi** se oiga: súbelo una octava.',
      reflexion: '¿Tu canción acabó con luz o sin ella? ¿Por qué?',
    },
  ],
}
