// Lección 6.1 (se ve como M3.1) — Notas del acorde y notas de paso.
// Propuesta aprobada: https://claude.ai/artifact/RFrKBxh3PUnRZkVFXUJH9o (todo como se recomendó). Entera en Do mayor, con C, F, G y Am y solo teclas
// blancas. Trae «La melodía sobre el acorde» (R4, paso `sobre`) y «¿A dónde va?» (P9 con una nota, `tocar` → `descansar`).
// La app dice «pide moverse», nunca «está mal». Solo tres nombres: de paso, vecina y apoyada (Open Music Theory trae más).
import { VOCES, frase, larga, notasDe } from '../../theory/sobreAcorde.js'

const G = { C: [0, 2, 4], F: [3, 5, 0], G: [4, 6, 1], Am: [5, 0, 2] }
/** Una pregunta de «¿Descansa o pide moverse?». */
const juzga = (acorde, g, explicacion) => ({
  pregunta: `Una nota larga sobre **${acorde}**. ¿Qué hace?`,
  sonidos: [larga(acorde, g)],
  opciones: ['Descansa', 'Pide moverse'],
  ordenFijo: true,
  correcta: G[acorde].includes(g) ? 0 : 1,
  mezcla: { sobre: { acorde: G[acorde], notas: [[0, 8, g]] } },
  explicacion,
})

const CAJAS = [
  { id: 'paso', nombre: 'De paso' },
  { id: 'vecina', nombre: 'Vecina' },
  { id: 'apoyada', nombre: 'Apoyada' },
]
/** a (larga) – z (corta) – b, sobre un acorde. */
const corta = (acorde, [a, z, b]) => frase([acorde], [[0, 3, a], [3, 1, z], [4, 4, b]])
/** z cae en el 1 y resuelve. */
const apoya = (acorde, [z, b]) => frase([acorde], [[0, 4, z], [4, 4, b]])

/** El dictado: cuatro largas y, en medio, cortas. */
const DICTADO = ['Am', 'F', 'C', 'G']
const LARGAS = ['E4', 'F4', 'G4', 'D4'].map((nota, inicio) => ({ nota, inicio, duracion: 1 }))

