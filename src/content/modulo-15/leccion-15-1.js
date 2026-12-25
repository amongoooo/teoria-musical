// Lección 15.1 (se ve como P4.1) — Balance y paneo.
// Propuesta aprobada: https://claude.ai/artifact/RVqWqnVci1yVYwmpNCeJi7 (todo como se recomendó: primero la lección con la práctica Mezcla de
// Oído y luego el escenario en la Caja de ritmos). Cuentas y beat en theory/mezcla.js. Trae «El escenario» (S45).
import { EN_ESCENA, enSitio, loopMezcla } from '../../theory/mezcla.js'

const suena = (cambios, etiqueta, opciones) => loopMezcla(enSitio(cambios), { etiqueta, ...opciones })
/** Un compás en su sitio y otro con un sonido movido, y su dibujo para la respuesta. */
const mueve = (id, y) => {
  const ahora = enSitio({ [id]: [EN_ESCENA[id].sitio[0], y] })
  return { sonidos: [loopMezcla(enSitio(), { despues: ahora, etiqueta: 'Antes y después' })], mezcla: { antes: enSitio(), ahora } }
}
/** La misma mezcla, normal y casi en silencio; la respuesta la compara con todos en su sitio. */
const bajito = (cambios) => ({
  sonidos: [suena(cambios, 'Normal'), suena(cambios, 'Bajito', { bajito: true })],
  mezcla: { antes: enSitio(cambios), ahora: enSitio() },
})
const [MELODIA, ACORDES] = [EN_ESCENA.melodia.sitio[1], EN_ESCENA.acordes.sitio[1]]
/** Solo la melodía y los acordes, en estos lados. */
const dos = (a, b, etiqueta, opciones) => loopMezcla({ melodia: [a, MELODIA], acordes: [b, ACORDES + 0.12] }, { etiqueta, ...opciones })

