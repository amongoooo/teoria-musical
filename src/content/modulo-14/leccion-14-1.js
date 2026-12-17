// Lección 14.1 (se ve como P2.1) — Cómo funciona un efecto. Abre Producción 2 «Efectos».
// Plan aprobado: https://claude.ai/artifact/QjZjc3snSWkmUaxRknYbgE («sí, todo como recomiendas»). La base de todo el
// módulo: un efecto es una caja con perillas; se compara siempre al mismo volumen (más fuerte parece mejor); los
// decibeles y el techo (0 dB, clipping) y el headroom; seco y mojado (Mix); insert y envío; el orden de la cadena. Se
// enseña el CONCEPTO, no una marca: el último paso dice dónde está cada control en cualquier plugin.
// Trae el PANEL DE EFECTO (paso `efecto`: S3 explorar, S4 ajustar al medidor) y los sonidos con `efectos`
// (audio/efectos.js).
import { GENEROS, con808 } from '../../theory/rack.js'

const { trap: TRAP } = GENEROS
const BPM = TRAP.bpm
const AM = ['A3', 'C4', 'E4']
/** El 808 de la P1.4, con cada bombo del trap. */
const LINEA = [
  { nota: 'A2', paso: 0, pasos: 7 },
  { nota: 'A2', paso: 7, pasos: 4 },
  { nota: 'A2', paso: 11, pasos: 5 },
]

/** EL LOOP de la lección: el trap de la P1.4 con su 808 y un acorde de La menor. */
const loop = (etiqueta, efectos) => ({
  ...con808(TRAP.patron, LINEA, { bpm: BPM, acordes: [{ notas: AM, paso: 0, pasos: 16 }], etiqueta }),
  ...(efectos ? { efectos } : {}),
})
const FUENTE = loop()

/** Un loop con aire (bombo, palmas y un acorde corto): para oír la cola de la reverb. */
const suelto = (etiqueta, efectos) => ({
  ...con808({ kick: [0, 10], clap: [8] }, [], { bpm: 90, acordes: [{ notas: AM, paso: 0, pasos: 2 }], etiqueta }),
  ...(efectos ? { efectos } : {}),
})
const reverb = (mezcla) => [{ tipo: 'reverb', mezcla, decay: 2.5 }]

const PROCESADO = [
  { tipo: 'eq', graves: 2, agudos: 3 },
  { tipo: 'compresor', umbral: -24, ratio: 4, ataque: 0.02, release: 0.15 },
  { tipo: 'saturacion', cantidad: 0.2 },
  { tipo: 'reverb', mezcla: 0.18, decay: 1.6 },
]
const MEZCLAS = ['Poca', 'Media', 'Toda']

