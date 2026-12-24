// Lección 14.10 (se ve como P2.10) — Sidechain. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/X1Hct5c2Zy3PXHwigZBdy2 (con lo recomendado): un compresor que escucha a OTRO
// canal; cuánto se agacha, cuándo vuelve, a qué tempo; el 808 debajo del bombo; el bombo fantasma; la reverb que se aparta.
// Trae: el efecto `sidechain` (modo `llave` de audio/dinamicaFina.js), «Quién escucha a quién» (L19) y «Que respire» (S14).
// El multibanda solo se menciona. Con ella se abre el nivel 8 del modo Dinámica de Oído («¿Cómo respira?»).
import { delay } from '../../theory/ecos.js'
import { espacio } from '../../theory/espacios.js'
import { loopLlave, sidechain } from '../../theory/sidechain.js'

const campana = (frecuencia, realce, q = 1) => ({ tipo: 'filtro', modo: 'peaking', frecuencia, realce, q })
/** Un loop con un canal que se agacha con el bombo. */
const respira = (fuente, etiqueta, canal, v) => loopLlave(fuente, { etiqueta, ...(v ? { efectos: { [canal]: [sidechain(v)] } } : {}) })
/** La voz con un efecto por envío, con o sin apartarse de ella. */
const conVoz = (etiqueta, efecto, seAparta) =>
  loopLlave('voz', {
    etiqueta,
    bus: { efecto, envios: { voz: 0.8 }, ...(seAparta ? { despues: [sidechain({ canal: 'voz', sigue: true, umbral: -32, ratio: 4, ataque: 0.02, release: 0.35 })] } : {}) },
  })

const HALL = espacio('hall', { decay: 3 })
const ECO = delay('puntillo', { feedback: 0.55, mezcla: 1 })
const BUENO = { baja: 12, release: 0.42 }

const QUIEN = ['Los acordes', 'La melodía', 'Nadie']
const ARREGLOS = ['Release más corto', 'Release más largo', 'Bajar menos', 'Ataque más lento']

