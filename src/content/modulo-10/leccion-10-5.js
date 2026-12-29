// Lección 10.5 (se ve como P5.5) — Proyecto final.
// Propuesta aprobada: https://claude.ai/artifact/TP8ZcXXjx9aMAKFAGncHzb (todo como se recomendó). Junta lo de las cuatro lecciones de antes: de qué trata la
// canción, oírla como si no fuera tuya, y soltarla. Las canciones se calculan en theory/proyecto.js. Trae «Las notas» (S68) y «La hoja» (S69), y su reto
// va en cinco sesiones. La app nunca califica TU canción: solo guarda tu hoja.
import { ajuste } from '../../theory/clima.js'
import { SANA, arma, cancionDe, oir } from '../../theory/proyecto.js'

const PARTIDA = { forma: 0, verso: 0, voz: 1, fin: 0 }
/** Del puente al final, de una de las canciones de «La hoja». */
const finalDe = (fin) => ({ partes: cancionDe({ ...PARTIDA, fin }).partes.slice(5) })
/** Dos versiones, igual de fuertes. */
const version = (c, etiqueta) => oir(c, { fuerza: 0.11 }, etiqueta)
const AYER_HOY = { opciones: ['Con la de ayer', 'Con la de hoy'], ordenFijo: true }

const DECIDE = [
  { id: 'si', nombre: 'Te ayuda a elegir' },
  { id: 'no', nombre: 'Le queda a todo' },
]
const ESTA = [
  { id: 'hoy', nombre: 'Arréglalo hoy' },
  { id: 'ir', nombre: 'Déjala ir' },
]

