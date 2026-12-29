// Lección 6.3 (se ve como M3.3) — Motivos y variación.
// Propuesta aprobada: https://claude.ai/artifact/WwTMY7YQMPg8XWfkeD8oMC (todo como se recomendó). Trae «Cuatro veces» (R7, paso `veces`) y «Encuéntralo»
// (R8, paso `encuentra`). El único ejemplo famoso es la Quinta de Beethoven, de dominio público.
// Los cambios son los de Open Music Theory; que la idea se reconozca en dos compases es regla nuestra, para calificar.
import { IDEA, enCompases, estirar, mover, otroFinal, suena, versiones, voltear } from '../../theory/motivo.js'

const AM_F_C_G = ['Am', 'F', 'C', 'G']
/** Otras ideas, para la melodía que no repite nada. */
const OTRAS = [[[0, 8, 5], [8, 6, 3]], [[2, 2, 7], [4, 4, 9], [8, 2, 8], [10, 5, 4]], [[0, 6, 6], [6, 2, 4], [8, 7, 1]]]

/** La Quinta: en Do menor, contada desde Mi♭ (su relativa). Tres cortas y una larga. */
const quinta = (a, b) => [[2, 2, a], [4, 2, a], [6, 2, a], [8, 8, b]]
const QUINTA = { tonica: 'Eb4', bpm: 100 }

/** La idea y su cambio, en una pregunta de «¿Qué le cambió?». */
const cambio = (ahora, acordes, opciones, correcta, explicacion) => ({
  pregunta: 'Primero suena la idea. **¿Qué le cambió después?**',
  sonidos: [suena({ compases: [IDEA, ...enCompases(ahora)], acordes })],
  opciones,
  correcta,
  mezcla: { motivo: { antes: IDEA, ahora } },
  explicacion,
})

// «Encuéntralo»: dos cortas y dos largas, y compases de relleno con otro ritmo.
const va = (n) => mover([[0, 2, 0], [2, 2, 1], [4, 4, 2], [8, 6, 0]], n)
const volteada = (n) => voltear(va(n))
const conFinal = (n) => otroFinal(va(n), 4)
const larga = (a) => [[0, 13, a]]
const dos = (a, b) => [[0, 8, a], [8, 6, b]]
const suelta = (a, b, c) => [[2, 2, a], [6, 2, b], [10, 5, c]]
const tres = (a, b, c) => [[0, 6, a], [6, 6, b], [12, 3, c]]