export default {
  id: '14.1',
  modulo: 14,
  titulo: 'Cómo funciona un efecto',
  subtitulo: 'Perillas, decibeles, seco y mojado, insert y envío',
  minutos: 12,
  resumen: [
    'Un **efecto** es una caja con perillas: el sonido entra, cambia y sale. Todos los plugins, de cualquier marca, funcionan así.',
    'Compara **siempre al mismo volumen**: lo más fuerte siempre parece mejor.',
    'En el DAW, **0 dB es el techo**: lo que se pasa se recorta (**clipping**). Deja **headroom**: picos entre −6 y −3 dB.',
    'El **Mix** reparte lo **seco** (el sonido) y lo **mojado** (el efecto).',
    '**Insert** = dentro del canal (EQ, compresor). **Envío** = un bus que comparten varios canales (reverb, delay). El **orden** de la cadena cambia el sonido.',
  ],
  pasos: [
    {
      tipo: 'siente',
      titulo: 'Seco y procesado',
      intro: 'El mismo beat dos veces. No cambia ni una nota.',
      lados: [
        {
          etiqueta: 'Seco',
          emociones: 'Plano, chico, como de demo',
          ejemplos: 'Así sale de la batería y el 808, sin nada encima.',
          sonido: loop('Escuchar'),
        },
        {
          etiqueta: 'Procesado',
          emociones: 'Más lleno, más pegado, con aire',
          ejemplos: 'EQ, compresión, un poco de saturación y de reverb.',
          sonido: loop('Escuchar', PROCESADO),
        },
      ],
      nota: 'Todo lo que cambió viene de **efectos**. En este módulo vas a entender qué hace cada uno.',
    },

    {
      tipo: 'texto',
      titulo: 'Una caja con perillas',
      parrafos: [
        'Un efecto es una **caja**: el sonido **entra**, el efecto lo **cambia** y **sale**. Las perillas dicen cuánto y cómo.',
        'Da igual la marca: un EQ de FL Studio, de FabFilter o de Waves hace lo mismo. Cambia la cara, no la idea.',
      ],
      sonidos: [loop('Sin efecto'), loop('Con un filtro', [{ tipo: 'filtro', modo: 'lowpass', frecuencia: 500 }])],
      nota: 'Para saber qué hace un efecto, **apágalo y préndelo** (en los plugins se llama *Bypass*).',
    },

    {
      tipo: 'efecto',
      titulo: 'Tu primera perilla',
      fuente: FUENTE,
      efectos: [{ tipo: 'filtro', modo: 'lowpass', frecuencia: 2000 }],
      perillas: ['frecuencia'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Dale a **Reproducir** y gira la perilla (o arrastra la curva): abajo se **apaga** el brillo, arriba se **abre**.',
        zonas: [
          { nombre: 'Oscuro', clave: 'frecuencia', hasta: 500 },
          { nombre: 'Brillante', clave: 'frecuencia', desde: 8000 },
          { nombre: 'Sin efecto', ab: 'sin' },
        ],
        tituloBien: '¡Tu primer filtro!',
        mensaje: 'Un **pasa-bajos** deja pasar los graves y corta los agudos. Es el efecto más fácil de oír, y lo verás en casi todos los plugins.',
      },
    },

    {
      tipo: 'elegir',
      titulo: 'La trampa del volumen',
      rondas: [
        {
          pregunta: 'Escucha A y B. **¿Cuál suena mejor?**',
          sonidos: [loop('A'), loop('B', [{ tipo: 'ganancia', ganancia: 3 }])],
          opciones: ['A', 'B', 'Son el mismo: B solo está más fuerte'],
          ordenFijo: true,
          correcta: 2,
          pista: 'Fíjate si cambia el sonido o solo el volumen.',
          explicacion: 'Son **idénticos**; B está 3 dB más fuerte. El oído cree que **más fuerte es mejor**: por eso un efecto se compara **al mismo volumen**.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Decibeles y el techo',
      parrafos: [
        'El volumen se mide en **decibeles** (dB). En un DAW, **0 dB es el techo**: nada puede pasar de ahí.',
        'Lo que se pasa se **recorta**: es el **clipping**, una distorsión fea. Los medidores lo avisan con colores: verde, amarillo y **rojo**.',
      ],
      sonidos: [loop('Debajo del techo', [{ tipo: 'ganancia', ganancia: -6 }]), loop('Pasando el techo', [{ tipo: 'fader', fader: 12 }])],
      nota: 'Más fuerte no siempre es mejor: escucha cómo se rompe el bombo cuando pasa del techo.',
    },

    {
      tipo: 'efecto',
      titulo: 'Deja espacio',
      fuente: FUENTE,
      // El loop ya llega cerca de 0 dB: un recorte fijo de −6 dB antes del fader deja la zona entre −1 y −3 dB del fader.
      efectos: [{ tipo: 'ganancia', ganancia: -6 }, { tipo: 'fader', fader: 9 }],
      efecto: 1,
      perillas: ['fader'],
      objetivo: {
        tipo: 'ajustar',
        instruccion: 'El canal llega al **rojo**. Baja el **volumen** hasta que los picos queden en la **zona marcada**, entre −6 y −3 dB.',
        zona: [-6, -3],
        tituloBien: '¡Con espacio!',
        mensaje: 'Ese espacio hasta el techo se llama **headroom**: deja lugar para los efectos y el máster.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Seco y mojado',
      fuente: suelto(),
      efectos: [{ tipo: 'reverb', mezcla: 0.5, decay: 2.5 }],
      perillas: ['mezcla'],
      objetivo: {
        tipo: 'explorar',
        instruccion: 'La perilla **Mix** de una reverb: a la izquierda solo lo **seco**, a la derecha solo la **cola**.',
        zonas: [
          { nombre: 'Seco', clave: 'mezcla', hasta: 0.05 },
          { nombre: 'Un poco', clave: 'mezcla', desde: 0.15, hasta: 0.35 },
          { nombre: 'Mojado', clave: 'mezcla', desde: 0.9 },
        ],
        tituloBien: 'Seco y mojado',
        mensaje: 'Casi siempre se usa **un poco**: el sonido sigue al frente y la reverb lo envuelve. Muchos plugins la llaman *Mix* o *Dry/Wet*.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuánta mezcla?',
      rondas: [
        {
          pregunta: 'La misma reverb. **¿Cuánto Mix tiene?**',
          sonidos: [suelto('Escuchar', reverb(1))],
          opciones: MEZCLAS,
          ordenFijo: true,
          correcta: 2,
          explicacion: '**Toda**: solo queda la cola; el golpe se pierde lejos.',
        },
        {
          pregunta: '¿Y aquí?',
          sonidos: [suelto('Escuchar', reverb(0.12))],
          opciones: MEZCLAS,
          ordenFijo: true,
          correcta: 0,
          explicacion: '**Poca**: el golpe está al frente y la cola apenas lo rodea.',
        },
        {
          pregunta: '¿Y aquí?',
          sonidos: [suelto('Escuchar', reverb(0.5))],
          opciones: MEZCLAS,
          ordenFijo: true,
          correcta: 1,
          explicacion: '**Media**: el golpe y la cola, a la par.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Insert y envío',
      parrafos: [
        'Un efecto se pone de dos maneras. **Insert**: dentro del canal; todo el sonido pasa por él.',
        '**Envío** (*send*): mandas una **copia** del canal a un bus con el efecto. Varios canales comparten la misma reverb, y con el envío eliges cuánto le toca a cada uno.',
      ],
      fichas: {
        nombre: 'Cómo',
        dato: 'Suele ir',
        filas: [
          { nombre: 'Insert', texto: 'Cambia el sonido mismo', dato: 'EQ, compresor', sonido: loop('Insert: un compresor', [{ tipo: 'compresor', umbral: -30, ratio: 8, ataque: 0.002, release: 0.1 }]) },
          { nombre: 'Envío', texto: 'Le pone un espacio alrededor', dato: 'Reverb, delay', sonido: suelto('Envío: una reverb', reverb(0.3)) },
        ],
      },
      nota: 'En FL Studio, el envío se hace desde el *Mixer*: un canal manda señal a otro que tiene la reverb.',
    },

    {
      tipo: 'clasificar',
      titulo: '¿Insert o envío?',
      cajas: [
        { id: 'insert', nombre: 'Insert', detalle: 'Dentro del canal' },
        { id: 'envio', nombre: 'Envío', detalle: 'Un bus compartido' },
      ],
      ayuda: 'Toca un efecto y luego su caja',
      rondas: [
        {
          pregunta: '¿Dónde va **normalmente** cada efecto?',
          fichas: [
            { nombre: 'EQ', caja: 'insert' },
            { nombre: 'Compresor', caja: 'insert' },
            { nombre: 'De-esser', caja: 'insert' },
            { nombre: 'Saturación', caja: 'insert' },
            { nombre: 'Reverb', caja: 'envio' },
            { nombre: 'Delay', caja: 'envio' },
          ],
          explicacion: 'Lo que **cambia el sonido** va en insert; los **espacios** (reverb, delay) suelen ir por envío. Es lo típico, no una ley.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'El orden importa',
      parrafos: [
        'Los inserts van **en fila**: cada uno recibe lo que sale del anterior.',
        'La distorsión crea **agudos nuevos**. Si filtras antes, vuelven a aparecer; si filtras **después**, los quitas.',
      ],
      sonidos: [
        loop('Filtro → distorsión', [{ tipo: 'filtro', modo: 'lowpass', frecuencia: 700 }, { tipo: 'saturacion', cantidad: 0.8 }]),
        loop('Distorsión → filtro', [{ tipo: 'saturacion', cantidad: 0.8 }, { tipo: 'filtro', modo: 'lowpass', frecuencia: 700 }]),
      ],
      nota: 'Un orden común: **EQ → compresor → saturación**, y la reverb y el delay por envío.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        'Casi todos los plugins traen lo mismo: **Bypass** (apagarlo para comparar), **Input** y **Output** (o *Trim*), **Mix**, **A/B** para guardar dos ajustes, **presets** y, muchos, **Auto gain** para comparar al mismo volumen.',
        'La cara cambia: en un **1176** (como el CLA-76 de Waves) el ataque va **al revés**, más a la derecha es más rápido. Si sabes qué hace la perilla, la encuentras en cualquiera.',
      ],
      nota: 'Prueba varios plugins **de uno en uno**: primero entiende el control y luego escucha qué color le da cada marca.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: mismo efecto, dos plugins',
      minutos: 15,
      objetivo: 'Oír la diferencia entre dos plugins del mismo tipo, sin dejar que el volumen te engañe.',
      pasos: [
        'Abre un loop de batería tuyo y deja los picos entre **−6 y −3 dB** en el canal.',
        'Pon un **compresor** que traiga FL (*Fruity Compressor* o *Fruity Limiter*) con ajustes parecidos a los de un plugin tuyo (umbral, ratio, ataque y release).',
        'Pon el tuyo (un FabFilter, un Waves o el que tengas) en otro canal con el mismo loop.',
        'Iguala el volumen de los dos con el **Output** o el **Auto gain**, hasta que el medidor marque lo mismo.',
        'Compara con los ojos cerrados (o pide a alguien que los cambie). ¿Cuál es cuál?',
      ],
      consejo: 'Si uno te gusta más solo cuando está más fuerte, no te gusta más: está más fuerte.',
      reflexion: '¿Qué cambia entre los dos: el golpe, el cuerpo o el brillo?',
    },
  ],
}
