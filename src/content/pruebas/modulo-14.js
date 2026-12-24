// Prueba rápida «¿Ya lo sabes?» · banco de Producción 2 (módulo 14, «Efectos»).
// 3 preguntas por lección (la prueba toma una al azar). Formato: rondas de `elegir` (src/content/FORMATO.md).
// Los sonidos con `efectos` pasan por la cadena de audio/efectos.js.
import { BEAT } from '../../theory/frecuencias.js'
import { con808 } from '../../theory/rack.js'

const AM = ['A3', 'C4', 'E4']
/** Un loop con aire (bombo, palmas y un acorde corto) para oír la cola de una reverb. */
const suelto = (mezcla, etiqueta) => ({
  ...con808({ kick: [0, 10], clap: [8] }, [], { bpm: 90, acordes: [{ notas: AM, paso: 0, pasos: 2 }], etiqueta }),
  efectos: [{ tipo: 'reverb', mezcla, decay: 2.5 }],
})
/** El beat entero de la P2.2 (una vuelta) con un EQ. */
const beatEq = (efectos) => ({ ...BEAT, compases: 1, etiqueta: 'Escuchar', efectos })
export default {
  '14.1': [
    {
      pregunta: 'Pruebas un compresor y con él todo **suena mejor**, pero también más fuerte. **¿Qué haces?**',
      opciones: [
        'Igualo el volumen y vuelvo a comparar',
        'Lo dejo: más fuerte es mejor',
        'Subo todo lo demás para que esté parejo',
        'Le subo el Mix al 100 %',
      ],
      correcta: 0,
      explicacion: 'El oído cree que **más fuerte es mejor**: compara siempre **al mismo volumen** (Output, Trim o Auto gain).',
    },
    {
      pregunta: 'La misma reverb. **¿Cuánto Mix tiene?**',
      sonidos: [suelto(1, 'Escuchar')],
      opciones: ['Poca', 'Media', 'Toda'],
      ordenFijo: true,
      correcta: 2,
      explicacion: '**Toda**: solo queda la cola y el golpe se va lejos. Casi siempre se usa poca.',
    },
    {
      pregunta: 'Quieres que la batería, la voz y los acordes compartan **la misma reverb**. **¿Cómo la pones?**',
      opciones: ['Por envío, en un bus', 'Un insert en cada canal', 'En el máster', 'Antes del EQ de cada canal'],
      correcta: 0,
      explicacion: 'Por **envío**: cada canal manda una copia al bus de la reverb, y eliges cuánto le toca a cada uno.',
    },
  ],  '14.2': [
    {
      pregunta: 'Los acordes **tapan** al 808 y todo suena turbio. **¿Por dónde empiezas?**',
      opciones: [
        'Un corte ancho de 3–5 dB en 200–500 Hz de los acordes',
        'Subir 6 dB los agudos de los acordes',
        'Un pasa-bajos en 1 kHz al 808',
        'Subir el volumen del 808',
      ],
      correcta: 0,
      explicacion: 'Eso es **barro** (200–500 Hz): primero **quita** en los acordes, luego decide si algo necesita subir.',
    },
    {
      pregunta: 'El beat con un EQ mal puesto. **¿Qué le pasa?**',
      sonidos: [beatEq([{ tipo: 'filtro', modo: 'highpass', frecuencia: 500 }])],
      opciones: ['Con barro', 'Chillón', 'Apagado', 'Delgado'],
      ordenFijo: true,
      correcta: 3,
      explicacion: '**Delgado**: un pasa-altos muy alto se llevó el 808 y el cuerpo.',
    },
    {
      pregunta: 'Un sonido tiene una frecuencia que **chilla** y no sabes dónde está. **¿Qué haces?**',
      opciones: [
        'Subo una campana angosta, la barro y corto donde chille',
        'Bajo todos los agudos con una estantería',
        'Subo una campana ancha en los graves',
        'Le pongo un pasa-altos en 2 kHz',
      ],
      correcta: 0,
      explicacion: '**Barrer**: campana angosta y subida, la mueves hasta que salte y ahí la **cortas**.',
    },
  ],
  '14.3': [
    {
      pregunta: 'Quieres que un sonido tenga **más presencia**, que suene natural. **¿Cómo subes?**',
      opciones: ['Ancho y poquito: +2–3 dB con Q baja', 'Angosto y fuerte: +12 dB con Q alta', 'Con un pasa-altos', 'Subiendo el fader'],
      correcta: 0,
      explicacion: '**Ancho y poquito**: un realce ancho suena a color; uno angosto y fuerte, a pitido.',
    },
    {
      pregunta: 'El bombo y el 808 se tapan. **¿Quién manda en 50 Hz?**',
      opciones: ['El 808', 'El bombo', 'Los dos por igual', 'Ninguno'],
      correcta: 0,
      explicacion: 'El **808** manda en el sub (40–60 Hz); el bombo, en el golpe (~100 Hz). Por eso el bombo lleva un pasa-altos suave y el 808 un corte en 100 Hz.',
    },
    {
      pregunta: '**¿Qué hace un EQ dinámico** en el canal del 808?',
      opciones: ['Baja una banda solo cuando pega el bombo', 'Sube todo el 808 cuando no hay bombo', 'Corta siempre la misma banda', 'Le pone compresión a todo el beat'],
      correcta: 0,
      explicacion: 'Escucha al bombo y **baja la banda solo en cada golpe**; luego vuelve. Corta solo cuando hace falta.',
    },
  ],
  '14.4': [
    {
      pregunta: 'Umbral **−20 dB**, ratio **4:1**. Entra un golpe a **−8 dB**. **¿A cuánto sale?**',
      opciones: ['−17 dB', '−8 dB', '−20 dB', '−11 dB'],
      correcta: 0,
      explicacion: 'Se pasa **12 dB** del umbral; con 4:1 quedan **3**: sale a **−17 dB** (bajó 9).',
    },
    {
      pregunta: 'Quieres que el bombo tenga **pegada** con el compresor. **¿Qué ataque usas?**',
      opciones: ['Lento (~30 ms): el golpe pasa y luego baja', 'El más rápido (~0,1 ms)', 'Da igual el ataque', 'Ninguno: subo el release'],
      correcta: 0,
      explicacion: 'Un ataque **lento** deja pasar el principio del golpe; uno muy rápido lo **aplasta**.',
    },
    {
      pregunta: 'Después de comprimir, **¿para qué subes la Salida?**',
      opciones: ['Para comparar al mismo volumen que sin compresor', 'Para que comprima más', 'Para que suelte más rápido', 'Para cambiar el umbral'],
      correcta: 0,
      explicacion: 'El compresor **baja el volumen**; la salida lo devuelve. Así comparas sin la trampa de «más fuerte parece mejor».',
    },
  ],
  '14.5': [
    {
      pregunta: 'Quieres más **cuerpo** en la batería **sin perder el golpe**. **¿Qué haces?**',
      opciones: ['Compresión en paralelo: aplastada y mezclada por debajo de lo seco', 'Un compresor con ataque de 0,1 ms en toda la batería', 'Subir el release al máximo', 'Quitar la salida'],
      correcta: 0,
      explicacion: 'En **paralelo** (la perilla **Mix**), lo seco conserva el golpe y lo aplastado suma el cuerpo.',
    },
    {
      pregunta: 'En el **bus** de toda la batería, **¿cuánto suele bajar** el compresor?',
      opciones: ['1 a 3 dB, con ratio bajo y ataque lento', '10 a 15 dB con ratio 20:1', 'Nada: en el bus nunca se comprime', 'Lo que haga falta para que no haya golpes'],
      correcta: 0,
      explicacion: 'En el bus, **poquito**: ratio 2:1, ataque lento, 1–3 dB. Pega los sonidos sin que se note.',
    },
    {
      pregunta: '**¿Qué compresor** es rapidísimo, agresivo y con un poco de color, como el 1176?',
      opciones: ['FET', 'Óptico', 'VCA', 'Un limitador de máster'],
      correcta: 0,
      explicacion: 'El **FET**. El **óptico** (LA-2A) es lento y suave; el **VCA** (SSL de bus), limpio y preciso.',
    },
  ],
  '14.6': [
    {
      pregunta: 'Quieres más **pegada** en **todos** los golpes de la caja, también en los suavecitos. **¿Qué usas?**',
      opciones: ['Un transient shaper con más Ataque', 'Un compresor con el umbral muy alto', 'Una puerta con el release largo', 'Un de-esser en 6 kHz'],
      correcta: 0,
      explicacion: 'El **transient shaper** no tiene umbral: sube el golpe de **todos** por igual. El compresor solo toca lo que pasa del umbral.',
    },
    {
      pregunta: 'Una puerta sobre una batería con ruido de fondo. **¿Dónde va el umbral?**',
      opciones: ['Encima del ruido y debajo del golpe más suave', 'Encima del golpe más fuerte', 'Debajo del ruido', 'En 0 dB siempre'],
      correcta: 0,
      explicacion: 'Encima del **ruido** (para que se cierre entre golpes) y debajo del **golpe más suave** (para que abra en todos).',
    },
    {
      pregunta: 'Las eses de una voz raspan. **¿Qué haces?**',
      opciones: ['Un de-esser entre 5 y 9 kHz que baje 3 a 6 dB', 'Un EQ que baje los agudos todo el tiempo', 'Una puerta con el umbral alto', 'Más Ataque en el transient shaper'],
      correcta: 0,
      explicacion: 'El **de-esser** solo baja cuando hay una ese; el EQ apagaría toda la voz. Más de 6 dB y la voz **cecea**.',
    },
  ],
  '14.7': [
    {
      pregunta: 'Mandas la caja a una reverb y cada cola **se encima con la siguiente caja**. **¿Qué mueves primero?**',
      opciones: ['Bajas el decay', 'Subes el pre-delay', 'Subes el envío', 'Cambias de sala a hall'],
      correcta: 0,
      explicacion: 'El **decay** es cuánto tarda en apagarse la cola: tiene que caber antes del siguiente golpe.',
    },
    {
      pregunta: 'Quieres que la voz tenga un lugar grande pero siga **al frente**. **¿Qué te ayuda?**',
      opciones: ['Un pre-delay de 20 a 60 ms', 'Un Mix de 100 %', 'Quitarle los agudos a la voz', 'Un pre-delay de 0 ms'],
      correcta: 0,
      explicacion: 'Con ese **hueco**, primero llega la voz limpia y luego el cuarto. Pasando de 100 ms ya suena a eco.',
    },
    {
      pregunta: 'Vas a usar **una sola reverb por envío** en un beat. **¿Qué se queda seco?**',
      opciones: ['El bombo y el 808', 'La caja y las palmas', 'La melodía', 'Nada: todo se manda igual'],
      correcta: 0,
      explicacion: 'La cola de los **graves** es lodo: retumba. El bombo y el 808 se quedan secos y a la cola se le cortan los graves.',
    },
  ],
  '14.8': [
    {
      pregunta: 'Tu beat va a **100 BPM** y quieres un eco de **corchea**. **¿Cuántos ms?**',
      opciones: ['150 ms', '300 ms', '450 ms', '600 ms'],
      ordenFijo: true,
      correcta: 1,
      explicacion: '60 000 ÷ 100 = 600 ms la negra. La mitad: **300 ms**.',
    },
    {
      pregunta: 'Una caja en el paso **1** con eco de **corchea con puntillo**. **¿En qué pasos caen los ecos?**',
      opciones: ['3 · 5 · 7', '4 · 7 · 10', '5 · 9 · 13', '2 · 3 · 4'],
      correcta: 1,
      explicacion: 'Con puntillo son **3 pasos**: 1 + 3 = 4, luego 7, luego 10.',
    },
    {
      pregunta: 'La voz tiene eco en **toda** la frase y no se entiende. **¿Qué haces?**',
      opciones: ['Automatizas el envío: solo la última palabra', 'Subes el feedback', 'Le pones más agudos a los ecos', 'Quitas el sync'],
      correcta: 0,
      explicacion: 'El eco necesita un **hueco**: lánzalo solo al final, donde nadie canta.',
    },
  ],
  '14.9': [
    {
      pregunta: 'Saturas un **La** grave. **¿Qué nota nueva es el 3.er armónico?**',
      opciones: ['Mi', 'La', 'Do', 'Re'],
      correcta: 0,
      explicacion: 'El **2.º** es la misma nota una octava arriba; el **3.º**, su quinta: **Mi**.',
      piano: { notas: ['A3', 'E5'], raiz: 'A3' },
    },
    {
      pregunta: 'Tu 808 suena enorme en audífonos y **desaparece en el celular**. **¿Qué haces?**',
      opciones: ['Lo saturo un poco', 'Le subo el volumen', 'Le subo los 50 Hz con el EQ', 'Le pongo reverb'],
      correcta: 0,
      explicacion: 'La bocina no da ese grave por más que subas. Los **armónicos** de la saturación sí se oyen ahí.',
    },
    {
      pregunta: 'La batería tiene **picos muy altos** que no te dejan subirla. **¿Qué los baja sin tocar lo demás?**',
      opciones: ['Un clipper con el umbral justo debajo de los picos', 'Un pasa-bajos', 'Un delay corto', 'Bajar el Mix de la reverb'],
      correcta: 0,
      explicacion: 'El **clipper** solo corta lo que pasa de su umbral: 3 a 6 dB menos de pico y casi suena igual.',
    },
  ],
  '14.10': [
    {
      pregunta: 'Quieres que los **acordes** se agachen con cada bombo. **¿Dónde va el compresor y a quién escucha?**',
      opciones: ['En los acordes, y escucha al bombo', 'En el bombo, y escucha a los acordes', 'En los acordes, y se escuchan a sí mismos', 'En el máster, y escucha a todos'],
      correcta: 0,
      explicacion: 'El compresor va en **quien se agacha**. La **llave** es quien manda: el bombo.',
    },
    {
      pregunta: 'A **120 BPM** hay un bombo cada **500 ms**, y tus acordes **nunca alcanzan a volver**. **¿Qué release pruebas?**',
      opciones: ['Uno de unos 400 ms', 'Uno de 1000 ms', 'Uno de 2000 ms', 'El mismo, con más ratio'],
      correcta: 0,
      explicacion: 'Tienen que volver **antes del siguiente bombo**: un poco menos de 500 ms.',
    },
    {
      pregunta: 'Pones el bombo en **silencio**, pero los acordes **se siguen agachando**. **¿Cómo se llama eso?**',
      opciones: ['Bombo fantasma', 'Compresión en paralelo', 'De-esser', 'Pre-delay'],
      correcta: 0,
      explicacion: 'El **bombo fantasma**: solo existe para mover la llave. No se oye, pero manda.',
    },
  ],
  '14.11': [
    {
      pregunta: 'Una copia del sonido va y viene a unos **3 ms** del original. **¿Qué efecto es?**',
      opciones: ['Flanger', 'Chorus', 'Slapback', 'Trémolo'],
      correcta: 0,
      explicacion: 'De **1 a 6 ms** es **flanger**: la copia está tan cerca que se borra a ratos con el original.',
    },
    {
      pregunta: 'Quieres que un filtro **se abra una sola vez**, justo antes del drop. **¿Qué usas?**',
      opciones: ['Una automatización', 'Un LFO', 'Un sidechain', 'Un phaser'],
      correcta: 0,
      explicacion: 'Lo que pasa **una vez**, en un momento de la canción, se **automatiza**. Un LFO se repetiría sin parar.',
    },
    {
      pregunta: 'Pones un platillo **al revés** antes del beat. **¿Dónde debe terminar?**',
      opciones: ['Justo en el 1', 'Un tiempo antes del 1', 'A la mitad del siguiente compás', 'Da igual'],
      correcta: 0,
      explicacion: 'Crece hasta su final. Si ese final cae **en el 1**, empuja al beat.',
    },
  ],
}
