// Lección 10.2 (se ve como P5.2) — El arco emocional.
// Propuesta aprobada: https://claude.ai/artifact/4y1J5dGkvHUtUxpcENVrAD (todo como se recomendó). La misma canción calculada de la P5.1, con cada
// parte a cinco alturas (theory/partes.js, theory/arco.js). Trae «El arco» (S62) y «El salto» (S63).
import { ARCOS, PARTES_ARCO, conPartes } from '../../theory/arco.js'
import { tramo } from '../../theory/partes.js'

/** La misma parte dos veces: la segunda, con una sola cosa cambiada. */
const con = (que) => tramo([['V', 2, 'base'], ['V', 2, que]], { igual: true })
const SUBE_O_BAJA = ['Subió', 'Bajó']
const cambia = (mapa, resto) => ({ pregunta: 'Dos partes seguidas. La energía, **¿subió o bajó?**', sonidos: [tramo(mapa, { igual: true }, 'Escuchar')], opciones: SUBE_O_BAJA, ordenFijo: true, ...resto })
/** Los últimos dos compases de una parte: cómo se queda. */
const acaba = (parte) => tramo([[parte, 2]], { final: true })
const arco = (id) => ({ sonido: tramo(conPartes(PARTES_ARCO, ARCOS[id].altos, 1)), nombre: ARCOS[id].nombre, arco: ARCOS[id].altos })

