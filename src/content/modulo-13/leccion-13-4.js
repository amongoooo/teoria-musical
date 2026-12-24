// Lección 13.4 (se ve como P3.4) — La envolvente (ADSR).
// Propuesta aprobada: https://claude.ai/artifact/WrjTkn3GrXFWRQbd9CvZwR («sí, como recomiendas»: el nivel 6 de Timbre sale con la
// lección y luego la herramienta Sintetizador). La misma onda y el mismo filtro: lo único que cambia es cómo entra, se queda y se
// va cada nota. Las cuentas y los sonidos, en theory/envolvente.js. Trae «El dedo en la tecla» (L24) y «La envolvente» (S22).
// Fuera: la envolvente que mueve el filtro (P3.5) y mono, legato y glide (P3.9, P3.10).
import { conEnv, loopEnv } from '../../theory/envolvente.js'

const PLUCK = { a: 0.003, d: 0.35, s: 0, r: 0.25 }
const ORGANO = { a: 0.005, d: 0.05, s: 1, r: 0.05 }
const PAD = { a: 0.5, d: 0.8, s: 0.8, r: 1.6 }
const BASE = { a: 0.005, d: 0.3, s: 0.8, r: 0.12 }
const suena = (env, etiqueta = 'Escuchar', frase = 'acordes') => loopEnv(frase, conEnv(env), { etiqueta })

const PARTE = ['El ataque', 'El sustain', 'El release']
const cambio = (otra, frase) => ({ sonidos: [suena(BASE, 'Antes', frase), suena({ ...BASE, ...otra }, 'Después', frase)], onda: conEnv({ ...BASE, ...otra }), opciones: PARTE, ordenFijo: true, pista: '¿Cambió cómo **entra**, cómo **se queda** o cómo **se va**?' })
const dibujo = (envs, correcta, frase = 'acordes') => ({ sonidos: [suena(envs[correcta], 'Escuchar', frase)], dibujos: envs.map((e) => conEnv(e)), correcta, onda: conEnv(envs[correcta]) })

