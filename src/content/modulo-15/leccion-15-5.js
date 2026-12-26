// Lección 15.5 (se ve como P4.5) — Estéreo y mono.
// Propuesta aprobada: https://claude.ai/artifact/B93dTyNACjmyyrxoN1FMTE (todo como se recomendó: se califica por lo que se oye y no por una
// receta, tres zonas, el verso y el coro, un nivel más en la práctica Mezcla y, después, el ancho en la Caja de ritmos). Las cuentas, en
// theory/ancho.js. Trae «Una o dos bocinas» (S52) y «El ancho por zonas» (S53).
import { cancion, deAncho } from '../../theory/ancho.js'

const abierto = (que, manera, w, etiqueta) => ({ bufer: { id: 'abierto', que, manera, w }, etiqueta })
const AUDIFONOS = ['Esta es con **audífonos**.', 'En la bocina del celular los dos lados salen casi juntos. Puedes seguir y volver otro día.']

const pierde = (falla) => ({
  sonidos: [{ bufer: { id: 'junta', falla }, etiqueta: 'Escuchar' }],
  opciones: ['La melodía', 'El 808', 'Los acordes', 'Nadie'],
  mezcla: { queda: { falla, dif: 1 } },
})
const mezclaCon = (ganancia, etiqueta) => ({ bufer: { id: 'zonas', partes: [deAncho(0.5)], ganancia }, etiqueta })

const [IGUAL, ABRE, CIERRA] = [Array(8).fill(0.5), [0.15, 0.15, 0.15, 0.15, 0.8, 0.8, 0.8, 0.8], [0.4, 0.4, 0.4, 0, 0.8, 0.8, 0.8, 0.8]]
const CUANDO = {
  opciones: ['Siempre igual', 'Se abre en el coro', 'Se cierra y se abre'],
  dibujos: [IGUAL, ABRE, CIERRA].map((tramos) => ({ tramos })),
}

