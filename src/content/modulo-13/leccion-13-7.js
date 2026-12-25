// Lección 13.7 (se ve como P3.7) — Wavetables.
// Propuesta aprobada: https://claude.ai/artifact/XK2fZndUGUpEKwv4dDHFYt («sí, como recomiendas»: primero la lección con el nivel 9 de
// Timbre y luego las tablas del Sintetizador). Cuentas y sonidos en theory/tabla.js. Trae «La tabla» (L27), «El viaje» (S28), «Escribe lo
// que dice» (S29) y «Ordena las hojas» (S30). Fuera: cargar tablas o audio propios, los modos de warp y la FM (P3.8).
import { conCamino } from '../../theory/mueve.js'
import { conTabla, conVaiven, conViaje, loopTabla } from '../../theory/tabla.js'

const suena = (onda, frase = 'quieta', etiqueta = 'Escuchar') => loopTabla(frase, onda, { etiqueta })
/** Una hoja quieta de una tabla. */
const en = (hojas, pos) => conTabla(hojas, pos)
const dibujo = (ondas, correcta) => ({ sonidos: [suena(ondas[correcta])], dibujos: ondas, correcta, onda: ondas[correcta] })

const APAGA = conCamino({ a: 0.01, d: 2.6, s: 0, r: 0.1, cant: 5 }, { corte: 300, reso: 0.1, pend: 12 })
const HUECA = conViaje(['sierra', 'cuadrada'], { de: 0, a: 1, t: 2.6 })

