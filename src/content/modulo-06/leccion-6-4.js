// Lección 6.4 (se ve como M3.4) — Pregunta–respuesta y frases.
// Propuesta aprobada: https://claude.ai/artifact/HaGDYkpPfx7UGSSmtTL8pj (todo como se recomendó). Trae «Contéstale» (R9, paso `contesta`) y «Corta la cinta»
// (R10, paso `cinta`). El único ejemplo famoso es el «Himno a la alegría» de Beethoven, de dominio público.
// «Pregunta» y «respuesta» son el antecedente y el consecuente de Open Music Theory. Que la respuesta empiece igual es regla nuestra, para calificar.
import { BPM_FRASES, PREGUNTA, PREGUNTA_2, RESPUESTA, RESPUESTA_2, acordesDe, acordesSola, compasesDe, con } from '../../theory/frases.js'
import { suena } from '../../theory/motivo.js'

const DOS = ['G', 'C']
/** Las dos frases seguidas, y una sola. */
const juntas = (a, b, ac = DOS) => ({ compases: compasesDe(a, b), acordes: acordesDe(ac), bpm: BPM_FRASES, bateria: true })
const sola = (notas, acorde) => ({ compases: compasesDe(notas), acordes: acorde === 'G' ? ['C', 'G'] : acordesSola('C'), bpm: BPM_FRASES })
const oye = (notas, acorde, etiqueta) => suena({ ...sola(notas, acorde), etiqueta })

/** Las mismas notas de la pregunta y la respuesta, sin parar. */
const CORRIDO = [
  [[0, 4, 2], [4, 4, 4], [8, 6, 5], [14, 2, 4]],
  [[0, 4, 3], [4, 4, 1], [8, 4, 2], [12, 4, 4]],
  [[0, 6, 5], [6, 2, 4], [8, 4, 3], [12, 4, 1]],
  [[0, 14, 0]],
]

/** El «Himno a la alegría»: sus dos primeras frases, en Do. */
const HIMNO = [[[0, 4, 2], [4, 4, 2], [8, 4, 3], [12, 4, 4]], [[0, 4, 4], [4, 4, 3], [8, 4, 2], [12, 4, 1]], [[0, 4, 0], [4, 4, 0], [8, 4, 1], [12, 4, 2]]]
const PRIMERA = [...HIMNO, [[0, 6, 2], [6, 2, 1], [8, 7, 1]]]
const SEGUNDA = [...HIMNO, [[0, 6, 1], [6, 2, 0], [8, 7, 0]]]
const [ABRE, CIERRA] = [['C', 'G', 'C', 'G'], ['C', 'G', 'C', ['G', 'C']]]

// «Corta la cinta»: cuatro negras; o una negra y una larga que deja aire.
const va = (...e) => e.map((z, i) => [4 * i, 4, z])
const fin = (a, b, d = 6) => [[0, 4, a], [4, d, b]]
const corta = (a, b, c) => [[0, 3, a], [3, 3, b], [6, 4, c]]

/** ¿Pregunta o contesta?: una sola frase. */
const cual = (notas, acorde, correcta, explicacion) => ({
  pregunta: '¿Deja la duda o la contesta?',
  sonidos: [oye(notas, acorde)],
  opciones: ['Pregunta', 'Contesta'],
  ordenFijo: true,
  correcta,
  mezcla: { frase: { notas, casa: true } },
  explicacion,
})

// ¿Cuál le contesta?: tres pares. La respuesta empieza como su pregunta.
const PARES = [
  [PREGUNTA, RESPUESTA],
  [[[0, 2, 7], [2, 2, 7], [4, 4, 6], [8, 6, 4], [16, 4, 3], [20, 8, 1]], [[0, 2, 7], [2, 2, 7], [4, 4, 6], [8, 6, 4], [16, 8, 1], [24, 6, 0]]],
  [[[0, 8, 0], [8, 8, 4], [16, 12, 6]], [[0, 8, 0], [8, 8, 4], [16, 8, 6], [24, 6, 7]]],
]

