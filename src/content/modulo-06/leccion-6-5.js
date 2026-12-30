// Lección 6.5 (se ve como M3.5) — Anatomía de un hook. Cierra Melodía 3.
// Propuesta aprobada: https://claude.ai/artifact/GkoD2ybPt9YGqF3UFCndUS (todo como se recomendó). Trae «Púlelo» (R11, paso `pule`) y «¿Cuál era?» (R12, paso `cualEra`).
// Lo que suena es original de la app; las tres canciones solo se nombran. Las cuatro señas son reglas nuestras, para calificar.
// «Conocido, con algo raro»: Jakubowski y otros (2017), leído solo en resumen: https://durham-repository.worktribe.com/output/1371466
import { ACORDES_HOOK, BPM_HOOK, HOOK, HOOK_2 } from '../../theory/hook.js'
import { enCompases, suena } from '../../theory/motivo.js'

/** Cambia la altura de unas notas: con(HOOK, { 2: 8 }). */
const con = (notas, cambios) => notas.map(([p, d, e], i) => [p, d, cambios[i] ?? e])
const dos = (notas) => enCompases(notas, 2)
/** Un hook que suena en una tarjeta: dos compases, o las dos vueltas. */
const una = (notas, x) => ({ compases: dos(notas), acordes: ACORDES_HOOK.slice(0, 2), bpm: BPM_HOOK, bateria: true, gris: 0, ...x })
const vueltas = (notas, x) => ({ compases: [...dos(notas), ...dos(notas)], acordes: ACORDES_HOOK, bpm: BPM_HOOK, bateria: true, ...x })
const corcheas = (gs) => gs.map((e, i) => [2 * i, 2, e])

/** Dieciséis notas parejas: difícil de recordar. */
const RIO = corcheas([5, 7, 6, 8, 5, 6, 4, 7, 6, 8, 7, 5, 6, 4, 5, 4])

/** Lo que se atraviesa en «¿Cuál era?»: largo y grave. */
const OTRA = { compases: [[[0, 6, 3], [8, 6, 5]], [[0, 4, 4], [4, 4, 2], [8, 7, 0]], [[0, 6, 5], [8, 6, 3]], [[0, 3, 4], [4, 3, 3], [8, 7, 1]]], acordes: ['F', 'C', 'F', 'G'] }
const OTRA_2 = { compases: [[[0, 6, 5], [8, 6, 3]], [[0, 4, 4], [4, 4, 6], [8, 7, 4]], [[0, 6, 3], [8, 6, 5]], [[0, 3, 4], [4, 3, 2], [8, 7, 0]]], acordes: ['F', 'G', 'F', 'C'] }

// «¿Cuál es el hook?»: tres pedazos de una canción; el primero de la lista es el hook, y se barajan.
const pedazos = (hook, otros, acordes, bpm, explicacion) => ({
  pregunta: 'Tres pedazos de la misma canción. **¿Cuál tararearías al salir?**',
  sonidos: [hook, ...otros].map((l) => suena({ compases: [...dos(l), ...dos(l)], acordes, bpm, bateria: true })),
  mezclar: true,
  correcta: 0,
  explicacion,
})

// «¿Qué le falta?»: a cada uno le falta justo una cosa.
const falta = (compases, correcta, explicacion) => ({
  pregunta: 'Casi pega. **¿Qué le falta?**',
  sonidos: [suena({ compases, acordes: ACORDES_HOOK, bpm: BPM_HOOK, bateria: true })],
  opciones: ['Aire', 'Algo que se repita', 'Una sorpresa'],
  correcta,
  mezcla: { motivo: { antes: compases.slice(0, 2).flatMap((l, c) => l.map(([p, d, e]) => [p + 16 * c, d, e])), ahora: compases.slice(2).flatMap((l, c) => l.map(([p, d, e]) => [p + 16 * c, d, e])) } },
  explicacion,
})
const SIN_AIRE = dos(corcheas([5, 5, 8, 5, 5, 8, 7, 5, 4, 4, 8, 4, 4, 8, 6, 4]))
const POR_PASOS = dos([[0, 4, 5], [4, 2, 5], [6, 2, 6], [8, 6, 7], [16, 4, 6], [20, 2, 5], [22, 6, 4]])
const CUATRO_IDEAS = [[[0, 2, 5], [2, 2, 5], [4, 6, 9]], [[2, 4, 8], [6, 4, 4]], [[0, 6, 3], [8, 2, 7], [10, 4, 5]], [[4, 2, 2], [6, 2, 7], [8, 6, 4]]]