export default {
  id: '10.5',
  modulo: 10,
  titulo: 'Proyecto final',
  subtitulo: 'Una canción tuya, de principio a fin',
  minutos: 16,
  resumen: [
    'Antes de abrir FL Studio, escribe **una frase** que te ayude a elegir.',
    'Óyela **entera y sin tocar nada**. Marca el momento y di qué pasó.',
    'Casi siempre es una de cuatro: **tarda en llegar, no crece, algo se estorba o no termina**.',
    'Arregla en orden: **la forma, quién toca, la mezcla y el máster**.',
    'No preguntes si les gusta. Pregunta **qué le cambiarían**.',
  ],
  pasos: [
    // --- De qué trata ---
    {
      tipo: 'siente',
      titulo: 'La misma, con dos finales',
      frase: '«Ya me fui, pero dejé la luz prendida»',
      lados: [
        { etiqueta: 'Termina con todos', emociones: 'Se va en grande', ejemplos: 'Cierra la puerta y no voltea', sonido: oir(finalDe(0)) },
        { etiqueta: 'Termina casi sola', emociones: 'Se va, pero algo se queda', ejemplos: 'La casa vacía, con un foco encendido', sonido: oir(finalDe(1)) },
      ],
      nota: '¿Cuál **dice esa frase**? Cuando sabes de qué trata tu canción, el final casi se decide solo.',
    },

    {
      tipo: 'clasificar',
      titulo: 'Una frase que decide',
      ayuda: 'Toca una frase y luego su caja',
      rondas: [
        {
          pregunta: '¿Cuál te ayuda a elegir **cómo suena**?',
          cajas: DECIDE,
          fichas: [
            { nombre: 'Una canción triste', caja: 'no' },
            { nombre: 'Manejo de noche y no quiero llegar', caja: 'si' },
            { nombre: 'Un tema para todos', caja: 'no' },
            { nombre: 'Bailo para no llamarte', caja: 'si' },
          ],
          explicacion: 'De «manejo de noche» salen un pulso parejo y un coro que **no tiene prisa**. De «una canción triste» no sale nada: le queda a miles.',
        },
        {
          pregunta: 'Lo mismo, con **otras cuatro**',
          cajas: DECIDE,
          fichas: [
            { nombre: 'Hoy salió bien y nadie me lo va a quitar', caja: 'si' },
            { nombre: 'Algo con buena vibra', caja: 'no' },
            { nombre: 'Mi mamá baila sola en la cocina', caja: 'si' },
            { nombre: 'El amor', caja: 'no' },
          ],
          explicacion: 'Las que sirven traen **a alguien, un lugar o un momento**. Con eso ya puedes decir que sí o que no a cada sonido.',
        },
      ],
    },

    {
      tipo: 'hoja',
      titulo: 'La hoja',
      objetivo: {
        tipo: 'explorar',
        frases: ['Manejo de noche y no quiero llegar', 'Ya me fui, pero dejé la luz prendida', 'Hoy salió bien y nadie me lo va a quitar'],
        tituloBien: 'Eso cabe en una hoja.',
        mensaje: 'Una frase y cuatro decisiones, **una por cada lección** de este módulo. Más adelante haces la tuya.',
      },
    },

    // --- Oírla como si no fuera tuya ---
    {
      tipo: 'texto',
      titulo: 'Lo oíste cien veces',
      parrafos: [
        'Oír algo varias veces hace que **te guste más**, al menos un tiempo. Llega un punto en que ya no sabes si es bueno o si te acostumbraste.',
        'Por eso conviene **dormir** antes de juzgarla. Al otro día, óyela **entera, de lejos y sin tocar nada**.',
        'Solo anota **en qué momento** te saca de ella. Arreglar viene después.',
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Cuatro cosas que se notan',
      parrafos: ['Casi todo lo que te saca de una canción es **una de estas**.'],
      fichas: {
        nombre: 'Qué pasa',
        filas: [
          { nombre: 'Tarda en llegar', texto: 'Pasa mucho rato antes de que cambie', sonido: oir(arma('V8C2')) },
          { nombre: 'No crece', texto: 'Entra el coro y suena igual de lleno', sonido: oir(arma('L2K2')) },
          { nombre: 'Algo se estorba', texto: 'Dos cosas hablan al mismo tiempo', sonido: oir(arma('X2')) },
          { nombre: 'No termina', texto: 'Se acaba, pero no cierra', sonido: oir(arma('K2', 0.62)) },
        ],
      },
    },

    {
      tipo: 'notas',
      titulo: 'Las notas',
      objetivo: {
        rondas: [
          {
            idea: '**¿En qué momento te saca?**',
            cancion: arma('IVVVVCWCF'),
            sana: SANA,
            desde: 0,
            fallas: [{ causa: 'tarda', en: [2, 3, 4], pin: 3 }],
            pista: 'Oye **cuánto esperas** antes de que cambie.',
            bien: '¡Eso! Se tardaba.',
            explicacion: 'Eran **cuatro versos** antes del coro. Ahora llega a los nueve segundos.',
          },
          {
            idea: '¿Y en esta? **Óyela completa.**',
            cancion: arma('IVCXCPCF'),
            sana: SANA,
            desde: 3,
            fallas: [{ causa: 'estorba', en: [3] }],
            pista: 'Compara **el primer verso con el segundo**.',
            bien: '¡Eso! Dos melodías a la vez.',
            explicacion: 'En el segundo verso, otra melodía **le habla encima**. Bastó con callarla.',
          },
          {
            idea: 'Aquí hay **dos cosas**. Pon una nota en cada una.',
            cancion: arma('ILKLKPK', 0.62),
            sana: SANA,
            desde: 1,
            fallas: [
              { causa: 'crece', en: [2, 4] },
              { causa: 'termina', en: [6] },
            ],
            pista: 'Compara el coro **con lo de antes**, y oye los últimos segundos.',
            bien: '¡Eso! Las dos.',
            explicacion: 'El verso ya lo tenía todo: **el coro no crecía**. Y al final le faltaba **su último acorde**.',
          },
        ],
      },
    },

    {
      tipo: 'cadena',
      titulo: '¿Qué arreglas primero?',
      objetivo: {
        tipo: 'arreglos',
        rondas: [
          {
            idea: 'Tienes notas de todo. **Ponlas en orden.**',
            desde: ['master', 'mezcla', 'quien', 'forma'],
            bien: '¡Eso! De lo grande a lo fino.',
            explicacion: 'Primero **qué partes hay**, luego **quién toca**, después **la mezcla** y al final **el máster**. De nada sirve mezclar un verso que vas a quitar.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Mejor o solo distinta?',
      rondas: [
        {
          pregunta: 'Quieres que **el coro se levante**. ¿Con cuál te quedas?',
          sonidos: [version(arma('L2K2'), 'La de ayer'), version(arma('V2C2'), 'La de hoy')],
          ...AYER_HOY,
          correcta: 1,
          explicacion: 'Hoy **vaciaste el verso**, y el coro por fin se siente como una llegada.',
        },
        {
          pregunta: 'Quieres que **se entienda la melodía**. ¿Con cuál te quedas?',
          sonidos: [version(arma('W2C2'), 'La de ayer'), version(arma('X2C2'), 'La de hoy')],
          ...AYER_HOY,
          correcta: 0,
          explicacion: 'Lo de hoy es nuevo, pero **estorba**. Más reciente no quiere decir mejor: por eso guardas las dos.',
        },
      ],
    },

    // --- Soltarla ---
    {
      tipo: 'elegir',
      titulo: '¿Qué le preguntas?',
      rondas: [
        {
          pregunta: 'Se la mandas a una amiga. **¿Qué pregunta te da más con qué trabajar?**',
          opciones: ['¿Qué le cambiarías?', '¿Te gusta?', '¿Verdad que quedó bien?', '¿Es la mejor que he hecho?'],
          correcta: 0,
          explicacion: 'A las otras se contesta con **sí o no**. Esta le pide algo concreto.',
        },
        {
          pregunta: 'Quieres saber si **se hace larga**. ¿Qué le preguntas?',
          opciones: ['¿En qué momento te distrajiste?', '¿Está muy larga?', '¿Le quito el puente?', '¿La oíste completa?'],
          correcta: 0,
          explicacion: 'Te va a decir **un momento**, y a un momento se le puede poner una nota.',
        },
        {
          pregunta: 'Te contesta: «está padre». **¿Y ahora?**',
          opciones: ['¿Qué parte se te quedó?', '¿De verdad?', 'Gracias', '¿Mejor que la otra?'],
          correcta: 0,
          explicacion: 'Si tararea el coro, **el coro funciona**. Si no recuerda nada, también te lo dijo.',
        },
      ],
    },

    {
      tipo: 'clasificar',
      titulo: '¿Ya está?',
      ayuda: 'Toca una nota y luego su caja',
      rondas: [
        {
          pregunta: 'La subes mañana. **¿Qué haces con cada nota?**',
          cajas: ESTA,
          fichas: [
            { nombre: 'La voz se pierde en el coro', caja: 'hoy' },
            { nombre: 'Probar otro hat casi igual', caja: 'ir' },
            { nombre: 'Se corta antes de acabar', caja: 'hoy' },
            { nombre: 'Subirle 0.2 dB al bombo', caja: 'ir' },
          ],
          explicacion: 'Se arregla lo que **otra persona notaría**. Lo demás solo lo oyes tú.',
        },
        {
          pregunta: 'Otras cuatro, **ya con sueño**',
          cajas: ESTA,
          fichas: [
            { nombre: 'Truena en el segundo coro', caja: 'hoy' },
            { nombre: 'Quizá en otra tonalidad', caja: 'ir' },
            { nombre: 'El verso dura el doble de lo que pide', caja: 'hoy' },
            { nombre: 'Volver a empezarla', caja: 'ir' },
          ],
          explicacion: 'Un tronido y un verso de más **se notan**. Las ideas de empezar otra vez sirven, pero **para la siguiente**.',
        },
      ],
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'El loop', emociones: 'Te gusta, y ya sabes lo que viene', ejemplos: 'Ocho compases que podrían ser de cualquiera', sonido: oir(arma('C8')) },
        { etiqueta: 'La canción', emociones: 'Sales de un lugar y llegas a otro', ejemplos: 'Los mismos sonidos, con principio y final', sonido: oir(SANA) },
      ],
      nota: 'No le agregaste nada al loop. **Le quitaste en unas partes** para que en otras se sintiera completo.',
    },

    // --- Tu canción ---
    {
      tipo: 'hoja',
      titulo: 'Tu hoja',
      objetivo: {
        tipo: 'libre',
        instruccion: '¿De qué trata **tu canción**?',
        desde: [['I', 1], ['V', 2], ['C', 2], ['V', 2], ['C', 2], ['P', 2], ['C', 2], ['F', 1]],
        ajuste: ajuste(0, 1, 0, 0, 0, 0),
        tituloBien: 'Esa es tu hoja.',
        mensaje: 'Se queda en tu dispositivo, y tu frase te espera arriba de **tu proyecto**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'En tu FL Studio',
      parrafos: [
        'Dos atajos para **las cinco sesiones**.',
        '**Ctrl + N** guarda **una versión nueva** sin pisar la de ayer. Así siempre puedes compararlas.',
        '**Alt + T**, en la Playlist, pone **un marcador**. Úsalos para tus partes y para tus notas.',
      ],
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu canción',
      minutos: 40,
      objetivo: 'Terminar una canción de dos a tres minutos. En cinco sesiones, no en una.',
      sesiones: [
        { titulo: 'El loop', texto: '**Ocho compases** que digan tu frase: acordes, bajo, batería y una melodía. Nada más.' },
        { titulo: 'De principio a fin', texto: 'Repártelo en **tu mapa** y calla lo que digan tus capas. Llega hasta el último compás, **aunque suene feo**.' },
        { titulo: 'Lo que la hace tuya', texto: 'La voz o la melodía completa, **un segundo verso distinto** y las entradas a cada coro.' },
        { titulo: 'Otro día: tus notas', texto: 'Óyela **entera sin tocar nada** y marca lo que te saque de ella. Arregla **solo tres cosas**.' },
        { titulo: 'Suéltala', texto: 'Mezcla, máster y exporta. Mándasela a alguien y pregúntale **qué le cambiaría**.' },
      ],
      consejo: 'Guarda **una versión nueva** al empezar cada sesión. Y no la vuelvas a empezar: termina esta.',
      reflexion: '¿Qué te dijo esa persona que le cambiaría?',
    },
  ],
}
