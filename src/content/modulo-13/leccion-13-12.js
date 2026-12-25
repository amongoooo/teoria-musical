// Lección 13.12 (se ve como P3.12) — Afinar, estirar y encimar.
// Propuesta aprobada: https://claude.ai/artifact/KMV7ZxgubkWJs3oYj3a63z («si todo como recomiendas»: un solo mapa para la nota y el tempo,
// sumarlo a la Cortadora, voltear la onda, el nivel 14 de Timbre y la cumbia rebajada como ejemplo). Los sonidos los calcula la app
// (theory/afinar.js). Trae «Nota y largo» (S41), «Las capas» (S42), «Los granos» (L29) y «La nota del sample» (P10). Fuera: corregir una voz
// nota por nota, mover el ritmo por dentro del sample y el autotune (Producción 4).
import { ARDILLA, SUYO, enCinta } from '../../theory/afinar.js'
import { GOLPES } from '../../theory/samples.js'

const cambio = (disco, semis, bpm, etiqueta) => ({ bufer: { id: 'cambio', disco, semis, bpm }, etiqueta })
const comoCinta = (disco, semis, etiqueta) => cambio(disco, semis, enCinta(semis), etiqueta)
/** El original y el cambiado; ¿cinta o estirado? */
const cual = (disco, semis, bpm, correcta) => ({
  pregunta: '¿Cómo lo cambiaron?',
  sonidos: [cambio(disco, 0, SUYO, 'Original'), cambio(disco, semis, bpm, 'Cambiado')],
  opciones: ['Como cinta', 'Estirado'],
  ordenFijo: true,
  correcta,
  onda: { cambio: { semis, bpm } },
})
const LENTO = 60

