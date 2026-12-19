// Lección 14.5 (se ve como P2.5) — Compresión en la práctica. Producción 2 «Efectos».
// Propuesta aprobada: https://claude.ai/artifact/KzGeMeVQ9heJj1Db4S7kUd («sí, como recomiendas»): en la P2.4 se aprendió
// qué hace cada perilla; aquí, PARA QUÉ: la caja con pegada (el compresor en SU CANAL), una línea pareja (la melodía de
// sinte: la voz queda para la P2.6), dos compresores EN SERIE, la compresión EN PARALELO (la perilla Mix), el BUS como
// pegamento y tres PERSONALIDADES (VCA, FET y óptico: imitaciones de la idea, no del aparato). Una o dos perillas por paso.
// Trae: `mezcla` y `caracter: 'fet'` en el compresor (audio/efectos.js) y el Panel de efecto en un canal (`canal`).
// Con ella se abre el nivel 5 del modo Dinámica de Oído («¿Nada, normal o en paralelo?»).
import { COMPAS_BOOMBAP, LINEA_808, MELODIA_DESIGUAL, compresor, loopDinamica } from '../../theory/dinamica.js'

/** Dos compases de cada loop (el groove dura 2 compases y suena una vez). */
const bateria = (etiqueta, efectos) => loopDinamica('bateria', { compases: 2, etiqueta, ...(efectos ? { efectos } : {}) })
const beat = (etiqueta, efectos) => loopDinamica('beat', { compases: 2, etiqueta, ...(efectos ? { efectos } : {}) })
/** La melodía desigual sobre una batería bajita (la melodía va en su canal, «melodia»). */
const LINEA = [...COMPAS_BOOMBAP.map((e) => ({ ...e, velocity: e.velocity * 0.6 })), ...MELODIA_DESIGUAL]
const linea = (etiqueta, efectos) => loopDinamica(LINEA, { compases: 2, etiqueta, ...(efectos ? { efectos } : {}) })
/** Con el 808 y la melodía: para el bus. */
const todo = (etiqueta, efectos) => loopDinamica([...COMPAS_BOOMBAP, ...LINEA_808, ...MELODIA_DESIGUAL], { compases: 2, etiqueta, ...(efectos ? { efectos } : {}) })

const una = (v) => [compresor(v)]

// Los compresores de los ejemplos (la salida iguala más o menos el volumen con lo seco).
const CAJA_PEGADA = compresor({ umbral: -24, ratio: 6, ataque: 0.02, release: 0.1, salida: 4 })
const CAJA_APLASTADA = compresor({ umbral: -24, ratio: 6, ataque: 0.0005, release: 0.1, salida: 5 })
const PAREJA = compresor({ umbral: -30, ratio: 4, ataque: 0.002, release: 0.15, rodilla: 6, salida: 5 })
const APLASTADO = { umbral: -30, ratio: 10, ataque: 0.0005, release: 0.1, salida: 10 }
const PARALELO = compresor({ ...APLASTADO, mezcla: 0.45 })
const BUS = compresor({ umbral: -12, ratio: 2, ataque: 0.03, release: 0.2, rodilla: 12, salida: 1.5 })
/** Las tres personalidades (aproximadas): VCA limpio, FET rápido y con color, óptico lento y suave. */
const VCA = { umbral: -22, ratio: 4, ataque: 0.01, release: 0.1, rodilla: 0, salida: 5 }
const FET = { umbral: -22, ratio: 8, ataque: 0.0005, release: 0.06, rodilla: 0, salida: 6, caracter: 'fet' }
const OPTICO = { umbral: -22, ratio: 3, ataque: 0.03, release: 0.5, rodilla: 18, salida: 4 }
/** Comprimir de más: aplasta todo, bombea y no deja fuerte ni suave. */
const DE_MAS = { umbral: -40, ratio: 20, ataque: 0.0005, release: 0.03, salida: 14 }
const SANO = { umbral: -20, ratio: 3, ataque: 0.015, release: 0.15, rodilla: 6, salida: 3 }

