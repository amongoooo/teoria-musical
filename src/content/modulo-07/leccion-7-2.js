// Lección 7.2 (se ve como A3.2) — Extensiones 9, 11 y 13.
// Propuesta aprobada: https://claude.ai/artifact/LoVzxzSbRQCSwv1FtV1R9o (todo como se recomendó). Trae «Los pisos» (P12, paso `pisos`) y «La nota quieta» (R14, paso `quieta`).
// Aquí el 9 siempre trae su séptima; add9 y los sus son de la A3.3. Mover todas las voces, de la A3.4. ♭9, ♯9 y ♭13, de Armonía 5.
// Cómo se escriben: https://viva.pressbooks.pub/openmusictheory/chapter/lead-sheet-symbols/ · Qué se quita y el truco del bajo: …/chapter/jazz-voicings/
// Las que se evitan (11 sobre maj7 y 7; 13 sobre m7): https://en.wikipedia.org/wiki/Avoid_note. Con nuestra regla el 13 sobre m7 no roza: por eso se dice aparte.
import { arpegioYAcorde, triada } from '../../theory/acordes.js'
import { novenas, suenaQuieta } from '../../theory/extensiones.js'

/** Un acorde nota por nota y luego junto. */
const arma = (raiz, tipo) => ({ etiqueta: 'Escuchar', notas: arpegioYAcorde(triada(raiz, tipo)), intervalo: 0.4, duracion: 1.2 })
/** Un acorde solo; luego, con una nota más arriba. */
const conUna = (acorde, arriba) => ({ etiqueta: 'Escuchar', notas: [acorde, arriba, [...acorde, arriba]], intervalo: 0.8, duracion: 1.3 })
const junto = (...notas) => ({ etiqueta: 'Escuchar', notas: [notas], duracion: 1.8 })
/** Primero el acorde solo; luego, con el bajo. */
const conBajo = (acorde, bajo) => ({ etiqueta: 'Escuchar', notas: [acorde, [bajo, ...acorde]], intervalo: 1, duracion: 1 })
const par = (rotulo, notas, bajo, nombre, detalle) => ({ rotulo, sonido: conBajo(notas, bajo), nombre, detalle })

