// Lección 14.4 (se ve como P2.4) — Compresión: los cuatro controles. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/2kZjWm26vk26pdXFeQPACG («sí, todo como recomiendas»): el compresor es
// una MANO AUTOMÁTICA EN EL FADER; el UMBRAL dice desde dónde baja, el RATIO cuánto, el ATAQUE si el golpe pasa (pegada)
// o se aplasta, el RELEASE si respira con el tempo o bombea; la SALIDA devuelve el volumen (para comparar sin trampa) y
// la RODILLA suaviza la entrada. Todo se lee en el MEDIDOR DE REDUCCIÓN (GR). Una o dos perillas por paso; las seis
// juntas solo en «Tu compresor».
// Trae el compresor en el Panel de efecto (curva con la bolita, línea de tiempo y medidor GR: components/Compresor.jsx),
// S4 con `medidor: 'reduccion'` y `medidor: 'volumen'`, y S7 «Iguala de oído» (`objetivo.tipo: 'igualar'`, puntúa).
// El compresor lleva siempre `salida`: así el navegador no sube el volumen por su cuenta (audio/efectos.js).

const BPM = 90
const g = (nota, inicio, velocity) => ({ nota, inicio, velocity })
/** Un compás de boom bap TOCADO A MANO: golpes fuertes y suaves (hay algo que emparejar). Los fuertes, a ~−5 dB. */
const COMPAS = [
  g('kick', 0, 1),
  g('kick', 3, 0.35),
  g('kick', 7, 0.5),
  g('kick', 10, 0.95),
  g('snare', 4, 1),
  g('snare', 12, 0.45),
  g('snare', 15, 0.22),
  ...[
    [0, 0.9],
    [2, 0.3],
    [4, 0.7],
    [6, 0.25],
    [8, 0.9],
    [10, 0.35],
    [12, 0.6],
    [14, 0.45],
  ].map(([p, v]) => g('hat', p, v)),
].map((e) => ({ ...e, velocity: e.velocity * 0.7 }))
const DOS = [...COMPAS, ...COMPAS.map((e) => ({ ...e, inicio: e.inicio + 16 }))]
/** Acordes largos de piano encima (Do y La menor): para oír el bombeo del release. */
const ACORDES = [
  { nota: ['C4', 'E4', 'G4'], inicio: 0, duracion: 16, velocity: 0.5 },
  { nota: ['A3', 'C4', 'E4'], inicio: 16, duracion: 16, velocity: 0.5 },
]

const conEfectos = (efectos) => (efectos ? { efectos } : {})
/** La batería sola (dos compases). */
const bateria = (etiqueta, efectos) => ({ groove: DOS, tiempos: 8, porTiempo: 4, bpm: BPM, compases: 1, ...(etiqueta ? { etiqueta } : {}), ...conEfectos(efectos) })
/** La batería con acordes. */
const beat = (etiqueta, efectos) => ({ ...bateria(etiqueta, efectos), groove: [...DOS, ...ACORDES] })

/** Un compresor (siempre con `salida`: sin el makeup automático del navegador). */
const comp = (v = {}) => ({ tipo: 'compresor', umbral: -24, ratio: 4, ataque: 0.02, release: 0.15, rodilla: 0, salida: 0, ...v })
const una = (v) => [comp(v)]

/** El de los ejemplos: los golpes fuertes bajan ~6 dB y el volumen vuelve con la salida. */
const PAREJO = comp({ umbral: -16, ratio: 4, ataque: 0.012, release: 0.12, salida: 5 })
const APLASTADO = { umbral: -26, ratio: 8, ataque: 0.0006, release: 0.1, salida: 9 }
const PEGADA = { umbral: -26, ratio: 8, ataque: 0.035, release: 0.1, salida: 9 }
const CAMBIOS = ['Más aplastado: ataque más rápido', 'Bombea: release más corto', 'Más parejo: umbral más bajo', 'Nada: suenan igual']

