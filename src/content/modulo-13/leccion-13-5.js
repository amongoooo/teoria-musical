// Lección 13.5 (se ve como P3.5) — La envolvente que mueve otras cosas.
// Propuesta aprobada: https://claude.ai/artifact/HJX7nup1YbHfMRvMG9FHdm («sí, como recomiendas»: el nivel 7 de Timbre sale con la
// lección y luego el Sintetizador gana la envolvente del filtro; la altura llegará a la herramienta con la P3.9). La forma es la de
// la P3.4; lo que cambia es a dónde va: al filtro o a la altura. Cuentas y sonidos en theory/mueve.js. Trae «La mano que abre el
// filtro» (L25), «El camino del filtro» (S23) y «La caída» (S24). Fuera: el LFO y la matriz (P3.6).
import { conEnv, loopEnv } from '../../theory/envolvente.js'
import { bombo, conCaida, conCamino, loopBombo } from '../../theory/mueve.js'

const CAE = { a: 0.005, d: 0.6, s: 0, r: 0.1 }
const WOW = { a: 0.08, d: 0.6, s: 0.05, r: 0.12, cant: 4 }
const PAD = { a: 0.08, d: 0.5, s: 0.9, r: 0.5 }
const suena = (onda, etiqueta = 'Escuchar', frase = 'grave') => loopEnv(frase, onda, { etiqueta })

const DESTINO = ['El volumen', 'El filtro', 'La altura']
const mueve = (onda) => ({ sonidos: [suena(onda)], onda, opciones: DESTINO, ordenFijo: true, pista: '¿Se **apaga**, se **tapa** o **baja de nota**?' })

const SUBE_BAJA = conCamino({ a: 0.25, d: 0.45, s: 0.05, r: 0.1, cant: 4 })
const SE_CIERRA = conCamino({ a: 0.002, d: 0.6, s: 0, r: 0.1, cant: 4 })
const SE_ABRE = conCamino({ a: 0.6, d: 0.1, s: 1, r: 0.1, cant: 4 })
const AL_REVES = conCamino({ a: 0.03, d: 0.6, s: 0, r: 0.1, cant: -3 }, { corte: 1800 })
const dibujo = (ondas, correcta) => ({ sonidos: [suena(ondas[correcta], 'Escuchar', 'larga')], dibujos: ondas, correcta, onda: ondas[correcta] })

