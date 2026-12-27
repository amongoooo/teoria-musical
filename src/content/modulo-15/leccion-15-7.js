// Lección 15.7 (se ve como P4.7) — El máster y los LUFS.
// Propuesta aprobada: https://claude.ai/artifact/SWUsVAMCbcfPUVo5FG68Nn (todo como se recomendó: una zona en vez de un número, las reglas de una sola
// plataforma, el limitador como estrella y, después, tu máster en la Caja de ritmos). Las cuentas, en theory/master.js. Trae «El muro» (S56),
// «Dos másters» (S57), «Tres relojes» (L30) y «Entre los puntos» (L31).
import { MEZCLA, conDano, oye } from '../../theory/master.js'

/** Mezcla y máster, igual de fuertes. */
const danado = (que, resto) => ({
  sonidos: [oye([MEZCLA, conDano(que)], 'Mezcla y máster')],
  opciones: ['Se murió el golpe', 'Truena', 'Respira con el bombo'],
  mezcla: { master: [MEZCLA, conDano(que)] },
  ...resto,
})
const dos = (a, b, etiquetas = ['Primera', 'Segunda']) => ({ sonidos: [oye(a, etiquetas[0]), oye(b, etiquetas[1])], mezcla: { master: [a, b] } })
const AIRE = { empuje: 4 }
const FUERTE = { empuje: 15 }