export default {
  id: '14.5',
  modulo: 14,
  titulo: 'Compresión en la práctica',
  subtitulo: 'Pegada, paralelo, bus y personalidad',
  minutos: 15,
  resumen: [
    'En el **canal de la caja**, un ataque de **10 a 30 ms** deja pasar el golpe y sube el cuerpo: **pegada**. El release, que vuelva a cero antes del siguiente golpe.',
    'Una **línea pareja**: ataque rápido, ratio 3–4 y **4 a 8 dB** de reducción en las notas fuertes; con la salida, las suaves ya se oyen.',
    '**En serie**, dos compresores que bajan poco cada uno (uno rápido para los picos y uno lento) suenan más naturales que uno que baja mucho.',
    '**En paralelo**: una copia aplastada mezclada por debajo de lo seco (la perilla **Mix**): el golpe sigue y el cuerpo crece.',
    'En el **bus**, compresión suave (ratio 2:1, ataque lento, **1 a 3 dB**): todo suena **junto**. Personalidades: **VCA** limpio, **FET** rápido y con color, **óptico** lento y suave. Si no sabes para qué lo pones, quítalo.',
  ],
  pasos: [
    {
      tipo: 'texto',
      titulo: 'Cuatro trabajos',
      parrafos: [
        'Ya sabes qué hace cada perilla. Ahora, **para qué**: el mismo compresor hace trabajos distintos según **dónde** lo pones y **cómo** lo ajustas.',
        'Toca cada uno y compáralo con el **seco**.',
      ],
      fichas: {
        nombre: 'Trabajo',
        dato: 'Dónde',
        filas: [
          { nombre: 'Seco', texto: 'Sin nada: golpes fuertes y suaves', dato: '—', sonido: bateria('Seco') },
          { nombre: 'La caja con pegada', texto: 'El golpe pasa, el cuerpo sube', dato: 'Canal', sonido: bateria('Caja con pegada', { caja: [CAJA_PEGADA] }) },
          { nombre: 'Una línea pareja', texto: 'Las notas suaves ya se oyen', dato: 'Canal', sonido: linea('Línea pareja', { melodia: [PAREJA] }) },
          { nombre: 'El bombo gordo', texto: 'Aplastado por debajo de lo seco', dato: 'Paralelo', sonido: bateria('Paralelo', [PARALELO]) },
          { nombre: 'Todo junto', texto: 'Baja poquito y pega los sonidos', dato: 'Bus', sonido: todo('Bus', [BUS]) },
        ],
      },
      nota: 'Siempre se compara **al mismo volumen**: si no, gana el que suena más fuerte.',
    },

    {
      tipo: 'efecto',
      titulo: 'La caja con pegada',
      fuente: bateria(),
      canal: 'caja',
      efectos: una({ umbral: -24, ratio: 6, ataque: 0.0005, release: 0.1, salida: 5 }),
      perillas: ['ataque'],
      vista: 'tiempo',
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'El compresor va **solo en el canal de la caja**: el bombo y los hats no cambian. Gira el **ataque** y escucha el golpe de la caja.',
        zonas: [
          { nombre: 'Aplastada', clave: 'ataque', hasta: 0.002 },
          { nombre: 'Con pegada', clave: 'ataque', desde: 0.01, hasta: 0.04 },
          { nombre: 'Se escapa todo', clave: 'ataque', desde: 0.1 },
        ],
        tituloBien: '¡Ahí está la pegada!',
        mensaje: 'Entre **10 y 30 ms** el principio del golpe pasa entero y luego el compresor baja la cola: la caja **pega** más. Muy lento (más de 100 ms), el golpe ya se fue cuando el compresor reacciona.',
      },
    },

    {
      tipo: 'efecto',
      titulo: 'Que respire con el tempo',
      fuente: beat(),
      efectos: una({ umbral: -26, ratio: 8, ataque: 0.003, release: 0.5, salida: 7 }),
      vista: 'tiempo',
      objetivo: {
        tipo: 'igualar',
        clave: 'release',
        instruccion: 'Escucha el **Original** y mueve tu **release** hasta que el 808 respire igual: ¿se hunde y vuelve rápido o se queda abajo?',
        rondas: [
          {
            valor: 0.05,
            inicial: 0.5,
            explicacion: 'Un release de **50 ms**: suelta enseguida y el 808 **vuelve** antes del siguiente golpe. Respira (casi bombea).',
          },
          {
            valor: 0.3,
            inicial: 0.03,
            explicacion: 'Un release de **300 ms**: suelta despacio y el 808 se queda abajo un rato. A 90 BPM, una corchea dura 333 ms: con más que eso, **no llega a soltar**.',
          },
        ],
      },
    },

    {
      tipo: 'elegir',
      titulo: '¿Pegada o aplastada?',
      rondas: [
        {
          pregunta: 'El compresor en la caja. **¿Cuál conserva el golpe?**',
          sonidos: [bateria('A', { caja: [CAJA_APLASTADA] }), bateria('B', { caja: [CAJA_PEGADA] })],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 1,
          explicacion: 'En **B** el ataque es lento (20 ms): el golpe pasa. En **A** es de 0,5 ms y la caja suena aplastada, sin principio.',
        },
        {
          pregunta: '**¿Y aquí?**',
          sonidos: [bateria('A', { caja: [CAJA_PEGADA] }), bateria('B', { caja: [CAJA_APLASTADA] })],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**A**: ataque lento, la caja pega. B la aplasta.',
        },
        {
          pregunta: 'Ahora **A y B** tienen el **mismo** compresor, pero B está 3 dB más fuerte. **¿Cuál está más comprimida?**',
          sonidos: [bateria('A', [compresor(SANO)]), bateria('B', [compresor(SANO), { tipo: 'ganancia', ganancia: 3 }])],
          opciones: ['A', 'B', 'Ninguna: solo cambia el volumen'],
          ordenFijo: true,
          correcta: 2,
          explicacion: '**Ninguna**: es el mismo compresor; B solo está más fuerte. Más fuerte **parece** más apretado y mejor: por eso se iguala el volumen antes de comparar.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Notas que se pierden',
      parrafos: [
        'Una melodía tocada **desigual**: unas notas muy fuertes y otras que casi no se oyen bajo la batería.',
        'Un compresor en **su canal** las empareja: **ataque rápido** (que agarre cada nota), **release medio** y ratio **3 o 4**. Baja las fuertes; con la salida, todo sube y las suaves ya se oyen.',
      ],
      sonidos: [linea('Sin compresor'), linea('Con compresor', { melodia: [PAREJA] })],
      nota: 'Es lo que se hace con una **voz**: la misma idea, con una voz de verdad, en la próxima lección.',
    },

    {
      tipo: 'efecto',
      titulo: 'Que se oigan todas',
      fuente: linea(),
      canal: 'melodia',
      efectos: una({ umbral: 0, ratio: 4, ataque: 0.002, release: 0.15, rodilla: 6, salida: 5 }),
      perillas: ['umbral'],
      vista: 'curva',
      objetivo: {
        tipo: 'ajustar',
        medidor: 'reduccion',
        zona: [4, 8],
        instruccion: 'El compresor va en el canal de la **melodía**. Baja el **umbral** hasta que las notas fuertes bajen **entre 4 y 8 dB**.',
        tituloBien: '¡Pareja!',
        mensaje: 'Con **4 a 8 dB** en las notas fuertes, la línea se empareja sin perder la vida. Más que eso, empieza a sonar aplastada.',
      },
    },

    {
      tipo: 'texto',
      titulo: 'Dos en serie',
      parrafos: [
        'En lugar de un compresor que baja **6 dB**, dos que bajan **3 cada uno**: primero uno **rápido** que atrapa los picos y luego uno **lento** que empareja.',
        'Cada uno trabaja poco, así que ninguno se nota. Suena más natural que uno solo apretando mucho.',
      ],
      compresor: [
        { nombre: '1 · rápido, picos', umbral: -12, ratio: 6, rodilla: 0 },
        { nombre: '2 · lento, parejo', umbral: -22, ratio: 2, rodilla: 12 },
      ],
      sonidos: [
        bateria('Uno, bajando 6 dB', una({ umbral: -26, ratio: 6, ataque: 0.002, release: 0.1, salida: 6 })),
        bateria(
          'Dos, de 3 dB cada uno',
          [compresor({ umbral: -12, ratio: 6, ataque: 0.0008, release: 0.06, salida: 2 }), compresor({ umbral: -22, ratio: 2, ataque: 0.03, release: 0.25, rodilla: 12, salida: 3 })],
        ),
      ],
      nota: 'El orden importa: el **rápido primero**, para que al lento ya no le lleguen los picos.',
    },

    {
      tipo: 'efecto',
      titulo: 'Compresión en paralelo',
      fuente: bateria(),
      efectos: una({ ...APLASTADO, mezcla: 1 }),
      perillas: ['mezcla'],
      vista: 'tiempo',
      comparar: true,
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Este compresor **aplasta** la batería. Baja el **Mix** para juntarlo con lo **seco**: el golpe vuelve y el cuerpo se queda.',
        zonas: [
          { nombre: 'Solo aplastado', clave: 'mezcla', desde: 0.95 },
          { nombre: 'En paralelo', clave: 'mezcla', desde: 0.3, hasta: 0.6 },
          { nombre: 'Solo seco', clave: 'mezcla', hasta: 0.05 },
        ],
        tituloBien: 'Lo mejor de los dos',
        mensaje: 'Eso es la **compresión en paralelo** (o *New York*): lo seco pone el **golpe** y lo aplastado, el **cuerpo**. Se hace con la perilla **Mix** o mandando una copia a un bus aparte.',
      },
    },

    {
      tipo: 'efecto',
      titulo: '¿Cuánto paralelo?',
      fuente: bateria(),
      efectos: una({ ...APLASTADO, mezcla: 1 }),
      vista: 'tiempo',
      objetivo: {
        tipo: 'igualar',
        clave: 'mezcla',
        instruccion: 'Escucha el **Original** y mueve tu **Mix** hasta que tenga lo mismo de aplastado.',
        rondas: [
          { valor: 0.25, inicial: 1, explicacion: 'Un Mix de **25 %**: casi todo seco, con un poco de cuerpo por debajo.' },
          { valor: 0.7, inicial: 0, explicacion: 'Un Mix de **70 %**: ya manda lo aplastado; queda un poco de golpe.' },
        ],
      },
    },

    {
      tipo: 'efecto',
      titulo: 'El bus: pegamento',
      fuente: todo(),
      efectos: una({ umbral: 0, ratio: 2, ataque: 0.03, release: 0.2, rodilla: 12, salida: 0 }),
      perillas: ['umbral'],
      vista: 'curva',
      comparar: true,
      objetivo: {
        tipo: 'ajustar',
        medidor: 'reduccion',
        zona: [1, 3],
        instruccion: 'Ahora **todo el beat** pasa por un compresor suave: ratio **2:1**, ataque lento y rodilla suave. Baja el **umbral** hasta que baje **entre 1 y 3 dB**.',
        tituloBien: 'Pegados',
        mensaje: 'En el **bus** casi no se oye en cada golpe, pero los sonidos dejan de sonar «cada uno por su lado»: suenan **juntos**. Más de 3 dB ya cambia el carácter.',
      },
    },

    {
      tipo: 'clasificar',
      titulo: '¿Canal, paralelo o bus?',
      cajas: [
        { id: 'canal', nombre: 'Canal', detalle: 'Un sonido' },
        { id: 'paralelo', nombre: 'Paralelo', detalle: 'Seco + aplastado' },
        { id: 'bus', nombre: 'Bus', detalle: 'Varios juntos' },
      ],
      ayuda: 'Toca un problema y luego su caja',
      rondas: [
        {
          pregunta: '¿Dónde pondrías el compresor para **cada problema**?',
          fichas: [
            { nombre: 'La caja se pierde', detalle: 'no pega', caja: 'canal' },
            { nombre: 'La melodía salta', detalle: 'unas notas tapan a otras', caja: 'canal' },
            { nombre: 'El bombo está flaco', detalle: 'pero no quiero perder su golpe', caja: 'paralelo' },
            { nombre: 'Más cuerpo en la batería', detalle: 'sin aplastarla', caja: 'paralelo' },
            { nombre: 'Cada sonido va por su lado', detalle: 'no suenan como uno', caja: 'bus' },
            { nombre: 'Que el beat se sienta junto', detalle: 'sin que se note', caja: 'bus' },
          ],
          explicacion: 'Un problema de **un sonido** va en su **canal**; «más cuerpo sin perder el golpe» es **paralelo**; «que suenen juntos» es el **bus**.',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'Tres personalidades',
      parrafos: [
        'Los compresores famosos imitan aparatos con **carácter**. Tres familias:',
        '**VCA** (como el SSL de bus o el dbx): **limpio y preciso**, hace justo lo que dicen las perillas. **FET** (como el 1176 o el CLA-76): **rapidísimo** y agresivo, con un poco de **color** (saturación). **Óptico** (como el LA-2A o el CLA-2A): **lento y suave**, rodilla muy ancha; baja «solo» y casi no se nota.',
      ],
      compresor: [
        { nombre: 'VCA', umbral: VCA.umbral, ratio: VCA.ratio, rodilla: VCA.rodilla },
        { nombre: 'FET', umbral: FET.umbral, ratio: FET.ratio, rodilla: FET.rodilla },
        { nombre: 'Óptico', umbral: OPTICO.umbral, ratio: OPTICO.ratio, rodilla: OPTICO.rodilla },
      ],
      sonidos: [bateria('VCA', una(VCA)), bateria('FET', una(FET)), bateria('Óptico', una(OPTICO))],
      nota: 'Aquí son **imitaciones** de la idea, no del aparato. En tu DAW, con tus plugins, la diferencia es más rica.',
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál le pondrías?',
      rondas: [
        {
          pregunta: 'Una batería de rock que necesita **golpe y agresividad**. **¿Qué compresor?**',
          opciones: ['FET', 'Óptico', 'VCA'],
          correcta: 0,
          explicacion: '**FET**: rapidísimo, agarra el golpe y le da color. Por eso el 1176 vive en las baterías.',
        },
        {
          pregunta: 'Una melodía (o una voz) que tiene que sonar **suave y pareja**, sin que se note el compresor.',
          opciones: ['Óptico', 'FET', 'VCA'],
          correcta: 0,
          explicacion: '**Óptico**: lento y con rodilla ancha; empareja sin apretar. El LA-2A es el clásico de las voces.',
        },
        {
          pregunta: 'El **bus** de toda la mezcla: que pegue todo, limpio y preciso.',
          opciones: ['VCA', 'Óptico', 'FET'],
          correcta: 0,
          explicacion: '**VCA**: limpio y exacto. El compresor de bus de SSL es VCA.',
        },
      ],
    },

    {
      tipo: 'elegir',
      titulo: 'Te pasaste',
      rondas: [
        {
          pregunta: 'Las dos al mismo volumen. **¿Cuál está comprimida de más?**',
          sonidos: [beat('A', una(DE_MAS)), beat('B', una(SANO))],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 0,
          explicacion: '**A**: el 808 se hunde y vuelve en cada golpe (bombea) y ya no hay fuerte ni suave. B solo empareja.',
        },
        {
          pregunta: '**¿Y aquí?**',
          sonidos: [bateria('A', una(SANO)), bateria('B', una(DE_MAS))],
          opciones: ['A', 'B'],
          ordenFijo: true,
          correcta: 1,
          explicacion: '**B**: todos los golpes miden lo mismo; suena plano, sin vida.',
        },
        {
          pregunta: 'Pusiste un compresor «porque sí» y no oyes que mejore nada. **¿Qué haces?**',
          opciones: ['Lo quito', 'Le bajo más el umbral', 'Le pongo otro encima'],
          correcta: 0,
          explicacion: '**Lo quitas**. Si no sabes para qué está, no hace falta: un compresor arregla un problema concreto (pegada, línea pareja, cuerpo, pegar el bus).',
        },
      ],
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        'En FL Studio, el **canal** es su ranura en el **Mixer**: un **Fruity Limiter** en modo COMP o el **Fruity Compressor** ahí. Para el **paralelo**, la perilla **Mix** (en el Pro-C se llama así) o un **envío** del canal a otro con el compresor aplastado, y subes ese canal por debajo.',
        'El **bus**: manda la batería (o todo) a un canal del Mixer y ponle el compresor suave. Personalidades: **CLA-76** = FET, **CLA-2A** = óptico, **SSL G-Master Buss** = VCA. El **Pro-C** trae varios estilos en uno.',
      ],
      nota: 'Todos tienen las mismas perillas de la P2.4. Lo que cambia es el carácter y dónde lo pones.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: tres compresores en tu beat',
      minutos: 15,
      objetivo: 'Usar el compresor para tres trabajos distintos y oír cuál se nota más.',
      pasos: [
        'En el canal de la **caja**, un Fruity Limiter en COMP: ataque **~20 ms** y **3 a 6 dB** de reducción. ¿Pega más?',
        'Manda bombo y caja a otro canal con un compresor **aplastado** (ratio 10:1, ataque rápido). Sube ese canal poco a poco **por debajo** del original: eso es el paralelo.',
        'En el **bus** de toda la batería: ratio **2:1**, ataque lento y **1 a 2 dB** de reducción.',
        'Compara cada uno con el bypass, **al mismo volumen**.',
      ],
      consejo: 'Si no oyes el bus, es normal: se nota más al quitarlo que al ponerlo.',
      reflexion: '¿Cuál de los tres cambió más tu beat? ¿Cuál quitarías?',
    },
  ],
}
