// Lección 9.4 (se ve como A5.4) — Mediantes cromáticas.
// Propuesta aprobada: https://claude.ai/artifact/QJiLZTVDX6J4Vg1jxkbcf2 (todo como se recomendó). Trae «Una se queda» (P17, paso `seQueda`) y «El viaje» (R32, paso `viaje`).
// La definición, de https://viva.pressbooks.pub/openmusictheory/chapter/mediants/. «Cerca», «lejos» y «a otro mundo» son apodos nuestros. Que un salto suene a cine no se califica.
// Compartir una nota no basta: F y G también comparten una con C, y son de casa. E♭ y A♭ en Do también pueden ser préstamo (A4.3): solo se pregunta si el acorde empuja.
// Quedan fuera: los nombres P, L y R, el Tonnetz, «Giant Steps» y quedarse en la tonalidad nueva (A5.6).
import { suenaCancion } from '../../theory/cadenas.js'
import { suenaAcordes } from '../../theory/dePaso.js'

const con = (etiqueta, ...l) => ({ ...suenaAcordes(...l), etiqueta })
const original = (ruta) => ({ etiqueta: 'Oír la original', href: `https://www.hooktheory.com/theorytab/view/${ruta}` })
/** Mi arriba, sobre otro acorde. */
const conMi = (etiqueta, ...acordes) => ({ etiqueta, notas: acordes, intervalo: 1.4, duracion: 1.35 })
const SOBRE = { C: ['C3', 'G4', 'C5', 'E5'], E: ['E3', 'G#4', 'B4', 'E5'], A: ['A2', 'A4', 'C#5', 'E5'] }
const LEJOS = ['Cerca', 'Lejos', 'A otro mundo']
const salto = (acorde, correcta, a, explicacion) => ({ pregunta: 'De C saltó y regresó. ¿Qué tan **lejos**?', sonidos: [con('Escuchar', 'C', acorde, 'C')], opciones: LEJOS, ordenFijo: true, correcta, explicacion, piano: { de: { acorde: 'C4', tipo: 'mayor' }, a } })

