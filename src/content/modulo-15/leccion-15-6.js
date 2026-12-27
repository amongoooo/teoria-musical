// Lección 15.6 (se ve como P4.6) — Referencias y escucha.
// Propuesta aprobada: https://claude.ai/artifact/ASAMLDxVLeXGmf2LTL7TkC (todo como se recomendó: primero el oído y luego el dibujo, «cerca»
// en vez de «igual», cuatro lugares, un nivel más en la práctica Mezcla y, después, tu referencia en la Caja de ritmos). Las cuentas, en
// theory/referencias.js. Trae «Al lado de la referencia» (S54) y «Otros lugares» (S55). Las referencias las hace la app: no son canciones reales.
import { REF, TUYA, conProblema, suena } from '../../theory/referencias.js'

const LAS_TRES = ['Le sobra grave', 'Está turbia', 'Le falta brillo', 'La melodía quedó atrás']
const falta = (que) => ({
  sonidos: [suena([REF, conProblema(que)], 'Referencia y tuya')],
  opciones: LAS_TRES,
  mezcla: { balance: conProblema(que) },
})
/** ¿Con qué parte la comparas? */
const parte = (cual) => ({
  sonidos: [suena({ ...TUYA, parte: cual }, 'Tu pedazo'), ...['intro', 'verso', 'coro'].map((p) => suena({ ...REF, parte: p }, `Su ${p}`))],
  opciones: ['Su intro', 'Su verso', 'Su coro'],
})
/** Sin acordes ni melodía: lo que queda es el beat. */
const SOLO_BEAT = { acordes: -40, melodia: -40 }
const en = (lugar, x, etiqueta) => suena({ ...x, lugar }, etiqueta)
const RETUMBA = { cancion: 'tuya', off: { grave: 8 } }

