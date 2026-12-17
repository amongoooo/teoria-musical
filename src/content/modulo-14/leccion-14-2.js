// Lección 14.2 (se ve como P2.2) — EQ: quitar lo que sobra. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/724T3ChfD1KW6sncAhjj2P («Sí, hazla»). Las frecuencias por su nombre
// (MAPA DE BANDAS: Sub · Graves · Barro · Medios · Presencia · Aire), los tipos de filtro (curvas que suenan), el
// pasa-altos, la Q, BARRER para encontrar lo feo (S5 «Barrer y cortar»: paso `efecto` con objetivo `encontrar`), el barro
// y el diagnóstico (con barro, chillón, apagado, delgado). Se enseña el concepto, no una marca. Al terminarla se abre la
// práctica FRECUENCIAS en Entrenar › Oído (modoFrecuencias de theory/oido.js).
// Límite: el efecto va sobre todo lo que suena, así que cada paso usa un solo «canal» (solo acordes o el beat entero).
import { BANDA, BEAT, efectosBanda } from '../../theory/frecuencias.js'
import { con808 } from '../../theory/rack.js'

const AM = ['A2', 'E3', 'A3', 'C4', 'E4']
const F = ['F2', 'C3', 'F3', 'A3', 'C4']

/** Los ACORDES de la lección: La menor y Fa, en registro medio-grave (donde vive el barro). Solo piano: un canal. */
const acordes = (etiqueta, efectos, { vueltas = 2 } = {}) => ({
  ...con808(null, [], {
    bpm: 90,
    vueltas,
    velocidadAcordes: 0.5,
    acordes: [
      { notas: AM, paso: 0, pasos: 8 },
      { notas: F, paso: 8, pasos: 8 },
    ],
  }),
  ...(etiqueta ? { etiqueta } : {}),
  ...(efectos ? { efectos } : {}),
})
const ACORDES = acordes()

/** Los mismos acordes una octava abajo: para el pasa-altos (hay graves que quitar). */
const GRAVES = (etiqueta, efectos) => ({
  ...con808(null, [], {
    bpm: 90,
    vueltas: 2,
    velocidadAcordes: 0.5,
    acordes: [
      { notas: ['A1', 'A2', 'E3', 'A3', 'C4'], paso: 0, pasos: 8 },
      { notas: ['F1', 'F2', 'C3', 'F3', 'A3'], paso: 8, pasos: 8 },
    ],
  }),
  ...(etiqueta ? { etiqueta } : {}),
  ...(efectos ? { efectos } : {}),
})

/** El beat entero (trap + 808 + acorde) con una sola vuelta, para las preguntas. */
const beat = (etiqueta, efectos) => ({ ...BEAT, compases: 1, ...(etiqueta ? { etiqueta } : {}), ...(efectos ? { efectos } : {}) })

const campana = (frecuencia, realce, q = 1) => ({ tipo: 'filtro', modo: 'peaking', frecuencia, realce, q })
const pasaAltos = (frecuencia) => ({ tipo: 'filtro', modo: 'highpass', frecuencia })
const pasaBajos = (frecuencia) => ({ tipo: 'filtro', modo: 'lowpass', frecuencia })

/** Con barro: +8 dB anchos en 300 Hz. Limpio: −4 dB en 300 Hz y un pasa-altos en 90. */
const CON_BARRO = [campana(300, 8, 0.8)]
const LIMPIO = [pasaAltos(90), campana(300, -4, 1)]

const BANDAS_SOLAS = ['Graves', 'Medios', 'Aire']
const DIAGNOSTICO = ['Con barro', 'Chillón', 'Apagado', 'Delgado']

