// Lección 10.1 (se ve como P5.1) — Forma de canción.
// Propuesta aprobada: https://claude.ai/artifact/4soQ8FKdcUq5dB8msMxhL9 (todo como se recomendó). Las canciones se calculan por partes
// (theory/partes.js); ninguna es de verdad. Trae «El mapa» (S60) y «Tu mapa» (S61).
import { formaGroove } from '../../theory/bateria.js'
import { tramo } from '../../theory/partes.js'

/** Dos partes de `n` compases que se turnan sobre un beat, para «Toca cuando entre la parte». La segunda sube y abre los acordes. */
const seTurnan = (n, bpm, extra) => {
  const { eventos: beat, porTiempo } = formaGroove('basico')
  const VERSO = [['A2', 'C4', 'E4'], ['F2', 'A3', 'C4']]
  const CORO = [['F2', 'C4', 'F4', 'A4'], ['G2', 'D4', 'G4', 'B4']]
  const canta = [['A4', 'C5'], ['B4', 'D5']]
  const c = 4 * porTiempo
  const groove = Array.from({ length: 2 * n }, (_, k) => {
    const coro = k >= n
    const base = beat.filter((e) => coro || e.nota !== 'hat' || e.inicio % 2 === 0).map((e) => ({ ...e, inicio: e.inicio + k * c }))
    if (!coro) return [...base, { nota: VERSO[k % 2], inicio: k * c, duracion: c / 2, velocity: 0.35 }]
    return [...base, ...[0, c / 2].map((i) => ({ nota: CORO[k % 2], inicio: k * c + i, duracion: c / 2, velocity: 0.65 })), ...canta[k % 2].map((nota, i) => ({ nota, inicio: k * c + (i * c) / 2, duracion: c / 2, velocity: 0.8 }))]
  }).flat()
  return { bpm, groove, tiempos: 8 * n, porTiempo, toques: [0, 4 * n], boton: 'Toca cuando entre la otra', visual: false, ayuda: 'Toca en el 1 de la que entra', ...extra }
}

const seSiguen = (mapa, resto) => ({ pregunta: 'Suenan dos partes. La segunda, **¿volvió o es nueva?**', sonidos: [tramo(mapa, {}, 'Escuchar')], opciones: ['Volvió', 'Es nueva'], ordenFijo: true, ...resto })
const PRECORO_PUENTE = ['Precoro', 'Puente']

