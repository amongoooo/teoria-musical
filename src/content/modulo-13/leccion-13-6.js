// Lección 13.6 (se ve como P3.6) — LFO y matriz de modulación.
// Propuesta aprobada: https://claude.ai/artifact/EqW5wwjWRoSnSaN8EhXfuK («sí, como recomiendas»: primero la lección con el nivel 8 de
// Timbre y luego el LFO del Sintetizador). El LFO ya salió como efecto en la P2.11; aquí va dentro del sinte, nota por nota y a
// tempo. Cuentas y sonidos en theory/lfo.js. Trae «Una vuelta del LFO» (L26), «La onda del LFO» (S25), «Escribe el wobble» (S26) y
// «Los cables» (S27). Fuera: formas dibujadas a mano, un segundo LFO y la posición de la wavetable (P3.7).
import { conCamino } from '../../theory/mueve.js'
import { LEAD, conLfo, loopLfo, tiempoDe } from '../../theory/lfo.js'

const ver = (frase, tiempos = 4) => ({ tiempo: tiempoDe(frase), tiempos })
const suena = (onda, frase, etiqueta = 'Escuchar') => loopLfo(frase, onda, { etiqueta })

// Las formas: un LFO lento, para poder seguirlo.
const forma = (f, hz = 1.5) => conLfo({ forma: f, hz, filtro: 4.2, ver: ver('quieta') })
const [SENO, SIERRA, CUADRADA] = ['seno', 'sierra', 'cuadrada'].map((f) => forma(f))
const LENTO = forma('seno', 0.5)
const dibujo = (ondas, correcta) => ({ sonidos: [suena(ondas[correcta], 'quieta')], dibujos: ondas, correcta, onda: ondas[correcta] })

const T = tiempoDe('contar')
const porTiempo = (n) => conLfo({ hz: n / T, filtro: 4, ver: ver('contar') })
const vueltas = (n) => ({ sonidos: [suena(porTiempo(n), 'contar')], onda: porTiempo(n), opciones: ['Una', 'Dos', 'Tres', 'Cuatro'], ordenFijo: true, correcta: n - 1, pista: 'Cuenta los «wow» entre **pulso y pulso**.' })

const NOTAS = { hz: 1.1, filtro: 4 }

