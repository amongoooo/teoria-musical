// Lección 13.3 (se ve como P3.3) — El filtro del sinte.
// Propuesta aprobada: https://claude.ai/artifact/D41kBjMhD1kK1tJdvhpLJw («sí, como recomiendas»: «Que siga a la nota» va aquí y el
// nivel 5 de Timbre sale con la lección). La sierra trae todos los armónicos y el filtro decide cuáles se quedan: corte,
// resonancia, tipos y pendiente. Las cuentas, en theory/filtro.js. Trae «Lo que el filtro quita» (L23) y «El punto del filtro» (S21).
// Fuera: el filtro que se mueve solo (envolvente, P3.5; LFO, P3.6) y su drive (la saturación fue la P2.9).
import { filtrada } from '../../theory/filtro.js'
import { lineaOnda } from '../../theory/ondas.js'

const BAJO = { corte: 420, reso: 0.1, pend: 24 }
const ACIDO = { corte: 1000, reso: 0.8, pend: 24 }
const LEAD = { corte: 7000, reso: 0.1 }
const linea = (filtro, etiqueta = 'Escuchar') => lineaOnda(filtrada(filtro), { etiqueta })

const PERILLA = ['Se abrió el corte', 'Se cerró el corte', 'Subió la resonancia']
const cambio = (a, b) => ({ sonidos: [linea(a, 'Antes'), linea(b, 'Después')], onda: filtrada(b) })
const TIPOS = ['Pasa-bajos', 'Pasa-altos', 'Pasa-banda']
const tipo = (filtro) => ({ sonidos: [lineaOnda('sierra', { etiqueta: 'Sin filtro' }), linea(filtro, 'Con filtro')], onda: filtrada(filtro) })