export default {
  id: '6.4',
  modulo: 6,
  titulo: 'Pregunta–respuesta y frases',
  subtitulo: 'Una frase deja la duda y la otra la contesta',
  minutos: 16,
  resumen: [
    'Una **frase** es una idea completa que llega a algún lado. Después toma aire.',
    'Queda **abierta** si la nota o el acorde todavía piden seguir. **Cierra del todo** cuando los dos llegan a la tónica.',
    'Con la 3.ª o la 5.ª sobre el I, cierra **a medias**.',
    'Una respuesta muy usada: **empieza igual y cambia el final**.',
    'Otra forma: **corto, corto, largo**.',
  ],
  pasos: [
    // --- Frases que respiran ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál se entiende?',
      rondas: [
        {
          pregunta: 'Las mismas notas. **¿Cuál podrías cantar sin ahogarte?**',
          sonidos: [suena(juntas(PREGUNTA, RESPUESTA)), suena({ compases: CORRIDO, acordes: ['C', ['G', 'C'], 'G', 'C'], bpm: BPM_FRASES, bateria: true })],
          correcta: 0,
          mezclar: true,
          explicacion: 'Se detiene **a la mitad** y toma aire. La otra lo dice todo de corrido.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Una frase llega a algún lado',
      parrafos: ['Una **frase** es una idea completa. Estas son las dos primeras del **«Himno a la alegría» de Beethoven**.'],
      motivos: [
        { nombre: 'La primera', texto: 'Se queda en Re: falta algo.', compases: PRIMERA, acordes: ABRE, bpm: 120, gris: 0 },
        { nombre: 'La segunda', texto: 'Casi igual, pero llega a Do.', compases: SEGUNDA, acordes: CIERRA, bpm: 120, gris: 0 },
        { nombre: 'Seguidas', texto: 'Una pregunta y la otra contesta.', compases: [...PRIMERA, ...SEGUNDA], acordes: [...ABRE, ...CIERRA], bpm: 120, gris: 4 },
      ],
      nota: 'En los libros se llaman **antecedente** y **consecuente**.',
    },

    {
      tipo: 'cinta',
      titulo: 'Corta la cinta',
      objetivo: {
        bpm: 112,
        rondas: [
          {
            idea: 'Óyela y **córtala donde termina cada frase**.',
            compases: [va(2, 4, 5, 4), fin(3, 1), va(2, 4, 5, 4), fin(3, -1), va(5, 7, 8, 7), fin(5, 3), va(4, 3, 1, 3), fin(2, 0, 8)],
            acordes: ['C', 'G', 'C', 'G', 'Am', 'F', 'G', 'C'],
            es: [2, 4, 6],
            pista: 'Una frase acaba en una **nota larga** y luego hay silencio.',
            bien: '¡Eso! Cuatro frases de dos compases.',
            explicacion: 'Toma aire **cada dos compases**.',
          },
          {
            idea: 'Aquí **no todas miden lo mismo**.',
            compases: [va(2, 3, 4, 2), va(5, 4, 5, 7), va(4, 5, 4, 2), fin(3, 1), va(5, 4, 5, 7), fin(8, 7), va(6, 5, 4, 3), fin(1, 0, 8)],
            acordes: ['C', 'F', 'C', 'G', 'Am', 'F', 'G', 'C'],
            es: [4, 6],
            pista: 'No cuentes: **espera a que se detenga**.',
            bien: '¡Eso! Una de cuatro y dos de dos.',
            explicacion: 'La primera dura **cuatro compases**. Las otras dos, dos cada una.',
          },
          {
            idea: 'Ahora hay frases **de un solo compás**.',
            compases: [corta(2, 4, 4), corta(2, 4, 7), va(7, 5, 3, 5), fin(4, 1), corta(2, 4, 4), corta(2, 4, 7), va(6, 4, 3, 1), fin(2, 0, 8)],
            acordes: ['C', 'C', 'F', 'G', 'C', 'C', 'G', 'C'],
            es: [1, 2, 4, 5, 6],
            pista: 'Lo dice, lo repite y a la tercera **sigue de largo**.',
            bien: '¡Eso! Dos cortas y una larga, dos veces.',
            explicacion: '**Uno, uno y dos** compases. Y otra vez lo mismo.',
          },
        ],
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué hace el aire?',
      lados: [
        { etiqueta: 'Sin aire', emociones: 'Atropella', ejemplos: 'Quien no te deja contestar', motivo: { compases: CORRIDO, acordes: ['C', ['G', 'C'], 'G', 'C'], bpm: BPM_FRASES, bateria: true, gris: 0 } },
        { etiqueta: 'Un respiro', emociones: 'Conversa', ejemplos: 'Dices algo y esperas', motivo: { ...juntas(PREGUNTA, RESPUESTA), gris: 2 } },
        { etiqueta: 'Un compás entero', emociones: 'Crea espera', ejemplos: 'Un silencio antes de la respuesta', motivo: { compases: [...compasesDe(PREGUNTA), [], ...compasesDe(RESPUESTA)], acordes: ['C', 'G', 'G', 'C', ['G', 'C']], bpm: BPM_FRASES, bateria: true, gris: 2 } },
      ],
    },

    // --- La duda y el cierre ---
    {
      tipo: 'contesta',
      titulo: 'Mueve el final',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arrastra **la última nota** y oye si la frase ya terminó.',
        desde: { frases: [PREGUNTA, con(RESPUESTA, { 6: 1 })], ac: DOS },
        tituloBien: 'Tres maneras de terminar.',
        mensaje: 'Todo lo demás es igual. **Una sola nota** decide si falta algo.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'La nota y el acorde',
      parrafos: ['Una frase cierra del todo cuando **los dos llegan a casa**: la melodía a la tónica y el acorde al I.'],
      motivos: [
        { nombre: 'Abierta', texto: 'El acorde es el V. Falta algo.', ...sola(PREGUNTA, 'G'), gris: 0 },
        { nombre: 'A medias', texto: 'Llegó el I, con la 3.ª o la 5.ª arriba.', ...sola(con(RESPUESTA, { 6: 2 }), 'C'), gris: 0 },
        { nombre: 'Cerrada', texto: 'El I, con la tónica arriba.', ...sola(RESPUESTA, 'C'), gris: 0 },
      ],
      nota: 'Cómo termina la armonía tiene nombres: son las **cadencias**, en la A2.3.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Pregunta o contesta?',
      rondas: [
        cual(PREGUNTA, 'G', 0, 'Se queda en **Re**, sobre el V. Los dos piden seguir.'),
        cual(RESPUESTA_2, 'C', 1, 'Sube hasta **Do** y el acorde llega con ella. También se cierra subiendo.'),
        cual(con(RESPUESTA, { 6: 1 }), 'C', 0, 'El acorde ya está en casa, pero la melodía se quedó en **Re**.'),
        cual(RESPUESTA, 'C', 1, 'El mismo principio de antes. Ahora baja un escalón más, a **Do**.'),
      ],
    },

    {
      tipo: 'contesta',
      titulo: 'Ciérrala',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'La respuesta **se quedó en el aire**. Mueve su última nota.',
            pide: ['cierra'],
            mueve: [[1, 6]],
            desde: { frases: [PREGUNTA, con(RESPUESTA, { 6: 1 })], ac: DOS },
            sol: { frases: [PREGUNTA, RESPUESTA], ac: DOS },
            bien: '¡Eso! Ya no espera nada.',
            explicacion: 'Llega a **Do**, la tónica. Empieza igual que la pregunta y solo cambia el final.',
          },
          {
            idea: 'Esta descansa, pero **solo a medias**. Ciérrala del todo.',
            pide: ['cierra'],
            mueve: [[1, 6]],
            desde: { frases: [PREGUNTA_2, con(RESPUESTA_2, { 6: 4 })], ac: DOS },
            sol: { frases: [PREGUNTA_2, RESPUESTA_2], ac: DOS },
            bien: '¡Eso! De Si a Do, y se acabó.',
            explicacion: 'Terminaba en **Sol**, la 5.ª. En **Do** cierra, arriba o abajo.',
          },
        ],
      },
    },

    {
      tipo: 'contesta',
      titulo: 'Deja la duda',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'La pregunta **ya se contestó sola**. Cámbiale la nota, el acorde o los dos.',
            pide: ['abre'],
            mueve: [[0, 5]],
            acorde: [0],
            desde: { frases: [con(PREGUNTA, { 5: 0 }), RESPUESTA], ac: ['C', 'C'] },
            sol: { frases: [PREGUNTA, RESPUESTA], ac: DOS },
            bien: '¡Eso! Ahora sí hay algo que contestar.',
            explicacion: 'Lo más claro es **el V con una nota suya**, como Re.',
          },
          {
            idea: 'El acorde ya pregunta. **La nota, no**.',
            pide: ['abre'],
            mueve: [[0, 5]],
            desde: { frases: [con(PREGUNTA_2, { 5: 7 }), RESPUESTA_2], ac: DOS },
            sol: { frases: [PREGUNTA_2, RESPUESTA_2], ac: DOS },
            bien: '¡Eso! Los dos dejan la duda.',
            explicacion: 'Do no es de G y choca. **Si** sí es suya, y pide subir a Do: justo lo que hace la respuesta.',
          },
        ],
      },
    },

    // --- Que se contesten ---
    {
      tipo: 'contesta',
      titulo: '¿Se están hablando?',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Cierra bien, pero **empieza como otra canción**. Que arranque como la de arriba.',
            pide: ['retoma'],
            mueve: [[1, 0], [1, 1], [1, 2]],
            desde: { frases: [PREGUNTA, con(RESPUESTA, { 0: 7, 1: 3, 2: 1 })], ac: DOS },
            sol: { frases: [PREGUNTA, RESPUESTA], ac: DOS },
            bien: '¡Eso! Se nota que habla de lo mismo.',
            explicacion: 'Igual que arriba, o **el mismo dibujo en otro lugar**. Hay respuestas que empiezan distinto, pero así se reconoce más fácil.',
          },
          {
            idea: 'Aquí falta todo: **que empiece igual y que cierre**.',
            pide: ['retoma', 'cierra'],
            mueve: [[1, 0], [1, 1], [1, 2], [1, 6]],
            desde: { frases: [PREGUNTA_2, con(RESPUESTA_2, { 0: 0, 1: 4, 2: 6, 6: 5 })], ac: DOS },
            sol: { frases: [PREGUNTA_2, RESPUESTA_2], ac: DOS },
            bien: '¡Eso! Retoma la pregunta y la termina.',
            explicacion: 'El principio dice **de qué habla**. El final dice **que ya acabó**.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Corto, corto, largo',
      parrafos: ['Otra forma muy usada: lo dices, lo repites y **a la tercera sigues de largo**.'],
      motivos: [
        { nombre: 'Lo dice y lo repite', texto: 'Un compás cada vez, con su aire.', compases: [corta(2, 4, 4), corta(2, 4, 7)], acordes: ['C', 'C'], bpm: 112, bateria: true, gris: 1 },
        { nombre: 'Y sigue de largo', texto: 'La tercera dura el doble y cierra.', compases: [corta(2, 4, 4), corta(2, 4, 7), va(6, 4, 3, 1), fin(2, 0, 8)], acordes: ['C', 'C', 'G', 'C'], bpm: 112, bateria: true, gris: 2 },
      ],
    },

    {
      tipo: 'emparejar',
      titulo: '¿Cuál le contesta?',
      rondas: [
        {
          pregunta: 'Oye cada pregunta y dale su respuesta.',
          parejas: PARES.map(([a, b], i) => ({ sonido: oye(a, 'G'), nombre: `Respuesta ${i + 1}`, frase: b, suena: oye(b, 'C') })),
          explicacion: 'Cada una **empieza como su pregunta** y cambia al final.',
        },
      ],
    },

    // --- La tuya ---
    {
      tipo: 'contesta',
      titulo: 'Tu pregunta y tu respuesta',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Mueve lo que quieras. Junto a cada frase dice **cómo termina**.',
        tituloBien: 'Dos frases tuyas.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'En tu Piano roll',
      parrafos: ['En FL Studio, **la respuesta sale de la pregunta**.'],
      motivos: [
        { nombre: '1 · Déjale su silencio', texto: 'Acorta la última nota o borra lo que sigue.', ...sola(PREGUNTA, 'G'), gris: 0 },
        { nombre: '2 · Duplica con Ctrl + B', texto: 'La copia cae justo después.', ...juntas(PREGUNTA, PREGUNTA, ['G', 'G']), gris: 2 },
        { nombre: '3 · Cambia solo el final', texto: 'La melodía a la tónica, el acorde al I.', ...juntas(PREGUNTA, RESPUESTA), gris: 2 },
      ],
      nota: 'Selecciona **el compás completo**, con su silencio, antes de duplicar.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: ocho compases que se contestan',
      minutos: 20,
      objetivo: 'Escribir una pregunta de cuatro compases y contestarla cambiando el final.',
      pasos: [
        'Pon **cuatro acordes**, uno por compás, que terminen en el **V**.',
        'Escribe una melodía de **cuatro compases** y deja callado el final del último.',
        'Haz que su última nota **no sea la tónica**.',
        'Selecciona todo y duplícalo con **Ctrl + B**.',
        'En la copia, **cambia el final**: los acordes llegan al I y la melodía a la tónica.',
        'Escucha los ocho seguidos. Si no notas dónde acaba la primera, **dale más silencio**.',
        '**Cántalos** sin quedarte sin aire. Donde te falte, quita una nota.',
      ],
      consejo: 'Si la respuesta suena a copia, cámbiale también una nota de en medio.',
      reflexion: '¿En qué nota sentiste que ya había terminado?',
    },
  ],
}
