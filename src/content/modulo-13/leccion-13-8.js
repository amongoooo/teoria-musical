// Lección 13.8 (se ve como P3.8) — FM: campanas y pianos.
// Propuesta aprobada: https://claude.ai/artifact/8GKRgtLKisXzKvhjtwG8ZD («sí, como recomiendas»: primero la lección con el nivel 10 de
// Timbre y luego la FM del Sintetizador). Cuentas y sonidos en theory/fm.js. Trae «Acelera el vibrato» (L28), «El punto de la FM» (S31),
// «Cuerpo y golpe» (S32) y el camino de S23 con otro destino. Fuera: cadenas de tres o más ondas, feedback, algoritmos y anillo.
import { CAMPANA, PIANO_FM, conCaidaFm, conFm, conReceta, loopFm, notaFm } from '../../theory/fm.js'

const suena = (onda, etiqueta = 'Escuchar', otra = {}) => notaFm(onda, { etiqueta, ...otra })
const frase = (cual, onda) => loopFm(cual, onda, { etiqueta: 'Escuchar' })
const LAm = { nota: ['A3', 'C4', 'E4'], duracion: 1.4 }
const dibujo = (ondas, correcta) => ({ sonidos: [suena(ondas[correcta])], dibujos: ondas, correcta, onda: ondas[correcta] })
const cantidades = (r) => [0.06, 0.28, 0.75].map((c) => conFm(r, c))
const seno = { forma: 'seno' }

const LARGA = { a: 0.01, d: 3, s: 0.6, r: 0.3 }
/** Las tres del paso 9: la misma pareja, con la cantidad que cae, sube o se queda. */
const CAE = conCaidaFm(1, { de: 0.6, a: 0.02, t: 0.8 }, LARGA)
const SUBE = conFm(1, 0.02, { mueve: { a: 0.9, d: 0.5, s: 1, r: 0.2, cant: 0.55 }, vol: LARGA })
const QUIETA = conFm(1, 0.3, { vol: LARGA })
const MOVIMIENTOS = ['Cae', 'Sube', 'Se queda quieta']

/** Un piano tocado con esa fuerza (0–1): más volumen y también más cantidad. */
const conFuerza = (f) => ({ ...conCaidaFm(1, { de: 0.04 + 0.5 * f * f, a: 0.02, t: 0.9 }, { a: 0.002, d: 2.4, s: 0, r: 0.3 }), nivel: 0.35 + 0.65 * f })
const METAL = conFm(3.5, 0.03, { mueve: { d: 2.4, r: 1.2, cant: 0.42 }, vol: CAMPANA })

