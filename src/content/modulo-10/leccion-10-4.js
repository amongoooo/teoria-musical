// Lección 10.4 (se ve como P5.4) — Sonido y emoción.
// Propuesta aprobada: https://claude.ai/artifact/JSgekVk5isu5rQ3DzjPptN (todo como se recomendó). Una frase de cuatro compases (theory/clima.js) que cambia
// de tempo, modo, altura, brillo, toque y fuerza sin cambiar de melodía. Trae «El clima» (S66) y «Los seis» (S67). La app revisa lo que SUENA; lo que
// se siente se pregunta y nunca se califica. Los sonidos sueltos son los de la P3.13 (theory/preset.js).
import { SEIS, ajuste, cambiaUna, conClima, enRaya } from '../../theory/clima.js'
import { cartas, oirSonido, pareja, sonidoDe } from '../../theory/preset.js'

/** La frase antes y después de cambiar una sola cosa. */
const cambio = (que, { pasos = 16, ...otra } = {}) => conClima(cambiaUna(que, 1, otra), { pasos })
const queCambio = (que, otra, resto) => ({
  pregunta: resto.pregunta ?? 'La misma melodía, dos veces. **¿Qué cambió?**',
  sonidos: [{ ...cambio(que, otra), etiqueta: 'Escuchar' }],
  mezcla: { clima: enRaya(que, cambiaUna(que, 1, otra)) },
  ...resto,
})

// ——— Un acorde, cuatro sonidos ———
const LAm = ['A3', 'C4', 'E4']
const PAD = sonidoDe(cartas('sierra lento oscuro quieto'))
const CAMPANA = sonidoDe(cartas('campana golpe claro quieto'))
const SUCIA = sonidoDe(cartas('sierra sostiene claro quieto'), { toque: { sucio: 0.8 } })
const PLUCK = sonidoDe(cartas('cuadrada golpe medio quieto'))
const unAcorde = (s, nivel = 1) => ({
  groove: [{ nota: LAm, inicio: 0, duracion: 12, velocity: 0.8, inst: 'onda', onda: { ...pareja(s), nivel } }],
  tiempos: 4,
  porTiempo: 4,
  bpm: 100,
  compases: 1,
})
const escena = (s, frase, opciones) => oirSonido(s, frase, opciones)

const nombreSeis = Object.fromEntries(SEIS.map((s) => [s.id, s.nombre]))
const fila = (id, texto, otra) => ({ nombre: nombreSeis[id], texto, sonido: cambio(id, { pasos: 8, ...otra }) })
const PALABRAS = ['Triste', 'Tranquila', 'Tensa', 'Alegre', 'Con fuerza', 'Nostálgica']

