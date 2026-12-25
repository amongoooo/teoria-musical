// Lección 13.9 (se ve como P3.9) — Diseña tu 808.
// Propuesta aprobada: https://claude.ai/artifact/37WcT2QhGUFD1gUPwGvUbA («sí todo como recomiendas»: primero la lección con el nivel 11 de
// Timbre y la corrección de la P1.4, y luego la pestaña «Toque» del Sintetizador). Cuentas y sonidos en theory/ocho.js. Trae «El taller
// del 808» (S33) y «Las uniones» (S34). Fuera: afinar un sample de 808 (P3.12), la capa de ruido, el «reese» y el sidechain (P2.10).
import { ENTERO, SIN, con808, cuatroGolpes, loop808, nota808Sola } from '../../theory/ocho.js'

const LIMPIO = { semis: 14, t: 0.05, cola: 1.6, sucio: 0.08 }
const LARGO = { ...LIMPIO, cola: 2.6 }
const suena = (sonido, etiqueta = 'Escuchar', otra = {}, dura) => nota808Sola(con808(sonido, otra), { etiqueta, ...(dura ? { duracion: dura } : {}) })
const sin = (k) => ({ ...ENTERO, ...SIN[k] })

const PIEZA = ['El golpe', 'La cola', 'La suciedad']
const falta = (k) => ({ sonidos: [suena(ENTERO, 'Entero'), suena(sin(k), 'Le falta algo')], onda: con808(sin(k)), opciones: PIEZA, ordenFijo: true, pista: 'Compara el **principio** y el **final** de los dos.' })

/** Las tres ondas del paso 9, de redonda a casi cuadrada. */
const SUCIAS = [0, 0.5, 0.95].map((sucio) => con808({ ...LIMPIO, sucio }))
const cuanta = (orden, i) => {
  const ondas = orden.map((k) => SUCIAS[k])
  return { sonidos: [nota808Sola(ondas[i], { etiqueta: 'Escuchar' })], dibujos: ondas, opciones: orden.map((k) => ['Limpio', 'Sucio', 'Roto'][k]), correcta: i, onda: ondas[i] }
}

