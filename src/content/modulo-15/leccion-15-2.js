// Lección 15.2 (se ve como P4.2) — Buses y envíos.
// Propuesta aprobada: https://claude.ai/artifact/2SQ9ecR3eNy8i99o3E9D4o (todo como se planeó: el mapa con cables, el cable se muda, dos niveles
// más en la práctica Mezcla y, después, Cuarto, Pegamento y Suciedad en la Caja de ritmos). Los mapas, en theory/buses.js.
// Trae «El mapa» (S46) y «¿Antes o después del fader?» (S47).
import { BATERIA, DIRECTO, EN_GRUPOS, MUSICA, NADA, loopMapa, mapa } from '../../theory/buses.js'
import { color } from '../../theory/color.js'
import { compresor } from '../../theory/dinamica.js'
import { EN_ESCENA, RANGO_DB, enSitio } from '../../theory/mezcla.js'

/** Los que se mueven, en el escenario de la respuesta (dB). */
const movidos = (cambios) =>
  enSitio(Object.fromEntries(Object.entries(cambios).map(([id, db]) => [id, [EN_ESCENA[id].sitio[0], EN_ESCENA[id].sitio[1] + db / RANGO_DB]])))
const juntos = (ids, db) => Object.fromEntries(ids.map((id) => [id, db]))
/** Un compás en su sitio y otro con uno o varios movidos, y su dibujo para la respuesta. */
const cambia = (sube) => ({ sonidos: [loopMapa(mapa(), { despues: mapa({ sube }), etiqueta: 'Antes y después' })], mezcla: { antes: enSitio(), ahora: movidos(sube) } })
const OPCIONES_GRUPO = ['Solo la caja', 'Toda la batería', 'Solo los acordes', 'Toda la música']

const FUERTE = juntos(BATERIA, 7)
const CERCA_DE_0 = { bateria: [-5, 6], musica: [-5, 6] }
const BUS_BATERIA = { ...DIRECTO, ...Object.fromEntries(BATERIA.map((id) => [id, ['bateria']])) }
const doble = (id, bus) => ({ ...EN_GRUPOS, [id]: [bus, 'master'] })
/** El beat con algo que arreglar, para «¿En el canal o en el bus?». */
const problema = (sube, etiqueta) => [loopMapa(mapa({ sube }), { etiqueta })]
const DONDE = ['En su canal', 'En el bus de batería', 'En el bus de música', 'En el Máster']
const CON_CUARTO = { caja: 0.9, hats: 0.35, melodia: 0.8, acordes: 0.4 }
/** La misma suciedad, con la ganancia que las deja al volumen de lo limpio (medido en docs/pruebas/buses.mjs). */
const sucio = (cantidad, ganancia) => [color({ forma: 'tubo', cantidad }), { tipo: 'ganancia', ganancia }]
const [EN_CADA_UNO, EN_EL_BUS] = [sucio(0.6, -13.6), sucio(0.6, -14)]