export default {
  id: '15.1',
  modulo: 15,
  titulo: 'Balance y paneo',
  subtitulo: 'Un lugar para cada sonido',
  minutos: 16,
  resumen: [
    'Una mezcla es un **lugar**: hacia ti es el volumen; de lado a lado, el paneo.',
    'Antes de subir lo que falta, **baja lo que estorba**.',
    'Los graves, la caja y la voz sostienen desde el **centro**; lo demás abre los lados.',
    'Por cada cosa a la izquierda, algo que **pese parecido** a la derecha.',
    'Óyela **muy bajito**: lo que desaparece está muy lejos.',
  ],
  pasos: [
    // --- Cerca y lejos ---
    {
      tipo: 'elegir',
      titulo: 'Las mismas pistas',
      rondas: [
        {
          pregunta: 'El mismo beat, los mismos sonidos, ningún efecto. **¿En cuál se entiende la melodía?**',
          sonidos: [suena({ melodia: [0, 0.38], acordes: [0.3, 0.86], hats: [-0.2, 0.72] }), suena({})],
          correcta: 1,
          explicacion: 'Solo cambió **el volumen** de cada sonido y su lado. Eso ya es mezclar, y es lo primero que se hace.',
        },
      ],
    },

    {
      tipo: 'escenario',
      titulo: 'El escenario',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Acerca y aleja cada sonido.',
        mezcla: enSitio(),
        zonas: [
          { nombre: 'Melodía enfrente', id: 'melodia', y: [0.82, 1] },
          { nombre: 'Melodía al fondo', id: 'melodia', y: [0, 0.25] },
          { nombre: 'Hats encima', id: 'hats', y: [0.8, 1] },
        ],
        tituloBien: 'Eso es el volumen',
        mensaje: 'Más fuerte se siente **más cerca**. Y lo que se acerca tapa a lo que está detrás.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Quién se movió?',
      rondas: [
        {
          ...mueve('melodia', 0.36),
          pregunta: 'Un compás normal y otro con **un sonido movido**. **¿Cuál?**',
          opciones: ['Bombo', 'Caja', 'Melodía', 'Hats'],
          correcta: 2,
          pista: 'Sigue **un solo sonido** en los dos compases, y luego otro.',
          explicacion: '**La melodía** se fue al fondo. Lo demás no se movió.',
        },
        {
          ...mueve('hats', 0.75),
          pregunta: 'Un compás normal y otro con **un sonido movido**. **¿Cuál?**',
          opciones: ['808', 'Caja', 'Acordes', 'Hats'],
          correcta: 3,
          pista: '¿Es algo **grave**, de en medio o **agudo**?',
          explicacion: '**Los hats** se acercaron. Lo agudo se nota pronto: con poquito ya molesta.',
        },
        {
          ...mueve('808', 0.08),
          pregunta: 'Esta es más difícil. **¿Cuál se movió?**',
          opciones: ['808', 'Acordes', 'Caja', 'Melodía'],
          correcta: 0,
          pista: 'Oye lo que hay **debajo** de todo.',
          explicacion: '**El 808** se alejó y el beat perdió el piso. En una bocina chica esto casi no se nota: por eso se revisa con audífonos.',
        },
      ],
    },

    {
      tipo: 'escenario',
      titulo: 'De uno en uno',
      objetivo: {
        tipo: 'construir',
        orden: ['bombo', '808', 'caja', 'melodia', 'acordes', 'hats'],
        entra: { bombo: [0, 0.45], 808: [0.12, 0.66], caja: [0, 0.2], melodia: [0.35, 0.3], acordes: [0.6, 0.8], hats: [0.55, 0.75] },
        tituloBien: 'Una mezcla, de cero',
        mensaje: 'Cada uno encontró su lugar **contra los que ya estaban**. Empieza por lo que más importa en tu canción.',
      },
    },

    {
      tipo: 'escenario',
      titulo: 'La melodía no se oye',
      objetivo: {
        tipo: 'arreglar',
        instruccion: 'Arréglala.',
        rondas: [
          {
            idea: 'Que se entienda la **melodía**.',
            desde: enSitio({ melodia: [0, 0.15], acordes: [0.6, 0.92] }),
            bien: '¡Ahí está!',
            explicacion: 'Alejar los acordes ayudó **tanto como** acercar la melodía. Primero baja lo que estorba.',
          },
          {
            idea: 'Casi **todos** gritan. Que vuelva a haber fondo.',
            desde: enSitio({ hats: [-0.8, 0.9], acordes: [0.75, 0.86], melodia: [-0.4, 0.95] }),
            bien: '¡Ya hay fondo!',
            explicacion: 'Si todos están enfrente, **nadie** lo está. Para que algo se acerque, algo se tiene que alejar.',
          },
        ],
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Todos en verde, el máster en rojo',
      fuente: loopMezcla(),
      efectos: [{ tipo: 'ganancia', ganancia: 7 }, { tipo: 'fader', fader: 0 }],
      efecto: 1,
      perillas: ['fader'],
      objetivo: {
        tipo: 'ajustar',
        instruccion: 'Cada canal solo está bien; juntos pegan en el **techo**. Baja **todos a la vez** hasta la **zona marcada**.',
        zona: [-6, -3],
        tituloBien: '¡El balance sigue igual!',
        mensaje: 'Los sonidos se **suman**. Al bajar todos lo mismo, nadie cambia de lugar y el máster respira.',
      },
    },

    // --- De lado a lado ---
    {
      tipo: 'escenario',
      titulo: '¿Traes audífonos?',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Pasea la melodía de un oído al otro.',
        mezcla: { melodia: [0.3, 0.45] },
        zonas: [
          { nombre: 'Izquierda', id: 'melodia', x: [-1, -0.75] },
          { nombre: 'En medio', id: 'melodia', x: [-0.08, 0.08] },
          { nombre: 'Derecha', id: 'melodia', x: [0.75, 1] },
        ],
        audifonos: {
          boton: 'Suena igual',
          titulo: 'Entonces suena en una bocina',
          texto: 'Sigue sin problema: la pregunta que se contesta **de oído** por lados te espera para cuando los traigas.',
        },
        tituloBien: 'Eso es el paneo',
        mensaje: 'En medio, el sonido llega **igual a los dos oídos** y parece salir de enfrente.',
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Centro o lados?',
      cajas: [
        { id: 'centro', nombre: 'Centro', detalle: 'Lo que sostiene' },
        { id: 'lados', nombre: 'Lados', detalle: 'Lo que abre' },
      ],
      ayuda: 'Toca un sonido y luego su lugar',
      rondas: [
        {
          pregunta: '¿Dónde suele ir **cada uno**?',
          fichas: [
            ...['Bombo', '808', 'Caja', 'Voz principal'].map((nombre) => ({ nombre, caja: 'centro' })),
            ...['Hats', 'Percusión', 'Coros', 'Guitarras dobles'].map((nombre) => ({ nombre, caja: 'lados' })),
          ],
          explicacion: 'En el centro empujan **las dos bocinas**: ahí va lo que carga la canción. Es lo típico, **no una ley**.',
        },
      ],
    },

    {
      tipo: 'escenario',
      titulo: '¿Dónde lo oíste?',
      objetivo: {
        tipo: 'donde',
        instruccion: 'Pon',
        sinAudifonos: ['Esta es con **audífonos**.', 'Se contesta oyendo de qué lado suena. Puedes seguir y volver otro día.'],
        rondas: [
          { mueve: 'melodia', meta: [-0.75, 0.6], desde: enSitio(), explicacion: 'A la **izquierda** y un poco más atrás.' },
          { mueve: 'hats', meta: [0.6, 0.68], desde: enSitio({ hats: [0, 0.42], acordes: [-0.7, 0.45] }), explicacion: 'A la **derecha** y más cerca. Los agudos son los más fáciles de ubicar.' },
          { mueve: 'acordes', meta: [-0.4, 0.2], desde: enSitio({ acordes: [0, 0.45], hats: [0.75, 0.42] }), explicacion: '**Apenas** de lado y bien al fondo. Esta era la difícil.' },
        ],
      },
    },

    {
      tipo: 'escenario',
      titulo: 'Que no se ladee',
      objetivo: {
        tipo: 'arreglar',
        instruccion: 'Arréglala.',
        rondas: [
          {
            idea: 'Todos están **amontonados**. Ábrela.',
            abrir: true,
            desde: enSitio({ acordes: [0, 0.6], hats: [0, 0.24] }),
            bien: '¡Se abrió!',
            explicacion: 'Cada quien tiene su lugar, y el centro quedó para **lo que manda**.',
          },
          {
            idea: 'Se **cae** de un lado. Enderézala.',
            abrir: true,
            desde: enSitio({ hats: [-0.9, 0.6], acordes: [-0.55, 0.5], bombo: [0.55, 0.84] }),
            bien: '¡Derechita!',
            explicacion: 'Los dos oídos reciben algo parecido y los **graves** sostienen desde el centro.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Dos en el mismo lugar',
      parrafos: ['Melodía y acordes, **encimados** en el centro. Luego, uno a cada lado: se oyen los dos **sin tocar el EQ**.'],
      sonidos: [dos(0, 0, 'Encimados'), dos(-0.7, 0.7, 'Uno a cada lado'), dos(-0.7, 0.7, 'En una sola bocina', { bocina: true })],
      nota: 'En una sola bocina se vuelven a **juntar**. El paneo ayuda, pero el balance tiene que funcionar sin él.',
    },

    // --- Tuya ---
    {
      tipo: 'elegir',
      titulo: 'Bajito',
      rondas: [
        {
          ...bajito({ caja: [0, 0.22] }),
          pregunta: 'La misma mezcla, casi en silencio. **¿Qué mueves?**',
          opciones: ['Acercar la caja', 'Alejar la caja', 'Acercar el bombo', 'Alejar la melodía'],
          correcta: 0,
          pista: 'Bajito, ¿qué **desapareció** primero?',
          explicacion: 'Bajito, **la caja** desaparece: estaba muy lejos.',
        },
        {
          ...bajito({ hats: [-0.75, 0.82] }),
          pregunta: 'Casi en silencio, uno **sigue ahí** y los demás no. **¿Qué mueves?**',
          opciones: ['Alejar los hats', 'Acercar los hats', 'Alejar el 808', 'Acercar los acordes'],
          correcta: 0,
          pista: 'Lo único que queda estaba **muy cerca**.',
          explicacion: 'Lo que más se oye bajito son **los hats**: estaban encima de ti.',
        },
        {
          ...bajito({ melodia: [0, 0.42] }),
          pregunta: 'Casi en silencio. **¿Qué mueves?**',
          opciones: ['Acercar la melodía', 'Alejar la melodía', 'Acercar los hats', 'Alejar la caja'],
          correcta: 0,
          pista: '¿Todavía podrías **tararearla**?',
          explicacion: 'Si bajito ya no la puedes tararear, **la melodía** está muy lejos.',
        },
      ],
    },

    {
      tipo: 'escenario',
      titulo: 'Tu mezcla',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Los seis, desde cero. A tu gusto.',
        mezcla: { bombo: [-0.9, 0.06], 808: [-0.45, 0.2], caja: [0, 0.06], melodia: [0.45, 0.2], acordes: [0.95, 0.06], hats: [0, 0.32] },
        tituloBien: 'Suena a ti',
        mensaje: 'Se oye todo, nada tapa y no se ladea. **Mil mezclas** distintas cumplen eso: esta es la tuya.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'La melodía encima de ti', emociones: 'Te está hablando al oído', ejemplos: 'Un secreto, una confesión', sonido: suena({ melodia: [0, 0.92], bombo: [0, 0.6], 808: [0, 0.12], caja: [0, 0.2], acordes: [0.8, 0.2], hats: [-0.85, 0.14] }) },
        { etiqueta: 'La melodía al fondo', emociones: 'Un recuerdo en medio de la fiesta', ejemplos: 'Alguien en quien piensas mientras todos bailan', sonido: suena({ melodia: [0, 0.4], bombo: [0, 0.96], hats: [-0.75, 0.52] }) },
      ],
      nota: 'Son **las mismas notas**. Lo que cambió es qué tan cerca están de ti.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu Mixer',
      parrafos: [
        '**Hacia ti** es el **fader** de cada canal. **De lado a lado**, su perilla de **paneo**.',
        'En FL Studio, un sonido en el **centro** sale 3 dB más bajo que a un lado. Es a propósito: así, al pasearlo, se oye **igual de fuerte** en todo el camino.',
        'Para oír uno en **solo**, clic derecho en su luz de silencio; otra vez, y vuelven todos. Ningún fader se mueve.',
      ],
      nota: 'La perilla de **separación estéreo**, girada del todo a la derecha, deja el canal en **mono**. Sirve para oír qué se pierde en una sola bocina.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu beat, solo con volumen y paneo',
      minutos: 20,
      objetivo: 'Mezclar un beat tuyo sin un solo efecto.',
      pasos: [
        'Manda cada sonido a **su propio canal** del Mixer y apaga los efectos.',
        'Baja **todos** los faders. Sube primero el **bombo**, hasta que sus picos ronden **−10 dB**.',
        'Sube los demás **de uno en uno**, del más importante al que menos.',
        'Deja en el **centro** bombo, 808, caja y voz. Abre el resto por **parejas**, uno a cada lado.',
        'Óyelo **muy bajito**: ¿qué desapareció? Acércalo.',
        'Prende otra vez los efectos y decide **cuáles hacían falta** de verdad.',
      ],
      consejo: 'Los −10 dB son solo un punto de partida cómodo: dejan lugar para todo lo que se suma después.',
      reflexion: '¿Qué sonido quisiste subir, cuando lo que hacía falta era bajar otro?',
    },
  ],
}
