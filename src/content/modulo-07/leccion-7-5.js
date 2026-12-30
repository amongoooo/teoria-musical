// Lección 7.5 (se ve como A3.5) — Lo-fi, neo-soul y R&B. Cierra Armonía 3.
// Propuesta aprobada: https://claude.ai/artifact/AGD36y5bVqwMuT3JH2PwFX (todo como se recomendó). Trae «Otro acorde abajo» (R17, paso `otroAcorde`) y «La mano» (R18, paso `laMano`).
// Tres decisiones, no progresiones por género: qué acorde, cuándo cae, con qué sonido. Los tres toques y sus milisegundos son nuestros (theory/toques.js).
// Cambiar un acorde por otro de su función: https://viva.pressbooks.pub/openmusictheory/chapter/substitutions/ · el grupo que toca detrás de la caja: https://viva.pressbooks.pub/openmusictheory/chapter/swing-rhythms/
// Strum (Alt + S) y mover sin imán (Alt): https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/pianoroll_strum.htm
// Quedan para después: el iv menor y los modos (Armonía 4), las dominantes secundarias y la sustitución por tritono (Armonía 5). La cinta y el sonido gastado son la P2.9.
import { acordeDe, alturaMel, bajo, mano } from '../../theory/rearmoniza.js'
import { notaDesdeMidi } from '../../theory/notas.js'
import { TOQUES, conMano, suenaToque } from '../../theory/toques.js'

/** Dm9 · G9 · Cmaj9 · Am9: los mismos cuatro en toda la primera parte. */
const NOCHE = [1, 4, 0, 5].map((g) => acordeDe('C', g, true))
const loop = (toque, etiqueta, mas = {}) => suenaToque({ toque: { ...TOQUES[toque], ...mas }, acordes: NOCHE, ...(etiqueta ? { etiqueta } : {}) })
/** Dos compases, para comparar una sola cosa. */
const par = (toque, grados, etiqueta, mas = {}) => suenaToque({ toque: { ...TOQUES[toque], ...mas }, acordes: grados.map((g) => acordeDe('C', g, true)), etiqueta })
const TARDE = { tarde: 60, abre: 40 }
const JUSTO = { tarde: 0, abre: 0 }
/** Un acorde de Do mayor y el Mi que canta encima: el acorde, la nota y los dos. */
const conMi = (g) => {
  const abajo = [bajo('C', g), ...mano('C', g)]
  return { notas: [abajo, 'E5', [...abajo, 'E5']], intervalo: 0.7, duracion: 1.3 }
}
const canta = (t, mel, grados) => suenaToque({ toque: TOQUES.llano, acordes: grados.map((g) => acordeDe(t, g)), mel: mel.map((d) => notaDesdeMidi(alturaMel(t, d))) })

