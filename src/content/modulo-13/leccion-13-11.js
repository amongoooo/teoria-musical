// Lección 13.11 (se ve como P3.11) — Samplear y cortar.
// Propuesta aprobada: https://claude.ai/artifact/Mnigg69wY4WnQHTxFwfwn4 («si adelante», todo como se recomendó: primero la lección con el
// nivel 13 de Timbre y luego la herramienta Cortadora). Los discos los calcula la app (theory/samples.js): nunca grabaciones de otros. Trae
// «Principio y fin» (S38), «Los cortes» (S39) y «Los pedazos» (S40). Fuera: afinar, estirar y encimar (P3.12), stutter y al revés (P2.11).
import { COMPAS, GOLPES, PASO, corteCon, cortesParejos, ordenOriginal } from '../../theory/samples.js'

const corte = (falla, id, mas = {}) => ({ bufer: { id: 'corte', ...corteCon(falla, id), ...mas }, etiqueta: 'Escuchar' })
const CORTES = ['Está limpio', 'Llega tarde', 'Perdió el golpe', 'Truena']
/** Un stab sobre el pulso, con un solo problema. */
const queTiene = (falla, id, correcta) => ({ pregunta: 'El sample cae en cada pulso. **¿Qué le pasa?**', sonidos: [corte(falla, id)], opciones: CORTES, ordenFijo: true, correcta, onda: { corte: { ...corteCon(falla, id), falla } } })

const clic = (sale, etiqueta) => ({ bufer: { id: 'corte', ...corteCon('truena', 'stabGrave'), ...(sale ? { sale } : null), pasos: [0, 4, 8, 12], pulso: false }, etiqueta })
const separados = (cortes, etiqueta) => ({ bufer: { id: 'separados', disco: 'bateria', cortes }, etiqueta })

const N = null
const ENTERO = ordenOriginal(GOLPES.acordes, COMPAS)
/** El mismo loop, insistiendo en un par de pedazos. */
const INSISTE = [4, N, 4, N, 4, N, 5, N, 4, N, 4, N, 6, N, 7, N]
const dosVueltas = (orden, etiqueta) => ({ bufer: { id: 'orden', disco: 'acordes', cortes: GOLPES.acordes, orden: [...orden, ...orden], paso: PASO, beat: true }, etiqueta })