export default {
  id: '15.7',
  modulo: 15,
  titulo: 'El máster y los LUFS',
  subtitulo: 'Fuerte, pero con aire',
  minutos: 17,
  resumen: [
    'El **pico** dice qué tan alto brinca. Los **LUFS**, qué tan fuerte la sientes.',
    'El **limitador** es un muro: subes la canción y nada pasa del techo.',
    'Si lo aplastas de más, pierdes **el golpe**. Compara siempre igual de fuerte.',
    'La plataforma **empareja**: lo que ganaste aplastando, te lo quita.',
    'Techo en **−1 dB**, y si un solo sonido hace trabajar al muro, arréglalo **en la mezcla**.',
  ],
  pasos: [
    // --- Qué tan fuerte es fuerte ---
    {
      tipo: 'elegir',
      titulo: 'El mismo pico, otra fuerza',
      rondas: [
        {
          pregunta: 'Las dos llegan **al mismo pico**. **¿Cuál sientes más fuerte?**',
          ...dos({}, { empuje: 8 }),
          opciones: ['La primera', 'La segunda'],
          correcta: 1,
          explicacion: 'Brincan igual de alto, pero la segunda está **llena** todo el tiempo.',
        },
        {
          pregunta: 'Otra vez, el **mismo pico**. **¿Cuál sientes más fuerte?**',
          ...dos({ solo: ['acordes'], hasta: -1 }, { solo: ['caja'], hasta: -1 }, ['Acordes', 'Caja']),
          opciones: ['Los acordes', 'La caja'],
          correcta: 0,
          explicacion: 'La caja brinca y **se va**; los acordes se quedan. El oído promedia: eso miden los **LUFS**.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Tres relojes',
      parrafos: ['Los **LUFS** miden qué tan fuerte lo siente el oído. Mientras más cerca de 0, más fuerte.'],
      relojes: true,
      nota: 'Cuando alguien dice «mi canción está a −10», habla de **toda la canción**.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál mide más?',
      rondas: [
        {
          pregunta: 'Traen **la misma energía**. **¿Cuál mide más LUFS?**',
          ...dos({ solo: ['grave'], llena: -20 }, { solo: ['melodia'], llena: -20 }, ['Bombo y 808', 'Melodía']),
          opciones: ['El bombo y el 808', 'La melodía', 'Miden igual'],
          correcta: 1,
          pista: 'Los LUFS miden **lo que sientes**, no lo que gasta la bocina.',
          explicacion: 'Tu oído es menos sensible al **grave**, y el medidor lo imita. Un 808 enorme llena el máster y casi no suma.',
        },
        {
          pregunta: 'La misma canción. **¿Qué parte mide más?**',
          ...dos({ parte: 'verso' }, { parte: 'coro' }, ['Verso', 'Coro']),
          opciones: ['El verso', 'El coro', 'Miden igual'],
          correcta: 1,
          pista: '¿En cuál tocan **todos**?',
          explicacion: 'Por eso se mide **toda** la canción: si solo mides el verso, te engañas.',
        },
        {
          pregunta: 'La segunda es igual, pero empieza con **tres segundos callados**. **¿Cuál mide más?**',
          sonidos: [oye({}, 'Primera'), oye({ callado: 3 }, 'Segunda')],
          opciones: ['La primera', 'La segunda', 'Miden igual'],
          correcta: 2,
          pista: '¿Un silencio te hace sentir la canción **más bajita**?',
          explicacion: 'El medidor **no cuenta los silencios**. Dejar aire al principio no baja tu número.',
        },
      ],
    },

    // --- El muro ---
    {
      tipo: 'muro',
      titulo: 'Empuja',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Sube la mezcla **contra el techo** hasta que se rompa.',
        zonas: [
          { nombre: 'Crece', baja: [2, 6] },
          { nombre: 'Se aprieta', baja: [7, 11] },
          { nombre: 'Sin golpe', baja: [13, 20] },
        ],
        tituloBien: 'Nada pasa del techo',
        mensaje: 'Eso es un **limitador**: subes todo y él baja lo que se pasa. En oro, lo que aplastó. Con «Al parejo» se oye lo que perdiste.',
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le pasó?',
      rondas: [
        danado('golpe', {
          pregunta: 'La mezcla y luego su máster, **igual de fuertes**. **¿Qué le pasó?**',
          correcta: 0,
          pista: 'Busca el **bombo y la caja**: ¿siguen saltando?',
          explicacion: 'El muro aplastó las puntas. Todo quedó **a la misma altura**.',
        }),
        danado('truena', {
          pregunta: 'Otro máster. **¿Qué le pasó?**',
          correcta: 1,
          pista: 'Suena **rasposo**, como bocina rota.',
          explicacion: 'Lo que se pasaba **se cortó de tajo**, sin limitador. Eso es recortar.',
        }),
        danado('respira', {
          pregunta: 'El último. **¿Qué le pasó?**',
          correcta: 2,
          pista: 'Sigue a **los acordes**: ¿se quedan quietos?',
          explicacion: 'Cada bombo **agacha todo** y tarda en volver. El limitador suelta muy lento o el grave manda demasiado.',
        }),
      ],
    },

    {
      tipo: 'muro',
      titulo: 'Hasta aquí',
      objetivo: {
        tipo: 'zona',
        rondas: [
          {
            idea: 'Está bien mezclada, pero llega **bajita**. Llévala a la zona.',
            x: { caja: 0 },
            empuje: 0,
            controles: ['empuje'],
            sol: { empuje: 7, caja: 0 },
            bien: '¡Llegó!',
            explicacion: 'Unos **7 dB** de empuje, y el golpe sigue vivo.',
          },
          {
            idea: 'A esta ya **la aplastaron**. Devuélvele el golpe.',
            x: { caja: 0 },
            empuje: 16,
            controles: ['empuje'],
            sol: { empuje: 7, caja: 0 },
            bien: '¡Volvió a pegar!',
            explicacion: 'Con la mitad del empuje regresa el golpe. Perdiste unos LUFS que **no vas a extrañar**.',
          },
          {
            idea: 'El muro trabaja **para uno solo**. Ahora también puedes volver a la mezcla.',
            x: { caja: 10, desde: 10 },
            empuje: 9,
            controles: ['empuje', 'caja'],
            sol: { empuje: 12, caja: -10 },
            bien: '¡Eso!',
            explicacion: 'Bajaste **la caja** en la mezcla y cupo todo lo demás. El máster no arregla eso.',
          },
        ],
      },
    },

    {
      tipo: 'texto',
      titulo: 'Entre los puntos',
      parrafos: ['El audio son **puntos**. La bocina dibuja la **curva** que los une, y a veces se asoma.'],
      puntos: true,
      nota: 'Eso es el **pico real** (true peak). Por eso el techo va en −1 y no en 0.',
    },

    // --- La plataforma empareja ---
    {
      tipo: 'elegir',
      titulo: '¿Cuánto te mueve?',
      rondas: [
        {
          pregunta: 'Spotify deja las canciones cerca de **−14 LUFS**. La tuya llega a **−8**. **¿Qué le hace?**',
          opciones: ['La baja 6 dB', 'La sube 6 dB', 'La deja igual'],
          correcta: 0,
          pista: '−8 es **más fuerte** que −14.',
          explicacion: 'De −8 a −14 hay **6 dB**. Todo lo que aplastaste para ganarlos ya no se nota.',
        },
        {
          pregunta: 'Esta llega justo a **−14**. **¿Qué le hace?**',
          opciones: ['La deja igual', 'La baja un poco', 'La sube hasta −8'],
          correcta: 0,
          pista: 'Es **el mismo número**.',
          explicacion: 'Ya está donde la quiere. No es una regla: es **a dónde te va a llevar**.',
        },
        {
          pregunta: 'Una bajita: **−20 LUFS**, con un pico en **−3 dB**. El tope es −1. **¿Cuánto la sube?**',
          opciones: ['2 dB', '6 dB', 'Nada'],
          correcta: 0,
          pista: 'Su pico no puede pasar de **−1**.',
          explicacion: 'Le faltan 6, pero su pico solo deja subir **2**. Se queda más bajita que las demás.',
        },
      ],
    },

    {
      tipo: 'masters',
      titulo: 'Dos másters',
      objetivo: {
        rondas: [
          {
            idea: 'En la plataforma, ¿cuál suena **más fuerte**?',
            m: [FUERTE, AIRE],
            es: 2,
            pista: 'Eso era en tu programa. Vuelve a oírlos **allá**.',
            explicacion: 'La plataforma los deja en −14 **a los dos**. Tanto aplastar, para nada.',
          },
          {
            idea: 'Allá, ¿cuál **pega más**?',
            m: [AIRE, FUERTE],
            es: 0,
            pista: 'Fíjate en los golpes: ¿a cuál le quedan **puntas**?',
            explicacion: 'Miden lo mismo, pero uno conserva **sus golpes** y el otro es un ladrillo bajito.',
          },
          {
            idea: 'Uno se entregó **bajito**. Allá, ¿cuál suena más fuerte?',
            m: [{ caja: 9, desde: 10 }, AIRE],
            es: 1,
            pista: 'Uno tiene un pico altísimo que **ya casi toca el techo**.',
            explicacion: 'Al bajito casi no lo suben: **su pico** ya no deja más.',
          },
        ],
      },
    },

    // --- Tu máster ---
    {
      tipo: 'clasificar',
      titulo: '¿Mezcla o máster?',
      cajas: [
        { id: 'mezcla', nombre: 'En la mezcla' },
        { id: 'master', nombre: 'En el máster' },
      ],
      ayuda: 'Toca una y luego su lugar',
      rondas: [
        {
          pregunta: '¿Dónde se arregla cada cosa?',
          fichas: [
            { nombre: 'La voz está tapada', caja: 'mezcla' },
            { nombre: 'El 808 retumba', caja: 'mezcla' },
            { nombre: 'La caja se dispara', caja: 'mezcla' },
            { nombre: 'Toda llega bajita', caja: 'master' },
            { nombre: 'Le falta una pizca de brillo a todo', caja: 'master' },
            { nombre: 'Tus dos canciones no emparejan', caja: 'master' },
          ],
          explicacion: 'Si es **un sonido**, vuelve a la mezcla. Si es **toda la canción**, es del máster.',
        },
      ],
    },

    {
      tipo: 'cadena',
      titulo: 'El muro va al final',
      objetivo: {
        tipo: 'master',
        rondas: [
          {
            idea: 'Hay un muro y aun así **algo se asoma**. Que nada pase.',
            desde: ['muro', 'eq', 'pega'],
            bien: '¡Nada se asoma!',
            explicacion: 'Lo que sube después del muro **se vuelve a pasar**. El limitador cierra la fila.',
          },
          {
            idea: 'Ahora con medidor. Que lea **lo que de verdad sale**.',
            desde: ['medidor', 'muro', 'pega', 'eq'],
            bien: '¡Ese es tu número!',
            explicacion: 'El medidor solo sabe **lo que le llega**. Va hasta el final, después del muro.',
          },
        ],
      },
    },

    {
      tipo: 'muro',
      titulo: 'Tu máster',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Una canción completa. **¿Hasta dónde la empujas?**',
        tituloBien: 'Tu decisión',
      },
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        {
          etiqueta: 'Aplastada',
          emociones: 'Grita todo el tiempo',
          ejemplos: 'Emociona diez segundos y luego quieres bajarle',
          sonido: oye({ empuje: 16, a: -14 }),
        },
        {
          etiqueta: 'Con aire',
          emociones: 'Pega y te suelta',
          ejemplos: 'Te deja sitio para que el coro llegue',
          sonido: oye({ empuje: 4, a: -14 }),
        },
      ],
      nota: 'Aplastar también es un estilo: hay géneros que **quieren** ese ladrillo. Que sea porque te gusta, no por ganar volumen.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu Máster',
      parrafos: [
        '**Fruity Limiter** en modo **LIMIT**, en el último lugar del Máster. **GAIN** es el empuje y **CEIL**, el techo: ponlo en −1 dB.',
        'Para ver los LUFS, pon un medidor **después**: **Wave Candy** en modo ITU-R BS.1770, o **Youlean Loudness Meter**, que tiene versión gratis.',
        'Mide la canción **completa**, de principio a fin.',
      ],
      nota: 'Spotify recomienda −14 LUFS; mucha música sale **entre −12 y −9**. Las dos cosas están bien si el golpe sigue vivo.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu primer máster',
      minutos: 25,
      objetivo: 'Llevar una canción tuya a buen volumen sin matarle el golpe.',
      pasos: [
        'Quita lo que tengas en el Máster y revisa que ahí **nada pase de 0 dB**.',
        'Pon un **Fruity Limiter** en modo LIMIT, al final de todo, con CEIL en **−1 dB**.',
        'Pon un **medidor de LUFS** después.',
        'Toca la canción **completa** y apunta su número.',
        'Sube **GAIN** poco a poco hasta que el golpe empiece a morir, y **regrésate un poco**.',
        'Compara con y sin limitador, **igual de fuertes**.',
        'Si un solo sonido hace trabajar al muro, arréglalo **en la mezcla**.',
        'Guarda dos versiones: una **con aire** y una **más fuerte**.',
      ],
      consejo: 'Haz el máster otro día, con el oído descansado. Lo que ayer sonaba enorme, hoy a veces suena apretado.',
      reflexion: '¿Cuál de las dos versiones pondrías dos veces seguidas?',
    },
  ],
}