export default {
  id: '13.9',
  modulo: 13,
  titulo: 'Diseña tu 808',
  subtitulo: 'Golpe, cola, suciedad y glide',
  minutos: 15,
  resumen: [
    'Un 808 es una **onda redonda** con cuatro decisiones: golpe, cola, suciedad y glide.',
    'El **golpe** es la altura que cae. Si el beat ya tiene bombo, con poco basta.',
    'La **cola** se acaba con lo que termine primero: la nota o el decay.',
    'La **suciedad** va después del volumen: empieza sucio y termina limpio. Es lo que se oye en un celular.',
    'Más sucio también suena **más largo**: si tapa lo que sigue, acorta la cola.',
    'Dos notas **ligadas** se deslizan; si hay un hueco, vuelve a golpear.',
  ],
  pasos: [
    // --- Por piezas ---
    {
      tipo: 'taller',
      titulo: 'Quítale una pieza',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Apaga **una pieza a la vez** y oye qué se pierde. Mejor con audífonos.',
        sonido: ENTERO,
        frase: 'trap',
        piezas: true,
        zonas: [
          { nombre: 'Sin golpe', sin: 'golpe' },
          { nombre: 'Sin cola', sin: 'cola' },
          { nombre: 'Sin suciedad', sin: 'sucio' },
        ],
        tituloBien: '¡Tres piezas, tres trabajos!',
        mensaje: 'El **golpe** lo hace pegar, la **cola** lo hace cantar y la **suciedad** lo hace presente.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le quitaron?',
      rondas: [
        { pregunta: 'El segundo está incompleto. **¿Qué le falta?**', ...falta('cola'), correcta: 1, explicacion: '**La cola**: pega igual, pero se apaga enseguida. Se quedó en bombo.' },
        { pregunta: 'Otro. **¿Qué le falta?**', ...falta('sucio'), correcta: 2, explicacion: '**La suciedad**: pega y dura, pero suena redondo y se esconde.' },
        { pregunta: 'El último. **¿Qué le falta?**', ...falta('golpe'), correcta: 0, explicacion: '**El golpe**: entra directo en su nota. Es solo un bajo.' },
      ],
    },

    // --- El golpe ---
    {
      tipo: 'taller',
      titulo: 'Con bombo o sin bombo',
      objetivo: {
        tipo: 'explorar',
        instruccion: '**Con bombo**, baja el golpe. Luego quita el bombo y **súbelo**.',
        sonido: { ...ENTERO, semis: 18, sucio: 0.3 },
        frase: 'trap',
        mover: ['golpe'],
        bombo: true,
        zonas: [
          { nombre: 'Con bombo, poco', bombo: true, semis: [0, 12] },
          { nombre: 'Sin bombo, mucho', bombo: false, semis: [28, 48], t: [0.02, 0.14] },
        ],
        tituloBien: '¡Se reparten el trabajo!',
        mensaje: 'Dos golpes a la vez **se estorban**: si ya hay bombo, al 808 le basta con la cola. Si no hay, el 808 hace **los dos trabajos** y tiene que caer desde más arriba.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Siempre igual',
      parrafos: ['El mismo 808, cuatro veces. En uno la onda **arranca siempre en el mismo punto**; en el otro, donde caiga.'],
      sonidos: [cuatroGolpes(LIMPIO, [0, 0, 0, 0], 'Siempre igual'), cuatroGolpes(LIMPIO, [0.25, 0, 0.7, 0.12], 'Donde caiga')],
      nota: 'Si arranca a media vuelta, **truena**. Muchos sintes lo hacen al azar: para un 808, apágalo.',
    },

    // --- La cola ---
    {
      tipo: 'texto',
      titulo: '¿Quién corta: la nota o la cola?',
      parrafos: ['La nota que escribes tiene un largo. La **cola** tiene otro. Se acaba con lo que **termine primero**.'],
      sonidos: [suena(LARGO, 'Nota corta, cola larga', { dedo: 0.3 }, 0.3), suena({ ...LIMPIO, cola: 0.45 }, 'Nota larga, cola corta', {}, 1.6)],
      nota: 'En el primero mandas tú, desde el Piano roll. En el segundo, por más que alargues la nota, **ya no hay sonido**.',
    },

    {
      tipo: 'taller',
      titulo: 'La cola que no alcanza',
      objetivo: {
        tipo: 'arreglar',
        falla: 'alcanza',
        instruccion: 'Un solo 808 por compás y queda un **hueco**. Que la cola lo llene.',
        sonido: { ...ENTERO, semis: 20, sucio: 0.3, cola: 0.8 },
        solucion: { cola: 2.8 },
        frase: 'lento',
        mover: ['cola'],
        marca: 'el que sigue',
        avisos: { corta: ['Todavía queda un hueco.', 'Más cola: el punto, a la derecha.'] },
        tituloBien: '¡Ya no hay hueco!',
        tituloMal: 'Con casi 3 segundos llega.',
        explicacion: 'La cola depende del **tempo** y de cuántas notas hay. Pocas notas piden una cola larga.',
      },
    },

    // --- La suciedad ---
    {
      tipo: 'taller',
      titulo: 'Súbele a la suciedad',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Sube la suciedad poco a poco. Prueba cada una también en **Celular**.',
        sonido: { ...LIMPIO, sucio: 0.2 },
        frase: 'trap',
        mover: ['sucio'],
        bocina: true,
        zonas: [
          { nombre: 'Limpio', sucio: [0, 0.12] },
          { nombre: 'Tibio', sucio: [0.32, 0.55] },
          { nombre: 'Roto', sucio: [0.78, 1] },
        ],
        tituloBien: '¡Ahí aparece en el celular!',
        mensaje: 'La bocina del celular no puede con el grave. Lo que oyes son los **armónicos** que agrega la suciedad, como en la P2.9.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Empieza sucio, termina limpio',
      parrafos: ['La suciedad aplasta lo **fuerte** y deja pasar lo **suave**. Por eso importa si va después o antes del volumen.'],
      sonidos: [suena({ ...LARGO, sucio: 0.8 }, 'Después del volumen'), suena({ ...LARGO, sucio: 0.8 }, 'Antes del volumen', { sucioAntes: true })],
      nota: 'Después: raspa al golpear y la cola queda **redonda**. Antes: zumba **parejo** hasta el final.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuánta tiene?',
      rondas: [
        { pregunta: 'Mira qué tan **aplastada** está la onda. **¿Cuál suena?**', ...cuanta([1, 0, 2], 2), explicacion: 'Casi cuadrada durante medio segundo: **raspa** como una guitarra.', pista: '¿Suena **redondo** o **raspa**?' },
        { pregunta: 'Otro. **¿Cuál es?**', ...cuanta([2, 1, 0], 2), explicacion: 'Redonda de principio a fin: **solo la nota**.', pista: '¿Oyes algo **aparte** del grave?' },
        { pregunta: 'El último. **¿Cuál es?**', ...cuanta([0, 2, 1], 2), explicacion: 'Raspa un poco al golpear y **enseguida** queda redonda.', pista: 'Escucha solo el **principio** de la nota.' },
      ],
    },

    {
      tipo: 'taller',
      titulo: 'Más sucio, más largo',
      objetivo: {
        tipo: 'arreglar',
        falla: 'tapa',
        instruccion: 'Al ensuciarlo, la cola **tapa el bombo** que sigue. Arréglalo sin limpiarlo.',
        sonido: { ...ENTERO, sucio: 0.72, cola: 1.7 },
        solucion: { cola: 0.8, sucio: 0.72 },
        frase: 'encima',
        mover: ['cola', 'sucio'],
        marca: 'bombo',
        avisos: {
          larga: ['Todavía tapa al bombo.', 'Menos cola: el punto, a la izquierda.'],
          limpio: ['Así perdió el carácter.', 'Regrésale la **suciedad** y mueve la **cola**.'],
          bombo: ['Ahora es casi un bombo.', 'Te pasaste: dale un poco más de cola.'],
        },
        tituloBien: '¡Sucio y en su lugar!',
        tituloMal: 'Con 800 ms le deja lugar.',
        explicacion: 'Al ensuciar, **lo suave sube** y la cola parece crecer aunque no la hayas tocado. Se compensa con menos cola.',
      },
    },

    // --- Que se deslice ---
    {
      tipo: 'uniones',
      titulo: 'Ligado o separado',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Escúchalas **separadas**. Luego toca los círculos para **ligarlas**.',
        zonas: [{ nombre: 'Separadas' }, { nombre: 'Chicle', glide: 0.3 }, { nombre: 'Normal', glide: 0.12 }, { nombre: 'Casi nada', glide: 0.02 }],
        tituloBien: '¡Eso es el glide!',
        mensaje: 'Si una nota **toca a la siguiente**, la altura se desliza y no vuelve a golpear. Si hay un hueco, es un golpe nuevo.',
      },
    },

    {
      tipo: 'uniones',
      titulo: 'Escribe las uniones',
      objetivo: {
        tipo: 'escribir',
        instruccion: 'Escucha el **Original**: ¿cuáles se deslizan? Toca los círculos.',
        rondas: [
          { meta: [0, 1, 1], explicacion: 'El Do **vuelve a golpear**. De ahí baja a La y luego a Mi sin soltar la nota.' },
          { meta: [1, 0, 1], explicacion: 'De La **sube** a Do, luego un golpe nuevo, y al final **cae** a Mi.' },
        ],
      },
    },

    // --- El tuyo ---
    {
      tipo: 'taller',
      titulo: 'Iguala este 808',
      objetivo: {
        tipo: 'igualar',
        instruccion: 'Escucha el **Original** y mueve los **tres puntos** hasta que suenen igual.',
        frase: 'trap',
        rondas: [
          { sonido: { semis: 30, t: 0.06, cola: 0.5, sucio: 0.1 }, inicial: { semis: 8, t: 0.06, cola: 1.6, sucio: 0.1 }, explicacion: 'Corto y limpio, con mucho golpe: hace de **bombo**.' },
          { sonido: { semis: 24, t: 0.06, cola: 2, sucio: 0.75 }, inicial: { semis: 24, t: 0.06, cola: 0.7, sucio: 0.25 }, explicacion: 'Largo y sucio: llena **solo** toda la parte de abajo.' },
        ],
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Limpio y largo', emociones: 'Íntimo, hondo, de madrugada', ejemplos: 'Un verso casi hablado: la voz va encima y nada le estorba', sonido: loop808('lento', con808({ semis: 12, t: 0.05, cola: 2.8, sucio: 0.1 }), { etiqueta: 'Escuchar' }) },
        { etiqueta: 'Sucio y con golpe', emociones: 'Amenaza, fiesta, coche con el bajo a todo', ejemplos: 'Un coro que entra a empujones', sonido: loop808('trap', con808({ semis: 34, t: 0.07, cola: 1, sucio: 0.8 }), { etiqueta: 'Escuchar' }) },
      ],
      nota: 'Canta lo mismo encima de cada uno. **¿Cuál te hace bajar la voz?**',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**3x Osc**: el primer oscilador en seno y los otros dos en silencio. En los ajustes del canal están la envolvente de **volumen** (la cola) y la de **Pitch** (el golpe).',
        'La suciedad es un efecto en el Mixer: **Fruity Fast Dist** o **Fruity Soft Clipper**. Para el glide, en el mismo canal prende **Mono** y sube **SLIDE**; luego **encima** dos notas en el Piano roll.',
        '**Serum 2**: igual, con un seno. **Mono** y un poco de glide, y **Rand** en cero para que arranque siempre en el mismo punto.',
      ],
      sonidos: [loop808('trap', con808(ENTERO), { etiqueta: 'Escuchar el tuyo' })],
      nota: 'Las notas **Slide** de la P1.4 solo sirven en los instrumentos de FL. En Serum se hace encimando notas.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu propio 808',
      minutos: 15,
      objetivo: 'Construir un 808 desde un seno, sin usar un sample, y guardarlo con tu nombre.',
      pasos: [
        'Abre **3x Osc**: el primer oscilador en **seno** y los otros dos en silencio.',
        'En los ajustes del canal, la envolvente de **volumen**: sin ataque, decay largo y sustain en cero.',
        'En la de **Pitch**: un decay muy corto y un poco de **AMT**. Ese es el golpe.',
        'En el Mixer, ponle **Fruity Fast Dist** y baja la salida hasta que suene **igual de fuerte** que sin él.',
        'Prende **Mono**, sube **SLIDE** y escribe **4 compases** donde dos notas **se encimen**.',
        'Guárdalo como **preset** con tu nombre.',
      ],
      consejo: 'Escúchalo en el celular. Si desaparece, sube la suciedad antes que el volumen.',
      reflexion: '¿Tu beat lleva bombo aparte? Si sí, ¿qué pasa cuando le quitas casi todo el golpe al 808?',
    },
  ],
}
