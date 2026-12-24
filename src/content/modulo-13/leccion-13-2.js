// Lección 13.2 (se ve como P3.2) — Osciladores juntos.
// Propuesta aprobada: https://claude.ai/artifact/KbmZY6ACCKfJDVKmf6ghrm («sí, como recomiendas»: afinar de oído puntúa y el nivel 4
// de Timbre sale con la lección). Sumar ondas: iguales no aportan, la octava se esconde, unos cents laten y siete voces son una
// pared. Las cuentas, en theory/capas.js. Trae «Recetas encimadas» (L22), «Arma las capas» (S19) y «Separa las voces» (S20).
// Fuera: el filtro (P3.3), la envolvente (P3.4), las wavetables (P3.7) y la FM (P3.8).
import { con, unisono } from '../../theory/capas.js'
import { lineaOnda, notaOnda } from '../../theory/ondas.js'

const SUMAS = ['Una octava abajo', 'Una octava arriba', 'Una quinta']
/** Tres sierras: una en su lugar, otra apenas desafinada y otra una octava arriba. */
const TRES = { capas: [{ forma: 'sierra' }, { forma: 'sierra', cents: 9 }, { forma: 'sierra', octava: 1, nivel: 0.6 }] }
const suma = (capa) => ({ sonidos: [notaOnda('sierra', { duracion: 1.4, etiqueta: 'Sin sumar' }), notaOnda(con(capa), { duracion: 1.6, etiqueta: 'Con la suma' })], onda: con(capa) })
const late = (nota, sep, etiqueta) => notaOnda(unisono(2, sep), { nota, duracion: 3, etiqueta })
const BAJO = [['A2', 0, 8], ['C3', 8, 8]]