export default {
  id: '14.2',
  modulo: 14,
  titulo: 'EQ: quitar lo que sobra',
  subtitulo: 'Las bandas, los filtros, la Q y barrer',
  minutos: 14,
  resumen: [
    'Las bandas por su nombre: **Sub** (20–60 Hz), **Graves** (60–200), **Barro** (200–500), **Medios** (500–2k), **Presencia** (2–6k) y **Aire** (6–20k).',
    'Los filtros: **pasa-altos** (quita graves), **pasa-bajos** (quita agudos), **campana** (sube o baja una zona) y **estantería** (todo lo que queda arriba o abajo).',
    'La **Q** es el ancho: ancha = color, angosta = cirugía. Los cortes, angostos; los realces, anchos y poquitos.',
    '**Barrer**: sube una campana angosta, muévela hasta que algo chille y **córtalo** ahí.',
    'El **barro** (200–500 Hz) se junta en todos los sonidos: un corte ancho de 3–5 dB deja sitio. **Corta antes de subir**, siempre al mismo volumen.',
  ],
  pasos: [
    {
      tipo: 'siente',
      titulo: 'Lo que sobra',
      intro: 'Los mismos acordes dos veces. Solo cambia el EQ.',
      lados: [
        {
          etiqueta: 'Con barro',
          emociones: 'Turbio, tapado, como con cobija',
          ejemplos: 'Le sobran frecuencias en 200–500 Hz.',
          sonido: acordes('Escuchar', CON_BARRO),
        },
        {
          etiqueta: 'Limpio',
          emociones: 'Claro, con espacio alrededor',
          ejemplos: 'Le quitaron los graves que no usa y un poco de barro.',
          sonido: acordes('Escuchar', LIMPIO),
        },
      ],
      nota: 'Limpiar no es subir lo bonito: es **quitar lo que estorba**. Para eso sirve un **EQ** (ecualizador).',
    },

    {
      tipo: 'texto',
      titulo: 'El mapa de las bandas',
      parrafos: [
        'Del grave al agudo, los productores le ponen **nombre** a cada zona. Toca una y suena **sola**: el resto se apaga.',
      ],
      bandas: { fuente: beat() },
      nota: 'En la bocina del celular casi no se oye el **Sub**: para los graves, mejor con audífonos.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué banda suena sola?',
      rondas: [
        {
          pregunta: 'El beat pasado por **una sola banda**. ¿Cuál?',
          sonidos: [beat('Escuchar', efectosBanda(BANDA.aire))],
          opciones: BANDAS_SOLAS,
          ordenFijo: true,
          correcta: 2,
          explicacion: '**Aire**: solo quedan los hi-hats y el brillo, sin cuerpo.',
        },
        {
          pregunta: '¿Y aquí?',
          sonidos: [beat('Escuchar', efectosBanda(BANDA.graves))],
          opciones: BANDAS_SOLAS,
          ordenFijo: true,
          correcta: 0,
          explicacion: '**Graves**: el 808 y el bombo, como desde el otro cuarto.',
        },
        {
          pregunta: '¿Y aquí?',
          sonidos: [beat('Escuchar', efectosBanda(BANDA.medios))],
          opciones: BANDAS_SOLAS,
          ordenFijo: true,
          correcta: 1,
          explicacion: '**Medios**: el acorde y la palmada, como por teléfono.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Los tipos de filtro',
      parrafos: ['Un EQ es un juego de **filtros**. Cuatro formas, en cualquier plugin. Toca cada una:'],
      curvas: {
        fuente: beat(),
        sinFiltro: 'Sin EQ',
        lista: [
          { nombre: 'Pasa-altos', detalle: 'Deja pasar lo **agudo**: quita graves.', filtro: { modo: 'highpass', frecuencia: 400 } },
          { nombre: 'Pasa-bajos', detalle: 'Deja pasar lo **grave**: quita agudos.', filtro: { modo: 'lowpass', frecuencia: 1200 } },
          { nombre: 'Campana', detalle: 'Sube o baja **una zona**.', filtro: { modo: 'peaking', frecuencia: 1000, realce: 9, q: 1 } },
          { nombre: 'Estantería', detalle: 'Sube o baja **todo** de ahí para arriba (o abajo).', filtro: { modo: 'highshelf', frecuencia: 4000, realce: 9 } },
        ],
      },
      nota: 'En inglés: *high-pass* (o *low cut*), *low-pass* (o *high cut*), *bell* y *shelf*.',
    },

    {
      tipo: 'efecto',
      titulo: 'El pasa-altos',
      fuente: GRAVES(),
      efectos: [pasaAltos(80)],
      perillas: ['frecuencia'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Acordes con **mucho grave**. Sube el **pasa-altos** (gira o arrastra la curva) hasta que se adelgacen.',
        zonas: [
          { nombre: 'Aún con cuerpo', clave: 'frecuencia', hasta: 150 },
          { nombre: 'Ya se adelgaza', clave: 'frecuencia', desde: 450 },
          { nombre: 'Sin efecto', ab: 'sin' },
        ],
        tituloBien: '¡Ahí está el límite!',
        mensaje: 'El truco: súbelo hasta que **se note** y luego bájalo un poco. Así quitas lo que no usa sin dejarlo delgado.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Dónde lo cortarías?',
      rondas: [
        {
          pregunta: 'El pasa-altos de los acordes en **80** (A), **200** (B) y **800 Hz** (C). **¿Cuál deja sitio al 808 sin dejarlos delgados?**',
          sonidos: [GRAVES(null, [pasaAltos(80)]), GRAVES(null, [pasaAltos(200)]), GRAVES(null, [pasaAltos(800)])].map((s) => ({ ...s, compases: 1 })),
          correcta: 1,
          explicacion: '**B, en 200 Hz**: se van los graves que chocarían con el 808 y el acorde sigue lleno. En 80 casi no cambia; en 800 suena a radio.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'La Q: ancho o angosto',
      parrafos: [
        'La **Q** es el **ancho** de una campana. Q baja = ancha: cambia el **color** de todo el sonido. Q alta = angosta: toca **una sola** frecuencia, como un bisturí.',
      ],
      curvas: {
        fuente: acordes(),
        lista: [
          { nombre: 'Ancha · Q 0,7', detalle: 'Un color suave.', filtro: { modo: 'peaking', frecuencia: 1000, realce: 9, q: 0.7 } },
          { nombre: 'Angosta · Q 8', detalle: 'Un pitido.', filtro: { modo: 'peaking', frecuencia: 1000, realce: 9, q: 8 } },
        ],
      },
      nota: 'Las dos suben **+9 dB en 1 kHz**. Lo único distinto es la Q.',
    },

    {
      tipo: 'efecto',
      titulo: 'Gira la Q',
      fuente: ACORDES,
      efectos: [campana(1000, 9, 1)],
      perillas: ['q'],
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Una campana de **+9 dB**. Gira la **Q** y mira cómo la curva se abre y se cierra.',
        zonas: [
          { nombre: 'Ancha', clave: 'q', hasta: 0.8 },
          { nombre: 'Angosta', clave: 'q', desde: 6 },
        ],
        tituloBien: '¡Eso es la Q!',
        mensaje: 'Ancha suena a **color**; angosta, a una **nota** que sobresale.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Barrer para encontrar lo feo',
      parrafos: [
        'A veces un sonido tiene una frecuencia que **chilla** o retumba (una *resonancia*). ¿Cómo la encuentras?',
        '**Barrer**: sube una campana **angosta** (mucha ganancia, Q alta) y muévela despacio de lado a lado. Donde algo salte y suene horrible, **ahí está**.',
        'Ya que la encontraste, **bájala** ahí: el realce se vuelve corte.',
      ],
      nota: 'Mientras barres suena feo **a propósito**. No dejes la campana subida.',
    },

    {
      tipo: 'efecto',
      titulo: 'Encuentra el pitido',
      fuente: ACORDES,
      // La resonancia escondida (se elige una al abrir el paso) y la campana que se barre.
      efectos: [campana(1600, 11, 9), campana(250, 10, 6)],
      efecto: 1,
      perillas: ['frecuencia', 'realce'],
      objetivo: {
        tipo: 'encontrar',
        resonancia: [1000, 1600, 2500],
        instruccion: 'En estos acordes se escondió una frecuencia que **chilla**. Con la campana **subida**, barre (gira o arrastra la curva) hasta que salte; luego **baja la ganancia** ahí.',
        tituloBien: '¡Limpio!',
        mensaje: 'Eso es **barrer y cortar**. En una mezcla real, con 3–6 dB suele bastar.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'El barro',
      parrafos: [
        'Entre **200 y 500 Hz** casi todos los sonidos tienen algo: el piano, la guitarra, la voz, el 808. Al juntarse, se vuelve **barro**.',
        'Un corte **ancho** de 3–5 dB ahí, en los sonidos que no lo necesitan, deja sitio al 808 y a la voz.',
      ],
      sonidos: [acordes('Con barro', CON_BARRO), acordes('Sin tocar'), acordes('Corte de −4 dB en 300 Hz', [campana(300, -4, 1)])],
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le pasa?',
      rondas: [
        {
          pregunta: 'El beat con un EQ mal puesto. **¿Qué le pasa?**',
          sonidos: [beat('Escuchar', [campana(300, 10, 0.8)])],
          opciones: DIAGNOSTICO,
          ordenFijo: true,
          correcta: 0,
          explicacion: '**Con barro**: le sobra en 200–500 Hz; suena tapado.',
        },
        {
          pregunta: '¿Y aquí?',
          sonidos: [beat('Escuchar', [pasaBajos(1500)])],
          opciones: DIAGNOSTICO,
          ordenFijo: true,
          correcta: 2,
          explicacion: '**Apagado**: un pasa-bajos le quitó el brillo y el aire.',
        },
        {
          pregunta: '¿Y aquí?',
          sonidos: [beat('Escuchar', [campana(3500, 12, 1)])],
          opciones: DIAGNOSTICO,
          ordenFijo: true,
          correcta: 1,
          explicacion: '**Chillón**: le sobra presencia (2–6 kHz); cansa al oído.',
        },
        {
          pregunta: '¿Y aquí?',
          sonidos: [beat('Escuchar', [pasaAltos(500)])],
          opciones: DIAGNOSTICO,
          ordenFijo: true,
          correcta: 3,
          explicacion: '**Delgado**: un pasa-altos muy alto se llevó el 808 y el cuerpo.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Corta antes de subir',
      parrafos: [
        '**Primero quita**, luego sube poco. Casi siempre suena mejor quitar lo que tapa que subir lo que quieres oír.',
        'Los **cortes**, angostos y precisos. Los **realces**, anchos y de pocos dB.',
        'El **analizador** del EQ ayuda a ver, pero decide el **oído**. Y compara siempre **al mismo volumen** (lo de la P2.1).',
      ],
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        'Todos los EQ paramétricos tienen lo mismo: **bandas** con frecuencia, ganancia y Q, y el **tipo** de cada una (campana, estantería, pasa-altos…).',
        'En el **Fruity Parametric EQ 2** de FL, cada banda es un puntito numerado: arrastra para la frecuencia y la ganancia, y la rueda del mouse cambia la Q. En un **Pro-Q**, doble clic crea una banda y muchas traen **solo** de banda (escuchar solo esa zona): ideal para barrer.',
        'Un **SSL E-Channel** o un EQ de consola tiene menos bandas y perillas fijas: misma idea, más color.',
      ],
      nota: 'Si sabes qué hacen **frecuencia, ganancia y Q**, sabes usar cualquier EQ.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: limpia un beat tuyo',
      minutos: 15,
      objetivo: 'Usar el pasa-altos y barrer en un beat de verdad, comparando al mismo volumen.',
      pasos: [
        'Abre un beat tuyo y pon un EQ en cada canal (en FL, el **Fruity Parametric EQ 2** o el que uses).',
        'Pasa-altos a todo lo que **no** sea bombo, 808 o bajo: súbelo hasta que se adelgace y bájalo un poco. Escúchalo solo y luego con todo.',
        'En un sonido que te moleste, **barre** con una campana angosta y corta la resonancia **3–6 dB**.',
        'Si los acordes y el 808 se tapan, prueba un corte **ancho** de 3 dB en el barro (200–500 Hz) de los acordes.',
        'Compara antes y después (bypass) **al mismo volumen**.',
      ],
      consejo: 'Si no oyes la diferencia al cortar, quizá no hacía falta: el EQ no es obligatorio.',
      reflexion: '¿Dónde se oyó más el cambio: en el bombo, en la voz o en el aire?',
    },
  ],
}