export default {
  id: '15.5',
  modulo: 15,
  titulo: 'Estéreo y mono',
  subtitulo: 'Abrir sin que se caiga',
  minutos: 16,
  resumen: [
    'Lo ancho es **lo que cambia** de un oído al otro, no el volumen.',
    'En una sola bocina los lados **se juntan**: lo que está al revés se borra y lo que llega tarde queda hueco.',
    'Para abrir sin perder: **dos tomas** distintas, una en cada lado.',
    'El grave, **al centro**. Los medios, un poco. Los agudos aguantan más.',
    'El coro se abre porque **el verso estaba cerrado**.',
  ],
  pasos: [
    // --- Dos bocinas ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál te rodea?',
      audifonos: AUDIFONOS,
      rondas: [
        {
          pregunta: 'Ponte **audífonos**. Los mismos acordes, igual de fuertes. **¿Cuáles te rodean?**',
          sonidos: [abierto('acordes', 'tomas', 0), abierto('acordes', 'tomas', 1)],
          correcta: 1,
          mezclar: true,
          explicacion: 'Esos son **distintos en cada oído**; los otros, iguales. Lo ancho no es más volumen: es diferencia.',
        },
      ],
    },

    {
      tipo: 'bocinas',
      titulo: 'La nube',
      objetivo: {
        tipo: 'nube',
        instruccion: 'Estírala y oye **dónde queda** el sonido.',
        x: { que: 'pad', manera: 'reves', w: 0.24 },
        zonas: [
          { nombre: 'Raya', w: [0, 0.08] },
          { nombre: 'Nube', w: [0.36, 0.64] },
          { nombre: 'Acostada', w: [0.9, 1] },
        ],
        tituloBien: 'Así se ve el ancho',
        mensaje: 'Raya parada: **igual** en los dos oídos. Nube: distinto en cada uno. Acostada: los dos lados **se pelean**.',
      },
    },

    {
      tipo: 'bocinas',
      titulo: 'Tres maneras de abrir',
      objetivo: {
        tipo: 'maneras',
        instruccion: 'Oye cada una con **dos** y con **una**.',
        x: { que: 'melodia', manera: 'tarde', w: 0.9 },
        tituloBien: 'El mismo ancho, otro final',
        mensaje: 'Con dos bocinas se parecen. Al juntarlas, una queda **hueca**, otra **aguanta** y otra **desaparece**.',
      },
    },

    {
      tipo: 'bocinas',
      titulo: '¿Qué queda en una bocina?',
      objetivo: {
        tipo: 'abrir',
        rondas: [
          {
            idea: 'En una bocina, **desaparece**.',
            x: { que: 'pad', manera: 'reves', w: 0.92 },
            bien: '¡Abierta y entera!',
            explicacion: 'Lo que un lado empujaba y el otro jalaba ya **no se anula**.',
          },
          {
            idea: 'En una bocina, suena **hueca**.',
            x: { que: 'melodia', manera: 'tarde', w: 1 },
            bien: '¡Ya no está hueca!',
            explicacion: 'Una copia tarde **borra unas notas** y sube otras al juntarse.',
          },
          {
            idea: 'Ábrelos **sin perderlos**.',
            x: { que: 'acordes', manera: 'tarde', w: 0 },
            bien: '¡Abiertos y enteros!',
            explicacion: 'Hay más de una manera, y todas dejan algo **en el centro**.',
          },
        ],
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Aguanta o se pierde?',
      cajas: [
        { id: 'aguanta', nombre: 'Aguanta' },
        { id: 'pierde', nombre: 'Se pierde' },
      ],
      ayuda: 'Toca uno y luego su lugar',
      rondas: [
        {
          pregunta: 'En **una sola bocina**, ¿qué le pasa a cada uno?',
          fichas: [
            { nombre: 'Voz al centro', caja: 'aguanta' },
            { nombre: 'Guitarra grabada dos veces', caja: 'aguanta' },
            { nombre: 'Hat de un lado', caja: 'aguanta' },
            { nombre: 'Copia a 15 ms', caja: 'pierde' },
            { nombre: 'Un lado volteado', caja: 'pierde' },
            { nombre: '808 con mucho chorus', caja: 'pierde' },
          ],
          explicacion: 'Aguanta lo que **no depende** del otro lado. Se pierde lo que se abrió con **una copia de sí mismo**.',
        },
      ],
    },

    // --- El ancho, por zonas ---
    {
      tipo: 'zonas',
      titulo: 'El grave, al centro',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'En una bocina **se va el piso**. Que regrese.',
            desde: [{ graves: 0.85, medios: 0.42, agudos: 0.7 }],
            pide: { abierta: true },
            sol: [{ graves: 0, medios: 0.42, agudos: 0.7 }],
            quien: '0-graves',
            bien: '¡Hay piso otra vez!',
            explicacion: 'El grave, **al centro**: ahí lo empujan las dos bocinas. Lo de arriba sigue abierto.',
          },
        ],
      },
    },

    {
      tipo: 'zonas',
      titulo: 'Nadie está enfrente',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Todo se fue **a los lados**. ¿Quién canta?',
            desde: [{ graves: 0, medios: 0.95, agudos: 1 }],
            pide: { abierta: true },
            sol: [{ graves: 0, medios: 0.4, agudos: 0.75 }],
            quien: '0-medios',
            bien: '¡Ahí está la melodía!',
            explicacion: 'Lo ancho se nota más cuando **alguien se queda** en medio.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué se perdió?',
      audifonos: AUDIFONOS,
      rondas: [
        {
          ...pierde('melodia'),
          pregunta: 'Un compás con dos bocinas y el mismo con **una**. **¿Quién se perdió?**',
          correcta: 0,
          pista: 'En el segundo compás, ¿qué ya **no puedes tararear**?',
          explicacion: 'La **melodía** estaba al revés de un lado al otro. Al juntarse, se borró.',
        },
        {
          ...pierde('grave'),
          pregunta: 'Otra vez: dos bocinas y luego **una**. **¿Quién se perdió?**',
          correcta: 1,
          pista: 'Oye lo que hay **debajo** de todo.',
          explicacion: 'El **808** se fue y el beat perdió el piso. Por eso el grave va al centro.',
        },
        {
          ...pierde('nada'),
          pregunta: 'La última. **¿Quién se perdió?**',
          correcta: 3,
          pista: 'Que se cierre **no** es que algo falte.',
          explicacion: 'Se cerró, pero **sigue todo**. Eso es lo que buscas.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Más ancho o más fuerte?',
      rondas: [
        {
          pregunta: 'Un plugin promete **abrir** tu mezcla. Compárala sin él y con él. **¿Qué cambió?**',
          sonidos: [mezclaCon(-4, 'Sin plugin'), mezclaCon(0, 'Con plugin')],
          opciones: ['Está más fuerte', 'Está más abierta', 'Tiene más agudos'],
          correcta: 0,
          pista: 'Baja el volumen del teléfono en la segunda. ¿Sigue pareciendo **distinta**?',
          explicacion: 'El ancho es **el mismo**: solo subió 4 dB. Antes de decidir si algo abre, iguala el volumen.',
        },
      ],
    },

    // --- El verso y el coro ---
    {
      tipo: 'zonas',
      titulo: 'Que el coro se abra',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'El coro **no se siente más grande**.',
            desde: [
              { graves: 0, medios: 0.45, agudos: 0.75 },
              { graves: 0, medios: 0.5, agudos: 0.8 },
            ],
            pide: { contraste: 0.6 },
            sol: [
              { graves: 0, medios: 0.1, agudos: 0.25 },
              { graves: 0, medios: 0.5, agudos: 0.8 },
            ],
            quien: '0-medios',
            bien: '¡Se abre!',
            explicacion: 'Cerraste el verso, y **el mismo coro** suena enorme.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuándo se abre?',
      audifonos: AUDIFONOS,
      rondas: [
        {
          ...CUANDO,
          pregunta: 'Cuatro compases de verso y cuatro de coro. **¿Cuál es su dibujo?**',
          sonidos: [cancion(ABRE)],
          correcta: 1,
          pista: 'Más alto en el dibujo es **más ancho**. Fíjate en el compás 5.',
          explicacion: 'El verso, cerrado; el coro, **abierto**. El cambio llega justo en el compás 5.',
        },
        {
          ...CUANDO,
          pregunta: 'Otra. **¿Cuál es su dibujo?**',
          sonidos: [cancion(CIERRA)],
          correcta: 2,
          pista: 'Oye bien el compás **antes** del coro.',
          explicacion: 'Un compás antes se cierra del todo, como **tomar aire**. Por eso el coro golpea más.',
        },
      ],
    },

    // --- Tuya ---
    {
      tipo: 'zonas',
      titulo: 'Tu ancho',
      objetivo: {
        tipo: 'libre',
        instruccion: 'El verso y el coro, **a tu gusto**.',
        partes: [
          { graves: 0.3, medios: 0.3, agudos: 0.3 },
          { graves: 0.3, medios: 0.3, agudos: 0.3 },
        ],
        tituloBien: 'Aguanta en una bocina',
        mensaje: 'Abre donde tú quieres y **no se cae** al juntar los lados. Esa es tu mezcla.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        {
          etiqueta: 'Al centro, sola',
          emociones: 'Alguien parado frente a ti',
          ejemplos: 'Un verso íntimo, algo que se dice de frente',
          sonido: abierto('melodia', 'reves', 0),
        },
        {
          etiqueta: 'De lado a lado',
          emociones: 'Ya no ves la canción: estás adentro',
          ejemplos: 'El coro, el momento en que se prenden las luces',
          sonido: abierto('melodia', 'tomas', 1),
        },
      ],
      nota: 'Es **la misma frase**, igual de fuerte. Solo cambió cuánto se parecen los dos lados.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu Mixer',
      parrafos: [
        'Cada canal tiene su perilla de **separación estéreo**: a la derecha se cierra, hasta quedar en mono. En un sonido que ya es mono no hace nada.',
        '**Fruity Stereo Shaper** y **Stereo Enhancer** abren retrasando o volteando un lado. Úsalos con cuidado: es lo que se pierde en una bocina.',
        'La nube se llama **Vectorscope** y vive en **Wave Candy**. Raya vertical: mono.',
      ],
      nota: 'Lo más seguro para abrir no es un plugin: es **tocar la parte otra vez** y poner una de cada lado.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu beat en una sola bocina',
      minutos: 20,
      objetivo: 'Que tu beat suene abierto y no se caiga en mono.',
      pasos: [
        'Pon **Wave Candy** en el Máster, en modo **Vectorscope**: es la nube de esta lección.',
        'En el canal Máster, gira la **separación estéreo** toda a la derecha: ya estás en mono.',
        'Apunta qué sonido **se fue o cambió**.',
        'Busca en su canal quién lo abrió, y **bájale** o ábrelo de otra manera.',
        'Deja el **bombo y el 808** en mono.',
        '**Regresa la perilla del Máster al centro.**',
        'Cierra un poco el verso y oye si **el coro se abre**.',
        'Expórtalo y escúchalo con audífonos y en **una bocina**.',
      ],
      consejo: 'Mono no es un examen: casi todo pierde un poco. Lo que no se debe perder es lo que importa.',
      reflexion: '¿Qué sonido parecía enorme y en una bocina casi no estaba?',
    },
  ],
}