export default {
  id: '13.11',
  modulo: 13,
  titulo: 'Samplear y cortar',
  subtitulo: 'Un pedazo de grabación, en el orden que tú digas',
  minutos: 16,
  resumen: [
    'Un **sample** es un pedazo de grabación: decides **dónde empieza**, **dónde termina** y **en qué orden** va.',
    'El inicio va **justo en el golpe**. Antes, llega tarde; después, pierde la pegada.',
    'Un **fundido** de unas milésimas quita el clic de un corte a media onda.',
    'Un loop da la vuelta si mide **compases justos**.',
    'Se corta **por golpe**, no por regla: nadie toca parejo.',
    'Si cada pedazo **calla al anterior**, suenan a una sola grabación.',
  ],
  pasos: [
    // --- Un pedazo ---
    {
      tipo: 'sample',
      titulo: 'Una grabación que se toca',
      objetivo: {
        tipo: 'tocar',
        instruccion: 'Pon el dedo en la onda: **suena desde ahí**.',
        zonas: [{ nombre: 'Puro ruido' }, { nombre: 'Los acordes' }, { nombre: 'Entra la batería' }],
        tituloBien: '¡Eso es un sample!',
        mensaje: 'No es una nota: es un **momento guardado**, con su cuarto y su ruido. Tú eliges cuál.',
      },
    },

    {
      tipo: 'sample',
      titulo: 'Dónde empieza',
      objetivo: {
        tipo: 'inicio',
        instruccion: 'La caja va en el **2** y el **4**. Arrastra **dónde empieza**.',
        de: 0.03,
        zonas: [
          { nombre: 'Llega tarde', es: 'tarde' },
          { nombre: 'Justo', es: 'justo' },
          { nombre: 'Sin golpe', es: 'mocho' },
        ],
        tituloBien: '¡Justo en el golpe!',
        mensaje: 'Con aire antes, **llega tarde** aunque la pongas a tiempo. Si te pasas, pierde la **pegada**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Por qué truena',
      parrafos: ['Si cortas **a media onda**, queda un escalón. Ese escalón suena a **clic**.'],
      sonidos: [clic(0, 'Cortado de golpe'), clic(0.012, 'Con un fundido')],
      nota: 'El fundido dura **12 milésimas**: no se oye, solo quita el clic.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le pasa a este corte?',
      rondas: [
        { ...queTiene('tarde', 'stabAcorde', 1), explicacion: 'Trae **aire** antes del golpe, así que cae después del pulso.', pista: '¿Cae **junto** con el pulso?' },
        { ...queTiene('truena', 'stabGrave', 3), explicacion: 'Está bien puesto, pero termina **a media onda**: hace clic al final.', pista: 'Fíjate en **cómo termina**.' },
        { ...queTiene('mocho', 'stabAgudo', 2), explicacion: 'Empieza **después** del ataque: queda el cuerpo sin la pegada.', pista: 'Fíjate en **cómo entra**.' },
      ],
    },

    // --- En bucle ---
    {
      tipo: 'sample',
      titulo: 'Que dé la vuelta',
      objetivo: {
        tipo: 'vuelta',
        instruccion: 'El loop **tropieza** al repetirse. Arrastra el final hasta que camine parejo.',
        a: 2.2,
        avisos: {
          corto: ['Vuelve antes de tiempo.', 'Le falta: el **bombo del 1** llega antes de que acabe el compás.'],
          largo: ['Vuelve tarde.', 'Le sobra: ya se metió el **siguiente** compás.'],
        },
        tituloBien: '¡Da la vuelta!',
        tituloMal: 'Termina justo antes del siguiente 1.',
        explicacion: 'Mide **un compás exacto**: donde acaba el 4 empieza otra vez el 1.',
      },
    },

    {
      tipo: 'sample',
      titulo: 'Una nota que no se acaba',
      objetivo: {
        tipo: 'sostener',
        instruccion: 'Solo se repite el **centro** de la nota. Arrastra la orilla hacia atrás para **fundir** la vuelta.',
        zonas: [
          { nombre: 'Se nota la vuelta', cruce: [0, 0.03] },
          { nombre: 'Lisa', cruce: [0.15, 0.5] },
        ],
        tituloBien: '¡Ya no se acaba!',
        mensaje: 'El final se funde con el principio. Así un piano de **dos segundos** sostiene una nota larga.',
      },
    },

    // --- Cortar ---
    {
      tipo: 'cortes',
      titulo: 'Un corte por golpe',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Sube la sensibilidad y escucha **qué trae cada pedazo**.',
        zonas: [
          { nombre: 'Dos juntos', es: 'juntos' },
          { nombre: 'Uno por golpe', es: 'uno' },
          { nombre: 'De más', es: 'demas' },
        ],
        tituloBien: '¡Ya oyes los cortes!',
        mensaje: 'Pocos dejan golpes **pegados**. De más, salen pedazos que **no son nada**.',
      },
    },

    {
      tipo: 'cortes',
      titulo: 'Corta el loop',
      objetivo: {
        tipo: 'poner',
        instruccion: '**Faltan dos** cortes y **sobra uno**. Toca la onda para poner; toca un corte para quitarlo.',
        faltan: [3, 6],
        sobra: [0.86],
        avisos: {
          faltan: ['Hay dos golpes en un pedazo.', 'En oro, dónde. Toca donde **empieza el segundo**.'],
          sobran: ['Un pedazo no trae golpe.', 'En oro, cuál. **Quítale** su corte.'],
        },
        tituloBien: '¡Uno por golpe!',
        tituloMal: 'Van así: uno por golpe.',
        explicacion: 'Ocho golpes, **ocho pedazos**. Ahora cada uno se puede tocar solo.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Por golpes o por tiempos',
      parrafos: ['También se puede cortar **parejo**, con regla. Pero **nadie toca parejo**: aquí la caja del 4 llegó un poquito antes.'],
      sonidos: [separados(GOLPES.bateria, 'Por golpes'), separados(cortesParejos(COMPAS, 8), 'Por tiempos')],
      nota: 'Por tiempos, esa caja queda **partida en dos**. En un loop hecho en computadora, las dos maneras dan igual.',
    },

    // --- Tocar los pedazos ---
    {
      tipo: 'pedazos',
      titulo: 'Uno calla al otro',
      objetivo: {
        tipo: 'callar',
        instruccion: 'Los mismos pedazos, en **otro orden**. Compara las dos maneras.',
        orden: [0, N, 2, 3, 4, N, 1, N, 6, N, 5, N, 2, N, 7, N],
        tituloBien: '¡Una sola mano!',
        mensaje: 'Encimados hacen **lodo**. Si cada uno calla al anterior, parece que **siempre se tocó así**.',
      },
    },

    {
      tipo: 'pedazos',
      titulo: '¿En qué orden va?',
      objetivo: {
        tipo: 'escribir',
        instruccion: 'Toca cada tiempo hasta que suene como el **Original**. Se pueden repetir.',
        rondas: [
          { meta: [0, 3, 0, 1], explicacion: 'Bombo, caja, bombo, caja. La segunda caja trae un **bombo detrás**; la primera, un hi-hat.' },
          { meta: [0, 1, 3, 2], explicacion: 'Dos **cajas seguidas**, y el **hi-hat con su bombo** se fue hasta el final.' },
        ],
      },
    },

    {
      tipo: 'pedazos',
      titulo: 'Tu beat con sus pedazos',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Toca un **paso** y luego un **pad**. O revuelve.',
        tituloBien: '¡Ya es otra canción!',
        mensaje: 'Son **los mismos acordes**, pero ahora los tocas tú. Sigue moviendo si quieres.',
      },
    },

    // --- Usarlo ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Entero', emociones: 'Un recuerdo que pasa, una tarde larga', ejemplos: 'Un loop de soul que se deja correr', sonido: dosVueltas(ENTERO) },
        { etiqueta: 'Cortado', emociones: 'Alguien que insiste, que no suelta una palabra', ejemplos: 'Un beat de boom bap que repite un solo acorde', sonido: dosVueltas(INSISTE) },
      ],
      nota: 'Es **la misma grabación**. ¿Cuál te gustaría para escribir encima?',
    },

    {
      tipo: 'texto',
      titulo: '¿De quién es?',
      parrafos: [
        'Samplear una canción pide **dos permisos**: el de la **grabación** y el de **quien la compuso**.',
        'Lo que **grabas tú**, de algo tuyo, es tuyo. Lo de un **paquete** se usa según su licencia: léela.',
      ],
      nota: 'Para practicar en casa, corta lo que quieras. Antes de **publicar**, revisa: cada país tiene sus reglas y esto no es consejo legal.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**Sampler** (FL Studio): arrastra un audio al Channel rack. Ahí están el inicio, los **loop points** con su **crossfade** y el **declicking**, que quita el clic.',
        '**Fruity Slicer 2**: corta solo (**Dull**, **Medium** o **Sharp**), y **Monophonic** hace que un pedazo calle al otro.',
        '**Serum 2**: uno de sus osciladores toca samples, con inicio, fin, bucle y cortes.',
      ],
      sonidos: [dosVueltas(INSISTE, 'Escuchar los pedazos')],
      nota: 'Cambia el nombre, pero siempre es lo mismo: **inicio, final, fundido y orden**.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un beat con pedazos',
      minutos: 20,
      objetivo: 'Cortar un loop de batería y volverlo otro beat, con tu 808 encima.',
      pasos: [
        'Elige un loop de batería **que puedas usar**: tuyo o de un paquete libre.',
        'Ábrelo en **Fruity Slicer 2** y prueba **Dull**, **Medium** y **Sharp** hasta que cada golpe tenga su pedazo.',
        'Corrige los cortes **arrastrando** sus banderitas.',
        'Prende **Monophonic**, para que un pedazo calle al otro.',
        'Usa **Dump Score to Piano roll**: ahí queda el original, escrito en notas.',
        'Cambia las notas de lugar hasta que sea **otro beat**.',
        'Ponle encima tu **808** de la P3.9.',
      ],
      consejo: 'Deja el primer bombo en su lugar. Con el 1 firme, lo demás se puede mover.',
      reflexion: '¿Alguien reconocería el loop original? ¿Quieres que lo reconozca?',
    },
  ],
}
