// Lección 10.3 (se ve como P5.3) — Arreglo por capas.
// Propuesta aprobada: https://claude.ai/artifact/9AVCXfP75TfhnqgKr1yWrF (todo como se recomendó). Seis sonidos calculados que se prenden y se apagan
// (theory/arreglo.js): los acordes, el bajo y la batería son iguales en toda la canción. Trae «Las capas» (S64) y «El hueco» (S65).
// En la ruta de Beats va justo después de la P5.1: no da por vista la P5.2.
import { TODOS, capas } from '../../theory/arreglo.js'
import { conHueco } from '../../theory/hueco.js'

/** Un sonido solo (o con la melodía), dos compases. */
const solo = (id, parte = 'C') => capas([[parte, 2, id]])
/** El mismo coro dos veces: la segunda, con algo más. Suenan igual de fuerte. */
const crece = (con) => capas([['C', 2, 'mabhd'], ['C', 2, con]], { parejo: true })
/** Verso, coro y el segundo verso. */
const segundo = (quien) => capas([['V', 2, 'mbd'], ['C', 2, TODOS], ['V', 2, quien]])

const CAJAS = {
  pulso: { id: 'pulso', nombre: 'Lleva el pulso' },
  abajo: { id: 'abajo', nombre: 'Sostiene abajo' },
  rellena: { id: 'rellena', nombre: 'Rellena' },
  canta: { id: 'canta', nombre: 'Canta' },
  contesta: { id: 'contesta', nombre: 'Contesta' },
}
const ficha = (sonido, caja) => ({ sonido, caja })

const ARREGLOS = ['Cambiar uno de octava', 'Que espere a que la melodía se calle', 'Callar a varios']
const estorba = (sonido, resto) => ({ pregunta: 'La melodía no se entiende. **¿Qué arreglas primero?**', sonidos: [{ ...sonido, etiqueta: 'Escuchar' }], opciones: ARREGLOS, ordenFijo: true, ...resto })

// ——— La pregunta y su respuesta (paso 7): una melodía con huecos sobre un beat, en semicorcheas ———
const beat = (compases) =>
  Array.from({ length: compases }, (_, c) => [
    ...[0, 8].map((p) => ({ nota: 'kick', inicio: c * 16 + p, duracion: 1, velocity: 0.7 })),
    ...[4, 12].map((p) => ({ nota: 'snare', inicio: c * 16 + p, duracion: 1, velocity: 0.5 })),
    ...[0, 2, 4, 6, 8, 10, 12, 14].map((p) => ({ nota: 'hat', inicio: c * 16 + p, duracion: 1, velocity: 0.25 })),
  ]).flat()
const canta = (notas) => notas.map(([inicio, duracion, nota]) => ({ nota, inicio, duracion, velocity: 0.8, inst: 'melodia' }))
const CORTA = [[0, 2, 'A4'], [2, 2, 'C5'], [4, 4, 'D5'], [8, 3, 'C5']]
const LARGA = [[0, 2, 'A4'], [2, 2, 'C5'], [4, 3, 'D5'], [8, 2, 'E5'], [10, 2, 'D5'], [12, 3, 'C5'], [16, 2, 'D5'], [18, 2, 'C5'], [20, 3, 'A4']]
const pregunta = (notas, compases, resto) => ({ bpm: 88, groove: [...beat(compases), ...canta(notas)], tiempos: compases * 4, porTiempo: 4, contar: 'y', visual: false, boton: 'Contesta aquí', ayuda: 'Respuestas en el hueco', ...resto })