export default {
  id: '13.5',
  modulo: 13,
  titulo: 'La envolvente que mueve otras cosas',
  subtitulo: 'Del «wow» de un bajo al golpe de un bombo',
  minutos: 15,
  resumen: [
    'Una envolvente es una **mano** que gira algo en cada nota: el volumen, el filtro o la altura.',
    'En el **filtro**, la **cantidad** dice cuánto lo abre. En negativo, lo cierra.',
    'El **decay** del filtro da el carácter: corto es un pluck, largo es un «wow».',
    'Si no se oye, revisa dos cosas: que el corte no esté **ya abierto** y que el volumen no se apague **antes**.',
    'En la **altura**, una caída muy rápida convierte un seno en un **bombo**.',
  ],
  pasos: [
    // --- Una mano en la perilla ---
    {
      tipo: 'texto',
      titulo: 'La misma forma, otro destino',
      parrafos: ['La envolvente de siempre: arriba de golpe y luego baja. Aquí mueve **tres cosas distintas**.'],
      sonidos: [suena(conEnv(CAE), 'Al volumen'), suena(conCamino({ ...CAE, cant: 4 }), 'Al filtro'), suena(conCaida({ semis: 24, t: 0.6 }), 'A la altura')],
      nota: 'Se **apaga**, se **tapa** o **cae**. Es la misma mano girando otra perilla.',
    },

    {
      tipo: 'envolvente',
      titulo: 'La mano que abre el filtro',
      objetivo: {
        tipo: 'dedo',
        instruccion: 'Toca **corto** y luego **mantén** la tecla.',
        env: { a: 0.5, d: 0.9, s: 0.3, r: 0.4, cant: 4.5 },
        filtro: { corte: 260 },
        nota: 'A2',
        largo: 1.5,
        partes: { a: 'Se abre', d: 'Se cierra', r: 'Vuelve' },
        tituloBien: '¡Nadie tocó la perilla!',
        mensaje: 'La envolvente giró el **corte** por ti. La línea de oro es de donde sale y a donde vuelve. Si sueltas pronto, **no alcanza a abrirse**.',
      },
    },

    {
      tipo: 'envolvente',
      titulo: 'Cuánto y hacia dónde',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Sube y baja el punto: es la **cantidad**. Prueba también **por debajo** de la línea.',
        env: { a: 0.04, d: 0.6, s: 0, r: 0.12, cant: 0 },
        filtro: { corte: 600 },
        partes: ['cant'],
        frase: 'grave',
        zonas: [
          { nombre: 'Apenas', cant: [0.3, 1.3] },
          { nombre: 'Wow', cant: [2.5, 5] },
          { nombre: 'Al revés', cant: [-5, -1.5] },
        ],
        tituloBien: '¡Esa es la cantidad!',
        mensaje: 'Se cuenta en **octavas** desde el corte. Hacia arriba, el filtro se abre y regresa. Hacia abajo, **se cierra al tocar** y luego se abre.',
      },
    },

    {
      tipo: 'envolvente',
      titulo: 'El decay del filtro',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Arrastra la **D** de lado: cuánto tarda en cerrarse. El volumen no se mueve.',
        env: { a: 0.002, d: 0.6, s: 0, r: 0.12, cant: 4.5 },
        filtro: { corte: 220 },
        partes: ['d'],
        frase: 'larga',
        zonas: [
          { nombre: 'Clic', d: [0.02, 0.07] },
          { nombre: 'Pluck', d: [0.14, 0.4] },
          { nombre: 'Wow largo', d: [0.9, 3] },
        ],
        tituloBien: '¡Mismo volumen, otro carácter!',
        mensaje: 'La nota siempre dura igual. Lo que oyes como «golpe» es el **brillo que se va rápido**.',
      },
    },

    // --- De oído ---
    {
      tipo: 'elegir',
      titulo: '¿Qué está moviendo?',
      rondas: [
        { pregunta: 'Escucha cada nota. **¿Qué mueve la envolvente?**', ...mueve(conCamino({ ...CAE, cant: 4 })), correcta: 1, explicacion: '**El filtro**: la nota sigue ahí, pero pierde el brillo.' },
        { pregunta: 'Otro. **¿Qué mueve?**', ...mueve(conCaida({ semis: 12, t: 0.5 })), correcta: 2, explicacion: '**La altura**: empieza una octava arriba y baja a su nota.' },
        { pregunta: 'El último. **¿Qué mueve?**', ...mueve(conEnv(CAE)), correcta: 0, explicacion: '**El volumen**: se apaga con el mismo brillo de principio a fin.' },
      ],
    },

    {
      tipo: 'elegir',
      titulo: '¿Cuál es su camino?',
      rondas: [
        { pregunta: 'La línea es el **corte**. **¿Cuál suena?**', ...dibujo([SE_CIERRA, SE_ABRE, SUBE_BAJA], 1), opciones: ['Solo se cierra', 'Solo se abre', 'Se abre y se cierra'], explicacion: 'Empieza **tapada** y se va aclarando hasta quedarse abierta.', pista: '¿Empieza **brillante** o **tapada**?' },
        { pregunta: 'Otro. **¿Cuál es?**', ...dibujo([SUBE_BAJA, SE_ABRE, SE_CIERRA], 0), opciones: ['Se abre y se cierra', 'Solo se abre', 'Solo se cierra'], explicacion: 'Tapada, brillante, tapada: eso es un **«wow»**.', pista: 'Escucha el principio **y** el final de la nota.' },
        { pregunta: 'El último. **¿Cuál es?**', ...dibujo([SE_CIERRA, SUBE_BAJA, AL_REVES], 2), opciones: ['Solo se cierra', 'Se abre y se cierra', 'Se cierra y se abre'], explicacion: 'Se tapa **justo al tocar** y regresa: la cantidad es **negativa**.', pista: '¿Hacia dónde se mueve al principio?' },
      ],
    },

    {
      tipo: 'envolvente',
      titulo: 'Iguala el movimiento',
      objetivo: {
        tipo: 'igualar',
        instruccion: 'Escucha el **Original** y mueve el tuyo hasta que suenen **igual**.',
        filtro: { corte: 260 },
        frase: 'larga',
        rondas: [
          { env: { ...WOW, d: 0.7, cant: 3 }, partes: ['cant'], inicial: { cant: 0.8 }, explicacion: 'Tres octavas arriba del corte: de 260 Hz a unos **2 kHz**.' },
          { env: { ...WOW, d: 0.25, cant: 4.5 }, partes: ['cant', 'd'], inicial: { d: 1.4, cant: 2 }, explicacion: 'Se abre **mucho** y se cierra **rápido**: casi un pluck.' },
        ],
      },
    },

    // --- Dos trampas de verdad ---
    {
      tipo: 'envolvente',
      titulo: 'La envolvente que no hace nada',
      objetivo: {
        tipo: 'arreglar',
        falla: 'abierto',
        instruccion: 'La cantidad está en **+4** y casi no pasa nada. Hazlo hablar con el **corte**.',
        env: { ...WOW, corte: 9000 },
        filtro: {},
        partes: ['corte'],
        frase: 'grave',
        solucion: { corte: 280 },
        avisos: { abierto: ['Todavía está muy abierto.', 'Casi no queda a dónde subir. Baja más el corte.'] },
        tituloBien: '¡Ahora sí habla!',
        tituloMal: 'Con el corte abajo hay a dónde subir.',
        explicacion: 'El corte ya dejaba pasar **todo**: abrirlo más no cambia nada. Primero **ciérralo** y luego deja que la envolvente lo abra.',
      },
    },

    {
      tipo: 'envolvente',
      titulo: 'El volumen se va antes',
      objetivo: {
        tipo: 'arreglar',
        falla: 'antes',
        instruccion: 'El filtro hace un «wow» largo, pero la nota **se apaga antes**. Dale tiempo en **Volumen**.',
        env: { a: 0.004, d: 0.22, s: 0, r: 0.12 },
        filtro: { corte: 240, mueve: { a: 0.35, d: 1.1, s: 0, r: 0.15, cant: 4 } },
        partes: ['d', 's'],
        frase: 'larga',
        solucion: { d: 0.5, s: 0.85 },
        avisos: { antes: ['Todavía se apaga antes.', 'Dale más decay o sube el sustain del volumen.'] },
        tituloBien: '¡Se oye completo!',
        tituloMal: 'Con el sustain arriba alcanza a oírse.',
        explicacion: 'Son **dos envolventes** a la vez. La del filtro puede ser perfecta, pero si el volumen ya se fue, **nadie la oye**.',
      },
    },

    // --- La altura ---
    {
      tipo: 'caida',
      titulo: 'De un seno a un bombo',
      objetivo: {
        tipo: 'explorar',
        instruccion: 'Un seno grave que **cae** hasta su nota. Arriba, desde más agudo; de lado, tarda más. Mejor con audífonos.',
        caida: { semis: 8, t: 0.2 },
        zonas: [
          { nombre: 'Solo un tono', semis: [0, 1] },
          { nombre: 'Bombo', semis: [20, 48], t: [0.03, 0.14] },
          { nombre: 'Láser', semis: [20, 48], t: [0.25, 0.5] },
        ],
        tituloBien: '¡Hiciste un bombo!',
        mensaje: 'Cae tan rápido que ya no la oyes bajar: la oyes como un **golpe**. Es lo que ya traía el **808** de la P1.4.',
      },
    },

    {
      tipo: 'caida',
      titulo: 'El bombo que suena a láser',
      objetivo: {
        tipo: 'arreglar',
        falla: 'bombo',
        instruccion: 'En este beat, el bombo hace **«piu»**. Que vuelva a pegar.',
        caida: { semis: 36, t: 0.42 },
        solucion: { semis: 32, t: 0.07 },
        avisos: {
          laser: ['Todavía se oye caer.', 'Que tarde menos: el punto, a la izquierda.'],
          clic: ['Ahora es solo un clic.', 'Te pasaste. Dale un poco más de tiempo.'],
          tono: ['Ya no hace «piu», pero tampoco pega.', 'Necesita caer desde más arriba.'],
        },
        tituloBien: '¡Eso sí es un bombo!',
        tituloMal: 'En unos 70 ms ya es un golpe.',
        explicacion: 'Entre **30 y 150 ms** el oído no alcanza a seguir la caída y la junta en un solo **golpe**.',
      },
    },

    // --- En tu canción ---
    {
      tipo: 'envolvente',
      titulo: 'El pad que amanece',
      objetivo: {
        tipo: 'arreglar',
        falla: 'amanece',
        instruccion: 'El pad entra antes que el beat. Que **termine de abrirse** justo cuando cae el bombo.',
        env: { a: 0.02, d: 1.5, s: 0.85, r: 0.5, cant: 4 },
        filtro: { corte: 260, reso: 0.15, vol: PAD },
        partes: ['a'],
        frase: 'amanecer',
        beat: true,
        solucion: { a: 1.33 },
        avisos: {
          pronto: ['Se abre antes de tiempo.', 'Cuando llega el beat ya no pasa nada. Más ataque.'],
          tarde: ['Se abre después del beat.', 'Llega tarde al momento. Menos ataque.'],
        },
        tituloBien: '¡Llegan juntos!',
        tituloMal: 'Con 1.3 segundos llega justo.',
        explicacion: 'Entre el pad y el beat hay **medio compás**, 1.3 segundos. El brillo sube, el oído espera, y el beat **cumple**.',
      },
    },

    {
      tipo: 'emparejar',
      titulo: 'Cada trabajo, su envolvente',
      rondas: [
        {
          pregunta: 'Escucha y une cada sonido con lo que hace.',
          parejas: [
            { sonido: suena(conCamino({ a: 0.1, d: 0.35, s: 0.05, r: 0.1, cant: 4 }, { corte: 260, reso: 0.55 })), nombre: 'Un bajo que habla', detalle: 'el filtro se abre y se cierra' },
            { sonido: suena(conCamino({ a: 0.002, d: 0.16, s: 0, r: 0.1, cant: 4.5 }, { corte: 300, reso: 0.2, vol: { a: 0.003, d: 0.35, s: 0, r: 0.2 } }), 'Escuchar', 'rebote'), nombre: 'Un pluck', detalle: 'el filtro se cierra de golpe' },
            { sonido: suena(conCamino({ a: 1.2, d: 0.5, s: 1, r: 0.5, cant: 4 }, { corte: 240, reso: 0.1, vol: PAD }), 'Escuchar', 'amanecer'), nombre: 'Un pad que se aclara', detalle: 'el filtro se abre despacio' },
            { sonido: loopBombo(bombo({ semis: 32, t: 0.07 }), { etiqueta: 'Escuchar' }), nombre: 'Un bombo', detalle: 'la altura cae muy rápido' },
          ],
          explicacion: 'Cuatro instrumentos y una sola idea: **algo que se mueve en cada nota**.',
        },
      ],
    },

    {
      tipo: 'siente',
      titulo: '¿Qué se siente?',
      lados: [
        { etiqueta: 'El filtro se cierra', emociones: 'Muerde, habla, se burla un poco', ejemplos: 'Un bajo con actitud, un verso que va de malas', sonido: suena(conCamino({ a: 0.02, d: 0.3, s: 0, r: 0.1, cant: 4 }, { corte: 260, reso: 0.55 })) },
        { etiqueta: 'El filtro se abre', emociones: 'Esperanza, luz, algo que viene', ejemplos: 'Una intro, lo que pasa justo antes del coro', sonido: suena(conCamino({ a: 1.8, d: 0.5, s: 1, r: 0.6, cant: 4 }, { corte: 240, reso: 0.1, vol: PAD }), 'Escuchar', 'amanecer') },
      ],
      nota: 'Prueba el mismo acorde con el filtro **cerrándose** en el verso y **abriéndose** antes del coro.',
    },

    {
      tipo: 'texto',
      titulo: 'En tu plugin',
      parrafos: [
        '**En FL Studio**, en los ajustes del canal, cada pestaña tiene su envolvente: **Mod X** mueve el corte, **Mod Y** la resonancia y **Pitch** la altura.',
        'La cantidad es **AMT**: en el centro no hace nada; a un lado abre y al otro cierra.',
        '**En Serum 2**, arrastra la **Env 2** hasta la perilla del corte y elige cuánto la mueve.',
      ],
      nota: 'Al terminar, tu **Sintetizador** gana el filtro en su pestaña Envolvente.',
    },

    {
      tipo: 'reto',
      titulo: 'Reto en FL Studio: un bajo que habla y un bombo tuyo',
      minutos: 15,
      objetivo: 'Usar la misma envolvente para dos trabajos: mover un filtro y hacer un bombo.',
      pasos: [
        'Escribe un bajo de **4 compases** en **3x Osc**, con una **sierra**.',
        'En los ajustes del canal, **cierra el filtro** y prende la envolvente de **Mod X**: poco ataque, decay medio y sustain en cero.',
        'Mueve **AMT** hasta que haga **«wow»**.',
        'En otro **3x Osc**, con un **seno**, prende la envolvente de **Pitch** y arma tu bombo.',
        'Haz el mismo bajo en **Serum 2** y escribe cuál te gustó más y por qué.',
      ],
      consejo: 'Si no se oye nada, revisa que el corte no esté **ya abierto**.',
      reflexion: '¿Qué le da más carácter a tu bajo: la nota o cómo se mueve?',
    },
  ],
}
