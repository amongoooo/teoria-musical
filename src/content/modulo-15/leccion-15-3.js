// Lección 15.3 (se ve como P4.3) — Mezclar la batería.
// Propuesta aprobada: https://claude.ai/artifact/V5dY5qkyF4PobZXUH9u8Cq (todo como se recomendó: un punto por sonido, «Solo engaña» con un
// intento, el tono en un paso corto, un nivel más en la práctica Mezcla y, después, «Golpes» en la Caja de ritmos). Las cuentas, en theory/kit.js.
// Trae «Los golpes» (S48) y «Solo engaña» (S49).
import { mapa } from '../../theory/buses.js'
import { espacio } from '../../theory/espacios.js'
import { BIEN, EN_LA, KIT, bomboY808, kit, loopKit } from '../../theory/kit.js'
import { EN_ESCENA, RANGO_DB, enSitio } from '../../theory/mezcla.js'

const campana = (frecuencia, realce, q = 1) => ({ tipo: 'filtro', modo: 'peaking', frecuencia, realce, q })
const LARGOS = { bombo: { golpe: 0.6, cola: 0.8 }, caja: { golpe: 0.7, cola: 0.8 }, hats: { golpe: 0.5, cola: 0.3 } }
const bateria = (k, etiqueta, como) => loopKit(k, { cual: KIT, etiqueta, ...como })

const QUIEN = ['El bombo', 'La caja', 'Los hats']
/** El mismo patrón con otro balance. */
const manda = (sube) => [loopKit(BIEN, { mapa: mapa({ sube }), etiqueta: 'El beat' })]

const MUEVE = ['Menos cola', 'Más golpe', 'Más cuerpo', 'Menos volumen']
/** Un compás bien puesto y otro con un sonido mal, y su dibujo para la respuesta. */
const falta = (id, forma) => {
  const ahora = kit({ [id]: forma })
  return { sonidos: [bateria(BIEN, 'Bien y mal', { despues: ahora })], mezcla: { kit: { id, antes: BIEN, ahora } } }
}
const HATS_FUERTES = 11
const [LADO_HATS, LEJOS_HATS] = EN_ESCENA.hats.sitio

const UN_BOMBO_LARGO = { cola: 0.9, semis: EN_LA }
const UN_BOMBO_CORTO = { cola: 0.12, semis: EN_LA }

