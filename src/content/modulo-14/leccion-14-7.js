// Lección 14.7 (se ve como P2.7) — Reverb. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/Y6GieAvbQzLjcoffgxkA23 («sí, como recomiendas»): ¿dónde suena esto?
//  - EL ESPACIO: el directo, los rebotes y la cola (L17), el decay y los cuatro lugares (sala, hall, plate, spring);
//  - AL FRENTE: el pre-delay, cerca o lejos y «Iguala el espacio» (S7 con dos perillas: Decay y luego Mix);
//  - UN CUARTO PARA TODOS: una reverb por envío (S10 «Reparte los envíos»), limpiar la cola y escoger seco, corta o larga;
//  - A TU DAW: la prueba de apagarla y los nombres en los plugins.
// Los lugares están calculados (theory/espacios.js, audio/espacio.js). Con ella se abre la práctica Espacio de Oído.
import { busEspacio, espacio, loopEspacio } from '../../theory/espacios.js'

const con = (fuente) => (etiqueta, lugar, v) => loopEspacio(fuente, { etiqueta, ...(lugar ? { efectos: [espacio(lugar, v)] } : {}) })
const caja = con('caja')
const melodia = con('melodia')
const bateria = con('bateria')
const voz = con('voz')
/** El beat entero; `v` = { efectos } por canal o { bus }. */
const beat = (etiqueta, v = {}) => loopEspacio('beat', { etiqueta, ...v })

/** Un golpe de caja y silencio, en un lugar. */
const golpe = (lugar, v) => loopEspacio('golpe', { vueltas: 1, efectos: [espacio(lugar, { preDelay: 0, ...v })] })

const CUATRO = ['Sala', 'Hall', 'Plate', 'Spring']
/** «¿Qué espacio es?»: los cuatro duran casi lo mismo, para no ganar por la duración. */
const deLugar = (fuente, lugar) => fuente('Escuchar', lugar, { decay: lugar === 'sala' ? 1 : 1.8, preDelay: 0, mezcla: 0.45 })

/** El cuarto del beat: una sala que comparten la caja y la melodía. */
const CUARTO = espacio('sala', { decay: 1, preDelay: 0.02 })
const POR_ENVIO = { bus: busEspacio(CUARTO, { caja: 0.5, melodia: 0.45, hats: 0.15 }) }
const TRES_CUARTOS = {
  efectos: {
    caja: [espacio('spring', { decay: 2.4, mezcla: 0.5 })],
    melodia: [espacio('hall', { decay: 4.5, mezcla: 0.5 })],
    hats: [espacio('plate', { decay: 2, mezcla: 0.4 })],
  },
}
/** Lo de «¿Qué le pasa a la mezcla?»: toda la mezcla o la melodía con una reverb que falla en UNA cosa. */
const MAL = {
  decay: { bus: busEspacio(espacio('hall', { decay: 5.5, corteGraves: 300 }), { caja: 0.55, melodia: 0.35 }) },
  graves: { bus: busEspacio(espacio('hall', { decay: 1.8, corteGraves: 20 }), { bombo: 0.5, 808: 0.45, caja: 0.35, melodia: 0.3 }) },
  envio: { efectos: { melodia: [espacio('hall', { decay: 1.6, preDelay: 0.04, corteGraves: 300, mezcla: 0.92 })] } },
}
const SOLUCIONES = ['Menos decay', 'Más pre-delay', 'Corte de graves en la cola', 'Menos envío']

