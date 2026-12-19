// Lección 14.6 (se ve como P2.6) — Dinámica fina. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/2n4R1ju2wxwcQRqBFHqVoT («sí, como recomiendas»): tres herramientas que
// trabajan la dinámica de cerca, cada una con su panel:
//  - el TRANSIENT SHAPER (sube o baja el golpe y la cola, sin umbral: S8 «Golpe y cola»),
//  - la PUERTA (gate y expansor: silencio entre golpes; S9 «Cierra la puerta», la línea del umbral que se arrastra),
//  - el DE-ESSER (un compresor que solo escucha las eses), con la VOZ SINTÉTICA de audio/voz.js.
// Trae: audio/dinamicaFina.js (AudioWorklet), «Lo que quita» en el Panel de efecto y el golpe y la cola (L16).
// Con ella se abre el nivel 6 del modo Dinámica de Oído («¿Golpe o cola?»).
import { compresor } from '../../theory/dinamica.js'
import { BRILLO, SALA, TEXTO_FRASE, deesser, loopFino, puerta, transitorio } from '../../theory/dinamicaFina.js'

const bateria = (etiqueta, efectos) => loopFino('bateria', { etiqueta, ...(efectos ? { efectos } : {}) })
const soplido = (etiqueta, efectos) => loopFino('soplido', { etiqueta, ...(efectos ? { efectos } : {}) })
const voz = (etiqueta, efectos) => loopFino('voz', { etiqueta, ...(efectos ? { efectos } : {}) })

/** La sala en toda la batería (así la cola se oye) y el transient shaper detrás. */
const conSala = (v) => [SALA, transitorio(v)]

/** Los ejemplos (el transient shaper de los paneles va a ±10 dB por 100 %, para no pasarse del techo). */
const MAS_GOLPE = transitorio({ ataque: 70, profundidad: 10 })
const PUERTA = puerta({ umbral: -32 })
const EXPANSOR = puerta({ umbral: -32, rango: -12, release: 0.15 })
/** La caja de los 80: una sala grande en la caja, cortada en seco por una puerta. */
const SALA_GRANDE = { tipo: 'reverb', mezcla: 0.6, decay: 3.5 }
const OCHENTAS = { caja: [SALA_GRANDE, puerta({ umbral: -30, hold: 0.25, release: 0.03 })] }
/** El de-esser de los ejemplos (sobre la voz con brillo) y el EQ que apaga todo. */
const DEESSER = deesser({ frecuencia: 6500, umbral: -14 })
const OPACA = { tipo: 'filtro', modo: 'highshelf', frecuencia: 5000, realce: -8 }

