// Lección 15.4 (se ve como P4.4) — La cadena de voz.
// Propuesta aprobada: https://claude.ai/artifact/8CQwA9aDruESRCuHjbFDPK (todo como se recomendó: voz calculada, se califica por lo que se oye y no
// por una receta, el afinador en dos pasos, un nivel más en la práctica Mezcla y, después, «Voz» en la Caja de ritmos). Las cuentas, en
// theory/voz.js. Trae «La cadena» (S50) y «Sílaba por sílaba» (S51).
import { delay } from '../../theory/ecos.js'
import { sidechain } from '../../theory/sidechain.js'
import { CADENA, CRUDA, DESPAREJA, NOTAS, PAREJAS, PASO_VOZ, TERMINADA, VOCES, loopVoz, sinEfecto } from '../../theory/voz.js'

const [CORTE, COMPRESOR, BRILLO, ESES] = [0, 1, 2, 3]
const QUIEN = ['Falta el corte', 'Falta el compresor', 'Falta el brillo', 'Falta el de-esser']
const con = (base, cambios) => base.map((v, k) => cambios[k] ?? v)
const COMPRIMIDA = (orden) => loopVoz({ gan: DESPAREJA, orden }, { beat: false })
const AFINADA = { real: true, tau: 0.08, soplo: CRUDA.soplo, gan: DESPAREJA.map((g) => g / 2), orden: CADENA }