export default {
  id: '14.7',
  modulo: 14,
  titulo: 'Reverb',
  subtitulo: '¿Dónde suena esto?',
  minutos: 15,
  resumen: [
    'La reverb dice **dónde** suena algo: el sonido **directo**, los primeros **rebotes** (qué tan grande es el lugar) y la **cola** (miles de rebotes juntos).',
    'El **decay** es cuánto tarda en apagarse. En un beat, que la cola se vaya **antes del siguiente golpe**.',
    '**Sala** = corta y cercana; **hall** = grande y larga; **plate** = densa y brillante; **spring** = el «boing» de un resorte.',
    'El **pre-delay** (20–60 ms) deja un hueco antes de la cola: el sonido se queda **al frente**. Menos mezcla = más cerca.',
    '**Una sola reverb por envío** junta los sonidos en un mismo cuarto. Bombo y 808, **secos**; a la cola, **quítale los graves**.',
    'La prueba: **apágala**. Si la extrañas pero no la notabas, quedó bien.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: '¿Dónde suena?',
      parrafos: ['La **misma** caja, el mismo golpe. Cierra los ojos: ¿dónde está?'],
      fichas: {
        nombre: 'Lugar',
        dato: 'Se apaga en',
        filas: [
          { nombre: 'Un clóset', texto: 'Casi nada rebota', dato: '0,2 s', sonido: golpe('sala', { decay: 0.2, mezcla: 0.3, corteAgudos: 5000 }) },
          { nombre: 'Un cuarto', texto: 'Las paredes contestan', dato: '0,7 s', sonido: golpe('sala', { decay: 0.7, mezcla: 0.45 }) },
          { nombre: 'Una catedral', texto: 'El golpe se queda flotando', dato: '5 s', sonido: golpe('hall', { decay: 5, mezcla: 0.55 }) },
        ],
      },
      nota: 'Eso es la **reverb**: no cambia el sonido, cambia el **lugar** donde suena.',
    },

    {
      tipo: 'texto',
      titulo: 'De qué está hecha',
      parrafos: ['El sonido te llega **directo**. Luego llegan los primeros **rebotes** de las paredes, sueltos. Y al final la **cola**: miles de rebotes juntos que se van apagando.', 'Toca cada parte y escúchala **sola**.'],
      partes: true,
      nota: 'Los **rebotes** te dicen qué tan grande es el lugar; la **cola**, cuánto tarda en callarse.',
    },

    {
      tipo: 'efecto',
      titulo: 'Cuánto dura',
      fuente: loopEspacio('caja'),
      efectos: [espacio('hall', { decay: 1.2, mezcla: 0.45 })],
      perillas: ['decay'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El **decay** es lo que tarda la cola en apagarse. Gíralo y viaja de un lugar a otro.',
        zonas: [
          { nombre: 'Cuarto', clave: 'decay', hasta: 0.6 },
          { nombre: 'Salón', clave: 'decay', desde: 1.4, hasta: 2.6 },
          { nombre: 'Catedral', clave: 'decay', desde: 4 },
        ],
        tituloBien: 'Tres lugares, una perilla',
        mensaje: 'Menos **decay** = lugar chico y seco. Más = lugar enorme. Con el más largo, la cola de una caja **se encima** con la siguiente.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Que quepa en el beat',
      parrafos: [
        'Entre una caja y la siguiente hay un espacio. Si la cola dura **más** que eso, las colas se amontonan y el beat se vuelve **niebla**.',
        'A **90 BPM** hay **1,3 segundos** entre caja y caja: esa es tu medida.',
      ],
      sonidos: [bateria('Cabe (1 s)', 'hall', { decay: 1, corteGraves: 300 }), bateria('No cabe (5 s)', 'hall', { decay: 5, corteGraves: 300, mezcla: 0.45 })],
      nota: 'Beat **rápido** o con muchos golpes: decay **corto**. Beat **lento** y vacío: hay lugar para una cola larga.',
    },

    {
      tipo: 'texto',
      titulo: 'Cuatro espacios',
      parrafos: ['Casi todas las reverbs traen estos cuatro. Dos imitan **lugares** y dos imitan **aparatos** de estudio.'],
      fichas: {
        nombre: 'Espacio',
        dato: 'Típico en',
        filas: [
          { nombre: 'Sala (room)', texto: 'Corta, con las paredes cerca', dato: 'Batería', sonido: caja('Sala', 'sala', { mezcla: 0.45 }) },
          { nombre: 'Hall', texto: 'Enorme; la cola crece despacio', dato: 'Pads', sonido: caja('Hall', 'hall', { mezcla: 0.45 }) },
          { nombre: 'Plate', texto: 'Una lámina de metal: densa y brillante', dato: 'Voz', sonido: caja('Plate', 'plate', { mezcla: 0.45 }) },
          { nombre: 'Spring', texto: 'Un resorte que hace «boing»', dato: 'Guitarra', sonido: caja('Spring', 'spring', { mezcla: 0.45 }) },
        ],
      },
      nota: 'La **plate** contesta de inmediato, sin rebotes sueltos. El **hall** tarda un poquito en llenarse.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué espacio es?',
      rondas: [
        { pregunta: 'Escucha la caja. **¿Qué espacio es?**', sonidos: [deLugar(caja, 'spring')], opciones: CUATRO, ordenFijo: true, correcta: 3, explicacion: '**Spring**: el «boing» metálico que rebota de un lado a otro del resorte.' },
        { pregunta: '**¿Y esta?**', sonidos: [deLugar(caja, 'sala')], opciones: CUATRO, ordenFijo: true, correcta: 0, explicacion: '**Sala**: corta y con las paredes cerca.' },
        { pregunta: 'Ahora con una melodía. **¿Qué espacio es?**', sonidos: [deLugar(melodia, 'plate')], opciones: CUATRO, ordenFijo: true, correcta: 2, explicacion: '**Plate**: la cola llega de inmediato, densa y brillante.' },
        { pregunta: '**¿Y esta?**', sonidos: [deLugar(melodia, 'hall')], opciones: CUATRO, ordenFijo: true, correcta: 1, explicacion: '**Hall**: la cola crece despacio, oscura y grande.' },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'El hueco de antes',
      fuente: loopEspacio('voz'),
      efectos: [espacio('plate', { decay: 1.4, preDelay: 0, mezcla: 0.4 })],
      perillas: ['preDelay'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El **pre-delay** es el silencio **antes** de la cola (en oro). Gíralo y escucha la voz: ¿está dentro del cuarto o al frente?',
        zonas: [
          { nombre: 'Pegada', clave: 'preDelay', hasta: 0.01 },
          { nombre: 'Al frente', clave: 'preDelay', desde: 0.02, hasta: 0.06 },
          { nombre: 'Se oye como eco', clave: 'preDelay', desde: 0.1 },
        ],
        tituloBien: 'Cerca, con un cuarto detrás',
        mensaje: 'Con **20 a 60 ms**, primero oyes la voz limpia y luego el lugar: se entiende y está **al frente**. Pasando de **100 ms**, la cola se despega y suena a eco.',
      },
    },

    {
      tipo: 'elegir',
      titulo: 'Cerca o lejos',
      rondas: [
        {
          pregunta: 'La misma voz dos veces. **¿Cuál está más cerca de ti?**',
          sonidos: [voz('A', 'hall', { decay: 2, preDelay: 0, mezcla: 0.75 }), voz('B', 'hall', { decay: 2, preDelay: 0, mezcla: 0.2 })],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 1,
          explicacion: '**B**: casi todo es voz directa. Cuanta más reverb y menos directo, **más lejos** (P2.1: seco y mojado).',
        },
        {
          pregunta: 'Ahora la caja. **¿Cuál está más lejos?**',
          sonidos: [caja('A', 'hall', { decay: 1.8, preDelay: 0, mezcla: 0.85, corteAgudos: 4000 }), caja('B', 'hall', { decay: 1.8, preDelay: 0.03, mezcla: 0.25 })],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**A**: mucha cola, sin hueco y con menos agudos. Lo lejano llega **oscuro**.',
        },
        {
          pregunta: 'Las dos llevan la **misma cantidad** de reverb. **¿Cuál tiene pre-delay?**',
          sonidos: [voz('A', 'plate', { decay: 1.4, preDelay: 0.07, mezcla: 0.45 }), voz('B', 'plate', { decay: 1.4, preDelay: 0, mezcla: 0.45 })],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**A**: cada sílaba sale limpia y el cuarto contesta un poquito después.',
        },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'Iguala el espacio',
      fuente: loopEspacio('caja'),
      efectos: [espacio('plate', { decay: 0.8, preDelay: 0.02, mezcla: 0.4 })],
      perillas: ['decay'],
      objetivo: {
        tipo: 'igualar',
        clave: 'decay',
        tolerancia: 0.2,
        direcciones: {
          decay: ['Te falta: la original dura más.', 'Te pasaste: la original se apaga antes.'],
          mezcla: ['Te falta: la original está más lejos.', 'Te pasaste: la original está más cerca.'],
        },
        instruccion: 'Escucha el **Original** y mueve tu perilla hasta que suene en el mismo lugar.',
        rondas: [
          { clave: 'decay', instruccion: 'Escucha el **Original** y gira tu **Decay** hasta que las dos colas se apaguen **al mismo tiempo**.', pista: 'Fíjate en cuándo queda silencio después de cada caja.', valor: 0.8, inicial: 4.5, explicacion: 'Un decay de **0,8 s**: la cola se va bastante antes de la siguiente caja.' },
          { clave: 'mezcla', instruccion: 'Ahora el **Mix**: gíralo hasta que la caja esté **igual de lejos** que en el Original.', pista: 'Compara el golpe con su cola: ¿cuál suena más fuerte?', valor: 0.25, inicial: 0.85, explicacion: 'Un Mix de **25 %**: la caja sigue al frente y el cuarto se oye detrás.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Una sola reverb',
      parrafos: [
        'Con una reverb distinta en cada canal, cada sonido parece grabado en **otro edificio**. Con **una sola** para todos, están en el **mismo cuarto**.',
        'Se hace por **envío** (P2.1): la reverb vive en un bus, **100 % mojada**, y cada canal le manda **un poco**.',
      ],
      sonidos: [beat('Tres reverbs distintas', TRES_CUARTOS), beat('Una por envío', POR_ENVIO)],
      nota: 'Además gasta menos computadora y cambias el cuarto de **todo** con una sola perilla.',
    },

    {
      tipo: 'envios',
      titulo: 'Reparte los envíos',
      fuente: loopEspacio('beat'),
      efecto: espacio('hall', { decay: 1.6, preDelay: 0.02, corteGraves: 20 }),
      canales: { caja: 0, melodia: 0, bombo: 0.6, 808: 0 },
      objetivo: {
        instruccion: 'Los cuatro van a la **misma** reverb. Manda la **caja** y la **melodía**; deja **secos** los graves.',
        meta: { caja: [0.2, 0.85], melodia: [0.2, 0.85] },
        secos: ['bombo', '808'],
        tituloBien: '¡Todos en el mismo cuarto!',
        mensaje: 'La **caja** y la **melodía** comparten lugar; el **bombo** y el **808** se quedan secos y firmes al frente.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Limpia la cola',
      fuente: loopEspacio('beat'),
      efectos: [espacio('hall', { decay: 1.8, preDelay: 0.02, corteGraves: 100, mezcla: 0.45 })],
      perillas: ['corteGraves'],
      quita: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un **pasa-altos** (P2.2) dentro de la reverb: solo le quita graves a la **cola**. Gíralo; con **Solo la cola** se oye clarísimo.',
        zonas: [
          { nombre: 'Con lodo', clave: 'corteGraves', hasta: 60, quita: 'ambos' },
          { nombre: 'Limpia', clave: 'corteGraves', desde: 200, hasta: 600, quita: 'ambos' },
          { nombre: 'Delgada', clave: 'corteGraves', desde: 1200, quita: 'ambos' },
        ],
        tituloBien: 'La cola ya no estorba',
        mensaje: 'Entre **200 y 600 Hz** el lodo se va y el lugar se queda. El truco de **Abbey Road**: cortar la cola por debajo de **600 Hz** y por encima de **10 kHz**.',
      },
    },

    {
      tipo: 'clasificar',
      titulo: 'Seco, corta o larga',
      cajas: [
        { id: 'seco', nombre: 'Seco', detalle: 'Sin reverb' },
        { id: 'corta', nombre: 'Corta', detalle: 'Sala o plate' },
        { id: 'larga', nombre: 'Larga', detalle: 'Hall' },
      ],
      ayuda: 'Toca un sonido y luego su caja',
      rondas: [
        {
          pregunta: 'En un beat, ¿qué reverb le pondrías a **cada sonido**?',
          fichas: [
            { nombre: 'Bombo', detalle: 'pega abajo', caja: 'seco' },
            { nombre: '808', detalle: 'el sub', caja: 'seco' },
            { nombre: 'Caja', detalle: 'cada dos tiempos', caja: 'corta' },
            { nombre: 'Palmas', detalle: 'con la caja', caja: 'corta' },
            { nombre: 'Pad', detalle: 'acordes de fondo', caja: 'larga' },
            { nombre: 'Piano solo', detalle: 'en una intro vacía', caja: 'larga' },
          ],
          explicacion: 'Los **graves**, secos: su cola es lodo. Lo que **marca el ritmo**, corta. Lo que **llena el fondo** o está solo, larga. Es un punto de partida, no una ley.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le pasa a la mezcla?',
      rondas: [
        { pregunta: 'La caja deja una **niebla** que llega hasta la siguiente. **¿Qué arreglas?**', sonidos: [beat('Así suena', MAL.decay)], opciones: SOLUCIONES, correcta: 0, explicacion: '**Menos decay**: la cola tiene que apagarse antes de la siguiente caja.' },
        { pregunta: 'La voz tiene poca reverb, pero suena **metida en el cuarto**, no al frente. **¿Qué arreglas?**', sonidos: [voz('Así suena', 'plate', { decay: 1.2, preDelay: 0, mezcla: 0.38 })], opciones: SOLUCIONES, correcta: 1, explicacion: '**Más pre-delay**: 20 a 60 ms de hueco y la voz sale al frente con la misma reverb.' },
        { pregunta: 'El beat **retumba**: abajo todo es lodo. **¿Qué arreglas?**', sonidos: [beat('Así suena', MAL.graves)], opciones: SOLUCIONES, correcta: 2, explicacion: '**Corte de graves en la cola** (o no mandar el bombo ni el 808): los graves se quedan secos y firmes.' },
        { pregunta: 'La melodía suena **lejísimos**: casi solo se oye su cola. **¿Qué arreglas?**', sonidos: [beat('Así suena', MAL.envio)], opciones: SOLUCIONES, correcta: 3, explicacion: '**Menos envío**: más directo y menos cola la acercan.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'La prueba de apagarla',
      parrafos: [
        '¿Cuánta reverb es suficiente? Súbela hasta que la **notes**, bájala un poquito… y luego **apágala**.',
        'Si el beat se siente **plano y vacío** sin ella, pero antes no te dabas cuenta de que estaba, quedó bien.',
      ],
      sonidos: [beat('Con reverb', { bus: busEspacio(CUARTO, { caja: 0.35, melodia: 0.3, hats: 0.1 }) }), beat('Apagada')],
      nota: 'Con audífonos la reverb se oye **más** que en una bocina: revisa en las dos.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**Fruity Reeverb 2**: Decay, Predelay, **Low cut** y **High cut** (limpian la cola), **Size** (el tamaño del lugar) y **Damping** (qué tan rápido se apagan los agudos). Con **Dry** y **Wet** haces la mezcla.',
        '**Pro-R 2** de FabFilter: **Space** junta lugar y duración, **Decay rate** la alarga o la acorta y **Distance** acerca o aleja.',
        '**Fruity Convolver**: usa grabaciones de lugares **reales** (respuestas al impulso, o IR).',
      ],
      nota: 'Cambia el nombre, no la idea: **qué lugar**, **cuánto dura**, **qué tan lejos** y **qué le quitas a la cola**.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un solo cuarto para tu beat',
      minutos: 15,
      objetivo: 'Poner la caja y la melodía de tu beat en el mismo lugar, con una sola reverb por envío.',
      pasos: [
        'En un canal vacío del Mixer pon **Fruity Reeverb 2** con **Dry** al mínimo: ese es tu bus de reverb.',
        'Desde el canal de la **caja** y el de la **melodía**, manda un poco a ese bus. El **bombo** y el **808**, nada.',
        'Quítale graves a la cola con **Low cut** (200 a 600 Hz) y ponle **20 a 40 ms** de Predelay.',
        'Ajusta el **Decay** para que la cola se apague **antes de la siguiente caja**.',
        '**Apaga** el bus: ¿extrañas el lugar? Entonces quedó bien.',
      ],
      consejo: 'Si dudas entre dos cantidades, quédate con la **menor**.',
      reflexion: '¿Qué lugar elegiste para tu beat y por qué? ¿Qué pasó cuando apagaste la reverb?',
    },
  ],
}