export default {
  id: '14.6',
  modulo: 14,
  titulo: 'Dinámica fina',
  subtitulo: 'Golpe, puerta y eses',
  minutos: 15,
  resumen: [
    'Un sonido tiene **golpe** (el principio, corto) y **cola** (lo que queda). El **transient shaper** sube o baja cada parte **sin umbral**: trata igual a los golpes fuertes y a los suaves.',
    'Más **ataque** = más pegada; menos **sustain** = la sala se seca. El compresor depende del umbral; el transient shaper no.',
    'La **puerta** (gate) se cierra cuando el sonido baja del **umbral**: el umbral va **encima del ruido** y **debajo del golpe más suave**. El **release** decide si corta la cola. El **expansor** baja un poco en lugar de cerrar.',
    'Las **eses** viven entre **5 y 9 kHz**. El **de-esser** es un compresor que solo escucha esa banda y solo baja ahí: **3 a 6 dB**, sin que la voz cecee.',
    'Un **EQ** apaga la voz **todo el tiempo**; el de-esser, **solo en las eses**. Escucha **lo que quita** para saber si te pasaste.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: 'Tres herramientas finas',
      parrafos: [
        'El compresor trabaja la dinámica **a grandes rasgos**. Estas tres trabajan **de cerca**, cada una con un solo trabajo:',
      ],
      fichas: {
        nombre: 'Herramienta',
        dato: 'Qué hace',
        filas: [
          { nombre: 'Transient shaper', texto: 'Más golpe en cada golpe', dato: 'Golpe y cola', sonido: bateria('Más golpe', [MAS_GOLPE]) },
          { nombre: 'Puerta (gate)', texto: 'Silencio entre golpes', dato: 'Ruido', sonido: soplido('Con puerta', [PUERTA]) },
          { nombre: 'De-esser', texto: 'Las eses ya no raspan', dato: 'Eses', sonido: voz('Con de-esser', [...BRILLO, DEESSER]) },
        ],
      },
      nota: 'Las tres hacen algo que **un compresor normal no puede**: vamos una por una.',
    },

    {
      tipo: 'texto',
      titulo: 'El golpe y la cola',
      parrafos: [
        'Todo golpe tiene dos partes: el **golpe** (el principio, alto y cortísimo) y la **cola** (lo que suena después: el cuerpo, la sala).',
        'Toca cada parte del dibujo y escúchala **sola**.',
      ],
      envolvente: true,
      nota: 'El **transient shaper** sube o baja cada parte por separado: **Ataque** = el golpe, **Sustain** = la cola.',
    },

    {
      tipo: 'efecto',
      titulo: 'Más golpe',
      fuente: bateria(),
      canal: 'caja',
      efectos: [transitorio({ profundidad: 10 })],
      perillas: ['ataque'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un transient shaper en el canal de la **caja**. Gira el **Ataque** y escucha el principio de cada golpe.',
        zonas: [
          { nombre: 'Blanda', clave: 'ataque', hasta: -40 },
          { nombre: 'Natural', clave: 'ataque', desde: -10, hasta: 10 },
          { nombre: 'Con golpe', clave: 'ataque', desde: 40 },
        ],
        tituloBien: '¡Pegada sin compresor!',
        mensaje: 'Más **Ataque** = el principio de cada golpe más fuerte: la caja **pega**. Menos = más blanda, como si se alejara. Y fíjate: los golpes **fantasma** (los suavecitos) también cambian.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Seca la sala',
      fuente: bateria(),
      canal: 'caja',
      efectos: [SALA, transitorio({ profundidad: 12 })],
      efecto: 1,
      perillas: ['sustain'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'La caja tiene **sala** (reverb). Gira el **Sustain** y escucha la cola de cada golpe.',
        zonas: [
          { nombre: 'Más sala', clave: 'sustain', desde: 40 },
          { nombre: 'Natural', clave: 'sustain', desde: -10, hasta: 10 },
          { nombre: 'Seca', clave: 'sustain', hasta: -60 },
        ],
        tituloBien: 'La sala, a tu gusto',
        mensaje: 'Menos **Sustain** = la cola baja: la sala se **seca** sin quitar la reverb. Más = el cuerpo y la sala crecen. Sirve para arreglar una grabación con demasiado cuarto.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le hicieron?',
      rondas: [
        {
          pregunta: 'Escucha el **original** y luego el **procesado**. **¿Qué le hicieron?**',
          sonidos: [bateria('Original', [SALA]), bateria('Procesado', conSala({ ataque: 80, profundidad: 10 }))],
          opciones: ['Más golpe', 'Menos golpe', 'Más cola', 'Menos cola'],
          correcta: 0,
          explicacion: '**Más golpe**: el principio de cada golpe salta más; la cola queda igual.',
        },
        {
          pregunta: '**¿Y aquí?**',
          sonidos: [bateria('Original', [SALA]), bateria('Procesado', conSala({ sustain: -90, profundidad: 15 }))],
          opciones: ['Menos cola', 'Más cola', 'Más golpe', 'Menos golpe'],
          correcta: 0,
          explicacion: '**Menos cola**: la sala casi desaparece entre golpes; el golpe sigue igual.',
        },
        {
          pregunta: '**¿Y aquí?**',
          sonidos: [bateria('Original', [SALA]), bateria('Procesado', conSala({ ataque: -80, profundidad: 10 }))],
          opciones: ['Menos golpe', 'Más golpe', 'Menos cola', 'Más cola'],
          correcta: 0,
          explicacion: '**Menos golpe**: suena más blanda y lejana, como detrás de una cortina.',
        },
        {
          pregunta: '**¿Y aquí?**',
          sonidos: [bateria('Original', [SALA]), bateria('Procesado', conSala({ sustain: 80, profundidad: 12 }))],
          opciones: ['Más cola', 'Menos cola', 'Más golpe', 'Menos golpe'],
          correcta: 0,
          explicacion: '**Más cola**: la sala y el cuerpo crecen entre golpes.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: '¿Transient shaper o compresor?',
      parrafos: [
        'Un compresor con ataque lento **también** da pegada, pero solo a lo que **pasa del umbral**: los golpes fuertes cambian y los suaves no.',
        'El transient shaper **no tiene umbral**: le da el mismo golpe a **todos**, fuertes y fantasmas. Escucha los golpes suavecitos en cada uno.',
      ],
      sonidos: [
        bateria('Compresor (pegada)', { caja: [compresor({ umbral: -24, ratio: 6, ataque: 0.02, release: 0.1, salida: 4 })] }),
        bateria('Transient shaper', { caja: [transitorio({ ataque: 70, profundidad: 10 })] }),
      ],
      nota: '¿Toda la caja igual de pegada? Transient shaper. ¿Solo los golpes fuertes? Compresor.',
    },

    {
      tipo: 'texto',
      titulo: 'Ruido entre golpes',
      parrafos: [
        'Esta batería tiene un **soplido** de fondo (como el ruido de un micro o de un ampli). Mientras suena, los golpes lo tapan; **entre golpes**, se oye.',
        'La **puerta** (gate) es un portero: cuando el sonido pasa del **umbral**, abre; cuando baja, **cierra** y deja silencio.',
      ],
      sonidos: [soplido('Con soplido'), soplido('Con puerta', [PUERTA])],
      nota: 'El truco está en dónde pones el **umbral**: encima del ruido, pero debajo del golpe más suave.',
    },

    {
      tipo: 'efecto',
      titulo: 'Cierra la puerta',
      fuente: soplido(),
      efectos: [puerta()],
      perillas: ['umbral'],
      objetivo: {
        tipo: 'puerta',
        ruido: -38,
        golpe: -28,
        zona: [-35, -30],
        instruccion: 'Arrastra la **línea de oro** (el umbral) hasta que entre golpes **no se oiga el soplido**, pero suenen **todos los golpes**.',
        pista: 'Los golpes suavecitos quedaron debajo de la línea y la puerta no se abre para ellos. Bájala un poco.',
        tituloBien: '¡Silencio entre golpes!',
        mensaje: 'El umbral quedó **entre el soplido y el golpe más suave**: la puerta abre en cada golpe (también en los fantasmas) y se cierra entre ellos.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Que no corte la cola',
      fuente: soplido(),
      efectos: [puerta({ umbral: -32, release: 0.08 })],
      perillas: ['release'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El **release** es lo que tarda la puerta en cerrarse. Gíralo y escucha el **final** de cada golpe.',
        zonas: [
          { nombre: 'Corta la cola', clave: 'release', hasta: 0.015 },
          { nombre: 'Natural', clave: 'release', desde: 0.05, hasta: 0.2 },
          { nombre: 'Deja el ruido', clave: 'release', desde: 0.5 },
        ],
        tituloBien: 'Ni corta ni deja pasar',
        mensaje: 'Muy rápido, la puerta **muerde** el final de cada golpe (suena cortado). Muy lento, el ruido se cuela un rato tras cada golpe. En medio, la cola suena entera y luego hay silencio.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Gate o expansor',
      parrafos: [
        'La puerta tiene un **Rango**: cuánto baja cuando se cierra. Todo (**−∞**) es un **gate**: silencio. Solo un poco (**−10 dB**) es un **expansor**: el ruido baja pero no desaparece, y suena más natural.',
        'Y un truco famoso: una sala **enorme** en la caja, cortada en seco por una puerta. La **caja de los 80**.',
      ],
      fichas: {
        nombre: 'Puerta',
        dato: 'Rango',
        filas: [
          { nombre: 'Sin puerta', texto: 'El soplido entre golpes', dato: '—', sonido: soplido('Sin puerta') },
          { nombre: 'Gate', texto: 'Silencio entre golpes', dato: '−∞', sonido: soplido('Gate', [PUERTA]) },
          { nombre: 'Expansor', texto: 'El ruido baja, no se va', dato: '−12 dB', sonido: soplido('Expansor', [EXPANSOR]) },
          { nombre: 'Sala grande', texto: 'La caja en una catedral', dato: '—', sonido: bateria('Sala grande', { caja: [SALA_GRANDE] }) },
          { nombre: 'La caja de los 80', texto: 'La sala cortada en seco', dato: '−∞', sonido: bateria('Caja de los 80', OCHENTAS) },
        ],
      },
      nota: 'La caja de los 80 (*gated reverb*) es el sonido de la batería de Phil Collins en «In the Air Tonight» y de medio pop de esa década.',
    },

    {
      tipo: 'efecto',
      titulo: 'Escucha lo que quita',
      fuente: soplido(),
      efectos: [puerta({ umbral: -50 })],
      perillas: ['umbral'],
      quita: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Elige **Lo que quita**: suena solo lo que la puerta le saca. Sube el umbral y escucha qué se va.',
        zonas: [
          { nombre: 'Solo soplido', clave: 'umbral', desde: -36, hasta: -30, quita: true },
          { nombre: 'Golpes también', clave: 'umbral', desde: -22, quita: true },
        ],
        tituloBien: 'Ahora sabes qué quitas',
        mensaje: 'Si en **lo que quita** solo hay soplido, vas bien. Si empiezas a oír **golpes**, te pasaste. Muchos plugins traen este botón (**Delta**, **Listen** o **Audition**).',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Las eses que raspan',
      parrafos: [
        `Una voz canta «${TEXTO_FRASE}». Con **brillo** (agudos subidos, como se hace con casi todas las voces), las **eses** raspan y se adelantan a todo.`,
        'Las eses son **ruido** entre **5 y 9 kHz**. Bajar esos agudos con un EQ apagaría toda la voz; hace falta algo que baje **solo cuando hay una ese**.',
      ],
      sonidos: [voz('Voz seca'), voz('Con brillo', BRILLO)],
      nota: 'La voz es **sintética** (la hace la app): suena a robot, pero sus eses raspan como las de verdad.',
    },

    {
      tipo: 'efecto',
      titulo: 'Encuentra la ese',
      fuente: voz(),
      efectos: [...BRILLO, deesser({ frecuencia: 2500, umbral: -50, ratio: 20 })],
      efecto: 2,
      perillas: ['frecuencia'],
      quita: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un **de-esser** escucha desde su **frecuencia** para arriba. Elige **Lo que quita** y barre la frecuencia: ¿dónde quedan **solo las eses**?',
        zonas: [
          { nombre: 'Se lleva la voz', clave: 'frecuencia', hasta: 3500, quita: true },
          { nombre: 'Solo las eses', clave: 'frecuencia', desde: 5000, hasta: 9000, quita: true },
        ],
        tituloBien: 'Aquí viven las eses',
        mensaje: 'Abajo de **3–4 kHz** el de-esser se lleva también las vocales. Entre **5 y 9 kHz** solo quita **las eses**: ahí se pone.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Bájalas sin cecear',
      fuente: voz(),
      efectos: [...BRILLO, deesser({ frecuencia: 6500, umbral: 0 })],
      efecto: 2,
      perillas: ['umbral'],
      comparar: true,
      objetivo: {
        tipo: 'ajustar',
        medidor: 'reduccion',
        zona: [3, 6],
        instruccion: 'Baja el **umbral** del de-esser hasta que las eses bajen **entre 3 y 6 dB**.',
        ayudas: { fuerte: 'Ya cecea: sube el umbral', bajo: 'Las eses casi no bajan: baja el umbral', midiendo: 'Escuchando las eses…' },
        tituloBien: 'Eses sin raspar',
        mensaje: 'Con **3 a 6 dB** las eses dejan de raspar y siguen siendo eses. Más que eso, la voz **cecea** («zi zalez zola»).',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿De-esser o EQ?',
      rondas: [
        {
          pregunta: 'A una tiene un **EQ** que baja los agudos y a la otra un **de-esser**. **¿Cuál suena apagada todo el tiempo?**',
          sonidos: [voz('A', [...BRILLO, OPACA]), voz('B', [...BRILLO, DEESSER])],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**A**, la del EQ: baja los agudos **siempre**, también en las vocales. El de-esser (B) solo baja cuando hay una ese.',
        },
        {
          pregunta: '**¿Y aquí, cuál tiene el de-esser?**',
          sonidos: [voz('A', [...BRILLO, DEESSER]), voz('B', [...BRILLO, OPACA])],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**A**: las vocales conservan su brillo y las eses ya no raspan. B suena opaca de punta a punta.',
        },
      ],
    },

    {
      tipo: 'clasificar',
      titulo: '¿Qué herramienta?',
      cajas: [
        { id: 'transitorio', nombre: 'Transient', detalle: 'Golpe y cola' },
        { id: 'puerta', nombre: 'Gate', detalle: 'Silencio' },
        { id: 'deesser', nombre: 'De-esser', detalle: 'Eses' },
        { id: 'compresor', nombre: 'Compresor', detalle: 'Lo fuerte' },
      ],
      ayuda: 'Toca un problema y luego su caja',
      rondas: [
        {
          pregunta: '¿Qué herramienta usarías para **cada problema**?',
          fichas: [
            { nombre: 'La caja no pega', detalle: 'ni los golpes suaves', caja: 'transitorio' },
            { nombre: 'Demasiada sala', detalle: 'en la grabación', caja: 'transitorio' },
            { nombre: 'Ruido de ampli', detalle: 'entre las notas', caja: 'puerta' },
            { nombre: 'El micro del tom', detalle: 'capta la batería entera', caja: 'puerta' },
            { nombre: 'Las eses raspan', detalle: 'en la voz', caja: 'deesser' },
            { nombre: 'Los platillos chillan', detalle: 'solo en los golpes', caja: 'deesser' },
            { nombre: 'Unas notas tapan a otras', detalle: 'la línea salta', caja: 'compresor' },
            { nombre: 'Que el beat suene junto', detalle: 'en el bus', caja: 'compresor' },
          ],
          explicacion: '**Golpe o cola** → transient shaper. **Ruido entre sonidos** → gate. **Una banda que salta a ratos** (eses, platillos) → de-esser. **Lo fuerte contra lo suave** → compresor.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        'En FL Studio: el **Transient Processor** (Attack y Release) es un transient shaper; el **Fruity Limiter** en modo **NOISE** es una puerta (Threshold, Release y Gain = el rango); FL no trae un de-esser aparte: para las eses, el **Maximus** con solo la banda alta comprimiendo, o un plugin como el **Pro-DS** de FabFilter.',
        'Otros famosos: **Transient Designer** de SPL y **Transient Master** (transient shaper), **Pro-G** (puerta con expansor) y **Renaissance DeEsser** de Waves.',
      ],
      nota: 'Busca siempre el botón para escuchar **lo que quita** (Delta, Listen, Audition): es la forma más rápida de no pasarte.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: golpe, silencio y eses',
      minutos: 15,
      objetivo: 'Usar las tres herramientas finas en tu beat y en una voz.',
      pasos: [
        'En el canal de la **caja**, un **Transient Processor**: sube el Attack hasta que pegue más y compáralo con el bypass **al mismo volumen**.',
        'Ponle una reverb grande a la caja y después una **puerta** (Fruity Limiter en NOISE) con release corto: tu caja de los 80.',
        'Graba tu voz (o usa un acapella) diciendo frases con muchas **eses**. Ponle un de-esser entre **5 y 9 kHz** y baja **3 a 6 dB**.',
        'En cada uno, escucha **lo que quita** (o el bypass) para no pasarte.',
      ],
      consejo: 'Si no tienes de-esser, un **EQ dinámico** en una banda alta (como en la P2.3) hace lo mismo.',
      reflexion: '¿Cuál de las tres cambió más tu sonido? ¿En cuál te pasaste primero?',
    },
  ],
}