export default {
  id: '9.4',
  modulo: 9,
  titulo: 'Mediantes cromáticas',
  subtitulo: 'Un salto lejos con una nota que se queda',
  minutos: 17,
  resumen: [
    'Una **mediante cromática** es un acorde del **mismo tipo**, a **3 o 4 semitonos**.',
    'Desde C son cuatro: **E♭**, **E**, **A♭** y **A**.',
    'Cada una deja **una nota quieta**. Las otras dos se mueven poco.',
    'De mayor a mayor o de menor a menor: **Gm – E♭m** también.',
    'Con dos notas en común suena **cerca**; con una, **lejos**; con ninguna, **a otro mundo**.',
    '**E7 – Am** empuja. **E – C** solo salta: es color.',
    'Tres saltos iguales de 4 semitonos regresan a casa: C – E – A♭ – C.',
  ],
  pasos: [
    // --- Una se queda ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál te saca de la casa?',
      rondas: [
        {
          pregunta: 'Los dos van y regresan. ¿Cuál **abre otra puerta**?',
          sonidos: [con('Escuchar', 'C', 'A♭', 'C'), con('Escuchar', 'C', 'Am', 'C')],
          correcta: 0,
          mezclar: true,
          explicacion: 'Ese fue **A♭**: no es de Do mayor, pero **Do** se quedó quieto. El otro fue Am, que sí es de casa.',
          piano: { de: { acorde: 'C4', tipo: 'mayor' }, a: { acorde: 'Ab3', tipo: 'mayor' } },
        },
      ],
    },

    {
      tipo: 'seQueda',
      titulo: 'Desliza el acorde',
      objetivo: { tipo: 'explorar', raiz: 'C', tituloBien: '¡Las cuatro!', mensaje: '**E♭, E, A♭ y A**: todas a 3 o 4 semitonos, y cada una deja una nota quieta.' },
    },

    {
      tipo: 'texto',
      titulo: 'Se llaman mediantes cromáticas',
      parrafos: [
        '**Mismo tipo** de acorde, a **3 o 4 semitonos**, con **una** nota en común.',
        'F y G también comparten una nota con C, pero son **de casa**.',
      ],
      sonidos: [con('C – E♭', 'C', 'E♭', 'C'), con('C – E', 'C', 'E', 'C'), con('C – A♭', 'C', 'A♭', 'C'), con('C – A', 'C', 'A', 'C')],
    },

    {
      tipo: 'seQueda',
      titulo: '¿Cuál la deja quieta?',
      objetivo: {
        tipo: 'quieta',
        rondas: [
          { raiz: 'G', fija: 1, va: 4, idea: '**Sube** desde G y deja quieta **Si**', bien: '¡B!', explicacion: '**Si** era la 3.ª de G y ahora es la fundamental de B.' },
          { raiz: 'A', fija: 1, va: -3, idea: '**Baja** desde A y deja quieta **Do♯**', bien: '¡F♯!', explicacion: '**Do♯** era la 3.ª de A y ahora es la 5.ª de F♯.' },
          { raiz: 'E', fija: 0, va: -4, idea: '**Baja** desde E y deja quieta **Mi**', bien: '¡C!', explicacion: '**Mi** era la fundamental de E y ahora es la 3.ª de C.' },
        ],
      },
    },

    {
      tipo: 'tocar',
      titulo: 'Ármalo',
      objetivo: {
        tipo: 'acorde',
        rondas: [
          { raiz: 'E4', tipo: 'mayor', cifrado: true, mensaje: '**E** = Mi · Sol♯ · Si. Con C comparte **Mi**.' },
          { raiz: 'Ab4', tipo: 'mayor', cifrado: true, mensaje: '**A♭** = La♭ · Do · Mi♭. Con C comparte **Do**.' },
        ],
      },
      piano: { startOctave: 4, octaves: 2 },
    },

    // --- Cómo se siente ---
    {
      tipo: 'hilos',
      titulo: 'Las otras apenas se mueven',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'De puntos = **salta**. Que nadie salte.', acordes: 'C Ab C E', pide: 'nadie', desde: 'C4 Ab3 E4 B3', asi: 'C4 C4 C4 B3', bien: 'Nadie salta.', explicacion: 'De C a A♭, **Do se queda**, Mi baja medio tono y Sol lo sube. Saltas lejos sin mover la mano.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Tres distancias',
      parrafos: [
        'Cuenta cuántas notas **se quedan** al salir de C:',
        '**Am**, dos. **A♭**, una. **A♭m**, ninguna.',
        'Mientras menos se quedan, **más lejos** suena.',
      ],
      sonidos: [con('Cerca: Am', 'C', 'Am', 'C'), con('Lejos: A♭', 'C', 'A♭', 'C'), con('A otro mundo: A♭m', 'C', 'A♭m', 'C')],
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué tan lejos saltó?',
      rondas: [
        salto('E', 1, { acorde: 'E4', tipo: 'mayor' }, 'Fue **E**: solo se queda **Mi**.'),
        salto('Em', 0, { acorde: 'E4', tipo: 'menor' }, 'Fue **Em**: se quedan **Mi** y **Sol**. Es de casa.'),
        salto('E♭m', 2, { acorde: 'Eb4', tipo: 'menor' }, 'Fue **E♭m**: se mueven las tres, medio tono o un tono.'),
      ],
    },

    {
      tipo: 'seQueda',
      titulo: 'También en menor',
      objetivo: {
        tipo: 'quieta',
        rondas: [
          { raiz: 'C', menor: true, fija: 1, va: 3, idea: '**Sube** desde Cm y deja quieta **Mi♭**', bien: '¡E♭m!', explicacion: 'De menor a menor, a 3 semitonos. **Mi♭** pasa de 3.ª a fundamental.' },
          { raiz: 'G', menor: true, fija: 1, va: -4, idea: '**Baja** desde Gm y deja quieta **Si♭**', bien: '¡E♭m!', explicacion: '**Gm – E♭m**, a 4 semitonos. Este salto ya lo has oído en el cine.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Una nota, tres acordes',
      parrafos: [
        'Canta **Mi** y no la muevas.',
        'Es la **3.ª** de C, la **fundamental** de E y la **5.ª** de A.',
        'La melodía sigue igual y **cambia todo lo de abajo**.',
      ],
      sonidos: [conMi('C – E – A – C', SOBRE.C, SOBRE.E, SOBRE.A, SOBRE.C)],
    },

    // --- ¿Salta o empuja? ---
    {
      tipo: 'texto',
      titulo: 'El mismo E, dos trabajos',
      parrafos: [
        '**E7** va a **Am**: es su V7, el **empujón** de la A5.1.',
        'Si **E** regresa a **C**, no empujó a nadie: fue un **salto de color**.',
        'Mira siempre **a dónde va**.',
      ],
      sonidos: [con('Empuja', 'C', 'E7', 'Am'), con('Salta', 'C', 'E', 'C')],
    },

    {
      tipo: 'elegir',
      titulo: '¿Salta o empuja?',
      rondas: [
        {
          pregunta: '**C – A7 – Dm – G**. ¿Qué hace A7?',
          sonidos: [suenaAcordes('C', 'A7', 'Dm', 'G')],
          opciones: ['Salta', 'Empuja'],
          ordenFijo: true,
          correcta: 1,
          explicacion: 'Va a **Dm**, una quinta abajo: es su V7.',
        },
        {
          pregunta: '**C – A – C – F**. ¿Qué hace A?',
          sonidos: [suenaAcordes('C', 'A', 'C', 'F')],
          opciones: ['Salta', 'Empuja'],
          ordenFijo: true,
          correcta: 0,
          explicacion: 'Regresa a **C** sin pasar por Dm. Solo dio color, con **Mi** quieto.',
        },
      ],
    },

    // --- En tu música ---
    {
      tipo: 'viaje',
      titulo: 'El viaje',
      objetivo: {
        tipo: 'llegar',
        rondas: [
          { idea: 'Llega a **F♯** en 2 saltos', saltos: 2, meta: 6, sol: [3, 6], bien: '¡Al otro lado!', explicacion: 'Dos saltos de **3 semitonos** para el mismo lado y quedas enfrente.' },
          { idea: 'Regresa a **C** en 3 saltos', saltos: 3, meta: 0, sol: [4, 8, 0], bien: '¡Un triángulo!', explicacion: 'Tres saltos de **4 semitonos** parten la octava en tres partes iguales.' },
          { idea: 'Regresa a **C** en 4, no todos iguales', saltos: 4, meta: 0, mezcla: true, sol: [4, 1, 9, 0], bien: '¡De vuelta!', explicacion: 'Lo que **subes** con unos saltos lo tienes que **bajar** con otros.' },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Ya las habías oído',
      parrafos: ['Toca cada una: suenan **sus acordes**.'],
      fichas: {
        nombre: 'Canción',
        dato: 'Salta',
        filas: [
          {
            nombre: '«(Sittin’ On) The Dock of the Bay»',
            texto: 'Otis Redding · G – B – C – A, en Sol. Del G al B se queda **Si**.',
            dato: '4 semitonos',
            sonido: suenaCancion([['G', 4], ['B', 4], ['C', 4], ['A', 4]], { bpm: 104 }),
            enlace: original('otis-redding/sittin-on-the-dock-of-the-bay'),
          },
          {
            nombre: '«Peggy Sue»',
            texto: 'Buddy Holly · A – F – A, en La. Un F que aparece de la nada y se va; se queda **La**.',
            dato: '4 semitonos',
            sonido: suenaCancion([['A', 4], ['F', 4], ['A', 4]], { bpm: 148 }),
            enlace: original('buddy-holly/peggy-sue'),
          },
          {
            nombre: '«Lithium»',
            texto: 'Nirvana · D – F♯ – Bm – G – B♭ – C – A, en Re. Del G al B♭ se queda **Re**. Y F♯ va a Bm: ese **empuja**.',
            dato: '3 semitonos',
            sonido: suenaCancion([['D', 2], ['F♯', 2], ['Bm', 2], ['G', 2], ['B♭', 2], ['C', 2], ['A', 4]], { bpm: 123 }),
            enlace: original('nirvana/lithium'),
          },
          {
            nombre: 'Marcha Imperial',
            texto: 'John Williams · Gm – E♭m – Gm. De menor a menor; se queda **Si♭**.',
            dato: '4 semitonos',
            sonido: suenaCancion([['Gm', 4], ['E♭m', 4], ['Gm', 4]], { bpm: 104 }),
            enlace: original('john-williams/the-imperial-march'),
          },
        ],
      },
    },

    {
      tipo: 'viaje',
      titulo: 'Tu viaje',
      objetivo: { tipo: 'libre', mensaje: 'Queda guardado en este teléfono.' },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una nota que se queda',
      minutos: 20,
      objetivo: 'Cuatro acordes que salten lejos con una nota quieta encima.',
      pasos: [
        'En el **Piano roll**, con un sonido largo, dibuja **C**: Do, Mi y Sol, dos compases.',
        'Cópialo en los dos compases que siguen.',
        'Selecciona solo la copia y presiona **Shift + flecha abajo** cuatro veces: ya es **A♭**.',
        'Haz otra copia de **C**, súbela **cuatro** semitonos y ya es **E**.',
        'Cierra con **C** otra vez.',
        'En otro canal, la nota que se queda: **Do** entre C y A♭, **Mi** entre E y C.',
        'Prueba los saltos de **tres** semitonos: A y E♭.',
        '**Anota** qué salto te gustó más y qué escena te imaginaste.',
      ],
      consejo: 'Dale reverb larga al acorde: la nota que se queda une los dos lugares.',
      reflexion: '¿Qué salto te gustó más y qué escena te imaginaste?',
    },
  ],
}