export default {
  id: '10.2',
  modulo: 10,
  titulo: 'El arco emocional',
  subtitulo: 'Cuánta energía lleva cada parte',
  minutos: 17,
  resumen: [
    'El **arco** es la energía de cada parte, puesta en una línea.',
    'La energía sube con **más cosas**, **más notas**, **más agudo**, **más brillo** o **más fuerte**. El volumen es solo una de las cinco.',
    '**Energía** es cuánto suena. **Tensión** es cuánto pide que pase algo.',
    'Un coro se siente grande **por lo que va antes**: bajar y callar cuesta menos que subir.',
    'Si todo está arriba, **nada está arriba**.',
  ],
  pasos: [
    // --- La línea ---
    {
      tipo: 'siente',
      titulo: 'El mismo coro, dos veces',
      lados: [
        { etiqueta: 'Después de algo lleno', emociones: 'Sigue igual', ejemplos: 'Llegó el coro y casi no te enteras', sonido: tramo([['R', 2, 4], ['C', 2, 5]]) },
        { etiqueta: 'Después de casi nada', emociones: 'Se abre', ejemplos: 'Como salir de un cuarto chiquito a la calle', sonido: tramo([['R', 2, 1, 1], ['C', 2, 5]]) },
      ],
      nota: 'El coro es **exactamente la misma grabación**. Lo único que cambió fue lo de antes.',
    },

    {
      tipo: 'arco',
      titulo: 'Dibuja mientras suena',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arriba, **más lleno**. Abajo, **más vacío**.',
        desde: '33333333',
        tituloBien: 'Eso es un arco.',
        mensaje: 'Las partes no cambiaron de lugar. Cambió **cuánta energía** lleva cada una.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Subió o bajó?',
      rondas: [
        cambia([['V', 2, 2], ['C', 2, 5]], { correcta: 0, explicacion: 'Entraron la batería y el bajo, y todo se abrió.' }),
        cambia([['C', 2, 4], ['P', 2, 1]], { correcta: 1, explicacion: 'Se fue la batería y quedó **casi sola**.' }),
        cambia([['V', 2, 'base'], ['V', 2, 'notas']], { correcta: 0, explicacion: 'Las dos suenan **igual de fuerte**. Pero la segunda trae el doble de golpes, y eso también es energía.' }),
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Con qué sube',
      parrafos: ['Cada una empieza igual y **cambia una sola cosa**. Las cuatro primeras no suben el volumen.'],
      fichas: {
        nombre: 'Qué cambia',
        filas: [
          { nombre: 'Más cosas', texto: 'Entran un arpegio y unos acordes largos', sonido: con('cosas') },
          { nombre: 'Más notas', texto: 'Los mismos sonidos, más seguido', sonido: con('notas') },
          { nombre: 'Más agudo', texto: 'La melodía, una octava arriba', sonido: con('agudo') },
          { nombre: 'Más brillo', texto: 'Un filtro que se abre', sonido: con('brillo') },
          { nombre: 'Más fuerte', texto: 'Solo el volumen', sonido: con('fuerte') },
        ],
      },
    },

    {
      tipo: 'arco',
      titulo: 'El arco, de oído',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: 'Oye la original y **dibuja su línea**.', altos: '13513515', bien: '¡Esa es su línea!', explicacion: 'Tres olas iguales, y **el puente abajo** para que el último coro vuelva a subir.' },
          { idea: 'Esta no llega arriba a la primera.', altos: '23524515', bien: '¡Esa es su línea!', explicacion: 'Lo más bajo es **el puente**, justo antes del último coro.' },
          { idea: 'Esta termina **distinto**.', altos: '34523451', bien: '¡Esa es su línea!', explicacion: 'El puente es lo más lleno, y el último coro llega **casi solo**.' },
        ],
      },
    },

    // --- Energía y tensión ---
    {
      tipo: 'texto',
      titulo: 'Energía no es tensión',
      parrafos: [
        'La **energía** es cuánto suena. La **tensión** es cuánto pide que pase algo.',
        'Van juntas muchas veces, pero no siempre. Oye estas tres:',
      ],
      fichas: {
        nombre: 'Qué oyes',
        filas: [
          { nombre: 'Un coro', texto: 'Mucha energía. No pide nada: ya llegaste', sonido: acaba('C') },
          { nombre: 'Un redoble bajito', texto: 'Poca energía. Pide que pase algo', sonido: tramo([['T', 4]]) },
          { nombre: 'Un V7 solo', texto: 'El de la A5.2: también pide', sonido: { notas: ['E3', 'G#3', 'B3', 'D4'], modo: 'acorde', duracion: 2.2 } },
        ],
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Pide o descansa?',
      cajas: [
        { id: 'pide', nombre: 'Pide', detalle: 'que pase algo' },
        { id: 'descansa', nombre: 'Descansa', detalle: 'ya llegó' },
      ],
      ayuda: 'Escucha un pedazo y toca su caja',
      rondas: [
        {
          pregunta: 'Así **se quedan** seis pedazos',
          fichas: [
            { sonido: acaba('C'), caja: 'descansa' },
            { sonido: acaba('T'), caja: 'pide' },
            { sonido: acaba('R'), caja: 'pide' },
            { sonido: acaba('N'), caja: 'descansa' },
            { sonido: acaba('P'), caja: 'pide' },
            { sonido: acaba('F'), caja: 'descansa' },
          ],
          explicacion: 'El coro es lo más fuerte y **descansa**: acaba en casa. El redoble casi ni se oye y **pide**. El volumen no lo decide.',
        },
      ],
    },

    // --- El salto ---
    {
      tipo: 'salto',
      titulo: 'El salto',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El coro **no se toca**. Mueve lo de antes.',
        tituloBien: 'El coro nunca cambió.',
        mensaje: 'Se siente más grande si lo de antes **baja** o **se calla**. Subirle al coro tiene un techo; vaciar lo de antes, casi no.',
      },
    },

    {
      tipo: 'salto',
      titulo: '¿Cuánto esperó?',
      objetivo: {
        tipo: 'oido',
        rondas: [
          { idea: '**¿Cuánto bajó y cuánto calló?**', meta: { alto: 2, hueco: 2 }, bien: '¡Eso! Dos tiempos sin nada, y entra.', explicacion: 'Lo de antes iba **casi vacío** y dejó **medio compás** de silencio.' },
          { idea: 'Esta casi no baja. **¿Cuánto calla?**', meta: { alto: 4, hueco: 1 }, bien: '¡Eso! Un solo tiempo alcanza.', explicacion: 'Iba **lleno** hasta el final y se calló **un tiempo**: el silencio también es bajar.' },
        ],
      },
    },

    // --- Arcos completos ---
    {
      tipo: 'texto',
      titulo: 'Cuatro arcos',
      parrafos: ['Las mismas seis partes, en el mismo orden. **Solo cambia la línea.**'],
      arcos: ['sube', 'olas', 'cima', 'baja'],
    },

    {
      tipo: 'emparejar',
      titulo: '¿Qué arco es?',
      rondas: [
        {
          pregunta: 'Tres canciones cortas y tres líneas',
          parejas: [arco('sube'), arco('olas'), arco('baja')],
          explicacion: 'Fíjate en **cómo empieza**, en **cómo acaba** y en cuántas veces se vacía a la mitad.',
        },
      ],
    },

    {
      tipo: 'arco',
      titulo: 'Arregla el arco',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Todo está arriba. **Que el último coro sea lo más grande.**',
            desde: '55555555',
            sol: '23423415',
            bien: '¡Ahora sí llega!',
            explicacion: 'No hizo falta subir nada: **bajó todo lo demás**.',
          },
          {
            idea: 'Da lo mejor **en el primer coro**. Guárdalo para el último.',
            desde: '24523434',
            sol: '13413425',
            bien: '¡Ahora sí llega!',
            explicacion: 'Los primeros coros pueden ser buenos **sin dar todo**.',
          },
        ],
      },
    },

    // --- Tu canción ---
    {
      tipo: 'siente',
      titulo: '¿Cómo te deja?',
      lados: [
        { etiqueta: 'Termina arriba', emociones: 'Ganas de bailarla otra vez', ejemplos: 'La última del concierto', sonido: tramo([['P', 2, 2], ['C', 2, 5]]) },
        { etiqueta: 'Termina casi en silencio', emociones: 'Te quedas pensando', ejemplos: 'Los créditos de una película', sonido: tramo([['P', 2, 2], ['C', 2, 1]]) },
      ],
      nota: 'Es la misma canción. Lo que cambia es **lo último que te llevas**. Y a ti, ¿qué te hizo sentir cada una? Puede ser otra cosa.',
    },

    {
      tipo: 'arco',
      titulo: 'Tu arco',
      objetivo: {
        tipo: 'libre',
        instruccion: '¿Cómo quieres que **termine tu canción**? Dibuja hacia allá.',
        desde: [['I', 1], ['V', 2], ['C', 2], ['V', 2], ['C', 2], ['P', 1], ['C', 2], ['F', 1]],
        tituloBien: 'Ese es tu arco.',
        mensaje: 'Se queda en tu dispositivo, junto a tu mapa: lo vas a usar en **el reto**.',
      },
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: que el último coro sea el más grande',
      minutos: 25,
      objetivo: 'Hacer crecer un coro sin tocarlo.',
      pasos: [
        'Abre el proyecto del reto de la **P5.1**, con sus marcadores.',
        'Ponle a cada parte un número **del 1 al 5**, como en tu arco.',
        'Busca la parte que va antes del último coro y bájala a **1 o 2**: quita clips de la Playlist hasta que quede casi sola.',
        'Deja vacío su **último tiempo**.',
        'En esa misma parte, clic derecho en la perilla de un filtro, **Create automation clip**, y haz que se vaya abriendo. El clic derecho dentro del clip agrega puntos.',
        '**No toques el coro.**',
        'Escúchala completa y anota en qué segundo está **el punto más alto**.',
      ],
      consejo: 'Si el coro todavía no se siente grande, **quita algo más antes** en vez de subirle el volumen.',
      reflexion: '¿El punto más alto cayó donde lo habías dibujado?',
    },
  ],
}