export default {
  id: '15.2',
  modulo: 15,
  titulo: 'Buses y envíos',
  subtitulo: 'Por dónde viaja cada sonido',
  minutos: 16,
  resumen: [
    'Un **bus** junta varios sonidos: un fader los mueve a todos y su balance no cambia.',
    'Cada sonido llega por **un solo camino**. Con dos caminos iguales suena **6 dB** más fuerte.',
    'Si el problema es de uno, el efecto va en **su canal**; si es de todos, en el **bus**.',
    'Un envío **después del fader** se va con su sonido; **antes**, se queda.',
    'La reverb de un grupo entra al **mismo bus**: así se van juntos.',
  ],
  pasos: [
    // --- Juntar ---
    {
      tipo: 'elegir',
      titulo: 'La misma batería, más bajita',
      rondas: [
        {
          pregunta: 'Dos veces se bajó la batería: moviendo tres faders **a ojo** y con **uno solo**. **¿En cuál sigue siendo la misma batería?**',
          sonidos: [loopMapa(mapa(), { despues: mapa({ sube: { bombo: -3, caja: -13, hats: -1 } }) }), loopMapa(mapa(), { despues: mapa({ sube: juntos(BATERIA, -7) }) })],
          correcta: 1,
          explicacion: 'Bajaron los tres **lo mismo**. Eso hace un **bus**: junta varios sonidos en un solo fader.',
        },
      ],
    },

    {
      tipo: 'mapa',
      titulo: 'El mapa',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Cada sonido viaja por su cable. Toca un bus.',
        ayuda: 'Apaga un bus',
        mapa: mapa(),
        zonas: [
          { nombre: 'Sin batería', bateria: [NADA, -30], musica: [-10, 6] },
          { nombre: 'Sin música', bateria: [-10, 6], musica: [NADA, -30] },
          { nombre: 'Todo junto', bateria: [-10, 6], musica: [-10, 6] },
        ],
        tituloBien: 'Canal, bus, Máster',
        mensaje: 'Si se apaga un bus, se calla **todo lo que pasa por él**. El 808 siguió: va directo.',
      },
    },

    {
      tipo: 'mapa',
      titulo: 'Arma el bus',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'La batería tapa todo. **Júntala** en su bus y bájala con un dedo.',
            desde: mapa({ sale: DIRECTO, sube: FUERTE }),
            meta: { sale: BUS_BATERIA, faders: { bateria: [-10, -4], musica: [NADA, 6] } },
            textos: { bateria: ['Ya están juntos. Ahora **baja su fader** hasta que se oiga la melodía.', 'Te pasaste: ahora la batería **casi no se oye**.'] },
            quien: ['bateria'],
            bien: '¡Juntos!',
            explicacion: 'Bajaron los tres a la vez y su balance **quedó igual**.',
          },
        ],
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Con quién va?',
      cajas: [
        { id: 'bateria', nombre: 'Batería' },
        { id: 'bajos', nombre: 'Bajos' },
        { id: 'musica', nombre: 'Música' },
        { id: 'voces', nombre: 'Voces' },
      ],
      ayuda: 'Toca un sonido y luego su bus',
      rondas: [
        {
          pregunta: '¿A quién quieres mover **junto con** quién?',
          fichas: [
            { nombre: 'Palmas', caja: 'bateria' },
            { nombre: 'Shaker', caja: 'bateria' },
            { nombre: '808', caja: ['bajos', 'bateria', 'musica'] },
            { nombre: 'Bajo', caja: ['bajos', 'musica'] },
            { nombre: 'Pad', caja: 'musica' },
            { nombre: 'Guitarra', caja: 'musica' },
            { nombre: 'Coros', caja: 'voces' },
            { nombre: 'Voz doble', caja: 'voces' },
          ],
          explicacion: 'Lo que quieres mover junto, **va junto**. El 808 puede ir solo, con el bombo o con la música: las tres valen.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Uno o todo el grupo?',
      rondas: [
        {
          ...cambia(juntos(BATERIA, -8)),
          pregunta: 'Un compás normal y otro con algo **más bajito**. **¿Qué bajó?**',
          opciones: OPCIONES_GRUPO,
          correcta: 1,
          pista: 'Sigue **los hats**: ¿también se fueron?',
          explicacion: 'Bajaron **los tres**: bombo, caja y hats. Alguien movió su bus.',
        },
        {
          ...cambia({ acordes: -9 }),
          pregunta: 'Otra vez. **¿Qué bajó?**',
          opciones: OPCIONES_GRUPO,
          correcta: 2,
          pista: '¿Todavía puedes **tararear la melodía** igual de fuerte?',
          explicacion: 'Se fueron **los acordes**; la melodía sigue en su lugar.',
        },
        {
          ...cambia({ caja: -8 }),
          pregunta: 'La última. **¿Qué bajó?**',
          opciones: OPCIONES_GRUPO,
          correcta: 0,
          pista: 'Compara el **bombo** en los dos compases.',
          explicacion: 'El bombo y los hats no se movieron: solo **la caja**.',
        },
      ],
    },

    {
      tipo: 'mapa',
      titulo: 'Suena dos veces',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'El **bombo** suena de más. ¿Por dónde llega?',
            desde: mapa({ sale: doble('bombo', 'bateria') }),
            meta: { sale: EN_GRUPOS, faders: CERCA_DE_0 },
            quien: ['bombo'],
            bien: '¡Un solo camino!',
            explicacion: 'Bajó **6 dB** sin tocar su fader, y otra vez obedece al bus.',
          },
          {
            idea: 'Apaga la música: algo **no se calla**.',
            desde: mapa({ sale: doble('melodia', 'musica') }),
            meta: { sale: EN_GRUPOS, faders: CERCA_DE_0 },
            quien: ['melodia'],
            bien: '¡Ya obedece!',
            explicacion: 'La melodía también iba **directo** al Máster, por fuera de su bus.',
          },
        ],
      },
    },

    // --- Un efecto para todos ---
    {
      tipo: 'efecto',
      titulo: 'El bus escucha la suma',
      fuente: loopMapa(mapa()),
      canal: 'bateria',
      efectos: [compresor({ umbral: 0, ratio: 4, ataque: 0.01, release: 0.18, rodilla: 6 })],
      perillas: ['umbral'],
      vista: 'curva',
      objetivo: {
        tipo: 'explorar',
        medidor: 'reduccion',
        instruccion: 'Un compresor en el **bus de batería**. Baja el **umbral** y sigue a los hats.',
        zonas: [
          { nombre: 'Nada', reduccion: { hasta: 0.4 } },
          { nombre: 'Pegamento', reduccion: { desde: 1, hasta: 4 } },
          { nombre: 'Se agachan', reduccion: { desde: 9 } },
        ],
        tituloBien: 'Oye a los tres juntos',
        mensaje: 'Con poco, los sonidos **se pegan**. Con mucho, cada bombo **agacha también a los hats**.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Cada uno o juntos',
      parrafos: ['La misma **suciedad**, primero en cada canal y luego en el bus.'],
      sonidos: [
        loopMapa(mapa(), { cual: BATERIA, etiqueta: 'Limpia' }),
        loopMapa(mapa(), { cual: BATERIA, etiqueta: 'En cada canal', efectos: Object.fromEntries(BATERIA.map((id) => [id, EN_CADA_UNO])) }),
        loopMapa(mapa(), { cual: BATERIA, etiqueta: 'En el bus', efectos: { bateria: EN_EL_BUS } }),
      ],
      nota: 'En el bus los sonidos se ensucian **entre ellos**. Por eso se oye como una sola batería.',
    },

    {
      tipo: 'elegir',
      titulo: '¿En el canal o en el bus?',
      rondas: [
        {
          sonidos: problema({ hats: 11 }, 'El beat'),
          pregunta: 'Los **hats** pican. **¿Dónde pones el EQ?**',
          opciones: DONDE,
          correcta: 0,
          pista: '¿Cuántos sonidos tienen el problema?',
          explicacion: 'El problema es **de uno**. En el bus, también le quitarías brillo a la caja.',
        },
        {
          sonidos: [loopMapa(mapa(), { cual: BATERIA, etiqueta: 'La batería' })],
          pregunta: 'La batería suena a **tres sonidos sueltos**. **¿Dónde pones un compresor suave?**',
          opciones: DONDE,
          correcta: 1,
          pista: 'Tiene que **escuchar a los tres** a la vez.',
          explicacion: 'En el bus escucha **la suma**, y los mueve juntos. En cada canal no sabría de los demás.',
        },
        {
          sonidos: problema({ caja: -9 }, 'El beat'),
          pregunta: 'A la **caja** le falta golpe. **¿Dónde lo arreglas?**',
          opciones: DONDE,
          correcta: 0,
          pista: 'El bombo y los hats están bien.',
          explicacion: 'Es **solo la caja**. En el bus, el bombo también cambiaría.',
        },
        {
          sonidos: problema({ acordes: 8, melodia: 8 }, 'El beat'),
          pregunta: 'La **melodía y los acordes** tapan a la batería. **¿Qué fader bajas?**',
          opciones: ['El de la melodía', 'El del bus de batería', 'El del bus de música', 'El del Máster'],
          correcta: 2,
          pista: 'Entre ellos dos **se llevan bien**.',
          explicacion: 'Bajan los dos y **su balance no cambia**: para eso está el bus.',
        },
      ],
    },

    // --- Mandar una copia ---
    {
      tipo: 'fader',
      titulo: '¿Antes o después del fader?',
      objetivo: {
        rondas: [
          { id: 'melodia', antes: false, manda: 1.4, explicacion: 'La reverb se fue **con ella**: su copia sale después. Es lo normal en FL Studio.' },
          { id: 'caja', antes: true, manda: 1.4, explicacion: 'La caja ya no está y su reverb **sigue ahí**: la copia sale antes de llegar al fader.' },
          { id: 'melodia', antes: true, manda: 1, explicacion: 'Queda solo **el cuarto**, sin la melodía. Sirve para que algo suene muy lejos.' },
        ],
      },
    },

    {
      tipo: 'mapa',
      titulo: 'La reverb que se queda',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'Baja la **batería** hasta «Nada». Algo sigue ahí: **arréglalo**.',
            desde: mapa({ manda: { caja: 2 }, antes: true, cuarto: 'master' }),
            meta: { sale: EN_GRUPOS, cuarto: 'bateria', faders: CERCA_DE_0 },
            quien: ['cuarto'],
            bien: '¡Ahora se van juntas!',
            explicacion: 'El bus baja la batería **con todo y su cuarto**.',
          },
          {
            idea: 'La reverb es de la **melodía**. Baja la música: ¿se va?',
            desde: mapa({ manda: { melodia: 1.6 }, cuarto: 'bateria' }),
            meta: { sale: EN_GRUPOS, cuarto: 'musica', faders: CERCA_DE_0 },
            quien: ['cuarto'],
            bien: '¡En su bus!',
            explicacion: 'Estaba con la batería: apagarla **le quitaba el cuarto** a la melodía.',
          },
        ],
      },
    },

    {
      tipo: 'mapa',
      titulo: 'El eco también va al cuarto',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'La melodía tiene **eco**. Manda ese eco a la **reverb**.',
        ayuda: 'Escúchalo así y luego conecta el eco',
        mapa: mapa({ manda: { caja: 0.7, acordes: 0.5 }, cuarto: 'master', eco: { manda: { melodia: 0.7 }, a: 'musica', alCuarto: 0 } }),
        zonas: [
          { nombre: 'Eco seco', alCuarto: false },
          { nombre: 'Eco en el cuarto', alCuarto: true },
        ],
        tituloBien: 'El mismo lugar',
        mensaje: 'Seco, el eco parece **pegado encima**. Con un poco de reverb, rebota en el **mismo cuarto** que los demás.',
      },
    },

    // --- Tuya ---
    {
      tipo: 'mapa',
      titulo: 'Tu mapa',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Dos buses y una reverb, desde cero. A tu gusto.',
        mapa: mapa({ sale: DIRECTO, manda: {}, cuarto: 'master' }),
        tituloBien: 'Tu Mixer, en orden',
        mensaje: 'Con dos faders mueves **todo el beat**. Este mapa te sirve para la siguiente canción.',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'Se corta en seco', emociones: 'Alguien apagó la luz', ejemplos: 'Un golpe, un final de verdad', sonido: loopMapa(mapa(), { corta: true }) },
        { etiqueta: 'Su reverb se queda', emociones: 'El lugar sigue ahí, pero ya no hay nadie', ejemplos: 'Un salón vacío después de la fiesta', sonido: loopMapa(mapa({ manda: CON_CUARTO, cuarto: 'master' }), { corta: true }) },
      ],
      nota: 'La reverb que se quedaba era un **error**. Hecha a propósito, cuenta algo.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu Mixer',
      parrafos: [
        'Un **bus** es otro canal del Mixer. Elige el sonido y haz **clic derecho** en el interruptor de envío del bus: va **solo** ahí.',
        'El **clic normal** suma un cable y deja el del Máster: así un sonido llega **dos veces**.',
        'Para mandar una **copia** a la reverb sí quieres el clic normal. Gira su perilla para elegir cuánto.',
      ],
      nota: 'En FL los envíos salen **después** del fader. Para sacarlos antes está el plugin **Fruity Send**.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: ordena tu Mixer',
      minutos: 20,
      objetivo: 'Mover un beat completo con dos faders.',
      pasos: [
        'Abre el beat de la **P4.1**. Escoge un canal vacío y ponle de nombre **BATERÍA**; otro, **MÚSICA**.',
        'Manda ahí tus canales con **clic derecho** en el interruptor de envío del bus, para que dejen de ir directo al Máster.',
        'Mueve **solo los dos faders** de los buses hasta que el beat quede parejo.',
        'Pon un compresor suave en BATERÍA: **1 a 2 dB** de reducción.',
        'En otro canal pon una reverb **100 % mojada** y mándale un poco de la caja y la melodía.',
        'Silencia BATERÍA: **¿qué se quedó sonando?**',
        'Guarda el proyecto vacío como **plantilla**, para no volver a armarlo.',
      ],
      consejo: 'Dale el mismo color a los canales que van al mismo bus: el mapa se ve de un vistazo.',
      reflexion: '¿Qué mueves más seguido: un sonido, o un grupo entero?',
    },
  ],
}
