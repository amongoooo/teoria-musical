// Lección 7.1 (se ve como A3.1) — Acordes de séptima. Abre Armonía 3.
// Propuesta aprobada: https://claude.ai/artifact/7A6MWALutG5gULVfjmojHZ (todo como se recomendó). Trae «La torre» (P11, paso `torre`) y «Vístelo» (R13, paso `vistelo`).
// La A2.5 ya enseñó maj7, m7 y 7: aquí se repasan y se suman m7♭5 y °7, cuál le toca a cada grado y cuándo quitarla.
// Los cinco tipos: https://viva.pressbooks.pub/openmusictheory/chapter/seventh-chords/ · El truco del bajo y quitar la 5.ª: …/chapter/jazz-voicings/
// «Al menos tres con séptima» y las palabras de cómo se siente cada una son nuestras.
import { acordeDeGrado, arpegioYAcorde, triada } from '../../theory/acordes.js'
import { LOOPS, suenaViste } from '../../theory/septimas.js'

/** Un acorde nota por nota y luego junto. */
const septima = (raiz, tipo) => ({ etiqueta: 'Escuchar', notas: arpegioYAcorde(triada(raiz, tipo)), intervalo: 0.4, duracion: 1.2 })
/** El de cada grado de Do, junto. */
const grado = (rn) => ({ etiqueta: 'Escuchar', notas: [acordeDeGrado('C4', rn).notas], duracion: 1.6 })
/** Acordes seguidos, ya con su bajo. */
const seguidos = (...notas) => ({ etiqueta: 'Escuchar', notas, intervalo: 1.1, duracion: 1.05 })
/** Primero la tríada sola; luego, con el bajo. */
const conBajo = (triadaSola, bajo) => ({ etiqueta: 'Escuchar', notas: [triadaSola, [bajo, ...triadaSola]], intervalo: 1, duracion: 1 })
const par = (rotulo, notas, bajo, nombre, detalle) => ({ rotulo, sonido: conBajo(notas, bajo), nombre, detalle })

const LLEGADAS = ['A un acorde mayor', 'A un acorde menor']
const llega = (tonalidad, notas, correcta, explicacion) => ({
  pregunta: `Todavía no llega. **¿A dónde va?**${tonalidad}`,
  sonidos: [seguidos(...notas)],
  opciones: LLEGADAS,
  ordenFijo: true,
  correcta,
  explicacion,
})

const SIN = [12, 12, 12, 12]

