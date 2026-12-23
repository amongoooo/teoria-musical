// Lección 14.8 (se ve como P2.8) — Delay. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/UgwsnPRH7MQAkPDK5azrcZ («sí, como recomiendas»): un eco que toca contigo.
//  - EL ECO: reverb o delay, cuánto tarda y cuántas veces (S3);
//  - A TEMPO: la cuenta (60 000 ÷ BPM), «¿Dónde cae el eco?» (S11), qué eco es y los cuatro famosos;
//  - EN LA MEZCLA: iguala el eco (S7), ecos más oscuros, «Lanza el eco» (S12) y qué arreglar;
//  - A TU DAW: reverb, delay o las dos, y los nombres en los plugins.
// El delay está en audio/eco.js y las figuras en theory/ecos.js. Con ella se abre el nivel 6 de la práctica Espacio.
// El eco que se agacha con la voz (sidechain) va en la P2.10; el eco al revés y el stutter, en la P2.11.
import { delay, indiceFigura, loopEco } from '../../theory/ecos.js'
import { espacio } from '../../theory/espacios.js'

/** Un loop con su delay; con `canal`, solo ese sonido lo lleva (lo demás, seco). */
const eco = (fuente, etiqueta, t, v, canal) => {
  const efectos = t === null ? null : [delay(t, v)]
  return loopEco(fuente, { etiqueta, ...(efectos ? { efectos: canal ? { [canal]: efectos } : efectos } : {}) })
}
const caja = (etiqueta, t, v) => eco('caja', etiqueta, t, v)
const melodia = (etiqueta, t, v) => eco('melodia', etiqueta, t, v)
const voz = (etiqueta, t, v) => eco('voz', etiqueta, t, v)
/** El riff con su batería: solo la melodía lleva eco. */
const riff = (etiqueta, t, v) => eco('riff', etiqueta, t, v, 'melodia')
const beat = (etiqueta, t, v) => eco('beat', etiqueta, t, v, 'melodia')
/** Un golpe con el pulso al lado, para contar. */
const figura = (t, etiqueta) => loopEco('pulso', { etiqueta, vueltas: 1, efectos: { caja: [delay(t, { feedback: 0.6, mezcla: 0.45 })] } })

const ECOS = ['Slapback', 'Corchea', 'Corchea con puntillo', 'Negra']
const SOLUCIONES = ['Ponerlo al tempo', 'Menos feedback', 'Oscurecer los ecos', 'Menos envío']

