// Lección 8.2 (se ve como A4.2) — El color de cada modo.
// Propuesta aprobada: https://claude.ai/artifact/5Lof34vFV2nFxzGr2b7u8e (todo como se recomendó). Trae «El color» (R20, paso `colorModo`), «El vaivén» (R21, paso `vaiven`) y otra meta para R4 (`pide: 'color'`).
// La casa quieta en Do y una sola nota que cambia. Cuatro modos: el locrio se nombra y ya. El bajo se queda en Do para que la casa no se escape.
// La nota del color y los vaivenes: https://viva.pressbooks.pub/openmusictheory/chapter/modal-schemas/ (el del frigio, con la misma idea).
// Canciones: «Oye cómo va», «Royals» y «New Person, Same Old Mistakes», de Hooktheory; «Sara», del mismo libro. Suenan sus acordes, nunca la grabación.
// Quedan para después: un acorde prestado (A4.3), ♭VI–♭VII–I (A4.4) y escribir para una escena (A4.5).
import { COLORES, FILA, IDS, MEL_COLOR, MENOR, escalaDe, notaColor, suenaColor, suenaVaiven } from '../../theory/colorModos.js'

const canta = (esc, etiqueta = 'Escuchar', mas = {}) => suenaColor({ esc, mel: MEL_COLOR, etiqueta, ...mas })
/** Acordes escritos nota por nota, uno por compás, dos vueltas. */
const acordes = (l, bpm = 96) => ({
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
/** Un loop en el que el bajo se puede mover. */
const loop = (ac, bajo, etiqueta = 'Escuchar') => suenaColor({ bpm: 92, acordes: ac, bajo, etiqueta })
const Y = Object.fromEntries(IDS.map((id) => [id, escalaDe(id)]))
/** Frases de dos compases: salen de la casa, se quedan en la nota del color y vuelven. */
const FRASES = {
  lidio: [[0, 4, 0], [4, 2, 1], [6, 2, 2], [8, 8, 4], [16, 8, 3], [24, 2, 4], [26, 6, 2]],
  mixolidio: [[0, 4, 4], [4, 2, 5], [6, 2, 4], [8, 8, 7], [16, 8, 6], [24, 2, 5], [26, 6, 4]],
  dorico: [[0, 2, 0], [2, 2, 2], [4, 4, 3], [8, 8, 4], [16, 8, 5], [24, 2, 4], [26, 6, 2]],
  frigio: [[0, 4, 2], [4, 2, 1], [6, 2, 0], [8, 8, 2], [16, 8, 1], [24, 2, 2], [26, 6, 0]],
}
const vaiven = (id, etiqueta) => suenaVaiven(id, { mel: FRASES[id], etiqueta })
const NOMBRES = IDS.map((id) => COLORES[id].nombre)
const cual = (id, explicacion) => ({ pregunta: '¿Qué modo es?', sonidos: [vaiven(id)], opciones: NOMBRES, correcta: IDS.indexOf(id), explicacion })

export default {
  id: '8.2',
  modulo: 8,
  titulo: 'El color de cada modo',
  subtitulo: 'Una nota distinta y todo cambia',
  minutos: 16,
  resumen: [
    'Un modo es la mayor o la menor de siempre con **una sola nota cambiada**.',
    '**Lidio**: mayor con la 4.ª arriba. **Mixolidio**: mayor con la 7.ª abajo.',
    '**Dórico**: menor con la 6.ª arriba. **Frigio**: menor con la 2.ª abajo.',
    'Se oye si el **segundo acorde** lleva esa nota y el bajo se queda en casa.',
    'En la melodía, ponla en una **nota larga** y termina en casa.',
  ],
  pasos: [
    // --- Una nota basta ---
    {
      tipo: 'elegir',
      titulo: '¿Qué cambió?',
      intro: 'La misma melodía, dos veces.',
      rondas: [
        {
          pregunta: '¿Qué cambió de la **1** a la **2**?',
          sonidos: [canta(MENOR, '1'), canta(Y.dorico, '2')],
          opciones: ['El bajo', 'Una nota', 'El ritmo'],
          correcta: 1,
          explicacion: 'Donde había **La♭**, ahora hay **La**. Solo eso, y ya se siente otra cosa.',
        },
      ],
    },

    {
      tipo: 'colorModo',
      titulo: 'Busca los cuatro',
      objetivo: { tipo: 'explorar', tituloBien: '¡Los cuatro!', mensaje: 'Dos salen de la **mayor** y dos de la **menor**. A cada uno le bastó **una nota**.' },
    },

    {
      tipo: 'texto',
      titulo: 'La nota del color',
      parrafos: ['Es la que lo hace distinto. Sin ella, vuelve a ser la mayor o la menor de siempre.'],
      fichas: {
        nombre: 'Modo',
        dato: 'En Do',
        filas: [
          ['lidio', 'Mayor, con la **4.ª** arriba.'],
          ['mixolidio', 'Mayor, con la **7.ª** abajo.'],
          ['dorico', 'Menor, con la **6.ª** arriba.'],
          ['frigio', 'Menor, con la **2.ª** abajo.'],
        ].map(([id, texto]) => ({ nombre: COLORES[id].nombre, texto: texto.replaceAll('**', ''), dato: notaColor(id), sonido: canta(Y[id]) })),
      },
    },

    {
      tipo: 'colorModo',
      titulo: 'Iguálalo',
      objetivo: {
        tipo: 'igualar',
        rondas: [
          { idea: 'Es **menor** con una nota cambiada. ¿Cuál?', es: 'dorico', bien: '¡Dórico!', explicacion: 'La menor con **La** en vez de La♭. Se aclara un poco.' },
          { idea: 'Es **mayor** con una nota cambiada.', es: 'lidio', bien: '¡Lidio!', explicacion: 'La mayor con **Fa♯**. Queda como flotando.' },
          { idea: 'Otra vez **menor**. ¿Y ahora?', es: 'frigio', bien: '¡Frigio!', explicacion: 'La menor con **Re♭**, pegadito a la casa.' },
        ],
      },
    },

    // --- De claro a oscuro ---
    {
      tipo: 'texto',
      titulo: 'Una baja cada vez',
      parrafos: ['Ponlos en fila y en cada paso **baja una sola nota**. Tócalos de arriba abajo.'],
      fichas: {
        nombre: 'De claro a oscuro',
        dato: 'Bajó',
        filas: FILA.map((x, i) => ({ nombre: x.nombre, texto: ['El más claro.', 'La de siempre.', 'Mayor, sin prisa.', 'Menor, con algo de luz.', 'La menor de siempre.', 'Menor y apretado.', 'Ni su 5.ª es firme.'][i], dato: ['', 'Fa', 'Si♭', 'Mi♭', 'La♭', 'Re♭', 'Sol♭'][i], sonido: canta(x.esc, 'Escuchar', i === 6 ? { firme: false } : {}) })),
      },
      nota: '**Claro** y **oscuro** son una comparación. El tempo y el sonido también pesan.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál es más oscuro?',
      rondas: [
        { pregunta: 'La misma melodía. ¿Cuál es **más oscura**?', sonidos: [canta(Y.lidio), canta(Y.frigio)], correcta: 1, mezclar: true, explicacion: 'Lidio contra **frigio**: casi las puntas de la fila.' },
        { pregunta: '¿Y aquí?', sonidos: [canta(Y.mixolidio), canta(MENOR)], correcta: 1, mezclar: true, explicacion: 'Mixolidio contra **menor**: dos pasos.' },
        { pregunta: 'Vecinas. ¿Cuál es **más oscura**?', sonidos: [canta(Y.dorico), canta(MENOR)], correcta: 1, mezclar: true, explicacion: 'Dórico contra **menor**: solo cambia el La por La♭.' },
      ],
    },

    // --- El acorde que la enseña ---
    {
      tipo: 'vaiven',
      titulo: 'El vaivén',
      objetivo: {
        tipo: 'elegir',
        rondas: [
          { es: 'dorico', opciones: ['Fm', 'E♭', 'F', 'B♭'], explicacion: 'El **La** de F aclara el loop. Con Fm sería la menor de siempre.' },
          { es: 'lidio', opciones: ['F', 'D', 'Dm', 'G'], explicacion: 'El **Fa♯** de D no deja caer del todo: suena a sueño.' },
          { es: 'frigio', opciones: ['A♭', 'Gm', 'Fm', 'D♭'], explicacion: 'D♭ está pegado a la casa y **empuja** hacia ella.' },
          { es: 'mixolidio', opciones: ['G', 'Gm', 'Am', 'B♭'], explicacion: 'Con **Si♭** ya no hay prisa por volver. Aquí valen B♭ y Gm.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Se mudó sin avisar',
      parrafos: ['**Cm – F** suena a Do dórico. Si agregas **B♭** y te quedas ahí, tu oído se muda: ahora es **Si♭ mayor**, con las mismas siete notas.'],
      sonidos: [loop(['Cm', 'F', 'Cm', 'F'], ['C2'], 'Cm – F: la casa es Do'), loop(['Cm', 'F', 'B♭', 'B♭'], ['C2', 'F2', 'Bb1', 'Bb1'], 'Cm – F – B♭: se mudó')],
      nota: 'Con **dos acordes** y el **bajo quieto**, la casa no se escapa.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Sigue en Do?',
      rondas: [
        [['C', 'D', 'C', 'D'], ['C2'], 0, '**C – D** con el bajo quieto en Do: lidio, y la casa aguanta.'],
        [['C', 'D', 'G', 'G'], ['C2', 'D2', 'G1', 'G1'], 1, 'Llegó a **G** y ahí descansó. Ya es Sol mayor.'],
        [['Cm', 'D♭', 'Cm', 'D♭'], ['C2'], 0, '**Cm – D♭**: frigio. El bajo nunca soltó el Do.'],
      ].map(([ac, bajo, correcta, explicacion], i) => ({ pregunta: i ? '¿Y aquí?' : 'Empieza en Do. ¿**Sigue ahí** la casa?', sonidos: [loop(ac, bajo)], opciones: ['Sigue en Do', 'Se mudó'], ordenFijo: true, correcta, explicacion })),
    },

    // --- Que se note ---
    {
      tipo: 'sobre',
      titulo: 'La melodía insiste',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            modo: 'dorico',
            pide: 'color',
            idea: 'Que el **La** se **quede**, y termina en casa.',
            acordes: ['Cm', 'F', 'F', 'Cm'],
            notas: [[0, 2, 2], [2, 2, 4], [4, 4, 4], [8, 2, 3], [10, 6, 3, true], [16, 1, 4], [17, 1, 5], [18, 2, 4], [20, 4, 3], [24, 2, 2], [26, 6, 1, true]],
            sol: [5, 0],
            pista: 'Lleva una **larga** a la fila de oro.',
            bien: '¡Ahora sí es dórico!',
            explicacion: 'Una nota larga le da tiempo al oído. El **La** ya no se esconde.',
          },
          {
            modo: 'lidio',
            pide: 'color',
            idea: 'Que **flote**: el **Fa♯** en una larga, y a casa.',
            acordes: ['C', 'D', 'D', 'C'],
            notas: [[0, 4, 4], [4, 2, 2], [6, 2, 1], [8, 2, 1], [10, 6, 1, true], [16, 2, 5], [18, 2, 4], [20, 4, 5, true], [24, 2, 4], [26, 6, 4, true]],
            sol: [3, 5, 0],
            pista: 'Lleva una **larga** a la fila de oro.',
            bien: '¡Flota!',
            explicacion: 'El **Fa♯** no quiere bajar al Mi. Ahí se queda el sueño.',
          },
          {
            modo: 'frigio',
            pide: 'color',
            idea: 'Que **apriete**: el **Re♭** justo antes de la casa.',
            acordes: ['Cm', 'D♭', 'D♭', 'Cm'],
            notas: [[0, 2, 0], [2, 2, 2], [4, 4, 4], [8, 2, 5], [10, 6, 5, true], [16, 2, 3], [18, 2, 2], [20, 4, 3, true], [24, 2, 2], [26, 6, 2, true]],
            sol: [5, 1, 0],
            pista: 'Lleva una **larga** a la fila de oro.',
            bien: '¡Aprieta!',
            explicacion: 'De **Re♭** a **Do** hay medio tono: cae con peso.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Dos preguntas',
      parrafos: ['Para reconocer un modo: **¿la casa es mayor o menor?** Y luego: **¿cuál nota suena rara?**'],
      fichas: {
        nombre: 'Lo que oyes',
        dato: 'Es',
        filas: [
          ['lidio', 'Mayor y flota', 'La rara queda arriba: Fa♯.'],
          ['mixolidio', 'Mayor y sin prisa', 'La rara queda abajo: Si♭.'],
          ['dorico', 'Menor y se aclara', 'La rara es La.'],
          ['frigio', 'Menor y aprieta', 'La rara es Re♭.'],
        ].map(([id, nombre, texto]) => ({ nombre, texto, dato: COLORES[id].nombre, sonido: vaiven(id) })),
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué modo es?',
      rondas: [
        cual('frigio', 'Casa **menor**, y el **Re♭** pegado a ella. Frigio.'),
        cual('lidio', 'Casa **mayor**, y el **Fa♯** que flota. Lidio.'),
        cual('dorico', 'Casa **menor**, y el **La** que la aclara. Dórico.'),
        cual('mixolidio', 'Casa **mayor**, y el **Si♭** que no tiene prisa. Mixolidio.'),
      ],
    },

    // --- En tu música ---
    {
      tipo: 'texto',
      titulo: 'Ya los habías oído',
      parrafos: ['Toca cada una: suenan **sus acordes**.'],
      fichas: {
        nombre: 'Canción',
        dato: 'Modo',
        filas: [
          { nombre: '«Oye cómo va»', texto: 'Santana · Am7 – D, en La', dato: 'Dórico', sonido: acordes([['A2', 'G3', 'C4', 'E4'], ['D3', 'F#3', 'A3', 'D4']], 126) },
          { nombre: '«Royals»', texto: 'Lorde · D – C – G, en Re', dato: 'Mixolidio', sonido: acordes([['D2', 'A3', 'D4', 'F#4'], ['D2', 'A3', 'D4', 'F#4'], ['C3', 'G3', 'C4', 'E4'], ['G2', 'G3', 'B3', 'D4']], 85) },
          { nombre: '«New Person, Same Old Mistakes»', texto: 'Tame Impala · Cm – D♭maj9 – A♭, en Do', dato: 'Frigio', sonido: acordes([['C2', 'G3', 'C4', 'Eb4'], ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'], ['Ab2', 'Ab3', 'C4', 'Eb4']], 80) },
          { nombre: '«Sara»', texto: 'Fleetwood Mac · I – II, solo al principio', dato: 'Lidio', sonido: acordes([['F2', 'A3', 'C4', 'F4'], ['F2', 'B3', 'D4', 'G4']], 100) },
        ],
      },
      nota: 'El **lidio** casi nunca dura una canción entera: suele volver a mayor.',
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      frase: 'La misma melodía, cuatro colores. ¿Qué palabra les pondrías tú?',
      lados: [
        { etiqueta: 'Dórico', emociones: 'Melancolía con esperanza', sonido: suenaVaiven('dorico', { mel: MEL_COLOR }) },
        { etiqueta: 'Lidio', emociones: 'Un sueño', sonido: suenaVaiven('lidio', { mel: MEL_COLOR }) },
        { etiqueta: 'Mixolidio', emociones: 'Relajado, sin prisa', sonido: suenaVaiven('mixolidio', { mel: MEL_COLOR }) },
        { etiqueta: 'Frigio', emociones: 'Peligro', sonido: suenaVaiven('frigio', { mel: MEL_COLOR }) },
      ],
    },

    {
      tipo: 'sobre',
      titulo: 'Tu idea en tres modos',
      objetivo: {
        tipo: 'modos',
        notas: [[0, 2, 0, true], [2, 2, 2, true], [4, 4, 4, true], [8, 2, 3, true], [10, 6, 2, true], [16, 2, 4, true], [18, 2, 2, true], [20, 4, 4, true], [24, 8, 0, true]],
        tituloBien: 'Se oye el color.',
        mensaje: 'Queda guardada en este teléfono.',
      },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una melodía en tres modos',
      minutos: 20,
      objetivo: 'La misma melodía en dórico, frigio y lidio.',
      pasos: [
        'Haz un loop de dos compases: **Cm** y **F**, con el bajo quieto en **Do**.',
        'Escribe encima una melodía corta que se quede un rato en **La**. Ya tienes **dórico**.',
        '**Clona el patrón** y cambia F por **D♭**.',
        'En la copia, baja todos los La a **La♭** y todos los Re a **Re♭**: es **frigio**.',
        'Clona **el primero** otra vez y pon **C** y **D**.',
        'En esa copia, sube los Mi♭ a **Mi**, los Fa a **Fa♯** y los Si♭ a **Si**: es **lidio**.',
        'Ponlos en fila en la **Playlist** y óyelos seguidos.',
        'Quédate con el que más te guste.',
      ],
      consejo: 'Si no se nota el cambio, **alarga** la nota del color.',
      reflexion: '¿Qué te hizo sentir cada uno?',
    },
  ],
}