export default {
  id: '10.3',
  modulo: 10,
  titulo: 'Arreglo por capas',
  subtitulo: 'Quién toca, quién se calla y quién contesta',
  minutos: 17,
  resumen: [
    'Un arreglo es decidir **quién toca en cada parte**. Con las mismas notas ya hay canción.',
    'Hay cinco trabajos: **llevar el pulso, sostener abajo, rellenar, cantar y contestar**. No todas las canciones usan los cinco.',
    'Si dos se estorban, sepáralos por **octava**, por **momento**, o calla a uno.',
    'El coro crece si **antes hay menos**.',
    'El segundo verso no es una copia: **cámbiale una cosa**.',
  ],
  pasos: [
    // --- Quién toca ---
    {
      tipo: 'siente',
      titulo: 'Las mismas notas',
      lados: [
        { etiqueta: 'Todos en el mismo lugar', emociones: 'Se amontona', ejemplos: 'Varias personas hablando a la vez', sonido: conHueco([{ que: 'acordes' }, { que: 'frase', mov: 3 }]) },
        { etiqueta: 'Cada quien en su lugar', emociones: 'Se entiende', ejemplos: 'Una conversación', sonido: conHueco([{ que: 'acordes', oct: 1 }, { que: 'frase', mov: 12 }]) },
      ],
      nota: 'Son **los mismos sonidos** y al mismo volumen. Cambió dónde y cuándo toca cada uno.',
    },

    {
      tipo: 'arreglo',
      titulo: 'Prende y apaga',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Oye a cada uno **solo**. Luego, a todos.',
        tituloBien: 'Eso es todo el coro.',
        mensaje: 'Seis sonidos. Con ellos se arma **toda la canción**: solo cambia quién toca.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Cinco trabajos',
      parrafos: ['Cada sonido está ahí para algo. No todas las canciones usan los cinco, y uno solo puede hacer **más de un trabajo**.'],
      fichas: {
        nombre: 'Trabajo',
        filas: [
          { nombre: 'Llevar el pulso', texto: 'Batería y hats', sonido: solo('hd') },
          { nombre: 'Sostener abajo', texto: 'El bajo o el 808', sonido: solo('b') },
          { nombre: 'Rellenar en medio', texto: 'Acordes, pads, guitarras', sonido: solo('a') },
          { nombre: 'Cantar', texto: 'La voz, o quien lleve la melodía', sonido: solo('m') },
          { nombre: 'Contestar', texto: 'Aparece cuando la melodía se calla', sonido: solo('km') },
        ],
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Qué trabajo hace?',
      ayuda: 'Escucha un sonido y toca su caja',
      rondas: [
        {
          pregunta: '¿Qué trabajo hace cada uno?',
          cajas: [CAJAS.pulso, CAJAS.abajo, CAJAS.rellena, CAJAS.canta],
          fichas: [ficha(solo('d'), 'pulso'), ficha(solo('b'), 'abajo'), ficha(solo('a'), 'rellena'), ficha(solo('m', 'V'), 'canta'), ficha(solo('h'), 'pulso'), ficha(solo('m'), 'canta')],
          explicacion: 'La batería y los hats comparten trabajo. Las dos melodías también: una es la del **verso** y otra la del **coro**.',
        },
        {
          pregunta: 'Ahora suena **junto a la melodía**',
          cajas: [CAJAS.rellena, CAJAS.contesta],
          fichas: [ficha(solo('mr'), 'rellena'), ficha(solo('mc'), 'contesta'), ficha(solo('ms'), 'rellena'), ficha(solo('me'), 'contesta')],
          explicacion: 'Es **el mismo piano** en las cuatro. Si toca todo el tiempo, rellena; si espera a que la melodía se calle, **contesta**.',
        },
      ],
    },

    // --- Cada quien en su lugar ---
    {
      tipo: 'hueco',
      titulo: 'El hueco',
      objetivo: {
        rondas: [
          {
            idea: 'La voz no se entiende. **Mueve lo de color** a donde no estorbe.',
            que: 'frase',
            mov: 3,
            sol: { mov: 12 },
            pista: 'Prueba otra octava, o el momento en que **la voz se calla**.',
            bien: '¡Eso! Cada quien en su lugar.',
            explicacion: 'Hay dos salidas: **otra octava**, o contestar **cuando la voz respira**.',
          },
          {
            idea: 'Ahora **sin cambiar de octava**.',
            que: 'frase',
            mov: 0,
            soloLado: true,
            sol: { mov: 12 },
            pista: 'La voz descansa **al final de cada compás**.',
            bien: '¡Eso! Misma octava y nadie se estorba.',
            explicacion: 'La voz pregunta y la frase **le contesta** al final del compás.',
          },
          {
            idea: 'Estos acordes no dejan oír **el bajo**.',
            que: 'acordes',
            sol: { oct: 1 },
            pista: 'Duran todo el compás: solo queda cambiarlos de octava. Hay **un piso libre en medio**.',
            bien: '¡Eso! Quedaron en medio.',
            explicacion: 'El bajo **abajo**, los acordes **en medio** y la voz **arriba**.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Por qué no se entiende?',
      rondas: [
        estorba(conHueco([{ que: 'acordes' }]), { correcta: 0, explicacion: 'Los acordes duran **todo el compás** y viven donde el bajo. Una octava arriba ya no lo tapan.' }),
        estorba(conHueco([{ que: 'frase', mov: 3 }]), { correcta: 1, explicacion: 'Las dos melodías hablan **al mismo tiempo**. Si la segunda espera, se vuelve respuesta.' }),
        estorba(capas([['C', 4, 'kmabhdrsO']]), { correcta: 2, explicacion: 'Aquí tocan **nueve** a la vez. Moverlos no alcanza: hay que decidir **quién sobra**.' }),
      ],
    },

    {
      tipo: 'pulso',
      titulo: 'Contesta tú',
      intro: 'La melodía pregunta. Toca **cuando se calla**.',
      objetivo: {
        tipo: 'seguir',
        rondas: [
          pregunta(CORTA, 1, { pregunta: 'Contesta en «4 y»', toques: [3, 3.5], meta: 8, mensaje: 'Dos golpes en el hueco y ya hay **conversación**.' }),
          pregunta(LARGA, 2, { pregunta: 'La pregunta dura más. Contesta en «3 y 4» del segundo compás', toques: [6, 6.5, 7], meta: 9, mensaje: 'Mientras más larga la pregunta, **más se espera** la respuesta.' }),
        ],
      },
    },

    // --- De una parte a otra ---
    {
      tipo: 'arreglo',
      titulo: 'El arreglo, de oído',
      objetivo: {
        tipo: 'oido',
        rondas: [
          {
            idea: '**¿Quién toca en cada verso?**',
            partes: 'IVCV',
            dadas: [0, 2],
            es: ['ah', 'mbd', TODOS, 'mabd'],
            pista: 'Compárala con el coro: **¿quién se fue?**',
            bien: '¡Eso! Así está armada.',
            explicacion: 'El segundo verso es el primero, **más los acordes**.',
          },
          {
            idea: 'Ahora el **verso** y el **puente**, y también la intro.',
            partes: 'IVCP',
            dadas: [2],
            es: ['ah', 'mabd', TODOS, 'ma'],
            pista: 'Compárala con el coro: **¿quién se fue?**',
            bien: '¡Eso! Así está armada.',
            explicacion: 'En el puente se quedan **dos**. Por eso se siente como un descanso.',
          },
        ],
      },
    },

    {
      tipo: 'arreglo',
      titulo: 'Que el coro crezca',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Al coro ya no le cabe nada. **¿A quién callas antes?**',
            partes: 'IVCVC',
            desde: ['a', TODOS, TODOS, TODOS, TODOS],
            sol: ['a', 'mbd', TODOS, 'mabd', TODOS],
            pide: 'coro',
            bien: '¡Eso! Y al coro no le pusiste nada.',
            explicacion: 'Con tres o cuatro sonidos en el verso, el coro **tiene a dónde llegar**.',
          },
          {
            idea: 'Los dos versos son iguales. **Cambia algo en uno.**',
            partes: 'IVCVC',
            desde: ['ah', 'mbd', TODOS, 'mbd', TODOS],
            sol: ['ah', 'mbd', TODOS, 'mbhd', TODOS],
            pide: 'otro',
            bien: '¡Eso! Ya no es una copia.',
            explicacion: 'Es el mismo verso con otra cosa que oír. **Basta un sonido.**',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Crecer sin subir el volumen',
      parrafos: ['Cada una es el mismo coro dos veces, **igual de fuerte**. En la segunda pasa una sola cosa.'],
      fichas: {
        nombre: 'Qué cambia',
        filas: [
          { nombre: 'Doblar la melodía', texto: 'Otra igual, una octava arriba', sonido: crece('mabhdO') },
          { nombre: 'Abrir los acordes', texto: 'Las mismas notas, más separadas', sonido: crece('mAbhd') },
          { nombre: 'Hats al doble', texto: 'El mismo tempo, el doble de golpes', sonido: crece('mabHd') },
          { nombre: 'Una respuesta', texto: 'En los huecos de la melodía', sonido: crece(TODOS) },
        ],
      },
    },

    {
      tipo: 'emparejar',
      titulo: '¿Qué le agregaron?',
      rondas: [
        {
          pregunta: 'Cuatro coros: ¿qué pasa en la segunda mitad?',
          parejas: [
            { sonido: crece('mabhdO'), nombre: 'La melodía, doblada' },
            { sonido: crece('mAbhd'), nombre: 'Acordes abiertos' },
            { sonido: crece('mabHd'), nombre: 'Hats al doble' },
            { sonido: crece(TODOS), nombre: 'Una respuesta' },
          ],
          explicacion: 'Todos crecen y ninguno suena más fuerte. Escoge **uno** para tu coro y guarda otro para el último.',
        },
      ],
    },

    // --- Tu canción ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'El segundo verso, igual', emociones: 'Ya lo conozco', ejemplos: 'Volver a tu cuarto', sonido: segundo('mbd') },
        { etiqueta: 'Con algo nuevo', emociones: 'La historia avanza', ejemplos: 'El mismo cuarto, con alguien más', sonido: segundo('mabd') },
        { etiqueta: 'Con uno menos', emociones: 'Se acerca a contarte algo', ejemplos: 'El mismo cuarto, de noche', sonido: segundo('mb') },
      ],
      nota: 'Las tres sirven. Y a ti, **¿qué te hizo sentir cada una?** Puede ser otra cosa.',
    },

    {
      tipo: 'arreglo',
      titulo: 'Tu arreglo',
      objetivo: {
        tipo: 'libre',
        instruccion: '¿Quién toca en cada parte de **tu canción**?',
        desde: [['I', 1], ['V', 2], ['C', 2], ['V', 2], ['C', 2], ['P', 1], ['C', 2], ['F', 1]],
        tituloBien: 'Ese es tu arreglo.',
        mensaje: 'Se queda en tu dispositivo, junto a tu mapa: lo vas a usar en **el reto**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'En tu Playlist',
      parrafos: [
        'La cuadrícula que acabas de hacer **es el Playlist** de FL Studio: **una pista por sonido**, no todo en un solo patrón.',
        'Para apagar una casilla: la herramienta **Mute** (tecla **T**) calla un clip **sin borrarlo**.',
        'Para cambiar solo el segundo verso: en el menú del clip, **Make unique**. Esa copia ya es aparte.',
      ],
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: ocho compases, una canción',
      minutos: 30,
      objetivo: 'Convertir un loop en canción sin agregarle nada.',
      pasos: [
        'Abre un loop tuyo de **ocho compases** con todo sonando.',
        'En el Playlist, pon cada sonido **en su propia pista**.',
        'Repítelo a lo largo del mapa que hiciste en la **P5.1**.',
        '**Todavía no agregues nada.** Con la herramienta Mute (**T**), calla clips hasta que cada verso tenga al menos **dos sonidos menos** que el coro.',
        'En el **segundo verso**, cambia uno.',
        'Busca **un hueco de la melodía** y escribe ahí una respuesta corta.',
        'Escúchalo completo y anota **qué sonido extrañaste** cuando no estaba.',
      ],
      consejo: 'Si te cuesta callar algo, calla **lo que más te gusta**: así se nota cuando vuelve.',
      reflexion: '¿Qué sonido extrañaste cuando no estaba?',
    },
  ],
}