export default {
  id: '15.3',
  modulo: 15,
  titulo: 'Mezclar la batería',
  subtitulo: 'Golpe, silencio y lugar',
  minutos: 16,
  resumen: [
    'Lo que pega es el **hueco**: cada golpe se calla antes de que entre el siguiente.',
    'Más rápido el beat, **más cortas** las colas.',
    'Se afina lo que **dura**: un bombo largo sí; uno corto, casi no se nota.',
    'Decide con **todo sonando**: lo que impresiona en solo puede perderse en el beat.',
    'Un **cuarto corto** en el bus hace que tres samples suenen a una sola batería.',
  ],
  pasos: [
    // --- Golpe y silencio ---
    {
      tipo: 'elegir',
      titulo: '¿Cuál pega más?',
      rondas: [
        {
          pregunta: 'El mismo ritmo, con los **mismos golpes**. **¿Cuál pega más?**',
          sonidos: [bateria(LARGOS), bateria(BIEN)],
          correcta: 1,
          explicacion: 'Nadie subió el volumen: solo se callan **antes del siguiente golpe**. Ese hueco es el que pega.',
        },
      ],
    },

    {
      tipo: 'golpes',
      titulo: 'Los golpes',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'De lado, la **cola**. Hacia arriba, el **golpe**.',
        kit: { bombo: { golpe: 0.6, cola: 0.3 }, caja: { golpe: 0.5, cola: 0.35 }, hats: { golpe: 0.5, cola: 0.16 } },
        zonas: [
          { nombre: 'Bombo largo', id: 'bombo', cola: [0.6, 1] },
          { nombre: 'Caja con golpe', id: 'caja', golpe: [0.85, 1] },
          { nombre: 'Hats secos', id: 'hats', cola: [0, 0.07] },
        ],
        tituloBien: 'Golpe y cola',
        mensaje: 'El golpe dice **aquí estoy**. La cola dice cuánto tiempo ocupa.',
      },
    },

    {
      tipo: 'golpes',
      titulo: 'Que quepan',
      objetivo: {
        tipo: 'arreglar',
        rondas: [
          {
            idea: 'El bombo no se calla. Que termine **antes de la caja**.',
            bpm: 92,
            desde: kit({ bombo: { golpe: 0.6, cola: 0.9 } }),
            sol: BIEN,
            quien: ['bombo'],
            bien: '¡Ya respira!',
            explicacion: 'No subiste la caja y **se oye mejor**: el bombo le dejó su lugar.',
          },
          {
            idea: 'La caja **no pega**. Ponla al frente sin tocar su volumen.',
            bpm: 92,
            desde: kit({ caja: { golpe: 0.08, cola: 0.85 } }),
            sol: BIEN,
            quien: ['caja'],
            bien: '¡Ahí está!',
            explicacion: 'Más golpe y menos cola: **parece más fuerte**.',
          },
          {
            idea: 'El mismo beat, ahora a **140**. Las colas ya no caben.',
            bpm: 140,
            desde: { bombo: { golpe: 0.6, cola: 0.31 }, caja: { golpe: 0.7, cola: 0.46 }, hats: { golpe: 0.5, cola: 0.31 } },
            sol: { bombo: { golpe: 0.6, cola: 0.19 }, caja: { golpe: 0.7, cola: 0.24 }, hats: { golpe: 0.5, cola: 0.06 } },
            quien: KIT,
            bien: '¡Cupieron!',
            explicacion: 'Entre más rápido va el beat, **más cortos** los golpes.',
          },
        ],
      },
    },

    {
      tipo: 'golpes',
      titulo: 'Ponla como la oíste',
      objetivo: {
        tipo: 'igualar',
        instruccion: 'Escucha la **original** y mueve la tuya hasta que suene igual.',
        rondas: [
          { id: 'caja', desde: kit({ caja: { golpe: 0.35, cola: 0.5 } }), meta: { golpe: 0.95, cola: 0.11 }, explicacion: 'Mucho golpe y casi nada de cola: **seca**, pegada a ti.' },
          { id: 'caja', desde: kit({ caja: { golpe: 0.7, cola: 0.2 } }), meta: { golpe: 0.15, cola: 0.7 }, explicacion: 'Poco golpe y mucha cola: más que pegar, **se derrama**.' },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: 'Un bombo con nota',
      rondas: [
        {
          pregunta: 'Un bombo **largo** encima del 808. **¿En cuál se llevan bien?**',
          sonidos: [bomboY808({ ...UN_BOMBO_LARGO, semis: EN_LA + 1 }), bomboY808(UN_BOMBO_LARGO)],
          correcta: 1,
          explicacion: 'Los dos dan **la misma nota**. En el otro, el bombo va medio tono arriba y el grave **tiembla**.',
        },
        {
          pregunta: 'Los mismos dos bombos, ahora **cortos**. **¿Cuánto cambia uno del otro?**',
          sonidos: [bomboY808({ ...UN_BOMBO_CORTO, semis: EN_LA + 1 }, 'Medio tono arriba'), bomboY808(UN_BOMBO_CORTO, 'Afinado')],
          opciones: ['Casi nada', 'Mucho', 'Uno desaparece'],
          correcta: 0,
          pista: 'Fíjate en el **grave**: ¿tiembla?',
          explicacion: 'Tan corto, el oído no alcanza a oír su nota. **Se afina lo que dura.**',
        },
      ],
    },

    // --- Cada quien su parte ---
    {
      tipo: 'elegir',
      titulo: '¿Quién manda?',
      rondas: [
        {
          sonidos: manda({ bombo: 5, caja: -6, hats: -5 }),
          pregunta: 'El mismo patrón con otro balance. **¿Quién lleva el ritmo?**',
          opciones: QUIEN,
          correcta: 0,
          pista: '¿Qué golpe seguirías con el **pie**?',
          explicacion: 'Manda **el bombo**, como en el house: se baila desde abajo.',
        },
        {
          sonidos: manda({ bombo: -6, caja: -7, hats: 9 }),
          pregunta: 'Otra vez. **¿Quién manda ahora?**',
          opciones: QUIEN,
          correcta: 2,
          pista: '¿Qué se oye **sin parar**?',
          explicacion: 'Mandan **los hats**, como en mucho trap: el ritmo se siente rápido aunque el tempo no cambió.',
        },
        {
          sonidos: manda({ bombo: -5, caja: 6, hats: -5 }),
          pregunta: 'La última. **¿Quién manda?**',
          opciones: QUIEN,
          correcta: 1,
          pista: '¿Dónde darías la **palma**?',
          explicacion: 'Manda **la caja**, como en el rock: el 2 y el 4 van al frente.',
        },
      ],
    },

    {
      tipo: 'efecto',
      titulo: 'Cuerpo y chasquido',
      fuente: bateria(BIEN),
      canal: 'caja',
      efectos: [campana(1500, 10, 1.2)],
      perillas: ['frecuencia'],
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un EQ solo en la **caja**. Llévalo de abajo hacia arriba.',
        zonas: [
          { nombre: 'Gorda', clave: 'frecuencia', desde: 130, hasta: 260 },
          { nombre: 'De cartón', clave: 'frecuencia', desde: 400, hasta: 800 },
          { nombre: 'Filosa', clave: 'frecuencia', desde: 4000 },
        ],
        tituloBien: 'Tres cajas en una',
        mensaje: 'Abajo está su **cuerpo**, en medio lo que suena a **caja de cartón** y arriba el **chasquido**.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'La caja que silba',
      fuente: bateria(BIEN),
      canal: 'caja',
      // El pitido escondido (se elige uno al abrir el paso) y la campana que se barre.
      efectos: [campana(1100, 18, 16), campana(300, 10, 6)],
      efecto: 1,
      perillas: ['frecuencia', 'realce'],
      objetivo: {
        tipo: 'encontrar',
        resonancia: [800, 1100, 1700],
        instruccion: 'La caja deja un **pitido**. Barre hasta que salte y luego **baja** la ganancia ahí.',
        tituloBien: '¡Ya no silba!',
        mensaje: 'Un corte **angosto** quita el pitido y deja el cuerpo donde estaba.',
      },
    },

    {
      tipo: 'solo',
      titulo: 'Solo engaña',
      objetivo: {
        rondas: [
          { id: 'bombo', buena: 1, idea: '¿Qué **bombo** se queda en el beat?', notas: ['Nada se asoma', 'Su clic se asoma'], explicacion: 'La A es enorme sola. Con todos **choca con el 808** y arriba no tiene con qué asomarse.' },
          { id: 'caja', buena: 0, idea: '¿Qué **caja** se queda?', notas: ['Tiene cuerpo', 'Solo un clic'], explicacion: 'Esta vez no hubo trampa: también gana **con todos**. Por eso se oye, no se adivina.' },
          { id: 'hats', buena: 1, idea: '¿Qué **hats** se quedan?', notas: ['Tapan lo de arriba', 'Marcan y se quitan'], explicacion: 'La A brilla sola. Con todos es un **soplido** encima del beat.' },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Qué le falta?',
      rondas: [
        {
          ...falta('bombo', { golpe: 0.6, cola: 0.95 }),
          pregunta: 'Un compás bien y otro mal. Al **bombo**, **¿qué le mueves?**',
          opciones: MUEVE,
          correcta: 0,
          pista: '¿Se calla **antes** de la caja?',
          explicacion: 'Pisa a la caja. Con **menos cola** caben los dos.',
        },
        {
          ...falta('caja', { golpe: 0.02, cola: 0.28 }),
          pregunta: 'Ahora la **caja**. **¿Qué le mueves?**',
          opciones: MUEVE,
          correcta: 1,
          pista: 'Dura lo mismo. Oye **cómo empieza**.',
          explicacion: 'Entra blandita: le falta **el principio**.',
        },
        {
          ...falta('caja', { golpe: 0.7, cola: 0.28, cuerpo: 0.06 }),
          pregunta: 'Otra vez la **caja**. **¿Qué le mueves?**',
          opciones: MUEVE,
          correcta: 2,
          pista: 'El principio está bien. ¿Y lo que **viene después**?',
          explicacion: 'Quedó el puro clic: le falta **lo que va detrás** del golpe.',
        },
        {
          sonidos: [bateria(BIEN, 'Bien y mal', { despuesMapa: mapa({ sube: { hats: HATS_FUERTES } }) })],
          mezcla: { antes: enSitio(), ahora: enSitio({ hats: [LADO_HATS, LEJOS_HATS + HATS_FUERTES / RANGO_DB] }) },
          pregunta: 'La última: los **hats**. **¿Qué les mueves?**',
          opciones: MUEVE,
          correcta: 3,
          pista: '¿Suenan **distinto**, o solo más cerca?',
          explicacion: 'Son los mismos hats, **demasiado cerca**. Eso es de su fader.',
        },
      ],
    },

    // --- Una sola batería ---
    {
      tipo: 'efecto',
      titulo: 'El mismo cuarto',
      fuente: bateria(BIEN),
      canal: 'bateria',
      efectos: [espacio('sala', { decay: 0.8, mezcla: 0 })],
      perillas: ['mezcla'],
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un cuarto chico en el **bus de batería**. Súbelo poco a poco.',
        zonas: [
          { nombre: 'Sueltos', clave: 'mezcla', hasta: 0.04 },
          { nombre: 'Juntos', clave: 'mezcla', desde: 0.1, hasta: 0.3 },
          { nombre: 'Se amontonan', clave: 'mezcla', desde: 0.6 },
        ],
        tituloBien: 'Tocan en el mismo lugar',
        mensaje: 'Con **poca**, tres samples parecen una batería. Con mucha, las colas **se enciman** otra vez.',
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Dónde lo arreglas?',
      cajas: [
        { id: 'golpe', nombre: 'Su golpe' },
        { id: 'eq', nombre: 'Su EQ' },
        { id: 'fader', nombre: 'Su fader' },
        { id: 'bus', nombre: 'El bus' },
      ],
      ayuda: 'Toca un problema y luego dónde se arregla',
      rondas: [
        {
          pregunta: '¿Qué mueves **primero** en cada caso?',
          fichas: [
            { nombre: 'El bombo pisa a la caja', caja: 'golpe' },
            { nombre: 'La caja no pega', caja: 'golpe' },
            { nombre: 'La caja silba', caja: 'eq' },
            { nombre: 'Suena a cartón', caja: 'eq' },
            { nombre: 'Los hats pican', caja: ['eq', 'fader'] },
            { nombre: 'La caja se oye lejos', caja: ['fader', 'golpe'] },
            { nombre: 'Suenan a tres lugares', caja: 'bus' },
            { nombre: 'Todo tapa a la voz', caja: 'bus' },
          ],
          explicacion: 'Primero **el golpe**, luego su EQ, luego el volumen y al final lo que es **de todos**. Los hats y la caja lejana valían en dos.',
        },
      ],
    },

    {
      tipo: 'golpes',
      titulo: 'Tu batería',
      objetivo: {
        tipo: 'libre',
        instruccion: 'Los tres, desde cero. A tu gusto.',
        kit: { bombo: { golpe: 0.3, cola: 0.6 }, caja: { golpe: 0.3, cola: 0.5 }, hats: { golpe: 0.3, cola: 0.22 } },
        sube: { bombo: 0, caja: 0, hats: 0 },
        tituloBien: 'Tu batería, en su lugar',
        mensaje: 'Pega, se calla y **deja pasar** a los demás.',
      },
    },

    // --- Para llevar ---
    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        {
          etiqueta: 'Seca y corta',
          emociones: 'Alguien te toca dentro de la cabeza',
          ejemplos: 'Un susurro, un secreto, un beat con audífonos',
          sonido: loopKit({ bombo: { golpe: 0.8, cola: 0.15 }, caja: { golpe: 0.95, cola: 0.11 }, hats: { golpe: 0.6, cola: 0.05 } }),
        },
        {
          etiqueta: 'Larga y en un salón',
          emociones: 'Una banda enorme, allá en el escenario',
          ejemplos: 'Un himno, un estadio, el último coro',
          sonido: loopKit(kit({ bombo: { golpe: 0.6, cola: 0.4 }, caja: { golpe: 0.7, cola: 0.6 } }), { efectos: { bateria: [espacio('hall', { decay: 2, mezcla: 0.4 })] } }),
        },
      ],
      nota: 'El mismo patrón. Solo cambió **cuánto dura** y dónde suena.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu Mixer',
      parrafos: [
        'La cola de un sample se acorta en su **Sampler**, con la perilla **OUT** (*fade out*).',
        'Para que el hat cerrado **calle** al abierto, ponles el mismo grupo en **Cut** y en **Cut by**.',
        'El golpe se cambia con un **transient shaper**, como en la P2.6. O con otro sample: a veces es lo más rápido.',
      ],
      nota: 'Compara siempre **al mismo volumen**: lo más fuerte engaña.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tu batería, por dentro',
      minutos: 20,
      objetivo: 'Que cada golpe pegue y le deje su lugar al que sigue.',
      pasos: [
        'Abre tu beat con el bus **BATERÍA** de la P4.2.',
        'Deja sonar solo **bombo y caja** y empareja sus volúmenes.',
        'En el Sampler del bombo gira **OUT** hasta que se calle antes de la caja. Haz lo mismo con la caja y el bombo que sigue.',
        'Suma los hats, **bajitos**.',
        'Pon un EQ en el que estorbe y mueve **una sola banda**. Decide con todo sonando, no en solo.',
        'Manda un poco de caja y hats a un **cuarto corto**, dentro del mismo bus.',
        'Compara con el proyecto de antes, **al mismo volumen**.',
      ],
      consejo: 'Si un sample te pide tres arreglos, cámbialo por otro.',
      reflexion: '¿Qué hizo más: lo que subiste, o lo que callaste?',
    },
  ],
}