export default {
  id: '13.2',
  modulo: 13,
  titulo: 'Osciladores juntos',
  subtitulo: 'De una sierra a una pared',
  minutos: 15,
  resumen: [
    'Dos ondas **idénticas** solo suenan más fuerte. Para sumar algo tienen que ser distintas.',
    'La **octava** se esconde: sus armónicos caen sobre los que ya estaban. Da piso o brillo.',
    'De una tecla a la siguiente hay **100 cents**. Con unos pocos, dos ondas **laten**.',
    'Los mismos cents laten **el doble de rápido** una octava arriba.',
    '**Unísono**: muchas copias un poco desafinadas. Suena ancho y grande.',
    'En el grave, **una sola voz**: si late, el bajo pierde fuerza a ratos.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: 'Una contra tres',
      parrafos: ['La misma melodía, con la misma fuerza. ¿Cuál es más **grande**?'],
      sonidos: [lineaOnda('sierra', { etiqueta: 'Un oscilador' }), lineaOnda(TRES, { etiqueta: 'Tres juntos' })],
      nota: 'No está más fuerte: está **más lleno**.',
    },

    {
      tipo: 'texto',
      titulo: 'Dos iguales no son dos',
      parrafos: ['Enciende un segundo oscilador **idéntico** y no ganas nada: solo volumen. Si además va **volteado**, se borran.'],
      sonidos: [
        notaOnda({ capas: [{ forma: 'sierra', nivel: 0.7 }], crudo: true }, { etiqueta: 'Una' }),
        notaOnda({ capas: [{ forma: 'sierra', nivel: 0.7 }, { forma: 'sierra', nivel: 0.7 }], crudo: true }, { etiqueta: 'Dos iguales: más fuerte' }),
        notaOnda({ capas: [{ forma: 'sierra', nivel: 0.7 }, { forma: 'sierra', nivel: -0.7 }], crudo: true }, { etiqueta: 'Una y su contraria: silencio' }),
      ],
      nota: 'Para que sumen, cámbiales la **forma**, la **octava** o la **afinación**.',
    },

    {
      tipo: 'texto',
      titulo: 'La octava se esconde',
      parrafos: ['Suma otra sierra y mira **dónde caen** sus barras.'],
      encimadas: true,
      nota: 'La octava cae **encima** de lo que ya estaba: se oye un solo sonido. En la quinta, la mitad cae **en medio**.',
    },

    {
      tipo: 'capas',
      titulo: 'Arma las capas',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El 1 es tu melodía. **Súmale** el 2 y el 3.',
        capas: [
          { forma: 'sierra', octava: 0, nivel: 0.8 },
          { forma: 'seno', octava: -1, nivel: 0 },
          { forma: 'sierra', octava: 1, nivel: 0 },
        ],
        zonas: [
          { nombre: 'Con piso', suena: 'piso' },
          { nombre: 'Con brillo', suena: 'brillo' },
          { nombre: 'Lleno', suena: 'lleno' },
        ],
        tituloBien: '¡Un solo sonido, tres capas!',
        mensaje: 'Una octava **abajo** da piso; una **arriba**, brillo. La melodía no cambió.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le sumaron?',
      rondas: [
        { pregunta: 'A una sierra le sumaron otra. **¿Cuál?**', ...suma({ octava: 1 }), opciones: SUMAS, ordenFijo: true, correcta: 1, explicacion: '**Una octava arriba**: la misma nota, con más brillo.', pista: '¿Se volvió más grave, más brillante o parecen dos notas?' },
        { pregunta: 'Ahora. **¿Qué le sumaron?**', ...suma({ semis: 7 }), opciones: SUMAS, ordenFijo: true, correcta: 2, explicacion: '**Una quinta**: ya se asoma otra nota. Es el sonido de guitarra de rock.', pista: '¿Oyes una sola nota o dos?' },
        { pregunta: 'La última. **¿Qué le sumaron?**', ...suma({ octava: -1 }), opciones: SUMAS, ordenFijo: true, correcta: 0, explicacion: '**Una octava abajo**: la misma nota, con piso.', pista: 'Tararea lo más grave que oigas en cada una.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Los cents',
      parrafos: ['De una tecla a la siguiente hay **100 cents**. Aquí van dos sierras, cada vez más lejos.'],
      sonidos: [
        [0, '0 cents: una sola'],
        [10, '10 cents: ancha'],
        [50, '50 cents: desafinada'],
        [100, '100 cents: dos teclas pegadas'],
      ].map(([sep, etiqueta]) => notaOnda(unisono(2, sep), { duracion: 2.6, etiqueta })),
      nota: 'Con poquitos, no oyes dos notas: oyes **una que se mueve**.',
    },

    {
      tipo: 'separa',
      titulo: 'El latido',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Dos voces en la misma nota. **Sepáralas** con el dedo.',
        zonas: [
          { nombre: 'Quieta', una: true },
          { nombre: 'Ancha', desde: 6, hasta: 30 },
          { nombre: 'Desafinada', desde: 55, hasta: 100 },
        ],
        tituloBien: '¡Eso es latir!',
        mensaje: 'Una va un poquito más rápido que la otra: a ratos **se suman** y a ratos **se borran**. Más lejos, más rápido.',
      },
    },

    {
      tipo: 'separa',
      titulo: 'Que deje de latir',
      objetivo: {
        tipo: 'afinar',
        instruccion: 'La segunda voz está chueca. Arrástrala hasta que **deje de latir**.',
        rondas: [
          { nota: 'A3', de: 28, rango: [-22, 38], explicacion: 'Cuando se afinan, el latido se hace **lento** y luego desaparece.', pista: 'Muévela un poquito. ¿Late más lento o más rápido que antes? Más lento = vas bien.' },
          { nota: 'E3', de: -26, rango: [-31, 45], explicacion: 'Así se afina también una **guitarra**: dos cuerdas en la misma nota, hasta que no laten.', pista: 'Muévela un poquito. ¿Late más lento o más rápido que antes? Más lento = vas bien.' },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál late más rápido?',
      rondas: [
        {
          pregunta: 'Las dos están separadas **12 cents**. **¿Cuál late más rápido?**',
          sonidos: [late('A2', 12, 'La grave'), late('A4', 12, 'La aguda')],
          opciones: ['La grave', 'La aguda', 'Igual'],
          ordenFijo: true,
          correcta: 1,
          explicacion: '**La aguda**: dos octavas arriba, los mismos cents laten cuatro veces más rápido.',
          pista: 'Cuenta los latidos de cada una.',
        },
        {
          pregunta: 'Subes tu melodía **una octava** sin tocar los cents. **¿Qué le pasa al latido?**',
          sonidos: [late('A3', 12, 'Como estaba'), late('A4', 12, 'Una octava arriba')],
          opciones: ['Va el doble de rápido', 'Va a la mitad', 'Se queda igual'],
          correcta: 0,
          explicacion: '**El doble**: cada octava dobla la nota y también el latido. Por eso los graves laten lento.',
          pista: 'Una octava arriba, la nota vibra el doble.',
        },
      ],
    },

    {
      tipo: 'separa',
      titulo: 'De una a siete',
      objetivo: {
        tipo: 'explorar',
        elegir: true,
        instruccion: 'Ahora **suma voces**. A muchas copias juntas se les dice **unísono**.',
        zonas: [
          { nombre: 'Una', una: true },
          { nombre: 'Gruesa', voces: [2, 3], desde: 6, hasta: 40 },
          { nombre: 'Pared', voces: [5, 7], desde: 10, hasta: 60 },
        ],
        tituloBien: '¡De una sierra a una pared!',
        mensaje: 'Con muchas voces ya no se oye un latido: son tantos a la vez que se vuelve **un enjambre**.',
      },
    },

    {
      tipo: 'separa',
      titulo: 'Iguala el unísono',
      objetivo: {
        tipo: 'igualar',
        voces: 7,
        instruccion: 'Siete voces. Escucha el **Original** y separa las tuyas hasta que suenen **igual**.',
        rondas: [
          { valor: 20, inicial: 80, explicacion: 'Poquita separación: ancha, pero **afinada**. Sirve para casi todo.', pista: 'Cambia de uno a otro rápido. ¿Cuál se oye más desafinado?' },
          { valor: 60, inicial: 12, explicacion: 'Muy separadas: **enorme** y un poco agria. Va mejor en un drop que en un verso.', pista: 'Cambia de uno a otro rápido. ¿Cuál se oye más revuelto?' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Al centro o a los lados',
      parrafos: ['Ponte **audífonos**. Las mismas siete voces, amontonadas y repartidas.'],
      sonidos: [
        lineaOnda(unisono(7, 24), { etiqueta: 'Todas al centro' }),
        lineaOnda(unisono(7, 24, { lado: 1 }), { etiqueta: 'Repartidas a los lados' }),
      ],
      nota: 'Repartidas, **dejan libre el centro** para tu voz. En la bocina del celular casi no se nota.',
    },

    {
      tipo: 'capas',
      titulo: 'El grave, quieto',
      objetivo: {
        tipo: 'arreglar',
        instruccion: 'Este bajo **pierde fuerza a ratos**. Arréglalo sin que deje de sonar ancho.',
        linea: BAJO,
        capas: [
          { forma: 'sierra', octava: 0, nivel: 0.7, voces: 7, sep: 24 },
          { forma: 'seno', octava: -1, nivel: 1, voces: 3, sep: 24 },
        ],
        solucion: [7, 1],
        avisos: {
          late: ['El grave todavía late.', 'Mira cuál dibujo se adelgaza abajo. ¿Cuántas voces necesita?'],
          solo: ['Ya no late, pero se hizo chiquito.', 'Lo ancho viene de arriba: ahí sí deja varias voces.'],
        },
        tituloBien: '¡Firme abajo, ancho arriba!',
        tituloMal: 'Una abajo, varias arriba.',
        explicacion: 'En el grave el latido es **tan lento** que se oye como si el bajo se fuera. Abajo, una sola voz.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Una voz', emociones: 'Íntima, clara, cerca', ejemplos: 'Un verso, un bajo, una melodía que cuenta algo', sonido: lineaOnda('sierra', { etiqueta: 'Escuchar' }) },
        { etiqueta: 'Siete voces', emociones: 'Enorme, eufórica, lejos', ejemplos: 'Un coro, un drop, un pad de fondo', sonido: lineaOnda(unisono(7, 26), { etiqueta: 'Escuchar' }) },
      ],
      nota: 'Si todo es enorme, nada es enorme. Deja el verso chiquito.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**3x Osc**: cada oscilador tiene una afinación **gruesa** (en semitonos: 12 = una octava) y una **fina**. Mueve la fina apenas.',
        '**Serum 2**: en cada oscilador busca **Unison** (cuántas voces) y **Detune** (cuánto se separan).',
        'El oscilador **Sub** de Serum 2 es tu piso: una sola voz, abajo.',
      ],
      nota: 'Más voces suelen sonar más fuerte. **Baja el volumen** antes de decidir si te gusta.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: de una sierra a una pared',
      minutos: 15,
      objetivo: 'Hacer crecer un acorde sin subirle el volumen.',
      pasos: [
        'Pon un **acorde largo** en **3x Osc** y deja un solo oscilador, en **sierra**.',
        'Enciende el segundo, también en **sierra**, y mueve **apenas** su afinación fina.',
        'Pon el tercero en **seno**, una octava abajo.',
        'Haz lo mismo en **Serum 2**, ahora con **unísono de 7 voces**.',
        'Compáralos **al mismo volumen** y con tu beat. Escribe con cuál te quedas.',
      ],
      consejo: 'Si el acorde suena mareado, **junta las voces** en lugar de quitarlas.',
      reflexion: '¿Cuál se quedó y en qué parte de tu canción va?',
    },
  ],
}