export default {
  id: '13.7',
  modulo: 13,
  titulo: 'Wavetables',
  subtitulo: 'Una onda que son muchas',
  minutos: 15,
  resumen: [
    'Una **wavetable** es un montón de ondas en fila. La **posición** dice en cuál vas.',
    'El filtro solo **quita** armónicos. La tabla **cambia la receta** completa.',
    'Una **envolvente** pasa las hojas una vez por nota. Un **LFO** las pasa sin parar.',
    'No hace falta recorrerla entera: casi siempre basta **un pedacito**.',
    'Las **vocales** son montañas de armónicos. Una tabla que pasa por ellas parece hablar.',
    'El **orden** de las hojas cuenta la historia: si el brillo sube poco a poco, el sonido se abre.',
  ],
  pasos: [
    // --- Una onda que son muchas ---
    {
      tipo: 'texto',
      titulo: 'Una foto o una película',
      parrafos: ['La misma nota, tres veces. Hasta ahora cada onda era **una foto**; la última es **una película**.'],
      sonidos: [
        suena(en(['sierra', 'cuadrada'], 0), 'quieta', 'Una sierra, quieta'),
        suena(conCamino({ a: 1.8, d: 1, s: 0, r: 0.1, cant: 4.5 }), 'quieta', 'La sierra y un filtro'),
        suena(conVaiven('voz', { de: 0, a: 1, hz: 0.25 }), 'quieta', 'Una wavetable'),
      ],
      nota: 'Una **wavetable** es un montón de ondas en fila, como un folioscopio. Al pasar las hojas, el sonido cambia de cara **sin cambiar de nota**.',
    },

    {
      tipo: 'tabla',
      titulo: 'Hojea la tabla',
      objetivo: {
        tipo: 'hojear',
        instruccion: 'Arrastra hacia arriba para pasar las hojas. Encuentra estas tres.',
        hojas: 'basica',
        pos: 0.25,
        zonas: [
          { nombre: 'Seno', pos: [0, 0.06] },
          { nombre: 'Cuadrada', pos: [0.6, 0.73] },
          { nombre: 'Sierra', pos: [0.94, 1] },
        ],
        tituloBien: '¡Eso es la posición!',
        mensaje: 'Una sola perilla cambia **toda la receta** de armónicos. En los sintes suele llamarse **WT Pos**.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿En qué hoja va?',
      rondas: [
        { pregunta: 'La tabla está parada. **¿En cuál de estas ondas?**', ...dibujo([en('basica', 0), en('basica', 2 / 3), en('basica', 1)], 1), opciones: ['Seno', 'Cuadrada', 'Sierra'], explicacion: '**Cuadrada**: hueca, solo con armónicos impares.', pista: '¿Es redonda, **hueca** o llena?' },
        { pregunta: 'Otra tabla: pulsos cada vez más angostos. **¿Dónde está parada?**', ...dibujo([en('pulso', 0), en('pulso', 0.5), en('pulso', 1)], 2), opciones: ['En el ancho', 'A la mitad', 'En el más angosto'], explicacion: 'Entre más **angosto**, más nasal y con menos cuerpo.', pista: '¿Tiene **cuerpo** o suena delgadita?' },
        { pregunta: 'En esta tabla sube un solo armónico. **¿Hasta dónde llegó?**', ...dibujo([en('escalera', 0.2), en('escalera', 0.6), en('escalera', 1)], 1), opciones: ['Al armónico 2', 'Al armónico 4', 'Al armónico 8'], explicacion: 'El **4** suena dos octavas arriba de la nota. En el dibujo son **cuatro** crestas por vuelta.', pista: 'Escucha el **silbido** que va encima. ¿Está cerca de la nota o muy arriba?' },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Filtro o tabla?',
      rondas: [
        { pregunta: 'Empieza en una sierra y cambia. **¿Quién lo hizo?**', sonidos: [suena(HUECA)], opciones: ['Un filtro que se cierra', 'Una tabla'], correcta: 1, onda: HUECA, explicacion: '**La tabla.** Terminó **hueca**, pero sigue brillante: es otra onda, no la misma con menos agudos.' },
        { pregunta: 'La misma sierra. Ahora, **¿quién?**', sonidos: [suena(APAGA)], opciones: ['Un filtro que se cierra', 'Una tabla'], correcta: 0, onda: APAGA, explicacion: '**El filtro.** Se fue quedando **sin brillo**. El filtro solo puede quitar.' },
      ],
    },

    {
      tipo: 'tabla',
      titulo: 'Entre hoja y hoja',
      objetivo: {
        tipo: 'saltos',
        instruccion: 'El mismo recorrido, **a saltos** y **suave**. Escucha los dos.',
        hojas: 'escalera',
        frase: 'quieta',
        tituloBien: '¡Escalera o rampa!',
        mensaje: 'A saltos se oyen **escalones**. Suave, una hoja **se funde** con la que sigue. Las dos sirven: una suena a máquina, la otra a algo vivo.',
      },
    },

    // --- Quién pasa las hojas ---
    {
      tipo: 'tabla',
      titulo: 'De aquí hasta allá',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Mueve **dónde empieza** cada nota y **a dónde llega**. Encuentra estos tres viajes.',
        hojas: 'basica',
        frase: 'notas',
        viaje: { de: 0.3, a: 0.55, t: 0.9 },
        zonas: [
          { nombre: 'Despierta', sube: [0.55, 1] },
          { nombre: 'Se apaga', sube: [-1, -0.55] },
          { nombre: 'Apenas se mueve', sube: [0.05, 0.2] },
        ],
        tituloBien: '¡Tres viajes con la misma tabla!',
        mensaje: 'Esto lo hace una **envolvente**, como la que movía el filtro en la P3.5. Hacia lo brillante, **despierta**; hacia el seno, **se apaga**.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Quién la mueve?',
      rondas: [
        { pregunta: 'Notas largas con una tabla. **¿Quién pasa las hojas?**', sonidos: [suena(conVaiven('voz', { de: 0, a: 0.5, hz: 3 }), 'dos')], opciones: ['Nadie', 'Una envolvente', 'Un LFO'], correcta: 2, onda: conVaiven('voz', { de: 0, a: 0.5, hz: 3 }), explicacion: '**Un LFO**: va y viene sin parar mientras la nota sigue.', pista: '¿Cambia **una vez** o **muchas**?' },
        { pregunta: 'Otra. **¿Quién?**', sonidos: [suena(conViaje('voz', { de: 1, a: 0, t: 0.9 }), 'dos')], opciones: ['Nadie', 'Una envolvente', 'Un LFO'], correcta: 1, onda: conViaje('voz', { de: 1, a: 0, t: 0.9 }), explicacion: '**Una envolvente**: hace el mismo viaje **una vez por nota**.', pista: '¿Qué pasa cuando **empieza** cada nota?' },
        { pregunta: 'La última. **¿Quién?**', sonidos: [suena(en('voz', 0.5), 'dos')], opciones: ['Nadie', 'Una envolvente', 'Un LFO'], correcta: 0, onda: en('voz', 0.5), explicacion: '**Nadie.** Una tabla quieta es **una foto**: suena igual que cualquier otra onda.', pista: 'Escucha si el timbre **cambia** en algún momento.' },
      ],
    },

    {
      tipo: 'tabla',
      titulo: 'El pluck que no se apaga',
      objetivo: {
        tipo: 'arreglar',
        falla: 'pluck',
        instruccion: 'Una cuerda empieza **brillante** y se vuelve suave **rápido**. Esta no cambia: arréglala.',
        hojas: 'basica',
        frase: 'pluck',
        viaje: { de: 1, a: 1, t: 1.6 },
        solucion: { de: 1, a: 0, t: 0.4 },
        avisos: {
          quieto: ['La nota no viaja.', 'Los dos puntos están casi en la misma hoja. **Sepáralos**.'],
          reves: ['Va al revés.', 'Empieza suave y se hace brillante. Cambia los puntos de lugar.'],
          opaco: ['Empieza muy suave.', 'El golpe de la cuerda es lo más **brillante**: sube el punto donde **empieza**.'],
          brillante: ['Termina muy brillante.', 'Baja el punto de **llegada** hacia el seno.'],
          lento: ['Va muy lento.', 'Las notas se acaban antes de llegar. Baja **Tarda**.'],
        },
        tituloBien: '¡Suena a cuerda!',
        tituloMal: 'De la sierra al seno, y rápido.',
        explicacion: 'En una cuerda de verdad los agudos **se mueren primero**. La tabla lo imita sin usar un filtro.',
      },
    },

    {
      tipo: 'tabla',
      titulo: 'El pad nervioso',
      objetivo: {
        tipo: 'arreglar',
        falla: 'pad',
        instruccion: 'Este pad recorre **toda** la tabla en cada tiempo. Que se mueva **lento** y use **solo un pedacito**.',
        hojas: 'pulso',
        frase: 'pad',
        viaje: { de: 0, a: 1, hz: 1.33 },
        solucion: { de: 0.1, a: 0.4, hz: 0.35 },
        avisos: {
          todo: ['Todavía recorre demasiado.', 'Acerca los dos puntos: con **menos de la mitad** de la tabla alcanza.'],
          quieto: ['Ahora casi no se mueve.', 'Sepáralos un poquito.'],
          rapido: ['Ya usa un pedacito.', 'Pero sigue con prisa. Baja la **Velocidad**.'],
        },
        tituloBien: '¡Ahora respira!',
        tituloMal: 'Un pedacito, y muy lento.',
        explicacion: 'Un pad se queda **atrás** de la canción. Si se nota cómo se mueve, distrae.',
      },
    },

    // --- Una tabla que habla ---
    {
      tipo: 'tabla',
      titulo: 'Las cinco vocales',
      objetivo: {
        tipo: 'hojear',
        instruccion: 'Esta tabla tiene boca. Pasa por **las cinco** y mira cómo se mueven sus montañas.',
        hojas: 'voz',
        pos: 0.12,
        zonas: ['U', 'O', 'A', 'E', 'I'].map((nombre, i) => ({ nombre, pos: [Math.max(0, i / 4 - 0.06), Math.min(1, i / 4 + 0.06)] })),
        tituloBien: '¡U, O, A, E, I!',
        mensaje: 'Al abrir y cerrar la boca, tú también cambias qué armónicos resaltan. De la **U** a la **A** sale el «wow» de la P3.5.',
      },
    },

    {
      tipo: 'habla',
      titulo: 'Escribe lo que dice',
      objetivo: {
        instruccion: 'Un bajo que habla, **una vocal por tiempo**. Escucha el original y escríbelo.',
        rondas: [
          { meta: ['U', 'A', 'I', 'A'], explicacion: 'La nota nunca cambió. Solo cambió **la hoja** de la tabla.' },
          { meta: ['O', 'I', 'A', 'E'], explicacion: 'Así hablan los bajos del dubstep: **una posición por tiempo** y un pasito suave entre una y otra.' },
        ],
      },
    },

    // --- Tu propia tabla ---
    {
      tipo: 'hojas',
      titulo: 'La tabla desordenada',
      objetivo: {
        tipo: 'ordenar',
        instruccion: 'Alguien revolvió las hojas. Ponlas de la **más suave** a la **más brillante**. Toca dos para cambiarlas.',
        hojas: ['cuadrada', 'seno', 'p6', 'triangulo'],
        meta: ['seno', 'triangulo', 'cuadrada', 'p6'],
        pista: 'Entre más **picos y esquinas** tiene una onda, más brilla.',
        tituloBien: '¡Ahora se abre poco a poco!',
        tituloMal: 'De la más redonda a la más picuda.',
        explicacion: 'Con las hojas en orden, mover la posición se siente como **abrir** el sonido. Revueltas, solo brinca.',
      },
    },

    {
      tipo: 'hojas',
      titulo: 'Arma la tuya',
      objetivo: {
        tipo: 'armar',
        instruccion: 'Elige **tres hojas**, en el orden que quieras, y escucha el viaje.',
        hojas: ['seno', 'triangulo', 'cuadrada', 'sierra', 'p6', 'A', 'I', 'h6'],
        cuantas: 3,
        tituloBien: '¡Tu primera wavetable!',
        mensaje: 'Las mismas hojas en **otro orden** son otro sonido. Quita una y prueba.',
      },
    },

    // --- En tu canción ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Avanza lento', emociones: 'Algo que despierta, un cielo que cambia', ejemplos: 'Una intro, un puente', sonido: suena(conViaje('basica', { de: 0, a: 0.8, t: 4 }), 'dos') },
        { etiqueta: 'Brinca con el beat', emociones: 'Una máquina que te habla, un robot de malas', ejemplos: 'Un drop, un verso agresivo', sonido: suena(conTabla('voz', 0, { l: { forma: 'cuadrada', hz: 3, tabla: 0.75 } }), 'dos') },
      ],
      nota: 'Las **mismas notas**. Solo cambió cómo se pasan las hojas.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**En Serum 2**, la posición es la perilla **WT Pos** de cada oscilador. Si la tabla se oye a saltos, haz clic derecho en ella y busca **Smooth Interpolation**.',
        '**En Harmor** (FL Studio), mezclar **Timbre 1** y **Timbre 2** pasa de una onda a la otra: es una tabla de **dos hojas**.',
        '**FLEX** también usa wavetables por dentro, pero ahí eliges **presets** ya hechos.',
      ],
      nota: 'Una tabla no es mejor que una sierra. Úsala cuando quieras que el timbre **se mueva**.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un sonido que cambia de cara',
      minutos: 15,
      objetivo: 'Hacer dos sonidos con wavetables: uno que se mueve en cada nota y otro que casi no se nota.',
      pasos: [
        'En **Serum 2**, elige una tabla y muévete por ella a mano con **WT Pos**. Anota las **dos posiciones** que más te gusten.',
        'Haz que una **envolvente** vaya de una a la otra en cada nota.',
        'En otro canal, haz un pad con un **LFO muy lento** que mueva solo un pedacito.',
        '¿No tienes Serum? En **Harmor**, automatiza la mezcla entre **Timbre 1** y **Timbre 2**.',
        'Escribe **4 compases** con los dos sonidos y anota en qué momento de tu canción irían.',
      ],
      consejo: 'Si el sonido cansa rápido, casi siempre recorre **demasiada tabla**.',
      reflexion: '¿Qué parte de tu canción pide un sonido que cambie, y cuál pide uno que se quede quieto?',
    },
  ],
}