export default {
  id: '7.1',
  modulo: 7,
  titulo: 'Acordes de séptima',
  subtitulo: 'Cuál le toca a cada acorde, y cuándo quitarla',
  minutos: 17,
  resumen: [
    'Los cinco más comunes: **maj7**, **7**, **m7**, **m7♭5** y **°7**.',
    'La escala decide: I y IV, **maj7**; ii, iii y vi, **m7**; V, **7**; vii, **m7♭5**.',
    'En la escala mayor solo el **V** lleva un 7 a secas: por eso se siente que quiere irse.',
    'Truco: una tríada con **otro bajo**. Em con Do abajo es Cmaj7.',
    'Si suena apretado, quita la **5.ª**, no la 7.ª.',
    'Si la 7.ª queda a **medio tono** de lo que se canta, quítala.',
  ],
  pasos: [
    // --- Una nota lo cambia ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál quiere moverse?',
      intro: 'Entre los dos cambia **una sola nota**, medio tono.',
      rondas: [
        {
          pregunta: '¿Cuál suena a que **falta algo después**?',
          sonidos: [septima('C4', 'dom7'), septima('C4', 'maj7')],
          mezclar: true,
          correcta: 0,
          piano: { de: { acorde: 'C4', tipo: 'maj7' }, a: { acorde: 'C4', tipo: 'dom7' } },
          explicacion: '**C7** quiere irse; **Cmaj7** se queda flotando. Si contra Si♭: medio tono.',
        },
      ],
    },

    {
      tipo: 'torre',
      titulo: 'La torre',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Encuentra los **cinco** acordes.',
        desde: { ter: 4, qui: 7, sep: 12 },
        tituloBien: 'Ya tienes los cinco.',
        mensaje: 'Del más suave al más oscuro, solo se movieron **tres notas**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Los cinco, juntos',
      parrafos: ['Tres ya los conoces de la A2.5. **Los dos últimos son nuevos.**'],
      fichas: {
        nombre: 'Acorde',
        dato: 'Se escribe',
        filas: [
          { nombre: 'Séptima mayor', texto: 'Suave, soñador.', dato: 'Cmaj7', sonido: septima('C4', 'maj7') },
          { nombre: 'De dominante', texto: 'Tenso: quiere irse.', dato: 'C7', sonido: septima('C4', 'dom7') },
          { nombre: 'Menor séptima', texto: 'Menor, pero tranquilo.', dato: 'Cm7', sonido: septima('C4', 'm7') },
          { nombre: 'Semidisminuido', texto: 'Oscuro, a medio camino.', dato: 'Cm7♭5', sonido: septima('C4', 'semidis') },
          { nombre: 'Disminuido con séptima', texto: 'Suspenso puro.', dato: 'C°7', sonido: septima('C4', 'dis7') },
        ],
      },
    },

    {
      tipo: 'torre',
      titulo: 'Arma lo que oyes',
      objetivo: {
        tipo: 'oido',
        rondas: [
          {
            idea: 'Solo cambió **la de arriba**.',
            desde: { ter: 4, qui: 7, sep: 12 },
            es: { ter: 4, qui: 7, sep: 11 },
            bien: '¡Cmaj7!',
            explicacion: 'Mayor, con la séptima **pegada a la octava**.',
          },
          {
            idea: 'Ahora cambiaron **dos**.',
            desde: { ter: 4, qui: 7, sep: 12 },
            es: { ter: 3, qui: 7, sep: 10 },
            bien: '¡Cm7!',
            explicacion: 'Bajaron **la tercera y la séptima**.',
          },
          {
            idea: 'De Cm7 a este, se movió **una sola**.',
            desde: { ter: 3, qui: 7, sep: 10 },
            es: { ter: 3, qui: 6, sep: 10 },
            bien: '¡Cm7♭5!',
            explicacion: 'Un Cm7 con **la quinta** medio tono abajo.',
          },
        ],
      },
    },

    // --- La escala decide ---
    {
      tipo: 'texto',
      titulo: 'A cada grado, la suya',
      parrafos: ['Con las notas de la escala mayor, la séptima **ya está decidida**. Vale en las doce tonalidades.'],
      fichas: {
        nombre: 'Grado',
        dato: 'En Do',
        filas: [
          { nombre: 'I y IV · maj7', texto: 'Suaves.', dato: 'Cmaj7', sonido: grado('Imaj7') },
          { nombre: 'ii, iii y vi · m7', texto: 'Tranquilos.', dato: 'Dm7', sonido: grado('ii7') },
          { nombre: 'V · 7', texto: 'El único así, y el que empuja.', dato: 'G7', sonido: grado('V7') },
          { nombre: 'vii · m7♭5', texto: 'El único oscuro.', dato: 'Bm7♭5', sonido: grado('viiø7') },
        ],
      },
      nota: 'El m7♭5 también se escribe con **ø7**: Bø7, viiø7.',
    },

    {
      tipo: 'tocar',
      titulo: 'Constrúyelas',
      pista: 'Nota sí, nota no por la escala, **cuatro veces**. Sol mayor lleva Fa♯.',
      objetivo: {
        tipo: 'acorde',
        rondas: [
          { romano: 'IVmaj7', tonalidad: 'C4', mensaje: '**Fmaj7**: Fa · La · Do · Mi. El otro maj7 de Do mayor.' },
          { romano: 'vi7', tonalidad: 'G3', mensaje: '**Em7**: Mi · Sol · Si · Re.' },
          { romano: 'viiø7', tonalidad: 'C4', mensaje: '**Bm7♭5**: Si · Re · Fa · La. Todo con teclas blancas.' },
        ],
      },
      piano: { startOctave: 4, octaves: 2 },
    },

    {
      tipo: 'vistelo',
      titulo: '¿Quién la lleva?',
      objetivo: {
        tipo: 'oido',
        rondas: [
          {
            idea: '**Dos** de estos acordes llevan séptima.',
            loop: 'do',
            desde: SIN,
            es: [11, 12, 11, 12],
            pista: 'Los que la llevan suenan **más suaves**.',
            bien: 'El I y el IV.',
            explicacion: '**Cmaj7** y **Fmaj7**. Un loop no necesita séptima en todos.',
          },
          {
            idea: 'En Sol. Otra vez **dos**.',
            loop: 'sol',
            desde: SIN,
            es: [12, 10, 12, 10],
            pista: 'Fíjate en el **menor** y en el que **vuelve a empezar**.',
            bien: 'El vi y el V.',
            explicacion: '**Em7** y **D7**: uno descansa y el otro empuja de regreso a G.',
          },
        ],
      },
    },

    {
      tipo: 'vistelo',
      titulo: 'Se salieron',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Está en **Do mayor**, y algo no cuadra.',
            loop: 'do',
            desde: [11, 10, 10, 11],
            sol: [11, 10, 11, 10],
            bien: 'Todo en Do mayor.',
            explicacion: 'Con ♭7, F traía un **Mi♭**; con 7.ª mayor, G traía un **Fa♯**.',
          },
          {
            idea: 'Ahora en **Sol mayor**.',
            loop: 'sol',
            desde: [10, 10, 11, 11],
            sol: [11, 10, 11, 10],
            bien: 'Todo en Sol mayor.',
            explicacion: 'El I lleva **maj7** y el V, **7**. Sus lugares estaban cambiados.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿A dónde va a llegar?',
      intro: 'El primer acorde ya lo dice.',
      rondas: [
        llega('', [['D3', 'C4', 'F4', 'A4'], ['G2', 'B3', 'F4', 'G4']], 0, '**Dm7 – G7** va a **C**. Con m7 en el ii, te espera uno mayor.'),
        llega('', [['D3', 'C4', 'F4', 'Ab4'], ['G2', 'B3', 'F4', 'G4']], 1, '**Dm7♭5 – G7** va a **Cm**. El La♭ ya es de Do menor.'),
        llega(' En Sol.', [['A2', 'G3', 'C4', 'Eb4'], ['D3', 'F#3', 'C4', 'D4']], 1, '**Am7♭5 – D7** va a **Gm**. El m7♭5 es el ii de las tonalidades menores.'),
      ],
    },

    // --- Cuatro notas en un beat ---
    {
      tipo: 'texto',
      titulo: 'El truco del bajo',
      parrafos: ['¿Cuatro notas son muchas? Toca una **tríada** y deja que el bajo ponga la otra.'],
      fichas: {
        nombre: 'Tocas',
        dato: 'Suena',
        filas: [
          { nombre: 'Em con Do abajo', texto: 'Do · Mi · Sol · Si.', dato: 'Cmaj7', sonido: conBajo(['E4', 'G4', 'B4'], 'C3') },
          { nombre: 'C con La abajo', texto: 'La · Do · Mi · Sol.', dato: 'Am7', sonido: conBajo(['C4', 'E4', 'G4'], 'A2') },
        ],
      },
      nota: 'La tríada empieza **una tercera arriba** del bajo.',
    },

    {
      tipo: 'emparejar',
      titulo: 'Emparéjalos',
      rondas: [
        {
          pregunta: 'Tríada y bajo: ¿qué acorde es?',
          parejas: [
            par('Em/Do', ['E4', 'G4', 'B4'], 'C3', 'Cmaj7', 'Do · Mi · Sol · Si'),
            par('C/La', ['C4', 'E4', 'G4'], 'A2', 'Am7', 'La · Do · Mi · Sol'),
            par('B°/Sol', ['B3', 'D4', 'F4'], 'G2', 'G7', 'Sol · Si · Re · Fa'),
          ],
          explicacion: 'El **bajo** le da el nombre; la tríada, el color.',
        },
        {
          pregunta: 'Otras tres.',
          parejas: [
            par('Am/Fa', ['A3', 'C4', 'E4'], 'F2', 'Fmaj7', 'Fa · La · Do · Mi'),
            par('F/Re', ['F4', 'A4', 'C5'], 'D3', 'Dm7', 'Re · Fa · La · Do'),
            par('Dm/Si', ['D4', 'F4', 'A4'], 'B2', 'Bm7♭5', 'Si · Re · Fa · La'),
          ],
          explicacion: 'Con las tríadas que ya sabes tocar salen **todas las séptimas** de la escala.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: 'Quítale una',
      intro: 'Suena completo y luego **sin una nota**.',
      rondas: [
        {
          pregunta: '¿Cuál **sigue siendo Cmaj7**?',
          sonidos: [seguidos(['C3', 'E4', 'G4', 'B4'], ['C3', 'E4', 'B4']), seguidos(['C3', 'E4', 'G4', 'B4'], ['C3', 'E4', 'G4'])],
          mezclar: true,
          correcta: 0,
          explicacion: 'Sin la **5.ª** (Sol) casi ni se nota. Sin la 7.ª (Si) ya es un C cualquiera.',
        },
        {
          pregunta: '¿Cuál **sigue empujando** como G7?',
          sonidos: [seguidos(['G2', 'B3', 'D4', 'F4'], ['G2', 'B3', 'F4']), seguidos(['G2', 'B3', 'D4', 'F4'], ['G2', 'B3', 'D4'])],
          mezclar: true,
          correcta: 0,
          explicacion: 'La **3.ª y la 7.ª** (Si y Fa) traen la tensión. La 5.ª es la primera que se va.',
        },
      ],
    },

    {
      tipo: 'vistelo',
      titulo: 'Deja cantar',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Una séptima **le estorba a la melodía**.',
            loop: 'do',
            mel: ['C5', 'E5', 'C5', 'D5'],
            desde: [11, 10, 11, 10],
            sol: [12, 10, 11, 10],
            bien: 'Ahora se oye la melodía.',
            explicacion: 'Se canta **Do** y el acorde traía **Si**: medio tono. Sobre F no pasa nada: su séptima es Mi.',
          },
          {
            idea: 'En Sol, con otra melodía.',
            loop: 'sol',
            mel: ['D5', 'B4', 'C5', 'A4'],
            desde: [11, 10, 11, 10],
            sol: [11, 10, 12, 10],
            bien: 'Ahora se oye la melodía.',
            explicacion: 'Se canta **Do** sobre Cmaj7: choca con su Si. Pasa siempre que la melodía canta **la fundamental** de un maj7.',
          },
        ],
      },
    },

    // --- Tu loop ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      intro: 'El mismo loop. Solo se mueve la nota de arriba.',
      lados: [
        { etiqueta: 'Sin séptimas', emociones: 'Claro, directo', ejemplos: 'Un coro para gritar.', sonido: suenaViste('do', SIN) },
        { etiqueta: 'Con séptimas', emociones: 'Cálido, nocturno', ejemplos: 'Lo-fi, R&B, una charla de madrugada.', sonido: suenaViste('do', LOOPS.do.suyas) },
      ],
    },

    {
      tipo: 'vistelo',
      titulo: 'Vístelo a tu gusto',
      objetivo: {
        tipo: 'libre',
        instruccion: '¿Cuáles llevan **séptima**?',
        tituloBien: 'Tu loop está vestido.',
        mensaje: 'Se queda guardado en este teléfono.',
      },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu loop, antes y después',
      minutos: 20,
      objetivo: 'Ponerle séptimas a un loop tuyo y decidir cuáles se quedan.',
      pasos: [
        'Abre un loop tuyo de **cuatro acordes**, o escribe C – Am – F – G.',
        'En el **Piano roll**, prende **Snap to scale** con tu tonalidad.',
        '**Clona el patrón**: uno se queda como estaba.',
        'En la copia, súmale a cada acorde **su séptima**: dos notas de la escala más arriba de la 5.ª.',
        'Si alguno suena apretado, **quítale la 5.ª**.',
        'Pon el **bajo** en otro canal, con la fundamental de cada acorde.',
        'Toca tu melodía encima y **quita la séptima** donde le estorbe.',
        'Compara los dos patrones.',
      ],
      consejo: 'No tienen que llevarla los cuatro. A veces con **una** basta.',
      reflexion: '¿Cuál séptima cambió más tu loop?',
    },
  ],
}