export default {
  id: '13.12',
  modulo: 13,
  titulo: 'Afinar, estirar y encimar',
  subtitulo: 'Que un sample quepa en tu canción',
  minutos: 16,
  resumen: [
    'Como **cinta**, la nota y el tempo van **juntos**: más lento es más grave.',
    'Para llevar un sample a tu canción, primero **busca su nota**. Luego, el camino **corto**.',
    '**Estirar** cambia el largo sin tocar la nota: repite o se salta **granos**.',
    'Los **golpes** no se estiran: se cortan y se separan.',
    'Al subir una voz también se achica la **boca**; por eso suena a ardilla.',
    'Dos golpes juntos **suman** si entran a la vez y empujan hacia el **mismo lado**. Si no, se borran.',
  ],
  pasos: [
    // --- Afinar ---
    {
      tipo: 'afinar',
      titulo: 'Más rápido, más agudo',
      objetivo: {
        tipo: 'explorar',
        modo: 'cinta',
        disco: 'acordes',
        instruccion: 'Este sample está en una **cinta**. Arrastra el punto por la línea.',
        zonas: [
          { nombre: 'Lento y grave', es: 'lento' },
          { nombre: 'Como estaba', es: 'igual' },
          { nombre: 'Rápido y agudo', es: 'rapido' },
        ],
        tituloBien: '¡Van juntos!',
        mensaje: 'La onda es **la misma**, más ancha o más angosta. Así cambian los discos y las cintas.',
      },
    },

    {
      tipo: 'notaDe',
      titulo: '¿Qué nota es?',
      objetivo: {
        instruccion: 'Encuentra **su nota** en el piano. Cualquier octava sirve.',
        rondas: [
          { disco: 'notaRe', nota: 'D4', octava: 4, explicacion: 'Cuando es la misma nota, las dos **se funden** y dejan de pelear.' },
          { disco: 'bajoSol', nota: 'G3', octava: 3, explicacion: 'En lo grave cuesta más. Búscala **una octava arriba** y es igual de cierta.' },
        ],
      },
    },

    {
      tipo: 'afinar',
      titulo: 'Llévalo a tu canción',
      objetivo: {
        tipo: 'llegar',
        modo: 'cinta',
        alto: 12,
        disco: 'acordes',
        meta: { semis: -2, bpm: 80 },
        instruccion: 'Tu canción está en **Sol menor**. Lleva el sample hasta ahí por el camino **corto**.',
        avisos: {
          lejos: ['Sí es Sol, pero quedó lejos.', 'Hay otro Sol **más cerca** de La, hacia el otro lado.'],
          nota: ['Todavía choca.', 'Cuenta semitonos **de La a Sol**.'],
          tempo: ['Todavía choca.', 'Cuenta semitonos **de La a Sol**.'],
          ambos: ['Todavía choca.', 'Cuenta semitonos **de La a Sol**.'],
        },
        tituloBien: '¡Ya es de tu canción!',
        tituloMal: 'Son dos semitonos hacia abajo.',
        explicacion: '**−2** y **+10** llegan a Sol, pero el camino corto lo cambia menos. Y aquí la cinta te regaló algo: también cayó **a tiempo**.',
      },
    },

    {
      tipo: 'teclado',
      titulo: 'Una nota, todo el teclado',
      objetivo: {
        instruccion: 'Solo se grabó **una nota**: la del punto. Tócala en todos lados.',
        disco: 'nota',
        suya: 'A3',
        octavas: [
          [2, 'Más grave'],
          [3, 'La suya'],
          [5, 'Más aguda'],
        ],
        zonas: [
          { nombre: 'Natural', lejos: [-6, 6] },
          { nombre: 'Monstruo', lejos: [-40, -10] },
          { nombre: 'Juguete', lejos: [12, 40] },
        ],
        tituloBien: '¡Cerca sí, lejos no!',
        mensaje: 'Por eso un piano de verdad se graba **muchas veces**: así ninguna tecla queda lejos de su nota.',
      },
    },

    // --- Estirar ---
    {
      tipo: 'afinar',
      titulo: 'Soltar la línea',
      objetivo: {
        tipo: 'explorar',
        modo: 'estirar',
        disco: 'acordes',
        instruccion: 'Ahora el punto **se suelta**. Mueve la nota sin el tempo, y al revés.',
        zonas: [
          { nombre: 'Solo la nota', es: 'soloNota' },
          { nombre: 'Solo el tempo', es: 'soloLargo' },
          { nombre: 'Se rompe', es: 'demas' },
        ],
        tituloBien: '¡Ya van por separado!',
        mensaje: 'Cerca de la línea casi no se nota. Lejos, en las **esquinas**, el sonido empieza a romperse.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Cómo se estira',
      parrafos: ['El sonido se parte en **granos**. Para que dure más, algunos **se repiten**; para que dure menos, **se saltan**.'],
      granos: true,
      nota: 'Un grano de verdad dura unas **90 milésimas**. Aquí van más grandes para que los veas.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Cinta o estirado?',
      rondas: [
        { ...cual('acordes', -4, enCinta(-4), 0), explicacion: 'Más lento y **también más grave**: van juntos, como en un disco.', pista: '¿También cambió la **nota**?' },
        { ...cual('frase0', 0, enCinta(-4), 1), explicacion: 'Más lento, pero **en la misma nota**: solo cambió el largo.', pista: 'Tararea la primera nota de cada uno.' },
        { ...cual('frase1', 4, enCinta(4), 0), explicacion: 'Más rápido y **más agudo** a la vez.', pista: 'Tararea la primera nota de cada uno.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Los golpes no se estiran',
      parrafos: ['Un golpe es muy corto. Si un grano que lo trae **se repite**, la batería **tartamudea**. Mejor **córtala** y separa los pedazos.'],
      sonidos: [cambio('bateria', 0, LENTO, 'Estirada'), { bufer: { id: 'porPedazos', disco: 'bateria', cortes: GOLPES.bateria, bpm: LENTO }, etiqueta: 'Por pedazos' }],
      nota: 'Es lo de la P3.11: un pedazo por golpe. Cada uno suena **entero**, solo que más separado del siguiente.',
    },

    {
      tipo: 'afinar',
      titulo: 'Que entre en tu beat',
      objetivo: {
        tipo: 'llegar',
        modo: 'cinta',
        elige: true,
        disco: 'acordes',
        meta: { semis: -2, bpm: 100 },
        instruccion: 'Ahora tu canción va a **100**. Que el sample quede en su **nota** y a **tiempo**.',
        avisos: {
          lejos: ['Sí es Sol, pero quedó lejos.', 'Hay otro Sol más cerca.'],
          nota: ['Ya va a tiempo, pero choca.', 'Le falta la **nota**: de La a Sol.'],
          tempo: ['Ya está en la nota, pero no a tiempo.', 'Con cinta no puedes tener las dos: **estíralo**.'],
          ambos: ['Todavía no entra.', 'Primero la **nota**: de La a Sol. Luego, el tempo.'],
        },
        tituloBien: '¡Entró en tu beat!',
        tituloMal: 'Es −2 y a 100, estirado.',
        explicacion: 'Baja **dos semitonos** y va **más rápido**: eso la cinta no lo puede hacer.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'La voz de ardilla',
      parrafos: ['Una voz trae su **boca**: resonancias que no cambian aunque cante más agudo. Al subir un sample, la boca **también se achica**.'],
      sonidos: [cambio('voz', 0, SUYO, 'La voz'), cambio('voz', ARDILLA, SUYO, 'Subida, con otra boca'), cambio('vozAlta', 0, SUYO, 'Subida, con su misma boca')],
      nota: 'En los programas, a la boca le dicen **formantes**. Si la dejas quieta, parece la misma persona cantando más agudo.',
    },

    // --- Encimar ---
    {
      tipo: 'encimar',
      titulo: 'Cada quien lo suyo',
      objetivo: {
        tipo: 'prender',
        instruccion: 'Una caja hecha de **tres sonidos**. Apaga hasta oír **cada uno solo**.',
        zonas: [
          { nombre: 'Golpe', capas: ['golpe'] },
          { nombre: 'Cuerpo', capas: ['cuerpo'] },
          { nombre: 'Aire', capas: ['aire'] },
          { nombre: 'Las tres', capas: ['golpe', 'cuerpo', 'aire'] },
        ],
        tituloBien: '¡Cada una hace lo suyo!',
        mensaje: 'El **golpe** avisa, el **cuerpo** pesa y el **aire** la alarga. Si dos hacen lo mismo, sobra una.',
      },
    },

    {
      tipo: 'encimar',
      titulo: 'Cuando se borran',
      objetivo: {
        tipo: 'correr',
        instruccion: 'Dos cajas con el mismo cuerpo. Arrastra la **B** unas milésimas.',
        zonas: [
          { nombre: 'Se suman', es: 'suman' },
          { nombre: 'Se estorban', es: 'estorban' },
          { nombre: 'Se borran', es: 'borran' },
        ],
        tituloBien: '¡Se tragó el cuerpo!',
        mensaje: 'Una **empuja** mientras la otra **jala**, y no queda casi nada. Bastan unas milésimas.',
      },
    },

    {
      tipo: 'encimar',
      titulo: 'Que las dos sumen',
      objetivo: {
        tipo: 'sumar',
        instruccion: 'Juntas suenan **huecas**. Mueve la B, y voltéala si hace falta.',
        inicial: { ms: 5.5, voltea: false },
        avisos: {
          mover: ['Todavía se quitan cuerpo.', 'Primero haz que la B entre **en la línea** de oro.'],
          doble: ['El cuerpo ya suma, pero entran a destiempo.', 'Junta la B **a la línea** de oro y prueba voltearla.'],
          voltear: ['Ya entran juntas, pero una jala.', 'Moverla más no lo arregla: **voltéala**.'],
        },
        tituloBien: '¡Ahora sí es una sola caja!',
        tituloMal: 'Juntas en la línea, y la B volteada.',
        explicacion: 'Entran a la vez y empujan hacia el **mismo lado**: la suma es casi el doble de alta.',
      },
    },

    // --- Usarlo ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Rebajado', emociones: 'El calor, la noche que no se acaba', ejemplos: 'La cumbia rebajada de Monterrey: el disco más lento y todo más grave', sonido: comoCinta('loop', -4) },
        { etiqueta: 'Acelerado', emociones: 'Un recuerdo que se te escapa', ejemplos: 'Una voz de soul aguda y corriendo, como en muchos beats de hip hop', sonido: comoCinta('loop', 4) },
      ],
      nota: 'Aquí la cinta **no es un error**: que cambien los dos es lo que se siente.',
      historia: { genero: 'rebajada', texto: 'Ver la cumbia rebajada en la Historia' },
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**Sampler** (FL Studio): **PITCH** mueve la nota y **TIME**, el largo. En **Mode** eliges cómo: **Resample** es la cinta y **Stretch** lo estira.',
        '**Layer** (FL Studio): un canal que toca varios a la vez, para encimar.',
        '**Reverse polarity**: voltea la onda, como tu botón «Voltear».',
      ],
      sonidos: [comoCinta('acordes', -2, 'Como Resample'), cambio('acordes', -2, 100, 'Como Stretch')],
      nota: 'Para corregir una voz **nota por nota** existe NewTone. Eso ya es otra herramienta.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un sample que entra en tu canción',
      minutos: 20,
      objetivo: 'Llevar un loop a la nota y al tempo de un beat tuyo, y hacer una caja con dos.',
      pasos: [
        'Abre un beat tuyo y arrastra al Channel rack un loop con notas **que puedas usar**.',
        'Busca **su nota** comparándolo con un piano.',
        'En su Sampler, clic derecho en **TIME** y elige cuántos **compases** dura: ya entra a tiempo.',
        'En **Mode** pon **Stretch** y muévelo con **PITCH** hasta tu tonalidad.',
        'Cambia Mode a **Resample** y compara.',
        'Pon dos cajas en un canal **Layer**: selecciónalas y toca **Set children**.',
        'Prueba **Reverse polarity** en una y quédate con la que suene **más llena**.',
      ],
      consejo: 'Si hay que mover más de cuatro o cinco semitonos, busca otro sample: vas a pelear menos.',
      reflexion: '¿Suena a tu canción, o a un sample puesto encima de tu canción?',
    },
  ],
}