export default {
  id: '6.3',
  modulo: 6,
  titulo: 'Motivos y variación',
  subtitulo: 'Una idea chiquita que vuelve, y cada vez le cambias una cosa',
  minutos: 16,
  resumen: [
    'Un **motivo** es un pedacito de melodía que vuelve. Con tres a cinco notas basta.',
    'Lo que más lo delata es **su ritmo**.',
    'Puedes moverlo, voltearlo, cambiarle el final, acortarlo o estirarlo.',
    'Si cambia el acorde, **muévelo** hasta que su nota larga descanse.',
    'Repite para que se quede y **cambia una cosa** para que no canse.',
  ],
  pasos: [
    // --- Una idea que vuelve ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál se te queda?',
      rondas: [
        {
          pregunta: 'Los mismos acordes. **¿Cuál podrías tararear después?**',
          sonidos: [suena({ compases: [IDEA, IDEA, IDEA, mover(IDEA, -1)], acordes: AM_F_C_G, bateria: true }), suena({ compases: [IDEA, ...OTRAS], acordes: AM_F_C_G, bateria: true })],
          correcta: 0,
          explicacion: 'Tiene **una sola idea** y la dice cuatro veces. La otra trae cuatro ideas distintas y ninguna vuelve.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Cuatro notas bastan',
      parrafos: ['Una idea que vuelve se llama **motivo**: un pedacito con su ritmo y su dibujo. Este es el de la **Quinta Sinfonía de Beethoven**.'],
      motivos: [
        { nombre: 'La idea', texto: 'Tres cortas y una larga.', compases: [quinta(2, 0)], ...QUINTA },
        { nombre: 'Movida', texto: 'Lo mismo, un escalón abajo.', compases: [quinta(2, 0), quinta(1, -1)], ...QUINTA },
        { nombre: 'Y otra vez', texto: 'Ahora sube. Sigue siendo ella.', compases: [quinta(2, 0), quinta(3, 2), quinta(7, 5)], ...QUINTA },
      ],
    },

    {
      tipo: 'encuentra',
      titulo: 'Encuéntralo',
      objetivo: {
        acordes: ['C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F'],
        bpm: 104,
        rondas: [
          {
            idea: 'El primer compás es la idea. **¿En cuáles vuelve igual?**',
            compases: [va(2), dos(6, 4), va(2), larga(5), va(2), suelta(1, 4, 6), tres(7, 5, 4), va(2)],
            es: [2, 4, 7],
            pista: 'Fíjate en su ritmo: **dos cortas y dos largas**.',
            bien: '¡Eso! Tres veces, sin cambiarle nada.',
            explicacion: 'Volvió en el **3, el 5 y el 8**.',
          },
          {
            idea: 'Ahora vuelve **más arriba o más abajo**. ¿Dónde?',
            compases: [va(2), va(1), tres(7, 5, 4), va(3), larga(7), suelta(6, 4, 1), va(5), dos(7, 5)],
            es: [1, 3, 6],
            pista: 'No busques las mismas notas: busca **el mismo ritmo**.',
            bien: '¡Eso! En otra altura, sigue siendo ella.',
            explicacion: 'Volvió en el **2, el 4 y el 7**, cada vez en otro lugar.',
          },
          {
            idea: 'Vuelve **disfrazada**: volteada, o con otro final.',
            compases: [va(2), dos(4, 6), volteada(5), conFinal(3), suelta(4, 7, 9), volteada(4), larga(9), tres(5, 7, 3)],
            es: [2, 3, 5],
            pista: 'El **ritmo** la delata.',
            bien: '¡Eso! Ni disfrazada se te fue.',
            explicacion: 'El **3** y el **6** van volteados. El **4** tiene otro final.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: '¿Qué lo hace ser él?',
      parrafos: ['Un motivo tiene **ritmo** y **notas**. Quítale una de las dos y oye cuál todavía se parece.'],
      motivos: [
        { nombre: 'El mismo ritmo, otras notas', texto: 'Todavía se reconoce.', compases: [IDEA, [[0, 3, 7], [3, 3, 5], [6, 2, 4], [8, 6, 5]]], acordes: ['Am', 'F'] },
        { nombre: 'Las mismas notas, otro ritmo', texto: 'Parece otra melodía.', compases: [IDEA, [[0, 8, 5], [8, 1, 7], [9, 1, 8], [10, 5, 7]]], acordes: ['Am', 'F'] },
      ],
      nota: 'Suele pesar más el **ritmo**. No siempre: una melodía muy conocida se reconoce hasta con otro.',
    },

    // --- Cambiarle una cosa ---
    {
      tipo: 'veces',
      titulo: 'Pruébale todo',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'La misma idea, **cuatro veces**. Muévela y cámbiale la forma.',
        desde: versiones([['igual', 0], ['igual', 0], ['igual', 0], ['igual', 0]]),
        tituloBien: 'Cuatro maneras de volver.',
        mensaje: 'Al moverla **nunca se sale de la escala**: sube y baja por escalones.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Estirar y apretar',
      parrafos: ['Son **las mismas notas**. Solo cambia cuánto tardan.'],
      motivos: [
        { nombre: 'El doble de larga', texto: 'Ocupa dos compases: respira.', compases: [IDEA, ...enCompases(estirar(IDEA))], acordes: ['Am', 'F', 'F'] },
        { nombre: 'La mitad', texto: 'Cabe dos veces en uno: aprieta.', compases: [IDEA, [...estirar(IDEA, 0.5), ...estirar(IDEA, 0.5).map(([p, d, e]) => [p + 8, d, e])]], acordes: ['Am', 'F'] },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le cambió?',
      rondas: [
        cambio(estirar(IDEA), ['Am', 'F', 'F'], ['Se estiró', 'Se volteó', 'Se acortó', 'Se movió'], 0, 'Las mismas notas, **el doble de largas**.'),
        cambio(voltear(IDEA), ['Am', 'F'], ['Se volteó', 'Se estiró', 'Se acortó', 'Otro final'], 0, 'Lo que subía **ahora baja**, con el mismo ritmo.'),
        cambio(mover(IDEA, -3), ['Am', 'C'], ['Se movió', 'Se volteó', 'Otro final', 'Se estiró'], 0, 'Todo bajó **tres escalones**. El dibujo es idéntico.'),
        cambio(otroFinal(IDEA, -2), ['Am', 'F'], ['Otro final', 'Se movió', 'Se acortó', 'Se volteó'], 0, 'Solo cambió **la última**: en vez de regresar, cae más abajo.'),
      ],
    },

    {
      tipo: 'veces',
      titulo: 'Arma lo que oyes',
      objetivo: {
        tipo: 'oido',
        rondas: [
          {
            idea: 'Oye la original y elige **la forma de cada compás**.',
            es: versiones([['igual', 0], ['volteada', 0], ['igual', 0], ['corta', -1]]),
            desde: versiones([['igual', 0], ['igual', 0], ['igual', 0], ['igual', -1]]),
            bien: '¡Eso! La oíste en cada disfraz.',
            explicacion: 'El segundo va **volteado** y el cuarto es **solo el principio**.',
          },
          {
            idea: 'Otra. Aquí la idea **también cambia de lugar**.',
            es: versiones([['igual', 0], ['final', 1], ['volteada', 1], ['igual', -1]]),
            desde: versiones([['igual', 0], ['igual', 1], ['igual', 1], ['igual', -1]]),
            bien: '¡Eso! Dos cambios y de regreso.',
            explicacion: 'El segundo tiene **otro final** y el tercero va **volteado**. Luego vuelve la de siempre.',
          },
        ],
      },
    },

    // --- Cuatro veces ---
    {
      tipo: 'veces',
      titulo: 'Cambió el acorde',
      pista: 'La nota larga es **la última** de cada compás. Es la que tiene que ser del acorde.',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'La idea no cambió, pero el acorde sí. **Una no descansa**: muévela.',
            pide: 'descansa',
            desde: versiones([['igual', 0], ['igual', 0], ['igual', 0], ['igual', 0]]),
            sol: versiones([['igual', 0], ['igual', 0], ['igual', 0], ['igual', -1]]),
            bien: '¡Eso! La misma idea, en otro lugar.',
            explicacion: 'Era la de **G**: el Do no es suyo. Un escalón abajo está Si, y ahí descansa.',
          },
          {
            idea: 'Otros acordes. Ahora son **dos**.',
            pide: 'descansa',
            acordes: ['F', 'G', 'C', 'G'],
            desde: versiones([['igual', 0], ['igual', 0], ['igual', 0], ['igual', 0]]),
            sol: versiones([['igual', 0], ['igual', 1], ['igual', 0], ['igual', -1]]),
            bien: '¡Eso! Y ni así deja de ser ella.',
            explicacion: 'Las dos de **G**. Una puede subir a Re y la otra bajar a Si.',
          },
        ],
      },
    },

    {
      tipo: 'veces',
      titulo: 'Ni copia ni desconocida',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Descansa bien, pero **se repite de más**. Cámbiale la forma a una.',
            pide: 'idea',
            desde: versiones([['igual', 0], ['igual', 0], ['igual', 0], ['igual', -1]]),
            sol: versiones([['igual', 0], ['igual', 0], ['volteada', 1], ['igual', -1]]),
            bien: '¡Eso! Un cambio y ya no cansa.',
            explicacion: 'Igual, igual, **un cambio** y de regreso.',
          },
          {
            idea: 'Aquí la idea **salió una vez y se perdió**. Tráela de vuelta.',
            pide: 'idea',
            desde: versiones([['igual', 0], ['volteada', 0], ['volteada', 1], ['volteada', 1]]),
            sol: versiones([['igual', 0], ['igual', 0], ['volteada', 1], ['igual', -1]]),
            bien: '¡Eso! Se reconoce y no es una copia.',
            explicacion: 'Si vuelve pronto, **el cambio se nota**. Sin algo que repetir, no hay qué cambiar.',
          },
        ],
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Siempre igual', emociones: 'Insiste', ejemplos: 'Como quien repite lo que quiere', motivo: { compases: [IDEA, IDEA, IDEA, IDEA], acordes: AM_F_C_G, bateria: true } },
        { etiqueta: 'Un escalón más arriba', emociones: 'Empuja', ejemplos: 'Cada vez con más ganas', motivo: { compases: [0, 1, 2, 3].map((n) => mover(IDEA, n)), acordes: AM_F_C_G, bateria: true } },
        {
          etiqueta: 'Cada vez más corta',
          emociones: 'Se acelera',
          ejemplos: 'Ya no alcanza a decirlo completo',
          motivo: { compases: [IDEA, [[0, 3, 5], [3, 5, 7], [8, 3, 5], [11, 5, 7]], [0, 4, 8, 12].flatMap((p) => [[p, 2, 5], [p + 2, 2, 7]]), [[0, 14, 8]]], acordes: AM_F_C_G, bateria: true },
        },
      ],
      nota: 'Subirla cada vez sirve **antes del coro**. Acortarla, para llegar a algo de golpe.',
    },

    // --- Tu motivo ---
    {
      tipo: 'pianoroll',
      titulo: 'Escribe tu idea',
      objetivo: {
        tipo: 'libre',
        guarda: 'motivo',
        cantidad: 3,
        maximo: 5,
        instruccion: 'De **tres a cinco notas** en un compás. Todas las filas son de la escala.',
        tituloBien: 'Esa es tu idea.',
        mensaje: 'Tararéala. Si te sale **sin ver**, ya es un motivo.',
      },
      roll: { filas: ['C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4'], columnas: 8, porTiempo: 2, bpm: 96, notas: [] },
    },

    {
      tipo: 'veces',
      titulo: 'Tus cuatro veces',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Tu idea sobre **cuatro acordes**. En oro, la nota que **pide moverse**.',
        tituloBien: 'Cuatro compases con una sola idea.',
        mensaje: 'Se quedan en tu dispositivo, y el **Sintetizador** los toca con tus sonidos. Si una nota en oro te gusta tensa, **déjala**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'En tu Piano roll',
      parrafos: ['En FL Studio, **selecciona las notas** y haz una de estas.'],
      motivos: [
        { nombre: 'Duplicar · Ctrl + B', texto: 'La copia cae justo después.', compases: [IDEA, IDEA], acordes: ['Am', 'F'] },
        { nombre: 'Mover en tu escala', texto: 'Elige tu escala en Snap to scale y arrástralas.', compases: [IDEA, mover(IDEA, 1)], acordes: ['Am', 'G'] },
        { nombre: 'Voltear · Alt + Y', texto: 'En Flip, elige voltear en vertical.', compases: [IDEA, voltear(IDEA)], acordes: ['Am', 'F'] },
      ],
      nota: '**Shift + ↑** mueve un semitono, no un escalón: con él sí te puedes salir de la escala.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: ocho compases con una sola idea',
      minutos: 20,
      objetivo: 'Llenar ocho compases sin inventar una segunda melodía.',
      pasos: [
        'Pon una **progresión tuya** de cuatro acordes, uno por compás.',
        'En el Piano roll, elige tu escala en **Snap to scale**.',
        'Escribe una idea de **tres a cinco notas** en el primer compás.',
        'Selecciónala y duplícala con **Ctrl + B** hasta llenar cuatro compases.',
        'Arrastra cada copia hasta que su nota larga **descanse en su acorde**.',
        'Cambia **una sola cosa** en una de ellas: el final, la dirección o el largo.',
        'Repite los cuatro compases y cambia **solo el último**.',
        '**Tararéala** sin oírla. Si no te sale, le sobran ideas.',
      ],
      consejo: 'Si dudas entre dos ideas, quédate con la que ya estás tarareando.',
      reflexion: '¿Qué cambio se notó más con menos?',
    },
  ],
}
