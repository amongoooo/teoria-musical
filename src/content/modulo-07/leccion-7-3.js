// Lección 7.3 (se ve como A3.3) — sus2, sus4 y add9.
// Propuesta aprobada: https://claude.ai/artifact/Rbdjr18pebZmk4exFvxqTJ (todo como se recomendó). Trae «La espera» (R15, paso `espera`) y reutiliza «La torre» (P11) con `juego: 'sus'`.
// El 9 con séptima, el 11 y el 13 son la A3.2; mover todas las voces, la A3.4; los géneros, la A3.5. El 7sus4 solo sale en el Círculo.
// sus a secas = sus4, add9 = sin séptima, y un sus no está obligado a llegar: https://viva.pressbooks.pub/openmusictheory/chapter/chord-symbols/
import { arpegioYAcorde, triada } from '../../theory/acordes.js'
import { A_TIEMPO, suenaEspera } from '../../theory/suspendidos.js'

const arma = (raiz, tipo) => ({ etiqueta: 'Escuchar', notas: arpegioYAcorde(triada(raiz, tipo)), intervalo: 0.4, duracion: 1.2 })
const junto = (...notas) => ({ etiqueta: 'Escuchar', notas: [notas], duracion: 1.8 })
/** Un acorde y luego el otro, con el bajo quieto. */
const llega = (a, b, bajo) => ({ etiqueta: 'Escuchar', notas: [[bajo, ...a], [bajo, ...b]], intervalo: 1.1, duracion: 1.2 })
const conBajo = (acorde, bajo) => ({ etiqueta: 'Escuchar', notas: [acorde, [bajo, ...acorde]], intervalo: 1, duracion: 1 })
const par = (rotulo, notas, bajo, nombre, detalle) => ({ rotulo, sonido: conBajo(notas, bajo), nombre, detalle })
/** Cuatro acordes seguidos, para el paso de las dos notas quietas. */
const cuatro = (...acordes) => ({ notas: acordes, intervalo: 1.2, duracion: 1.3 })

