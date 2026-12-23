// Lección 14.9 (se ve como P2.9) — Saturación y distorsión. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/MAieeFGdeUt81c97faC1CB («sí, como recomiendas»): saturar es AGREGAR NOTAS (los
// armónicos); cinta, tubo, clipper y bits; recortar picos; el 808 que se pierde en el celular; el Mix; por qué las guitarras
// tocan quintas. Trae: el efecto `color` (audio/color.js), la ESCALERA DE ARMÓNICOS (L18) y «Que se oiga en el celular»
// (S13). Cinta contra tubo NUNCA se pregunta de oído: se parecen demasiado. Todo se compara al mismo volumen (`perfil`).
// Con ella se abre el nivel 7 del modo Dinámica de Oído («¿Cómo lo rompieron?»).
import { celular, color, loopColor, tonos } from '../../theory/color.js'

/** Un loop, con o sin su color. `perfil` = la fuente que entra al efecto. */
const suena = (fuente, etiqueta, v) => loopColor(fuente, { etiqueta, ...(v ? { efectos: [color({ perfil: fuente, ...v })] } : {}) })
/** El 808 (solo) por la bocina del celular. */
const enCelular = (etiqueta, v) => loopColor('808', { etiqueta, efectos: [...(v ? [color({ perfil: '808', ...v })] : []), celular()] })

const TUBO_808 = { forma: 'tubo', cantidad: 0.65 }

/** «¿Qué nota se agregó?»: el tono solo y, a la mitad, el tono con su armónico. */
const agregada = (base, n) => [tonos(base, [{ n: 1, nivel: 1 }, { n, nivel: 0.55, desde: 1.4 }], { duracion: 3, etiqueta: 'Sola y luego con la nueva' })]

const COMO = ['Limpio', 'Saturado suave', 'Recortado', 'Pocos bits']
const ARREGLOS = ['Menos Drive', 'Saturar el 808', 'Bajar el Mix', 'Quitar agudos después de saturar']