export default {
  id: '14.8',
  modulo: 14,
  titulo: 'Delay',
  subtitulo: 'Un eco que toca contigo',
  minutos: 15,
  resumen: [
    'El **delay** repite el sonido: copias que puedes **contar**. La reverb es una niebla de miles de rebotes.',
    '**Tiempo** = cuánto tarda cada eco. **Feedback** = cuántas veces se repite. Mucho feedback se amontona.',
    'La cuenta: **60 000 ÷ BPM** = una negra en milisegundos. La mitad es una corchea; tres cuartos, la **corchea con puntillo**.',
    '**Slapback** = un solo eco pegado (80–140 ms). **Puntillo** = cae entre los tiempos y llena los huecos.',
    'Ecos **más oscuros** que el original = se quedan detrás.',
    'No tiene que sonar siempre: **lánzalo** solo al final de la frase, donde hay hueco.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: '¿Reverb o delay?',
      parrafos: ['La **misma** voz, con dos efectos. En uno, el sonido se vuelve **niebla**. En el otro, son **copias** que puedes contar.'],
      sonidos: [
        loopEco('voz', { etiqueta: 'Reverb: niebla', efectos: [espacio('hall', { decay: 2.6, mezcla: 0.45 })] }),
        voz('Delay: copias', 'negra', { feedback: 0.5, mezcla: 0.4 }),
      ],
      nota: 'Eso es el **delay**: guarda lo que entra y lo repite un poco después.',
    },

    {
      tipo: 'efecto',
      titulo: 'Cuánto tarda',
      fuente: loopEco('caja'),
      efectos: [delay(0.2, { feedback: 0, mezcla: 0.45, corteAgudos: 12000 })],
      perillas: ['tiempo'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El **Tiempo** separa el golpe de su eco. Gíralo: de tan pegado que parecen uno, a un eco de montaña.',
        zonas: [
          { nombre: 'Doblado', clave: 'tiempo', hasta: 0.03 },
          { nombre: 'Slapback', clave: 'tiempo', desde: 0.08, hasta: 0.14 },
          { nombre: 'Eco', clave: 'tiempo', desde: 0.25 },
        ],
        tituloBien: 'Del doble al eco',
        mensaje: 'Menos de **30 ms**: no oyes dos golpes, solo uno más gordo. **80 a 140 ms**: un rebote pegado, el **slapback**. Más de **250 ms**: un eco aparte.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Cuántas veces',
      fuente: loopEco('melodia'),
      efectos: [delay('corchea', { feedback: 0.15, mezcla: 0.45 })],
      perillas: ['feedback'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El **Feedback** regresa el eco a la entrada, y se vuelve a repetir. ¿Cuántas copias quieres?',
        zonas: [
          { nombre: 'Un eco', clave: 'feedback', hasta: 0.02 },
          { nombre: 'Varios', clave: 'feedback', desde: 0.3, hasta: 0.5 },
          { nombre: 'Se amontona', clave: 'feedback', desde: 0.8 },
        ],
        tituloBien: 'Tú decides cuándo se calla',
        mensaje: 'Con **30 a 50 %**, los ecos se apagan solos. Pasando de **80 %** se enciman. En muchos plugins, al **100 %** o más el eco **nunca muere y puede crecer**: baja el volumen antes de probarlo.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Que caiga en el ritmo',
      parrafos: ['El mismo riff y el mismo delay. Lo único que cambia es el **tiempo** del eco: **70 milisegundos** de diferencia.'],
      sonidos: [riff('500 ms: toca contigo', 0.5, { feedback: 0.5, mezcla: 0.45 }), riff('430 ms: se tropieza', 0.43, { feedback: 0.5, mezcla: 0.45 })],
      nota: 'Cuando el eco cae **en el ritmo**, suena como otro músico. Cuando no, estorba.',
    },

    {
      tipo: 'texto',
      titulo: 'La cuenta',
      parrafos: ['Un minuto tiene **60 000 milisegundos**. Divídelo entre el tempo y tienes una **negra**:', '**60 000 ÷ 90 BPM = 667 ms**. Lo demás sale de ahí:'],
      fichas: {
        nombre: 'A 90 BPM',
        dato: 'ms',
        filas: [
          { nombre: 'Negra', texto: 'Un eco por tiempo', dato: '667', sonido: figura('negra') },
          { nombre: 'Corchea con puntillo', texto: 'Tres cuartos de una negra', dato: '500', sonido: figura('puntillo') },
          { nombre: 'Corchea', texto: 'La mitad', dato: '333', sonido: figura('corchea') },
          { nombre: 'Semicorchea', texto: 'Un cuarto', dato: '167', sonido: figura('semicorchea') },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: 'Haz la cuenta',
      rondas: [
        { pregunta: 'Tu beat va a **120 BPM**. **¿Cuánto dura una negra?**', opciones: ['250 ms', '500 ms', '600 ms', '1200 ms'], ordenFijo: true, correcta: 1, explicacion: '60 000 ÷ 120 = **500 ms**.' },
        { pregunta: 'Un trap a **150 BPM**. **¿Cuánto dura una corchea?**', opciones: ['150 ms', '200 ms', '300 ms', '400 ms'], ordenFijo: true, correcta: 1, explicacion: '60 000 ÷ 150 = 400 ms la negra. La mitad: **200 ms**.' },
        { pregunta: 'A **90 BPM** la negra dura 667 ms. **¿Y la corchea con puntillo?**', opciones: ['222 ms', '333 ms', '500 ms', '1000 ms'], ordenFijo: true, correcta: 2, explicacion: 'Tres cuartos de 667 = **500 ms**. Con el **sync** del plugin encendido, la cuenta la hace él: tú eliges la figura.' },
      ],
    },

    {
      tipo: 'ecos',
      titulo: '¿Dónde cae el eco?',
      rondas: [
        { figura: 'negra', pregunta: 'La caja suena en el **1** y el eco es de **negra**. Toca dónde caen sus **tres** ecos.', pista: 'Una negra son 4 casillas: del 1 brinca de 4 en 4.', explicacion: 'De **4 en 4**: cada eco cae justo en un tiempo.' },
        { figura: 'corchea', pregunta: 'Ahora el eco es de **corchea**.', pista: 'Una corchea es la mitad de una negra: 2 casillas.', explicacion: 'De **2 en 2**: dos ecos por tiempo.' },
        { figura: 'puntillo', pregunta: 'Y ahora, **corchea con puntillo**.', pista: 'La corchea más su mitad: 2 + 1 = 3 casillas.', explicacion: 'De **3 en 3**: nunca cae igual en el tiempo. Por eso **empuja**.' },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué eco es?',
      rondas: [
        { pregunta: 'Escucha la caja con el pulso. **¿Qué eco lleva?**', sonidos: [loopEco('pulso', { etiqueta: 'Escuchar', efectos: { caja: [delay(0.11, { feedback: 0, mezcla: 0.45 })] } })], opciones: ECOS, ordenFijo: true, correcta: 0, explicacion: '**Slapback**: un solo rebote, pegado al golpe.' },
        { pregunta: '**¿Y esta?**', sonidos: [figura('negra', 'Escuchar')], opciones: ECOS, ordenFijo: true, correcta: 3, explicacion: '**Negra**: cada eco cae con el pulso.' },
        { pregunta: 'Ahora el riff. **¿Qué eco es?**', sonidos: [melodia('Escuchar', 'corchea', { mezcla: 0.45 })], opciones: ECOS, ordenFijo: true, correcta: 1, explicacion: '**Corchea**: dos ecos por tiempo, parejitos.' },
        { pregunta: 'La caja otra vez. **¿Qué eco es?**', sonidos: [figura('puntillo', 'Escuchar')], opciones: ECOS, ordenFijo: true, correcta: 2, explicacion: '**Corchea con puntillo**: los ecos caen **entre** los tiempos.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Cuatro ecos famosos',
      parrafos: ['El mismo efecto, cuatro formas de usarlo.'],
      fichas: {
        nombre: 'Eco',
        dato: '',
        filas: [
          { nombre: 'Slapback', texto: 'Uno solo y pegado: el sonido del **rockabilly**', sonido: voz(undefined, 0.13, { feedback: 0, mezcla: 0.42 }) },
          { nombre: 'Con puntillo', texto: 'Llena los huecos: tocas poco y suena a mucho', sonido: riff(undefined, 'puntillo', { feedback: 0.45, mezcla: 0.48 }) },
          { nombre: 'Ping-pong', texto: 'De un oído al otro (con **audífonos**)', sonido: melodia(undefined, 'corchea', { feedback: 0.6, mezcla: 0.5, pingpong: true }) },
          { nombre: 'Dub', texto: 'Muchos ecos, cada uno más oscuro', sonido: loopEco('golpe', { vueltas: 2, efectos: [delay('puntillo', { feedback: 0.82, mezcla: 0.55, corteAgudos: 1400, corteGraves: 250 })] }) },
        ],
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Iguala el eco',
      fuente: loopEco('melodia'),
      efectos: [{ ...delay('puntillo', { feedback: 0.35, mezcla: 0.48 }), figura: indiceFigura('puntillo') }],
      perillas: ['figura'],
      objetivo: {
        tipo: 'igualar',
        clave: 'figura',
        tolerancia: 0.2,
        direcciones: {
          figura: ['Te falta: el original contesta después.', 'Te pasaste: el original contesta antes.'],
          feedback: ['Te falta: el original se repite más.', 'Te pasaste: el original se calla antes.'],
        },
        instruccion: 'Escucha el **Original** y mueve tu perilla hasta que los ecos sean iguales.',
        rondas: [
          { clave: 'figura', instruccion: 'Escucha el **Original** y gira tu **Tiempo** hasta que los ecos caigan **en el mismo lugar**.', pista: 'Tararea el riff y fíjate cuándo contesta el primer eco.', valor: indiceFigura('puntillo'), inicial: indiceFigura('semicorchea'), explicacion: '**Corchea con puntillo**: el eco cae entre los tiempos y rellena el riff.' },
          { clave: 'feedback', instruccion: 'Ahora el **Feedback**: que se repita **las mismas veces**.', pista: 'Fíjate en el hueco del final: ¿cuántos ecos alcanzas a contar?', valor: 0.35, inicial: 0.85, explicacion: 'Un feedback de **35 %**: dos o tres ecos y silencio.' },
        ],
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Ecos más oscuros',
      fuente: loopEco('voz'),
      efectos: [delay('negra', { feedback: 0.5, mezcla: 0.45, corteAgudos: 8000 })],
      perillas: ['corteAgudos'],
      quita: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un **pasa-bajos** (P2.2) dentro del delay: cada eco sale **más oscuro**. Gíralo; con **Solo ecos** se oye clarísimo.',
        zonas: [
          { nombre: 'Brillantes', clave: 'corteAgudos', desde: 12000, quita: 'ambos' },
          { nombre: 'Detrás', clave: 'corteAgudos', desde: 2000, hasta: 5000, quita: 'ambos' },
          { nombre: 'Teléfono viejo', clave: 'corteAgudos', hasta: 1000, quita: 'ambos' },
        ],
        tituloBien: 'Los ecos ya no compiten',
        mensaje: 'Con ecos **brillantes** parece que cantan dos. Entre **2 y 5 kHz** se quedan **detrás** y la voz se entiende. Más abajo ya es un efecto de carácter.',
      },
    },

    {
      tipo: 'lanzar',
      titulo: 'Lanza el eco',
      fuente: loopEco('voz'),
      efecto: delay('puntillo', { feedback: 0.55, corteAgudos: 4000 }),
      palabras: [[0], [1, 2], [3, 4]],
      inicial: [0, 1, 2],
      objetivo: {
        instruccion: 'Cada sílaba que prendes **se va al delay**. Deja el eco **solo al final** de la frase.',
        meta: [4],
        permitidas: [3, 4],
        tituloBien: '¡Ahí hay hueco!',
        mensaje: 'La frase se entiende y el eco **contesta** en el silencio. En tu DAW se hace **automatizando el envío**: arriba solo en la última palabra.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué arreglas?',
      rondas: [
        { pregunta: 'Los ecos **se tropiezan** con la batería. **¿Qué arreglas?**', sonidos: [riff('Así suena', 0.43, { feedback: 0.5, mezcla: 0.48 })], opciones: SOLUCIONES, correcta: 0, explicacion: '**Ponerlo al tempo**: prende el sync o haz la cuenta (60 000 ÷ BPM).' },
        { pregunta: 'Los ecos van a tempo, pero **nunca se callan** y todo se encima. **¿Qué arreglas?**', sonidos: [riff('Así suena', 'puntillo', { feedback: 0.9, mezcla: 0.4, corteAgudos: 3000 })], opciones: SOLUCIONES, correcta: 1, explicacion: '**Menos feedback**: con 30 a 50 % se apagan solos.' },
        { pregunta: 'Son pocos ecos y van a tempo, pero **brillan igual que la voz**: parece que cantan dos. **¿Qué arreglas?**', sonidos: [voz('Así suena', 'negra', { feedback: 0.3, mezcla: 0.42, corteAgudos: 18000 })], opciones: SOLUCIONES, correcta: 2, explicacion: '**Oscurecer los ecos**: con un pasa-bajos se van detrás de la voz.' },
        { pregunta: 'Los ecos son oscuros y pocos, pero suenan **más fuerte que la melodía**. **¿Qué arreglas?**', sonidos: [beat('Así suena', 'puntillo', { feedback: 0.3, mezcla: 0.82, corteAgudos: 3000 })], opciones: SOLUCIONES, correcta: 3, explicacion: '**Menos envío**: el original manda y el eco acompaña.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: '¿Reverb, delay o las dos?',
      parrafos: [
        'La **reverb** pone un lugar, pero llena todo. El **delay** da profundidad y deja **limpios** los huecos.',
        'Juntos: el **eco entra a la reverb** y se va derritiendo. Se usa muchísimo en voces.',
      ],
      sonidos: [
        loopEco('voz', { etiqueta: 'Solo reverb', efectos: [espacio('plate', { decay: 1.8, mezcla: 0.35 })] }),
        voz('Solo delay', 'puntillo', { feedback: 0.45, mezcla: 0.35, corteAgudos: 3500 }),
        loopEco('voz', { etiqueta: 'Las dos', efectos: [delay('puntillo', { feedback: 0.45, mezcla: 0.35, corteAgudos: 3500 }), espacio('plate', { decay: 1.8, mezcla: 0.25 })] }),
      ],
      nota: '¿La mezcla ya está llena? Prueba el delay **primero**.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**Fruity Delay 3**: **Time** con **Tempo sync** (los ecos siguen al proyecto), **Feedback**, un filtro con **Cutoff** que oscurece cada repetición y el modelo **Ping Pong**.',
        '**Timeless 3** de FabFilter: **Delay Sync** elige la figura, **Ping Pong** y **Feedback**, con filtros para los ecos.',
        'En un **envío**, el delay va **100 % mojado**: lo seco ya sale de su canal.',
      ],
      nota: 'Cambia el nombre, no la idea: **cuánto tarda**, **cuántas veces**, **qué tan oscuro** y **cuánto le mandas**.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un eco que toca contigo',
      minutos: 15,
      objetivo: 'Ponerle a tu melodía (o a tu voz) un eco al tempo que solo aparezca al final de la frase.',
      pasos: [
        'En un canal vacío del Mixer pon **Fruity Delay 3** y déjalo **solo con los ecos**: el sonido seco, al mínimo.',
        'Prende **Tempo sync** y pon el **Time** en **3 pasos**: una corchea con puntillo.',
        'Ajusta el **Feedback** hasta contar **dos o tres** ecos y baja el **Cutoff** para que queden detrás.',
        'Manda tu melodía a ese canal y **automatiza el envío**: en cero toda la frase y arriba **solo en la última nota**.',
        '**Apaga** el eco y compara: ¿la frase se siente más vacía?',
      ],
      consejo: 'Si el eco tapa la siguiente frase, baja el **Feedback** antes que el volumen.',
      reflexion: '¿En qué nota lanzaste el eco y por qué ahí? ¿Probaste otra figura?',
    },
  ],
}