export default {
  id: '13.6',
  modulo: 13,
  titulo: 'LFO y matriz de modulación',
  subtitulo: 'Del wobble al vibrato, y quién mueve qué',
  minutos: 15,
  resumen: [
    'La envolvente mueve algo **una vez por nota**. El **LFO** lo mueve **sin parar**.',
    'Tiene **forma**, **velocidad** y **cantidad**. En el filtro es un **wobble**; en la altura, un **vibrato**.',
    '**A tempo** gira con el beat: 1/4 es una vuelta por tiempo, 1/8 son dos y 1/8 T son tres.',
    'Un vibrato que canta es **poquito** y **entra tarde**.',
    'La **matriz** es una lista de cables: **qué** mueve, **a dónde** va y **cuánto**.',
    'Pocos cables y con intención. Si algo suena raro, busca el que llega a la **altura**.',
  ],
  pasos: [
    // --- La mano que no se cansa ---
    {
      tipo: 'texto',
      titulo: 'Una vez o sin parar',
      parrafos: ['El mismo bajo, tres veces. Solo cambia **quién mueve el filtro**.'],
      sonidos: [
        suena(conLfo({ ver: ver('dos', 8) }, { corte: 700 }), 'dos', 'Quieto'),
        suena(conCamino({ a: 0.08, d: 0.7, s: 0, r: 0.1, cant: 4 }), 'dos', 'Con una envolvente'),
        suena(conLfo({ hz: 1.5, filtro: 4, ver: ver('dos', 8) }), 'dos', 'Con un LFO'),
      ],
      nota: 'La envolvente hace **un «wow» por nota**. El LFO no se detiene: **wow, wow, wow**.',
    },

    {
      tipo: 'lfo',
      titulo: 'Una vuelta del LFO',
      objetivo: {
        tipo: 'formas',
        instruccion: 'Sigue el punto de oro con el oído y **cambia la forma**.',
        lfo: { hz: 0.75, filtro: 4.2 },
        sonido: { corte: 260 },
        tituloBien: '¡Cuatro formas de moverse!',
        mensaje: 'El **seno** se mece, el **triángulo** sube y baja derechito, la **sierra** muerde y se va, y la **cuadrada** abre y cierra de golpe.',
      },
    },

    {
      tipo: 'lfo',
      titulo: 'Qué tan rápido y cuánto',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arrastra la cresta: de lado, la **velocidad**; hacia arriba, la **cantidad**.',
        lfo: { hz: 1.4, filtro: 1 },
        sonido: { corte: 260 },
        frase: 'larga',
        zonas: [
          { nombre: 'Respira', hz: [0.3, 0.8], cant: [1.5, 5] },
          { nombre: 'Habla', hz: [1.6, 4], cant: [3, 5] },
          { nombre: 'Tiembla', hz: [6, 12], cant: [1.5, 5] },
        ],
        tituloBien: '¡Ya lo dominas!',
        mensaje: 'La velocidad se cuenta en **vueltas por segundo** (Hz). Lento respira, a media marcha habla y muy rápido **tiembla**.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál es su forma?',
      rondas: [
        { pregunta: 'Cada dibujo es un **LFO** en el filtro. **¿Cuál suena?**', ...dibujo([SENO, SIERRA, CUADRADA], 2), opciones: ['Se mece', 'Muerde y se va', 'Abre y cierra de golpe'], explicacion: '**Cuadrada**: abierto o cerrado, sin nada en medio.', pista: '¿Se mueve **poco a poco** o **salta**?' },
        { pregunta: 'Otro. **¿Cuál es?**', ...dibujo([CUADRADA, SIERRA, SENO], 1), opciones: ['Abre y cierra de golpe', 'Muerde y se va', 'Se mece'], explicacion: '**Sierra**: se abre de golpe y se cierra despacio, como una mordida.', pista: '¿Cómo **empieza** cada vuelta? ¿Y cómo termina?' },
        { pregunta: 'El último. **¿Cuál es?**', ...dibujo([SENO, LENTO, SIERRA], 1), opciones: ['Se mece rápido', 'Se mece lento', 'Muerde y se va'], explicacion: 'Es el mismo **seno**, pero con **dos** vueltas en cuatro segundos.', pista: 'Cuenta cuántas veces se abre.' },
      ],
    },

    // --- A tempo ---
    {
      tipo: 'lfo',
      titulo: 'El wobble que se pelea con el beat',
      objetivo: {
        tipo: 'arreglar',
        falla: 'pelea',
        instruccion: 'Este wobble va por su cuenta. Préndele **A tempo** y busca **dos vueltas por tiempo**.',
        lfo: { hz: 2, filtro: 4.2, aTempo: false },
        sonido: { corte: 200 },
        frase: 'beat',
        mover: ['hz'],
        perillas: ['hz'],
        tempo: true,
        solucion: { hz: 2 / tiempoDe('beat'), aTempo: true },
        avisos: {
          suelto: ['Todavía va suelto.', 'Sin **A tempo**, tarde o temprano se separa del beat.'],
          pocas: ['Va con el beat, pero muy lento.', 'Entre línea y línea deben caber **dos** crestas.'],
          muchas: ['Va con el beat, pero muy rápido.', 'Entre línea y línea deben caber **dos** crestas.'],
        },
        tituloBien: '¡Ahora bailan juntos!',
        tituloMal: 'Era 1/8: dos vueltas por tiempo.',
        explicacion: 'A tempo, el LFO se mide en **figuras** y no en Hz. Si cambias el BPM de tu canción, **él también cambia**.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuántas vueltas por tiempo?',
      rondas: [
        { pregunta: 'El hi-hat marca el pulso. **¿Cuántas vueltas da en cada tiempo?**', ...vueltas(2), explicacion: '**Dos**: 1/8. Una con el pulso y otra a la mitad.' },
        { pregunta: 'Otro. **¿Cuántas?**', ...vueltas(1), explicacion: '**Una**: 1/4. Un «wow» en cada pulso.' },
        { pregunta: 'El último. **¿Cuántas?**', ...vueltas(3), explicacion: '**Tres**: 1/8 T, el **tresillo** de los hi-hats de la P1.3.' },
      ],
    },

    {
      tipo: 'wobble',
      titulo: 'Escribe el wobble',
      objetivo: {
        instruccion: 'Un compás, **una casilla por tiempo**. Escucha el original y escríbelo.',
        rondas: [
          { meta: [1, 1, 2, 4], explicacion: 'Empieza tranquilo y **se acelera** hacia el final: así empuja al siguiente compás.' },
          { meta: [2, 3, 1, 3], explicacion: 'Cambiar la figura en cada tiempo es lo que hace que un bajo de dubstep **parezca hablar**.' },
        ],
      },
    },

    // --- Un LFO que no se nota ---
    {
      tipo: 'lfo',
      titulo: 'El vibrato que suena a sirena',
      objetivo: {
        tipo: 'arreglar',
        falla: 'sirena',
        instruccion: 'Este lead suena a **sirena**. Que tiemble **poquito** y que **entre tarde**, como alguien cantando.',
        lfo: { hz: 5.4, altura: 3, entra: 0 },
        sonido: LEAD,
        frase: 'canta',
        mover: ['cant'],
        perillas: ['cant', 'entra'],
        solucion: { altura: 0.35, entra: 0.7 },
        avisos: {
          sirena: ['Todavía suena a sirena.', 'Tiembla demasiado: baja la cantidad a **menos de un semitono**.'],
          plano: ['Ahora casi no tiembla.', 'Te pasaste. Sube apenas la cantidad.'],
          pronto: ['Ya tiembla poquito.', 'Pero empieza desde el primer instante. Dale más **Entrada**.'],
          tarde: ['Llega demasiado tarde.', 'La nota se acaba antes. Baja la **Entrada**.'],
        },
        tituloBien: '¡Eso canta!',
        tituloMal: 'Unos 35 cents, y que entre a medio camino.',
        explicacion: 'Quien canta primero **atina a la nota** y luego la hace vibrar. Son **centésimas de semitono**, no semitonos.',
      },
    },

    {
      tipo: 'elegir',
      titulo: 'Por nota o por su cuenta',
      rondas: [
        {
          pregunta: 'Cuatro notas iguales. **¿El LFO vuelve a empezar en cada una?**',
          sonidos: [suena(conLfo({ ...NOTAS, porNota: false }), 'iguales')],
          opciones: ['Sí, empieza en cada nota', 'No, va por su cuenta'],
          correcta: 1,
          explicacion: 'Cada nota lo encuentra **en otro lugar**: unas salen brillantes y otras tapadas.',
        },
        {
          pregunta: 'Ahora estas. **¿Vuelve a empezar?**',
          sonidos: [suena(conLfo(NOTAS), 'iguales')],
          opciones: ['Sí, empieza en cada nota', 'No, va por su cuenta'],
          correcta: 0,
          explicacion: 'Las cuatro suenan **idénticas**. Parejo para un bajo; suelto, para algo que se sienta vivo.',
        },
      ],
    },

    // --- La matriz ---
    {
      tipo: 'cables',
      titulo: 'Los cables',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Conecta **lo que mueve** con **lo que se mueve**. Encuentra tres famosos.',
        zonas: [
          { nombre: 'Wobble', cable: 'lfo-filtro' },
          { nombre: 'Vibrato', cable: 'lfo-altura' },
          { nombre: 'Fuerte = brillante', cable: 'fuerza-filtro' },
        ],
        tituloBien: '¡Esa es la matriz de modulación!',
        mensaje: 'Nombre complicado para algo simple: una **lista de cables**. Cada uno dice **qué** mueve y **a dónde** va.',
      },
    },

    {
      tipo: 'cables',
      titulo: 'Toca fuerte, suena brillante',
      objetivo: {
        tipo: 'arreglar',
        instruccion: 'Hay notas fuertes y suaves, pero todas brillan igual. Que las **fuertes** suenen más **brillantes**.',
        rondas: [
          {
            cables: ['envolvente-volumen'],
            meta: ['envolvente-volumen', 'fuerza-filtro'],
            pista: 'Lo que mueve es **qué tan duro tocas**. Lo que se mueve es **el brillo**.',
            explicacion: 'Así se portan los instrumentos de verdad: un piano tocado duro no solo suena más fuerte, también **más brillante**.',
          },
        ],
      },
    },

    {
      tipo: 'cables',
      titulo: '¿Qué cable falta?',
      objetivo: {
        tipo: 'arreglar',
        comparar: true,
        instruccion: 'Compara el **Original** con **El tuyo** y pon el cable que falta.',
        rondas: [
          {
            cables: ['fuerza-volumen'],
            meta: ['fuerza-volumen', 'lfo-filtro'],
            pista: 'La nota no cambia. Escucha **el brillo**, y si se mueve una vez o sin parar.',
            explicacion: 'El brillo va y viene **sin parar** dentro de cada nota: es un LFO en el filtro.',
          },
          {
            cables: ['fuerza-filtro'],
            meta: ['fuerza-filtro', 'envolvente-altura'],
            pista: 'Escucha **cómo empieza** cada nota.',
            explicacion: 'Cada nota **llega desde arriba**, una sola vez: es una envolvente en la altura.',
          },
        ],
      },
    },

    {
      tipo: 'cables',
      titulo: 'Todo se mueve, nada se entiende',
      objetivo: {
        tipo: 'arreglar',
        notas: 'acorde',
        vibra: 1.6,
        instruccion: 'Este acorde marea. **Quita el cable** que lo desafina y deja los demás.',
        rondas: [
          {
            cables: ['envolvente-filtro', 'lfo-altura', 'fuerza-filtro', 'fuerza-volumen'],
            meta: ['envolvente-filtro', 'fuerza-filtro', 'fuerza-volumen'],
            pista: 'Si suena **desafinado**, algo está llegando a la **altura**.',
            explicacion: 'El brillo y el volumen aguantan mucho movimiento. La **altura** no: en un acorde, un poquito de más ya desafina.',
          },
        ],
      },
    },

    // --- En tu canción ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Rápido y cuadrado', emociones: 'Tensión, prisa, algo que ataca', ejemplos: 'Un drop, un verso con coraje', sonido: suena(conLfo({ forma: 'cuadrada', hz: 6, filtro: 4.2, ver: ver('dos', 8) }), 'dos') },
        { etiqueta: 'Lento y suave', emociones: 'Agua, sueño, alguien que respira', ejemplos: 'Una intro, un verso de madrugada', sonido: suena(conLfo({ hz: 0.375, filtro: 3.2, ver: ver('dos', 8) }, { corte: 300, reso: 0.15 }), 'dos') },
      ],
      nota: 'Es el **mismo bajo** con las mismas notas. Solo cambió cómo se mueve.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**En FL Studio**, en los ajustes del canal, cada pestaña trae su LFO junto a la envolvente: **Mod X** mueve el corte, **Pitch** la altura y **Volume** el volumen. Ahí **el cable ya está puesto**.',
        'Trae seno, triángulo y cuadrada; **no trae sierra**. Clic derecho en **Speed** › **Set** para ponerlo a tempo, y **Global** para que vaya por su cuenta.',
        '**En Serum 2** los cables los pones tú, y quedan anotados en su **matriz**.',
      ],
      nota: 'Tu LFO **a tempo** sigue a la canción: si cambias el BPM, no hay que tocar nada.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un wobble y un lead que canta',
      minutos: 15,
      objetivo: 'Usar el mismo LFO para dos trabajos: uno que se note mucho y otro que casi no.',
      pasos: [
        'Escribe un bajo de **4 compases** con **notas largas** en **3x Osc**.',
        'En los ajustes del canal, **cierra el filtro** y sube el **AMT** del LFO de **Mod X**. Clic derecho en **Speed** › **Set** para ponerlo a tempo.',
        'Prende y apaga **Global** y oye qué cambia en cada nota.',
        'En otro **3x Osc**, haz un lead con el LFO de **Pitch** muy poquito. Usa **Delay** y **ATT** para que entre tarde.',
        'Haz el mismo wobble en **Serum 2** y escribe en qué momento de tu canción lo pondrías.',
      ],
      consejo: 'Si el lead suena a sirena, casi siempre es **demasiada cantidad**.',
      reflexion: '¿Qué parte de tu canción necesita moverse y cuál necesita quedarse quieta?',
    },
  ],
}
