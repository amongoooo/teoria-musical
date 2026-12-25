// Lección 13.13 (se ve como P3.13) — De la idea al preset.
// Propuesta aprobada: https://claude.ai/artifact/56m7L9MMSpFY8GSaGo8UNR (todo como se recomendó: primero la lección con el nivel 15 de Timbre
// y luego Macro y Espacio en el Sintetizador). Cuentas y sonidos en theory/preset.js y theory/macro.js. Trae «Retrato hablado» (S43) y «Tu
// perilla» (S44). Fuera: mandar presets por link y arpegiadores.
import { espacio } from '../../theory/espacios.js'
import { SUBE, cartas, frasePreset, oirSonido, ondaDe, rieles, sonidoDe, sonidoMacro } from '../../theory/preset.js'

/** Un sonido escrito en cuatro palabras, en la melodía de siempre. */
const suena = (texto, etiqueta, { frase = 'melodia', ...opciones } = {}) => frasePreset(frase, ondaDe(cartas(texto)), { etiqueta, ...opciones })
const conAire = (texto, etiqueta, reverb, eco = 0) => oirSonido(sonidoDe(cartas(texto), { espacio: { reverb, eco } }), 'melodia', { etiqueta })
const LLUVIA = 'campana golpe medio quieto'
const PALABRAS = { onda: ['Áspero', 'Hueco'], forma: ['De golpe', 'Se funde'], brillo: ['Oscuro', 'Brillante'], mueve: ['Nervioso', 'Respira'] }
const PRUEBA = 'cuadrada golpe claro quieto'