export default {
  id: '10.1',
  modulo: 10,
  titulo: 'Forma de canción',
  subtitulo: 'De un loop a una canción',
  minutos: 17,
  resumen: [
    'Una canción es un **mapa** de partes: unas vuelven y otras salen una sola vez.',
    'El **verso** cuenta algo nuevo cada vez. El **coro** dice siempre lo mismo.',
    'El **precoro** avisa antes de cada coro. El **puente** cambia de aire, una vez y casi al final.',
    'Las partes suelen durar **4, 8 o 16 compases**: al que oye, el cuerpo le avisa que toca cambio.',
    'Un mapa **se copia**. Los sonidos y la melodía, no.',
  ],
  pasos: [
    // --- Las partes ---
    {
      tipo: 'siente',
      titulo: 'Un minuto de loop',
      lados: [
        { etiqueta: 'El mismo loop', emociones: 'Se queda quieto', ejemplos: 'A los veinte segundos ya sabes todo lo que va a pasar', mapa: { mapa: 'VVVVVVV', igual: true } },
        { etiqueta: 'El mismo minuto, en partes', emociones: 'Quieres saber qué sigue', ejemplos: 'Los mismos sonidos, pero unos esperan su turno', mapa: { mapa: 'IVRCPCF' } },
      ],
      nota: 'Pasar de un loop a una canción casi nunca es cuestión de más sonidos: es **decidir cuándo suena cada uno**.',
    },

    {
      tipo: 'partes',
      titulo: 'Recorre el mapa',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Lo que está en la misma fila **es la misma parte**, que volvió.',
        cancion: 'A',
        es: 'IVCVCPCF',
        filas: 'CPVIF',
        tituloBien: 'Cinco partes, ocho lugares.',
        mensaje: 'El coro volvió **tres veces**. El puente salió **una**.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Volvió o es nuevo?',
      rondas: [
        seSiguen([['C', 4], ['C', 4]], { correcta: 0, explicacion: 'Misma melodía, mismos acordes, misma fuerza: es **el coro** otra vez.' }),
        seSiguen([['V', 4], ['P', 4]], { correcta: 1, explicacion: 'Cambiaron la melodía y los acordes, y se fue la batería: es **otra parte**.' }),
        seSiguen([['V', 4], ['V', 4]], { correcta: 0, explicacion: 'Dice **otra cosa**, pero con la misma melodía: es el mismo verso con otra letra.' }),
      ],
    },

    {
      tipo: 'clasificar',
      titulo: 'Cada parte tiene un trabajo',
      cajas: [
        { id: 'V', nombre: 'Verso' },
        { id: 'R', nombre: 'Precoro' },
        { id: 'C', nombre: 'Coro' },
        { id: 'P', nombre: 'Puente' },
      ],
      ayuda: 'Toca un trabajo y luego su parte',
      rondas: [
        {
          pregunta: '¿Quién hace **cada cosa**?',
          fichas: [
            { nombre: 'Cuenta algo nuevo cada vez', caja: 'V' },
            { nombre: 'Avisa que ya viene', caja: 'R' },
            { nombre: 'Repite la idea', caja: 'C' },
            { nombre: 'Cambia de aire', caja: 'P' },
            { nombre: 'Es lo que cantas al otro día', caja: 'C' },
            { nombre: 'Sale una vez, casi al final', caja: 'P' },
          ],
          explicacion: 'El verso **cuenta**, el precoro **avisa**, el coro **repite** y el puente **cambia de aire**. No todas las canciones traen las cuatro.',
        },
      ],
    },

    // --- Cuándo cambian ---
    {
      tipo: 'pulso',
      titulo: 'Toca cuando entre la parte',
      objetivo: {
        tipo: 'seguir',
        rondas: [
          seTurnan(4, 132, { pregunta: 'Cambia cada 4 compases', meta: 4, mensaje: 'Cuatro compases: dieciséis tiempos. El cuerpo los cuenta solo.' }),
          seTurnan(8, 132, { pregunta: 'Ahora, cada 8', meta: 3, mensaje: 'De **4 en 4** se arman las de 8 y las de 16. Si una parte dura 7, algo se siente raro.' }),
        ],
      },
    },

    {
      tipo: 'partes',
      titulo: 'El mapa, de oído',
      objetivo: {
        tipo: 'oido',
        rondas: [
          {
            idea: '**¿Qué parte es cada una?**',
            cancion: 'A',
            es: 'IVCVCPCF',
            filas: 'CPVIF',
            dada: 0,
            pista: 'Las de oro no son. **¿Ya la habías oído antes?**',
            bien: '¡Ese es su mapa!',
            explicacion: 'El coro volvió **tres veces**. El puente, ninguna.',
          },
          {
            idea: 'El beat casi no cambia. **Sigue la melodía.**',
            cancion: 'B',
            es: 'CVVCVPCF',
            filas: 'CPVF',
            dada: 1,
            pista: 'Las de oro no son. **¿Qué melodía te puedes llevar cantando?**',
            bien: '¡Ese es su mapa!',
            explicacion: 'Empezó con el **coro**: así se oye primero lo que se te va a quedar.',
          },
          {
            idea: 'Hay una parte que solo sirve **para llegar a otra**.',
            cancion: 'A',
            es: 'IVRCVRCF',
            filas: 'CRVIF',
            dada: 0,
            pista: 'Las de oro no son. **¿Cuál se va llenando y se calla?**',
            bien: '¡Ese es su mapa!',
            explicacion: 'El **precoro** sale antes de cada coro. Un puente saldría una sola vez.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Precoro o puente?',
      rondas: [
        {
          pregunta: 'La parte de en medio, **¿qué es?**',
          sonidos: [tramo([['V', 2], ['R', 4], ['C', 2]], {}, 'Escuchar')],
          opciones: PRECORO_PUENTE,
          correcta: 0,
          explicacion: 'Viene del verso, **se va llenando** y se calla justo antes del coro.',
        },
        {
          pregunta: 'Los dos llevan al coro. **¿Cuál es este?**',
          sonidos: [tramo([['C', 2], ['P', 4], ['C', 2]], {}, 'Escuchar')],
          opciones: PRECORO_PUENTE,
          correcta: 1,
          explicacion: 'Está **entre dos coros** y baja en vez de subir: descansas, y el último coro pega más.',
        },
      ],
    },

    // --- Formas que ya conoces ---
    {
      tipo: 'texto',
      titulo: 'Cuatro mapas',
      parrafos: ['Con las mismas partes salen canciones muy distintas. **Mira dónde queda lo más alto.**'],
      mapas: [
        { nombre: 'Verso y coro', texto: 'La de casi todo el pop: cuentas, repites, cuentas.', mapa: 'VCVCPC', compases: 2 },
        { nombre: 'AABA', texto: 'No hay coro: lo que se te queda es la A. La B solo está para extrañarla.', mapa: 'VVPV', cancion: 'B', compases: 4, igual: true },
        { nombre: 'Verso de 16', texto: 'Como en mucho rap: 16 compases para contar y 8 de coro.', mapa: 'VVVVCCVVVVCC', cancion: 'B', compases: 1 },
        { nombre: 'Subir y soltar', texto: 'Como en la electrónica: lo más alto casi no se canta, se baila.', mapa: 'IRCPRC', compases: 2 },
      ],
    },

    {
      tipo: 'emparejar',
      titulo: '¿Qué mapa es?',
      rondas: [
        {
          pregunta: 'Tres canciones cortas y tres siluetas',
          parejas: [
            { sonido: tramo([['V', 4], ['C', 2], ['V', 4], ['C', 2]]), nombre: 'Verso y coro', silueta: 'VVCVVC' },
            { sonido: tramo([['V', 2], ['V', 2], ['P', 2], ['V', 2]], { cancion: 'B', igual: true }), nombre: 'AABA', silueta: 'VVPV' },
            { sonido: tramo([['R', 2], ['C', 2], ['P', 2], ['R', 2], ['C', 2]]), nombre: 'Subir y soltar', silueta: 'RCPRC' },
          ],
          explicacion: 'Cuenta **cuántas partes distintas** hay y **cuál vuelve**. Con eso casi siempre alcanza.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿En qué segundo llega el coro?',
      rondas: [
        {
          pregunta: 'A **120 BPM**, un compás dura **2 segundos**. Intro de 4 y verso de 8. **¿Cuándo llega el coro?**',
          opciones: ['0:16', '0:24', '0:32'],
          ordenFijo: true,
          correcta: 1,
          pista: 'Son **doce** compases antes del coro.',
          explicacion: '12 compases × 2 segundos = **0:24**. Compases × 4 × 60, entre los BPM.',
        },
        {
          pregunta: 'A **90 BPM**, intro de 4 y verso de 16. **¿Cuándo llega?**',
          opciones: ['0:36', '0:53', '1:20'],
          ordenFijo: true,
          correcta: 1,
          pista: '20 compases × 4 tiempos × 60, **entre 90**.',
          explicacion: '4800 ÷ 90 = 53 segundos. Cuatro compases de intro ya son **casi once**.',
        },
        {
          pregunta: 'Quieres que ese mismo coro llegue **antes de 0:45**. **¿Qué haces?**',
          opciones: ['Dejar el verso en 12', 'Quitarle un compás a la intro', 'Subirle el volumen al coro'],
          correcta: 0,
          pista: 'A 90 BPM, un compás dura **2,7 segundos**.',
          explicacion: 'Quedan 16 compases: **0:43**. También podrías quitar la intro.',
        },
      ],
    },

    // --- Tu canción ---
    {
      tipo: 'tuMapa',
      titulo: 'Arregla el mapa',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Que el coro llegue **antes de 0:45**.',
            pide: 'llega',
            desde: [['I', 2], ['V', 5], ['C', 2], ['V', 2], ['C', 2], ['F', 1]],
            sol: [['I', 1], ['V', 4], ['C', 2], ['V', 2], ['C', 2], ['F', 1]],
            bien: '¡Llega antes!',
            explicacion: 'Una intro de 4 y un verso de 16 **todavía alcanzan** para contar algo.',
          },
          {
            idea: 'El coro sale una vez y se va. **Que vuelva.**',
            pide: 'vuelve',
            desde: [['I', 1], ['V', 3], ['C', 2], ['V', 4], ['F', 1]],
            sol: [['I', 1], ['V', 3], ['C', 2], ['V', 2], ['C', 2], ['P', 1], ['C', 2], ['F', 1]],
            bien: 'Cuando vuelve, ya se la saben.',
            explicacion: 'Un coro después de cada verso, y **uno más** tras el puente.',
          },
        ],
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'El último coro, dos veces', emociones: 'Fiesta', ejemplos: 'Nadie quiere que se acabe', sonido: tramo([['C', 4], ['C', 4], ['F', 2]]) },
        { etiqueta: 'El último coro, sin batería', emociones: 'Nostalgia', ejemplos: 'Todos se van y tú te quedas cantando', sonido: tramo([['C', 4], ['N', 4]]) },
        { etiqueta: 'Cortar de golpe', emociones: '¿Ya?', ejemplos: 'Te deja con ganas de ponerla otra vez', sonido: tramo([['C', 3]], { corta: true }) },
      ],
      nota: 'El final es lo último que se queda en la cabeza. **Decídelo**, en vez de bajarle el volumen porque no supiste cómo acabar.',
    },

    {
      tipo: 'tuMapa',
      titulo: 'Tu mapa',
      objetivo: {
        tipo: 'libre',
        instruccion: 'El de **tu canción**, de dos a tres minutos.',
        desde: [['I', 1], ['V', 2], ['C', 2]],
        tituloBien: 'Ese es tu mapa.',
        mensaje: 'Se queda en tu dispositivo: lo vas a usar en **el reto**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'En tu Playlist',
      parrafos: [
        '**Un patrón por parte.** Ponles nombre: Verso, Coro, Puente. En la Playlist, cada uno es un bloque que se copia y se arrastra.',
        '**Alt + T** pone un **marcador** donde vas (en Mac, Opción + T). Nómbralo como la parte: tu mapa queda escrito arriba.',
        '**Make unique**, en el menú del bloque, lo separa de sus copias. Así el segundo verso puede cambiar **sin tocar el primero**.',
      ],
      nota: 'En los ochenta, muchas intros de los éxitos pasaban de 20 segundos; hacia 2015 andaban por 5. Spotify cuenta una escucha **a partir de los 30 segundos**. Son datos, no reglas: hay canciones enormes que se toman su tiempo.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: copia un mapa, no una canción',
      minutos: 25,
      objetivo: 'Repartir un loop tuyo en la forma de una canción que te guste.',
      pasos: [
        'Arrastra a la **Playlist** una canción que te guste y pon el tempo del proyecto igual al suyo.',
        'Óyela y pon un **marcador** (Alt + T) en cada cambio, con el nombre de la parte.',
        'Cuenta cuántos **compases** dura cada una.',
        'Borra la canción y **deja los marcadores**.',
        'Reparte un loop tuyo en ese mapa. Con quitar y poner la batería ya tienes verso y coro.',
        'Óyela completa en modo **Song**, sin tocar nada.',
        'Anota en qué segundo entró **tu coro** y en cuál entraba el de ella.',
      ],
      consejo: 'La forma se puede copiar; la melodía, la letra y los sonidos son **suyos**. Por eso se borra la canción antes de empezar.',
      reflexion: '¿En qué parte te dieron ganas de cambiarle algo al mapa? Esa canción ya es tuya.',
    },
  ],
}
