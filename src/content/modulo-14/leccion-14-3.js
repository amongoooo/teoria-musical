// Lección 14.3 (se ve como P2.3) — EQ: carácter y espacio. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/H6T2RnBtTx45GZyC2zYzY1 (con una MELODÍA DE SINTE en lugar de la voz).
// Subir ancho y poquito, cortar angosto; dos sonidos en la misma banda SE TAPAN (enmascaramiento); a cada uno su lugar:
// el 808 manda en el sub y el bombo en el golpe; los acordes le hacen hueco a la melodía; y el EQ DINÁMICO corta solo
// cuando hace falta. Por primera vez el EQ va en UN SOLO CANAL dentro del beat (audio/canales.js): `efectos` por canal
// en los sonidos, el MAPA DE CANALES (L14, paso `texto` con `canales`) y «Hacer espacio» (S6, paso `espacio`).
import { acordesMezcla, beatMezcla } from '../../theory/frecuencias.js'

const campana = (frecuencia, realce, q = 1) => ({ tipo: 'filtro', modo: 'peaking', frecuencia, realce, q })
const pasaAltos = (frecuencia) => ({ tipo: 'filtro', modo: 'highpass', frecuencia, q: 0.7 })
const estanteria = (modo, frecuencia, realce) => ({ tipo: 'filtro', modo, frecuencia, realce })

/** El EQ de cada canal que les hace espacio a todos (el «después»). */
const CON_ESPACIO = {
  '808': [campana(100, -5, 1.3)],
  bombo: [pasaAltos(45)],
  acordes: [pasaAltos(150), campana(3000, -6, 0.8)],
}
/** La mezcla tapada: el 808 sucio y la melodía bajita entre los acordes. */
const TAPADO = { velMelodia: 0.4 }

/** Para las preguntas: una vuelta. */
const una = (opciones) => beatMezcla({ ...TAPADO, compases: 1, ...opciones })

const CARACTER = ['Más cálido', 'Más brillante', 'Más al frente', 'Más hueco']
const QUIEN = ['El 808 tapa al bombo', 'Los acordes tapan a la melodía', 'La caja tapa a los hats']
const FALTA = ['Cortar al 808 donde pega el bombo', 'Pasa-altos a los acordes', 'Realce ancho de presencia a la melodía', 'Nada: ya suena bien']