export default {
  id: '15.6',
  modulo: 15,
  titulo: 'Referencias y escucha',
  subtitulo: 'Despierta tu oído',
  minutos: 16,
  resumen: [
    'El oído **se acostumbra** en segundos. Una canción terminada al lado lo despierta.',
    'Primero, **igual de fuerte**: lo más fuerte siempre parece mejor.',
    'No la copies. Quédate **cerca** y compara coro con coro.',
    'Si en otro lugar suena mal, pon **la referencia ahí mismo**: ¿eres tú o es el lugar?',
    'Arregla primero lo que **se repite** en varios lugares.',
  ],
  pasos: [
    // --- Con quién te comparas ---
    {
      tipo: 'elegir',
      titulo: 'Sola, sonaba bien',
      rondas: [
        {
          pregunta: 'Tu mezcla, una canción terminada y **otra vez la tuya**. **¿Qué le falta?**',
          sonidos: [suena([conProblema('brillo'), REF, conProblema('brillo')], 'Tuya, referencia, tuya')],
          opciones: ['Brillo', 'Grave', 'Volumen'],
          correcta: 0,
          pista: 'Fíjate en los **hats** cuando regresa la tuya.',
          mezcla: { balance: conProblema('brillo') },
          explicacion: 'Al principio no se notaba: tu oído **ya se había acostumbrado**. La referencia lo despertó.',
        },
      ],
    },

    {
      tipo: 'clasificar',
      titulo: '¿Te sirve de referencia?',
      cajas: [
        { id: 'si', nombre: 'Me sirve' },
        { id: 'no', nombre: 'No me sirve' },
      ],
      ayuda: 'Toca una y luego su lugar',
      rondas: [
        {
          pregunta: 'Tu canción es un **trap**. ¿Con cuáles la comparas?',
          fichas: [
            { nombre: 'Un trap que admiras', caja: 'si' },
            { nombre: 'Un trap que te sabes de memoria', caja: 'si' },
            { nombre: 'Uno con la misma energía', caja: 'si' },
            { nombre: 'Una balada', caja: 'no' },
            { nombre: 'Un concierto en vivo', caja: 'no' },
            { nombre: 'Un audio grabado de una bocina', caja: 'no' },
          ],
          explicacion: 'Sirve la que **se parece** a la tuya, ya está terminada y conoces bien. Si es otro mundo, te llevará a otro lado.',
        },
      ],
    },

    {
      tipo: 'alLado',
      titulo: 'Igual de fuerte',
      objetivo: {
        tipo: 'volumen',
        rondas: [
          {
            idea: 'La referencia suena mejor… ¿o solo **más fuerte**? Empátalas.',
            desde: 7,
            bien: '¡Igual de fuertes!',
            explicacion: 'Una canción terminada llega **unos 7 dB arriba**. Ahora sí puedes compararlas.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: 'Coro con coro',
      rondas: [
        {
          ...parte('coro'),
          pregunta: 'Suena un pedazo de tu canción. **¿Con cuál parte de la referencia lo comparas?**',
          correcta: 2,
          pista: '¿Quiénes están tocando en tu pedazo?',
          explicacion: 'Está **todo prendido**: es un coro, y se compara con un coro.',
        },
        {
          ...parte('verso'),
          pregunta: 'Otro pedazo. **¿Con cuál lo comparas?**',
          correcta: 1,
          pista: 'Hay beat, pero falta **alguien**.',
          explicacion: 'Hay beat y todavía **no entra la melodía**. Si lo comparas con su coro, vas a creer que te falta de todo.',
        },
      ],
    },

    // --- Al lado de la referencia ---
    {
      tipo: 'alLado',
      titulo: '¿Quién se pasó?',
      objetivo: {
        tipo: 'balance',
        rondas: [
          {
            idea: 'Ya van igual de fuertes. La tuya suena **turbia**.',
            desde: { acordes: 11, hats: -5 },
            bien: '¡De la misma familia!',
            explicacion: 'Los **acordes** tapaban todo y los hats casi no estaban. Se arregló con los faders, sin tocar un EQ.',
          },
          {
            idea: 'Ahora **retumba**.',
            desde: { grave: 9 },
            bien: '¡Hay piso, no temblor!',
            explicacion: 'Sobraba **bombo y 808**. En unos audífonos chicos eso ni se nota: al lado de otra canción, sí.',
          },
          {
            idea: 'La **melodía** quedó atrás.',
            desde: { melodia: -13, grave: 4 },
            bien: '¡Ya canta!',
            explicacion: 'La melodía sube y el grave le deja lugar.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le falta a la tuya?',
      rondas: [
        {
          ...falta('grave'),
          pregunta: 'Primero la referencia, luego la tuya. **¿Qué le pasa a la tuya?**',
          correcta: 0,
          pista: 'Oye lo de **abajo**: ¿cuál empuja más?',
          explicacion: 'El **grave** de la tuya se come lo demás.',
        },
        {
          ...falta('melodia'),
          pregunta: 'Otra vez. **¿Qué le pasa a la tuya?**',
          correcta: 3,
          pista: '¿Cuál de las dos podrías **tararear**?',
          explicacion: 'En la referencia la **melodía** va adelante; en la tuya hay que buscarla.',
        },
        {
          ...falta('turbia'),
          pregunta: 'La última. **¿Qué le pasa a la tuya?**',
          correcta: 1,
          pista: 'No es lo más grave: es lo que está **justo arriba**.',
          explicacion: 'Los **acordes** llenan la zona del barro y todo se junta.',
        },
      ],
    },

    {
      tipo: 'alLado',
      titulo: 'Una es un gusto, tres son un rango',
      objetivo: {
        tipo: 'rango',
        instruccion: 'Oye **tres** referencias y vuelve a la tuya.',
        tituloBien: 'Ya no es una línea: es una franja',
        mensaje: 'Donde es delgada, las tres **coinciden**: hazles caso. Donde es ancha, cada una hizo lo suyo: **decides tú**.',
      },
    },

    // --- Otros lugares ---
    {
      tipo: 'lugares',
      titulo: 'Cuatro lugares',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'La **misma mezcla**, en cuatro lugares.',
        tituloBien: 'Cada lugar se queda con algo',
        mensaje: 'El celular pierde el **grave**; el coche lo **infla**; bajito, tu oído **deja de oírlo**. Tu mezcla nunca cambió.',
      },
    },

    {
      tipo: 'lugares',
      titulo: '¿Tu mezcla o el lugar?',
      objetivo: {
        tipo: 'juzgar',
        rondas: [
          {
            idea: 'En el coche, **retumba**.',
            donde: 'coche',
            es: 'lugar',
            quien: 'graves',
            explicacion: 'A la referencia **le pasa lo mismo**. No muevas nada.',
          },
          {
            idea: 'Otra mezcla. **También retumba**.',
            donde: 'coche',
            x: { off: { grave: 8 } },
            es: 'mezcla',
            quien: 'graves',
            explicacion: 'En el mismo coche, la referencia **se aguanta**. A la tuya le sobra grave.',
          },
          {
            idea: 'Solo el beat. En el celular, **no hay bajo**.',
            donde: 'celular',
            x: { off: SOLO_BEAT, limpio: true },
            ref: { off: SOLO_BEAT },
            es: 'mezcla',
            quien: 'barro',
            explicacion: 'El 808 de la referencia **sí se asoma**: tiene suciedad. El tuyo es un tono limpio.',
          },
          {
            idea: 'Bajito, **el grave se va**.',
            donde: 'bajito',
            es: 'lugar',
            quien: 'graves',
            explicacion: 'Se va **en las dos**: a bajo volumen, el oído pierde primero el grave.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué arreglas?',
      rondas: [
        {
          pregunta: 'En el celular, tu 808 **desaparece**. El de la referencia, no. **¿Qué haces?**',
          sonidos: [en('celular', { ...REF, off: SOLO_BEAT }, 'Referencia'), en('celular', { ...TUYA, off: SOLO_BEAT, limpio: true }, 'Tuya')],
          opciones: ['Ensucio un poco el 808', 'Le subo mucho al 808', 'Nada: es el celular'],
          correcta: 0,
          pista: 'Lo que el celular no puede tocar, **no se arregla con volumen**.',
          explicacion: 'La **suciedad** le pone armónicos, y esos sí caben en una bocina chica.',
        },
        {
          pregunta: 'Tu mezcla retumba en los audífonos, en el coche **y hasta bajito**. **¿Qué haces?**',
          sonidos: [en('audifonos', RETUMBA, 'Audífonos'), en('coche', RETUMBA, 'Coche'), en('bajito', RETUMBA, 'Bajito')],
          opciones: ['Le bajo al grave', 'Nada: es el lugar', 'Le subo a todo lo demás'],
          correcta: 0,
          pista: '¿Pasa en **un** lugar o en todos?',
          explicacion: 'Si se repite **en todos lados**, es tu mezcla. Bajar uno es más limpio que subir cuatro.',
        },
        {
          pregunta: 'En este coche retumba la tuya. **También** la referencia. **¿Qué haces?**',
          sonidos: [en('coche', REF, 'Referencia'), en('coche', TUYA, 'Tuya')],
          opciones: ['Nada: es el coche', 'Le bajo al grave', 'Le quito el 808'],
          correcta: 0,
          pista: '¿La referencia también está **mal mezclada**?',
          explicacion: 'Ese coche infla el grave **de todas** las canciones. Si le bajas, en los demás lugares te va a faltar.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: 'Fuerte engaña',
      rondas: [
        {
          pregunta: 'La misma canción, dos veces. **¿Qué cambió en la mezcla?**',
          sonidos: [suena({ ...REF, vol: -12 }, 'Primero'), suena(REF, 'Después')],
          opciones: ['Nada: solo el volumen', 'Le subieron al grave', 'Le subieron al brillo'],
          correcta: 0,
          pista: 'Súbele al teléfono en la primera. ¿Sigue faltándole algo?',
          explicacion: 'Fuerte, **tu oído** oye más grave y más brillo. Mezcla siempre a un volumen fijo y cómodo, con descansos. La guía de la OMS para audífonos: 80 dB, 40 horas a la semana **como máximo**.',
        },
      ],
    },

    // --- Tuya ---
    {
      tipo: 'lugares',
      titulo: 'Tu lista',
      objetivo: {
        tipo: 'lista',
        instruccion: 'Pasa por los cuatro y marca **lo que oyes mal**.',
        x: { off: { grave: 6, melodia: -9 } },
        marcas: [
          { id: 'retumba', nombre: 'Retumba' },
          { id: 'sinbajo', nombre: 'No hay bajo' },
          { id: 'melodia', nombre: 'Melodía lejos' },
          { id: 'brillo', nombre: 'Le falta brillo' },
        ],
        repite: 'Se repite en **varios lugares**: es de tu mezcla. Lo que pasa en uno solo casi siempre es del lugar.',
        sueltas: 'Cada cosa salió en **un solo lugar**, y eso casi siempre es del lugar. Pon ahí la referencia antes de mover algo.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        {
          etiqueta: 'La que admiras',
          emociones: 'Lejos, como en otra liga',
          ejemplos: 'La que pones cuando quieres saber cómo suena algo terminado',
          sonido: suena(REF),
        },
        {
          etiqueta: 'La tuya, después',
          emociones: 'Ya no da vergüenza: da curiosidad',
          ejemplos: 'Distinta, pero sentada en la misma mesa',
          sonido: suena(TUYA),
        },
      ],
      nota: 'Parecerse no es sonar igual. Dos canciones con **el mismo balance** pueden emocionar muy distinto.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu Mixer',
      parrafos: [
        'Manda todos tus canales a un bus **«Mezcla»**, y ese bus al Máster. La referencia va **directo al Máster**: así tus efectos no la tocan.',
        'Para cambiar entre las dos, usa el **solo** de su canal en el Mixer.',
        '**Parametric EQ 2** dibuja las frecuencias que pasan. Ábrelo en los dos, sin mover ninguna banda, y mira sus siluetas.',
      ],
      nota: 'Quita la referencia **antes de exportar**. Se le olvida a todo el mundo.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu beat al lado de otro',
      minutos: 25,
      objetivo: 'Encontrar tres diferencias con una canción terminada y arreglar solo esas.',
      pasos: [
        'Elige una canción **parecida a la tuya** que conozcas de memoria y arrastra su archivo a la Playlist.',
        'Manda tus canales a un bus **«Mezcla»** y la referencia **directo al Máster**.',
        'Baja la referencia hasta que suene **igual de fuerte** que la tuya.',
        'Compara **coro con coro**, diez segundos cada una.',
        'Escribe **tres diferencias** y arregla solo esas.',
        '**Quita la referencia** y exporta.',
        'Oye tu beat en audífonos, en el celular y en un coche o una bocina. Arregla primero **lo que se repita**.',
      ],
      consejo: 'No la persigas hasta que sean iguales. Cuando ya no puedas decir qué le falta a la tuya, terminaste.',
      reflexion: '¿Cuál de las tres diferencias no habrías notado sin la referencia?',
    },
  ],
}