export default {
  id: '7.2',
  modulo: 7,
  titulo: 'Extensiones 9, 11 y 13',
  subtitulo: 'Más pisos encima de la séptima, y cuál le queda a cada acorde',
  minutos: 17,
  resumen: [
    'El **9**, el **11** y el **13** son la 2.ª, la 4.ª y la 6.ª, **una octava arriba**.',
    'El número de arriba ya trae la séptima: **Cmaj9** = Cmaj7 y un Re.',
    'Roza lo que queda **medio tono arriba** de una nota del acorde.',
    'Casi siempre: maj7 con **9 y 13**, m7 con **9 y 11**, 7 con **9 y 13**.',
    'Una nota quieta arriba puede ser **algo distinto** en cada acorde.',
    'Van **arriba**, lejos del bajo. Y si son muchas notas, quita la 5.ª.',
  ],
  pasos: [
    // --- Seguir apilando ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál tiene más aire?',
      intro: 'A uno se le sumó **una sola nota**, hasta arriba.',
      rondas: [
        {
          pregunta: '¿Cuál suena **más abierto**?',
          sonidos: [arma('C4', 'maj9'), arma('C4', 'maj7')],
          mezclar: true,
          correcta: 0,
          piano: { de: { acorde: 'C4', tipo: 'maj7' }, a: { acorde: 'C4', tipo: 'maj9' } },
          explicacion: '**Cmaj9**: el Cmaj7 de siempre con un **Re** encima.',
        },
      ],
    },

    {
      tipo: 'pisos',
      titulo: 'Los pisos',
      objetivo: {
        tipo: 'explorar',
        acordes: [
          {
            acorde: 'C',
            idea: 'Tres pisos más. **Uno roza.**',
            cada: { 9: '**Aire**: se abre sin perder su color.', 11: '**Roza**: Fa está medio tono arriba de Mi.', 13: '**Brillo**: dulce, un poco más jazz.' },
          },
          {
            acorde: 'D',
            idea: 'Los mismos, sobre un menor. ¿El **11** roza otra vez?',
            cada: { 9: 'Melancólico y suave.', 11: 'Aquí **no roza**: Sol está un tono arriba de Fa.', 13: 'No roza así, pero su color es más raro. **Se usa menos.**' },
          },
        ],
        tituloBien: 'El mismo piso cambia con el acorde.',
        mensaje: 'El 11 le estorba al mayor y **abre al menor**.',
      },
    },

    {
      tipo: 'texto',
      titulo: '¿Por qué 9 y no 2?',
      parrafos: ['Porque va **arriba de la séptima**. Para saber qué nota es, **réstale 7**.'],
      fichas: {
        nombre: 'En Do',
        dato: 'Es la',
        filas: [
          { nombre: '9 · Re', texto: '9 − 7 = 2', dato: '2.ª', sonido: { etiqueta: 'Escuchar', notas: ['D4', 'D5', ['C4', 'E4', 'B4', 'D5']], intervalo: 0.6, duracion: 1.2 } },
          { nombre: '11 · Fa', texto: '11 − 7 = 4', dato: '4.ª', sonido: { etiqueta: 'Escuchar', notas: ['F4', 'F5', ['C4', 'E4', 'B4', 'F5']], intervalo: 0.6, duracion: 1.2 } },
          { nombre: '13 · La', texto: '13 − 7 = 6', dato: '6.ª', sonido: { etiqueta: 'Escuchar', notas: ['A4', 'A5', ['C4', 'E4', 'B4', 'A5']], intervalo: 0.6, duracion: 1.2 } },
        ],
      },
      nota: 'El 10 y el 12 no se usan: son la 3.ª y la 5.ª otra vez.',
    },

    {
      tipo: 'elegir',
      titulo: 'Lee el cifrado',
      intro: 'El número de arriba **ya incluye los de abajo**, con la séptima.',
      rondas: [
        {
          pregunta: '¿Qué notas trae **Cmaj9**?',
          opciones: ['Do · Mi · Sol · Si · Re', 'Do · Mi · Sol · Re', 'Do · Mi · Sol · Si♭ · Re'],
          correcta: 0,
          piano: { acorde: 'C4', tipo: 'maj9' },
          explicacion: 'Aunque solo diga 9, la **séptima** (Si) también va.',
        },
        {
          pregunta: '¿Y **Dm11**?',
          opciones: ['Re · Fa · La · Do · Mi · Sol', 'Re · Fa · La · Sol', 'Re · Fa♯ · La · Do · Mi · Sol'],
          correcta: 0,
          piano: { notas: ['D4', 'F4', 'A4', 'C5', 'E5', 'G5'], raiz: 'D4' },
          explicacion: 'Séptima, **9 y 11**. La «m» solo habla de la tercera.',
        },
        {
          pregunta: 'En **G13**, ¿cuál se suele quitar porque **roza**?',
          opciones: ['El 11 (Do)', 'El 9 (La)', 'La séptima (Fa)'],
          correcta: 0,
          piano: { notas: ['G3', 'B3', 'D4', 'F4', 'A4', 'E5'], raiz: 'G3' },
          explicacion: 'Do queda medio tono arriba de **Si**, su tercera. Se toca con 9 y 13.',
        },
      ],
    },

    // --- A cada acorde, la suya ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál roza?',
      intro: 'Los dos llevan su **11** arriba.',
      rondas: [
        {
          pregunta: '¿En cuál la de arriba **se estorba**?',
          sonidos: [conUna(['C4', 'E4', 'B4'], 'F5'), conUna(['D4', 'F4', 'C5'], 'G5')],
          mezclar: true,
          correcta: 0,
          explicacion: 'Sobre **Cmaj7**, Fa queda medio tono arriba de Mi. Sobre **Dm7**, Sol queda a un tono de Fa: hay lugar.',
        },
        {
          pregunta: 'Otra vez: ¿cuál **se estorba**?',
          sonidos: [conUna(['G3', 'B3', 'F4'], 'C5'), conUna(['A3', 'C4', 'G4'], 'D5')],
          mezclar: true,
          correcta: 0,
          explicacion: 'Sobre **G7**, Do queda medio tono arriba de Si. Sobre **Am7**, Re queda a un tono de Do.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Medio tono arriba, roza',
      parrafos: ['Con esa sola regla ya sabes **cuáles le quedan** a cada acorde.'],
      fichas: {
        nombre: 'Acorde',
        dato: 'Lleva',
        filas: [
          { nombre: 'maj7', texto: 'Su 11 roza con la tercera.', dato: '9 y 13', sonido: junto('C3', 'E4', 'B4', 'D5', 'A5') },
          { nombre: 'm7', texto: 'El 13 no roza, pero se usa menos.', dato: '9 y 11', sonido: junto('D3', 'F4', 'C5', 'E5', 'G5') },
          { nombre: '7', texto: 'Su 11 también roza.', dato: '9 y 13', sonido: junto('G2', 'F3', 'B3', 'A4', 'E5') },
          { nombre: 'El IV', texto: 'En Do es Fmaj7 con Si: ahí el 11 sube medio tono y ya no roza.', dato: 'y ♯11', sonido: junto('F2', 'E4', 'A4', 'B4') },
        ],
      },
      nota: 'El **iii** es la excepción: en Do, el 9 de Em es Fa, medio tono arriba de Mi.',
    },

    {
      tipo: 'pisos',
      titulo: 'Arma lo que oyes',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: 'Le pusieron **un piso**.', acorde: 'C', es: [9], explicacion: 'El **9** abre el acorde sin cambiarle el carácter.' },
          { idea: 'Otra vez **uno**, sobre G7.', acorde: 'G', es: [13], explicacion: 'El **13** le da brillo a la tensión. Está muy arriba.' },
          { idea: 'Ahora son **dos**.', acorde: 'D', es: [9, 11], explicacion: 'Se escribe 11, y el **9** ya viene incluido.' },
        ],
      },
    },

    {
      tipo: 'tocar',
      titulo: 'Constrúyelas',
      pista: 'Nota sí, nota no: **cinco** notas. En estas tres, solo teclas blancas.',
      objetivo: {
        tipo: 'acorde',
        rondas: [
          { raiz: 'C4', tipo: 'maj9', cifrado: true, mensaje: '**Do · Mi · Sol · Si · Re**.' },
          { raiz: 'A4', tipo: 'm9', cifrado: true, mensaje: '**La · Do · Mi · Sol · Si**.' },
          { raiz: 'G4', tipo: 'nueve', cifrado: true, mensaje: '**Sol · Si · Re · Fa · La**. Con un 9 a secas, la séptima es la ♭7.' },
        ],
      },
      piano: { startOctave: 4, octaves: 2 },
    },

    // --- Una nota quieta ---
    {
      tipo: 'quieta',
      titulo: 'Una nota, cuatro colores',
      objetivo: {
        tipo: 'explorar',
        instruccion: '¿Cuál es **9, 11 y 13** en la misma vuelta?',
        loop: 'do',
        desde: 2,
        tituloBien: '¡Re!',
        mensaje: 'Es 9 de C, 11 de Am y 13 de F. En G es la quinta. **No se movió, y cambió cuatro veces.**',
      },
    },

    {
      tipo: 'quieta',
      titulo: '¿Dónde está?',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: 'Encuentra **la nota de arriba**.', loop: 'do', desde: 2, es: 5, bien: '¡La!', explicacion: 'Es **13** de C y **9** de G.' },
          { idea: 'Ahora en **Sol**.', loop: 'sol', desde: 4, es: 6, bien: '¡Fa♯!', explicacion: 'Es **9** de Em y **♯11** de C, que ahí es el IV.' },
        ],
      },
    },

    {
      tipo: 'quieta',
      titulo: 'Que no roce',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          { idea: 'Este **Fa** se estorba con dos. Muévelo.', loop: 'do', desde: 3, sol: 4, bien: 'Queda bien con los cuatro.', explicacion: 'Había **cinco** posibles: solo Do y Fa rozan en este loop.' },
          { idea: 'En **Sol**. Vale cualquiera que no roce.', loop: 'sol', desde: 0, sol: 1, bien: 'Queda bien con los cuatro.', explicacion: 'Aquí rozaban **Sol y Do**: otra vez la 1.ª y la 4.ª de la escala.' },
        ],
      },
    },

    // --- En tu beat ---
    {
      tipo: 'elegir',
      titulo: 'Arriba, no abajo',
      intro: 'La misma novena, en **dos lugares**.',
      rondas: [
        {
          pregunta: '¿Cuál suena **claro**?',
          sonidos: [junto('C3', 'E3', 'B3', 'D4'), junto('C3', 'D3', 'E3', 'B3')],
          mezclar: true,
          correcta: 0,
          explicacion: 'Pegado al bajo, el Re se vuelve **lodo**. Una octava arriba, aire.',
        },
        {
          pregunta: 'Ahora Am9. ¿Cuál suena **claro**?',
          sonidos: [junto('A2', 'C3', 'G3', 'B3'), junto('A2', 'B2', 'C3', 'G3')],
          mezclar: true,
          correcta: 0,
          explicacion: 'Las notas graves necesitan **espacio** entre ellas. Lo nuevo va arriba.',
        },
      ],
    },

    {
      tipo: 'emparejar',
      titulo: 'Emparéjalos',
      rondas: [
        {
          pregunta: 'El truco del bajo, un piso más: ¿qué acorde es?',
          parejas: [
            par('Em7/Do', ['E4', 'G4', 'B4', 'D5'], 'C3', 'Cmaj9', 'Do · Mi · Sol · Si · Re'),
            par('Cmaj7/La', ['C4', 'E4', 'G4', 'B4'], 'A2', 'Am9', 'La · Do · Mi · Sol · Si'),
            par('Bm7/Sol', ['B3', 'D4', 'F#4', 'A4'], 'G2', 'Gmaj9', 'Sol · Si · Re · Fa♯ · La'),
          ],
          explicacion: 'Una séptima que ya sabes, **una tercera arriba** del bajo.',
        },
        {
          pregunta: 'Otras tres.',
          parejas: [
            par('Am7/Fa', ['A3', 'C4', 'E4', 'G4'], 'F2', 'Fmaj9', 'Fa · La · Do · Mi · Sol'),
            par('Bm7♭5/Sol', ['B3', 'D4', 'F4', 'A4'], 'G2', 'G9', 'Sol · Si · Re · Fa · La'),
            par('Fmaj7/Re', ['F4', 'A4', 'C5', 'E5'], 'D3', 'Dm9', 'Re · Fa · La · Do · Mi'),
          ],
          explicacion: 'Tus manos tocan **cuatro**; el bajo pone la quinta nota.',
        },
      ],
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      intro: 'El mismo loop, con una nota más en cada acorde.',
      lados: [
        { etiqueta: 'Con séptimas', emociones: 'Cálido', ejemplos: 'Una charla de madrugada.', sonido: suenaQuieta({ loop: 'do' }) },
        { etiqueta: 'Con novenas', emociones: 'Cálido y con espacio', ejemplos: 'La misma charla, con la ventana abierta.', sonido: suenaQuieta({ loop: 'do', notas: novenas('do'), dentro: true }) },
      ],
    },

    {
      tipo: 'quieta',
      titulo: 'Tu loop, con su color',
      objetivo: {
        tipo: 'libre',
        instruccion: '¿**Una nota quieta**, o una por acorde?',
        tituloBien: 'Tu loop ya tiene color.',
        mensaje: 'Se queda guardado en este teléfono.',
      },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una nota que no se mueve',
      minutos: 20,
      objetivo: 'Ponerle color a un loop con una sola nota, y luego con una por acorde.',
      pasos: [
        'Abre tu loop con séptimas de la A3.1, o escribe **Cmaj7 – Am7 – Fmaj7 – G7**.',
        'Pasa las **fundamentales** al canal del bajo y quítalas del de los acordes.',
        'Quita también las **quintas**: quedan dos notas por acorde.',
        'En el **Piano roll**, prende **Snap to scale** con tu tonalidad.',
        'Arriba de todo, escribe **una sola nota** que dure los cuatro compases.',
        'Muévela por la escala hasta que **no roce** con ninguno.',
        '**Clona el patrón** y, en la copia, dale a cada acorde su propia nota.',
        'Compara los dos.',
      ],
      consejo: 'Si una te gusta aunque roce, **se queda**: la regla es para saber por qué suena así.',
      reflexion: '¿Te gustó más quieta o cambiando?',
    },
  ],
}
