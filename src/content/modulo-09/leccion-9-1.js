// Lección 9.1 (se ve como A5.1) — Dominantes secundarias.
// Propuesta aprobada: https://claude.ai/artifact/8WD3FF5QcgSkknicHEvmKg (todo como se recomendó). Trae «El empujón» (R28, paso `empujon`), «Una nota basta» (P15, paso `unaNota`) y «También baja» (R23) cuando sube.
// «Empujón» es apodo nuestro; el nombre de verdad también se dice. Siempre con séptima y por medio compás: eso último es regla nuestra.
// La teoría: https://viva.pressbooks.pub/openmusictheory/chapter/tonicization/. Las canciones, de Hooktheory: suenan sus acordes, nunca la grabación.
// Quedan para después: el ii antes del V y las cadenas (A5.2), el tritono y los disminuidos (A5.3).
import { conEmpujones, deAcordeA, suenaEmpujon } from '../../theory/dominantes.js'
import { suenaPrestamo } from '../../theory/prestamo.js'

const LOOP = ['C', 'Am', 'Dm', 'G']
const loop = (acordes, etiqueta = 'Escuchar') => suenaEmpujon(acordes, { etiqueta })
/** «E7 – Am» con su número: cinco de… */
const cinco = (v7, a, dato, texto) => ({ nombre: `${v7} – ${a}`, texto, dato, sonido: deAcordeA(v7, a) })
const par = (v7, a, detalle) => ({ rotulo: v7, sonido: deAcordeA(v7), nombre: `Empuja a ${a}`, detalle })
const ficha = (nombre, caja) => ({ nombre, caja, sonido: caja === 'empuja' ? deAcordeA(nombre) : { notas: [suenaPrestamo([nombre]).groove[0].nota], duracion: 1.3 } })
/** Acordes de una canción escritos nota por nota (el bajo primero): [[notas, tiempos]]. */
function cancion(l, bpm) {
  let p = 0
  const groove = l.flatMap(([nota, t]) => {
    const inicio = 2 * p
    p += t
    return [
      { nota, inicio, duracion: Math.min(5, 2 * t), velocity: 0.55 },
      ...(t > 2 ? [{ nota: nota.slice(1), inicio: inicio + 5, duracion: 2 * t - 5, velocity: 0.45 }] : []),
    ]
  })
  return { etiqueta: 'Escuchar', bpm, compases: 1, tiempos: p, metro: 4, porTiempo: 2, groove }
}
const original = (camino) => ({ etiqueta: 'Oír la original', href: `https://www.hooktheory.com/theorytab/view/${camino}` })