export default {
  id: '6.1',
  modulo: 6,
  titulo: 'Notas del acorde y notas de paso',
  subtitulo: 'Dónde descansa una melodía y dónde pide moverse',
  minutos: 16,
  resumen: [
    'Una nota **descansa** si es del acorde que suena. Si no, **pide moverse**.',
    'Lo que está **a un semitono** de una nota del acorde es lo que más jala.',
    'Cuando cambia el acorde, cambian los descansos: **revisa tus notas largas**.',
    '**De paso** une dos notas; **vecina** sale y regresa; **apoyada** cae fuerte y luego descansa.',
    'Las largas sostienen la melodía. Las cortas pueden ir por donde quieran.',
  ],
  pasos: [
    // --- Las que descansan ---
    {
      tipo: 'elegir',
      titulo: 'La misma nota, otro acorde',
      rondas: [
        {
          pregunta: 'Es **el mismo Mi** en los dos. ¿Dónde se queda tranquilo?',
          sonidos: [larga('C', 2, 'Sobre C'), larga('F', 2, 'Sobre F')],
          opciones: ['Sobre C', 'Sobre F'],
          ordenFijo: true,
          correcta: 0,
          explicacion: 'La nota no cambió: **cambió lo que suena debajo**. Mi es una de las notas de C, y de F no.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Las tres del acorde',
      parrafos: ['Sobre C, **tres notas descansan** en cualquier octava. Las otras cuatro de la escala **piden moverse**. No están mal: todavía van a algún lado.'],
      fichas: {
        nombre: 'Sobre C',
        filas: [
          { nombre: 'Do · Mi · Sol', texto: 'Son el acorde: descansan', sonido: frase(['C'], [[0, 2, 0], [2, 2, 2], [4, 4, 4]]) },
          { nombre: 'Re · Fa · La · Si', texto: 'Están en medio: piden moverse', sonido: frase(['C'], [[0, 2, 1], [2, 2, 3], [4, 2, 5], [6, 2, 6]]) },
        ],
      },
    },

    {
      tipo: 'sobre',
      titulo: 'Búscalas con el dedo',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arrastra la nota. Las franjas son **las notas de cada acorde**.',
        acordes: ['C', 'Am', 'F', 'G'],
        desde: 1,
        tituloBien: 'Descansó en los cuatro.',
        mensaje: 'Do está en C, en Am y en F, pero **no en G**. Ahí la misma nota pide moverse.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Descansa o pide moverse?',
      rondas: [
        juzga('C', 4, 'Es **Sol**, la 5.ª de C.'),
        juzga('C', 3, 'Es **Fa**: no está en C y le queda Mi a un semitono.'),
        juzga('G', 6, 'Es **Si**, la 3.ª de G. Sobre C, el mismo Si pediría moverse.'),
        juzga('Am', 1, 'Es **Re**: en medio de Do y Mi, que sí son de Am.'),
      ],
    },

    // --- Las que piden moverse ---
    {
      tipo: 'tocar',
      titulo: '¿A dónde va?',
      pista: 'Las teclas turquesa son las del acorde. Llévala a la que tenga **más cerca**.',
      objetivo: {
        tipo: 'descansar',
        rondas: [
          { acorde: 'C', nota: 'F4', bien: 'Fa baja a Mi.', explicacion: 'Estaba **a un semitono**: por eso jalaba tanto.' },
          { acorde: 'C', nota: 'B4', bien: 'Si sube a Do.', explicacion: 'También **a un semitono**, ahora hacia arriba.' },
          { acorde: 'Am', nota: 'D4', bien: '¡Eso! Podía ir a los dos lados.', explicacion: 'Re está en medio de **Do y Mi**, y los dos son de Am.' },
          { acorde: 'F', nota: 'F4', bien: '¡Eso! No tenía que ir a ningún lado.', explicacion: 'El Fa que raspaba en C es **la casa** de F.' },
        ],
      },
    },

    {
      tipo: 'siente',
      titulo: 'No todas piden igual',
      lados: [
        { etiqueta: 'Fa sobre C', emociones: 'Raspa, urge', ejemplos: 'Una puerta a medio cerrar', sonido: larga('C', 3) },
        { etiqueta: 'La sobre C', emociones: 'Flota, espera', ejemplos: 'Quedarse viendo por la ventana', sonido: larga('C', 5) },
      ],
      nota: 'Fa está **a un semitono** de Mi. La está a un tono de Sol: pide menos, y hay canciones que se quedan a vivir ahí.',
    },

    {
      tipo: 'sobre',
      titulo: 'Cuando cambia el acorde',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'La última se quedó en el aire. **Muévela hasta que descanse.**',
            pide: 'descansa',
            acordes: ['F', 'C'],
            notas: [[0, 2, 5], [2, 2, 7], [4, 2, 5], [6, 2, 4], [8, 8, 3, 1]],
            sol: [2],
            pista: 'Busca **una franja**.',
            bien: '¡Eso! Ya se puede quedar.',
            explicacion: 'Mi es de C y estaba **a un escalón**.',
          },
          {
            idea: 'La misma frase dos veces, pero **cambió el acorde**. Arregla las largas.',
            pide: 'descansa',
            acordes: ['C', 'F'],
            notas: [[0, 3, 2], [3, 1, 3], [4, 4, 4], [8, 3, 2, 1], [11, 1, 3], [12, 4, 4, 1]],
            sol: [3, 5],
            pista: 'Con **un escalón** puede bastar.',
            bien: '¡Eso! El acorde cambió y la melodía le hizo caso.',
            explicacion: 'Con subir un escalón cada una bastaba: **Fa y La** son de F.',
          },
        ],
      },
    },

    // --- Pasar y apoyarse ---
    {
      tipo: 'texto',
      titulo: 'De paso y vecina',
      parrafos: ['Las notas cortas pueden salirse del acorde **y nadie se queja**: duran poco y van entre dos que descansan.'],
      sobre: [
        { nombre: 'De paso', texto: 'Une dos notas distintas, por en medio.', acordes: ['C'], notas: notasDe([[0, 3, 0], [3, 1, 1], [4, 4, 2]]) },
        { nombre: 'Vecina', texto: 'Sale un escalón y regresa.', acordes: ['C'], notas: notasDe([[0, 3, 4], [3, 1, 5], [4, 4, 4]]) },
      ],
    },

    {
      tipo: 'sobre',
      titulo: 'Une los puntos',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Une las largas: cada corta, **a un escalón** de sus dos vecinas.',
            pide: 'une',
            acordes: ['C', 'G'],
            notas: [[0, 3, 0], [3, 1, 0, 1], [4, 3, 2], [7, 1, 2, 1], [8, 3, 4], [11, 1, 4, 1], [12, 4, 4]],
            sol: [1, 3, 5],
            pista: 'Va a un escalón de **la de antes y la de después**.',
            bien: '¡Eso! Están en oro y no molestan.',
            explicacion: 'Las dos primeras van **de paso**. La última sale de Sol y regresa: es **vecina**, por arriba o por abajo.',
          },
          {
            idea: 'Ahora va y viene. **Une las largas.**',
            pide: 'une',
            acordes: ['Am', 'F'],
            notas: [[0, 3, 5], [3, 1, 2, 1], [4, 3, 7], [7, 1, 3, 1], [8, 3, 7], [11, 1, 2, 1], [12, 4, 5]],
            sol: [6, 8, 6],
            pista: 'Va a un escalón de **la de antes y la de después**.',
            bien: '¡Eso! Una sola línea.',
            explicacion: 'Si une **La con Do**, de ida y de vuelta. La de en medio sale de Do y regresa: vale arriba o abajo.',
          },
          {
            idea: 'Ahora al revés: **llega tarde a propósito**. Saca del acorde la que cae en el 1.',
            pide: 'apoya',
            acordes: ['G', 'C'],
            notas: [[0, 3, 8], [3, 1, 7], [4, 4, 6], [8, 3, 2, 1], [11, 5, 2]],
            sol: [3],
            pista: 'La quieres **en oro**, y a un escalón de la que sigue.',
            bien: '¡Eso! Tensa donde más se nota, y luego descansa.',
            explicacion: 'Fa cae en el 1, raspa contra C y **baja a Mi**.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Dónde cae importa',
      parrafos: ['Es **el mismo Re** sobre C. Corto y entre tiempos, casi no se nota. Largo y en el tiempo 1, se siente como un suspiro: esa es una nota **apoyada**.'],
      sobre: [
        { nombre: 'De paso', texto: 'Corta, entre dos tiempos.', acordes: ['C'], notas: notasDe([[0, 3, 0], [3, 1, 1], [4, 4, 2]]) },
        { nombre: 'Apoyada', texto: 'Larga, en el tiempo 1, y luego descansa.', acordes: ['C'], notas: notasDe([[0, 4, 1], [4, 4, 0]]) },
      ],
      nota: 'Hay más nombres para otras notas de fuera. **Con estos tres ya se escribe una melodía.**',
    },

    {
      tipo: 'clasificar',
      titulo: '¿De paso, vecina o apoyada?',
      ayuda: 'Escucha un pedacito y toca su caja',
      rondas: [
        {
          pregunta: 'Todas sobre **C**. ¿Qué hace la de fuera?',
          cajas: CAJAS,
          fichas: [
            { nombre: 'Do Re Mi', detalle: 'Re, corta', sonido: corta('C', [0, 1, 2]), caja: 'paso' },
            { nombre: 'Mi Fa Mi', detalle: 'Fa, corta', sonido: corta('C', [2, 3, 2]), caja: 'vecina' },
            { nombre: 'Re Do', detalle: 'Re, en el 1', sonido: apoya('C', [1, 0]), caja: 'apoyada' },
            { nombre: 'Sol Fa Mi', detalle: 'Fa, corta', sonido: corta('C', [4, 3, 2]), caja: 'paso' },
            { nombre: 'Sol La Sol', detalle: 'La, corta', sonido: corta('C', [4, 5, 4]), caja: 'vecina' },
            { nombre: 'Fa Mi', detalle: 'Fa, en el 1', sonido: apoya('C', [3, 2]), caja: 'apoyada' },
          ],
          explicacion: 'Fa sale tres veces y **cada vez hace algo distinto**: depende de dónde cae, de dónde viene y a dónde va.',
        },
        {
          pregunta: 'Ahora **de oído**',
          cajas: CAJAS,
          fichas: [
            { sonido: corta('F', [5, 4, 3]), caja: 'paso' },
            { sonido: apoya('F', [4, 5]), caja: 'apoyada' },
            { sonido: corta('F', [5, 6, 5]), caja: 'vecina' },
            { sonido: apoya('C', [6, 7]), caja: 'apoyada' },
          ],
          explicacion: 'La apoyada **se oye primero**. Las otras dos se cuelan entre dos que descansan: una sigue de largo y la otra regresa.',
        },
      ],
    },

    // --- Tu melodía ---
    {
      tipo: 'pianoroll',
      titulo: 'Las largas, de oído',
      roll: {
        filas: ['A4', 'G4', 'F4', 'E4', 'D4', 'C4'],
        columnas: 4,
        porTiempo: 1,
        compas: 4,
        bpm: 23, // una casilla = un compás a 92
        notas: [],
        fondo: DICTADO.map((a, inicio) => ({ nota: VOCES[a], inicio, duracion: 1, velocity: 0.42 })),
      },
      objetivo: {
        tipo: 'copiar',
        notas: LARGAS,
        escuchar: frase(DICTADO, [[0, 6, 2], [6, 1, 1], [7, 1, 2], [8, 6, 3], [14, 1, 4], [15, 1, 3], [16, 6, 4], [22, 1, 3], [23, 1, 2], [24, 8, 1]], 'Escuchar la melodía'),
        instruccion: `Suena sobre **${DICTADO.join(' – ')}**. Escribe solo **la larga de cada compás**.`,
        pista: 'Empieza en **Mi**. Las tres primeras suben por escalones.',
        explicacion: '**Mi · Fa · Sol · Re**: cada una es de su acorde. Eso sostiene la melodía; las cortas solo las unen.',
      },
    },

    {
      tipo: 'sobre',
      titulo: 'La tuya',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Cuatro acordes, y las notas que quieras. **Aquí no hay respuesta correcta.**',
        acordes: DICTADO,
        notas: [0, 8, 16, 24].flatMap((c) => [[c, 3, 2, 1], [c + 3, 1, 2, 1], [c + 4, 4, 2, 1]]),
        tituloBien: 'Esa es tu melodía.',
        mensaje: 'Se queda en tu dispositivo: la vas a seguir en **la M3.2**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'En tu Piano roll',
      parrafos: [
        'FL Studio tiene estas mismas franjas: se llaman **notas fantasma** (*Ghost channels*). Se prenden en el Piano roll con **Alt + V**.',
        'Con tus acordes en un canal y la melodía en otro **del mismo patrón**, verás los acordes en gris detrás de lo que escribes.',
        'Una nota larga a la altura de una fantasma, **en cualquier octava**, descansa.',
      ],
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una melodía que sabe dónde caer',
      minutos: 25,
      objetivo: 'Escribir cuatro compases de melodía sobre una progresión tuya.',
      pasos: [
        'Abre una progresión tuya de **cuatro compases**.',
        'En otro canal, abre el Piano roll y prende las notas fantasma (**Alt + V**).',
        'Pon **una nota larga por acorde**, siempre a la altura de una fantasma, en la octava que quieras.',
        'Únelas con **notas cortas de paso**.',
        'En **un solo lugar**, cae fuera del acorde en el tiempo 1 y resuelve al escalón de al lado.',
        'Cambia **un acorde** de la progresión y anota qué notas dejaron de descansar.',
      ],
      consejo: 'Empieza solo con las cuatro largas. Si ya suenan bien, **lo demás es adorno**.',
      reflexion: '¿Qué notas dejaron de descansar cuando cambiaste el acorde?',
    },
  ],
}