export default {
  id: '7.3',
  modulo: 7,
  titulo: 'sus2, sus4 y add9',
  subtitulo: 'La tercera que espera, y la que se queda con compañía',
  minutos: 17,
  resumen: [
    'Sin tercera, un acorde no es mayor ni menor: queda **suspendido**.',
    '**sus4** pone la 4.ª en su lugar; **sus2**, la 2.ª. «sus» a secas es sus4.',
    'El sus4 empuja hacia la tercera. El sus2 **casi no**. Ninguno está obligado a llegar.',
    '**add9** conserva la tercera y suma la 9.ª, **sin séptima**.',
    'En mayor, el **IV** no tiene sus4 y el **iii** no tiene sus2.',
    'Csus2 y Gsus4 son **las mismas notas**: decide el bajo.',
  ],
  pasos: [
    // --- La tercera se va ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál se queda esperando?',
      intro: 'Comparten dos notas. Solo cambia **la de en medio**.',
      rondas: [
        {
          pregunta: '¿Cuál **no ha llegado**?',
          sonidos: [arma('C4', 'sus4'), arma('C4', 'mayor')],
          mezclar: true,
          correcta: 0,
          piano: { de: { acorde: 'C4', tipo: 'mayor' }, a: { acorde: 'C4', tipo: 'sus4' } },
          explicacion: '**Csus4**: en lugar de Mi hay un **Fa**, que se quedó en el aire.',
        },
      ],
    },

    {
      tipo: 'torre',
      titulo: 'La torre',
      objetivo: {
        tipo: 'explorar',
        juego: 'sus',
        instruccion: 'Encuentra **los cuatro**.',
        desde: { med: 4, arr: 12 },
        tituloBien: 'Ya tienes los cuatro.',
        mensaje: 'En dos, la tercera **se fue**. En los otros dos sigue, y llegó alguien más.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Los cuatro, juntos',
      parrafos: ['**sus**: la tercera se fue. **add**: sigue ahí, con una nota más.'],
      fichas: {
        nombre: 'En Do',
        dato: 'Tercera',
        filas: [
          { nombre: 'Csus4', texto: 'Do · **Fa** · Sol', dato: 'No', sonido: arma('C4', 'sus4') },
          { nombre: 'Csus2', texto: 'Do · **Re** · Sol', dato: 'No', sonido: arma('C4', 'sus2') },
          { nombre: 'Cadd9', texto: 'Do · Mi · Sol · **Re**', dato: 'Mi', sonido: arma('C4', 'add9') },
          { nombre: 'Cm(add9)', texto: 'Do · Mi♭ · Sol · **Re**', dato: 'Mi♭', sonido: arma('C4', 'madd9') },
        ],
      },
      nota: 'Si solo dice **sus**, es sus4.',
    },

    {
      tipo: 'torre',
      titulo: 'Arma lo que oyes',
      objetivo: {
        tipo: 'oido',
        juego: 'sus',
        rondas: [
          { idea: 'Óyelo y mueve las tuyas.', desde: { med: 4, arr: 12 }, es: { med: 5, arr: 12 }, bien: '¡Csus4!', explicacion: 'El Mi subió **medio tono**, a Fa.' },
          { idea: '¿La tercera se fue, **o se sumó alguien**?', desde: { med: 4, arr: 12 }, es: { med: 4, arr: 14 }, bien: '¡Cadd9!', explicacion: 'El Mi no se movió. Arriba llegó un **Re**.' },
          { idea: 'Otra vez hay un Re. **¿Dónde?**', desde: { med: 4, arr: 14 }, es: { med: 2, arr: 12 }, bien: '¡Csus2!', explicacion: 'Aquí el **Re** tomó el lugar del Mi.' },
        ],
      },
    },

    // --- Esperar y llegar ---
    {
      tipo: 'texto',
      titulo: 'La nota que se tarda',
      parrafos: ['Mientras no llega, el acorde espera. **Entre más cerca, más empuja.**'],
      fichas: {
        nombre: 'Espera',
        dato: 'Camino',
        filas: [
          { nombre: 'Csus4 → C', texto: '**Fa** baja a Mi. Se siente que quiere.', dato: '½ tono', sonido: llega(['C4', 'F4', 'G4'], ['C4', 'E4', 'G4'], 'C3') },
          { nombre: 'Csus2 → C', texto: '**Re** sube a Mi. Va con calma.', dato: '1 tono', sonido: llega(['C4', 'D4', 'G4'], ['C4', 'E4', 'G4'], 'C3') },
        ],
      },
      nota: 'No es obligación: un sus también puede **quedarse así**.',
    },

    {
      tipo: 'tocar',
      titulo: '¿A dónde llega?',
      objetivo: {
        tipo: 'descansar',
        rondas: [
          { acorde: 'G', voces: ['G2', 'D3', 'G3'], nota: 'C5', va: 'B4', bien: '¡A Si!', explicacion: 'Gsus4 llega a **G**: Do baja medio tono.' },
          { acorde: 'D', voces: ['D2', 'A2', 'D3'], nota: 'G4', va: 'F#4', bien: '¡A Fa♯!', explicacion: 'La tercera de D es **Fa♯**: otra vez, medio tono abajo.' },
          { acorde: 'Am', voces: ['A2', 'E3', 'A3'], nota: 'D5', va: 'C5', bien: '¡A Do!', explicacion: 'La tercera de Am está más lejos: Re baja **un tono**. Por eso empuja menos.' },
        ],
      },
    },

    {
      tipo: 'espera',
      titulo: '¿Dónde espera?',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: 'Dos acordes **llegan tarde**.', loop: 'do', desde: A_TIEMPO, es: [3, 3, 3, 3, 2, 3, 4, 3], pista: '¿Al llegar **sube o baja**?', bien: 'F desde abajo, G desde arriba.', explicacion: 'F llega desde la **2.ª** y G, desde la **4.ª**.' },
          { idea: 'Ahora en Sol. Uno **se queda sin llegar**.', loop: 'sol', desde: A_TIEMPO, es: [4, 3, 3, 3, 2, 2, 4, 3], pista: 'Compara **mitad por mitad**.', bien: 'C nunca llega, y suena bien.', explicacion: 'G y D llegan desde la 4.ª. C se queda en **sus2** todo el compás.' },
        ],
      },
    },

    {
      tipo: 'espera',
      titulo: 'Que sí llegue',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'Uno **se quedó colgado**. Haz que llegue.', loop: 'do', desde: [3, 3, 3, 3, 2, 3, 4, 4], sol: [3, 3, 3, 3, 2, 3, 4, 3], bien: 'Primero espera y luego llega.', explicacion: 'G se quedaba en su 4.ª, y al volver a C ya no había tensión que soltar.' },
          { idea: 'Uno colgado y otro **al revés**.', loop: 'sol', desde: [4, 4, 3, 3, 2, 3, 3, 4], sol: [4, 3, 3, 3, 2, 3, 4, 3], bien: 'Ahora los dos llegan.', explicacion: 'D llegaba primero y luego se iba. La espera va **antes**.' },
        ],
      },
    },

    // --- Lo que la escala deja ---
    {
      tipo: 'tocar',
      titulo: 'Constrúyelos',
      pista: 'En estos tres, solo teclas blancas.',
      objetivo: {
        tipo: 'acorde',
        rondas: [
          { raiz: 'G4', tipo: 'sus4', cifrado: true, guia: false, mensaje: '**Sol · Do · Re**.' },
          { raiz: 'D4', tipo: 'sus2', cifrado: true, guia: false, mensaje: '**Re · Mi · La**.' },
          { raiz: 'F4', tipo: 'add9', cifrado: true, guia: false, mensaje: '**Fa · La · Do · Sol**. Sin séptima.' },
        ],
      },
      piano: { startOctave: 4, octaves: 2 },
    },

    {
      tipo: 'espera',
      titulo: 'Se salió',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'Tres esperan arriba. A uno **no le queda** en Do.', loop: 'do', desde: [3, 3, 4, 3, 4, 3, 4, 3], sol: [3, 3, 4, 3, 2, 3, 4, 3], bien: 'Todo quedó en Do mayor.', explicacion: 'La 4.ª de F es **Si♭**. En mayor, el IV espera mejor desde la 2.ª.' },
          { idea: 'Otra vez: **uno se sale**.', loop: 'tercero', desde: [4, 3, 2, 3, 2, 3, 4, 3], sol: [4, 3, 4, 3, 2, 3, 4, 3], bien: 'Todo quedó en Do mayor.', explicacion: 'La 2.ª de Em es **Fa♯**. El iii espera mejor desde la 4.ª.' },
        ],
      },
    },

    {
      tipo: 'emparejar',
      titulo: 'Mismas notas, otro bajo',
      rondas: [
        {
          pregunta: 'El bajo le pone el nombre.',
          parejas: [
            par('CDG/Do', ['D4', 'G4', 'C5'], 'C3', 'Csus2', 'Do · Re · Sol'),
            par('CDG/Sol', ['D4', 'G4', 'C5'], 'G2', 'Gsus4', 'Sol · Do · Re'),
            par('FGC/Fa', ['C4', 'F4', 'G4'], 'F2', 'Fsus2', 'Fa · Sol · Do'),
            par('FGC/Do', ['C4', 'F4', 'G4'], 'C3', 'Csus4', 'Do · Fa · Sol'),
          ],
          explicacion: 'Un **sus2** es el sus4 del acorde que está una quinta arriba.',
        },
      ],
    },

    // --- Sumar sin quitar ---
    {
      tipo: 'elegir',
      titulo: '¿Sigue ahí la tercera?',
      intro: 'Los dos llevan un **Re**.',
      rondas: [
        {
          pregunta: '¿Cuál **conserva** la tercera?',
          sonidos: [arma('C4', 'add9'), arma('C4', 'sus2')],
          mezclar: true,
          correcta: 0,
          piano: { acorde: 'C4', tipo: 'add9' },
          explicacion: '**Cadd9**: el Mi sigue ahí, por eso todavía suena mayor.',
        },
        {
          pregunta: 'Sin arpegio: ¿cuál **perdió** la tercera?',
          sonidos: [junto('C3', 'D4', 'G4', 'C5'), junto('C3', 'E4', 'G4', 'D5')],
          mezclar: true,
          correcta: 0,
          piano: { acorde: 'C4', tipo: 'sus2' },
          explicacion: '**Csus2**: no es mayor ni menor.',
        },
        {
          pregunta: 'Cadd9 y C9. ¿Cuál **trae séptima**?',
          sonidos: [arma('C4', 'nueve'), arma('C4', 'add9')],
          mezclar: true,
          correcta: 0,
          piano: { de: { acorde: 'C4', tipo: 'add9' }, a: { acorde: 'C4', tipo: 'nueve' } },
          explicacion: '**C9** trae el Si♭ y quiere irse. «add» quiere decir que solo se sumó una.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Dos notas que no se mueven',
      parrafos: ['Deja **Do y Sol** arriba y mueve lo demás. Los sus y los add **salen solos**.'],
      sonidos: [
        { etiqueta: 'C · G · Am · F', ...cuatro(['C3', 'E4', 'G4', 'C5'], ['G2', 'D4', 'G4', 'B4'], ['A2', 'E4', 'A4', 'C5'], ['F2', 'F4', 'A4', 'C5']) },
        { etiqueta: 'Con Do y Sol quietos', ...cuatro(['C3', 'E4', 'G4', 'C5'], ['G2', 'D4', 'G4', 'C5'], ['A2', 'E4', 'G4', 'C5'], ['F2', 'A3', 'G4', 'C5']) },
      ],
      fichas: {
        nombre: 'Era',
        dato: 'Queda',
        filas: [
          { nombre: 'G', texto: 'Do entra por Si', dato: 'Gsus4', sonido: junto('G2', 'D4', 'G4', 'C5') },
          { nombre: 'Am', texto: 'Sol es su séptima', dato: 'Am7', sonido: junto('A2', 'E4', 'G4', 'C5') },
          { nombre: 'F', texto: 'Sol es su 9.ª', dato: 'Fadd9', sonido: junto('F2', 'A3', 'G4', 'C5') },
        ],
      },
    },

    // --- Tu loop ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      intro: 'El mismo loop, con las terceras a tiempo o tarde.',
      lados: [
        { etiqueta: 'A tiempo', emociones: 'Decidido, claro', ejemplos: 'Sabes a dónde vas.', sonido: suenaEspera('do', A_TIEMPO) },
        { etiqueta: 'Con esperas y 9.ª', emociones: 'Abierto, con aire', ejemplos: 'Miras por la ventana antes de salir.', sonido: suenaEspera('do', [3, 3, 4, 3, 2, 2, 4, 3], [true, false, false, false]) },
      ],
    },

    {
      tipo: 'espera',
      titulo: 'Hazlo esperar',
      objetivo: {
        tipo: 'libre',
        instruccion: '¿**Quién** espera, y quién no llega?',
        tituloBien: 'Tu loop ya respira.',
        mensaje: 'Se queda guardado en este teléfono.',
      },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: haz esperar a tu loop',
      minutos: 20,
      objetivo: 'Una espera que llega, una que no, y una 9.ª.',
      pasos: [
        'Abre un loop tuyo de cuatro acordes, o escribe **C – Am – F – G**.',
        '**Clona el patrón** y trabaja en la copia.',
        'En el **Piano roll**, parte en dos la **tercera** del último acorde.',
        'Sube la primera mitad a la nota que sigue en tu escala: es un **sus4 que llega**.',
        'En otro acorde, baja la tercera completa a la **2.ª** y déjala ahí.',
        'En un acorde mayor, conserva la tercera y suma la **9.ª** arriba.',
        'Compara los dos patrones.',
        'Quédate con **uno o dos** cambios, no con todos.',
      ],
      consejo: 'Si el sus4 te suena raro en el **IV**, es porque se sale de la escala: ahí prueba desde abajo.',
      reflexion: '¿Cuál de las esperas se nota más?',
    },
  ],
}