export default {
  id: '7.5',
  modulo: 7,
  titulo: 'Lo-fi, neo-soul y R&B',
  subtitulo: 'Los mismos acordes, con otra mano',
  minutos: 17,
  resumen: [
    'Un género no es una progresión: es **qué acorde**, **cuándo cae** y **con qué sonido**.',
    'La misma nota es la **3.ª** de un acorde y la **7.ª** de otro: por eso puedes cambiar lo de abajo.',
    'Cambia un acorde por otro con **su misma función** y el loop camina igual.',
    'Un loop que **nunca llega** a su casa puede girar mucho rato.',
    'Atrasa el **acorde**, no la batería: llega tarde, pero antes del siguiente golpe.',
  ],
  pasos: [
    // --- ¿Qué los hace sonar así? ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál suena a lo-fi?',
      intro: 'Los **mismos** cuatro acordes.',
      rondas: [
        {
          pregunta: '¿Cuál pondrías para **estudiar de noche**?',
          sonidos: [loop('lofi'), loop('llano')],
          mezclar: true,
          correcta: 0,
          explicacion: 'Son **Dm9 · G9 · Cmaj9 · Am9** en los dos. Cambió todo lo demás.',
        },
      ],
    },

    {
      tipo: 'generos',
      titulo: 'Un loop, tres géneros',
      intro: 'Toca cada uno. Los acordes **no cambian**.',
      generos: ['lofi', 'soul', 'rnb'],
      acordes: NOCHE,
      minimo: 3,
      tituloBien: 'Mismos acordes, tres lugares.',
      mensaje: 'Cambió la **batería**, **cuándo cae** el acorde y **con qué suena**. Son ejemplos: ningún género es una receta.',
    },

    {
      tipo: 'texto',
      titulo: 'Tres decisiones',
      parrafos: ['Oye el primero y luego cambia **una sola cosa** cada vez.'],
      sonidos: [
        par('soul', [0, 3], 'Así empieza', JUSTO),
        par('soul', [5, 1], 'Otro acorde', JUSTO),
        par('soul', [0, 3], 'Otro momento', TARDE),
        par('soul', [0, 3], 'Otro sonido', { ...JUSTO, voz: 'tapado' }),
      ],
      nota: 'Qué acorde, cuándo cae y con qué sonido. En esta lección, las dos primeras.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué cambió?',
      intro: 'Una cosa, y nada más.',
      rondas: [
        { sonidos: [par('soul', [3, 2], 'Antes', JUSTO), par('soul', [3, 2], 'Después', { ...JUSTO, voz: 'pad' })], cual: 2, explicacion: 'Del **piano eléctrico** a un **pad**. Las notas y los golpes son iguales.' },
        { sonidos: [par('lofi', [3, 2], 'Antes', JUSTO), par('lofi', [1, 0], 'Después', JUSTO)], cual: 0, explicacion: 'De **Fmaj9 · Em9** a **Dm9 · Cmaj9**. Oye el bajo: es lo primero que se mueve.' },
        { sonidos: [par('soul', [1, 0], 'Antes', JUSTO), par('soul', [1, 0], 'Después', { tarde: 60, abre: 100 })], cual: 1, explicacion: 'Las notas caen **después** del bombo y **una por una**.' },
      ].map(({ sonidos, cual, explicacion }) => ({ pregunta: '¿Qué cambió?', sonidos, opciones: ['El acorde', 'El momento', 'El sonido'], ordenFijo: true, correcta: cual, explicacion })),
    },

    // --- Otro acorde, la misma melodía ---
    {
      tipo: 'texto',
      titulo: 'Una nota, muchos acordes',
      parrafos: ['El mismo **Mi** cabe en cuatro acordes. En cada uno **es otra cosa**.'],
      fichas: {
        nombre: 'Acorde',
        dato: 'Mi es la',
        filas: [
          [0, 'Cmaj7', '3.ª', 'En casa.'],
          [5, 'Am7', '5.ª', 'Firme, más serio.'],
          [3, 'Fmaj7', '7.ª', 'Soñador.'],
          [1, 'Dm7', '9.ª', 'Flota.'],
        ].map(([g, nombre, dato, texto]) => ({ nombre, texto, dato, sonido: conMi(g) })),
      },
      nota: 'Cambiar lo de abajo sin tocar la melodía se llama **rearmonizar**.',
    },

    {
      tipo: 'otroAcorde',
      titulo: 'Sácalo de oído',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'Cambiaron **dos acordes**. ¿A cuáles?', t: 'C', mel: [37, 34, 33, 32], desde: [0, 5, 3, 4], es: [0, 2, 1, 4], fijos: [0, 3], bien: 'Em7 y Dm7.', explicacion: '**Em7** entró por Am7 y **Dm7** por Fmaj7. El bajo baja de uno en uno.' },
          { idea: 'En **Sol**. Otra vez, dos.', t: 'G', mel: [37, 35, 36, 34], desde: [5, 3, 0, 4], es: [5, 1, 2, 4], fijos: [0, 3], bien: 'Am7 y Bm7.', explicacion: '**Am7** entró por Cmaj7 y **Bm7** por Gmaj7. La melodía ni se enteró.' },
        ],
      },
    },

    {
      tipo: 'otroAcorde',
      titulo: 'Que no roce',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: '**Dos rozan** con la melodía. Cámbialos.', t: 'C', pide: 'cabe', mel: [36, 35, 38, 37], desde: [1, 4, 2, 0], asi: [1, 5, 3, 0], bien: 'Ahora todas caben.', explicacion: 'Sobre G7, **Do** queda medio tono arriba de Si. Sobre Em7, **Fa** queda medio tono arriba de Mi.' },
          { idea: 'Otra, en **Sol**.', t: 'G', pide: 'cabe', mel: [38, 37, 35, 36], desde: [0, 5, 2, 4], asi: [3, 5, 1, 4], bien: 'Ahora todas caben.', explicacion: 'Sobre Gmaj7, **Do** queda medio tono arriba de Si. Sobre Bm7, **Sol** queda medio tono arriba de Fa♯.' },
        ],
      },
    },

    {
      tipo: 'otroAcorde',
      titulo: 'De la misma familia',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'Cambia tres, **con su misma letra**.', t: 'C', pide: 'familia', mel: [37, 35, 33, 32], desde: [0, 5, 3, 4], fijos: [3], asi: [5, 0, 1, 4], bien: 'Otra cara, mismo trabajo.', explicacion: 'T por T y S por S. **Am7 · Cmaj7 · Dm7** camina igual que antes.' },
          { idea: 'Y estos, en **Sol**.', t: 'G', pide: 'familia', mel: [39, 35, 37, 36], desde: [5, 1, 0, 4], fijos: [3], asi: [2, 3, 5, 4], bien: 'Otra cara, mismo trabajo.', explicacion: 'Una salida es **Bm7 · Cmaj7 · Em7**. Dos de la misma familia comparten casi todo.' },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: 'Sin llegar a casa',
      intro: 'La casa es **Cmaj7**.',
      rondas: [
        {
          pregunta: '¿Cuál **nunca llega**?',
          sonidos: [canta('C', [37, 36, 35, 36], [3, 2, 1, 2]), canta('C', [37, 36, 35, 34], [3, 4, 5, 0])],
          mezclar: true,
          correcta: 0,
          explicacion: '**Fmaj7 · Em7 · Dm7 · Em7** da vueltas alrededor. Como no termina, puede girar mucho rato.',
        },
        {
          pregunta: '¿Y aquí? ¿Cuál **se queda afuera**?',
          sonidos: [canta('C', [35, 34, 33, 34], [1, 2, 3, 4]), canta('C', [35, 34, 33, 34], [1, 4, 3, 0])],
          mezclar: true,
          correcta: 0,
          explicacion: '**Dm7 · Em7 · Fmaj7 · G7** sube y vuelve a empezar. El otro descansa al final.',
        },
      ],
    },

    // --- La mano ---
    {
      tipo: 'texto',
      titulo: 'Tarde, pero a propósito',
      parrafos: ['La batería **no se mueve**. Solo el acorde.'],
      sonidos: [
        ['Con el bombo', { tarde: 0, abre: 0 }],
        ['Un poquito después', { tarde: 40, abre: 60 }],
        ['Demasiado después', { tarde: 120, abre: 120 }],
      ].map(([etiqueta, v]) => suenaToque({ toque: conMano({ ...TOQUES.soul, caen: [[0, 7], [8, 7]], patron: { ...TOQUES.lofi.patron, kick: [0, 8] } }, v), acordes: [acordeDe('C', 3, true), acordeDe('C', 2)], etiqueta })),
      nota: 'Se mide en **milésimas de segundo** (ms). A 80 BPM, el siguiente hi-hat cae a los 188.',
    },

    {
      tipo: 'laMano',
      titulo: 'La mano',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: '¿Cuánto **tarda** la original?', desde: { tarde: 0, abre: 0 }, es: { tarde: 80, abre: 0 }, bien: 'Tarde y juntas.', explicacion: 'Las cuatro caen a la vez, **80 ms** después del bombo. Pesa, pero no se cae.' },
          { idea: '¿Y qué tan **separadas** caen?', desde: { tarde: 0, abre: 0 }, es: { tarde: 20, abre: 100 }, bien: 'Una por una.', explicacion: 'Empieza casi con el bombo y se abre **100 ms**, como en una guitarra.' },
          { idea: 'Ahora **las dos cosas**.', desde: { tarde: 100, abre: 120 }, es: { tarde: 40, abre: 40 }, bien: 'Un poco de cada una.', explicacion: '**40 ms** tarde y **40** separadas: apenas se nota, y se extraña si falta.' },
        ],
      },
    },

    {
      tipo: 'laMano',
      titulo: 'Que parezca a propósito',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'Tan tarde que **suena a error**. Arréglala.', desde: { tarde: 120, abre: 120 }, asi: { tarde: 40, abre: 60 }, bien: 'Tarde, pero en su lugar.', explicacion: 'Empieza cerca del bombo y **termina antes** del siguiente golpe.' },
          { idea: 'Tan exacta que **suena a máquina**.', desde: { tarde: 0, abre: 0 }, asi: { tarde: 40, abre: 60 }, bien: 'Ya hay alguien tocando.', explicacion: 'Con **20 ms** ya se siente distinto. Lo demás es gusto.' },
        ],
      },
    },

    // --- Tu loop ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      intro: 'El mismo loop, tres veces.',
      lados: [
        { etiqueta: 'Lo-fi', emociones: 'Tranquilo, de fondo', ejemplos: 'Para concentrarte.', sonido: loop('lofi') },
        { etiqueta: 'Neo-soul', emociones: 'Cálido, con cuerpo', ejemplos: 'Para mover la cabeza.', sonido: loop('soul') },
        { etiqueta: 'R&B', emociones: 'Amplio, íntimo', ejemplos: 'Para cantar encima.', sonido: loop('rnb') },
      ],
    },

    {
      tipo: 'otroAcorde',
      titulo: 'Cámbiale los acordes',
      objetivo: { tipo: 'libre', tituloBien: 'Ese es tuyo.', mensaje: 'Se queda guardado en este teléfono.' },
    },

    {
      tipo: 'laMano',
      titulo: 'Dale tu mano',
      objetivo: { tipo: 'libre', tituloBien: 'Así tocas tú.', mensaje: 'Se queda guardado en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu loop pop, de noche',
      minutos: 25,
      objetivo: 'El mismo loop, rearmonizado y tocado con otra mano.',
      pasos: [
        'Abre un loop tuyo de cuatro acordes y ponle una melodía de **una nota por compás**.',
        '**Clona el patrón** y trabaja en la copia.',
        'Cambia **dos acordes** por otros de su misma función. Si la melodía roza, prueba otro.',
        'Ponles **séptima o novena**.',
        'Pasa la nota grave a un canal de **bajo** y deja lo demás en un **piano eléctrico**.',
        'En el Piano roll, selecciona los acordes y abre **Strum** con **Alt + S**: poquito, de abajo hacia arriba.',
        'Con **Alt** sostenido, arrástralos **apenas** a la derecha. La batería no se mueve.',
        'Compara los dos patrones.',
      ],
      consejo: 'Si dudas de cuánto atrasarlo, **menos**. Se siente antes de notarse.',
      reflexion: '¿Qué lo cambió más: los acordes, la mano o el sonido?',
    },
  ],
}