export default {
  id: '13.13',
  modulo: 13,
  titulo: 'De la idea al preset',
  subtitulo: 'Lo que imaginas, hecho sonido y guardado',
  minutos: 17,
  resumen: [
    'Un sonido son **cuatro respuestas**: de qué está hecho, cómo entra y se va, qué tan claro es y qué se mueve.',
    'De un sonido ya hecho al tuyo: cambia **una cosa a la vez** y vuelve a oír.',
    'Una **macro** es una perilla que mueve varias cosas juntas, cada una con su 0 y su 100.',
    'Apaga la reverb antes de darlo por terminado, y pruébalo **grave, agudo, en acorde y con el beat**.',
    'Un buen nombre dice **qué es y cómo suena**.',
  ],
  pasos: [
    // --- La idea ---
    {
      tipo: 'texto',
      titulo: 'Tres ideas',
      parrafos: ['La **misma melodía**, tres ideas distintas. Nadie toca otra nota: lo que cambia es **el sonido**.'],
      sonidos: [conAire(LLUVIA, 'Lluvia en la ventana', 0.6, 0.6), conAire('sierra sostiene claro late', 'Neón', 0.25), conAire('cuadrada golpe medio tiembla', 'Juguete viejo', 0)],
      nota: 'Un preset empieza **antes** de tocar una perilla: con una idea que puedas decir en una frase.',
    },

    {
      tipo: 'clasificar',
      titulo: 'De la palabra a la perilla',
      cajas: [
        { id: 'onda', nombre: 'Onda', detalle: 'De qué está hecho' },
        { id: 'forma', nombre: 'Forma', detalle: 'Cómo entra y se va' },
        { id: 'brillo', nombre: 'Brillo', detalle: 'Qué tan claro es' },
        { id: 'mueve', nombre: 'Movimiento', detalle: 'Qué va y viene' },
      ],
      ayuda: 'Toca una palabra y luego su parte',
      rondas: [
        {
          pregunta: '¿En qué **parte** del sonido vive cada palabra?',
          fichas: Object.entries(PALABRAS).flatMap(([caja, l]) => l.map((nombre) => ({ nombre, caja }))),
          explicacion: 'Una palabra te dice **qué perilla buscar**: «se funde» es la envolvente; «respira», un LFO lento.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál se acerca más?',
      rondas: [
        {
          pregunta: 'Te piden: «que suene **más lejos**». **¿Cuál?**',
          sonidos: [conAire('sierra sostiene claro quieto', 'Como estaba', 0), conAire('sierra sostiene oscuro quieto', 'A', 0.8), conAire('sierra golpe claro quieto', 'B', 0)],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**A**: más oscuro y con más cuarto alrededor. De lejos, lo primero que se pierde es el brillo.',
        },
        {
          pregunta: 'Te piden: «que **entre más suave**». **¿Cuál?**',
          sonidos: [suena('cuadrada golpe medio quieto', 'Como estaba'), suena('cuadrada golpe oscuro quieto', 'A'), suena('cuadrada lento medio quieto', 'B')],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 1,
          explicacion: '**B**: cambió el **ataque**. En la otra se fue el brillo, pero cada nota sigue entrando de golpe.',
        },
        {
          pregunta: 'Te piden: «que esté **nervioso**». **¿Cuál?**',
          sonidos: [suena('sierra sostiene medio quieto', 'Como estaba'), suena('sierra sostiene medio tiembla', 'A'), suena('sierra sostiene claro quieto', 'B')],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**A**: el tono **tiembla** y no se queda quieto. Más brillo lo hace más claro, no más nervioso.',
        },
      ],
    },

    // --- El retrato ---
    {
      tipo: 'retrato',
      titulo: 'Cuatro preguntas',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Toca cada carta y oye qué le pasa al sonido.',
        cartas: cartas('sierra sostiene medio quieto'),
        tituloBien: '¡Siempre en ese orden!',
        mensaje: 'Onda, forma, brillo y movimiento. Con cuatro respuestas ya tienes **81 sonidos** distintos.',
      },
    },

    {
      tipo: 'retrato',
      titulo: 'Retrato hablado',
      objetivo: {
        tipo: 'armar',
        instruccion: 'Oye el **Original** y arma el tuyo.',
        rondas: [
          { idea: 'Una cajita de música', meta: cartas('campana golpe claro quieto'), empieza: cartas('sierra sostiene medio quieto'), explicacion: 'Metal, un golpe y nada más. Lo que **no** se mueve también es una decisión.' },
          { idea: 'Algo que respira en el fondo del mar', meta: cartas('sierra lento oscuro late'), empieza: cartas('cuadrada golpe medio quieto'), explicacion: 'Entra lento y oscuro: está **lejos**. El brillo que late lo hace parecer vivo.' },
          { idea: 'Un videojuego viejo que canta', meta: cartas('cuadrada sostiene claro tiembla'), empieza: cartas('sierra lento medio quieto'), explicacion: 'La cuadrada es la **consola**; el temblor es lo que la hace **cantar**.' },
        ],
      },
    },

    {
      tipo: 'retrato',
      titulo: 'Una cosa a la vez',
      objetivo: {
        tipo: 'armar',
        una: true,
        instruccion: 'El tuyo **casi** es. Solo puedes cambiar **una carta**.',
        rondas: [
          { idea: 'Una campana, pero que no pegue', meta: cartas('campana lento medio quieto'), empieza: cartas('campana golpe medio quieto'), explicacion: 'Solo cambió **cómo entra**: el mismo metal, sin el golpe.' },
          { idea: 'El mismo pad, del otro lado de la pared', meta: cartas('sierra sostiene oscuro tiembla'), empieza: cartas('sierra sostiene claro tiembla'), explicacion: 'Una pared se come lo **agudo**. Lo demás sigue igual.' },
        ],
      },
    },

    // --- Tu perilla ---
    {
      tipo: 'macro',
      titulo: 'Una perilla, tres cambios',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Gírala. La rayita dice por dónde va cada cosa.',
        rieles: SUBE,
        tituloBien: 'Eso es una macro',
        mensaje: 'Un solo dedo, tres cambios. El brillo y la suciedad **suben** mientras el espacio **baja**.',
      },
    },

    {
      tipo: 'macro',
      titulo: 'Que cuente algo',
      objetivo: {
        tipo: 'contar',
        instruccion: 'En **0**, lejos y oscuro. En **100**, encima de ti: claro y sucio. Arrastra el 0 y el 100 de cada línea.',
        rieles: rieles([0.35, 0.5], [0.25, 0.8], [0.1, 0.2]),
        solucion: SUBE,
        avisos: {
          brillo: 'El **brillo** cambia muy poco: en 0 oscuro y en 100 claro.',
          reverb: 'El **espacio** va al revés: en 0 tiene que estar lejos.',
          sucio: 'La **suciedad** casi no se mueve: súbele a su 100.',
        },
        tituloBien: '¡Ahora se acerca!',
        tituloMal: 'Va así: gírala despacio.',
        explicacion: 'Una cosa puede **bajar** mientras las otras **suben**. Es una subida entera con un solo dedo.',
      },
    },

    // --- Terminarlo ---
    {
      tipo: 'efecto',
      titulo: '¿Y sin la reverb?',
      fuente: suena('sierra golpe oscuro quieto'),
      efectos: [espacio('hall', { decay: 3.2, mezcla: 0.6 })],
      perillas: ['mezcla'],
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Con reverb, casi todo parece bonito. **Quítala** y oye qué queda.',
        zonas: [{ nombre: 'Con mucha', clave: 'mezcla', desde: 0.5 }, { nombre: 'Con poca', clave: 'mezcla', desde: 0.05, hasta: 0.3 }, { nombre: 'Sin efecto', ab: 'sin' }],
        tituloBien: 'Eso es lo que hiciste tú',
        mensaje: 'Si sin ella el sonido **se cae**, todavía le falta algo antes: onda, forma, brillo o movimiento.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Pruébalo donde va a vivir',
      parrafos: ['El **mismo preset** en cuatro lugares. Hasta que pasa los cuatro, solo es una nota bonita.'],
      sonidos: [suena(PRUEBA, 'Grave', { frase: 'grave' }), suena(PRUEBA, 'Agudo', { frase: 'aguda' }), suena(PRUEBA, 'En acorde', { frase: 'acordes' }), suena(PRUEBA, 'Con el beat', { frase: 'rapida', beat: true })],
      nota: 'No tiene que servir en los cuatro. Pero que lo **sepas tú**, y no a media canción.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué prueba no pasó?',
      rondas: [
        {
          pregunta: 'En acordes graves se hace **lodo**. **¿Qué pruebas primero?**',
          sonidos: [suena('sierra lento oscuro quieto', 'Melodía'), suena('sierra lento oscuro quieto', 'En acorde grave', { frase: 'acordesGraves' })],
          opciones: ['Subir el acorde una octava', 'Que entre más lento', 'Cerrarle más el brillo', 'Ponerle reverb'],
          correcta: 0,
          pista: '¿El problema es el sonido o **dónde** lo tocas?',
          explicacion: 'Tan abajo, tres notas juntas **chocan** con cualquier sonido. Más arriba, el mismo preset respira.',
        },
        {
          pregunta: 'En lo grave, en un celular, **desaparece**. **¿Qué carta cambias?**',
          sonidos: [suena('sierra sostiene oscuro quieto', 'Melodía'), suena('sierra sostiene oscuro quieto', 'Grave', { frase: 'grave' })],
          opciones: ['El brillo: más claro', 'La forma: que entre lento', 'El movimiento: que tiemble', 'La forma: que se apague antes'],
          correcta: 0,
          pista: 'Una bocina chica no toca lo grave. ¿Qué le falta **arriba**?',
          explicacion: 'Un celular no toca esa nota, pero sí sus **armónicos**. Si el filtro los quita, no queda nada que oír.',
        },
        {
          pregunta: 'Con notas rápidas y el beat, **casi no se oye**. **¿Qué carta cambias?**',
          sonidos: [suena('cuadrada lento claro quieto', 'Melodía lenta'), suena('cuadrada lento claro quieto', 'Rápida, con el beat', { frase: 'rapida', beat: true })],
          opciones: ['La forma: que entre de golpe', 'El brillo: más oscuro', 'La onda: una campana', 'El movimiento: que lata'],
          correcta: 0,
          pista: '¿Cada nota **alcanza a llegar** arriba?',
          explicacion: 'Cada nota se va **antes de terminar de entrar**. Con un ataque corto llega a tiempo.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: 'Un nombre que encuentres',
      rondas: [
        {
          pregunta: 'Dentro de tres meses buscas un sonido corto y frío. **¿Cuál abres?**',
          opciones: ['Pluck lluvia corto', 'Nuevo 14 final', 'El bueno', 'asdf 2'],
          correcta: 0,
          explicacion: 'Dice **qué es** (un pluck) y **cómo suena**. Los otros habría que abrirlos uno por uno.',
        },
        {
          pregunta: 'Es un bajo de cuadrada, oscuro, que late. **¿Cómo lo guardas?**',
          opciones: ['Bajo oscuro late', 'Cuadrada 420 Hz', 'Bajo', 'Canción de Ana'],
          correcta: 0,
          explicacion: 'Primero **para qué sirve** y luego **cómo suena**: así, en la lista, todos tus bajos quedan juntos.',
        },
      ],
    },

    // --- Tuyo ---
    {
      tipo: 'preset',
      titulo: 'Tu idea, tu preset',
      objetivo: {
        ideas: ['Lluvia', 'Neón', 'Cueva', 'Metal', 'Humo', 'Juguete'],
        cartas: cartas('sierra sostiene medio quieto'),
        tituloBien: '¡Ya es tuyo!',
        mensaje: 'Te espera en el **Sintetizador**, entre tus sonidos.',
        sinGuardar: ['No se pudo guardar.', 'Tu navegador no deja guardar aquí. Puedes seguir con la lección.'],
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'La perilla en 0', emociones: 'Un recuerdo, alguien que ya se fue', ejemplos: 'El principio, cuando la voz todavía no entra', sonido: oirSonido(sonidoMacro(SUBE, 0), 'pulso') },
        { etiqueta: 'La perilla en 100', emociones: 'Lo que sientes ahora, sin filtro', ejemplos: 'El último coro, con todo encima', sonido: oirSonido(sonidoMacro(SUBE, 1), 'pulso') },
      ],
      nota: 'Es **el mismo preset**. Entre uno y otro puede caber una canción entera.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**3x Osc** (FL Studio): la onda está en sus tres osciladores; la forma, el brillo y el movimiento, en los ajustes del canal, donde viven la envolvente, el filtro y el LFO.',
        '**Patcher** (FL Studio): junta un sinte y sus efectos en **uno solo**, y ahí pones **tus propias perillas**.',
        '**Serum**: esa perilla que mueve varias cosas se llama **Macro**.',
      ],
      nota: 'Las cuatro preguntas son las mismas en **cualquier** sintetizador. Solo cambia dónde está cada perilla.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un preset tuyo, de la onda al efecto',
      minutos: 25,
      objetivo: 'Hacer un sonido desde una idea, con una perilla que lo transforme, y guardarlo con su nombre.',
      pasos: [
        'Escribe tu idea en **tres palabras**, antes de abrir nada.',
        'Abre **Patcher** y agrega **3x Osc**, un **Parametric EQ 2** y un **Reeverb 2**.',
        'Responde las **cuatro preguntas**, en orden: onda, forma, brillo y movimiento.',
        'En la pestaña **Surface** pon una perilla y, en **Map**, conéctala al corte del EQ y a la mezcla de la reverb.',
        'Pruébalo **grave, agudo, en acorde** y con tu beat.',
        'En el menú del plugin, **Save preset as**, con un nombre que diga qué es y cómo suena.',
        'Úsalo en **una canción** esta semana.',
      ],
      consejo: 'Si te pierdes, vuelve a tus tres palabras y cambia una sola cosa.',
      reflexion: '¿Alguien que oiga tu preset adivinaría alguna de tus tres palabras?',
    },
  ],
}