export default {
  id: '13.4',
  modulo: 13,
  titulo: 'La envolvente (ADSR)',
  subtitulo: 'Cómo entra, se queda y se va una nota',
  minutos: 15,
  resumen: [
    'La **envolvente** es el volumen de cada nota en el tiempo: con la misma onda haces un pluck, un órgano o un pad.',
    '**Ataque**: lo que tarda en llegar arriba. Corto pega; largo entra flotando.',
    '**Decay** y **sustain**: cuánto tarda en bajar y dónde se queda mientras la tecla sigue abajo.',
    '**Release**: lo que sigue sonando **después** de soltar.',
    'Si hace **clic**, dale unos milisegundos de ataque y de release.',
    'Notas rápidas piden **ataque corto**; acordes que se enciman, **menos release**.',
  ],
  pasos: [
    // --- La forma de una nota ---
    {
      tipo: 'texto',
      titulo: 'Una sierra, tres instrumentos',
      parrafos: ['Los mismos acordes, la misma onda y el mismo filtro. Lo único que cambia es **la forma de cada nota**.'],
      sonidos: [suena(PLUCK, 'Pluck'), suena(ORGANO, 'Órgano'), suena(PAD, 'Pad')],
      nota: 'La línea es el **volumen** de una nota, de que presionas la tecla a que se apaga.',
    },

    {
      tipo: 'envolvente',
      titulo: 'El dedo en la tecla',
      objetivo: {
        tipo: 'dedo',
        instruccion: 'Toca la tecla **muy corto** y luego déjala abajo **un buen rato**.',
        env: { a: 0.22, d: 0.6, s: 0.5, r: 0.9 },
        tituloBien: '¡Tu dedo manda!',
        mensaje: 'Con la tecla abajo pasan el **ataque**, el **decay** y el **sustain**. Al soltarla, desde donde vaya, empieza el **release**.',
      },
    },

    {
      tipo: 'envolvente',
      titulo: 'El ataque',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arrastra la **A**: cuánto tarda la nota en llegar arriba.',
        env: { ...BASE, a: 0.02, r: 0.2 },
        partes: ['a'],
        frase: 'acordes',
        zonas: [
          { nombre: 'Golpe', a: [0, 0.012] },
          { nombre: 'Suave', a: [0.05, 0.2] },
          { nombre: 'Entra flotando', a: [0.4, 2] },
        ],
        tituloBien: '¡Eso es el ataque!',
        mensaje: 'De un golpe a una ola. Es lo primero que oyes de una nota, y lo que más cambia **qué instrumento parece**.',
      },
    },

    {
      tipo: 'envolvente',
      titulo: 'Decay y sustain',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un solo punto: **de lado**, cuánto tarda en bajar; **arriba y abajo**, dónde se queda.',
        env: { ...BASE, d: 0.9, s: 0.85 },
        partes: ['d', 's'],
        frase: 'acordes',
        zonas: [
          { nombre: 'Pluck', d: [0.03, 0.55], s: [0, 0.12] },
          { nombre: 'Con cuerpo', s: [0.3, 0.7] },
          { nombre: 'Órgano', s: [0.96, 1] },
        ],
        tituloBien: '¡Las dos trabajan juntas!',
        mensaje: 'El decay es un **tiempo** y el sustain un **volumen**. Con el sustain al 100 % el decay no hace nada: no hay a dónde bajar.',
      },
    },

    {
      tipo: 'envolvente',
      titulo: 'El release',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arrastra la **R**: cuánto sigue sonando **después** de soltar.',
        env: { ...BASE, r: 0.08 },
        partes: ['r'],
        frase: 'golpes',
        zonas: [
          { nombre: 'Cortado', r: [0, 0.04] },
          { nombre: 'Natural', r: [0.15, 0.6] },
          { nombre: 'Se queda flotando', r: [1.2, 4] },
        ],
        tituloBien: '¡Eso es el release!',
        mensaje: 'Corto deja **silencios** que marcan el ritmo. Largo hace un colchón que une un acorde con otro.',
      },
    },

    // --- De oído ---
    {
      tipo: 'elegir',
      titulo: '¿Qué parte cambió?',
      rondas: [
        { pregunta: 'Antes y después. **¿Qué cambió?**', ...cambio({ a: 0.5 }), correcta: 0, explicacion: '**El ataque**: antes pegaba y ahora entra poco a poco.' },
        { pregunta: 'Otro. **¿Qué cambió?**', ...cambio({ r: 2 }, 'golpes'), correcta: 2, explicacion: '**El release**: ya no hay silencio entre los acordes.' },
        { pregunta: 'El último. **¿Qué cambió?**', ...cambio({ s: 0.08 }), correcta: 1, explicacion: '**El sustain**: pega igual, pero ya no se queda.' },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál es su dibujo?',
      rondas: [
        { pregunta: '**¿Cuál de estos suena?**', ...dibujo([PAD, PLUCK, ORGANO], 0), opciones: ['Entra lento', 'Golpe que se apaga', 'Se sostiene'], explicacion: 'Sube **poco a poco**: la línea empieza inclinada.', pista: 'Fíjate en el principio: ¿pega o va entrando?' },
        { pregunta: 'Otro. **¿Cuál es?**', ...dibujo([ORGANO, PLUCK, { ...ORGANO, r: 2 }], 1), opciones: ['Se sostiene', 'Golpe que se apaga', 'Se sostiene y deja cola'], explicacion: 'Pega y **baja hasta cero** aunque la tecla siga abajo.', pista: '¿Se queda sonando mientras la tecla está abajo?' },
        { pregunta: 'El último. **¿Cuál es?**', ...dibujo([ORGANO, { ...ORGANO, r: 2 }, { ...ORGANO, a: 0.4 }], 1, 'golpes'), opciones: ['Se sostiene', 'Se sostiene y deja cola', 'Entra lento'], explicacion: 'El final es lo que cuenta: después de soltar, **sigue sonando**.', pista: 'Ahora escucha el final de cada acorde.' },
      ],
    },

    {
      tipo: 'envolvente',
      titulo: 'Iguala la envolvente',
      objetivo: {
        tipo: 'igualar',
        instruccion: 'Escucha el **Original** y mueve el tuyo hasta que suenen **igual**.',
        frase: 'acordes',
        rondas: [
          { env: { ...BASE, a: 0.3 }, partes: ['a'], inicial: { a: 0.005 }, explicacion: 'Casi un tercio de segundo: **entra suave**, pero alcanza a llegar arriba.' },
          { env: { ...BASE, d: 0.28, s: 0.15 }, partes: ['d', 's'], inicial: { d: 1.4, s: 0.75 }, explicacion: 'Baja **rápido** y se queda **muy abajo**: casi un pluck.' },
        ],
      },
    },

    // --- Tres problemas de verdad ---
    {
      tipo: 'envolvente',
      titulo: 'El clic',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Este bajo **truena** en cada nota. Mueve la **A** y la **R** hasta limpiarlo, y luego pásate.',
        env: { a: 0.001, d: 0.3, s: 1, r: 0.005 },
        partes: ['a', 'r'],
        frase: 'bajo',
        clic: true,
        zonas: [
          { nombre: 'Con clic', a: [0, 0.0025] },
          { nombre: 'Limpio', a: [0.004, 0.03], r: [0.02, 0.3] },
          { nombre: 'Ya no pega', a: [0.1, 2] },
        ],
        tituloBien: '¡Adiós al clic!',
        mensaje: 'Truena cuando la onda aparece o se corta **de golpe**. Con unos **5 a 20 ms** en cada orilla se quita y el bajo sigue pegando.',
      },
    },

    {
      tipo: 'envolvente',
      titulo: 'La nota que nunca llega',
      objetivo: {
        tipo: 'arreglar',
        falla: 'llega',
        instruccion: 'La melodía es rápida y casi **no se oye**. Arréglala con el ataque.',
        env: { ...BASE, a: 0.6 },
        partes: ['a'],
        frase: 'rapida',
        solucion: { a: 0.01 },
        avisos: { llega: ['Todavía no alcanza a llegar.', 'Cada nota dura muy poco. Dale menos ataque.'] },
        tituloBien: '¡Ahora sí se oye!',
        tituloMal: 'Con un ataque de 10 ms llega.',
        explicacion: 'Cada nota dura unos **160 ms**. Con un ataque más largo que eso, la sueltas **antes de que llegue arriba**. No le faltaba volumen.',
      },
    },

    {
      tipo: 'envolvente',
      titulo: 'Los acordes se enciman',
      objetivo: {
        tipo: 'arreglar',
        falla: 'enciman',
        instruccion: 'Un acorde se mete en el otro. Que se despidan **sin lodo y sin cortarse**.',
        env: { ...BASE, a: 0.03, r: 3.2 },
        partes: ['r'],
        frase: 'acordes',
        solucion: { r: 0.5 },
        avisos: {
          lodo: ['Todavía se enciman.', 'El primero sigue sonando cuando entra el otro. Menos release.'],
          hueco: ['Ahora se cortan de golpe.', 'Te pasaste. Deja que respiren un poco más.'],
        },
        tituloBien: '¡Limpio y sin huecos!',
        tituloMal: 'Medio segundo es lo que cabe.',
        explicacion: 'Entre un acorde y otro hay **medio segundo**. El release se apaga justo ahí.',
      },
    },

    // --- En tu canción ---
    {
      tipo: 'emparejar',
      titulo: 'Cada papel, su forma',
      rondas: [
        {
          pregunta: 'Escucha y une cada sonido con su papel.',
          parejas: [
            { sonido: suena({ a: 0.4, d: 0.8, s: 0.85, r: 2 }, 'Escuchar'), nombre: 'Un colchón', detalle: 'entra lento y se queda flotando' },
            { sonido: suena(PLUCK, 'Escuchar', 'rebote'), nombre: 'Marcar el ritmo', detalle: 'pega y se apaga' },
            { sonido: suena(ORGANO), nombre: 'Un órgano', detalle: 'suena parejo hasta que sueltas' },
            { sonido: suena({ a: 0.005, d: 0.4, s: 0.6, r: 0.06 }, 'Escuchar', 'bajo'), nombre: 'El bajo', detalle: 'pega, se sostiene y se corta limpio' },
          ],
          explicacion: 'Antes de elegir un sonido, piensa **qué tiene que hacer** en la canción. La envolvente casi sale sola.',
        },
      ],
    },

    {
      tipo: 'envolvente',
      titulo: 'Del pad al pluck',
      objetivo: {
        tipo: 'arreglar',
        falla: 'pluck',
        instruccion: 'Este pad **tapa el beat**. Con los tres puntos, vuélvelo un **pluck** que rebote.',
        env: { a: 0.45, d: 1.2, s: 0.9, r: 1.8 },
        partes: ['a', 'd', 's', 'r'],
        frase: 'rebote',
        beat: true,
        solucion: { a: 0.003, d: 0.3, s: 0, r: 0.2 },
        avisos: {
          entra: ['Todavía entra lento.', 'Un pluck pega desde el principio: menos ataque.'],
          sostiene: ['Pega, pero se queda.', 'Baja el sustain hasta abajo y acorta el decay.'],
          cola: ['Ya casi. Deja mucha cola.', 'Menos release: que se calle entre golpe y golpe.'],
          corta: ['Ahora es solo un clic.', 'Dale un poco más de decay para que se oiga el acorde.'],
        },
        tituloBien: '¡Ahora rebota con el beat!',
        tituloMal: 'Así es un pluck.',
        explicacion: 'La onda, el filtro y los acordes son **los mismos**. Solo cambiaste la forma.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Ataque corto', emociones: 'Urgente, juguetón, dan ganas de moverse', ejemplos: 'Un verso que rebota, un coro que baila', sonido: suena({ ...PLUCK, d: 0.25 }, 'Escuchar', 'rebote') },
        { etiqueta: 'Ataque largo', emociones: 'Calma, espacio, algo que se acerca', ejemplos: 'Una intro, un puente, el momento de cerrar los ojos', sonido: suena({ a: 0.6, d: 1, s: 0.9, r: 1.5 }) },
      ],
      nota: 'Un truco: el **mismo acorde** como pad en el verso y como pluck en el coro. La canción cambia y nadie nota que es el mismo.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**En FL Studio**, la envolvente del volumen está en los ajustes del canal, con sus perillas **ATT**, **DEC**, **SUS** y **REL**. También puedes arrastrar el dibujo.',
        '**En Serum 2**, la **Env 1** siempre maneja el volumen.',
        'Vas a ver dos más: **Delay** espera antes de empezar y **Hold** se queda arriba un momento antes de bajar.',
      ],
      nota: 'Al terminar se abre el **Sintetizador**, en Herramientas: onda, filtro y envolvente para hacer tus propios sonidos.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un acorde, tres papeles',
      minutos: 15,
      objetivo: 'Sacar tres instrumentos de la misma onda cambiando solo la envolvente.',
      pasos: [
        'Escribe una progresión de **4 compases** en **3x Osc**, con una **sierra**.',
        '**Clona** el canal dos veces.',
        'Cambia solo la envolvente del **volumen**: un **pluck**, un **órgano** y un **pad**.',
        'Haz uno de los tres en **Serum 2**.',
        'Ponlos con tu beat y escribe cuál va en el **verso** y cuál en el **coro**.',
      ],
      consejo: 'Al pluck dale **notas cortas** que reboten con la batería; al pad, acordes largos.',
      reflexion: '¿Qué cambió más la canción: el acorde o la forma de tocarlo?',
    },
  ],
}