export default {
  id: '9.1',
  modulo: 9,
  titulo: 'Dominantes secundarias',
  subtitulo: 'Un empujón hacia cualquier acorde',
  minutos: 17,
  resumen: [
    'Un **V7** empuja a su casa. Y cualquier acorde puede ser casa **por un momento**.',
    'Ese V7 prestado se llama **dominante secundaria**. Aquí le decimos **empujón**.',
    'Se escribe con diagonal: **V7/ii** es «cinco de dos».',
    'Su nota nueva está **medio tono abajo** del acorde al que va.',
    'Muchas veces ya lo tienes: **Am7** y **A7** se llevan una sola nota.',
    'Si la melodía choca con la nota nueva, **también sube**.',
    'A veces no llega a donde promete. Eso también se usa.',
  ],
  pasos: [
    {
      tipo: 'elegir',
      titulo: '¿Dónde cambió?',
      intro: 'El mismo loop, dos veces.',
      rondas: [
        {
          pregunta: 'En el **2**, algo te lleva a un acorde. ¿A cuál?',
          sonidos: [loop(LOOP, '1'), loop(conEmpujones(LOOP, [1]), '2')],
          opciones: ['C', 'Dm', 'G'],
          ordenFijo: true,
          correcta: 1,
          explicacion: 'A **Dm**. Justo antes, Am se vuelve **A7** y lo pide.',
        },
      ],
    },

    {
      tipo: 'empujon',
      titulo: 'Empuja al que sigue',
      objetivo: { tipo: 'explorar', loop: LOOP, tituloBien: 'Cada quien tiene el suyo.', mensaje: 'Es el **V7** del que sigue, y una nota sube **medio tono** a él.' },
    },

    {
      tipo: 'texto',
      titulo: 'Una casa de medio compás',
      parrafos: ['**G7 – C** es V7 – I: la vuelta a casa.', '**A7 – Dm** es lo mismo, pero en la casa de **Re menor**. Por un momento, Dm es la casa. Luego el loop sigue como si nada.', 'A ese V7 prestado se le llama **dominante secundaria**.'],
      sonidos: [deAcordeA('G7', 'C'), deAcordeA('A7', 'Dm')],
    },

    {
      tipo: 'empujon',
      titulo: '¿A quién empujan?',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: 'Hay un empujón. Ponlo igual.', loop: ['C', 'Am', 'F', 'G'], es: [1], bien: 'C7 empuja a F.', explicacion: 'Su Mi sube a Fa. F llega con **más ganas**.' },
          { idea: 'Otro loop. ¿Dónde está?', loop: ['Am', 'F', 'C', 'G'], es: [3], bien: 'E7 empuja a Am.', explicacion: 'Está al final: empuja al loop para que **vuelva a empezar**.' },
          { idea: 'Ahora hay **dos**.', loop: ['C', 'Em', 'Am', 'F'], es: [0, 2], bien: 'B7 a Em y C7 a F.', explicacion: 'Dos empujones y el camino sigue siendo **el mismo**.' },
        ],
      },
    },

    // --- De dónde sale ---
    {
      tipo: 'unaNota',
      titulo: 'Una nota basta',
      objetivo: {
        tipo: 'mover',
        rondas: [
          { acorde: 'Am7', a: 'Dm', pista: 'Falta la nota que está **medio tono abajo de Re**.', bien: 'A7.', explicacion: '**Do** sube a **Do♯**. Lo demás ya estaba.' },
          { acorde: 'Dm7', a: 'G', pista: 'Falta la nota que está **medio tono abajo de Sol**.', bien: 'D7.', explicacion: '**Fa** sube a **Fa♯**, y Fa♯ quiere ser Sol.' },
          { acorde: 'Em7', a: 'Am', pista: 'Falta la nota que está **medio tono abajo de La**.', bien: 'E7.', explicacion: '**Sol** sube a **Sol♯**. Es el V7 de La menor que ya conocías.' },
          { acorde: 'Cmaj7', a: 'F', pista: 'Mi ya está debajo de Fa. Lo que falta es **la séptima**: una que baja.', bien: 'C7.', explicacion: 'Esta vez **Si baja a Si♭**. Mi ya estaba lista para subir a Fa.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Cinco de…',
      parrafos: ['**V7/ii** se lee «cinco de dos»: el V7 del acorde ii. La diagonal dice **a quién empuja**.'],
      fichas: {
        nombre: 'En Do mayor',
        dato: 'Se escribe',
        filas: [
          cinco('A7', 'Dm', 'V7/ii', 'Cinco de dos'),
          cinco('B7', 'Em', 'V7/iii', 'Cinco de tres'),
          cinco('C7', 'F', 'V7/IV', 'Cinco de cuatro'),
          cinco('D7', 'G', 'V7/V', 'Cinco de cinco'),
          cinco('E7', 'Am', 'V7/vi', 'Cinco de seis'),
        ],
      },
      nota: 'El **vii°** se queda sin el suyo: un disminuido no suena a casa.',
    },

    {
      tipo: 'tocar',
      titulo: 'Constrúyelo',
      objetivo: {
        tipo: 'acorde',
        rondas: [
          { romano: 'V7', tonalidad: 'D4', menor: true, mensaje: '**A7** es el V7 de Re menor. En Do mayor es **V7/ii**.' },
          { romano: 'V7', tonalidad: 'A3', menor: true, mensaje: '**E7** es el V7 de La menor. En Do mayor es **V7/vi**.' },
          { romano: 'V7', tonalidad: 'E4', menor: true, mensaje: '**B7** es el V7 de Mi menor. En Do mayor es **V7/iii**, y trae dos notas de fuera: Re♯ y Fa♯.' },
        ],
      },
      piano: { startOctave: 3, octaves: 3 },
    },

    {
      tipo: 'emparejar',
      titulo: '¿Quién empuja a quién?',
      rondas: [
        {
          pregunta: 'Empareja cada uno con su llegada.',
          parejas: [par('A7', 'Dm', 'V7/ii'), par('C7', 'F', 'V7/IV'), par('D7', 'G', 'V7/V'), par('E7', 'Am', 'V7/vi')],
          explicacion: 'Cuenta **cinco notas hacia abajo** desde su raíz: La, Sol, Fa, Mi, **Re**.',
        },
      ],
    },

    // --- Lo que hace ---
    {
      tipo: 'texto',
      titulo: 'La escalerita',
      parrafos: ['**Do – Do♯ – Re**. Am, A7 y Dm esconden una nota que sube de a medio tono.', 'Es la escalera que hace que Dm se sienta **inevitable**.'],
      sonidos: [
        { etiqueta: 'Do – Do♯ – Re', notas: [['C5'], ['C#5'], ['D5']], intervalo: 1.1, duracion: 1.05 },
        { etiqueta: 'Am – A7 – Dm', notas: [['A2', 'E4', 'A4', 'C5'], ['A2', 'E4', 'G4', 'C#5'], ['D3', 'F4', 'A4', 'D5']], intervalo: 1.1, duracion: 1.05 },
      ],
    },

    {
      tipo: 'elegir',
      titulo: 'Promesa rota',
      rondas: [
        { pregunta: 'E7 pide **Am**. ¿En cuál **llega**?', sonidos: [deAcordeA('C', 'E7', 'Am'), deAcordeA('C', 'E7', 'F')].map(sinNombre), correcta: 0, mezclar: true, explicacion: 'En la otra se va a **F**. Te deja esperando, y también se siente bien.' },
        { pregunta: 'B7 pide **Em**. ¿En cuál **llega**?', sonidos: [deAcordeA('G', 'B7', 'Em'), deAcordeA('G', 'B7', 'C')].map(sinNombre), correcta: 0, mezclar: true, explicacion: 'En la otra cae en **C**. Guárdate esa: la vas a reconocer.' },
        { pregunta: 'Con beat. ¿En cuál **no** llega?', sonidos: [loop(['C', ['G', 'E7'], 'F', 'G']), loop(['C', ['G', 'E7'], 'Am', 'G'])], correcta: 0, mezclar: true, explicacion: 'E7 prometió Am y se fue a **F**. F y Am comparten dos notas, por eso no suena a error.' },
      ],
    },

    {
      tipo: 'clasificar',
      titulo: '¿Empuja o pinta?',
      cajas: [
        { id: 'empuja', nombre: 'Empuja', detalle: 'Te lleva a otro' },
        { id: 'pinta', nombre: 'Pinta', detalle: 'Cambia el color' },
      ],
      rondas: [
        { pregunta: 'Ninguno es de Do mayor. ¿Qué **hace** cada uno?', fichas: [ficha('A7', 'empuja'), ficha('Fm', 'pinta'), ficha('E7', 'empuja')], explicacion: 'A7 va a Dm y E7 va a Am. **Fm** viene de Do menor: es el iv prestado de la A4.3.' },
        { pregunta: '¿Y estos?', fichas: [ficha('E♭', 'pinta'), ficha('D7', 'empuja'), ficha('B♭', 'pinta'), ficha('B7', 'empuja')], explicacion: 'Los que empujan traen una nota **un pasito abajo** de su llegada. E♭ y B♭ no piden ir a nadie en especial.' },
      ],
    },

    {
      tipo: 'tambienBaja',
      titulo: 'También sube',
      objetivo: {
        tipo: 'arreglar',
        sube: true,
        rondas: [
          { idea: 'Sube solo las que chocan.', acordes: ['C', ['Am', 'A7'], 'Dm', 'G'], mel: ['E4', 'G4', 'C5', 'C5', 'A4', 'D5', 'B4', 'D5'], bien: '¡Solo una!', explicacion: 'A7 trae **Do♯**. El Do de Am, medio compás antes, se queda.' },
          { idea: 'Otra vez. ¿Cuál choca?', acordes: ['C', ['Em', 'E7'], 'Am', 'F'], mel: ['E4', 'G4', 'G4', 'G4', 'A4', 'C5', 'A4', 'F4'], bien: '¡Esa!', explicacion: 'E7 trae **Sol♯**, y Sol♯ sube a La. La melodía va por la escalerita.' },
          { idea: 'Aquí hay más de una.', acordes: ['C', ['C', 'E7'], ['Am', 'D7'], 'G'], mel: ['C5', 'E4', 'G4', 'G4', 'A4', 'F4', 'G4', 'B4'], bien: '¡Las dos!', explicacion: 'E7 trae **Sol♯** y D7 trae **Fa♯**. Cada una sube solo mientras dura su empujón.' },
        ],
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      frase: 'Los tres usan lo mismo. ¿Qué palabra les pondrías tú?',
      lados: [
        { etiqueta: 'Uno solo', emociones: 'Ganas de llegar', sonido: loop(conEmpujones(LOOP, [1])) },
        { etiqueta: 'En todos', emociones: 'Canción vieja, con sombrero', sonido: loop(conEmpujones(LOOP, [0, 1, 2, 3])) },
        { etiqueta: 'Roto', emociones: 'Te quedaste esperando', sonido: loop(['C', ['G', 'E7'], 'F', 'G']) },
      ],
    },

    // --- En tu música ---
    {
      tipo: 'texto',
      titulo: 'Ya los habías oído',
      parrafos: ['Toca cada una: suenan **sus acordes**.'],
      fichas: {
        nombre: 'Canción',
        dato: 'Empujón',
        filas: [
          {
            nombre: '«Hallelujah»',
            texto: 'Leonard Cohen · F – G – E7 – Am, en Do. El E7 llega.',
            dato: 'V7/vi',
            sonido: cancion([[['F2', 'A3', 'C4', 'F4'], 3], [['G2', 'B3', 'D4', 'G4'], 3], [['E2', 'G#3', 'D4', 'E4'], 3], [['A2', 'A3', 'C4', 'E4'], 3]], 84),
            enlace: original('leonard-cohen/hallelujah'),
          },
          {
            nombre: '«Hey Jude»',
            texto: 'The Beatles · F – F7 – B♭, en Fa. Una nota y ya empuja.',
            dato: 'V7/IV',
            sonido: cancion([[['F2', 'A3', 'C4', 'F4'], 4], [['F2', 'A3', 'C4', 'Eb4'], 4], [['Bb2', 'Bb3', 'D4', 'F4'], 4]], 74),
            enlace: original('the-beatles/hey-jude'),
          },
          {
            nombre: '«Don’t Look Back in Anger»',
            texto: 'Oasis · En Do. G – E7/G♯ – Am llega; Am – E – F, en la estrofa, no.',
            dato: 'V7/vi',
            sonido: cancion([[['G2', 'B3', 'D4', 'G4'], 4], [['G#2', 'B3', 'D4', 'E4'], 4], [['A2', 'A3', 'C4', 'E4'], 4], [['E2', 'G#3', 'B3', 'E4'], 4], [['F2', 'A3', 'C4', 'F4'], 4]], 82),
            enlace: original('oasis/dont-look-back-in-anger'),
          },
          {
            nombre: '«Creep»',
            texto: 'Radiohead · G – B – C – Cm, en Sol. B pide Em y cae en C. Cm es el iv menor.',
            dato: 'V/vi',
            sonido: cancion([[['G2', 'B3', 'D4', 'G4'], 4], [['B2', 'B3', 'D#4', 'F#4'], 4], [['C3', 'C4', 'E4', 'G4'], 4], [['C3', 'C4', 'Eb4', 'G4'], 4]], 92),
            enlace: original('radiohead/creep'),
          },
        ],
      },
      nota: 'En muchas canciones dura **el compás entero**, y a veces va sin séptima, como en «Creep».',
    },

    {
      tipo: 'empujon',
      titulo: 'Tu empujón',
      objetivo: { tipo: 'libre', tituloBien: 'Ese es tuyo.', mensaje: 'Queda guardado en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un empujón en tu loop',
      minutos: 20,
      objetivo: 'Que un acorde de tu loop llegue con más ganas.',
      pasos: [
        'Escribe cuatro compases con su bajo: **C, Am, Dm, G**.',
        '**Clona el patrón**.',
        'En la copia, **parte en dos** el compás de Am.',
        'En la segunda mitad escribe **A7**: La, Do♯, Mi y Sol, con **La** en el bajo.',
        'Si tu melodía canta Do ahí, **súbelo a Do♯**.',
        'En la **Playlist**, pon el original y luego la copia.',
        'Oye **cómo llega Dm** en cada uno.',
        'Prueba el empujón **antes de otro acorde** y quédate con el que más te guste.',
      ],
      consejo: 'Con uno basta. Si los pones todos, suena a canción vieja, y quizá eso quieres.',
      reflexion: '¿A qué acorde de tu loop le quedó mejor?',
    },
  ],
}

/** El sonido sin decir sus acordes: en una pregunta serían la respuesta. */
function sinNombre(s) {
  return { ...s, etiqueta: 'Escuchar' }
}
