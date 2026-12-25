// Lección 13.10 (se ve como P3.10) — Diseña tu pad y tu lead.
// Propuesta aprobada: https://claude.ai/artifact/NQQ8HfKQCA5FGmSMaTacCg («si adelante», todo como se recomendó: primero la lección con el
// nivel 12 de Timbre y luego «Dedo», «Lados» y «Acompaña» en el Sintetizador). Cuentas y sonidos en theory/duo.js. Trae «Fondo y frente»
// (S35), «Cómo se canta» (S36) y «El dedo que canta» (S37). Fuera: reverb y delay (P2.7 y P2.8), sidechain (P2.10) y arpegiadores.
import { LEAD_DUO, LINEA_DUO, MODOS_DUO, PAD, PAD_LFO, conPad, dosAcordes, loopCanto, loopDuo, ondasCanto } from '../../theory/duo.js'

const juntos = (pad, lead, etiqueta = 'Escuchar') => loopDuo(conPad({ ...PAD, ...pad }), ondasCanto(LINEA_DUO, MODOS_DUO, { ...LEAD_DUO, ...lead }), { etiqueta })

const MANERA = ['Va recto', 'Se desliza', 'Tiembla', 'Las dos cosas']
/** La misma línea, tocada de una sola manera. */
const linea = (modo) => {
  const modos = [modo & 2, modo, modo, modo]
  const sonido = loopCanto('cuatro', modos, { etiqueta: 'Escuchar' })
  return { sonidos: [sonido], opciones: MANERA, ordenFijo: true, correcta: modo, onda: sonido.onda }
}

const COMPAS = 2.4 // segundos