export default {
  id: '10.4',
  modulo: 10,
  titulo: 'Sonido y emoción',
  subtitulo: 'La misma melodía, otra historia',
  minutos: 17,
  resumen: [
    'Seis cosas cambian lo que se siente **sin cambiar la melodía**: tempo, modo, altura, brillo, toque y fuerza.',
    'Tempo, toque y fuerza **agitan o aquietan**. Modo, altura y brillo **aclaran u oscurecen**.',
    'Mueve primero **tempo y modo**: son los que más pesan.',
    'Puedes mezclar dos emociones: **rápida pero en menor** se baila y duele.',
    'Lo que suena no siempre es **lo que sientes**. Pregúntale a alguien más.',
  ],
  pasos: [
    // --- El clima ---
    {
      tipo: 'siente',
      titulo: 'La misma melodía',
      lados: [
        { etiqueta: 'Rápida y corta', emociones: 'Dan ganas de moverse', ejemplos: 'Una fiesta en el patio', sonido: conClima(ajuste(1, 1, 0, 1, 1, 0)) },
        { etiqueta: 'Lenta y larga', emociones: 'Dan ganas de quedarse', ejemplos: 'El mismo patio, cuando ya se fueron todos', sonido: conClima(ajuste(-1, 1, 0, -1, -1, 0)) },
      ],
      nota: 'Las dos están **en mayor** y tienen las mismas notas. Cambió **cómo se tocan**.',
    },

    {
      tipo: 'clima',
      titulo: 'El clima',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Lleva el punto a **las cuatro esquinas**.',
        dice: ['Rápida, fuerte, grave y en menor.', 'Rápida, corta, brillante y en mayor.', 'Lenta, larga, tapada y en menor.', 'Lenta y suave, pero en mayor.'],
        tituloBien: 'Una melodía, cuatro climas.',
        mensaje: 'Es la misma melodía en las cuatro. **Solo cambió cómo se toca.**',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Seis cosas',
      parrafos: ['Cada una suena dos veces: **antes y después** de cambiar solo eso.'],
      fichas: {
        nombre: 'Qué cambia',
        filas: [
          fila('tempo', 'De lento a rápido'),
          fila('modo', 'De mayor a menor', { sube: false }),
          fila('altura', 'Una octava más arriba'),
          fila('brillo', 'De tapado a abierto'),
          fila('toque', 'De notas largas a cortas'),
          fila('fuerza', 'De suave a fuerte'),
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le cambiaron?',
      rondas: [
        queCambio('modo', { sube: false }, { opciones: ['El modo', 'El tempo', 'La altura', 'El toque'], correcta: 0, explicacion: 'Pasó de **mayor a menor**. El paso, la fuerza y el toque siguen igual.' }),
        queCambio('toque', { modo: -1 }, { opciones: ['El toque', 'El tempo', 'La fuerza', 'El modo'], correcta: 0, explicacion: 'Las notas se hicieron **cortas**. El pulso sigue igual, aunque parezca ir más rápido.' }),
        queCambio('brillo', {}, { opciones: ['El brillo', 'La fuerza', 'La altura', 'El toque'], correcta: 0, explicacion: 'Se **abrió**. Parece más fuerte, pero la batería te avisa: su golpe **no subió**.' }),
      ],
    },

    {
      tipo: 'clima',
      titulo: 'El clima, de oído',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: '**¿Dónde está la original?**', es: [-0.7, -0.7], bien: '¡Ahí está! Quieta y oscura.', explicacion: 'Iba **lenta** y **en menor**: abajo a la izquierda.' },
          { idea: 'Esta **no está en una esquina**.', es: [-0.6, 0.35], bien: '¡Ahí está! En menor, pero con ganas de moverse.', explicacion: 'Está **en menor**, pero va a **paso ligero**: a la izquierda, arriba de la mitad.' },
        ],
      },
    },

    // --- Las seis, una por una ---
    {
      tipo: 'seis',
      titulo: 'Con pocos cambios',
      objetivo: {
        tipo: 'llegar',
        rondas: [
          { idea: 'De fiesta **a nostalgia**', reto: 'nostalgia', bien: '¡Eso! Tempo y modo son los que más mueven.', explicacion: '**Lenta y en menor.** Los otros cuatro ayudan, pero no alcanzan.' },
          { idea: 'Que suene **más íntima**. La voz ya está grabada: el tempo no se toca.', reto: 'intima', bien: '¡Eso! Se acercó a ti sin cambiar de tempo.', explicacion: '**Suave, larga y tapada**: como alguien que te habla de cerca.' },
        ],
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Agita o aclara?',
      ayuda: 'Escucha un cambio y toca su caja',
      rondas: [
        {
          pregunta: 'Cada una suena dos veces. **¿Qué se movió?**',
          cajas: [
            { id: 'energia', nombre: 'La energía' },
            { id: 'luz', nombre: 'La luz' },
          ],
          fichas: SEIS.map(({ id, mueve }) => ({ sonido: cambio(id, { pasos: 8, sube: id !== 'modo' }), caja: mueve })),
          explicacion: 'Tempo, toque y fuerza mueven **la energía**. Modo, altura y brillo, **la luz**. En la vida real todo influye un poco en todo.',
        },
      ],
    },

    // --- El sonido también cuenta ---
    {
      tipo: 'texto',
      titulo: 'El mismo acorde',
      parrafos: ['Es **La menor** las cuatro veces. El sonido que eliges **también cuenta la historia**.'],
      fichas: {
        nombre: 'Con qué suena',
        filas: [
          { nombre: 'Un pad', texto: 'Entra despacio: hay espacio', sonido: unAcorde(PAD) },
          { nombre: 'Una campana', texto: 'Se apaga: algo que ya pasó', sonido: unAcorde(CAMPANA, 1.4) },
          { nombre: 'Una sierra sucia', texto: 'Raspa: tensión', sonido: unAcorde(SUCIA, 0.8) },
          { nombre: 'Un pluck', texto: 'Brinca y se va: ligereza', sonido: unAcorde(PLUCK, 1.4) },
        ],
      },
    },

    {
      tipo: 'emparejar',
      titulo: '¿Qué escena es?',
      rondas: [
        {
          pregunta: 'Cuatro sonidos y cuatro escenas',
          parejas: [
            { sonido: escena({ ...PAD, espacio: { reverb: 0.5, eco: 0 } }, 'acordes'), nombre: 'Un cuarto, a solas' },
            { sonido: escena(sonidoDe(cartas('sierra golpe medio quieto'), { toque: { sucio: 0.5 } }), 'rapida', { beat: true }), nombre: 'Una persecución' },
            { sonido: escena(sonidoDe(cartas('campana golpe claro tiembla')), 'aguda'), nombre: 'Un juguete viejo' },
            { sonido: escena(sonidoDe(cartas('sierra sostiene claro quieto'), { espacio: { reverb: 0.7, eco: 0 } }), 'acordes', { beat: true }), nombre: 'Un estadio' },
          ],
          explicacion: 'Lento y oscuro **se encierra**; rápido y sucio **corre**; agudo y tembloroso **se ve chiquito y viejo**; abierto y con mucha reverb **es enorme**.',
        },
      ],
    },

    // --- Dos emociones a la vez ---
    {
      tipo: 'siente',
      titulo: 'Se baila y duele',
      lados: [
        { etiqueta: 'Rápida y en mayor', emociones: 'Fiesta', ejemplos: 'Todos cantando', sonido: conClima(ajuste(1, 1, 0, 0, 1, 0)) },
        { etiqueta: 'Rápida y en menor', emociones: 'Se baila, pero algo duele', ejemplos: 'Bailar para no pensar', sonido: conClima(ajuste(1, -1, 0, 0, 1, 0)) },
      ],
      nota: 'Mayor alegre y menor triste es **costumbre**, no ley. Mucha música urbana y electrónica vive en la segunda.',
    },

    {
      tipo: 'seis',
      titulo: 'Mézclalas a propósito',
      objetivo: {
        tipo: 'llegar',
        rondas: [
          { idea: 'Que **se baile**, pero que siga doliendo', reto: 'duele', bien: '¡Eso! El cuerpo baila y la melodía sigue triste.', explicacion: '**Rápida y corta, pero en menor.** Dos emociones a la vez.' },
          { idea: '**Tierna**, pero con fuerza: la batería pega y así se queda', reto: 'tierna', bien: '¡Eso! Pega fuerte y aun así abraza.', explicacion: '**Lenta, larga y en mayor**: la fuerza deja de sonar a amenaza.' },
        ],
      },
    },

    // --- La tuya ---
    {
      tipo: 'clima',
      titulo: 'Lo que suena y lo que sientes',
      objetivo: {
        tipo: 'palabra',
        instruccion: 'Óyela y elige **dos palabras**.',
        sonido: conClima(ajuste(-1, -1, 0, -1, -1, -1), { pasos: 32, etiqueta: 'Escuchar' }),
        opciones: PALABRAS,
        mensaje: 'Aquí no hay respuesta correcta. Una canción triste puede **acompañarte** en vez de entristecerte.',
      },
    },

    {
      tipo: 'seis',
      titulo: 'Tu emoción',
      objetivo: {
        tipo: 'libre',
        instruccion: '¿Qué quieres que se sienta? **Escríbelo y búscalo.**',
        desde: ajuste(0, 1, 0, 0, 0, 0),
        tituloBien: 'Esa es tu emoción.',
        mensaje: 'Se queda en tu dispositivo: te va a servir en **el reto** y en la última lección.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'En tu proyecto',
      parrafos: [
        '**Tempo**: arriba, en la barra. **Modo** y **altura**: en el Piano roll. **Toque**: lo que dura cada nota.',
        '**Brillo**: el filtro de tu sonido. **Fuerza**: la velocity y el volumen de cada canal.',
        'Mueve primero **el tempo**. Los audios y las voces ya grabadas **no siempre lo siguen bien**: mejor decidirlo antes de grabar.',
      ],
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: la misma canción, otra emoción',
      minutos: 30,
      objetivo: 'Cambiar lo que se siente con solo dos cambios.',
      pasos: [
        'Abre los **ocho compases** del reto de la P5.3 y guárdalos **con otro nombre**.',
        'Escribe **una palabra**: lo que quieres que se sienta.',
        'Haz solo **dos cambios** de los seis.',
        '**Tempo**: arriba, en la barra. **Altura**: selecciona las notas y presiona **Ctrl + ↑** o **Ctrl + ↓**.',
        '**Modo**: en el Piano roll, clic derecho en **Snap to scale** y elige la escala. Luego mueve todas las notas **un semitono arriba y otro abajo**: caen en la escala nueva.',
        'Expórtalo.',
        'Ponle las dos versiones a alguien **sin decirle nada** y pídele **una palabra para cada una**.',
        'Anota si coincidió con la tuya.',
      ],
      consejo: 'Si no coincidió, no está mal: ya sabes **qué oye otra persona** en tu canción.',
      reflexion: '¿Qué palabra dijo la otra persona?',
    },
  ],
}