export default {
  id: '14.10',
  modulo: 14,
  titulo: 'Sidechain',
  subtitulo: 'Uno pega y el otro se agacha',
  minutos: 15,
  resumen: [
    'El **sidechain** es un compresor que **escucha a otro canal** (la **llave**): pega el bombo y se agachan los acordes.',
    'El compresor va en **quien se agacha**, no en quien manda.',
    'El **release** pone el ritmo: que vuelva **justo antes** del siguiente bombo. A 120 BPM hay 500 ms entre bombos.',
    'Con el **808**: poco y rápido, solo para dejar pasar el golpe. Con los acordes puedes exagerar.',
    'La llave **no tiene que oírse**: un **bombo fantasma** hace respirar a los acordes, y una voz aparta su propia reverb.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: 'El beat que respira',
      parrafos: ['El mismo beat, dos veces. Fíjate en los **acordes** cada vez que pega el bombo.'],
      sonidos: [respira('house', 'Sin sidechain'), respira('house', 'Con sidechain', 'acordes', BUENO)],
      nota: 'Los acordes **se agachan** y vuelven entre bombo y bombo. Ese vaivén mueve casi todo el house y el EDM.',
    },

    {
      tipo: 'texto',
      titulo: '¿Quién escucha a quién?',
      parrafos: ['El compresor está en los **acordes**, pero **escucha al bombo**. Ese cable se llama **llave**.'],
      llave: true,
      nota: 'En «Acordes agachados» el bombo **no se oye**… y aun así manda.',
    },

    {
      tipo: 'efecto',
      titulo: 'Cuánto se agacha',
      fuente: loopLlave('house'),
      canal: 'acordes',
      efectos: [sidechain({ umbral: 0, ratio: 4, release: 0.42 })],
      perillas: ['umbral'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Baja el **umbral**: cuanto más abajo, más se hunden los acordes en cada bombo.',
        zonas: [
          { nombre: 'Ni se nota', reduccion: { desde: 1, hasta: 3.5 } },
          { nombre: 'Se siente', reduccion: { desde: 4, hasta: 8.5 } },
          { nombre: 'Bombea', reduccion: { desde: 10 } },
        ],
        tituloBien: '¡Los tres sirven!',
        mensaje: '**1 a 3 dB** limpian sin que nadie lo note. **4 a 8** se sienten. Con **10 o más** ya es un efecto: el bombeo del EDM.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Quién se agacha?',
      rondas: [
        { pregunta: 'Escucha el beat entero. **¿Quién se agacha con el bombo?**', sonidos: [respira('melodia', 'Escuchar', 'acordes', { baja: 18, release: 0.42 })], opciones: QUIEN, ordenFijo: true, correcta: 0, explicacion: '**Los acordes**: la nota aguda se queda quieta encima.' },
        { pregunta: 'Otra vez. **¿Y ahora?**', sonidos: [respira('melodia', 'Escuchar')], opciones: QUIEN, ordenFijo: true, correcta: 2, explicacion: '**Nadie**: el bombo pega y todo lo demás sigue parejo.' },
        { pregunta: 'La última. **¿Quién se agacha?**', sonidos: [respira('melodia', 'Escuchar', 'melodia', { baja: 18, release: 0.42 })], opciones: QUIEN, ordenFijo: true, correcta: 1, explicacion: '**La melodía**: la nota aguda desaparece en cada bombo y los acordes siguen igual.' },
      ],
    },

    {
      tipo: 'respira',
      titulo: 'Que vuelva a tiempo',
      fuente: loopLlave('house'),
      canal: 'acordes',
      efecto: sidechain({ baja: 4, release: 1 }),
      objetivo: {
        tipo: 'soltar',
        rondas: [
          {
            instruccion: 'Mueve el punto: que los acordes bajen **bastante** y regresen **justo antes** del siguiente bombo.',
            meta: { baja: [8, 20], release: [0.28, 0.5] },
            solucion: { baja: 12, release: 0.42 },
            avisos: {
              poco: ['Casi no se agachan.', 'Lleva el punto más abajo: 8 dB o más.'],
              lento: ['No alcanzan a volver.', 'Llega otro bombo y siguen abajo. Lleva el punto a la izquierda.'],
              rapido: ['Vuelven demasiado rápido.', 'Suena a hipo. Lleva el punto a la derecha.'],
              mucho: ['Se hunden de más.', 'Los acordes casi desaparecen. Sube el punto.'],
            },
            tituloBien: '¡Respira!',
            explicacion: 'Bajan con el bombo y llegan arriba **justo antes** del siguiente. El **release** es el que marca ese ritmo.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: 'Haz la cuenta',
      intro: 'Entre un bombo y otro hay **60 000 ÷ BPM** milisegundos.',
      rondas: [
        {
          pregunta: 'Tu beat va a **120 BPM**, con bombo en cada tiempo. **¿Qué release los trae de vuelta a tiempo?**',
          opciones: ['100 ms', '450 ms', '900 ms'],
          correcta: 1,
          explicacion: '60 000 ÷ 120 = **500 ms** entre bombos. Un release de **450** llega justo antes.',
        },
        {
          pregunta: 'Ahora bajas el tempo a **90 BPM**. **¿Qué release te queda mejor?**',
          opciones: ['150 ms', '600 ms', '1200 ms'],
          correcta: 1,
          explicacion: '60 000 ÷ 90 = **667 ms**. Más lento el tempo, más largo el release: unos **600**.',
        },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'Ni clic ni choque',
      fuente: loopLlave('sub'),
      canal: '808',
      efectos: [sidechain({ baja: 14, ataque: 0.02, release: 0.4 })],
      perillas: ['ataque'],
      aislar: { nombre: 'Solo el 808', canal: '808' },
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Gira el **ataque**. El clic se oye mejor en **Solo el 808**.',
        zonas: [
          { nombre: 'Hace clic', clave: 'ataque', hasta: 0.0012, aislado: true },
          { nombre: 'Limpio', clave: 'ataque', desde: 0.003, hasta: 0.012 },
          { nombre: 'Llega tarde', clave: 'ataque', desde: 0.06 },
        ],
        tituloBien: '¡Unos 5 ms!',
        mensaje: 'En **cero**, el 808 se corta de golpe y truena. Muy **lento**, el bombo ya pegó cuando el 808 apenas se aparta. Entre **3 y 10 ms** no pasa ninguna de las dos.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Iguala el bombeo',
      fuente: loopLlave('house'),
      canal: 'acordes',
      efectos: [sidechain({ baja: 2, release: 0.42 })],
      objetivo: {
        tipo: 'igualar',
        clave: 'baja',
        instruccion: 'Escucha el **Original** y gira tu perilla hasta que se agachen **igual de hondo**.',
        direcciones: {
          baja: ['Te falta: el original se hunde más.', 'Te pasaste: el original se hunde menos.'],
          release: ['Te falta: el original tarda más en volver.', 'Te pasaste: el original vuelve antes.'],
        },
        rondas: [
          { valor: 14, inicial: 2, explicacion: '**14 dB**: en cada bombo los acordes casi desaparecen.', pista: 'Fíjate cuánto queda de los acordes justo en el bombo.' },
          { clave: 'release', valor: 0.12, inicial: 0.7, instruccion: 'Igual de hondo. Ahora iguala el **Release**: cuánto tardan en volver.', explicacion: '**120 ms**: vuelven enseguida y se quedan arriba casi todo el tiempo.', pista: 'Escucha si ya volvieron cuando suena el platillo.' },
        ],
      },
    },

    {
      tipo: 'respira',
      titulo: 'Hazle paso al bombo',
      fuente: loopLlave('trap'),
      canal: '808',
      efecto: sidechain({ baja: 0, release: 0.6 }),
      objetivo: {
        tipo: 'soltar',
        rondas: [
          {
            instruccion: 'Aquí nadie debe notarlo. Que el 808 baje **poco** y vuelva **rápido**: solo mientras pega el bombo.',
            meta: { baja: [4, 10], release: [0.05, 0.2] },
            solucion: { baja: 7, release: 0.12 },
            avisos: {
              poco: ['El 808 sigue encima del bombo.', 'Lleva el punto más abajo: entre 4 y 10 dB.'],
              lento: ['Se nota el hueco.', 'El 808 tarda en volver y el beat pierde peso. Lleva el punto a la izquierda.'],
              rapido: ['Ni le dio tiempo al bombo.', 'Lleva el punto un poco a la derecha.'],
              mucho: ['El 808 se quedó sin cuerpo.', 'Baja de más en cada bombo. Sube el punto.'],
            },
            tituloBien: '¡Paso libre!',
            explicacion: 'El bombo pega solo un instante y el 808 vuelve enseguida: se oyen **los dos**, sin subir a ninguno.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: '¿Todo o solo el grave?',
      parrafos: ['El bombo y el 808 chocan sobre todo **abajo**. Puedes agachar el 808 entero o solo sus graves.'],
      sonidos: [
        respira('trap', 'Sin nada'),
        respira('trap', 'Se agacha el 808 entero', '808', { baja: 9, release: 0.14 }),
        loopLlave('trap', { etiqueta: 'Se agachan solo sus graves', efectos: { 808: [{ ...campana(100, 0, 1), dinamico: { canal: 'bombo', rango: -9 } }] } }),
      ],
      nota: 'Lo último ya lo conoces: el **EQ dinámico** de la P2.3. Se nota menos, porque lo que se oye arriba no se mueve.',
    },

    {
      tipo: 'respira',
      titulo: 'El bombo fantasma',
      fuente: loopLlave('house'),
      canal: 'acordes',
      efecto: sidechain({ baja: 14, release: 0.3 }),
      objetivo: {
        tipo: 'fantasma',
        instruccion: 'Pinta tu propia **llave** y luego pon el bombo en **Mudo**.',
        tituloBien: '¡Un fantasma!',
        mensaje: 'El bombo ya no se oye, pero los acordes **lo siguen**. Así la intro respira aunque la batería no haya entrado.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'La reverb que se aparta',
      parrafos: ['La llave puede ser **la misma voz**: mientras canta, su reverb se agacha. En los huecos, vuelve.'],
      sonidos: [
        conVoz('Reverb normal', HALL),
        conVoz('Reverb que se aparta', HALL, true),
        conVoz('Eco normal', ECO),
        conVoz('Eco que se aparta', ECO, true),
      ],
      nota: 'Se entiende cada palabra **y** hay espacio. El compresor va en el canal de la reverb, **después** de ella.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué arreglas?',
      rondas: [
        { pregunta: 'Los acordes **nunca llegan a volver**: se quedan bajitos. **¿Qué mueves?**', sonidos: [respira('house', 'Así suena', 'acordes', { baja: 16, release: 1.2 })], opciones: ARREGLOS, correcta: 0, explicacion: '**Release más corto**: que terminen de volver antes del siguiente bombo.' },
        { pregunta: 'Aquí parecen tener **hipo**: brincan en cada bombo. **¿Qué mueves?**', sonidos: [respira('house', 'Así suena', 'acordes', { baja: 16, release: 0.07 })], opciones: ARREGLOS, correcta: 1, explicacion: '**Release más largo**: que suban poco a poco, hasta el siguiente bombo.' },
        { pregunta: 'El 808 hace un **clic** cada vez que se agacha. **¿Qué mueves?**', sonidos: [loopLlave('sub', { etiqueta: 'Solo el 808', solo: ['808'], efectos: { 808: [sidechain({ baja: 18, ataque: 0.0005, release: 0.4 })] } })], opciones: ARREGLOS, correcta: 3, explicacion: '**Ataque más lento**: con unos 5 ms ya no truena.' },
        { pregunta: 'El tiempo está bien, pero el **808 desaparece** en cada bombo. **¿Qué mueves?**', sonidos: [respira('trap', 'Así suena', '808', { baja: 24, release: 0.16 })], opciones: ARREGLOS, correcta: 2, explicacion: '**Bajar menos**: con 4 a 8 dB el bombo ya tiene su sitio.' },
      ],
    },

    {
      tipo: 'clasificar',
      titulo: 'Dos maneras de hacerlo',
      intro: 'Puedes usar un **compresor con llave** o dibujar una **curva de volumen** que se repite con el tempo.',
      cajas: [
        { id: 'llave', nombre: 'Compresor con llave', detalle: 'Escucha a otro' },
        { id: 'curva', nombre: 'Curva al tempo', detalle: 'Se repite sola' },
      ],
      ayuda: 'Toca una frase y luego su caja',
      rondas: [
        {
          pregunta: '¿De cuál hablamos?',
          fichas: [
            { nombre: 'Si cambias el bombo, lo sigue', caja: 'llave' },
            { nombre: 'No necesita ningún bombo', caja: 'curva' },
            { nombre: 'Un golpe fuerte agacha más', caja: 'llave' },
            { nombre: 'Siempre se mueve igual', caja: 'curva' },
          ],
          explicacion: 'La **llave** reacciona a lo que pasa; la **curva** es exacta y nunca cambia. Muchos productores usan la curva para el bombeo y la llave para hacer sitio.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**Fruity Limiter**, en **COMP**: en **SIDECHAIN** eliges quién manda. Luego, umbral, ratio, ataque y release, como aquí.',
        '**Pro-C 2** (FabFilter): la llave es la **entrada externa**, y le puedes poner un EQ para que solo oiga el golpe.',
        '**Fruity Peak Controller**: convierte el bombo en un movimiento de perilla. Su **Mute** es el bombo fantasma.',
        '**Gross Beat**: curvas de volumen que van con el tempo.',
      ],
      nota: 'Un compresor **multibanda** con llave agacha solo los graves: es primo del EQ dinámico.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu bombo manda',
      minutos: 15,
      objetivo: 'Que tu bombo pase limpio y tus acordes respiren.',
      pasos: [
        'Pon **bombo**, **808** y **acordes** en pistas distintas del Mixer.',
        'Elige la pista del **bombo**, haz clic derecho en la flecha de la pista del **808** y escoge **Sidechain to this track**.',
        'En el 808, abre **Fruity Limiter › COMP** y elige el bombo en **SIDECHAIN**.',
        'Baja el umbral y sube el ratio hasta unos **6 dB**. Que el release termine **antes** del siguiente bombo.',
        'Repite en los **acordes**, más exagerado. Apágalo y préndelo para comparar.',
      ],
      consejo: 'Si el 808 pierde peso, acorta el **release** antes de tocar el umbral.',
      reflexion: '¿Cuántos milisegundos hay entre tus bombos? ¿Cuál release te gustó más en los acordes?',
    },
  ],
}
