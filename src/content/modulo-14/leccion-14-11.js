// Lección 14.11 (se ve como P2.11) — Modulación y efectos creativos. Cierra Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/QdWBKiWMLwvRaJuSkPf3Vq (con lo recomendado): lo que se mueve solo una y otra
// vez (LFO: trémolo, vibrato, filtro, autopan, flanger, chorus, phaser) y lo que pasa una sola vez (automatización, stutter,
// al revés). Trae: el efecto `modula`, los sonidos calculados (theory/cortes.js), la mano que no se cansa (L20), la copia
// (S15), «Dibuja la subida» (S16) y «Arma la transición» (S17). Fuera: el LFO de un sinte (Sound design), vocoder y autotune.
// Con ella se abre el nivel 7 del modo Espacio de Oído («¿Qué se mueve?»).
import { loopModula, modula } from '../../theory/modulacion.js'

const acorde = (etiqueta, forma, v) => loopModula('pad', { etiqueta, ...(forma ? { efecto: modula(forma, v) } : {}) })
const bajo = (etiqueta, v) => loopModula('bajo', { etiqueta, ...(v ? { efecto: modula('chorus', v) } : {}) })
const hecho = (etiqueta, v) => ({ etiqueta, bufer: { id: 'transicion', ...v } })
const espejo = (etiqueta, que) => ({ etiqueta, bufer: { id: 'espejo', que } })

const PERILLA = ['El volumen', 'El tono', 'El brillo']
const TRES = ['Chorus', 'Flanger', 'Phaser']
const HECHOS = ['Un filtro que se abre', 'Stutter', 'Un platillo al revés', 'Chorus']
/** Exagerados, para que se distingan también en la bocina del celular. */
const FUERTE = {
  chorus: modula('chorus', { velocidad: 1.1, profundidad: 0.75 }),
  flanger: modula('flanger', { velocidad: 0.25, profundidad: 1 }),
  phaser: modula('phaser', { velocidad: 0.5, profundidad: 1 }),
}
const cual = (forma) => loopModula('pad', { etiqueta: 'Escuchar', efecto: FUERTE[forma] })