export default {
  id: '14.9',
  modulo: 14,
  titulo: 'Saturación y distorsión',
  subtitulo: 'Romper un poquito para que se oiga más',
  minutos: 15,
  resumen: [
    'Saturar **agrega notas** que no estaban: los **armónicos**. El 2.º es la misma nota una octava arriba; el 3.º, la quinta de encima.',
    '**Cinta** y **tubo** doblan la curva suave; el **clipper** corta en seco; los **bits** la vuelven escalones. Poco = calor; mucho = roto.',
    'Un **clipper** baja solo los **picos** (3 a 6 dB en una batería) y deja sitio para subir todo.',
    'El **808** limpio desaparece en el celular. Sus armónicos sí se oyen ahí, y el oído **imagina** el grave que falta.',
    'Con el **Mix** conservas el golpe limpio. Y siempre baja la **salida** antes de decidir: más fuerte no es mejor.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: 'Limpio y saturado',
      parrafos: [
        'Lo **mismo**, al **mismo volumen**: primero limpio y luego saturado.',
        'Escucha cuál se siente más cerca.',
      ],
      fichas: {
        nombre: 'Sonido',
        filas: [
          { nombre: '808 limpio', texto: 'Redondo y profundo', sonido: suena('808', 'El 808 limpio') },
          { nombre: '808 saturado', texto: 'Se le oye el borde', sonido: suena('808', 'El 808 saturado', TUBO_808) },
          { nombre: 'Batería limpia', texto: 'Golpes sueltos', sonido: suena('bateria', 'La batería limpia') },
          { nombre: 'Batería saturada', texto: 'Más llena, más cerca', sonido: suena('bateria', 'La batería saturada', { forma: 'cinta', cantidad: 0.55 }) },
        ],
      },
      nota: '**Saturar** es empujar un sonido hasta que se deforma. Un poco da **calor**; mucho ya es **distorsión**.',
    },

    {
      tipo: 'efecto',
      titulo: 'Empuja',
      fuente: loopColor('808'),
      efectos: [color({ forma: 'cinta', cantidad: 0, perfil: '808' })],
      perillas: ['cantidad'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Gira el **Drive** y mira cómo se dobla la curva.',
        zonas: [
          { nombre: 'Calor', clave: 'cantidad', desde: 0.1, hasta: 0.35 },
          { nombre: 'Carácter', clave: 'cantidad', desde: 0.45, hasta: 0.7 },
          { nombre: 'Roto', clave: 'cantidad', desde: 0.85 },
        ],
        tituloBien: '¡Se dobló!',
        mensaje: 'La **recta** no cambia nada. Cuanto más se dobla la curva, más se aplasta la onda y más barras **nuevas** salen a la derecha.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'La escalera de armónicos',
      parrafos: ['Entra **un solo Do**. Sale con compañía: cada barra de color es una **nota que no estaba**. Tócalas y gira el Drive.'],
      armonicos: true,
      nota: 'Se llaman **armónicos** y salen siempre en el mismo orden. Por eso una nota saturada se oye más llena sin tocar otra tecla.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué nota se agregó?',
      rondas: [
        {
          pregunta: 'Suena un **La** y luego se le suma su **2.º armónico**. **¿Qué nota es?**',
          sonidos: agregada(220, 2),
          opciones: ['La', 'Mi', 'Do', 'Re'],
          correcta: 0,
          explicacion: 'El **2.º** es **la misma nota**, una octava arriba.',
          piano: { notas: ['A3', 'A4'], raiz: 'A3' },
        },
        {
          pregunta: 'Ahora un **Do** con su **3.er armónico**. **¿Qué nota se suma?**',
          sonidos: agregada(261.63, 3),
          opciones: ['Sol', 'Do', 'Mi', 'Fa'],
          correcta: 0,
          explicacion: 'El **3.º** es la **quinta**, una octava más arriba: sobre Do, **Sol**.',
          piano: { notas: ['C4', 'G5'], raiz: 'C4' },
        },
        {
          pregunta: 'Otra vez el **3.º**, pero sobre **La**. **¿Qué nota se suma?**',
          sonidos: agregada(220, 3),
          opciones: ['Mi', 'La', 'Do♯', 'Sol'],
          correcta: 0,
          explicacion: 'La quinta de **La** es **Mi**. El 3.º siempre es la quinta.',
          piano: { notas: ['A3', 'E5'], raiz: 'A3' },
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Cuatro maneras de romper',
      parrafos: ['Todas deforman la onda. Lo que cambia es **cómo la doblan**.'],
      fichas: {
        nombre: 'Tipo',
        dato: 'Se usa en',
        filas: [
          { nombre: 'Cinta', texto: 'Redondea los picos, parejito', dato: 'Bus', sonido: suena('beat', 'Cinta', { forma: 'cinta', cantidad: 0.5 }) },
          { nombre: 'Tubo', texto: 'Dobla más un lado: suma octavas', dato: '808', sonido: suena('beat', 'Tubo', { forma: 'tubo', cantidad: 0.5 }) },
          { nombre: 'Clipper', texto: 'Corta en seco lo que se pasa', dato: 'Batería', sonido: suena('beat', 'Clipper', { forma: 'clipper', cantidad: 0.75 }) },
          { nombre: 'Bits', texto: 'Vuelve la onda escalones', dato: 'Lo-fi', sonido: suena('beat', 'Bits', { forma: 'bits', bits: 4, muestreo: 12000 }) },
        ],
      },
      nota: 'Cinta y tubo se parecen **mucho**: hasta con experiencia cuesta distinguirlos. Elige el que te guste.',
    },

    {
      tipo: 'efecto',
      titulo: 'Recorta solo los picos',
      fuente: loopColor('bateria'),
      efectos: [color({ forma: 'clipper', umbral: 0 })],
      perillas: ['umbral'],
      comparar: true,
      objetivo: {
        tipo: 'ajustar',
        zona: [-8, -5],
        instruccion: 'Baja el **umbral** del clipper hasta que los picos caigan en la zona. Los golpes suaves no se tocan.',
        ayudas: { fuerte: 'Casi no recorta: baja el umbral', bajo: 'De más: el bombo ya cruje. Súbelo', midiendo: 'Escuchando los picos…' },
        tituloBien: '¡Picos recortados!',
        mensaje: 'Los picos bajaron **3 a 6 dB** y el golpe casi suena igual, porque duran un instante. Ese espacio te deja **subir toda la batería**.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Menos bits, menos muestras',
      fuente: loopColor('beat'),
      efectos: [color({ forma: 'bits', bits: 16, muestreo: 48000, perfil: 'beat' })],
      perillas: ['bits', 'muestreo'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Los **bits** hacen filas y el **muestreo**, columnas. Quítale de los dos.',
        zonas: [
          { nombre: 'Sampler viejo', clave: 'bits', desde: 11, hasta: 13 },
          { nombre: 'Consola', clave: 'bits', desde: 7, hasta: 9 },
          { nombre: 'Destrozado', clave: 'bits', hasta: 4 },
          { nombre: 'Radio rota', clave: 'muestreo', hasta: 6000 },
        ],
        tituloBien: '¡Eso es el lo-fi!',
        mensaje: 'Los samplers del boom bap grababan a **12 bits**: casi no se nota, pero ensucia. Con **menos muestras** se van los agudos y aparece un chillido metálico.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le hicieron?',
      rondas: [
        { pregunta: 'El mismo beat, siempre igual de fuerte. **¿Qué le hicieron?**', sonidos: [suena('beat', 'Escuchar', { forma: 'clipper', cantidad: 0.9 })], opciones: COMO, ordenFijo: true, correcta: 2, explicacion: '**Recortado**: áspero, con un borde que raspa en cada golpe.' },
        { pregunta: '**¿Y ahora?**', sonidos: [suena('beat', 'Escuchar')], opciones: COMO, ordenFijo: true, correcta: 0, explicacion: '**Limpio**: el 808 queda redondo y entre golpes no hay nada.' },
        { pregunta: 'Otra más. **¿Qué le hicieron?**', sonidos: [suena('beat', 'Escuchar', { forma: 'bits', bits: 3 })], opciones: COMO, ordenFijo: true, correcta: 3, explicacion: '**Pocos bits**: un ruido granuloso pegado al sonido, y las colas se cortan de golpe.' },
        { pregunta: 'La última. **¿Qué le hicieron?**', sonidos: [suena('beat', 'Escuchar', { forma: 'cinta', cantidad: 0.45 })], opciones: COMO, ordenFijo: true, correcta: 1, explicacion: '**Saturado suave**: más lleno y cercano, sin raspar.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'El 808 que desaparece',
      parrafos: [
        'La bocina de un celular casi no da nada debajo de **300 Hz**. Tu 808 vive en **55 Hz**.',
        'Mejor con **audífonos**: aquí la app imita la bocina.',
      ],
      sonidos: [suena('808', 'Limpio, en audífonos'), enCelular('Limpio, en el celular'), enCelular('Saturado, en el celular', TUBO_808)],
      nota: 'Los armónicos sí caben en la bocina. Y al oírlos, tu cerebro **completa el grave** que falta: se llama **fundamental ausente**.',
    },

    {
      tipo: 'celular',
      titulo: 'Que se oiga en el celular',
      fuente: loopColor('con808'),
      canal: '808',
      efecto: color({ forma: 'tubo', cantidad: 0, perfil: '808' }),
      objetivo: {
        zona: [0.55, 0.8],
        instruccion: 'Sube el **Drive** del 808 hasta la zona y escúchalo en **las dos** bocinas.',
        tituloBien: '¡Se oye en todos lados!',
        mensaje: 'En el celular aparecen sus armónicos y en audífonos **sigue siendo un 808**. Por eso casi todos los 808 llevan algo de saturación.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Lo mejor de los dos',
      fuente: loopColor('bateria'),
      efectos: [color({ forma: 'cinta', cantidad: 0.9, mezcla: 1, perfil: 'bateria' })],
      perillas: ['mezcla'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El Drive está casi al máximo. Mueve el **Mix**: cuánto entra de lo **roto** y cuánto queda **limpio**.',
        zonas: [
          { nombre: 'Un toque', clave: 'mezcla', desde: 0.05, hasta: 0.25 },
          { nombre: 'Mitad y mitad', clave: 'mezcla', desde: 0.4, hasta: 0.6 },
          { nombre: 'Todo', clave: 'mezcla', desde: 0.95 },
        ],
        tituloBien: '¡Golpe y mugre!',
        mensaje: 'Al 100 % se pierde el golpe. Con **un toque** lo limpio pega y lo roto llena por debajo: es la compresión en paralelo, pero con distorsión.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Iguala el 808',
      fuente: loopColor('808'),
      efectos: [color({ forma: 'tubo', cantidad: 0.1, mezcla: 1, perfil: '808' })],
      objetivo: {
        tipo: 'igualar',
        clave: 'cantidad',
        instruccion: 'Escucha el **Original** y gira tu perilla hasta que el 808 esté **igual de sucio**.',
        direcciones: {
          cantidad: ['Te falta: el original está más sucio.', 'Te pasaste: el original está más limpio.'],
          mezcla: ['Te falta: el original tiene más saturado.', 'Te pasaste: el original tiene más limpio.'],
        },
        rondas: [
          { valor: 0.7, inicial: 0.1, explicacion: 'Con **70 %** de Drive ya tiene carácter: se oyen los armónicos en cada nota.', pista: 'Escucha el zumbido de las notas largas.' },
          { clave: 'mezcla', valor: 0.3, inicial: 1, instruccion: 'El mismo Drive. Ahora iguala el **Mix**.', explicacion: 'Un **30 %** de saturado: el 808 sigue limpio abajo y gana un borde arriba.', pista: 'Compara cuánto zumba encima de la nota grave.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: '¿Por qué las guitarras tocan quintas?',
      parrafos: [
        'Con **dos o más notas**, la saturación también inventa sumas y restas entre ellas.',
        'En una **quinta** esas notas nuevas caen en su sitio. En un **acorde completo** muchas no: se vuelve lodo.',
      ],
      sonidos: [
        suena('quinta', 'La quinta, saturada', { forma: 'clipper', cantidad: 0.7 }),
        suena('acorde', 'El acorde, saturado', { forma: 'clipper', cantidad: 0.7 }),
        suena('acorde', 'El acorde, con poquito', { forma: 'cinta', cantidad: 0.2 }),
      ],
      nota: 'Por eso el rock pesado usa **quintas**. ¿Quieres el acorde entero? Menos Drive, o satura **cada nota en su canal**.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué arreglas?',
      rondas: [
        { pregunta: 'La melodía saturada es puro zumbido: **ya no se siente cuándo pega cada nota**. **¿Qué arreglas?**', sonidos: [suena('melodia', 'Así suena', { forma: 'clipper', cantidad: 1 })], opciones: ARREGLOS, correcta: 0, explicacion: '**Menos Drive**: lo de la izquierda de la perilla ya da calor.' },
        { pregunta: 'En audífonos está bien, pero **en el celular no hay bajo**. **¿Qué haces?**', sonidos: [loopColor('con808', { etiqueta: 'En el celular', efectos: [celular()] })], opciones: ARREGLOS, correcta: 1, explicacion: '**Saturar el 808**: sus armónicos sí caben en la bocina. Subirle volumen no serviría.' },
        { pregunta: 'Te gusta la mugre de esta batería, pero **perdió el golpe**. **¿Qué mueves?**', sonidos: [suena('bateria', 'Así suena', { forma: 'cinta', cantidad: 1 })], opciones: ARREGLOS, correcta: 2, explicacion: '**Bajar el Mix**: vuelve el golpe limpio y la mugre se queda por debajo.' },
        { pregunta: 'El Drive está justo como te gusta, pero **arriba quedó un siseo que raspa**. **¿Qué haces?**', sonidos: [suena('beat', 'Así suena', { forma: 'clipper', cantidad: 0.7 })], opciones: ARREGLOS, correcta: 3, explicacion: 'Un **pasa-bajos después** de saturar: quita lo que raspa y deja el cuerpo.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**Fruity Fast Dist**: **Pre** es el Drive, **Threshold** dice desde dónde se dobla, **Mix** y **Post** es la salida.',
        '**Fruity Soft Clipper**: **Threshold** y **Post**. Perfecto para los picos de la batería.',
        '**Saturn 2** (FabFilter): estilos de cinta, tubo y amplificador, con **Drive**, **Mix** y **Tone**, y puede saturar cada **banda** por separado.',
      ],
      nota: 'Cada vez que subas el Drive, **baja la salida** hasta que suene igual de fuerte. Solo entonces decide.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu 808 en el celular',
      minutos: 15,
      objetivo: 'Que tu 808 se oiga en cualquier bocina sin perder su grave.',
      pasos: [
        'Haz un patrón corto con **bombo y 808**.',
        'Expórtalo y escúchalo **en tu celular**, sin audífonos. ¿Dónde quedó el 808?',
        'En el canal del 808, pon **Fruity Fast Dist** y sube **Pre** hasta que aparezca.',
        'Baja un poco el **Mix** y luego el **Post**, hasta que suene **igual de fuerte** que sin el plugin.',
        'Expórtalo otra vez y compáralo en el celular.',
      ],
      consejo: 'Si en audífonos el 808 perdió el golpe, baja el **Mix** antes que el **Pre**.',
      reflexion: '¿Cuánto Drive necesitó para oírse en el celular? ¿Todavía se siente grave en audífonos?',
    },
  ],
}