export default {
  id: '14.3',
  modulo: 14,
  titulo: 'EQ: carácter y espacio',
  subtitulo: 'Realces anchos y un lugar para cada sonido',
  minutos: 15,
  resumen: [
    '**Subir ancho y poquito, cortar angosto**: un realce ancho de 2–3 dB da color; uno angosto y fuerte, un pitido.',
    'Dos sonidos en **la misma banda se tapan** (enmascaramiento): el más fuerte esconde al otro.',
    '**A cada quien su lugar**: el 808 manda en el sub (40–60 Hz); el bombo, en el golpe (~100 Hz) y el clic (3–5 kHz). Donde uno sube, el otro baja.',
    'Los **acordes le hacen hueco a la melodía**: pasa-altos y un corte ancho en la presencia (2–4 kHz), sin subirle el volumen a la melodía.',
    'El **EQ dinámico** corta solo cuando hace falta: el 808 baja en 100 Hz solo cuando pega el bombo.',
  ],
  pasos: [
    // ——— Carácter ———
    {
      tipo: 'siente',
      titulo: 'Se tapan',
      intro: 'El mismo beat dos veces, al mismo volumen. Solo cambia el EQ de cada canal.',
      lados: [
        {
          etiqueta: 'Sin EQ',
          emociones: 'Amontonado: el bombo y la melodía se pierden',
          ejemplos: 'El 808 tapa el golpe del bombo y los acordes tapan la melodía.',
          sonido: beatMezcla({ ...TAPADO, etiqueta: 'Escuchar' }),
        },
        {
          etiqueta: 'Con EQ en cada canal',
          emociones: 'Cada sonido en su lugar',
          ejemplos: 'Un corte en el 808, un pasa-altos en el bombo y un hueco en los acordes.',
          sonido: beatMezcla({ ...TAPADO, etiqueta: 'Escuchar', efectos: CON_ESPACIO }),
        },
      ],
      nota: 'Nadie subió el volumen: solo se **hizo espacio**. Con audífonos se oye mucho mejor.',
    },

    {
      tipo: 'texto',
      titulo: 'Subir ancho, cortar angosto',
      parrafos: ['Las dos suben en **1 kHz**. Toca cada una:'],
      curvas: {
        fuente: acordesMezcla(),
        sinFiltro: 'Sin EQ',
        lista: [
          { nombre: 'Ancha · +3 dB', detalle: 'Suena a **color**: más presente, natural.', filtro: { modo: 'peaking', frecuencia: 1000, realce: 3, q: 0.7 } },
          { nombre: 'Angosta · +12 dB', detalle: 'Suena a **pitido**: una nota que sobresale.', filtro: { modo: 'peaking', frecuencia: 1000, realce: 12, q: 8 } },
        ],
      },
      nota: 'Los **realces**, anchos y de pocos dB. Los **cortes** sí pueden ser angostos (como al barrer en la P2.2).',
    },

    {
      tipo: 'efecto',
      titulo: 'Dale carácter',
      fuente: acordesMezcla(),
      efectos: [estanteria('highshelf', 3500, 0)],
      perillas: ['realce'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Una **estantería de agudos** en los acordes. Gira la ganancia y escucha cómo cambia su carácter.',
        zonas: [
          { nombre: 'Oscuro', clave: 'realce', hasta: -5 },
          { nombre: 'Natural', clave: 'realce', desde: -1, hasta: 1 },
          { nombre: 'Brillante', clave: 'realce', desde: 5 },
        ],
        tituloBien: '¡Eso es carácter!',
        mensaje: 'Una estantería no arregla nada: **elige** cómo suena. Oscuro para el fondo, brillante para el frente.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le hicieron?',
      rondas: [
        {
          pregunta: 'Primero el original (A) y luego con EQ (B). **¿Cómo quedó B?**',
          sonidos: [acordesMezcla({ etiqueta: 'A · Original' }), acordesMezcla({ etiqueta: 'B · Con EQ', efectos: [estanteria('highshelf', 4000, 9)] })].map((s) => ({ ...s, compases: 1 })),
          opciones: CARACTER,
          ordenFijo: true,
          correcta: 1,
          explicacion: '**Más brillante**: una estantería subió todo lo de arriba de 4 kHz.',
        },
        {
          pregunta: '¿Y ahora?',
          sonidos: [acordesMezcla({ etiqueta: 'A · Original' }), acordesMezcla({ etiqueta: 'B · Con EQ', efectos: [campana(900, -12, 0.7)] })].map((s) => ({ ...s, compases: 1 })),
          opciones: CARACTER,
          ordenFijo: true,
          correcta: 3,
          explicacion: '**Más hueco**: le cavaron los medios (900 Hz), como si le faltara el centro.',
        },
        {
          pregunta: '¿Y ahora?',
          sonidos: [acordesMezcla({ etiqueta: 'A · Original' }), acordesMezcla({ etiqueta: 'B · Con EQ', efectos: [campana(250, 7, 0.7)] })].map((s) => ({ ...s, compases: 1 })),
          opciones: CARACTER,
          ordenFijo: true,
          correcta: 0,
          explicacion: '**Más cálido**: un realce ancho en 250 Hz, abajo de los medios.',
        },
      ],
    },

    // ——— Espacio ———
    {
      tipo: 'texto',
      titulo: 'Dos sonidos en la misma banda',
      parrafos: ['Cada sonido vive en su **franja**. Toca uno: suena **solo** y en oro ves con quién choca.'],
      canales: { fuente: beatMezcla({ ...TAPADO, compases: 2 }) },
      nota: 'Donde dos franjas se enciman, el más fuerte **tapa** al otro. Eso se llama **enmascaramiento**.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Quién tapa a quién?',
      rondas: [
        {
          pregunta: 'En este beat algo no se oye bien. **¿Quién tapa a quién?**',
          sonidos: [una({ velMelodia: 0.75, etiqueta: 'Escuchar', efectos: { acordes: CON_ESPACIO.acordes } })],
          opciones: QUIEN,
          correcta: 0,
          explicacion: '**El 808 tapa al bombo**: el 808 sucio llena los graves y el golpe se pierde.',
        },
        {
          pregunta: '¿Y aquí?',
          sonidos: [una({ saturado: false, velMelodia: 0.3, velAcordes: 0.65, etiqueta: 'Escuchar', efectos: { '808': CON_ESPACIO['808'] } })],
          opciones: QUIEN,
          correcta: 1,
          explicacion: '**Los acordes tapan a la melodía**: los dos viven en los medios y la presencia.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'A cada quien su lugar',
      parrafos: [
        'El **808** manda en el **sub** (40–60 Hz). El **bombo**, en el **golpe** (~100 Hz) y el **clic** (3–5 kHz).',
        'El truco es el **corte complementario**: donde uno sube, el otro baja. Al 808 le quitas un poco en 100 Hz; al bombo, el sub.',
      ],
      sonidos: [
        beatMezcla({ melodia: false, etiqueta: 'Solo el bombo', solo: ['bombo'] }),
        beatMezcla({ melodia: false, etiqueta: 'Solo el 808', solo: ['808'] }),
        beatMezcla({ melodia: false, etiqueta: 'Juntos, sin EQ', solo: ['bombo', '808'] }),
        beatMezcla({ melodia: false, etiqueta: 'Juntos, con corte complementario', solo: ['bombo', '808'], efectos: { '808': CON_ESPACIO['808'], bombo: CON_ESPACIO.bombo } }),
      ],
    },

    {
      tipo: 'espacio',
      titulo: 'Hazle espacio al bombo',
      fuente: beatMezcla({ melodia: false }),
      canal: '808',
      contra: 'bombo',
      efecto: campana(100, 0, 1.3),
      perillas: ['frecuencia', 'realce'],
      rango: { frecuencia: [40, 400], realce: [-12, 6] },
      objetivo: {
        instruccion: 'El EQ va **solo en el canal del 808**. Baja la campana (arrastra el punto o gira las perillas) hasta que el oro se achique.',
        meta: { frecuencia: [80, 140], realce: [-6, -3] },
        pasado: { clave: 'realce', menor: -7, texto: 'El 808 se queda **delgado**. Con 3 a 6 dB basta.' },
        tituloBien: '¡Se oyen los dos!',
        mensaje: 'El bombo pega y el 808 conserva su sub. Ojo: el **bombo no cambió**: el EQ solo está en el canal del 808.',
      },
    },

    {
      tipo: 'espacio',
      titulo: 'El bombo deja el sub',
      fuente: beatMezcla({ melodia: false }),
      canal: 'bombo',
      contra: '808',
      efecto: pasaAltos(20),
      perillas: ['frecuencia'],
      rango: { frecuencia: [20, 300] },
      objetivo: {
        instruccion: 'Ahora al revés: un **pasa-altos suave** en el canal del **bombo**, para que el sub sea del 808. Súbelo poco a poco.',
        meta: { frecuencia: [35, 65] },
        pasado: { clave: 'frecuencia', mayor: 90, texto: 'Se llevó el **golpe** del bombo. Bájalo a 40–60 Hz.' },
        tituloBien: '¡El sub es del 808!',
        mensaje: 'El bombo se queda con su golpe y su clic; abajo de 50 Hz manda el 808.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Acordes contra la melodía',
      parrafos: [
        'Los acordes y la melodía viven en los **medios** y la **presencia**. Si los acordes están llenos, la melodía se esconde.',
        'Antes de subirle el volumen a la melodía, **hazle hueco**: pasa-altos a los acordes (ya lo viste) y un corte **ancho** en 2–4 kHz, donde ella brilla.',
      ],
      sonidos: [
        beatMezcla({ ...TAPADO, etiqueta: 'Solo la melodía', solo: ['melodia'] }),
        beatMezcla({ ...TAPADO, etiqueta: 'Con los acordes, sin EQ', solo: ['acordes', 'melodia'] }),
        beatMezcla({ ...TAPADO, etiqueta: 'Acordes con hueco en 3 kHz', solo: ['acordes', 'melodia'], efectos: { acordes: CON_ESPACIO.acordes } }),
      ],
    },

    {
      tipo: 'espacio',
      titulo: 'Hazle sitio a la melodía',
      fuente: beatMezcla(TAPADO),
      canal: 'acordes',
      contra: 'melodia',
      efecto: campana(800, 0, 0.8),
      perillas: ['frecuencia', 'realce'],
      rango: { frecuencia: [200, 10000], realce: [-12, 6] },
      objetivo: {
        instruccion: 'El EQ va en el canal de los **acordes**. Baja su **presencia** hasta que la melodía salga, **sin** tocarle el volumen.',
        meta: { frecuencia: [1800, 4500], realce: [-9, -3] },
        pasado: { clave: 'realce', menor: -10, texto: 'Los acordes se quedan **huecos**. Con 3 a 9 dB basta.' },
        tituloBien: '¡Ya se oye la melodía!',
        mensaje: 'Le hiciste **hueco** a la melodía en vez de subirla: la mezcla no se hizo más fuerte, se hizo más clara.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'EQ dinámico',
      parrafos: [
        'Un corte fijo en el 808 le quita 100 Hz **todo el tiempo**, aunque el bombo no esté sonando.',
        'Un **EQ dinámico** escucha al bombo y baja el 808 **solo cuando pega**; luego vuelve. Corta solo cuando hace falta.',
      ],
      sonidos: [
        beatMezcla({ melodia: false, etiqueta: 'Sin EQ' }),
        beatMezcla({ melodia: false, etiqueta: 'Estático: −6 dB siempre', efectos: { '808': [campana(100, -6, 1.3)] } }),
        beatMezcla({ melodia: false, etiqueta: 'Dinámico: baja con cada bombo', efectos: { '808': [{ ...campana(100, 0, 1.3), dinamico: { canal: 'bombo', rango: -9 } }] } }),
      ],
      nota: 'Es la misma idea del **sidechain** (lo verás en la P2.10), pero solo en una banda.',
    },

    // ——— Cierre ———
    {
      tipo: 'elegir',
      titulo: '¿Qué le hace falta?',
      rondas: [
        {
          pregunta: 'Escucha la mezcla. **¿Qué arreglo le hace falta?**',
          sonidos: [una({ velMelodia: 0.6, etiqueta: 'Escuchar', efectos: { acordes: CON_ESPACIO.acordes } })],
          opciones: FALTA,
          ordenFijo: true,
          correcta: 0,
          explicacion: '**Cortar al 808** en ~100 Hz: el golpe del bombo se pierde dentro del 808.',
        },
        {
          pregunta: '¿Y a esta?',
          sonidos: [una({ saturado: false, velMelodia: 0.6, acordesGraves: true, etiqueta: 'Escuchar', efectos: { '808': CON_ESPACIO['808'] } })],
          opciones: FALTA,
          ordenFijo: true,
          correcta: 1,
          explicacion: '**Pasa-altos a los acordes**: tienen graves que pelean con el 808 y lo enlodan todo.',
        },
        {
          pregunta: '¿Y a esta?',
          sonidos: [una({ velMelodia: 0.6, etiqueta: 'Escuchar', efectos: CON_ESPACIO })],
          opciones: FALTA,
          ordenFijo: true,
          correcta: 3,
          explicacion: '**Nada**: cada sonido ya tiene su lugar. Si no oyes un problema, no hace falta EQ.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        'En FL Studio, manda cada sonido a **su propio canal del Mixer** (el bombo, el 808, los acordes…) y pon el EQ en el **insert** de ese canal: así solo le afecta a él.',
        'En un **Pro-Q** puedes ver el espectro de **otro canal** encima del tuyo, te marca dónde **chocan** y cada banda puede ser **dinámica**. En el **Fruity Parametric EQ 2** haces lo mismo con campanas, mirando y escuchando.',
      ],
      nota: 'Si sabes qué sonido **manda** en cada banda, sabes hacer espacio con cualquier EQ.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: haz espacio en tu beat',
      minutos: 15,
      objetivo: 'Que el bombo, el 808 y lo de arriba se oigan sin subir el volumen de nada.',
      pasos: [
        'Abre un beat tuyo y manda el **bombo** y el **808** a canales distintos del Mixer.',
        'En el canal del 808, una campana en ~100 Hz: córtala **3–6 dB** donde pega el bombo.',
        'En el canal del bombo, un pasa-altos suave en **40–50 Hz** para dejarle el sub al 808.',
        'Pasa-altos a los acordes y, si tapan la melodía o la voz, un corte **ancho** en 2–4 kHz.',
        'Compara antes y después (bypass) **al mismo volumen**.',
      ],
      consejo: 'Escucha en audífonos y luego en el celular: si el bombo se oye en los dos, hiciste espacio.',
      reflexion: '¿Qué cambio se oyó más: el del 808, el del bombo o el de los acordes?',
    },
  ],
}