export default {
  id: '15.4',
  modulo: 15,
  titulo: 'La cadena de voz',
  subtitulo: 'Del micrófono al frente del beat',
  minutos: 17,
  resumen: [
    'Primero **a mano**: el volumen y la nota de cada sílaba. Los efectos trabajan menos.',
    'En la fila **importa el orden**: cada efecto oye lo que le deja el de antes.',
    'Lo grave se quita **antes** de comprimir; las eses se cuidan **después** del brillo.',
    'La reverb y el eco, **en un envío**: lo que comprimes es la voz, no su cuarto.',
    'Para que se entienda, no siempre subes la voz: **el beat le deja lugar**.',
  ],
  pasos: [
    // --- Antes de los efectos ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál está terminada?',
      rondas: [
        {
          pregunta: 'La misma toma, al **mismo volumen**, con el mismo beat. **¿Cuál está terminada?**',
          sonidos: [loopVoz({ real: true, tau: null, soplo: CRUDA.soplo, gan: DESPAREJA }), loopVoz(AFINADA)],
          correcta: 1,
          mezclar: true,
          explicacion: 'No está más fuerte: está **pareja**, afinada y con brillo. Por eso se entiende cada sílaba.',
        },
      ],
    },

    {
      tipo: 'silabas',
      titulo: 'Sílaba por sílaba',
      objetivo: {
        tipo: 'volumen',
        rondas: [
          {
            idea: 'Una **se pierde** y otra **salta**. Empareja la frase.',
            desde: con(PAREJAS, { 1: 1, 2: -1, 4: 8, 6: -1, 7: -12, 9: 1, 11: -1 }),
            sol: PAREJAS,
            quien: [4, 7],
            bien: '¡Pareja!',
            explicacion: '«ca» baja y «no» sube. Ahora el compresor tendrá **poco trabajo**.',
          },
          {
            idea: 'Ahora son **tres**.',
            desde: con(PAREJAS, { 0: 1, 1: -9, 3: -1, 6: 9, 8: -10, 10: 1 }),
            sol: PAREJAS,
            quien: [1, 6, 8],
            bien: '¡Todas en su lugar!',
            explicacion: 'La «y» **tapaba** a las demás. Las palabras chiquitas suelen salir fuertes sin querer.',
          },
        ],
      },
    },

    {
      tipo: 'silabas',
      titulo: 'La nota que no era',
      objetivo: {
        tipo: 'nota',
        rondas: [
          {
            idea: 'Dos sílabas cayeron **fuera de la escala**. Llévalas a la franja más cercana.',
            desde: con(NOTAS, { 3: 58, 9: 61 }),
            sol: NOTAS,
            quien: [3, 9],
            bien: '¡Afinada!',
            explicacion: 'Eso hace un afinador: a cada sílaba, **la nota más cercana** que cabe en la escala.',
          },
          {
            idea: 'Otra toma. Ahora son **tres**.',
            desde: con(NOTAS, { 2: 58, 5: 56, 10: 61 }),
            sol: NOTAS,
            quien: [2, 5, 10],
            bien: '¡Ya no choca!',
            explicacion: 'Medio tono basta para chocar con los acordes. Por eso el afinador necesita saber **la escala** de tu canción.',
          },
        ],
      },
    },

    {
      tipo: 'silabas',
      titulo: '¿Qué tan rápido corrige?',
      objetivo: {
        tipo: 'velocidad',
        instruccion: 'Punteado, como salió. A color, **lo que se oye**.',
        zonas: [
          { nombre: 'Casi igual', de: 0, a: 34 },
          { nombre: 'Afinada', de: 35, a: 89 },
          { nombre: 'Robot', de: 90, a: 100 },
        ],
        tituloBien: 'El mismo afinador',
        mensaje: 'Lento, **no se nota**. Al instante, borra el temblor y salta de nota en nota: ese es el **efecto Auto-Tune**.',
      },
    },

    // --- La cadena ---
    {
      tipo: 'cadena',
      titulo: 'Cinco efectos, cinco trabajos',
      objetivo: {
        tipo: 'prender',
        instruccion: 'Prende **uno a la vez** y oye qué cambia. En azul, las eses.',
        voz: { soplo: 1, gan: DESPAREJA },
        tituloBien: 'Ya los conoces a todos',
        mensaje: 'Solos, cada uno resuelve algo. Ahora van **en fila**.',
      },
    },

    {
      tipo: 'cadena',
      titulo: '¿Quién va antes?',
      objetivo: {
        tipo: 'ordenar',
        rondas: [
          {
            idea: 'Cada «p» **hunde la voz**. Cambia el orden.',
            que: 'soplo',
            desde: ['compresor', 'corte', 'brillo', 'eses', 'cuarto'],
            bien: '¡Eso!',
            explicacion: 'El compresor ya no oye el soplo, **solo la voz**. Primero se quita lo grave; luego se empareja.',
          },
          {
            idea: 'Hay un de-esser, pero **las eses raspan**.',
            que: 'eses',
            desde: ['corte', 'compresor', 'eses', 'brillo', 'cuarto'],
            bien: '¡Calladas!',
            explicacion: 'Las eses se cuidan **después** de que el brillo las sube.',
          },
          {
            idea: 'El cuarto **llena las pausas**. Oye el silencio tras «calle».',
            que: 'pausa',
            desde: ['corte', 'cuarto', 'compresor', 'brillo', 'eses'],
            bien: '¡Silencio otra vez!',
            explicacion: 'Lo que comprimes es la voz, **no su cuarto**. Por eso la reverb suele ir aparte, en un envío.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Uno fuerte o dos suaves?',
      rondas: [
        {
          pregunta: 'Las dos bajan **lo mismo**: unos 17 dB donde más grita. Una, con **un** compresor; la otra, con **dos**. **¿En cuál se nota menos el truco?**',
          sonidos: [COMPRIMIDA(['fuerte']), COMPRIMIDA(['suave', 'suave'])],
          correcta: 1,
          mezclar: true,
          explicacion: 'Entre **dos** se reparten el trabajo y ninguno se esfuerza. El que va solo aprieta y suelta tan rápido que la voz suena **aplastada**.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué efecto falta?',
      rondas: [
        {
          ...sinEfecto('brillo'),
          pregunta: 'La misma frase, bien y mal. **¿Qué le falta a la segunda?**',
          opciones: QUIEN,
          correcta: BRILLO,
          pista: 'Suena como **detrás de una cobija**.',
          explicacion: 'Está **opaca**: sin agudos, las letras se confunden.',
        },
        {
          ...sinEfecto('eses'),
          pregunta: 'Otra vez. **¿Qué le falta?**',
          opciones: QUIEN,
          correcta: ESES,
          pista: 'Fíjate en **«pasas»**.',
          explicacion: 'Cada **ese raspa**: el brillo las subió y nadie las cuidó.',
        },
        {
          ...sinEfecto('compresor'),
          pregunta: 'Otra. **¿Qué le falta?**',
          opciones: QUIEN,
          correcta: COMPRESOR,
          pista: '¿Oíste **todas** las sílabas?',
          explicacion: 'Unas sílabas **saltan** y otras se pierden: nadie las emparejó.',
        },
        {
          ...sinEfecto('corte'),
          pregunta: 'La última. **¿Qué le falta?**',
          opciones: QUIEN,
          correcta: CORTE,
          pista: 'Oye **lo más grave**, en «pa» y «por».',
          explicacion: 'Cada «p» **retumba** abajo. Con audífonos se oye clarito; en el celular, casi nada.',
        },
      ],
    },

    // --- La voz y el beat ---
    {
      tipo: 'espacio',
      titulo: 'Que se entienda la letra',
      fuente: loopVoz(TERMINADA, { mapa: { sube: { acordes: 8 } } }),
      canal: 'acordes',
      contra: 'voz',
      efecto: { tipo: 'filtro', modo: 'peaking', frecuencia: 500, realce: 0, q: 0.6 },
      perillas: ['frecuencia', 'realce'],
      rango: { frecuencia: [200, 8000], realce: [-14, 6] },
      objetivo: {
        instruccion: 'Los acordes tapan la letra. Hazles un hueco **ancho y poco hondo**, no a la voz.',
        meta: { frecuencia: [1300, 3600], realce: [-7, -3] },
        pasado: { clave: 'realce', menor: -8, texto: 'Tan hondo, los acordes **se quedan huecos**. Con 3 a 7 dB alcanza.' },
        tituloBien: '¡Se entiende!',
        mensaje: 'La letra vive entre **1 y 4 kHz**. No subiste la voz: le hicieron lugar.',
      },
    },

    {
      tipo: 'respira',
      titulo: 'El beat se hace a un lado',
      fuente: loopVoz(TERMINADA),
      canal: 'musica',
      llave: 'voz',
      piso: 8,
      efecto: sidechain({ canal: 'voz', sigue: true, umbral: -32, baja: 7, ataque: 0.03, release: 1 }),
      objetivo: {
        tipo: 'soltar',
        rondas: [
          {
            instruccion: 'Mientras hay voz (en oro), la música baja. Que baje **1 o 2 dB** y regrese en la pausa.',
            meta: { baja: [1, 3], release: [0.12, 0.6] },
            solucion: { baja: 2, release: 0.3 },
            avisos: {
              poco: ['No se mueve.', 'La música no le deja **nada** de lugar. Que baje un poquito.'],
              mucho: ['Se nota el truco.', 'La música **se hunde** cada vez que cantas. Con 1 o 2 dB basta.'],
              rapido: ['Tiembla.', 'Vuelve entre sílaba y sílaba. Dale **más release**.'],
              lento: ['No regresa.', 'Cuando la voz calla, la música debe **volver** a llenar. Menos release.'],
            },
            tituloBien: 'Casi ni se nota',
            explicacion: 'Esa es la idea: nadie oye que el beat baja, solo que **la voz se entiende**.',
          },
        ],
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿En la fila o en un envío?',
      cajas: [
        { id: 'fila', nombre: 'En su canal' },
        { id: 'envio', nombre: 'En un envío' },
        { id: 'pista', nombre: 'Otra pista' },
      ],
      ayuda: 'Toca uno y luego su lugar',
      rondas: [
        {
          pregunta: '¿Dónde pones cada cosa de **tu voz**?',
          fichas: [
            { nombre: 'Pitcher (afinador)', caja: 'fila' },
            { nombre: 'EQ', caja: 'fila' },
            { nombre: 'Compresor', caja: 'fila' },
            { nombre: 'De-esser', caja: 'fila' },
            { nombre: 'Reverb', caja: 'envio' },
            { nombre: 'Eco', caja: 'envio' },
            { nombre: 'Dobles', caja: 'pista' },
          ],
          explicacion: 'Lo que **arregla** la voz va en su canal. Lo que **suena alrededor**, en un envío. Y un doble se canta otra vez: es **otra grabación**.',
        },
      ],
    },

    {
      tipo: 'escenario',
      titulo: 'Principal, dobles y adlibs',
      objetivo: {
        tipo: 'construir',
        voces: VOCES,
        orden: ['voz', 'dobleA', 'dobleB', 'adlibs'],
        entra: { voz: [0, 0.7], dobleA: [0, 0.72], dobleB: [0.12, 0.6], adlibs: [0, 0.75] },
        tituloBien: '¡Un coro de ti!',
        mensaje: 'La principal al centro y cerca. Los dobles **la abrazan** y los adlibs **le contestan** desde más lejos.',
      },
    },

    // --- Tuya ---
    {
      tipo: 'cadena',
      titulo: 'Tu cadena',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Toca para prender, gira para decidir cuánto y **ponlos en tu orden**.',
        orden: ['cuarto', 'eses', 'compresor', 'brillo', 'corte'],
        tituloBien: 'Esa es tu voz',
        mensaje: 'Sin soplos, sin raspar y con pausas que **callan**. No hay un orden único: hay uno que suena bien.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        {
          etiqueta: 'Seca y pegada',
          emociones: 'Te lo dice a ti, en el oído',
          ejemplos: 'Una confesión, un verso de rap, una nota de voz',
          sonido: loopVoz({ ...AFINADA, tau: 0.15, orden: CADENA.slice(0, 4) }),
        },
        {
          etiqueta: 'Robot y con eco',
          emociones: 'Alguien canta desde muy lejos, a las tres de la mañana',
          ejemplos: 'Trap melódico, un adiós, luces que pasan',
          sonido: loopVoz({ ...AFINADA, tau: 0 }, { efectos: { voz: [delay('puntillo', { tiempo: 3 * PASO_VOZ, feedback: 0.5, mezcla: 0.4 })] } }),
        },
      ],
      nota: 'La misma toma. Solo cambió **su cadena**.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu Mixer',
      parrafos: [
        'Primero **Pitcher**, con la escala de tu canción. Luego el EQ y el compresor, en el mismo canal.',
        'Como de-esser sirve **Maximus**: que baje solo la banda de arriba.',
        'La reverb y el eco, en **otro canal**: la voz les manda un poco y ese canal no se comprime.',
      ],
      nota: 'Estos no son los únicos: cualquier plugin que haga **ese trabajo** sirve.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu voz, encima de tu beat',
      minutos: 25,
      objetivo: 'Que se entienda cada palabra, con todo sonando.',
      pasos: [
        'Graba **cuatro compases** de una letra tuya, con audífonos y a un palmo del micrófono.',
        'En el Playlist, **corta** la toma y empareja a mano las sílabas que se pierden o saltan.',
        'En su canal: **Pitcher** si lo quieres, un EQ que quite lo grave, compresor, EQ de brillo y de-esser.',
        'Manda un poco a **una** reverb o a **un** eco, en otro canal.',
        'Haz que el bus **MÚSICA** le deje lugar: 1 o 2 dB.',
        'Baja todo hasta que casi no se oiga. **¿Todavía entiendes la letra?**',
        'Compara con la toma cruda, **al mismo volumen**.',
      ],
      consejo: 'Si una palabra no se entiende ni en solo, vuelve a grabarla: es más rápido que arreglarla.',
      reflexion: '¿Qué hizo más: los efectos, o emparejar las sílabas a mano?',
    },
  ],
}