export default {
  id: '14.11',
  modulo: 14,
  titulo: 'Modulación y efectos creativos',
  subtitulo: 'Que nada se quede quieto',
  minutos: 16,
  resumen: [
    'Un **LFO** gira una perilla por ti, una y otra vez: el volumen (**trémolo**), el tono (**vibrato**), el brillo o el lado.',
    'Una copia pegada al original que va y viene: a **1–6 ms** es **flanger**; a **10–30 ms**, **chorus**; más lejos, un eco.',
    'El **phaser** no lleva copia retrasada: abre huecos y los pasea.',
    'Ensancha de los **medios para arriba**. El grave, quieto.',
    'La **automatización** pasa **una vez**, donde tú digas: el filtro que se abre justo antes del beat.',
    '**Stutter** y sonidos **al revés** avisan que algo viene. Lo volteado termina **justo en el 1**.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: 'Quieto o vivo',
      parrafos: ['El mismo acorde, cuatro veces. Las notas **nunca cambian**.'],
      sonidos: [acorde('Quieto'), acorde('Con una copia que se mueve', 'chorus'), acorde('Con un filtro que barre', 'filtro'), acorde('De lado a lado', 'lado')],
      nota: 'A eso se le llama **modulación**: algo se mueve solo. El último se oye con **audífonos**.',
    },

    {
      tipo: 'texto',
      titulo: 'Una mano que no se cansa',
      parrafos: ['Un **LFO** es una onda tan lenta que no se oye: solo **gira una perilla**. Elige cuál.'],
      mano: true,
      nota: 'Volumen = **trémolo**. Tono = **vibrato**. Lado = **autopan**.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué se mueve?',
      rondas: [
        { pregunta: 'Escucha el acorde. **¿Qué está moviendo el LFO?**', sonidos: [acorde('Escuchar', 'tremolo', { velocidad: 5, profundidad: 0.9 })], opciones: PERILLA, ordenFijo: true, correcta: 0, explicacion: '**El volumen**: sube y baja, pero el acorde suena igual. Es un **trémolo**.' },
        { pregunta: 'Otro. **¿Y ahora?**', sonidos: [acorde('Escuchar', 'filtro', { velocidad: 1, profundidad: 1 })], opciones: PERILLA, ordenFijo: true, correcta: 2, explicacion: '**El brillo**: se tapa y se destapa. Es un **filtro** que se abre y se cierra.' },
        { pregunta: 'El último. **¿Qué se mueve?**', sonidos: [acorde('Escuchar', 'vibrato', { velocidad: 5, profundidad: 1 })], opciones: PERILLA, ordenFijo: true, correcta: 1, explicacion: '**El tono**: las notas tiemblan hacia arriba y hacia abajo. Es un **vibrato**.' },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'Flanger, chorus o eco',
      fuente: loopModula('pad'),
      canal: 'acordes',
      efectos: [modula('copia', { ms: 80, velocidad: 0.4, profundidad: 0.8 })],
      perillas: ['ms'],
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Una copia del acorde que **va y viene**. Arrástrala más cerca y más lejos.',
        zonas: [
          { nombre: 'Flanger', clave: 'ms', hasta: 6 },
          { nombre: 'Chorus', clave: 'ms', desde: 10, hasta: 30 },
          { nombre: 'Eco', clave: 'ms', desde: 60 },
        ],
        tituloBien: '¡Son lo mismo!',
        mensaje: 'Solo cambia **qué tan lejos** va la copia. Pegadísima se borra a ratos con el original: suena a **avión**. Un poco más lejos, a **varios tocando juntos**.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Ancho sin marear',
      fuente: loopModula('pad'),
      canal: 'acordes',
      efectos: [modula('chorus', { velocidad: 1.2, profundidad: 0 })],
      perillas: ['profundidad'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Sube la **profundidad** del chorus: cuánto viaja la copia.',
        zonas: [
          { nombre: 'Casi quieto', clave: 'profundidad', desde: 0.03, hasta: 0.2 },
          { nombre: 'Ancho', clave: 'profundidad', desde: 0.3, hasta: 0.6 },
          { nombre: 'Mareado', clave: 'profundidad', desde: 0.85 },
        ],
        tituloBien: '¡Quédate en medio!',
        mensaje: 'Cuando la copia corre mucho, también **se desafina**. Si se oye mareado, baja la profundidad **o** la velocidad.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Phaser: huecos que pasean',
      fuente: loopModula('pad'),
      canal: 'acordes',
      efectos: [modula('phaser', { velocidad: 1, profundidad: 0.9 })],
      perillas: ['velocidad'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El phaser borra **unas cuantas frecuencias** y mueve los huecos. Gira la **velocidad**.',
        zonas: [
          { nombre: 'Lento: respira', clave: 'velocidad', hasta: 0.4 },
          { nombre: 'Rápido: burbujea', clave: 'velocidad', desde: 3 },
        ],
        tituloBien: '¡Así pasean!',
        mensaje: 'Lento da movimiento a un acorde largo. Rápido ya es un efecto que se roba la atención.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál es?',
      rondas: [
        { pregunta: 'Escucha hasta el final. **¿Cuál es?**', sonidos: [cual('flanger')], opciones: TRES, ordenFijo: true, correcta: 1, modula: FUERTE.flanger, explicacion: '**Flanger**: muchos huecos muy juntos que barren como un **avión**.', pista: 'Fíjate en el barrido metálico.' },
        { pregunta: 'Otro. **¿Cuál es?**', sonidos: [cual('chorus')], opciones: TRES, ordenFijo: true, correcta: 0, modula: FUERTE.chorus, explicacion: '**Chorus**: suena a **varios a la vez**, un poquito desafinados. No hay barrido.', pista: '¿Barre, o suena a varios tocando?' },
        { pregunta: 'El último. **¿Cuál es?**', sonidos: [cual('phaser')], opciones: TRES, ordenFijo: true, correcta: 2, modula: FUERTE.phaser, explicacion: '**Phaser**: solo **tres huecos**. Barre también, pero más redondo y menos metálico.', pista: 'Barre, pero suave.' },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'Iguala el movimiento',
      fuente: loopModula('pad'),
      canal: 'acordes',
      efectos: [modula('phaser', { velocidad: 6, profundidad: 1 })],
      objetivo: {
        tipo: 'igualar',
        clave: 'velocidad',
        instruccion: 'Escucha el **Original** y gira hasta que se mueva **igual de rápido**.',
        direcciones: {
          velocidad: ['Te falta: el original va más rápido.', 'Te pasaste: el original va más lento.'],
          profundidad: ['Te falta: el original barre más.', 'Te pasaste: el original barre menos.'],
        },
        rondas: [
          { valor: 1, inicial: 6, explicacion: '**1 Hz** = una vuelta por segundo.', pista: 'Cuenta cuántas veces barre en un compás.' },
          { clave: 'profundidad', valor: 0.8, inicial: 0.1, instruccion: 'Misma velocidad. Ahora iguala la **Profundidad**: cuánto se mueve.', explicacion: '**80 %**: los huecos van de lo grave a lo agudo.', pista: 'Escucha hasta dónde llega el barrido.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'El grave, quieto',
      parrafos: ['Un 808 con chorus **entero** se tambalea y pierde fuerza. Prueba dejando fuera el grave.'],
      sonidos: [bajo('808 sin chorus'), bajo('Chorus en todo', { velocidad: 1, profundidad: 1 }), bajo('Chorus solo de 250 Hz para arriba', { velocidad: 1, profundidad: 1, graves: 250 })],
      nota: 'Ancho **arriba**, firme **abajo**. Vale para todo lo que ensancha.',
    },

    {
      tipo: 'subida',
      titulo: 'Dibuja la subida',
      instruccion: 'Dibuja con el dedo cómo **se abre el filtro** durante dos compases, para que el beat entre con fuerza.',
      avisos: {
        plana: ['No pasa nada.', 'El filtro se queda igual. Empieza abajo y termina arriba.'],
        abierta: ['Empezó ya abierto.', 'Si todo se oye desde el principio, no hay a dónde subir. Baja la izquierda.'],
        pronto: ['Se abrió muy pronto.', 'A la mitad ya no queda sorpresa. Guárdala para el final.'],
        corta: ['Le falta abrir.', 'Llega más arriba justo antes del beat.'],
      },
      tituloBien: '¡Eso es una subida!',
      explicacion: 'Casi cerrado al principio y abierto **justo antes del 1**. Esto pasa **una sola vez**: se llama **automatización**.',
    },

    {
      tipo: 'clasificar',
      titulo: '¿LFO o automatización?',
      cajas: [
        { id: 'lfo', nombre: 'LFO', detalle: 'Se repite solo' },
        { id: 'auto', nombre: 'Automatizar', detalle: 'Pasa una vez' },
      ],
      ayuda: 'Toca un ejemplo y luego su caja',
      rondas: [
        {
          pregunta: '¿Con qué harías cada cosa?',
          fichas: [
            { nombre: 'Un acorde que tiembla', caja: 'lfo' },
            { nombre: 'El filtro antes del drop', caja: 'auto' },
            { nombre: 'Un pad que ondea', caja: 'lfo' },
            { nombre: 'El final que se apaga', caja: 'auto' },
            { nombre: 'Un wobble de dubstep', caja: 'lfo' },
            { nombre: 'Eco en una sola palabra', caja: 'auto' },
          ],
          explicacion: 'Si se repite igual, **LFO**. Si pasa **en un momento** de la canción, **automatización**.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Stutter',
      parrafos: ['Se corta un pedacito y se repite muy rápido. Aquí, en el **último tiempo** antes del beat.'],
      sonidos: [hecho('Sin stutter', {}), hecho('×2', { stutter: 2 }), hecho('×4', { stutter: 4 }), hecho('×8', { stutter: 8 })],
      nota: 'Entre más corto el pedacito, **más tensión**. Con uno basta: si todo se corta, nada sorprende.',
    },

    {
      tipo: 'texto',
      titulo: 'Al revés',
      parrafos: ['Cada sonido suena **normal** y luego **volteado**: la cola va primero y crece hasta el golpe.'],
      sonidos: [espejo('Un platillo', 'platillo'), espejo('Una caja', 'caja'), espejo('El eco de una voz', 'voz')],
      nota: 'En la voz solo se voltean los **ecos**: llegan antes y **llaman** a la palabra.',
    },

    {
      tipo: 'transicion',
      titulo: 'Arma la transición',
      instruccion: 'Arrastra el **platillo al revés** para que termine **justo cuando entra el beat** y elige un **stutter**.',
      inicial: { fin: 4, stutter: 0 },
      avisos: {
        tarde: ['El golpe cayó después del beat.', 'El platillo sigue creciendo cuando el beat ya entró. Llévalo a la izquierda.'],
        hueco: ['Se acabó antes.', 'Queda un hueco entre el platillo y el beat. Llévalo a la derecha.'],
        sincorte: ['El platillo ya cae bien.', 'Falta cortar el último tiempo: elige un stutter.'],
      },
      tituloBien: '¡Cayó en el 1!',
      explicacion: 'El platillo crece **hasta** el 1 y el corte aprieta el último tiempo. El beat entra solo y se siente más grande.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le hicieron?',
      rondas: [
        { pregunta: 'Escucha lo que pasa **antes del beat**. **¿Qué le hicieron?**', sonidos: [hecho('Escuchar', { stutter: 8 })], opciones: HECHOS, ordenFijo: true, correcta: 1, explicacion: '**Stutter**: el último tiempo se repite en pedacitos.' },
        { pregunta: 'Otra. **¿Qué le hicieron?**', sonidos: [hecho('Escuchar', { reves: 0 })], opciones: HECHOS, ordenFijo: true, correcta: 2, explicacion: '**Un platillo al revés**: el soplido que crece hasta el 1.' },
        { pregunta: 'Otra más. **¿Y aquí?**', sonidos: [hecho('Escuchar', { chorus: true })], opciones: HECHOS, ordenFijo: true, correcta: 3, explicacion: '**Chorus**: los acordes suenan a varios a la vez, de principio a fin.', pista: 'No pasa nada especial antes del beat. Fíjate en los acordes.' },
        { pregunta: 'La última. **¿Qué le hicieron?**', sonidos: [hecho('Escuchar', { curva: [0.08, 0.1, 0.12, 0.14, 0.17, 0.2, 0.24, 0.28, 0.33, 0.39, 0.46, 0.54, 0.63, 0.74, 0.87, 1] })], opciones: HECHOS, ordenFijo: true, correcta: 0, explicacion: '**Un filtro que se abre**: los acordes empiezan tapados y se destapan justo antes del beat.' },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**Fruity Chorus**, **Fruity Flanger** y **Fruity Phaser**. En casi todos: **Rate** = velocidad, **Depth** = profundidad, **Feedback** y **Mix**.',
        '**Clips de automatización**: clic derecho en casi cualquier perilla y **Create automation clip**.',
        '**Al revés**: en el Sampler, el botón **Reverse** voltea el sample.',
        '**Gross Beat**: curvas de tiempo y de volumen que van con el tempo, para cortar y repetir.',
      ],
      nota: 'Un clip de automatización también puede repetirse como un **LFO**.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu transición',
      minutos: 15,
      objetivo: 'Que la parte fuerte de tu beat se sienta venir dos compases antes.',
      pasos: [
        'Escoge los **dos compases** antes de tu parte fuerte.',
        'Pon un **pasa-bajos** en los acordes. Clic derecho en su perilla de frecuencia, **Create automation clip**, y dibuja la subida.',
        'Carga un **platillo**, voltéalo y acomódalo para que **termine justo en el 1**.',
        'Corta el **último tiempo** y repite un pedacito, cada vez más corto.',
        'Escucha con y sin la transición. ¿El beat entra más grande?',
      ],
      consejo: 'Si no se siente, **quita** en vez de poner: deja el último tiempo sin bombo.',
      reflexion: '¿Qué ayudó más: el filtro, el platillo o el corte? ¿Qué quitarías?',
    },
  ],
}