export default {
  id: '14.4',
  modulo: 14,
  titulo: 'Compresión: los cuatro controles',
  subtitulo: 'Umbral, ratio, ataque y release',
  minutos: 15,
  resumen: [
    'Un **compresor** es una mano automática en el fader: **baja el volumen** solo cuando el sonido pasa del **umbral**. Lo que baja se ve en el medidor de **reducción** (GR).',
    'El **ratio** dice cuánto: con 4:1, lo que se pasa 12 dB sale pasándose solo 3. Con 20:1 es casi un muro (un limitador).',
    'El **ataque** decide si el golpe pasa: lento = **pegada**; muy rápido = **aplastado**.',
    'El **release** decide cuándo suelta: corto respira con el tempo (o **bombea**); largo no suelta y todo queda abajo.',
    'La **salida** devuelve el volumen que quitó: compara **al mismo volumen**. La **rodilla** suave empieza a bajar un poco antes y suena más natural.',
  ],
  pasos: [
    {
      tipo: 'siente',
      titulo: 'Fuerte y suave',
      intro: 'La misma batería, tocada a mano: unos golpes fuertes y otros suaves.',
      lados: [
        {
          etiqueta: 'Sin compresor',
          emociones: 'Desigual: unos saltan, otros se pierden',
          ejemplos: 'Así sale de la batería, sin nada encima.',
          sonido: bateria('Escuchar'),
        },
        {
          etiqueta: 'Con compresor',
          emociones: 'Parejo, firme, más junto',
          ejemplos: 'Los fuertes bajan un poco; todo se oye.',
          sonido: bateria('Escuchar', [PAREJO]),
        },
      ],
      nota: 'Lo que cambió es la **diferencia** entre lo fuerte y lo suave. Eso hace un compresor.',
    },

    {
      tipo: 'texto',
      titulo: 'Una mano en el fader',
      parrafos: [
        'Imagina una mano en el fader que **baja el volumen** cada vez que el sonido se pasa de cierto nivel, y lo **suelta** cuando vuelve. Eso es un compresor, pero rapidísimo.',
        'En la curva: lo que **entra** va abajo y lo que **sale**, a la izquierda. Hasta el **umbral** (en oro) sale igual; arriba del umbral, la curva se **dobla**: sale menos de lo que entró.',
      ],
      compresor: { umbral: -24, ratio: 4, rodilla: 0 },
      sonidos: [bateria('Sin compresor'), bateria('Con compresor', [PAREJO])],
      nota: 'Lo que baja se mide en un medidor que **cuelga hacia abajo**: la **reducción** (en los plugins, *GR*, de *gain reduction*).',
    },

    {
      tipo: 'efecto',
      titulo: 'Umbral',
      fuente: bateria(),
      efectos: una({ umbral: 0, ratio: 6, ataque: 0.01, release: 0.12, salida: 0 }),
      perillas: ['umbral'],
      vista: 'curva',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Dale a **Reproducir** y baja el **umbral**: mira la bolita. Arriba no toca nada; al bajarlo, primero agarra solo los golpes fuertes y luego todo.',
        zonas: [
          { nombre: 'No toca nada', reduccion: { hasta: 0.5 } },
          { nombre: 'Solo los fuertes', clave: 'umbral', desde: -11, hasta: -7, reduccion: { desde: 1 } },
          { nombre: 'Todo', clave: 'umbral', hasta: -26 },
        ],
        tituloBien: 'El umbral manda',
        mensaje: 'El **umbral** es la raya: lo que queda debajo pasa igual; lo que se pasa, baja. Con el umbral muy abajo, todo baja.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Ratio',
      fuente: bateria(),
      efectos: una({ umbral: -20, ratio: 1, ataque: 0.01, release: 0.12, salida: 0 }),
      perillas: ['ratio'],
      vista: 'curva',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Ahora gira el **ratio**: la curva se dobla más y más. Escucha cómo los golpes fuertes quedan cada vez más abajo.',
        zonas: [
          { nombre: 'Nada (1:1)', clave: 'ratio', hasta: 1.15 },
          { nombre: 'Suave (2:1)', clave: 'ratio', desde: 1.7, hasta: 2.6 },
          { nombre: 'Firme (4:1)', clave: 'ratio', desde: 3.4, hasta: 6 },
          { nombre: 'Muro (20:1)', clave: 'ratio', desde: 14 },
        ],
        tituloBien: '¡Cuánto aprieta!',
        mensaje: 'Con **4:1**, por cada 4 dB que se pasa del umbral sale 1. Con **20:1** casi nada pasa del umbral: eso ya es un **limitador**.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuánto baja?',
      pista: 'Cuenta cuánto se pasa del umbral y divídelo entre el ratio: eso es lo que queda encima del umbral.',
      rondas: [
        {
          pregunta: 'Umbral **−20 dB**, ratio **4:1**. Entra un golpe a **−8 dB**. **¿A cuánto sale?**',
          compresor: { umbral: -20, ratio: 4, rodilla: 0, punto: -8 },
          opciones: ['−17 dB', '−8 dB', '−20 dB', '−11 dB'],
          correcta: 0,
          explicacion: 'Se pasa **12 dB**; con 4:1 quedan **3**: sale a **−17 dB**. Bajó **9 dB**.',
        },
        {
          pregunta: 'Umbral **−30 dB**, ratio **2:1**. Entra a **−10 dB**. **¿A cuánto sale?**',
          compresor: { umbral: -30, ratio: 2, rodilla: 0, punto: -10 },
          opciones: ['−20 dB', '−15 dB', '−25 dB', '−30 dB'],
          correcta: 0,
          explicacion: 'Se pasa **20 dB**; con 2:1 quedan **10**: sale a **−20 dB**. Bajó **10 dB**.',
        },
        {
          pregunta: 'Umbral **−12 dB**, ratio **4:1**. Entra a **−16 dB**. **¿A cuánto sale?**',
          compresor: { umbral: -12, ratio: 4, rodilla: 0, punto: -16 },
          opciones: ['−16 dB: no baja nada', '−13 dB', '−19 dB', '−12 dB'],
          correcta: 0,
          explicacion: 'Está **debajo del umbral**: el compresor no lo toca. Sale igual, a **−16 dB**.',
        },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'Que baje entre 3 y 6 dB',
      fuente: bateria(),
      efectos: una({ umbral: 0, ratio: 4, ataque: 0.015, release: 0.12, salida: 0 }),
      perillas: ['umbral'],
      vista: 'curva',
      objetivo: {
        tipo: 'ajustar',
        medidor: 'reduccion',
        zona: [3, 6],
        instruccion: 'Ratio en **4:1**. Baja el **umbral** hasta que los golpes fuertes bajen **entre 3 y 6 dB**: la zona marcada en el medidor.',
        tituloBien: '¡Ahí está!',
        mensaje: 'Entre **3 y 6 dB** de reducción es un buen punto de partida: se nota más parejo, pero sigue vivo.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Ataque: el golpe pasa o no',
      fuente: bateria(),
      efectos: una({ umbral: -26, ratio: 8, ataque: 0.01, release: 0.1, salida: 9 }),
      perillas: ['ataque'],
      vista: 'tiempo',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Mira el **oro** que cuelga: con ataque **rápido** entra al instante y se come el golpe; **lento**, el golpe pasa y luego baja.',
        zonas: [
          { nombre: 'Aplastado', clave: 'ataque', hasta: 0.002 },
          { nombre: 'Con pegada', clave: 'ataque', desde: 0.025 },
        ],
        tituloBien: 'Ataque = pegada',
        mensaje: 'El **ataque** es lo que tarda en agarrar. Lento deja pasar el principio del golpe (la **pegada**); rápido lo aplasta.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Rápido o lento?',
      rondas: [
        {
          pregunta: 'La batería, comprimida. **¿Cómo es el ataque?**',
          sonidos: [bateria('Escuchar', una(APLASTADO))],
          opciones: ['Rápido: suena aplastado', 'Lento: suena con pegada'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**Rápido**: el compresor agarra el golpe desde el principio y se oye aplastado.',
        },
        {
          pregunta: '**¿Y aquí?**',
          sonidos: [bateria('Escuchar', una(PEGADA))],
          opciones: ['Rápido: suena aplastado', 'Lento: suena con pegada'],
          ordenFijo: true,
          correcta: 1,
          explicacion: '**Lento**: el principio del golpe pasa entero y luego baja. Se oye con pegada.',
        },
        {
          pregunta: '**¿Y aquí?**',
          sonidos: [bateria('Escuchar', una({ ...APLASTADO, ataque: 0.0008, umbral: -30 }))],
          opciones: ['Rápido: suena aplastado', 'Lento: suena con pegada'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**Rápido**: el golpe no tiene principio, solo cuerpo.',
        },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'Release: cuándo suelta',
      fuente: beat(),
      efectos: una({ umbral: -30, ratio: 10, ataque: 0.002, release: 0.2, salida: 10 }),
      perillas: ['release'],
      vista: 'tiempo',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Ahora con acordes. Gira el **release** y escucha los acordes: con release corto **se hunden y vuelven** en cada bombo; largo, **no suelta**.',
        zonas: [
          { nombre: 'Bombea', clave: 'release', hasta: 0.08 },
          { nombre: 'Respira', clave: 'release', desde: 0.15, hasta: 0.35 },
          { nombre: 'No suelta', clave: 'release', desde: 0.7 },
        ],
        tituloBien: 'Release = respiración',
        mensaje: 'El **release** es lo que tarda en soltar. Bien puesto, el compresor **respira con el tempo**; muy corto, **bombea** (a veces se busca); muy largo, todo se queda abajo.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Iguala el ataque',
      fuente: bateria(),
      efectos: una({ umbral: -26, ratio: 8, ataque: 0.06, release: 0.1, salida: 9 }),
      vista: 'ambas',
      objetivo: {
        tipo: 'igualar',
        clave: 'ataque',
        instruccion: 'Escucha el **Original** y mueve tu **ataque** hasta que suene igual.',
        rondas: [
          {
            valor: 0.001,
            inicial: 0.06,
            explicacion: 'Un ataque de **1 ms**: agarra el golpe desde el principio y lo aplasta.',
          },
          {
            valor: 0.03,
            inicial: 0.0008,
            explicacion: 'Un ataque de **30 ms**: deja pasar el golpe y luego baja. Es el de la pegada.',
          },
        ],
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Devuélvele el volumen',
      fuente: bateria(),
      efectos: una({ umbral: -28, ratio: 6, ataque: 0.01, release: 0.15, salida: 0 }),
      perillas: ['salida'],
      vista: 'curva',
      comparar: true,
      objetivo: {
        tipo: 'ajustar',
        medidor: 'volumen',
        instruccion: 'Comprimido suena **más bajito**, y más bajito parece peor (la trampa del volumen). Sube la **Salida** hasta que las barras **Sin** y **Con** midan lo mismo.',
        tituloBien: 'Ya puedes comparar',
        mensaje: 'Esa perilla es la **ganancia de salida** (*makeup*, *output* o *gain*). Iguala siempre antes de decidir si el compresor ayuda.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'La rodilla',
      parrafos: [
        'La **rodilla** es la esquina de la curva. **Dura**: justo en el umbral cambia de golpe y agarra seco.',
        '**Suave**: empieza a bajar un poco **antes** del umbral, poco a poco. Suena más natural; por eso se usa en voces y en el bus.',
      ],
      compresor: [
        { nombre: 'Rodilla dura', umbral: -24, ratio: 4, rodilla: 0 },
        { nombre: 'Rodilla suave', umbral: -24, ratio: 4, rodilla: 18 },
      ],
      sonidos: [
        bateria('Rodilla dura', una({ umbral: -24, ratio: 6, ataque: 0.005, release: 0.12, rodilla: 0, salida: 8 })),
        bateria('Rodilla suave', una({ umbral: -24, ratio: 6, ataque: 0.005, release: 0.12, rodilla: 18, salida: 8 })),
      ],
      nota: 'En muchos plugins se llama **Knee** y va en dB: 0 = dura, 6–12 = suave.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le cambiaron?',
      rondas: [
        {
          pregunta: 'Escucha **A** y luego **B**. **¿Qué cambió en B?**',
          sonidos: [bateria('A', una(PEGADA)), bateria('B', una(APLASTADO))],
          opciones: CAMBIOS,
          correcta: 0,
          explicacion: '**Ataque más rápido**: en B el golpe se aplasta; en A tenía pegada.',
        },
        {
          pregunta: '**¿Y aquí?** (con acordes)',
          sonidos: [beat('A', una({ umbral: -30, ratio: 10, ataque: 0.002, release: 0.6, salida: 10 })), beat('B', una({ umbral: -30, ratio: 10, ataque: 0.002, release: 0.04, salida: 10 }))],
          opciones: CAMBIOS,
          correcta: 1,
          explicacion: '**Release más corto**: en B los acordes se hunden y vuelven en cada golpe. Bombea.',
        },
        {
          pregunta: '**¿Y aquí?**',
          sonidos: [bateria('A', una({ umbral: -6, ratio: 4, ataque: 0.01, release: 0.12, salida: 1 })), bateria('B', una({ umbral: -22, ratio: 4, ataque: 0.01, release: 0.12, salida: 6 }))],
          opciones: CAMBIOS,
          correcta: 2,
          explicacion: '**Umbral más bajo**: en B baja más golpes y la diferencia entre fuerte y suave se achica.',
        },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'Tu compresor',
      fuente: bateria(),
      efectos: una({ umbral: -12, ratio: 4, ataque: 0.01, release: 0.15, rodilla: 0, salida: 3 }),
      perillas: ['umbral', 'ratio', 'ataque', 'release', 'rodilla', 'salida'],
      vista: 'ambas',
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Las seis perillas juntas. Encuentra tres sonidos: **pegada**, **aplastado** y **pegamento** (poca reducción y rodilla suave).',
        zonas: [
          { nombre: 'Pegada', si: [{ clave: 'ataque', desde: 0.015 }], reduccion: { desde: 3 } },
          { nombre: 'Aplastado', si: [{ clave: 'ataque', hasta: 0.003 }], reduccion: { desde: 6 } },
          { nombre: 'Pegamento', si: [{ clave: 'ratio', hasta: 2.5 }, { clave: 'rodilla', desde: 6 }], reduccion: { desde: 1, hasta: 4 } },
        ],
        tituloBien: '¡Ya es tu compresor!',
        mensaje: 'Pegada = ataque lento; aplastado = ataque rápido y mucha reducción; **pegamento** = ratio bajo, rodilla suave y poca reducción: junta los sonidos sin que se note.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        'En FL Studio: el **Fruity Limiter** en modo **COMP** tiene THRES (umbral), RATIO, KNEE (rodilla), ATT (ataque), REL (release) y GAIN (salida). El **Fruity Compressor** trae las mismas perillas.',
        'En el **Pro-C** de FabFilter ves la curva y la reducción como aquí, y su *Auto Gain* iguala el volumen solo. En un **CLA-76** no hay umbral: se sube el **Input** y aprieta más; su ataque va **al revés** (a la derecha, más rápido). El **CLA-2A** solo tiene *Peak Reduction* (cuánto baja) y *Gain* (salida).',
      ],
      nota: 'Cada marca suena distinto (eso, en la P2.5). Pero si sabes qué hace cada perilla, cualquier compresor es tuyo.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: comprime tu batería',
      minutos: 15,
      objetivo: 'Oír qué hacen el umbral, el ataque y la salida en tu propia batería.',
      pasos: [
        'Manda tu batería a un canal del Mixer y pon un **Fruity Limiter** en modo **COMP**.',
        'Ratio **4:1**. Baja **THRES** hasta que el medidor de reducción marque **3 a 6 dB** en los golpes fuertes.',
        'Prueba **ATT** muy rápido (~1 ms) y luego lento (~30 ms). ¿Dónde tiene más pegada?',
        'Sube **GAIN** hasta que suene igual de fuerte con y sin el compresor.',
        'Compara con el bypass, **al mismo volumen**.',
      ],
      consejo: 'Si no oyes la diferencia, exagera: ratio 10:1 y mucha reducción. Luego vuelve a lo sutil.',
      reflexion: '¿Qué cambió más con el ataque: el golpe o la cola?',
    },
  ],
}