/** El hook con otras palabras: las sílabas fuertes van con *. */
const verso = [[0, 2, 1], [2, 2, 1], [4, 2, 0], [6, 2, 1], [8, 4, 2]]

export default {
  id: '6.5',
  modulo: 6,
  titulo: 'Anatomía de un hook',
  subtitulo: 'El pedacito que se te queda, y cómo limpiar el tuyo',
  minutos: 16,
  resumen: [
    'Un **hook** es lo que vuelve y se reconoce en segundos: una frase, un riff, un ritmo o un sonido.',
    'Muchas veces no le falta nada: **le sobra**. Quita notas hasta que duela.',
    'Déjale **aire** para poder cantarlo.',
    'Casi todo por pasos y **un solo salto**: fácil de cantar, y se nota.',
    'La palabra importante, en **una nota larga**.',
    'Prueba de verdad: oye otra cosa y mira si **todavía lo recuerdas**.',
  ],
  pasos: [
    // --- Lo que se te queda ---
    {
      tipo: 'cualEra',
      titulo: '¿Cuál era?',
      objetivo: {
        tipo: 'oido',
        otra: OTRA,
        rondas: [
          {
            idea: 'Óyelo **una sola vez**. Luego se atraviesa otra cosa.',
            tres: [HOOK, [[0, 4, 5], [4, 4, 5], [8, 4, 7], [12, 4, 8], [16, 6, 8], [22, 2, 7], [24, 6, 4]], con(HOOK, { 2: 8, 4: 6, 5: 6, 6: 8 })],
            pista: 'Tararea el que recuerdas y **compara el ritmo**.',
            bien: '¡Ese era!',
            explicacion: 'Siete notas, aire y **un salto al final**. En oro, lo que cambiaba en los otros.',
          },
          {
            idea: 'Ahora este. **Dura lo mismo**.',
            otra: OTRA_2,
            tres: [RIO, con(RIO, { 3: 7, 10: 9 }), con(RIO, { 5: 8, 12: 8 })],
            pista: 'Aquí el ritmo no ayuda: **es el mismo en los tres**.',
            bien: '¡Ese era! Y costó más.',
            explicacion: 'No es tu memoria: son **dieciséis notas parejas**, sin aire, y ninguna destaca.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'No siempre se canta',
      parrafos: ['El **hook** es lo que vuelve y reconoces **en segundos**. Puede ser casi cualquier cosa.'],
      motivos: [
        { nombre: 'Una frase', texto: 'Se canta. Suele ser el coro.', ...vueltas(HOOK), gris: 0 },
        { nombre: 'Un riff', texto: 'Lo toca un instrumento, casi siempre grave.', compases: [[[0, 4, 5], [6, 2, 5], [8, 2, 7], [10, 2, 5], [12, 4, 4]], [[0, 8, 3], [8, 6, 2]]], tonica: 'C3', bpm: 116, bateria: true, gris: 0 },
        { nombre: 'Un ritmo', texto: 'Una sola nota: lo que reconoces es cuándo cae.', compases: [[[0, 2, 0], [2, 2, 0], [4, 4, 0], [8, 2, 0], [10, 2, 0], [12, 4, 0]]], tonica: 'C3', bpm: 84, gris: 0 },
      ],
      nota: 'Piensa en el coro de **«Despacito»** (Luis Fonsi), el riff de **«Seven Nation Army»** (The White Stripes) o los golpes de **«We Will Rock You»** (Queen).',
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál es el hook?',
      rondas: [
        pedazos(HOOK_2, [corcheas([2, 2, 3, 2, 1, 1, 2, 1, 2, 2, 3, 2, 1, 2, 1, 0]), [[0, 14, 4], [16, 14, 5]]], ACORDES_HOOK, 100, 'Es corto, **deja un hueco** y vuelve igual. El que habla sin parar suena a verso, y las notas largas, a puente.'),
        pedazos([[0, 4, 7], [4, 4, 4], [8, 6, 7], [16, 4, 8], [20, 8, 4]], [[[0, 8, 2], [8, 8, 3], [16, 8, 4], [24, 8, 3]], corcheas([4, 3, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2, 1, 0, 1])], ['C', 'G', 'Am', 'F'], 108, 'Cinco notas y **saltos que se notan**. Los otros dos se mueven por pasos y no paran.'),
        pedazos([[0, 2, 9], [4, 2, 9], [8, 6, 7], [16, 2, 9], [20, 2, 9], [24, 6, 4]], [[[0, 6, 2], [6, 2, 1], [8, 8, 0], [16, 6, 1], [22, 2, 2], [24, 8, 3]], corcheas([2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 5, 4, 3])], ['F', 'C', 'G', 'Am'], 96, 'Dice lo mismo dos veces **y solo cambia el final**. Es lo primero que se queda.'),
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Conocido, con algo raro',
      parrafos: ['Las melodías que más se pegan se mueven de una manera **común**, con **algún giro que no esperabas**.'],
      motivos: [
        { nombre: 'Puro paso', texto: 'Fácil de cantar y fácil de olvidar.', compases: POR_PASOS, acordes: ['Am', 'G'], bpm: BPM_HOOK, bateria: true, gris: 0 },
        { nombre: 'Un solo salto', texto: 'Igual de fácil, y ahora se nota.', ...una(con(POR_PASOS.flatMap((l, c) => l.map(([p, d, e]) => [p + 16 * c, d, e])), { 3: 9 })) },
        { nombre: 'Puro salto', texto: 'Todo destaca, así que nada destaca.', ...una(con(POR_PASOS.flatMap((l, c) => l.map(([p, d, e]) => [p + 16 * c, d, e])), { 0: 2, 1: 7, 2: 3, 3: 9, 4: 1, 5: 8 })) },
      ],
      nota: 'Es lo que encontró **un estudio** con cien melodías pegajosas. Una tendencia, no una receta.',
    },

    // --- Dejar lo justo ---
    {
      tipo: 'pule',
      titulo: 'Quita y oye',
      objetivo: {
        tipo: 'explorar',
        instruccion: '**Toca una nota** y se calla. Tócala otra vez y regresa.',
        desde: [[0, 2, 5], [2, 2, 5], [4, 4, 7], [8, 2, 6], [10, 2, 7], [12, 4, 8], [16, 4, 8], [20, 2, 7], [22, 6, 4], [28, 4, 5]],
        tituloBien: 'Lo quitaste y seguía ahí.',
        plegable: true,
        mensaje: 'Si callas una nota y **no la extrañas**, sobraba.',
      },
    },

    {
      tipo: 'pule',
      titulo: '¿Qué le sobra?',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Le metieron **notas de más**. Quítaselas de oído.',
            pide: 'original',
            desde: [[0, 2, 5], [2, 2, 5], [4, 4, 7], [8, 2, 6], [10, 2, 7], [12, 4, 8], [16, 4, 8], [20, 2, 7], [22, 6, 4], [28, 2, 5], [30, 2, 6]],
            sobran: [3, 7, 9, 10],
            sol: { callan: [3, 7, 9, 10] },
            bien: '¡Eso! Ya se puede cantar.',
            explicacion: 'Sobraban cuatro: **una** en el primer compás y **tres** en el segundo.',
          },
          {
            idea: 'Otro. Fíjate **dónde empieza** cada compás.',
            pide: 'original',
            desde: [[0, 2, 7], [2, 2, 9], [4, 2, 8], [6, 2, 9], [8, 6, 7], [14, 2, 6], [16, 2, 7], [18, 2, 8], [20, 2, 7], [22, 8, 4]],
            sobran: [0, 5, 6],
            sol: { callan: [0, 5, 6] },
            bien: '¡Eso! Entra tarde, y por eso se nota.',
            explicacion: 'El original **espera un tiempito** antes de entrar, en los dos compases.',
          },
        ],
      },
    },

    {
      tipo: 'pule',
      titulo: 'Que respire',
      pista: 'Empieza por el final: calla lo que va **después del último Sol**.',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'No hay dónde tomar aire. **Nueve notas o menos** y un silencio de verdad.',
            pide: 'aire',
            maximo: 9,
            desde: [[0, 2, 5], [2, 2, 5], [4, 2, 6], [6, 2, 7], [8, 2, 6], [10, 2, 7], [12, 4, 8], [16, 2, 8], [18, 2, 7], [20, 2, 6], [22, 2, 5], [24, 2, 4], [26, 2, 5], [28, 2, 6], [30, 2, 5]],
            sol: { callan: [2, 4, 5, 8, 10, 12, 13, 14] },
            bien: '¡Eso! Ahora sí hay dónde respirar.',
            explicacion: 'Así queda con **siete** y dos silencios. No es la única manera.',
          },
          {
            idea: 'Este viene más lleno. Déjale **ocho o menos**.',
            pide: 'aire',
            maximo: 8,
            desde: corcheas([9, 9, 8, 9, 7, 8, 7, 6, 8, 8, 7, 5, 4, 5, 6, 7]),
            sol: { callan: [0, 5, 6, 7, 8, 13, 14, 15] },
            bien: '¡Eso! La mitad, y dice lo mismo.',
            explicacion: 'Se quedó con **la mitad**. Entra tarde y termina en Sol.',
          },
        ],
      },
    },

    {
      tipo: 'pule',
      titulo: 'Un salto y ya',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Se canta fácil, pero nada destaca. **Mueve una sola nota** hasta que salte.',
            pide: 'salto',
            desde: POR_PASOS.flatMap((l, c) => l.map(([p, d, e]) => [p + 16 * c, d, e])),
            sol: { notas: con(POR_PASOS.flatMap((l, c) => l.map(([p, d, e]) => [p + 16 * c, d, e])), { 3: 9 }) },
            bien: '¡Eso! Una sorpresa, y lo demás la sostiene.',
            explicacion: 'La larga subió a **Mi**. Como es la más larga, el salto se nota más.',
          },
          {
            idea: 'Otro que va **a puro paso**. Dale un salto.',
            pide: 'salto',
            desde: [[0, 2, 7], [2, 2, 7], [4, 4, 8], [10, 2, 7], [12, 4, 6], [16, 4, 6], [22, 2, 5], [24, 6, 4]],
            sol: { notas: [[0, 2, 7], [2, 2, 7], [4, 4, 8], [10, 2, 7], [12, 4, 6], [16, 4, 9], [22, 2, 5], [24, 6, 4]] },
            bien: '¡Eso! Ahora hay un momento que esperar.',
            explicacion: 'El segundo compás **abre arriba**, en Mi, y de ahí baja a descansar.',
          },
        ],
      },
    },

    // --- En la canción ---
    {
      tipo: 'elegir',
      titulo: '¿Qué le falta?',
      rondas: [
        falta([...SIN_AIRE, ...SIN_AIRE], 0, 'Se repite y tiene saltos, pero **no para nunca**. ¿En qué momento respiras?'),
        falta(CUATRO_IDEAS, 1, 'Tiene aire y saltos, pero son **cuatro ideas distintas** y ninguna vuelve.'),
        falta([...POR_PASOS, ...POR_PASOS], 2, 'Respira y se repite, pero va **a puro paso**: nada te toma por sorpresa.'),
      ],
    },

    {
      tipo: 'texto',
      titulo: 'La palabra importante',
      parrafos: ['El mismo hook y **las mismas palabras**, en otro orden. Cántalas encima.'],
      motivos: [
        { nombre: '«Si me llamas, vuelve ya»', texto: 'Las fuertes caen en las largas: se entienden.', ...una(HOOK), letra: ['si', 'me', '*lla', 'mas', '*vuel', 've', '*ya'] },
        { nombre: '«Vuelve ya si me llamas»', texto: 'VUEL quedó cortita y MAS, larguísima: se tropieza.', ...una(HOOK), letra: ['*vuel', 've', '*ya', 'si', 'me', '*lla', 'mas'] },
      ],
      nota: 'Pon **el título de tu canción** donde más se oiga: en una nota larga, en la más alta o al final.',
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Desde el primer segundo', emociones: 'Te atrapa', ejemplos: 'No hay que esperar nada', motivo: { ...vueltas(HOOK), gris: 0 } },
        { etiqueta: 'Guardado para el coro', emociones: 'Recompensa', ejemplos: 'Llega cuando ya lo querías', motivo: { ...una(HOOK), compases: [...dos(verso), ...dos(verso), ...dos(HOOK)].filter((l) => l.length), acordes: ['Am', 'G', 'F', 'C'], gris: 2 } },
        { etiqueta: 'Casi solo, al final', emociones: 'Se despide', ejemplos: 'Sin batería y más lento', motivo: { compases: dos(HOOK), acordes: ['Am', 'C'], bpm: 76, gris: 0 } },
      ],
    },

    // --- Tu hook ---
    {
      tipo: 'pule',
      titulo: 'Tu hook',
      objetivo: {
        tipo: 'libre',
        instruccion: '**Toca** para callar, **arrastra** para mover. Las señas no son obligatorias.',
        tituloBien: 'Ese es tuyo.',
        mensaje: 'Se guarda en tu dispositivo. Si una seña no se prende y **aun así te gusta**, déjalo.',
      },
    },

    {
      tipo: 'pule',
      titulo: 'Ponle palabras',
      objetivo: {
        tipo: 'letra',
        instruccion: 'Una frase corta: **una sílaba por nota**.',
        tituloBien: 'Cada sílaba tiene su nota.',
        mensaje: 'Ahora **cántalo** con la música. Si se te traba la lengua, cambia la palabra, no la melodía.',
      },
    },

    {
      tipo: 'cualEra',
      titulo: '¿Te acuerdas?',
      objetivo: {
        tipo: 'tuyo',
        idea: 'Ahora **el tuyo**, contra dos copias casi iguales.',
        otra: OTRA,
        bien: ['¡Ese es el tuyo!', 'Se distingue de sus copias. Mañana, antes de abrirlo, **trata de tararearlo**.'],
        casi: ['Ese no era.', 'Todavía **se parece a otros**. Regresa a pulirlo si quieres, o déjalo reposar un día.'],
      },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un hook sobre tu progresión favorita',
      minutos: 20,
      objetivo: 'Dos compases que puedas tararear mañana.',
      pasos: [
        'Abre **tu progresión favorita** de Armonía 2.',
        'Canta encima **dos minutos** y grábate con el teléfono, sin pensar en notas.',
        'Escúchate y quédate con **dos compases**: los que ya estás repitiendo.',
        'Pásalos al **Piano roll**.',
        'Calla notas una por una con la herramienta **Mute** y quédate con las que duele quitar.',
        'Repítelos hasta llenar **ocho compases**.',
        '**Déjalo hasta mañana.**',
        'Antes de abrir el proyecto, **tararéalo**. Si te sale, ya es tu hook.',
      ],
      consejo: 'Si mañana tarareas algo distinto, quizá esa versión es mejor. Grábala.',
      reflexion: '¿Qué nota no pudiste quitar?',
    },
  ],
}