export default {
  id: '13.10',
  modulo: 13,
  titulo: 'Diseña tu pad y tu lead',
  subtitulo: 'El fondo que llena y el frente que canta',
  minutos: 16,
  resumen: [
    'El **pad** es el fondo: llena sin pedir atención. El **lead** es el frente: el que canta. Pueden salir de la **misma onda**.',
    'Un acorde se **funde** en otro si entra y se va despacio. Con demasiado release se hace **lodo**.',
    'Las notas que dos acordes **comparten** se pueden dejar ligadas: solo cambia un color.',
    'Un lead se toca como se canta: se **desliza** a veces y **tiembla** solo en las notas largas.',
    'Si el lead se pierde, **cierra el pad** antes de subirle el volumen.',
  ],
  pasos: [
    {
      tipo: 'duo',
      titulo: 'Fondo y frente',
      objetivo: {
        tipo: 'papeles',
        instruccion: 'La **misma sierra** con dos papeles. Calla uno y luego el otro.',
        tituloBien: '¡Se necesitan!',
        mensaje: 'Sin **pad** queda vacío. Sin **lead** no hay a quién seguir.',
      },
    },

    // --- El pad ---
    {
      tipo: 'duo',
      titulo: 'Que un acorde se funda en otro',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arrastra **Entra** y **Se va**. En oro, donde los dos acordes suenan a la vez.',
        pad: { a: 0.2, r: 0.55 },
        zonas: [{ nombre: 'Escalones' }, { nombre: 'Fundido' }, { nombre: 'Lodo' }],
        tituloBien: '¡Se pasan la estafeta!',
        mensaje: 'Uno se va **mientras** el otro entra. Sin encimarse se nota el escalón; si se enciman de más, chocan.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'La nota que se queda',
      parrafos: ['La menor y Fa **comparten** La y Do. Puedes volver a tocarlas o dejarlas **ligadas**.'],
      sonidos: [dosAcordes(false, 'Tocadas otra vez'), dosAcordes(true, 'Ligadas')],
      nota: 'En el primero todo el pad da un paso. En el segundo solo cambia **un color**: Mi pasa a Fa.',
    },

    {
      tipo: 'capas',
      titulo: 'Tres capas',
      objetivo: {
        tipo: 'mezclar',
        instruccion: 'Suma el **coro** y luego el **brillo**, bajitos: que ninguno se oiga solo.',
        capas: [
          { nombre: 'Cuerpo', detalle: 'La sierra', forma: 'sierra', voces: 3, sep: 18, lado: 0.8, nivel: 0.8 },
          { nombre: 'Coro', detalle: 'La tabla Voz', tabla: { hojas: 'voz', pos: 0.5, mueve: null, saltos: false }, nivel: 0 },
          { nombre: 'Brillo', detalle: 'Una octava arriba', forma: 'sierra', octava: 1, nivel: 0 },
        ],
        zonas: [
          { nombre: 'Con coro', con: [1] },
          { nombre: 'Con brillo', con: [2] },
          { nombre: 'Las tres', con: [1, 2] },
        ],
        tituloBien: '¡Un solo sonido!',
        mensaje: 'Si las tres se funden, nadie las cuenta. Quita una y **la extrañas**.',
      },
    },

    {
      tipo: 'lfo',
      titulo: 'Que respire',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un LFO **lentísimo** abre y cierra el pad. Arrastra el punto de lado.',
        frase: 'pad',
        lfo: { hz: 0.55, filtro: 1.8, porNota: false },
        sonido: PAD_LFO,
        lento: { hz: [0.14, 1.5], tiempos: 12, iman: [1 / COMPAS, 0.35, 0.5] },
        zonas: [
          { nombre: 'Se nota', hz: [0.4, 0.43], cant: [0.8, 5] },
          { nombre: 'Respira', hz: [0.14, 0.2], cant: [0.8, 5] },
        ],
        tituloBien: '¡Parece vivo!',
        mensaje: 'Una vuelta **justa** por compás se oye como un truco. Si no cuadra con el compás, **no se sabe** dónde empieza.',
      },
    },

    {
      tipo: 'duo',
      titulo: 'Iguala el pad',
      objetivo: {
        tipo: 'igualar',
        instruccion: 'Escucha el **Original** y mueve los puntos hasta que suenen igual.',
        rondas: [
          { pad: { a: 1.4, r: 2.4, corte: 520 }, inicial: { a: 0.1, r: 0.5, corte: 2600 }, explicacion: 'Oscuro y despacio: **amanece** en cada acorde.' },
          { pad: { a: 0.08, r: 1, corte: 4200 }, inicial: { a: 1.3, r: 3, corte: 800 }, explicacion: 'Claro y rápido: marca el **cambio** de acorde, casi como unas teclas.' },
        ],
      },
    },

    // --- El lead ---
    {
      tipo: 'canto',
      titulo: 'Una línea, no notas sueltas',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Toca una nota para **cambiar cómo va**. La primera se queda así.',
        zonas: [
          { nombre: 'Recta', modo: 0 },
          { nombre: 'Se desliza', modo: 1 },
          { nombre: 'Tiembla', modo: 2 },
        ],
        tituloBien: '¡Ya no suena a máquina!',
        mensaje: 'Deslizarse **une** dos notas. Temblar le da vida a la que **se queda**.',
      },
    },

    {
      tipo: 'canto',
      titulo: '¿Cómo la toca?',
      objetivo: {
        tipo: 'escribir',
        instruccion: 'Escucha el **Original** y toca cada nota hasta que quede igual.',
        rondas: [
          { meta: [0, 1, 2, 1], explicacion: 'Sube a **Sol** sin soltar, **La** es larga y por eso tiembla, y al final se deja caer.' },
          { meta: [0, 2, 1, 0], explicacion: '**Sol** tiembla en su lugar, de ahí se dobla hasta **La** y el **Mi** vuelve a empezar, recto.' },
        ],
      },
    },

    {
      tipo: 'canto',
      titulo: 'Todo tiembla, nada canta',
      objetivo: {
        tipo: 'arreglar',
        instruccion: 'Tiembla en **todas** y empalaga. Déjale el temblor solo a las **largas**.',
        modos: [2, 3, 3, 3, 3, 3],
        solucion: [0, 1, 3, 1, 1, 3],
        avisos: {
          cortas: ['Una corta todavía tiembla.', 'Las de **paso** van rectas: no les da tiempo de vibrar.'],
          largas: ['Una larga se quedó quieta.', 'Las que **duran** sí llevan temblor.'],
        },
        tituloBien: '¡Ahora respira!',
        tituloMal: 'Solo La y el último Mi.',
        explicacion: 'Quien canta tampoco vibra en todas: el temblor le dice al oído **cuál importa**.',
      },
    },

    {
      tipo: 'dedo',
      titulo: 'El dedo que canta',
      objetivo: {
        instruccion: 'Toca una tecla y, **sin soltarla**, sube el dedo. Luego pásalo a otra.',
        zonas: [
          { nombre: 'Quieta', hace: 'recta' },
          { nombre: 'Sube el dedo', hace: 'sube' },
          { nombre: 'A otra tecla', hace: 'liga' },
        ],
        tituloBien: '¡La hiciste cantar!',
        mensaje: 'Al subir, **tiembla y brilla**, como una voz que crece. En un teclado de verdad lo hace la **rueda de modulación**.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué hace este lead?',
      rondas: [
        { pregunta: 'La misma línea. **¿Qué hace?**', ...linea(2), explicacion: 'Cada nota empieza de nuevo y, cuando se queda, **vibra**.', pista: '¿Las notas **se tocan** entre sí?' },
        { pregunta: 'Otra vez. **¿Qué hace?**', ...linea(1), explicacion: 'La altura **se dobla** hasta la que sigue y ahí se queda quieta.', pista: 'Fíjate en el **cambio** de una nota a otra.' },
        { pregunta: 'La última. **¿Qué hace?**', ...linea(3), explicacion: 'Llega **doblándose** y, cuando se queda, **vibra**.', pista: 'Fíjate primero en el **cambio** y luego en la nota que **se queda**.' },
      ],
    },

    // --- Juntos ---
    {
      tipo: 'duo',
      titulo: 'Que pase al frente',
      objetivo: {
        tipo: 'frente',
        instruccion: 'El lead **se pierde** y no puedes subirle el volumen. Arréglalo con el brillo.',
        pad: { corte: 5200 },
        lead: { corte: 600 },
        solucion: { pad: { corte: 900 }, lead: { corte: 4200 } },
        avisos: {
          fondoClaro: ['El pad sigue tapándolo.', 'Bájale el **brillo al pad**: es el fondo.'],
          fondoMudo: ['El pad casi desapareció.', 'Te pasaste: regrésale un poco de brillo.'],
          frenteTapado: ['El lead sigue apagado.', 'Súbele el **brillo al lead**.'],
        },
        tituloBien: '¡Ahí está!',
        tituloMal: 'El pad más oscuro, el lead más claro.',
        explicacion: 'Los dos tocaban en el **mismo lugar**. Uno se hizo a un lado y el volumen quedó igual.',
      },
    },

    {
      tipo: 'clasificar',
      titulo: 'Cada quien lo suyo',
      cajas: [
        { id: 'fondo', nombre: 'Fondo', detalle: 'El pad' },
        { id: 'frente', nombre: 'Frente', detalle: 'El lead' },
      ],
      ayuda: 'Toca una decisión y luego su caja',
      rondas: [
        {
          pregunta: '¿A quién le va **mejor** cada decisión?',
          fichas: [
            { nombre: 'Entra despacio', caja: 'fondo' },
            { nombre: 'Una nota a la vez', caja: 'frente' },
            { nombre: 'Abierto a los lados', caja: 'fondo' },
            { nombre: 'Se desliza', caja: 'frente' },
            { nombre: 'Filtro casi cerrado', caja: 'fondo' },
            { nombre: 'Brillante', caja: 'frente' },
            { nombre: 'Notas ligadas de acorde a acorde', caja: 'fondo' },
            { nombre: 'Deja silencios', caja: 'frente' },
          ],
          explicacion: 'El fondo es **ancho, oscuro y continuo**. El frente es **uno solo, claro y con aire**. Es lo típico, no una ley.',
        },
      ],
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Pad oscuro y lento', emociones: 'Nostalgia, madrugada, algo que ya pasó', ejemplos: 'Un puente en el que se queda solo la voz', sonido: juntos({ a: 1.5, r: 2.6, corte: 480 }) },
        { etiqueta: 'Pad claro y ancho', emociones: 'Se abre el cielo, llegaste', ejemplos: 'El momento en que entra el coro', sonido: juntos({ a: 0.15, r: 1.2, corte: 3600, lados: 1 }, { corte: 6500 }) },
      ],
      nota: 'El lead toca **lo mismo**. ¿Cuál de los dos te gustaría para tu siguiente canción?',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**Pad en 3x Osc**: dos sierras apenas desafinadas. En los ajustes del canal, la envolvente de **volumen** con ataque y release largos, y el filtro casi cerrado con **Mod X**.',
        '**Lead en 3x Osc**: una sierra, **Mono** prendido y un poco de **SLIDE**. En **Pitch**, muy poquito **AMT** del LFO; con **Delay** tiembla tarde.',
        '**Serum 2**: para el pad, varias voces de **unísono**; para el lead, **Mono** con un poco de glide.',
      ],
      sonidos: [juntos({}, {}, 'Escuchar los dos')],
      nota: 'En los controladores que traen **rueda de modulación**, ahí es donde va el temblor.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu pad y tu lead',
      minutos: 20,
      objetivo: 'Construir un pad y un lead desde cero, que quepan juntos, y guardarlos con tu nombre.',
      pasos: [
        'Escribe **4 acordes largos** en 3x Osc, con dos sierras apenas desafinadas.',
        'En los ajustes del canal, la envolvente de **volumen** con ataque y release lentos, y el filtro casi cerrado con **Mod X**.',
        'En otro 3x Osc, el lead: una sierra, **Mono** prendido y un poco de **SLIDE**.',
        'Escribe una línea que **deje huecos** y encima solo **dos notas**, para que se deslicen.',
        'En **Pitch**, sube muy poquito el **AMT** del LFO y usa **Delay** para que tiemble tarde.',
        'Si el lead se pierde, **cierra el pad** antes de subirle el volumen.',
        'Guarda los dos como **preset**.',
      ],
      consejo: 'Tararea la línea antes de escribirla. Donde respires, deja un hueco.',
      reflexion: 'Calla el pad y luego el lead. ¿Cuál de los dos extrañas más?',
    },
  ],
}