export default {
  id: '13.8',
  modulo: 13,
  titulo: 'FM: campanas y pianos',
  subtitulo: 'Una onda que mueve a otra',
  minutos: 15,
  resumen: [
    'La **FM** es un vibrato tan rápido que ya no se oye moverse: se oye como un **timbre nuevo**.',
    'Una onda **suena** y la otra solo **la mueve**.',
    'La **cantidad** pone el brillo: más cantidad, más armónicos.',
    'La **proporción** pone el carácter: si es entera, hay nota clara; si es partida, suena a **metal**.',
    'La **envolvente de la cantidad** es el golpe: cae rápido en una cuerda, lento en una campana y sube en una trompeta.',
    'Un **piano eléctrico** son dos parejas: ×1 da el cuerpo y ×14 el golpecito de vidrio.',
  ],
  pasos: [
    // --- Más rápido que un vibrato ---
    {
      tipo: 'vibrato',
      titulo: 'Acelera el vibrato',
      objetivo: {
        instruccion: 'La nota sube y baja siempre lo mismo. **Acelérala** hasta el final.',
        zonas: [
          { nombre: 'Una sirena', hz: [0, 14] },
          { nombre: 'Un zumbido', hz: [14, 70] },
          { nombre: 'Algo áspero', hz: [70, 205] },
          { nombre: 'Un timbre nuevo', hz: [205, 999] },
        ],
        tituloBien: '¡Eso es la FM!',
        mensaje: 'Cuando va tan rápido como la nota misma, tu oído ya no la oye moverse: oye **otro timbre**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Una suena, la otra mueve',
      parrafos: ['Dos ondas redondas. Una **mueve** a la otra, y sale algo que ninguna tenía.'],
      sonidos: [suena(seno, 'La que suena, sola'), { ...suena(seno, 'La que mueve, sola', { nota: 'A4' }), vueltas: 4 }, suena(conFm(2, 0.35), 'Una mueve a la otra')],
      nota: 'A la que mueve **nunca la oyes directo**. En un plugin verás estos nombres: **portadora** es la que suena y **moduladora** la que mueve.',
    },

    {
      tipo: 'fm',
      titulo: 'Súbele a la cantidad',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'La **cantidad** es qué tanto la mueve. Súbela y mira las barras.',
        mover: ['cant'],
        punto: { r: 1, cant: 0.14 },
        zonas: [
          { nombre: 'Redonda', cant: [0, 0.07] },
          { nombre: 'Con brillo', cant: [0.2, 0.42] },
          { nombre: 'Áspera', cant: [0.7, 1] },
        ],
        tituloBien: '¡Más cantidad, más brillo!',
        mensaje: 'Un filtro **quita** armónicos. La FM los **crea**, con solo dos ondas redondas.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuánta tiene?',
      rondas: [
        { pregunta: 'Suena **una** de estas tres. **¿Cuál?**', ...dibujo(cantidades(1), 1), opciones: ['Poca', 'Media', 'Mucha'], explicacion: '**Media**: ya brilla, pero todavía es lisa.', pista: '¿Es casi una flauta, **brilla** o raspa?' },
        { pregunta: 'Otra. **¿Cuál es?**', ...dibujo(cantidades(2), 2), opciones: ['Poca', 'Media', 'Mucha'], explicacion: '**Mucha**: entre más arrugada la onda, más armónicos.', pista: 'Entre más **arrugada**, más raspa.' },
        { pregunta: 'La última. **¿Cuál?**', ...dibujo(cantidades(3), 0), opciones: ['Poca', 'Media', 'Mucha'], explicacion: '**Poca**: casi un seno, con un poquito de aire encima.', pista: '¿Le falta mucho para ser un **seno**?' },
      ],
    },

    // --- ¿Nota o metal? ---
    {
      tipo: 'fm',
      titulo: 'Enteras y partidas',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'De lado cambias la **proporción**: qué tan rápido va la que mueve. Encuentra estas tres.',
        mover: ['r'],
        punto: { r: 4, cant: 0.3 },
        zonas: [
          { nombre: '×1', r: 1 },
          { nombre: '×2', r: 2 },
          { nombre: '×3.5', r: 3.5 },
        ],
        tituloBien: '¡Las de oro son el metal!',
        mensaje: 'Con una proporción **entera**, las barras caen en los armónicos y hay nota. Con una **partida**, caen **en medio** y suena a metal.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Nota o metal?',
      rondas: [
        { pregunta: 'Si puedes **cantar la nota** sin dudar, es entera. **¿Cómo es esta?**', sonidos: [suena(conFm(3.5, 0.32))], opciones: ['Entera', 'Partida'], correcta: 1, onda: conFm(3.5, 0.32), explicacion: '**Partida** (×3.5). Las barras de oro no pertenecen a la nota.' },
        { pregunta: '¿Y esta? **¿Entera o partida?**', sonidos: [suena(conFm(3, 0.32))], opciones: ['Entera', 'Partida'], correcta: 0, onda: conFm(3, 0.32), explicacion: '**Entera** (×3). Brilla mucho, pero la nota se puede cantar sin dudar.' },
        { pregunta: 'La última. **¿Entera o partida?**', sonidos: [suena(conFm(1.4, 0.3))], opciones: ['Entera', 'Partida'], correcta: 1, onda: conFm(1.4, 0.3), explicacion: '**Partida** (×1.4). Hay varias notas peleándose: así suena un gong.' },
      ],
    },

    {
      tipo: 'fm',
      titulo: 'La campana que parece órgano',
      objetivo: {
        tipo: 'arreglar',
        falla: 'campana',
        instruccion: 'Se apaga como campana, pero le falta el **metal**. Mueve el punto.',
        punto: { r: 2, cant: 0.12 },
        solucion: { r: 3.5, cant: 0.45 },
        avisos: {
          organo: ['Todavía es una nota limpia.', 'El metal sale con una proporción **partida**: muévete de lado hasta ver barras **de oro**.'],
          opaca: ['Ya casi: apenas se oye el metal.', 'Dale más **cantidad**: sube el punto.'],
          ruido: ['Ahora es puro golpe.', 'Con tanta cantidad la nota se pierde. Bájala un poco.'],
        },
        tituloBien: '¡Ahora sí es una campana!',
        tituloMal: 'Partida, y con suficiente cantidad.',
        explicacion: 'En una campana de verdad las barras tampoco caen en su lugar. Por eso cuesta tanto **cantar su nota**.',
      },
    },

    // --- El brillo que se apaga ---
    {
      tipo: 'envolvente',
      titulo: 'El martillo',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Ahora la envolvente mueve la **cantidad**. Busca estos tres sonidos.',
        frase: 'campana',
        fm: { r: 1, cant: 0.03, vol: { a: 0.01, d: 3, s: 0.5, r: 0.3 } },
        env: { a: 0.03, d: 0.8, s: 0.5, r: 0.3, cant: 0.55 },
        partes: ['a', 'd', 's'],
        zonas: [
          { nombre: 'Cuerda', a: [0, 0.02], d: [0.04, 0.5], s: [0, 0.2] },
          { nombre: 'Campana', a: [0, 0.02], d: [1.2, 3], s: [0, 0.2] },
          { nombre: 'Trompeta', a: [0.12, 2], s: [0.4, 1] },
        ],
        tituloBien: '¡Tres golpes distintos!',
        mensaje: 'En la **cuerda** el brillo cae rápido; en la **campana**, despacio. En la **trompeta** sube: brilla más cuando ya sopló el aire.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué hace la cantidad?',
      rondas: [
        { pregunta: 'En cada nota, **¿qué hace la cantidad?**', sonidos: [frase('campana', CAE)], opciones: MOVIMIENTOS, correcta: 0, onda: CAE, explicacion: '**Cae**: empieza brillante y se queda redonda.', pista: '¿Dónde brilla más: al **principio** o al final?' },
        { pregunta: 'Otra. **¿Qué hace?**', sonidos: [frase('campana', SUBE)], opciones: MOVIMIENTOS, correcta: 1, onda: SUBE, explicacion: '**Sube**: entra redonda y se va llenando, como un metal que sopla.', pista: '¿Entra ya brillante o **se va llenando**?' },
        { pregunta: 'La última. **¿Qué hace?**', sonidos: [frase('campana', QUIETA)], opciones: MOVIMIENTOS, correcta: 2, onda: QUIETA, explicacion: '**Quieta**: el mismo brillo de principio a fin, como un órgano.', pista: 'Escucha si el brillo **cambia** en algún momento.' },
      ],
    },

    {
      tipo: 'envolvente',
      titulo: 'El piano sin martillo',
      objetivo: {
        tipo: 'arreglar',
        falla: 'martillo',
        instruccion: 'El brillo nunca se apaga y parece **órgano**. Que cada nota **golpe** y se suavice pronto.',
        frase: 'piano',
        fm: { r: 1, cant: 0.04, vol: { a: 0.002, d: 2.6, s: 0.15, r: 0.3 } },
        env: { a: 0.002, d: 1.6, s: 1, r: 0.3, cant: 0.4 },
        partes: ['d', 's'],
        solucion: { d: 0.5, s: 0 },
        avisos: {
          queda: ['El brillo se queda arriba.', 'Baja el punto **D**: así la nota se suaviza después del golpe.'],
          lento: ['Ya se apaga, pero tarda.', 'Mueve el punto a la **izquierda**: el golpe de un martillo es corto.'],
          corta: ['Ahora casi no hay golpe.', 'Se apaga tan rápido que no se alcanza a oír. Un poco a la **derecha**.'],
        },
        tituloBien: '¡Ya hay martillo!',
        tituloMal: 'Que caiga hasta abajo, y pronto.',
        explicacion: 'El **volumen** dice cuánto dura la nota. La **cantidad** dice cuánto dura el golpe.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Toca más fuerte',
      parrafos: ['El mismo acorde, cada vez con más **fuerza**. No solo sube el volumen.'],
      sonidos: [suena(conFuerza(0.2), 'Suave', LAm), suena(conFuerza(0.6), 'Media', LAm), suena(conFuerza(1), 'Fuerte', LAm)],
      nota: 'En la FM, la fuerza también sube la **cantidad**. Por eso un piano tocado fuerte **brilla más**, y se siente vivo.',
    },

    // --- Dos parejas ---
    {
      tipo: 'receta',
      titulo: 'Cuerpo y golpe',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un piano eléctrico son **dos parejas**. Apaga una y luego la otra.',
        zonas: [
          { nombre: 'Juntos', cuerpo: true, golpe: true },
          { nombre: 'Cuerpo', cuerpo: true, golpe: false },
          { nombre: 'Golpe', cuerpo: false, golpe: true },
        ],
        tituloBien: '¡Una receta de dos!',
        mensaje: 'La **×1** es el cuerpo que se queda. La **×14** es un golpecito de vidrio que se va enseguida, y sin él ya no parece piano.',
      },
    },

    {
      tipo: 'receta',
      titulo: 'Adivina la receta',
      objetivo: {
        tipo: 'adivinar',
        instruccion: 'Escucha el original y arma **el tuyo** igual.',
        rondas: [
          { meta: { cuerpo: PIANO_FM.cuerpo, golpe: PIANO_FM.golpe }, titulo: 'Un piano eléctrico', explicacion: '**×1** pone el cuerpo y **×14** el golpecito de vidrio.' },
          { meta: { cuerpo: 3.5, golpe: 0 }, titulo: 'Una campana', explicacion: '**×3.5** es metal desde el cuerpo. No necesita otro golpe: ya brilla solo.' },
        ],
      },
    },

    // --- En tu canción ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Un piano FM suave', emociones: 'Noche, nostalgia, algo que ya pasó', ejemplos: 'Una balada, un verso íntimo', sonido: frase('piano', conReceta(PIANO_FM)) },
        { etiqueta: 'Una campana de metal', emociones: 'Hielo, una alarma, algo de otro mundo', ejemplos: 'Una intro, un drop oscuro', sonido: frase('campana', METAL) },
      ],
      nota: 'Las dos están hechas de **ondas redondas**. Cambian la proporción y cómo se apaga el brillo.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**En Sytrus** (FL Studio) cada onda es un **operador** (OP). En la **matriz**, cada fila es la que suena y cada columna, la que la mueve: esa perilla es la **cantidad**.',
        '**En Serum 2**, la FM está entre los modos de **Warp** de cada oscilador.',
        '**FLEX** también trae sonidos de FM, ya hechos: busca pianos eléctricos y campanas en sus **presets**.',
      ],
      nota: 'Un truco: empieza siempre con **poca** cantidad. En la FM, un poquito ya cambia mucho.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu piano y tu campana',
      minutos: 15,
      objetivo: 'Hacer un piano eléctrico y una campana desde cero, con dos ondas redondas.',
      pasos: [
        'Abre **Sytrus** con el preset **Default**: es un seno puro, el **OP 1**.',
        'En la **matriz**, fila 1, sube la perilla de la columna **2**: ahora el OP 2 mueve al OP 1.',
        'En el OP 2, cambia su proporción (**Frequency Ratio**) hasta oír una **campana**. Luego busca un **piano**.',
        'Dale al **volumen del OP 2** una envolvente que caiga: es la cantidad que se apaga.',
        'Escribe **4 compases** con acordes de tu piano y **una sola** campana al final.',
      ],
      consejo: 'Si suena a ruido, casi siempre sobra **cantidad**, no falta otra cosa.',
      reflexion: '¿En qué momento de tu canción caería mejor esa única campana?',
    },
  ],
}
