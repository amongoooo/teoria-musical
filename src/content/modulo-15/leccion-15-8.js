// Lección 15.8 (se ve como P4.8) — Exportar y publicar.
// Propuesta aprobada: https://claude.ai/artifact/MRmcTBwwkBuSgAhMgpHF3a (todo como se recomendó: mitad archivo y mitad publicar, sin recomendar
// una distribuidora, y la ficha guardada en el dispositivo). Las cuentas, en theory/archivo.js. Trae «Copia de la copia» (S58), «La ficha» (S59)
// y «Escalones o soplido» (L32).
import { CANCION_ENTERA, FIN_COLA, NADA_ANTES, PROYECTO, archivo, salioMal } from '../../theory/archivo.js'
import { oye } from '../../theory/master.js'

const PASO_AL_EXPORTAR = ['Un canal estaba en mudo', 'La referencia se fue adentro', 'Salió solo un patrón', 'Le cortaron el final']
const exportar = (correcta, que, resto) => ({
  pregunta: '**¿Qué pasó al exportar?**',
  sonidos: [que === 'patron' ? CANCION_ENTERA : PROYECTO, salioMal(que)],
  opciones: PASO_AL_EXPORTAR,
  correcta,
  ...resto,
})

export default {
  id: '15.8',
  modulo: 15,
  titulo: 'Exportar y publicar',
  subtitulo: 'Que salga entera y con tu nombre',
  minutos: 17,
  resumen: [
    'Exporta en modo **Song**, sin nada en mudo y con **la cola completa**. Óyelo entero, fuera de tu programa.',
    'El **WAV** es para subirla y guardarla. El **MP3**, para mandársela a un amigo.',
    'Lo que un MP3 tira **no regresa**: cada archivo se saca del proyecto, nunca de otro MP3.',
    'La **canción** y su **grabación** son dos cosas. Quién es dueño de cuánto se platica **antes** de subirla.',
    'Súbela con **semanas** de sobra: antes de salir, todavía hay que proponerla.',
  ],
  pasos: [
    // --- El archivo ---
    {
      tipo: 'sample',
      titulo: 'Dónde empieza y dónde acaba',
      objetivo: {
        tipo: 'bordes',
        rondas: [
          {
            idea: 'Se corta de golpe. **Déjale su cola.**',
            disco: 'cierre',
            que: 'final',
            desde: 2.35,
            get sol() {
              return FIN_COLA() + 0.3
            },
            avisos: { corto: 'Todavía **se corta**. Fíjate en lo último que se oye.', largo: 'La cola ya se apagó: eso es **pura nada**.' },
            bien: '¡Se apaga sola!',
            explicacion: 'El último golpe todavía suena **después** de la última nota. En FL Studio, eso es **Tail**.',
          },
          {
            idea: 'Tarda dos segundos en empezar. **Que entre ya.**',
            disco: 'tarde',
            que: 'inicio',
            desde: 0,
            sol: NADA_ANTES - 0.03,
            avisos: { tarde: 'Todavía hay **nada** antes del primer sonido.', mocho: 'Te comiste **el primer golpe**.' },
            bien: '¡Entra de una!',
            explicacion: 'Una pizca de silencio está bien. Dos segundos, en una lista, parecen **un error**.',
          },
        ],
      },
    },

    {
      tipo: 'copia',
      titulo: 'Copia de la copia',
      objetivo: {
        rondas: [
          {
            que: 'baja',
            idea: 'Lo más chica que puedas, **sin que se note**.',
            desde: 32,
            bien: '¡Eso! Más de diez veces menos que el WAV.',
            explicacion: 'Desde 160, a mucha gente ya le cuesta notarlo. Oye **lo tirado**.',
          },
          {
            que: 'sube',
            idea: 'Te la mandaron a **64 kbps**. ¿La salvas subiéndole?',
            desde: 64,
            bien: 'No regresó nada.',
            explicacion: 'Pesa cinco veces más y suena **igual**. Lo que se tiró, se tiró.',
          },
          {
            que: 'otra',
            idea: 'Una copia de una copia de **una copia**…',
            desde: 64,
            bien: 'Cada copia tira algo más.',
            explicacion: 'Por eso cada archivo se saca **del proyecto**, nunca de otro MP3.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál está más comprimida?',
      rondas: [
        {
          pregunta: '**¿Cuál está más comprimida?**',
          sonidos: [archivo({}, 'Primera'), archivo({ kbps: 64 }, 'Segunda')],
          opciones: ['La primera', 'La segunda'],
          ordenFijo: true,
          correcta: 1,
          explicacion: 'Los platillos y el aire son **lo primero que se va**.',
        },
        {
          pregunta: 'Las dos son MP3 de 64. **¿Cuál es copia de otra copia?**',
          sonidos: [archivo({ kbps: 64, copias: 6 }, 'Primera'), archivo({ kbps: 64 }, 'Segunda')],
          opciones: ['La primera', 'La segunda'],
          ordenFijo: true,
          correcta: 0,
          explicacion: 'Mismo formato y mismo peso, pero esa pasó por **seis** copias.',
        },
        {
          pregunta: 'Un MP3 de 64, y el mismo **guardado como WAV**. **¿Cuál suena mejor?**',
          sonidos: [archivo({ kbps: 64 }, 'El MP3'), archivo({ kbps: 64, wav: true }, 'El WAV')],
          opciones: ['El MP3', 'El WAV', 'Suenan igual'],
          ordenFijo: true,
          correcta: 2,
          pista: 'Busca lo que se había perdido: **¿volvió?**',
          explicacion: 'Un WAV hecho de un MP3 pesa mucho más y **trae lo mismo**.',
        },
      ],
    },

    {
      tipo: 'clasificar',
      titulo: '¿Qué archivo le mandas?',
      cajas: [
        { id: 'wav', nombre: 'WAV' },
        { id: 'mp3', nombre: 'MP3 de 320' },
      ],
      ayuda: 'Toca una y luego su archivo',
      rondas: [
        {
          pregunta: 'Tu canción va para cinco lugares.',
          fichas: [
            { nombre: 'La distribuidora', caja: 'wav' },
            { nombre: 'Quien te la va a mezclar', caja: 'wav' },
            { nombre: 'Guardarla para siempre', caja: 'wav' },
            { nombre: 'Tu amigo, por mensaje', caja: 'mp3' },
            { nombre: 'Oírla en el coche', caja: 'mp3' },
          ],
          explicacion: 'Si alguien la va a **trabajar o a comprimir**, WAV. Si nada más la van a **oír**, MP3.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Escalones o soplido',
      parrafos: ['Los **bits** son cuántas alturas distintas caben en el archivo. Aquí hay **poquísimas**, para que se oiga: con 16 de verdad, casi nadie lo nota.'],
      escalones: true,
      nota: 'El **dither** es ese soplido. Se pone **una sola vez**, al bajar a 16 bits. Si exportas en 24, ni te preocupes.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué pasó al exportar?',
      rondas: [
        exportar(0, 'mudo', { pista: 'Cuenta los sonidos: **¿falta alguien?**', explicacion: 'Se fueron **los acordes**. Antes de exportar, revisa los mudos y los solos.' }),
        exportar(1, 'referencia', { pista: '¿Todo lo que suena es **tuyo**?', explicacion: 'La canción con la que te comparabas **también sonaba**. Sale contigo si no la callas.' }),
        exportar(2, 'patron', { pista: 'Fíjate en **cuánto dura**.', explicacion: 'Estaba en modo **Pattern**: salió un compás de batería. La canción entera sale en modo **Song**.' }),
      ],
    },

    // --- Publicar ---
    {
      tipo: 'clasificar',
      titulo: 'La canción y la grabación',
      cajas: [
        { id: 'cancion', nombre: 'La canción' },
        { id: 'grabacion', nombre: 'La grabación' },
      ],
      ayuda: 'Toca una y luego de qué es parte',
      rondas: [
        {
          pregunta: 'Son **dos cosas**, y cada una puede tener su dueño.',
          fichas: [
            { nombre: 'La letra', caja: 'cancion' },
            { nombre: 'La melodía', caja: 'cancion' },
            { nombre: 'Los acordes', caja: 'cancion' },
            { nombre: 'Tu voz, ya grabada', caja: 'grabacion' },
            { nombre: 'El sonido del beat', caja: 'grabacion' },
            { nombre: 'El máster', caja: 'grabacion' },
          ],
          explicacion: 'La canción es **lo que cualquiera podría volver a cantar**. La grabación es **esta** vez que se cantó.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿La puedes subir?',
      rondas: [
        {
          pregunta: 'Tu beat trae **dos segundos** de una canción famosa. **¿La subes?**',
          opciones: ['Sí: es muy poquito', 'Sí, si digo de quién es', 'No sin permiso'],
          correcta: 2,
          pista: 'Dar crédito **no es** pedir permiso.',
          explicacion: 'No hay un número de segundos gratis. Y son dos permisos: el de **la canción** y el de **la grabación**.',
        },
        {
          pregunta: 'Usaste un loop de un paquete que **compraste**. **¿La subes?**',
          opciones: ['Sí, si su licencia lo permite', 'No: es de otra persona', 'Sí, pero nada más gratis'],
          correcta: 0,
          pista: 'El paquete viene con **un papel**.',
          explicacion: 'Los loops se venden para eso, pero **cada licencia** dice cómo. Guárdala: te la pueden pedir.',
        },
        {
          pregunta: 'Grabaste **tu versión** de una canción de otro artista. **¿Qué es tuyo?**',
          opciones: ['La grabación', 'La canción', 'Las dos'],
          correcta: 0,
          pista: '¿Quién escribió la letra?',
          explicacion: 'La canción **sigue siendo de quien la escribió**. Para subirla hace falta su licencia; muchas distribuidoras la tramitan.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: 'La portada, en chiquito',
      rondas: [
        {
          pregunta: 'Así se ven en una lista. **¿Cuál se entiende?**',
          dibujos: [{ portada: 'clara' }, { portada: 'apretada' }, { portada: 'palida' }],
          opciones: ['Una idea', 'Todo a la vez', 'Sin contraste'],
          correcta: 0,
          pista: 'Aléjate un poco del teléfono.',
          explicacion: 'Casi nadie la va a ver grande. **Una** forma, **una** palabra y colores que se separen.',
        },
        {
          pregunta: 'Al subirla, **¿cuál te aceptan?**',
          dibujos: [{ portada: 'acostada' }, { portada: 'pixeles' }, { portada: 'clara' }],
          opciones: ['No es cuadrada', 'Muy chica, estirada', 'Cuadrada y nítida'],
          correcta: 2,
          pista: 'Una no llena su lugar y otra está **hecha de cuadritos**.',
          explicacion: 'Cuadrada y grande: Spotify la pide de **640 a 10 000** puntos por lado. Hazla de 3000 y te sirve en todos lados.',
        },
      ],
    },

    {
      tipo: 'cadena',
      titulo: '¿Qué va primero?',
      objetivo: {
        tipo: 'lanzar',
        rondas: [
          {
            idea: 'De tu computadora **al mundo**.',
            desde: ['subir', 'exportar', 'sale', 'oir', 'proponer'],
            bien: '¡Así sale!',
            explicacion: 'De subirla a que salga pasan **semanas**, no días: hace falta tiempo para proponerla.',
          },
        ],
      },
    },

    {
      tipo: 'ficha',
      titulo: 'La ficha',
      objetivo: {
        tipo: 'frenar',
        rondas: [
          {
            es: 'archivo',
            ficha: { archivo: 'noche-en-calma.mp3 · 64 kbps' },
            queda: 'noche-en-calma.wav · 24 bits',
            suena: { kbps: 64 },
            pista: 'Dale play: **¿así quieres que salga?**',
            explicacion: 'La plataforma la va a comprimir **otra vez**. Dale el WAV.',
          },
          {
            es: 'hizo',
            ficha: { hizo: 'Tú 50 % · Ana, la letra, 50 % · Leo, el beat, 20 %' },
            queda: 'Tú 40 % · Ana, la letra, 40 % · Leo, el beat, 20 %',
            pista: 'Haz **una suma**.',
            explicacion: 'Sumaba **120 %**. Se platica antes de subirla, no cuando ya hay dinero.',
          },
          {
            es: 'samples',
            ficha: { samples: 'El coro de un éxito, sin permiso', sale: 'En cinco semanas' },
            queda: 'Ninguno: lo tocaste tú',
            pista: '¿Todo lo que suena es **de ustedes**?',
            explicacion: 'Un pedazo de otra canción necesita permiso, **aunque dure un segundo**.',
          },
          {
            es: 'sale',
            ficha: { sale: 'Mañana', samples: 'Un loop con licencia' },
            queda: 'En cuatro semanas',
            pista: '¿Quién alcanza a escucharla **antes**?',
            explicacion: 'Spotify pide proponerla al menos **7 días antes**, y subirla también toma sus días.',
          },
        ],
      },
    },

    {
      tipo: 'ficha',
      titulo: 'Tu ficha',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Una canción **tuya**, aunque no esté terminada.',
        tituloBien: '¡Lista!',
        mensaje: 'Mándasela a quienes la hicieron contigo y que **todos digan que sí**.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        {
          etiqueta: 'Casi lista',
          emociones: 'Pesa',
          ejemplos: 'Le mueves algo cada noche y nadie la ha oído',
          sonido: archivo({ kbps: 32 }),
        },
        {
          etiqueta: 'Ya salió',
          emociones: 'Suelta',
          ejemplos: 'Ya no es tuya nada más, y puedes empezar otra',
          sonido: oye({ empuje: 5 }),
        },
      ],
      nota: 'Ninguna canción queda perfecta. Esta te enseña **a terminar la que sigue**.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu ventana de Export',
      parrafos: [
        '**File › Export › Wave file.** **Song** es la canción entera; **Pattern**, solo el patrón que tienes abierto.',
        '**Tail › Leave remainder** deja que la cola se apague. **Wrap remainder** la pasa al principio: es para loops.',
        '**WAV** en **24 bits**. **Dithering** solo si bajas a 16.',
        '**Split mixer tracks** saca un WAV por cada canal: es lo que te va a pedir quien la mezcle.',
      ],
      nota: 'Pregúntale a cualquier distribuidora: **cuánto cobra y cada cuándo**, **qué pasa si dejas de pagar** y **con qué parte se queda**. En México, además, existen el registro del **INDAUTOR** y la **SACM**.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: que alguien la escuche',
      minutos: 25,
      objetivo: 'Sacar una canción tuya de FL Studio, completa, y que la oiga otra persona.',
      pasos: [
        'Guarda tu proyecto con **File › Export › Zipped loop package**: ahí van también tus samples.',
        'Quita la **referencia** y revisa que no quede nada en **mudo**.',
        'Exporta en modo **Song**, en **WAV de 24 bits**, con Tail en **Leave remainder**.',
        'Oye el archivo **completo**, fuera de FL Studio y sin tocar nada.',
        'Exporta también un **MP3 de 320**, desde el proyecto y no desde otro MP3.',
        'Escribe su **ficha**: título, quién hizo qué y qué porcentaje le toca a cada quien.',
        'Mándasela a **una persona** y pregúntale en qué momento se distrajo.',
      ],
      consejo: 'No expliques nada antes de que la oiga. Si empiezas con «le falta…», eso es lo que va a escuchar.',
      reflexion: '¿En qué segundo se distrajo, y qué estaba pasando ahí?',
    },
  ],
}