export default {
  id: '13.3',
  modulo: 13,
  titulo: 'El filtro del sinte',
  subtitulo: 'Quitar para dar forma',
  minutos: 15,
  resumen: [
    'La sierra trae **todos** los armónicos. El filtro decide cuáles se quedan.',
    'El **corte** es dónde empieza a quitar: cerrado suena tapado; abierto, brillante.',
    'La **resonancia** levanta un pico justo en el corte. Mucha, y el filtro **canta**.',
    '**Pasa-bajos** deja el cuerpo, **pasa-altos** el brillo y **pasa-banda** solo una franja.',
    '**24 dB** corta más de golpe que **12 dB**.',
    'Si las notas agudas se apagan, haz que el corte **siga a la nota**.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: 'Una sierra, tres sonidos',
      parrafos: ['La misma onda y la misma melodía. Lo único que cambia es el **filtro**.'],
      sonidos: [linea(BAJO, 'Redondo'), linea(ACIDO, 'Ácido'), linea(LEAD, 'Brillante')],
      nota: 'La línea es el filtro. Las barras son los **armónicos** que dejó pasar.',
    },

    {
      tipo: 'texto',
      titulo: 'Lo que el filtro quita',
      parrafos: ['Ciérralo y mira las dos cosas: la **onda** y sus **barras**.'],
      quita: true,
      nota: 'Sin las barras de la derecha, la sierra se **redondea** hasta parecer un seno.',
    },

    {
      tipo: 'punto',
      titulo: 'El corte',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arrastra el punto **de lado**: decides dónde empieza a quitar.',
        filtro: { corte: 9000 },
        zonas: [
          { nombre: 'Tapado', corte: [80, 380] },
          { nombre: 'Tibio', corte: [600, 1800] },
          { nombre: 'Brillante', corte: [4000, 12000] },
        ],
        tituloBien: '¡Eso es el corte!',
        mensaje: 'Todo lo que queda a su derecha **se va apagando**. Es la perilla que más se mueve en un sinte.',
      },
    },

    {
      tipo: 'punto',
      titulo: 'Iguala el corte',
      objetivo: {
        tipo: 'igualar',
        instruccion: 'Escucha el **Original** y mueve el tuyo hasta que suenen **igual**.',
        rondas: [
          { corte: 500, reso: 0, inicial: { corte: 5000 }, explicacion: '**Tapado**: se oye el cuerpo y casi nada de brillo.' },
          { corte: 2600, reso: 0, inicial: { corte: 350 }, explicacion: 'Bastante **abierto**, pero sin el filo de arriba.' },
        ],
      },
    },

    {
      tipo: 'punto',
      titulo: 'Un pico en la orilla',
      objetivo: {
        tipo: 'explorar',
        ambos: true,
        instruccion: 'Ahora el punto también **sube**. Eso es la **resonancia**.',
        filtro: { corte: 900, reso: 0 },
        zonas: [
          { nombre: 'Suave', reso: [0, 0.2] },
          { nombre: 'Con carácter', reso: [0.4, 0.7] },
          { nombre: 'Silba', reso: [0.85, 1] },
        ],
        tituloBien: '¡Ese pico es la resonancia!',
        mensaje: 'Levanta **lo que está justo en el corte**. Poquita da carácter; mucha se come a la nota.',
      },
    },

    {
      tipo: 'punto',
      titulo: 'El filtro canta',
      objetivo: {
        tipo: 'atrapar',
        instruccion: 'Con mucha resonancia, el pico resalta **una nota a la vez**. Barre despacio y atrapa **cuatro**.',
        nota: 'A2',
        filtro: { corte: 125, reso: 1 },
        rango: [90, 1000],
        cuantos: 4,
        tituloBien: '¡Las atrapaste!',
        mensaje: 'Son los **armónicos** que ya estaban en la sierra. El filtro no inventa notas: las **señala**.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué perilla se movió?',
      rondas: [
        { pregunta: 'Antes y después. **¿Qué pasó?**', ...cambio({ corte: 500 }, { corte: 4500 }), opciones: PERILLA, ordenFijo: true, correcta: 0, explicacion: '**Se abrió el corte**: volvió el brillo.', pista: '¿Tiene más brillo, menos brillo o algo que silba?' },
        { pregunta: 'Otro. **¿Qué pasó?**', ...cambio({ corte: 1100 }, { corte: 1100, reso: 0.9 }), opciones: PERILLA, ordenFijo: true, correcta: 2, explicacion: '**Subió la resonancia**: el corte está donde mismo, pero ahora tiene un pico.', pista: '¿Tiene más brillo, menos brillo o algo que silba?' },
        { pregunta: 'El último. **¿Qué pasó?**', ...cambio({ corte: 5000 }, { corte: 420 }), opciones: PERILLA, ordenFijo: true, correcta: 1, explicacion: '**Se cerró el corte**: como si taparas la bocina con una almohada.', pista: '¿Tiene más brillo, menos brillo o algo que silba?' },
      ],
    },

    {
      tipo: 'punto',
      titulo: 'Iguala las dos',
      objetivo: {
        tipo: 'igualar',
        ambos: true,
        instruccion: 'Ahora **corte y resonancia**. Escucha el **Original** e iguálalo.',
        rondas: [{ corte: 1000, reso: 0.75, inicial: { corte: 4000, reso: 0.1 }, explicacion: 'Medio cerrado y con un pico fuerte: el sonido **ácido** del primer paso.' }],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Cuatro tipos',
      parrafos: ['El filtro puede quitar de otras maneras. Toca cada una.'],
      curvas: {
        lista: [
          { nombre: 'Pasa-bajos', detalle: 'Deja el **cuerpo**.', sonido: linea({ corte: 600, pend: 24 }) },
          { nombre: 'Pasa-altos', detalle: 'Deja el **brillo**.', sonido: linea({ tipo: 'altos', corte: 1200, igual: 0.6 }) },
          { nombre: 'Pasa-banda', detalle: 'Solo una **franja**: un teléfono.', sonido: linea({ tipo: 'banda', corte: 1100, reso: 0.45 }) },
          { nombre: 'Rechaza-banda', detalle: 'Abre un **hueco**. Quieto casi no se nota.', sonido: linea({ tipo: 'hueco', corte: 1000 }) },
        ],
      },
      nota: 'En un sinte casi siempre empiezas con el **pasa-bajos**.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué filtro es?',
      rondas: [
        { pregunta: 'Primero sin filtro y luego con él. **¿Cuál es?**', ...tipo({ tipo: 'altos', corte: 1200, igual: 0.6 }), opciones: TIPOS, ordenFijo: true, correcta: 1, explicacion: '**Pasa-altos**: perdió el cuerpo y quedó delgado.', pista: '¿Qué le falta: el brillo, el cuerpo o las dos cosas?' },
        { pregunta: 'Otro. **¿Cuál es?**', ...tipo({ corte: 450, pend: 24 }), opciones: TIPOS, ordenFijo: true, correcta: 0, explicacion: '**Pasa-bajos**: se fue el brillo y quedó el cuerpo.', pista: '¿Qué le falta: el brillo, el cuerpo o las dos cosas?' },
        { pregunta: 'El último. **¿Cuál es?**', ...tipo({ tipo: 'banda', corte: 1100, reso: 0.55 }), opciones: TIPOS, ordenFijo: true, correcta: 2, explicacion: '**Pasa-banda**: ni cuerpo ni brillo, como por teléfono.', pista: '¿Qué le falta: el brillo, el cuerpo o las dos cosas?' },
      ],
    },

    {
      tipo: 'punto',
      titulo: '12 o 24',
      objetivo: {
        tipo: 'explorar',
        pendientes: true,
        instruccion: '**Cierra** el filtro y cambia la **pendiente**. ¿Cuál deja escapar más brillo?',
        filtro: { corte: 6000, pend: 12 },
        zonas: [
          { nombre: 'Cerrado a 12', pend: 12, corte: [80, 700] },
          { nombre: 'Cerrado a 24', pend: 24, corte: [80, 700] },
        ],
        tituloBien: '¡Uno resbala, el otro cae!',
        mensaje: 'A **12 dB** por octava todavía se cuela brillo. A **24**, el corte es casi de tajo: más redondo.',
      },
    },

    {
      tipo: 'punto',
      titulo: 'Que siga a la nota',
      objetivo: {
        tipo: 'sigue',
        instruccion: 'La nota aguda **se apaga**. Haz que las tres suenen igual de brillantes.',
        linea: [['A3', 0, 5], ['A4', 5, 5], ['A5', 10, 6]],
        filtro: { corte: 1000 },
        avisos: {
          apaga: ['La aguda todavía se apaga.', 'El filtro se queda atrás. Súbelo más.'],
          grita: ['Ahora la aguda grita.', 'El filtro sube más que la nota. Bájalo un poco.'],
        },
        tituloBien: '¡Las tres parejas!',
        tituloMal: 'Al 100 %, sube igual que la nota.',
        explicacion: 'Al **100 %**, el corte sube lo mismo que la tecla y cada nota conserva **los mismos armónicos**.',
      },
    },

    {
      tipo: 'punto',
      titulo: 'Hazle sitio a la melodía',
      objetivo: {
        tipo: 'sitio',
        instruccion: 'El acorde **tapa** a la melodía. Cierra su filtro **lo justo**.',
        inicial: 9000,
        solucion: 500,
        avisos: {
          tapa: ['El acorde todavía la tapa.', 'Su brillo está donde vive la melodía. Ciérralo más.'],
          perdido: ['Ya casi no se oye el acorde.', 'Te pasaste. Ábrelo un poco.'],
        },
        tituloBien: '¡Cada quien en su lugar!',
        tituloMal: 'Más o menos aquí.',
        explicacion: 'El acorde pone el **cuerpo** y la melodía se queda con el **brillo**. No tuviste que subirle a nada.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Cerrado', emociones: 'Lejos, íntimo, bajo el agua', ejemplos: 'Un verso, una intro, la fiesta en la casa de al lado', sonido: linea({ corte: 380, pend: 24 }) },
        { etiqueta: 'Abierto', emociones: 'Cerca, urgente, en tu cara', ejemplos: 'Un coro, un drop, el momento de la frase importante', sonido: linea({ corte: 9000 }) },
      ],
      nota: 'Un truco de siempre: cerrado en el verso, **abierto en el coro**.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**En FL Studio**, los canales con **Sampler** o **3x Osc** traen un filtro en sus ajustes: **Mod X** es el corte y **Mod Y** la resonancia.',
        '**En Serum 2**, el filtro tiene un menú para elegir el tipo. El número de nombres como **Low 12** o **Low 24** es la pendiente.',
        'Que el corte siga a la nota suele llamarse **key tracking**.',
      ],
      nota: 'Al cerrar el filtro también baja el volumen. **Iguálalo** antes de decidir si te gusta.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: una sierra, tres sonidos',
      minutos: 15,
      objetivo: 'Sacar tres sonidos de la misma onda usando solo el filtro.',
      pasos: [
        'Escribe una melodía de **1 compás** en **3x Osc**, con un solo oscilador en **sierra**.',
        '**Clona** el canal dos veces.',
        'Con el filtro de cada uno busca un sonido: **redondo**, **ácido** y **brillante**.',
        'Haz uno de los tres en **Serum 2**.',
        'Compáralos **al mismo volumen** y con tu beat. Escribe cuál se queda.',
      ],
      consejo: 'Para el ácido: corte a la mitad, resonancia alta y mueve el corte **mientras suena**.',
      reflexion: '¿Cuál se quedó y en qué parte de tu canción va?',
    },
  ],
}
