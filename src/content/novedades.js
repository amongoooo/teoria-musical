// Novedades de la app (botón ⓘ arriba a la izquierda en Inicio): qué cambió en cada actualización y dónde verlo.
// La más nueva PRIMERO. Al terminar cada tarea, añade una entrada arriba (id = fecha + algo corto, único).
// Cada cosa: `texto` (corto, con **negritas**) y, si se puede ir a verla, `donde: { etiqueta, href }` (rutas de router.js).
// La versión exacta (v.1.AA.MM.DD.HHMM) sale sola de vite.config.js (`__VERSION_APP__`).

export const NOVEDADES = [
  {
    id: '2027-01-02-loops-jarron',
    fecha: '2 ene 2027',
    titulo: 'Tu jarrón: también tus loops',
    cosas: [
      {
        texto: 'Con **Un loop** cae una pelotita más chica: vale **¼ de punto** y también mantiene viva tu racha.',
        donde: { etiqueta: 'Abrir Tu jarrón', href: '#/jarron' },
      },
    ],
  },
  {
    id: '2027-01-02-terceras-circulo',
    fecha: '2 ene 2027',
    titulo: 'Círculo de quintas: a una tercera',
    cosas: [
      {
        texto: 'Toca un compás y pon un acorde **a una tercera** del anterior: cada uno dice qué nota se queda. También hay dos plantillas nuevas. Se abre con la A5.4.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2027-01-02-mediantes',
    fecha: '2 ene 2027',
    titulo: 'A5.4: salta lejos sin soltar una nota',
    cosas: [
      {
        texto: 'Desliza un acorde hasta que **una nota se quede quieta**, encadena saltos en un reloj y guarda **tu viaje** de cuatro acordes.',
        donde: { etiqueta: 'Abrir la A5.4', href: '#/leccion/9.4' },
      },
      {
        texto: 'En Entrenar › Oído, **Funciones** tiene el nivel 12: «¿Qué tan lejos saltó?». Se abre con la A5.4.',
        donde: { etiqueta: 'Abrir Funciones', href: '#/oido/funciones' },
      },
    ],
  },
  {
    id: '2027-01-02-sacudir',
    fecha: '2 ene 2027',
    titulo: 'Tu jarrón: sacúdelo y mira las jarras antes',
    cosas: [
      {
        texto: 'Agarra el **vidrio** y sacude toda la jarra. Y al escoger una, la ves **en grande con tus pelotitas**, también las que siguen cerradas.',
        donde: { etiqueta: 'Abrir Tu jarrón', href: '#/jarron' },
      },
    ],
  },
  {
    id: '2027-01-02-pelotitas',
    fecha: '2 ene 2027',
    titulo: 'Tu jarrón: pelotitas, racha y jarras',
    cosas: [
      {
        texto: 'Cada beat es una **pelotita**: revuélvelas con el dedo y toca una para ver cuál es. Arriba, tu **racha** de días seguidos con un beat.',
        donde: { etiqueta: 'Abrir Tu jarrón', href: '#/jarron' },
      },
      {
        texto: 'Cada beat es también **un punto**, y los puntos abren **formas y vidrios** para tus jarras.',
      },
    ],
  },
  {
    id: '2027-01-02-bingo',
    fecha: '2 ene 2027',
    titulo: 'Bingo 2027: tus propósitos de beats',
    cosas: [
      {
        texto: 'Una tarjeta con **24 propósitos de beats** para todo el año. Cinco en línea es bingo, y cada casilla **destapa una nota** de una melodía. Lo que no sea tuyo, cámbialo con el lápiz.',
        donde: { etiqueta: 'Abrir el bingo', href: '#/bingo' },
      },
      {
        texto: 'Vive junto a **Tu jarrón**, que cuenta solo la casilla de los 24 beats.',
        donde: { etiqueta: 'Abrir Tu jarrón', href: '#/jarron' },
      },
    ],
  },
  {
    id: '2027-01-02-empujon-caminos',
    fecha: '2 ene 2027',
    titulo: 'Círculo de quintas: más Empujón',
    cosas: [
      {
        texto: 'Con **Empujón** prendido, toca otra vez un compás y el bajo llega **desde arriba** o **desde abajo**, a medio tono. Se abre con la A5.3.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2027-01-02-de-paso',
    fecha: '2 ene 2027',
    titulo: 'A5.3: un bajo que camina',
    cosas: [
      {
        texto: 'Gira un acorde hasta encontrar a su **doble**, pon **disminuidos de paso** y arma un bajo que llegue de medio en medio tono.',
        donde: { etiqueta: 'Abrir la A5.3', href: '#/leccion/9.3' },
      },
      {
        texto: 'En Entrenar › Oído, **Funciones** tiene el nivel 11: «¿Por dónde llegó?». Se abre con la A5.3.',
        donde: { etiqueta: 'Abrir Funciones', href: '#/oido/funciones' },
      },
    ],
  },
  {
    id: '2027-01-02-cadena-circulo',
    fecha: '2 ene 2027',
    titulo: 'Círculo de quintas: Cadena',
    cosas: [
      {
        texto: 'Toca un acorde de tu progresión y elige **Cadena 1, 2 o 3**: los compases de antes se llenan con el camino que llega a él. Se abre con la A5.2.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2027-01-02-cadenas',
    fecha: '2 ene 2027',
    titulo: 'A5.2: cadenas de ii–V',
    cosas: [
      {
        texto: 'Dos acordes que van juntos son una **ficha**. Pégalas como dominó hasta llegar a casa, dibuja las dos voces que bajan y arma tu cadena.',
        donde: { etiqueta: 'Abrir la A5.2', href: '#/leccion/9.2' },
      },
      {
        texto: 'En Entrenar › Oído, **Funciones** tiene el nivel 10: «¿Llegó o siguió?». Se abre con la A5.2.',
        donde: { etiqueta: 'Abrir Funciones', href: '#/oido/funciones' },
      },
    ],
  },
  {
    id: '2027-01-02-empujon-circulo',
    fecha: '2 ene 2027',
    titulo: 'Círculo de quintas: Empujón',
    cosas: [
      {
        texto: 'Prende **Empujón** y toca un compás de tu progresión: su segunda mitad te lleva al que sigue, en cualquier tonalidad. Se abre con la A5.1.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2027-01-02-dominantes',
    fecha: '2 ene 2027',
    titulo: 'A5.1: dominantes secundarias',
    cosas: [
      {
        texto: 'Empieza **Armonía 5**. Un acorde prestado por medio compás te **empuja** al que sigue: ponlo, búscalo de oído y haz el tuyo.',
        donde: { etiqueta: 'Abrir la A5.1', href: '#/leccion/9.1' },
      },
      {
        texto: 'En Entrenar › Oído, **Funciones** tiene el nivel 9: «¿A quién empujó?». Se abre con la A5.1.',
        donde: { etiqueta: 'Abrir Funciones', href: '#/oido/funciones' },
      },
    ],
  },
  {
    id: '2027-01-01-jarron',
    fecha: '1 ene 2027',
    titulo: 'Tu jarrón',
    cosas: [
      {
        texto: 'Cada beat que terminas en FL es **un puñito de arena** del color de su mes. Anotas el nombre del archivo y su fecha, y ves crecer tus capas. Si ya tenías beats, pega tu lista.',
        donde: { etiqueta: 'Abrir tu jarrón', href: '#/jarron' },
      },
    ],
  },
  {
    id: '2026-12-30-escenas-circulo',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: tres escenas',
    cosas: [
      {
        texto: 'Haz hasta **tres versiones** de tu progresión, cada una con su modo, y cámbialas mientras suena: la nueva entra en el siguiente compás. Se abre con la A4.5.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-cine',
    fecha: '30 dic 2026',
    titulo: 'A4.5: Música para un juego y una escena',
    cosas: [
      {
        texto: 'Camina por **un mapa** y la música te sigue, haz que el cambio **caiga justo** cuando se abre una puerta y guarda tu propio mundo. Con ella terminas **Armonía 4**.',
        donde: { etiqueta: 'Abrir la A4.5', href: '#/leccion/8.5' },
      },
      {
        texto: 'Nivel nuevo de **Melodía** en Oído: **¿A qué modo pasó?** Se abre con la A4.5.',
        donde: { etiqueta: 'Ir a Melodía', href: '#/oido/melodia' },
      },
    ],
  },
  {
    id: '2026-12-30-final-circulo',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: que tu progresión termine',
    cosas: [
      {
        texto: 'Con **Final**, tu progresión suena una vez y acaba en la casa: por V, por IV o con la subida. En una tonalidad menor, toca esa casa y se vuelve mayor. Se abre con la A4.4.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-picardia',
    fecha: '30 dic 2026',
    titulo: 'A4.4: Dos finales que acaban en mayor',
    cosas: [
      {
        texto: 'Arma **la subida** (♭VI–♭VII–I) moviendo dos acordes, prende **la última casa** de una canción menor y guarda tu propio final.',
        donde: { etiqueta: 'Abrir la A4.4', href: '#/leccion/8.4' },
      },
      {
        texto: 'Un nivel nuevo de **Funciones** en Oído: **¿Cómo terminó?** Se abre con la A4.4.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-prestados-circulo',
    fecha: '30 dic 2026',
    titulo: 'Acordes prestados, en tu progresión',
    cosas: [
      {
        texto: 'En el **Círculo de quintas**, los acordes de la menor de tu misma casa a un toque, y dos progresiones con uno prestado. En **Melodía**, la nota que choca baja sola. Con la A4.3.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-prestamo',
    fecha: '30 dic 2026',
    titulo: 'A4.3: Préstamo modal',
    cosas: [
      {
        texto: 'Baja **un solo acorde** de Do mayor a Do menor y oye cómo cambia todo el loop. Luego, la melodía que también baja, y tu propio préstamo.',
        donde: { etiqueta: 'Abrir la A4.3', href: '#/leccion/8.3' },
      },
      {
        texto: 'Un nivel nuevo de **Funciones** en Oído: **¿Cuál es el prestado?** Se abre con la A4.3.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-vaivenes-circulo',
    fecha: '30 dic 2026',
    titulo: 'Los modos, en tu progresión',
    cosas: [
      {
        texto: 'En el **Círculo de quintas**, cuatro plantillas nuevas: dórico, frigio, lidio y mixolidio. «Melodía» y «Tocar encima» pasan a ese modo, con su nota en oro. Se abren con la A4.2.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-color-modos',
    fecha: '30 dic 2026',
    titulo: 'A4.2: El color de cada modo',
    cosas: [
      {
        texto: 'Mueve **una sola nota** de la mayor o de la menor y halla los cuatro modos. Luego, el acorde que los enseña y tu idea en tres de ellos.',
        donde: { etiqueta: 'Abrir la A4.2', href: '#/leccion/8.2' },
      },
      {
        texto: 'Un nivel nuevo de **Melodía** en Oído: **¿Qué modo es?** Se abre con la A4.2.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-modos-circulo',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: Modos',
    cosas: [
      {
        texto: 'Prende **Modos** y toca una de las siete notas encendidas: esa se vuelve la casa. Al cambiar de tonalidad, el modo se queda. Se abre con la A4.1.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
      { texto: 'Arreglado: **Escuchar** en el Círculo se cortaba en la primera nota; ahora toca la escala entera.' },
    ],
  },
  {
    id: '2026-12-30-modos',
    fecha: '30 dic 2026',
    titulo: 'A4.1: Los modos',
    cosas: [
      {
        texto: 'Las mismas siete notas con **otra casa**: muévela por las teclas blancas, aprende los siete nombres y encuéntralos en cualquier tonalidad. Abre Armonía 4.',
        donde: { etiqueta: 'Abrir la A4.1', href: '#/leccion/8.1' },
      },
      {
        texto: 'Un nivel nuevo de **Melodía** en Oído: **¿Dónde está la casa?** Se abre con la A4.1.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-toque-circulo',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: Toque',
    cosas: [
      {
        texto: 'Tu progresión en **lo-fi, neo-soul o R&B**: toca **Toque** y cambia la mano, el sonido y la batería; los acordes son los mismos. Se abre con la A3.5.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-generos-armonia',
    fecha: '30 dic 2026',
    titulo: 'A3.5: Lo-fi, neo-soul y R&B',
    cosas: [
      {
        texto: 'Los mismos acordes en **tres géneros**: cambia el acorde bajo una melodía quieta y decide **cuánto tarda** en caer. Con ella, Armonía 3 queda completa.',
        donde: { etiqueta: 'Abrir la A3.5', href: '#/leccion/7.5' },
      },
      {
        texto: 'Un nivel nuevo de **Funciones** en Oído: tónica, subdominante o dominante, ahora con **séptimas y novenas**. Se abre con la A3.5.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-voces-circulo',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: Voces',
    cosas: [
      {
        texto: 'Toca **Voces** en tu progresión: sube o baja cada acorde mientras suena y copia sus notas en FL. Se abre con la A3.4.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-voces',
    fecha: '30 dic 2026',
    titulo: 'A3.4: Conducción de voces',
    cosas: [
      {
        texto: 'Pasa de un acorde a otro **moviendo lo justo**: cuatro acordes unidos voz por voz, y tú decides cuál sube, cuál baja y qué se tararea arriba.',
        donde: { etiqueta: 'Abrir la A3.4', href: '#/leccion/7.4' },
      },
      {
        texto: 'Un nivel nuevo de **Melodía** en Oído: **¿qué voz se movió?** Se abre con la A3.4.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-espera-circulo',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: Espera',
    cosas: [
      {
        texto: 'Toca un acorde de tu progresión y elige **sus4** o **sus2**: el compás empieza suspendido y a la mitad llega. Se abre con la A3.3.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
      { texto: '**add9**, entre los tipos de acorde del Círculo y del Piano libre.' },
    ],
  },
  {
    id: '2026-12-30-suspendidos',
    fecha: '30 dic 2026',
    titulo: 'A3.3: sus2, sus4 y add9',
    cosas: [
      {
        texto: 'Haz que la tercera de un acorde **se tarde en llegar**, déjala fuera o súmale aire sin quitarla. Se pinta con el dedo, sobre tu loop.',
        donde: { etiqueta: 'Abrir la A3.3', href: '#/leccion/7.3' },
      },
      {
        texto: 'Un nivel nuevo de **Acordes** en Oído: **¿está la tercera?** Solo cinco respuestas: mayor, menor, sus2, sus4 y add9. Se abre con la A3.3.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-novenas-circulo',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: Novenas',
    cosas: [
      {
        texto: 'Otro toque en **Séptimas** y tus acordes pasan a **novenas**, sin parar de sonar. Donde la 9 roza, ese acorde se queda en su séptima. Se abre con la A3.2.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-extensiones',
    fecha: '30 dic 2026',
    titulo: 'A3.2: Extensiones 9, 11 y 13',
    cosas: [
      {
        texto: 'Más pisos encima de la séptima, cuál le queda a cada acorde y cuál **roza**. Y una nota que no se mueve, pero cambia de color con cada acorde.',
        donde: { etiqueta: 'Abrir la A3.2', href: '#/leccion/7.2' },
      },
      {
        texto: 'Un nivel nuevo de **Acordes** en Oído, con las novenas: **Maj9**, **m9** y **9**. Se abre con la A3.2.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-septimas-circulo',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: Séptimas',
    cosas: [
      {
        texto: 'Un toque en **Séptimas** y cada acorde de tu progresión lleva la suya, sin parar de sonar. Otro toque y se quitan. El que cambies a mano se queda como lo pusiste. Se abre con la A3.1.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-septimas',
    fecha: '30 dic 2026',
    titulo: 'A3.1: Acordes de séptima',
    cosas: [
      {
        texto: 'Mueves **una sola nota** y el acorde cambia de carácter. Aprendes cuál séptima le toca a cada acorde y cuándo quitarla. Empieza Armonía 3.',
        donde: { etiqueta: 'Abrir la A3.1', href: '#/leccion/7.1' },
      },
      {
        texto: 'Un nivel nuevo de **Acordes** en Oído, con los dos más oscuros: **m7♭5** y **°7**. Se abre con la A3.1.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-hook-caja',
    fecha: '30 dic 2026',
    titulo: 'Tu hook en la Caja de ritmos',
    cosas: [
      {
        texto: 'El hook que guardas en la **M3.5** suena en tu canción, con sus acordes y a tu tempo. Empieza **solo en el coro**; en Quién toca eliges dónde más, y también sale en el archivo al exportar.',
        donde: { etiqueta: 'Abrir la Caja de ritmos', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-30-hook',
    fecha: '30 dic 2026',
    titulo: 'M3.5: Anatomía de un hook',
    cosas: [
      {
        texto: 'Le **quitas notas** a un hook hasta que pegue, le pones palabras y compruebas si **todavía lo recuerdas**. Con esta, Melodía 3 está completa.',
        donde: { etiqueta: 'Abrir la M3.5', href: '#/leccion/6.5' },
      },
      {
        texto: 'Un nivel nuevo de **Melodía** en Oído: si un hook **vuelve igual** después de oír otra cosa. Se abre con la M3.5.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-30-contestar',
    fecha: '30 dic 2026',
    titulo: 'Círculo de quintas: Contestar',
    cosas: [
      {
        texto: 'Dibuja una melodía de cuatro compases y toca **Contestar**: la repite en los cuatro que siguen, con **un final que descansa**. Luego la cambias como quieras. Se abre con la M3.4.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-30-frases',
    fecha: '30 dic 2026',
    titulo: 'M3.4: Pregunta–respuesta y frases',
    cosas: [
      {
        texto: 'Una frase **deja la duda** y la otra **la contesta**. Cortas una melodía donde toma aire, le mueves el final y escribes tu pregunta y tu respuesta.',
        donde: { etiqueta: 'Abrir la M3.4', href: '#/leccion/6.4' },
      },
      {
        texto: 'Un nivel nuevo de **Melodía** en Oído: **cómo termina** una frase. Se abre con la M3.4.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-29-tu-motivo',
    fecha: '29 dic 2026',
    titulo: 'Tu motivo, en el Sintetizador',
    cosas: [
      {
        texto: 'Los cuatro compases que hiciste en la M3.3 ahora los toca el **Sintetizador**, con cualquiera de tus sonidos y con otro que acompañe. Toca el botón **Melodía** hasta llegar a **Tu motivo**.',
        donde: { etiqueta: 'Abrir el Sintetizador', href: '#/sintetizador' },
      },
    ],
  },
  {
    id: '2026-12-29-motivos',
    fecha: '29 dic 2026',
    titulo: 'M3.3: Motivos y variación',
    cosas: [
      {
        texto: 'Una idea de cuatro notas que **vuelve cuatro veces**: muévela, voltéala, cámbiale el final. También la buscas de oído en una melodía, y al final escribes la tuya.',
        donde: { etiqueta: 'Abrir la M3.3', href: '#/leccion/6.3' },
      },
      {
        texto: 'Un nivel nuevo de **Melodía** en Oído: **qué le cambió** a una idea al volver. Se abre con la M3.3.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-29-melodia-circulo',
    fecha: '29 dic 2026',
    titulo: 'Círculo de quintas: tu melodía',
    cosas: [
      {
        texto: '**Dibuja una melodía con el dedo** sobre tus acordes mientras suenan, siempre en notas de su tonalidad. Con «Llevar a…» se mudan juntos. Se abre con la M3.2.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-29-contorno',
    fecha: '29 dic 2026',
    titulo: 'M3.2: Contorno, saltos y pasos',
    cosas: [
      {
        texto: 'Dibuja una melodía **con el dedo** mientras suena, estírala como un elástico y decide a dónde llega. Al final haces la tuya, y puede seguir la que guardaste en la M3.1.',
        donde: { etiqueta: 'Abrir la M3.2', href: '#/leccion/6.2' },
      },
      {
        texto: 'Dos niveles nuevos de **Melodía** en Oído: **qué forma tiene** una frase y **dónde está su cima**. Se abren con la M3.2.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-29-tocar-encima',
    fecha: '29 dic 2026',
    titulo: 'Círculo de quintas: Tocar encima',
    cosas: [
      {
        texto: 'Tu progresión da vueltas y tú **tocas una melodía encima**: las teclas del acorde que suena van prendidas y las de fuera salen en oro. Se abre con la M3.1.',
        donde: { etiqueta: 'Abrir el Círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-12-29-notas-acorde',
    fecha: '29 dic 2026',
    titulo: 'M3.1: Notas del acorde y notas de paso',
    cosas: [
      {
        texto: 'Arrastra una melodía sobre sus acordes: cada nota **descansa** o **pide moverse**, y eso cambia con el acorde. Al final escribes la tuya, y se guarda.',
        donde: { etiqueta: 'Abrir la M3.1', href: '#/leccion/6.1' },
      },
      {
        texto: 'Práctica nueva en Oído, **Melodía**: si una nota descansa, hacia dónde va, si pasa o se apoya, y cuál del acorde canta. Se abre con la M3.1.',
        donde: { etiqueta: 'Ir a Oído', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-12-29-canciones-caja',
    fecha: '29 dic 2026',
    titulo: 'Caja de ritmos: tus canciones',
    cosas: [
      {
        texto: 'Guarda **hasta seis canciones** con su nombre y pasa de una a otra sin perder nada. Haz una copia antes de un cambio grande. Se abre con la P5.5.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
      {
        texto: 'Mientras suena tu canción, toca **«Aquí»** donde algo te saque. La nota se queda en ese momento y la tachas al arreglarla.',
        donde: { etiqueta: 'Ver tu mapa', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-29-proyecto',
    fecha: '29 dic 2026',
    titulo: 'P5.5: Proyecto final',
    cosas: [
      {
        texto: 'Oye una canción completa, marca **el momento en que te saca** y di qué le pasó. Luego arma **la hoja de la tuya**.',
        donde: { etiqueta: 'Abrir la P5.5', href: '#/leccion/10.5' },
      },
      {
        texto: 'Termina una canción de dos a tres minutos en **cinco sesiones**, cada una con su ✓.',
        donde: { etiqueta: 'Ver el proyecto', href: '#/leccion/10.5/reto' },
      },
      {
        texto: 'En **Forma**, el nivel 9: **¿qué le falta?**',
        donde: { etiqueta: 'Ir a Forma', href: '#/oido/forma' },
      },
    ],
  },
  {
    id: '2026-12-29-emocion',
    fecha: '29 dic 2026',
    titulo: 'P5.4: Sonido y emoción',
    cosas: [
      {
        texto: 'La misma melodía puede ser **una fiesta o una despedida**: mueve un solo punto y óyela cambiar.',
        donde: { etiqueta: 'Abrir la P5.4', href: '#/leccion/10.4' },
      },
      {
        texto: 'En **Forma**, el nivel 8: **¿qué le cambiaron?** Tempo, modo, altura, brillo, toque o fuerza.',
        donde: { etiqueta: 'Ir a Forma', href: '#/oido/forma' },
      },
      {
        texto: 'En la **Caja de ritmos**, dentro de Golpes: arrastra el punto y tu ritmo se agita, se aquieta, se oscurece o se aclara. **Tus pasos y tu tempo no cambian.** Se abre con la P5.4.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-29-inicio-camino',
    fecha: '29 dic 2026',
    titulo: 'Inicio sigue por donde vas',
    cosas: [
      {
        texto: 'Si estudias por módulos, **Inicio sigue tu módulo**; si vas por una ruta o por el Curso completo, sigue eso. Al terminarlo te recomienda el que sigue.',
        donde: { etiqueta: 'Ver mis módulos', href: '#/aprender/modulos' },
      },
      {
        texto: 'El **Curso completo** ya no tiene una página aparte: vive en **Aprender**.',
        donde: { etiqueta: 'Abrir el curso', href: '#/aprender' },
      },
    ],
  },
  {
    id: '2026-12-28-caja-quien',
    fecha: '28 dic 2026',
    titulo: 'Quién toca en cada parte',
    cosas: [
      {
        texto: 'En la **Caja de ritmos**, calla un sonido o tu voz solo en el verso o solo en el coro. **Sus pasos no se borran.** Se abre con la P5.3.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-28-capas',
    fecha: '28 dic 2026',
    titulo: 'De un loop a una canción',
    cosas: [
      {
        texto: '**P5.3**: con los mismos seis sonidos armas la intro, el verso y el coro. Solo decides **quién toca**.',
        donde: { etiqueta: 'Abrir la P5.3', href: '#/leccion/10.3' },
      },
      {
        texto: 'Un nivel más en **Forma**: ¿quién entró o se fue? Se abre con la P5.3.',
        donde: { etiqueta: 'Abrir Forma', href: '#/oido/forma' },
      },
    ],
  },
  {
    id: '2026-12-28-caja-fuerza',
    fecha: '28 dic 2026',
    titulo: 'Tu canción sube y baja',
    cosas: [
      {
        texto: 'En las partes de la Caja de ritmos, dibuja la **fuerza** de cada una y calla la batería un momento antes del coro. Se abre con la P5.2.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-28-arco',
    fecha: '28 dic 2026',
    titulo: 'Que el coro se sienta grande',
    cosas: [
      {
        texto: '**P5.2**: dibuja con el dedo cuánta energía lleva cada parte y oye crecer un coro **sin tocarlo**.',
        donde: { etiqueta: 'Abrir la P5.2', href: '#/leccion/10.2' },
      },
      {
        texto: 'Dos niveles nuevos en **Forma**: ¿qué arco es? y ¿qué coro salta más? Se abren con la P5.2.',
        donde: { etiqueta: 'Abrir Forma', href: '#/oido/forma' },
      },
    ],
  },
  {
    id: '2026-12-28-caja-partes',
    fecha: '28 dic 2026',
    titulo: 'Tu ritmo ya es una canción',
    cosas: [
      {
        texto: 'La Caja de ritmos tiene **partes**: verso, coro, puente y final, cada una con sus pasos. Ponlas en orden, óyelas seguidas y exporta la canción completa. Se abre con la P5.1.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-28-forma',
    fecha: '28 dic 2026',
    titulo: 'De un loop a una canción',
    cosas: [
      {
        texto: '**P5.1**: recorre el mapa de una canción, sácalo de oído y arma el de la tuya. Con esta empieza De la teoría a la canción.',
        donde: { etiqueta: 'Abrir la P5.1', href: '#/leccion/10.1' },
      },
      {
        texto: 'Práctica nueva, **Forma**: ¿volvió o es nueva?, ¿qué parte entró? Se abre con la P5.1.',
        donde: { etiqueta: 'Abrir Forma', href: '#/oido/forma' },
      },
    ],
  },
  {
    id: '2026-12-28-caja-exportar',
    fecha: '28 dic 2026',
    titulo: 'Llévate tu ritmo',
    cosas: [
      {
        texto: 'La Caja de ritmos tiene **Exportar**: un WAV de tu ritmo con su mezcla, tu voz y tu máster, de 4 u 8 compases, con su cola o en bucle. Se abre con la P4.8.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-28-exportar',
    fecha: '28 dic 2026',
    titulo: 'Exportar y publicar',
    cosas: [
      {
        texto: '**P4.8**: oye qué tira un MP3, saca tu canción completa y arma su ficha para subirla. Con esta se cierra Mezcla y máster.',
        donde: { etiqueta: 'Abrir la P4.8', href: '#/leccion/15.8' },
      },
      {
        texto: 'La práctica **Mezcla** tiene un nivel más: ¿qué le pasó al archivo? Se abre con la P4.8.',
        donde: { etiqueta: 'Abrir Mezcla', href: '#/oido/mezcla' },
      },
    ],
  },
  {
    id: '2026-12-27-caja-master',
    fecha: '27 dic 2026',
    titulo: 'Tu máster en la Caja de ritmos',
    cosas: [
      {
        texto: 'Una pestaña nueva, **Máster**: empuja tu ritmo contra el muro, mira sus LUFS y óyelo al parejo o como en la plataforma. Se abre con la P4.7.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-27-master',
    fecha: '27 dic 2026',
    titulo: 'El máster y los LUFS',
    cosas: [
      {
        texto: '**P4.7**: empuja una canción contra el muro, encuentra dónde se muere el golpe y mira qué te quita la plataforma.',
        donde: { etiqueta: 'Abrir la P4.7', href: '#/leccion/15.7' },
      },
      {
        texto: 'La práctica **Mezcla** tiene un nivel más: ¿qué le hizo el máster? Se abre con la P4.7.',
        donde: { etiqueta: 'Abrir Mezcla', href: '#/oido/mezcla' },
      },
    ],
  },
  {
    id: '2026-12-27-rueda',
    fecha: '27 dic 2026',
    titulo: 'Rueda de acordes',
    cosas: [
      {
        texto: 'Una herramienta nueva: gira el disco como el de un teléfono viejito y la ventana te enseña **los siete acordes de cada tonalidad** con sus números. Tócalos y suenan. Está abierta desde el principio.',
        donde: { etiqueta: 'Abrir la rueda', href: '#/rueda' },
      },
    ],
  },
  {
    id: '2026-12-27-caja-referencia',
    fecha: '27 dic 2026',
    titulo: 'Tu referencia en la Caja de ritmos',
    cosas: [
      {
        texto: 'En **Mezcla**, abre una canción de tu teléfono y cambia entre ella y tu ritmo, igual de fuertes. Y prueba cómo suena todo en el celular, en el coche o bajito. Se abre con la P4.6.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-27-referencias',
    fecha: '27 dic 2026',
    titulo: 'Referencias y escucha',
    cosas: [
      {
        texto: '**P4.6**: pon tu mezcla al lado de una canción terminada y encuentra qué le falta. Luego llévala al celular, al coche y a bajo volumen: ¿eres tú o es el lugar?',
        donde: { etiqueta: 'Abrir la P4.6', href: '#/leccion/15.6' },
      },
      {
        texto: 'La práctica **Mezcla** tiene un nivel más: ¿qué le falta a la tuya? Se abre con la P4.6.',
        donde: { etiqueta: 'Abrir Mezcla', href: '#/oido/mezcla' },
      },
    ],
  },
  {
    id: '2026-12-26-caja-ancho',
    fecha: '26 dic 2026',
    titulo: 'Ancho en la Caja de ritmos',
    cosas: [
      {
        texto: 'Con la P4.5, en **Mezcla** cada sonido se estira de sus dos flechitas, y **Una bocina** junta los dos lados para oír si tu ritmo aguanta. El ancho se guarda con tu ritmo.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-26-estereo',
    fecha: '26 dic 2026',
    titulo: 'Estéreo y mono',
    cosas: [
      {
        texto: '**P4.5**: estira un sonido alrededor de ti y oye qué queda de él en una sola bocina. Luego abre una mezcla por zonas y haz que el coro se sienta enorme. Es mejor con audífonos.',
        donde: { etiqueta: 'Abrir la P4.5', href: '#/leccion/15.5' },
      },
      {
        texto: 'La práctica **Mezcla** tiene un nivel más: ¿qué se pierde en una bocina? Se abre con la P4.5.',
        donde: { etiqueta: 'Abrir Mezcla', href: '#/oido/mezcla' },
      },
    ],
  },
  {
    id: '2026-12-26-caja-voz',
    fecha: '26 dic 2026',
    titulo: 'Tu voz en la Caja de ritmos',
    cosas: [
      {
        texto: 'Con la P4.4, la Caja trae **Voz**: ponte audífonos, graba cuatro compases encima de tu ritmo y pásalos por la cadena. Si cambias el tempo, tu voz lo sigue. Se queda en tu dispositivo.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-26-voz',
    fecha: '26 dic 2026',
    titulo: 'La cadena de voz',
    cosas: [
      {
        texto: '**P4.4**: empareja una voz sílaba por sílaba, afínala y arrastra sus efectos hasta que el orden suene bien. Luego hazle lugar en el beat y ponle dobles y adlibs.',
        donde: { etiqueta: 'Abrir la P4.4', href: '#/leccion/15.4' },
      },
      {
        texto: 'La práctica **Mezcla** tiene un nivel más: ¿qué le pasa a la voz? Se abre con la P4.4.',
        donde: { etiqueta: 'Abrir Mezcla', href: '#/oido/mezcla' },
      },
    ],
  },
  {
    id: '2026-12-25-caja-golpes',
    fecha: '25 dic 2026',
    titulo: 'Golpes en la Caja de ritmos',
    cosas: [
      {
        texto: 'Con la P4.3, la Caja trae **Golpes**: dale a cada sonido de tu ritmo su golpe, su cola y su tono. Lo que no mueves suena igual, y se guarda con tu ritmo.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-25-bateria',
    fecha: '25 dic 2026',
    titulo: 'Mezclar la batería',
    cosas: [
      {
        texto: '**P4.3**: mueve un punto y decide cuánto pega y cuánto dura cada golpe. Haz que quepan, copia una caja de oído y descubre por qué lo que suena enorme en solo se pierde en el beat.',
        donde: { etiqueta: 'Abrir la P4.3', href: '#/leccion/15.3' },
      },
      {
        texto: 'La práctica **Mezcla** tiene un nivel más: ¿qué le pasa a la batería? Se abre con la P4.3.',
        donde: { etiqueta: 'Abrir Mezcla', href: '#/oido/mezcla' },
      },
    ],
  },
  {
    id: '2026-12-25-caja-bus',
    fecha: '25 dic 2026',
    titulo: 'Un bus para la Caja de ritmos',
    cosas: [
      {
        texto: 'Con la P4.2, **Mezcla** trae tres perillas: **Cuarto** (la reverb del sonido que tocaste), **Pegamento** y **Suciedad** para toda la batería junta. Lo que ya tenías suena igual.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-25-buses',
    fecha: '25 dic 2026',
    titulo: 'Buses y envíos',
    cosas: [
      {
        texto: '**P4.2**: un **mapa** con cables que enseña por dónde viaja cada sonido. Junta la batería en un bus, encuentra el que suena dos veces y descubre de dónde sale una reverb.',
        donde: { etiqueta: 'Abrir la P4.2', href: '#/leccion/15.2' },
      },
      {
        texto: 'La práctica **Mezcla** crece con dos niveles: ¿bajó uno o todo el grupo? y ¿se fue con su reverb? Se abren con la P4.2.',
        donde: { etiqueta: 'Abrir Mezcla', href: '#/oido/mezcla' },
      },
    ],
  },
  {
    id: '2026-12-25-caja-mezcla',
    fecha: '25 dic 2026',
    titulo: 'Mezcla en la Caja de ritmos',
    cosas: [
      {
        texto: 'Con la P4.1, la Caja trae **Mezcla**: los pasos se cambian por el escenario y le das su lugar a cada sonido mientras suena. Se guarda con tu ritmo; lo que ya tenías suena igual.',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-12-25-balance',
    fecha: '25 dic 2026',
    titulo: 'Balance y paneo',
    cosas: [
      {
        texto: '**P4.1**, la primera de **Mezcla y máster**: un **escenario** donde cada sonido tiene su lugar. Hacia ti es el volumen; de lado a lado, el paneo.',
        donde: { etiqueta: 'Abrir la P4.1', href: '#/leccion/15.1' },
      },
      {
        texto: 'Práctica nueva en Oído: **Mezcla**. ¿Quién se movió? ¿De qué lado quedó? Se abre con la P4.1.',
        donde: { etiqueta: 'Abrir Mezcla', href: '#/oido/mezcla' },
      },
    ],
  },
  {
    id: '2026-12-25-sinte-macro',
    fecha: '25 dic 2026',
    titulo: 'Macro y Espacio en el Sintetizador',
    cosas: [
      {
        texto: 'Con la P3.13, la pestaña **Toque** trae **Macro** (una perilla que mueve hasta tres cosas, cada una con su 0 y su 100) y **Espacio** (reverb y eco). Los sonidos que ya tenías suenan igual.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
      { texto: 'En **Toque** vuelve a verse la onda del sonido: no se dibujaba desde la P3.10.' },
    ],
  },
  {
    id: '2026-12-25-preset',
    fecha: '25 dic 2026',
    titulo: 'De la idea al preset',
    cosas: [
      {
        texto: '**P3.13**: cuatro preguntas para armar el sonido que imaginas, una **perilla** que mueve tres cosas a la vez y **tu preset**, guardado con su nombre. Con ella, **Producción 3 queda completa**.',
        donde: { etiqueta: 'Abrir la P3.13', href: '#/leccion/13.13' },
      },
      {
        texto: '**Timbre** tiene nivel 15: ¿qué parte cambió? Se abre con la P3.13.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-25-cortadora-afinar',
    fecha: '25 dic 2026',
    titulo: 'La Cortadora afina',
    cosas: [
      {
        texto: 'Con la P3.12, **Afinar** lleva todo tu sample a otra **nota** y otro **tempo**, le da su nota a **cada pad** (con un solo sonido haces una melodía) y le pone encima un bombo, una caja o un hat.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
    ],
  },
  {
    id: '2026-12-25-afinar',
    fecha: '25 dic 2026',
    titulo: 'Afinar, estirar y encimar',
    cosas: [
      {
        texto: '**P3.12**: lleva un sample a la **nota** y al **tempo** de tu canción, descubre por qué una voz suena a ardilla y haz que dos cajas **sumen** en vez de borrarse.',
        donde: { etiqueta: 'Abrir la P3.12', href: '#/leccion/13.12' },
      },
      {
        texto: '**Timbre** tiene nivel 14: ¿qué le cambiaron? Se abre con la P3.12.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-25-cortadora',
    fecha: '25 dic 2026',
    titulo: 'La Cortadora',
    cosas: [
      {
        texto: 'Herramienta nueva: **graba** lo que sea o **abre un audio** de tu teléfono, córtalo por golpes y toca sus pedazos en **otro orden**, con beat y tempo. Todo se queda en tu dispositivo. Se abre con la P3.11.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
    ],
  },
  {
    id: '2026-12-25-samplear',
    fecha: '25 dic 2026',
    titulo: 'Samplear y cortar',
    cosas: [
      {
        texto: '**P3.11**: elige dónde empieza un sample, haz que un loop dé la vuelta, corta una batería golpe por golpe y toca sus pedazos en **otro orden**.',
        donde: { etiqueta: 'Abrir la P3.11', href: '#/leccion/13.11' },
      },
      {
        texto: '**Timbre** tiene nivel 13: ¿qué le pasa a este corte? Se abre con la P3.11.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-25-sinte-acompana',
    fecha: '25 dic 2026',
    titulo: 'Toca encima de tu propio pad',
    cosas: [
      {
        texto: 'En el **Sintetizador**, el botón **Acompaña** pone otro de tus sonidos de fondo para que toques encima. Además: **Lados** abre un sonido a izquierda y derecha, **Dedo** lo hace temblar al subir el dedo, y hay tres sonidos nuevos: **Nube**, **Coro** y **Solista**. Se abre con la P3.10.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
    ],
  },
  {
    id: '2026-12-25-pad-lead',
    fecha: '25 dic 2026',
    titulo: 'Tu pad y tu lead',
    cosas: [
      {
        texto: '**P3.10**: funde un acorde en otro, haz que una línea **se deslice y tiemble** como una voz y saca al lead del fondo sin subirle el volumen.',
        donde: { etiqueta: 'Abrir la P3.10', href: '#/leccion/13.10' },
      },
      {
        texto: '**Timbre** tiene nivel 12: ¿qué hace este lead? Se abre con la P3.10.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-25-sinte-toque',
    fecha: '25 dic 2026',
    titulo: 'Un 808 en tu Sintetizador',
    cosas: [
      {
        texto: 'Pestaña nueva en el **Sintetizador**: **Toque**, con golpe, cola, suciedad y **glide** para cualquier sonido. Trae tres: **808 limpio**, **808 con golpe** y **808 sucio**. Se abre con la P3.9.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
    ],
  },
  {
    id: '2026-12-25-808',
    fecha: '25 dic 2026',
    titulo: 'Diseña tu propio 808',
    cosas: [
      {
        texto: '**P3.9**: quítale piezas a un **808** para oír qué hace cada una, ensúcialo hasta que se oiga en el celular y haz que sus notas se deslicen.',
        donde: { etiqueta: 'Abrir la P3.9', href: '#/leccion/13.9' },
      },
      {
        texto: '**Timbre** tiene nivel 11: ¿qué le falta a este 808? Se abre con la P3.9.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
      {
        texto: 'Corregimos la **P1.4**: para que un 808 corte al anterior en FL se usa **Max poly en 1**, no «Cut itself».',
        donde: { etiqueta: 'Abrir la P1.4', href: '#/leccion/12.4' },
      },
    ],
  },
  {
    id: '2026-12-25-sinte-fm',
    fecha: '25 dic 2026',
    titulo: 'FM en tu Sintetizador',
    cosas: [
      {
        texto: 'Cada onda del **Sintetizador** puede ser una pareja de **FM**: un solo punto mueve su proporción y su cantidad. Trae cuatro sonidos nuevos: **Piano eléctrico**, **Campana**, **Metal** y **Bajo FM**. Se abre con la P3.8.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
    ],
  },
  {
    id: '2026-12-25-fm',
    fecha: '25 dic 2026',
    titulo: 'Campanas y pianos con dos ondas',
    cosas: [
      {
        texto: '**P3.8**: la **FM**. Acelera un vibrato hasta que se vuelva un timbre, arma una **campana** y adivina la receta de un **piano eléctrico**.',
        donde: { etiqueta: 'Abrir la P3.8', href: '#/leccion/13.8' },
      },
      {
        texto: '**Timbre** tiene nivel 10: ¿qué pareja es? Se abre con la P3.8.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-25-sinte-tablas',
    fecha: '25 dic 2026',
    titulo: 'Tablas en tu Sintetizador',
    cosas: [
      {
        texto: 'Cada onda del **Sintetizador** puede ser una **tabla**: arrastra su posición o deja que la muevan la envolvente y el LFO. Trae dos sonidos nuevos, **Cristal** y **Habla**. Se abre con la P3.7.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
    ],
  },
  {
    id: '2026-12-25-tabla',
    fecha: '25 dic 2026',
    titulo: 'Una onda que son muchas',
    cosas: [
      {
        texto: '**P3.7**: las **wavetables**. Pasa sus hojas con el dedo, haz que un bajo diga **vocales** y arma tu propia tabla.',
        donde: { etiqueta: 'Abrir la P3.7', href: '#/leccion/13.7' },
      },
      {
        texto: '**Timbre** tiene nivel 9: ¿a dónde llega? Se abre con la P3.7.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-24-lfo',
    fecha: '24 dic 2026',
    titulo: 'El wobble y el vibrato',
    cosas: [
      {
        texto: '**P3.6**: el **LFO** mueve tu sonido sin parar. Escribe un wobble tiempo por tiempo y conecta los **cables** de la matriz.',
        donde: { etiqueta: 'Abrir la P3.6', href: '#/leccion/13.6' },
      },
      {
        texto: 'Tu **Sintetizador** gana la pestaña **LFO**, con dos sonidos nuevos: Wobble y Canta. Se abre con la P3.6.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
      {
        texto: '**Timbre** tiene nivel 8: ¿cada cuánto se mueve? Se abre con la P3.6.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-24-mueve',
    fecha: '24 dic 2026',
    titulo: 'Sonidos que hablan',
    cosas: [
      {
        texto: '**P3.5**: la envolvente ahora mueve el filtro y la altura. Haz un bajo que dice **«wow»** y convierte un seno en un bombo.',
        donde: { etiqueta: 'Abrir la P3.5', href: '#/leccion/13.5' },
      },
      {
        texto: 'Tu **Sintetizador** ya mueve el filtro: en Envolvente, elige **Filtro**. Trae dos sonidos nuevos, Wow y Amanecer. Se abre con la P3.5.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
      {
        texto: '**Timbre** tiene nivel 7: ¿qué se mueve? Se abre con la P3.5.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-24-sintetizador',
    fecha: '24 dic 2026',
    titulo: 'Tu propio Sintetizador',
    cosas: [
      {
        texto: '**Sintetizador**: hasta tres ondas, filtro y envolvente, con su teclado. Parte de un pluck, un bajo o un pad y **guarda los tuyos**. Se abre con la P3.4.',
        donde: { etiqueta: 'Abrir Herramientas', href: '#/herramientas' },
      },
    ],
  },
  {
    id: '2026-12-24-envolvente',
    fecha: '24 dic 2026',
    titulo: 'La forma de una nota',
    cosas: [
      {
        texto: '**P3.4**: con el mismo acorde haces un pluck, un órgano o un pad. Mantén la tecla y mira pasar el **ataque, decay, sustain y release**.',
        donde: { etiqueta: 'Abrir la P3.4', href: '#/leccion/13.4' },
      },
      {
        texto: '**Timbre** tiene nivel 6: ¿qué forma tiene? Golpe corto, se sostiene, entra lento o se queda sonando. Se abre con la P3.4.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-24-filtro',
    fecha: '24 dic 2026',
    titulo: 'Quitar para dar forma',
    cosas: [
      {
        texto: '**P3.3**: arrastra el **filtro** de un sinte, haz que cante y ve qué armónicos se quedan.',
        donde: { etiqueta: 'Abrir la P3.3', href: '#/leccion/13.3' },
      },
      {
        texto: '**Timbre** tiene nivel 5: ¿qué le hizo el filtro? Nada, lo cerró, le puso pico o le quitó el cuerpo. Se abre con la P3.3.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-24-osciladores',
    fecha: '24 dic 2026',
    titulo: 'De una sierra a una pared',
    cosas: [
      {
        texto: '**P3.2**: suma osciladores, **separa las voces** con el dedo y mira cómo laten. También afinas una de oído.',
        donde: { etiqueta: 'Abrir la P3.2', href: '#/leccion/13.2' },
      },
      {
        texto: '**Timbre** tiene nivel 4: ¿qué le sumaron? Nada, una octava, otra desafinada o un unísono. Se abre con la P3.2.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
    ],
  },
  {
    id: '2026-12-24-ondas',
    fecha: '24 dic 2026',
    titulo: 'Empieza Sound design: arma tu propia onda',
    cosas: [
      {
        texto: '**P3.1**: la misma nota puede sonar redonda, hueca o brillante. **Pinta las barras** con el dedo, mira cómo cambia la onda y convierte una sierra en cuadrada.',
        donde: { etiqueta: 'Abrir la P3.1', href: '#/leccion/13.1' },
      },
      {
        texto: 'Práctica nueva en Entrenar › Oído: **Timbre**. ¿Seno, cuadrada, sierra…? Se abre con la P3.1.',
        donde: { etiqueta: 'Abrir Timbre', href: '#/oido/timbre' },
      },
      { texto: 'Producción 3 ya tiene su lista completa: **13 lecciones**, de la primera onda a tu propio preset.', donde: { etiqueta: 'Ver el módulo', href: '#/modulo/13' } },
    ],
  },
  {
    id: '2026-12-24-modulacion',
    fecha: '24 dic 2026',
    titulo: 'Efectos completo: que nada se quede quieto',
    cosas: [
      {
        texto: '**P2.11**: chorus, flanger y phaser son una copia que se mueve: **arrástrala** y óyela cambiar. Luego **dibuja con el dedo** cómo se abre el filtro y arma tu transición con stutter y un platillo al revés.',
        donde: { etiqueta: 'Abrir la P2.11', href: '#/leccion/14.11' },
      },
      {
        texto: 'Nivel nuevo en Entrenar › **Espacio**: «¿Qué se mueve?» Nada, chorus, flanger o phaser. Se abre con la P2.11.',
        donde: { etiqueta: 'Abrir Espacio', href: '#/oido/espacio' },
      },
      { texto: 'Con esta lección, **Producción 2 «Efectos»** queda completa: 11 de 11.', donde: { etiqueta: 'Ver el módulo', href: '#/modulo/14' } },
    ],
  },
  {
    id: '2026-12-23-sidechain',
    fecha: '23 dic 2026',
    titulo: 'Sidechain: tu beat respira',
    cosas: [
      {
        texto: '**P2.10**: los acordes se agachan con cada bombo. Arrastra la curva hasta que vuelvan a tiempo, abre paso en el **808** y haz un **bombo fantasma** que no se oye pero manda.',
        donde: { etiqueta: 'Abrir la P2.10', href: '#/leccion/14.10' },
      },
      {
        texto: 'Nivel nuevo en Entrenar › **Dinámica**: «¿Cómo respira?» No se agachan, vuelven rápido, a tiempo o no alcanzan. Se abre con la P2.10.',
        donde: { etiqueta: 'Abrir Dinámica', href: '#/oido/dinamica' },
      },
    ],
  },
  {
    id: '2026-12-23-saturacion',
    fecha: '23 dic 2026',
    titulo: 'Saturación: romper un poquito para que se oiga más',
    cosas: [
      {
        texto: '**P2.9**: gira el Drive y mira cómo se dobla la curva, toca la **escalera de armónicos** nota por nota, recorta los picos de una batería y haz que tu **808 se oiga en el celular**.',
        donde: { etiqueta: 'Abrir la P2.9', href: '#/leccion/14.9' },
      },
      {
        texto: 'Nivel nuevo en Entrenar › **Dinámica**: «¿Cómo lo rompieron?» Limpio, saturado suave, recortado o pocos bits. Se abre con la P2.9.',
        donde: { etiqueta: 'Abrir Dinámica', href: '#/oido/dinamica' },
      },
    ],
  },
  {
    id: '2026-12-23-delay',
    fecha: '23 dic 2026',
    titulo: 'Delay: un eco que toca contigo',
    cosas: [
      {
        texto: '**P2.8**: gira el tiempo de un golpe **doblado** a un eco de montaña, haz la cuenta para que caiga **en el ritmo**, toca **dónde cae cada eco** y **lánzalo** solo en la última sílaba de la frase.',
        donde: { etiqueta: 'Abrir la P2.8', href: '#/leccion/14.8' },
      },
      {
        texto: 'Nivel nuevo en Entrenar › **Espacio**: «¿Qué eco es?» Slapback, corchea, con puntillo o negra. Se abre con la P2.8.',
        donde: { etiqueta: 'Abrir Espacio', href: '#/oido/espacio' },
      },
      {
        texto: 'Arreglado en la **P2.7**: «¿Qué espacio es?» no tenía botón para escuchar. Ya suena.',
        donde: { etiqueta: 'Abrir la P2.7', href: '#/leccion/14.7' },
      },
    ],
  },
  {
    id: '2026-12-22-reverb',
    fecha: '22 dic 2026',
    titulo: 'Reverb: ¿dónde suena esto?',
    cosas: [
      {
        texto: '**P2.7**: escucha por separado el sonido **directo**, los **rebotes** y la **cola**; viaja de un cuarto a una catedral con una perilla; conoce **sala, hall, plate y spring**; y manda la caja y la melodía a **un mismo cuarto** sin que retumben los graves.',
        donde: { etiqueta: 'Abrir la P2.7', href: '#/leccion/14.7' },
      },
      {
        texto: 'Práctica nueva en Entrenar › Oído: **Espacio**. ¿Cuál tiene reverb? ¿Cuánto dura? ¿Qué lugar es? Cinco niveles, cada vez con menos reverb. Se abre con la P2.7.',
        donde: { etiqueta: 'Probar Espacio', href: '#/oido/espacio' },
      },
    ],
  },
  {
    id: '2026-12-21-samples-urbano',
    fecha: '21 dic 2026',
    titulo: 'Los sonidos que hicieron el reggaetón',
    cosas: [
      {
        texto: '**5 samples nuevos** en la Historia de la música (ya son **25**): el riddim **Pounder**, el esqueleto del reggaetón de los 90; el **Coolie Dance** («Culo», «BbY WOW»); el **«Moombah!»** que, más lento, hizo nacer el moombahton; el riff de **«Get Ur Freak On»** en «Safaera» y **«Hier encore»** de Aznavour en «Mónaco».',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
    ],
  },
  {
    id: '2026-12-21-historia-breaks',
    fecha: '21 dic 2026',
    titulo: 'Toca los breaks de la historia',
    cosas: [
      {
        texto: 'En la ficha de un sample de la **Historia de la música**, el botón de oro **«Tócalo en la Caja de ritmos»** abre el break **recreado** con la batería de la app, a su tempo: **Amen break, Funky Drummer, Think, Apache, Impeach the President y Dem Bow**. La flechita ‹ te regresa a su ficha.',
        donde: { etiqueta: 'Tocar el Amen break', href: '#/caja/amen' },
      },
      {
        texto: 'Los seis también están en la **Caja de ritmos**, en «Breaks de la Historia».',
        donde: { etiqueta: 'Abrir la Caja', href: '#/caja' },
      },
      {
        texto: 'Cada canción de la Historia trae **«¿Qué samplea?»**: abre su búsqueda en **WhoSampled** (qué samplea y quién la sampleó).',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
    ],
  },
  {
    id: '2026-12-21-historia-canciones',
    fecha: '21 dic 2026',
    titulo: 'Canciones de los 171 géneros',
    cosas: [
      {
        texto: 'Ya **todos los géneros** de la **Historia de la música** traen sus **3 canciones clave**: del «Libertango» al «Pepas», del gamelan al funk automotivo. En los más antiguos van piezas y grabaciones históricas.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
      {
        texto: 'El **buscador** ahora encuentra **canciones** (♪: te lleva a su género y la enciende en la ficha) y **samples** (◆: abre su ficha; también por la canción original, como «Winstons» → Amen break).',
      },
    ],
  },
  {
    id: '2026-12-20-historia-samples',
    fecha: '20 dic 2026',
    titulo: 'Canciones y samples en la historia',
    cosas: [
      {
        texto: 'Al tocar un género de la **Historia de la música**, encima de su línea salen sus **canciones clave** (♪ en su año). Tócalas y en la ficha se encienden con su botón de **Spotify**.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
      {
        texto: 'Los **samples** viajan: un **rombo** nace en el género de la canción original y una **línea punteada** lo lleva a los géneros que lo usaron. El **Amen break** sale del funk de 1969 y llega al hip hop y al jungle; el **Dem Bow**, del dancehall al reggaetón.',
      },
      {
        texto: 'En **Capas**, prende **«Rombo = sample»** para ver los 20 a la vez. Cada sample trae su ficha: la original, qué es y dónde se oye.',
      },
    ],
  },
  {
    id: '2026-12-20-historia-urbano',
    fecha: '20 dic 2026',
    titulo: '37 géneros nuevos en la historia',
    cosas: [
      {
        texto: 'La **Historia de la música** ya tiene **171 géneros**. Llega la familia **Urbano latino** (en fucsia): reggaetón, dembow, funk carioca y los nuevos **reggaetón mexa**, **RKT**, **neoperreo** y **funk automotivo**.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
      {
        texto: 'También: **flamenco**, **cumbia sonidera** y **rebajada**, **sierreño** (de él vienen los corridos tumbados), **cumbia villera**, **chicha**, **tribal guarachero**, **guaracha**, **krautrock**, **hardcore punk**, **jersey club**, **gqom**, **afro house**, **synthwave**, **dangdut** y más, cada uno con sus artistas en su época.',
      },
      {
        texto: 'El **jersey club** que domines en el **Árbol de géneros** ya cuenta solo en **Mi avance**.',
        donde: { etiqueta: 'Abrir Mi avance', href: '#/historia/avance' },
      },
    ],
  },
  {
    id: '2026-12-20-historia-avance',
    fecha: '20 dic 2026',
    titulo: 'Tu avance en la historia de la música',
    cosas: [
      {
        texto: 'En la **Historia de la música**, el botón **✓** de arriba abre **Mi avance**: toda la historia en una pantalla, tus géneros estudiados en **verde** y lo que te falta en **oro**. Arrastra la **línea** hasta el año que ya estudiaste.',
        donde: { etiqueta: 'Abrir Mi avance', href: '#/historia/avance' },
      },
      {
        texto: 'Marca un género con **«Lo estudié»** en su ficha o tocando su puntito. Los que **dominaste en el Árbol de géneros** ya salen marcados solos.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
    ],
  },
  {
    id: '2026-12-20-historia-plegar',
    fecha: '20 dic 2026',
    titulo: 'Pliega el mapa de la historia',
    cosas: [
      {
        texto: 'En la **Historia de la música**, toca el nombre de una familia (o de un carril de inventos) y se **pliega** en una línea con solo sus puntos; tócala otra vez para abrirla. El botón nuevo de arriba **pliega o despliega todas** a la vez. Plegada, la línea **engorda según lo que pesó la familia** en cada época (nada antes de nacer: mira cómo crece el hip hop).',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
      {
        texto: 'El **zoom** sube con los demás botones, los **años** quedan solo abajo con una muesca bajo cada línea, y revisamos tres géneros: la canción de Broadway (1885), la disco (1972) y el EDM (2006) ya nacen después de sus padres.',
        donde: { etiqueta: 'Verlo', href: '#/historia' },
      },
    ],
  },
  {
    id: '2026-12-20-historia-inventos',
    fecha: '20 dic 2026',
    titulo: 'Inventos, regiones y artistas en su época',
    cosas: [
      {
        texto: 'En la **Historia de la música**, toca un género y sus artistas salen **sobre su línea, en sus años de oro** (los Skatalites, en 1963–65 y desde 1983). Toca uno y ve directo a su Spotify.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
      {
        texto: '**61 inventos** que cambiaron el sonido —la TR-808, el Auto-Tune, la reverb de resorte, la MPC, FL Studio…—: qué cambió, canciones donde se oye y los géneros que ayudó a crear, unidos con una línea.',
        donde: { etiqueta: 'Ver los inventos', href: '#/historia' },
      },
      {
        texto: '**35 géneros nuevos** (raga, J-pop, highlife, bachata, vallenato, fado, shoegaze…) y las **regiones** se prenden y apagan: varias a la vez, y se quedan como las dejaste.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
    ],
  },
  {
    id: '2026-12-19-historia-spotify',
    fecha: '19 dic 2026',
    titulo: 'Escúchalos en Spotify',
    cosas: [
      {
        texto: 'En la ficha de cada género, cada artista trae su botón de **Spotify**: abre el blues del Delta y ve directo a Robert Johnson o Bessie Smith.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
      {
        texto: 'Los **años** se quedan fijos arriba y abajo, los nombres van **encima** de las líneas y, al elegir un género, los demás nombres se apagan.',
        donde: { etiqueta: 'Verlo', href: '#/historia' },
      },
    ],
  },
  {
    id: '2026-12-19-historia-pantalla',
    fecha: '19 dic 2026',
    titulo: 'El árbol, en toda la pantalla',
    cosas: [
      {
        texto: 'La **Historia de la música** ahora es un mapa de pantalla completa: los filtros (**buscar, Época, Capas y Región**) flotan arriba y no se van aunque te muevas por el árbol.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
      {
        texto: '**Zoom**: abre dos dedos para acercar (o usa los botones **+** y **−**). Aleja para ver los 400 años de un vistazo. Lo de tu familia y las tendencias está en el **libro** de arriba.',
        donde: { etiqueta: 'Probar el zoom', href: '#/historia' },
      },
    ],
  },
  {
    id: '2026-12-19-historia-musica',
    fecha: '19 dic 2026',
    titulo: 'Historia de la música',
    cosas: [
      {
        texto: 'Herramienta nueva: **el árbol de la música**. 99 géneros en 400 años, de los tambores de África occidental a los corridos tumbados. Toca uno y ve quién lo hizo grande, de dónde viene y qué hijos tuvo.',
        donde: { etiqueta: 'Abrir la Historia', href: '#/historia' },
      },
      {
        texto: 'Tres capas: el **tamaño** es su impacto, la **mancha** cuánto sonó en cada época (y hoy) y el **fondo** la región del mundo de donde salió. Pon tu año y mira qué escuchaban tus **bisabuelos, abuelos, papás y tú**.',
        donde: { etiqueta: 'Ver las capas', href: '#/historia' },
      },
    ],
  },
  {
    id: '2026-12-19-dinamica-fina',
    fecha: '19 dic 2026',
    titulo: 'Dinámica fina',
    cosas: [
      {
        texto: '**P2.6**: tres herramientas finas. El **transient shaper** (más golpe o menos cola, sin umbral), la **puerta** (arrastra la línea de oro hasta que el soplido desaparezca entre golpes) y el **de-esser**, con una voz que canta y unas eses que raspan. Y un botón nuevo: **Lo que quita**.',
        donde: { etiqueta: 'Abrir la P2.6', href: '#/leccion/14.6' },
      },
      {
        texto: 'Dinámica tiene **nivel 6** en Entrenar › Oído: ¿más golpe, menos golpe, más cola o menos cola? Se abre con la P2.6.',
        donde: { etiqueta: 'Probar Dinámica', href: '#/oido/dinamica' },
      },
    ],
  },
  {
    id: '2026-12-19-compresion-practica',
    fecha: '19 dic 2026',
    titulo: 'Compresión en la práctica',
    cosas: [
      {
        texto: '**P2.5**: para qué sirve un compresor. La **caja con pegada** (el compresor solo en su canal), una melodía que no pierde notas, la **compresión en paralelo** con su Mix, el **pegamento** del bus y tres personalidades: VCA, FET y óptico.',
        donde: { etiqueta: 'Abrir la P2.5', href: '#/leccion/14.5' },
      },
      {
        texto: 'Práctica nueva **Dinámica** en Entrenar › Oído: ¿tiene compresión?, ¿cuánta?, ¿de qué tipo? Siempre al mismo volumen, para que no te engañe el «más fuerte suena mejor». En la respuesta sale la curva del compresor.',
        donde: { etiqueta: 'Probar Dinámica', href: '#/oido/dinamica' },
      },
    ],
  },
  {
    id: '2026-12-18-compresion',
    fecha: '18 dic 2026',
    titulo: 'Compresión: los cuatro controles',
    cosas: [
      {
        texto: '**P2.4**: el compresor como una mano en el fader. Gira el **umbral**, el **ratio**, el **ataque** y el **release** y míralo en su curva, en la línea del tiempo y en el **medidor GR** (lo que baja, en oro).',
        donde: { etiqueta: 'Abrir la P2.4', href: '#/leccion/14.4' },
      },
      {
        texto: '**Iguala de oído**: suena un original y giras tu perilla hasta que suene igual. Cuenta como pregunta: dos intentos.',
      },
    ],
  },
  {
    id: '2026-12-18-mini-piano',
    fecha: '18 dic 2026',
    titulo: 'La respuesta, en el piano',
    cosas: [
      {
        texto: '**Mini piano** en la respuesta de las preguntas de escalas, armaduras, relativas y acordes: sus notas encendidas, las **alteraciones en oro**, la tónica con un aro y, si algo cambia (Do mayor → Do menor), la nota de antes punteada. Toca una tecla o «Escuchar».',
        donde: { etiqueta: 'Probarlo en la M2.4', href: '#/leccion/3.4' },
      },
    ],
  },
  {
    id: '2026-12-18-repasar',
    fecha: '18 dic 2026',
    titulo: 'Repasar lo marcado',
    cosas: [
      {
        texto: '**Repasar lo marcado** en Aprender › Apuntes (y «Repasar» en cada lección): por cada bandera, una **pregunta parecida**, nunca la misma. Acierta **2 veces seguidas** y la bandera baja sola.',
        donde: { etiqueta: 'Abrir Apuntes', href: '#/aprender/apuntes' },
      },
    ],
  },
  {
    id: '2026-12-18-apuntes',
    fecha: '18 dic 2026',
    titulo: 'Banderas y Apuntes',
    cosas: [
      {
        texto: '**Bandera** en cada pregunta: se pone sola cuando la respuesta sale en rojo, y tú la pones (o la quitas) aunque aciertes. También al fallar en «¿Ya lo sabes?».',
      },
      {
        texto: '**Aprender › Apuntes**: la teoría ordenada como los módulos. En cada lección, lo que aprendiste, las explicaciones para releer con sus sonidos y tus preguntas con bandera.',
        donde: { etiqueta: 'Abrir Apuntes', href: '#/aprender/apuntes' },
      },
    ],
  },
  {
    id: '2026-12-18-espacio',
    fecha: '18 dic 2026',
    titulo: 'P2.3: EQ que hace espacio',
    cosas: [
      {
        texto: 'Lección **P2.3 «EQ: carácter y espacio»**: realces anchos para dar carácter y, por primera vez, el EQ en **un solo canal** dentro del beat (como en el Mixer de FL).',
        donde: { etiqueta: 'Abrir la P2.3', href: '#/leccion/14.3' },
      },
      {
        texto: '**Hazle espacio al bombo**: el bombo y el 808 se tapan (en oro); corta al 808 y mira cómo el oro se achica hasta que se oyen los dos. También el **mapa de canales** y el **EQ dinámico**.',
      },
    ],
  },
  {
    id: '2026-12-17-camino',
    fecha: '17 dic 2026',
    titulo: 'Tu camino en otro dispositivo',
    cosas: [
      {
        texto: '**Código de tu camino**: un código corto con tus lecciones, metas y retos. Escríbelo (o escanea el QR) en tu otro dispositivo y se abre el mismo camino.',
        donde: { etiqueta: 'Ver mi código', href: '#/configuracion' },
      },
      {
        texto: 'En iPhone, un aviso para **instalar la app** y que no se borre lo que llevas.',
      },
    ],
  },
  {
    id: '2026-12-17-eq',
    fecha: '17 dic 2026',
    titulo: 'P2.2: EQ y la práctica Frecuencias',
    cosas: [
      {
        texto: 'Lección **P2.2 «EQ: quitar lo que sobra»**: el **mapa de las bandas** (Sub, Graves, Barro, Medios, Presencia y Aire; tócalas y suenan solas), los tipos de filtro, el pasa-altos, la **Q** y el barro.',
        donde: { etiqueta: 'Abrir la P2.2', href: '#/leccion/14.2' },
      },
      {
        texto: '**Encuentra el pitido**: barre con una campana subida hasta que algo chille y córtalo ahí, como en cualquier EQ. La curva ahora es la de verdad y se arrastra también hacia arriba y abajo.',
      },
      {
        texto: 'Práctica nueva **Frecuencias** en Entrenar › Oído: suena normal y luego con una banda cambiada, ¿cuál fue? Se abre al terminar la P2.2.',
        donde: { etiqueta: 'Ir a Entrenar', href: '#/practicar' },
      },
    ],
  },
  {
    id: '2026-12-17-efectos',
    fecha: '17 dic 2026',
    titulo: 'Producción 2: Efectos',
    cosas: [
      {
        texto: 'Módulo nuevo **Producción 2 · Efectos**: qué hace cada perilla (EQ, compresión, reverb, delay, saturación, sidechain…), sin casarse con ninguna marca. Empieza con la **P2.1 «Cómo funciona un efecto»**: decibeles y el techo, seco y mojado, insert y envío y el orden de la cadena.',
        donde: { etiqueta: 'Abrir la P2.1', href: '#/leccion/14.1' },
      },
      {
        texto: 'El **panel de efecto**: un loop suena en bucle y giras la perilla mientras ves lo que pasa (la **curva** del filtro, el **medidor** que se pone rojo al pasar de 0 dB, la **cola** de la reverb) y comparas **con y sin efecto**.',
      },
      {
        texto: 'Producción se reordena: **1** Beats · **2** Efectos · **3** Sound design · **4** Mezcla y máster (módulo nuevo) · **5** De la teoría a la canción.',
        donde: { etiqueta: 'Ver los módulos', href: '#/aprender/modulos' },
      },
    ],
  },
  {
    id: '2026-12-16-por-que',
    fecha: '16 dic 2026',
    titulo: '¿Por qué? en Toca el acorde',
    cosas: [
      {
        texto: 'Al responder en **Toca el acorde**, el botón **¿Por qué?** abre la **receta** del acorde (sus notas apiladas con el salto entre cada una: 3.ª M, 3.ª m…), qué fue la nota que no iba y cuál estaba a medio tono, **escuchar** el acorde y lo que tocaste y **Repasar en la lección** donde se ve (al salir de ella vuelves al juego).',
        donde: { etiqueta: 'Jugar', href: '#/oido/tocar' },
      },
    ],
  },
  {
    id: '2026-12-15-toca-acorde',
    fecha: '15 dic 2026',
    titulo: 'Toca el acorde',
    cosas: [
      {
        texto: 'Ejercicio nuevo en **Entrenar › Oído**: sale un acorde escrito (**C**, **Fm**, **A♯**, **G♯m**…) y tocas sus notas en el piano, en cualquier orden y octava. En la computadora, con el **teclado** (Z…M y Q…U, como en FL Studio); en el celular se ven las **dos octavas** enteras.',
        donde: { etiqueta: 'Jugar', href: '#/oido/tocar' },
      },
      {
        texto: '**13 niveles**: de mayor y menor a disminuidos, suspendidos, séptimas, sextas, m7♭5, add9, novenas, oncenas, trecenas y **alterados** (7♭9, 7♯9…). La dificultad suma raíces con ♯ y ♭, acordes **con bajo** (C/E) y al final quita las ayudas. Con vidas y **Contrarreloj**.',
      },
    ],
  },
  {
    id: '2026-12-12-acorde-piano',
    fecha: '12 dic 2026',
    titulo: 'Acordes en el Piano libre',
    cosas: [
      {
        texto: 'En el **Piano libre**, debajo del teclado: **Acorde** para escribirlo (con la misma hoja de la barra de acordes: de la tonalidad, nota + tipo o escrito) y **Escuchar** para tocarlo. Sus teclas quedan marcadas en el piano.',
        donde: { etiqueta: 'Abrir el piano', href: '#/piano' },
      },
    ],
  },
  {
    id: '2026-12-12-barra-acordes',
    fecha: '12 dic 2026',
    titulo: 'Progresiones en el círculo',
    cosas: [
      {
        texto: 'En el **Círculo de quintas**, abajo, una **barra de acordes**: 4, 8 o 16 compases, un acorde en cada uno (C, Am, G♯, F♯°7…). Elige uno de la tonalidad con un toque, arma nota + tipo o escríbelo.',
        donde: { etiqueta: 'Abrir el círculo', href: '#/circulo' },
      },
      {
        texto: 'Debajo sale **la progresión en números** (I vi IV V) con su función T · S · D, en la tonalidad que elijas en el círculo. Lo que queda **fuera de la tonalidad** sale en oro (♭VII, ♯iv°7…).',
      },
      {
        texto: 'Suena en bucle con su **tempo**, trae **plantillas** de un toque y, si cambias de tonalidad, **«Llevar a…»** la transporta.',
      },
    ],
  },
  {
    id: '2026-12-05-tocala',
    fecha: '5 dic 2026',
    titulo: 'Tócala y el nombre arriba',
    cosas: [
      {
        texto: 'En el **Laboratorio de Gigantes**, cada canción con su progresión trae **«Tócala»**: una ficha por acorde con su grado; la que suena se enciende y el piano marca sus teclas. Toca una ficha para oír ese acorde solo.',
        donde: { etiqueta: 'Tocar Pink + White', href: '#/gigantes/cancion/frank-ocean--pink-white' },
      },
      {
        texto: 'Las progresiones salen de **Hooktheory** (6 canciones). misa y malibU aún no tienen: las sumaremos cuando haya una fuente segura.',
      },
      {
        texto: 'Al bajar en una canción, un artista o un género, su **nombre se queda arriba** junto a la flechita (en la canción, también el artista).',
      },
    ],
  },
  {
    id: '2026-12-05-gigantes',
    fecha: '5 dic 2026',
    titulo: 'Laboratorio de Gigantes',
    cosas: [
      {
        texto: 'Herramienta nueva: el **Laboratorio de Gigantes**. Qué hace grandes a Frank Ocean, Mac Miller, Bad Bunny, Nsqk y rusowsky, canción por canción: **música**, **letra**, **por qué pega** y **qué robarle** para tu música.',
        donde: { etiqueta: 'Abrir el laboratorio', href: '#/gigantes' },
      },
      {
        texto: 'Cada canción trae su **radar** de 6 dimensiones encima del perfil **típico de su género** (línea punteada), y **Tus notas**: pega fragmentos de letra y apuntes; se guardan solo en tu teléfono.',
      },
      {
        texto: '**Comparar**: dos canciones, el promedio de un artista o un género, lado a lado, con la **mayor diferencia** dicha en una frase. Y 7 **perfiles de género** con su tempo, armonía, letra y forma.',
        donde: { etiqueta: 'Comparar', href: '#/gigantes/comparar' },
      },
    ],
  },
  {
    id: '2026-11-19-808',
    fecha: '19 nov 2026',
    titulo: 'El 808',
    cosas: [
      {
        texto: 'Lección nueva **P1.4 «El 808: el bombo que canta»**: un bombo largo con **nota**. Afinarlo a los acordes, recortar su **cola** y deslizarlo con el **glide**.',
        donde: { etiqueta: 'Abrir la lección', href: '#/leccion/12.4' },
      },
      {
        texto: 'El Piano roll del 808 trae la **fila del bombo**, la cola que pisa un golpe **en oro** y el pincel **Nota · Slide**, como en FL Studio.',
      },
      {
        texto: 'En el **árbol de géneros** se abren **reggaetón** y **phonk** con la lección, ya con su 808. La **Caja de ritmos** suma el **cencerro**.',
        donde: { etiqueta: 'Abrir el árbol', href: '#/generos' },
      },
    ],
  },
  {
    id: '2026-11-18-rolls',
    fecha: '18 nov 2026',
    titulo: 'Hi-hats y rolls',
    cosas: [
      {
        texto: 'Lección nueva **P1.3 «Hi-hats y rolls»**: corcheas, tresillos y semicorcheas, golpes **suaves** y **rolls** de 2 y de 3, como en el trap.',
        donde: { etiqueta: 'Abrir la lección', href: '#/leccion/12.3' },
      },
      {
        texto: 'El Channel rack tiene **pincel**: Golpe, Suave, ×2 y ×3. Eliges uno y pintas los pasos. En la **Caja de ritmos** sale al terminar la lección.',
        donde: { etiqueta: 'Abrir la Caja de ritmos', href: '#/caja' },
      },
      {
        texto: 'En el **árbol de géneros** se abren tres ramas con la lección: **drill**, **jersey club** y **dubstep**.',
        donde: { etiqueta: 'Abrir el árbol', href: '#/generos' },
      },
    ],
  },
  {
    id: '2026-11-18-arbol',
    fecha: '18 nov 2026',
    titulo: 'El árbol de géneros',
    cosas: [
      {
        texto: 'Ejercicio nuevo en **Entrenar › Ritmo**: el **árbol de géneros**. Cuatro troncos (pop, boom bap, house y dembow) y sus ramas: cada una es «su padre más un cambio».',
        donde: { etiqueta: 'Abrir el árbol', href: '#/generos' },
      },
      {
        texto: 'Cada género se **domina** con tres pruebas: **Escúchalo** (el rack se transforma desde su padre, con el cambio en oro), **Reconócelo** (4 de 5) y **Prográmalo** de oído. Al dominarlo se **abren sus hijos**.',
      },
      {
        texto: 'Nueve ramas nuevas: rock, funk, lo-fi, drum & bass, techno, UK garage, dembow dominicano, afrobeats y moombahton (con dos padres). Otras esperan su lección.',
      },
      {
        texto: 'El Channel rack tiene **perilla de Swing**, como la de FL Studio. En la **Caja de ritmos** la giras tú y «Empezar con» trae los géneros que ya abriste.',
        donde: { etiqueta: 'Abrir la Caja de ritmos', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-11-18-generos',
    fecha: '18 nov 2026',
    titulo: 'El groove de cada género',
    cosas: [
      {
        texto: 'Lección nueva **P1.2 «El groove de cada género»**: pop, boom bap, trap, house y dembow con el **mismo kit**. Lo que cambia es el tempo, el bombo y la caja.',
        donde: { etiqueta: 'Abrir la lección', href: '#/leccion/12.2' },
      },
      {
        texto: 'Un **rack que cambia de género**: tocas uno y el beat se transforma sin dejar de sonar; lo que cambió brilla en **oro** y el tempo se desliza.',
      },
      {
        texto: 'El Channel rack suma el **hat abierto** (O.Hat) y la **caja**. En la **Caja de ritmos**, «Empezar con» trae los cinco géneros con su tempo.',
        donde: { etiqueta: 'Abrir la Caja de ritmos', href: '#/caja' },
      },
    ],
  },
  {
    id: '2026-11-18-produccion',
    fecha: '18 nov 2026',
    titulo: 'Producción: tu primer beat',
    cosas: [
      {
        texto: 'Llega el área **Producción**, en rojo coral. Lección nueva **P1.1 «Anatomía de un beat»**: el papel de cada sonido (bombo, palmas, hats y percusión) quitando y poniendo capas.',
        donde: { etiqueta: 'Abrir la lección', href: '#/leccion/12.1' },
      },
      {
        texto: 'Ejercicio nuevo: el **Channel rack**, como el de FL Studio. 16 pasos por sonido: toca o arrastra el dedo para encenderlos y usa la luz de cada fila para silenciarla.',
      },
      {
        texto: 'Herramienta nueva: la **Caja de ritmos**, tu beat libre con su tempo. Se abre al terminar la P1.1.',
        donde: { etiqueta: 'Ir a Herramientas', href: '#/herramientas' },
      },
      {
        texto: 'Ruta nueva: **Beats**, con 4 tramos de tu primer beat a una canción. Sound design y Mezcla y máster vienen después.',
        donde: { etiqueta: 'Abrir la ruta', href: '#/ruta/beats' },
      },
    ],
  },
  {
    id: '2026-11-17-analisis',
    fecha: '17 nov 2026',
    titulo: 'Análisis de canciones',
    cosas: [
      {
        texto: 'Lección nueva **A2.7 «Análisis de canciones»**: el método en cuatro preguntas (la casa, los acordes, el número y la cadencia) con «Let It Be», «Hallelujah» y «Hit the Road Jack».',
        donde: { etiqueta: 'Abrir la lección', href: '#/leccion/5.7' },
      },
      {
        texto: 'Ejercicio nuevo: **analiza la rejilla**. Suena la canción y le pones el número a cada compás; se pinta del color de su función. Y un **dictado del bajo** en el Piano Roll.',
      },
      {
        texto: 'El **Curso completo** suma el **bloque 5 «Progresiones y análisis»** (70 pasos en total), y la ruta de Acordes cierra el módulo con un reto.',
        donde: { etiqueta: 'Abrir el bloque 5', href: '#/curso/bloque/5' },
      },
    ],
  },
  {
    id: '2026-11-17-ritmo-armonico',
    fecha: '17 nov 2026',
    titulo: 'Ritmo armónico',
    cosas: [
      {
        texto: 'Lección nueva **A2.6 «Ritmo armónico»**: el mismo loop sobre el mismo beat, **lento, normal y rápido**; el pre-coro que acelera y el acorde que se **adelanta** medio tiempo.',
        donde: { etiqueta: 'Abrir la lección', href: '#/leccion/5.6' },
      },
      {
        texto: 'La **rejilla de compases** ahora muestra cuánto dura cada acorde, con los tiempos que laten debajo. Y un ejercicio nuevo: **toca cuando cambia el acorde**.',
      },
      {
        texto: 'La **ruta de Acordes** suma la lección al final del tramo «Progresiones».',
        donde: { etiqueta: 'Abrir la ruta', href: '#/ruta/acordes' },
      },
    ],
  },
  {
    id: '2026-11-17-blues',
    fecha: '17 nov 2026',
    titulo: 'ii–V–I, blues y las séptimas',
    cosas: [
      {
        texto: 'Lección nueva **A2.5 «I–vi–IV–V, ii–V–I y blues»**: el loop de los **años 50**, el **ii–V–I del jazz** con sus séptimas (**maj7**, **m7** y **7**) y el **blues de 12 compases** en una rejilla que se enciende mientras suena.',
        donde: { etiqueta: 'Abrir la lección', href: '#/leccion/5.5' },
      },
      {
        texto: 'En **Oído › Acordes** se abre el **nivel 5**: séptima mayor y menor séptima.',
        donde: { etiqueta: 'Abrir Acordes', href: '#/oido/acordes' },
      },
      {
        texto: 'La **ruta de Acordes** suma la lección y la meta **«Acordes · maj7 y m7»** en el tramo «Progresiones».',
        donde: { etiqueta: 'Abrir la ruta', href: '#/ruta/acordes' },
      },
    ],
  },
  {
    id: '2026-11-17-progresiones-pop',
    fecha: '17 nov 2026',
    titulo: 'Las progresiones pop y la etapa 3',
    cosas: [
      {
        texto: 'Lección nueva **A2.4 «Las progresiones pop»**: el loop **I–V–vi–IV**, sus **rotaciones**, **I–IV–V** y, en menor, **i–VI–III–VII** e **i–iv–v**, los loops del trap y el reguetón. Construyes loops en el piano y escribes el bajo en el roll.',
        donde: { etiqueta: 'Abrir la lección', href: '#/leccion/5.4' },
      },
      {
        texto: 'La **ruta de Acordes** suma el tramo **«Progresiones»**.',
        donde: { etiqueta: 'Abrir la ruta', href: '#/ruta/acordes' },
      },
      {
        texto: 'Se abre la **etapa 3 «Construir canciones»** del Curso completo con el **bloque 4 «Funciones y loops»**: armonía, semicorcheas, síncopa y vocabulario de Amor y Dinero, y el reto **«Tu loop con letra»**.',
        donde: { etiqueta: 'Abrir el bloque 4', href: '#/curso/bloque/4' },
      },
    ],
  },
  {
    id: '2026-11-17-lento-titulos',
    fecha: '17 nov 2026',
    titulo: 'Tempo lento y títulos más lejanos',
    cosas: [
      {
        texto: 'En **Ritmo**, el tempo **Lento** ahora dice que **no sube de nivel**: el nivel sale en gris con candado y la barra no se llena. Es para practicar sin prisa.',
        donde: { etiqueta: 'Abrir Seguir', href: '#/ritmo/seguir' },
      },
      {
        texto: 'Los **títulos** quedan cada vez más lejos: **Productor** en el nivel 18, **Compositor** en el 28, **Maestro** en el 42, **Virtuoso** en el 60 y **Leyenda** en el **85**.',
        donde: { etiqueta: 'Ir a Inicio', href: '#/' },
      },
    ],
  },
  {
    id: '2026-11-17-experiencia',
    fecha: '17 nov 2026',
    titulo: 'Experiencia y niveles de jugador',
    cosas: [
      {
        texto: 'Ahora ganas **experiencia (XP)**: arriba en Inicio está tu **nivel** y tu **título** (Aprendiz, Músico de cuarto, Beatmaker…). Tócalo para ver tu XP **por área** y los títulos que vienen.',
        donde: { etiqueta: 'Ir a Inicio', href: '#/' },
      },
      {
        texto: 'En los entrenamientos, cada acierto suma **+XP**. Dan más la **dificultad** alta, el modo **Rápido**, el **Contrarreloj**, jugar **con vidas** y los **aciertos seguidos**. Toca la píldora de XP para ver **de dónde salió**. Después de **20 minutos** en el mismo modo, da la mitad: conviene variar.',
        donde: { etiqueta: 'Abrir Entrenar', href: '#/entrenar' },
      },
      {
        texto: 'Al terminar una lección o una partida ves la XP ganada con su desglose. Repetir una lección nunca te quita XP.',
      },
      {
        texto: 'Si entras a un módulo desde **Aprender › Módulos**, la **flechita ‹** de arriba te regresa ahí.',
        donde: { etiqueta: 'Ver los módulos', href: '#/aprender/modulos' },
      },
    ],
  },
  {
    id: '2026-11-17-cadencias',
    fecha: '17 nov 2026',
    titulo: 'Nueva lección: Cadencias',
    cosas: [
      {
        texto: 'La **A2.3** enseña cómo termina una frase, como la puntuación: **auténtica** (punto final), **plagal** (amén), **semicadencia** (coma) y **rota** (sorpresa).',
        donde: { etiqueta: 'Abrir Armonía 2', href: '#/modulo/5' },
      },
      {
        texto: '**Ordena las cadencias** con cuatro cajas, **resuelve el V7** en tonalidades nuevas y **rompe una cadencia** en el roll cambiando una sola nota.',
      },
      {
        texto: 'La ruta de Acordes suma la lección al final del tramo **«Funciones y cadencias»**.',
        donde: { etiqueta: 'Abrir la ruta de Acordes', href: '#/ruta/acordes' },
      },
    ],
  },
  {
    id: '2026-11-17-ritmo-guia',
    fecha: '17 nov 2026',
    titulo: 'Ritmo: guía, pad de Eco y la respuesta',
    cosas: [
      {
        texto: 'En **Seguir**, una **barra celeste** cruza el medidor en cada golpe: es donde caería tu dedo si tocaras ahora. Al dar **Continuar**, el patrón nuevo solo se enciende en las casillas (sin deslizar, salvo al subir de nivel).',
        donde: { etiqueta: 'Abrir Seguir', href: '#/ritmo/seguir' },
      },
      {
        texto: 'En **Eco**, un **pad de seguimiento** arriba del tuyo se ilumina con cada golpe: hace primero lo que tienes que copiar.',
        donde: { etiqueta: 'Abrir Eco', href: '#/ritmo/eco' },
      },
      {
        texto: 'La **bocina** se enciende al **terminar tu turno**: la app toca en tu pad la **respuesta correcta**.',
      },
    ],
  },
  {
    id: '2026-11-17-previas-azar',
    fecha: '17 nov 2026',
    titulo: 'Vistas previas más vivas',
    cosas: [
      {
        texto: 'En **Entrenar**, cada vista previa **responde a su propio ritmo** (ya no todas a la vez) y **a veces se equivoca**: lo que tocó sale en **oro** y la respuesta buena en **verde**, como cuando entrenas.',
        donde: { etiqueta: 'Abrir Entrenar', href: '#/entrenar' },
      },
      {
        texto: '**Ritmo** y **Letras** también cambian en cada vuelta: otros ritmos y tempos, golpes a destiempo u olvidados, más letras y palabras.',
        donde: { etiqueta: 'Ver Ritmo', href: '#/entrenar/ritmo' },
      },
    ],
  },
  {
    id: '2026-11-17-previas-piano',
    fecha: '17 nov 2026',
    titulo: 'El mismo piano en las vistas previas de Oído',
    cosas: [
      {
        texto: '**Intervalos**, **Acordes**, **Funciones** y **Oído absoluto** muestran ahora el **mismo piano**, del mismo tamaño y en el mismo lugar. En Intervalos suenan las dos notas una tras otra; en Funciones, primero la casa (Do) y luego el acorde.',
        donde: { etiqueta: 'Abrir Entrenar', href: '#/entrenar' },
      },
    ],
  },
  {
    id: '2026-11-17-previas',
    fecha: '17 nov 2026',
    titulo: 'Vistas previas con piano y ejemplos variados',
    cosas: [
      {
        texto: 'En **Entrenar**, la vista previa de **Acordes** ahora se ve en un **piano**, y cada vista previa enseña un **ejemplo distinto** en cada vuelta (otros acordes, otras notas, otros ritmos y palabras).',
        donde: { etiqueta: 'Abrir Entrenar', href: '#/entrenar' },
      },
      {
        texto: 'La **flechita ‹** de un entrenamiento (Intervalos, Ritmo, Vocabulario, el cuaderno…) ahora te regresa a **Entrenar** con su tipo elegido.',
      },
    ],
  },
  {
    id: '2026-11-17-contraste',
    fecha: '17 nov 2026',
    titulo: 'Contraste alto',
    cosas: [
      {
        texto: 'En **Configuración › Pantalla** hay una opción nueva, **Contraste**: con **Alto**, los bordes y los textos grises se ven **más marcados** y las barras son **sólidas**.',
        donde: { etiqueta: 'Abrir Configuración', href: '#/configuracion' },
      },
    ],
  },
  {
    id: '2026-11-17-accesibilidad',
    fecha: '17 nov 2026',
    titulo: 'La app sigue a tu teléfono',
    cosas: [
      {
        texto: 'Si en tu teléfono activas **Reducir transparencia**, el vidrio se vuelve **sólido** solo (como «Opaco»).',
        donde: { etiqueta: 'Ver Opciones', href: '#/configuracion' },
      },
      {
        texto: 'Con **Aumentar contraste**, los bordes y los textos grises se ven **más marcados**.',
      },
      {
        texto: 'En la computadora, al moverte con **Tab** se ve un **anillo azul** en lo que vas a tocar. Y los textos chiquitos del **círculo de quintas** se leen mejor.',
        donde: { etiqueta: 'Abrir el círculo', href: '#/circulo' },
      },
    ],
  },
  {
    id: '2026-11-17-entrenar',
    fecha: '17 nov 2026',
    titulo: 'Entrenar, con los ejercicios en grande',
    cosas: [
      {
        texto: '**Practicar** ahora se llama **Entrenar**. Arriba eliges **Oído**, **Ritmo** o **Letras**, y cada ejercicio sale **en grande** con una **pequeña animación** de cómo se juega.',
        donde: { etiqueta: 'Abrir Entrenar', href: '#/entrenar' },
      },
      {
        texto: 'Los paneles de entrenamiento ya no llevan los botones de las **rutas**: las rutas viven en **Aprender**.',
      },
      {
        texto: 'En **Aprender › Curso**, el avance va **por bloques**: una barra con un tramo por bloque y una fila por bloque (tocarla te lleva a él). Sin «Tus rutas».',
        donde: { etiqueta: 'Ver el curso', href: '#/aprender' },
      },
    ],
  },
  {
    id: '2026-11-16-tension',
    fecha: '16 nov 2026',
    titulo: 'Nueva lección: Tensión y resolución',
    cosas: [
      {
        texto: 'La **A2.2** explica por qué el V pide volver: la **sensible** sube, la **7.ª** baja y juntas forman el **tritono** del **V7**, que se cierra en el acorde de casa.',
        donde: { etiqueta: 'Abrir Armonía 2', href: '#/modulo/5' },
      },
      {
        texto: 'Dos ejercicios nuevos: **construir acordes con séptima** (cuatro casillas) y **«Resuelve la tensión»**, donde tocas adónde va cada nota tensa.',
      },
      {
        texto: 'Al terminarla se abre el nivel del **acorde con séptima** en el entrenador de Acordes, y la ruta de Acordes suma la lección y su meta.',
        donde: { etiqueta: 'Abrir la ruta de Acordes', href: '#/ruta/acordes' },
      },
    ],
  },
  {
    id: '2026-11-16-barras',
    fecha: '16 nov 2026',
    titulo: 'Tu avance en barras',
    cosas: [
      {
        texto: 'En **Rutas** y **Módulos** de Aprender, cada cuadrito lleva una **barra de su color** que se llena con lo que llevas.',
        donde: { etiqueta: 'Ver las rutas', href: '#/aprender/rutas' },
      },
      {
        texto: 'Abrir una isla en las **rutas largas** va más ligero: solo se desenfocan las islas que están en pantalla.',
        donde: { etiqueta: 'Abrir la ruta de Acordes', href: '#/ruta/acordes' },
      },
    ],
  },
  {
    id: '2026-11-16-numeros',
    fecha: '16 nov 2026',
    titulo: 'Módulos numerados por área',
    cosas: [
      {
        texto: 'Cada área cuenta sus módulos desde el 1: **Melodía 1, 2, 3**, **Armonía 1 a 5**, **Ritmo 1**, **Letras 1** y **Producción 1**. Las lecciones llevan la inicial de su área: **A2.1** es la 1.ª lección de Armonía 2.',
        donde: { etiqueta: 'Ver los módulos', href: '#/aprender/modulos' },
      },
      {
        texto: '**Rutas** y **Módulos** de Aprender ahora tienen su título, como el Curso.',
        donde: { etiqueta: 'Abrir Rutas', href: '#/aprender/rutas' },
      },
    ],
  },
  {
    id: '2026-11-16-aprender',
    fecha: '16 nov 2026',
    titulo: 'Tres maneras de aprender',
    cosas: [
      {
        texto: 'Aprender ahora tiene **Curso**, **Rutas** y **Módulos**. **Curso** es el Curso completo ahí mismo: si vas empezando, te lleva paso a paso por todo.',
        donde: { etiqueta: 'Abrir Aprender', href: '#/aprender' },
      },
      {
        texto: 'Nuevo **módulo de Letras**: rima, esquemas, sílabas, multis y flow, con las lecciones de la ruta de letras (lo que ya hiciste cuenta).',
        donde: { etiqueta: 'Abrir el módulo', href: '#/modulo/11' },
      },
      {
        texto: 'Los módulos van **por área**, con su color, y cada lección dice su **nivel** al tocarla.',
        donde: { etiqueta: 'Ver los módulos', href: '#/aprender/modulos' },
      },
    ],
  },
  {
    id: '2026-11-15-fallar',
    fecha: '15 nov 2026',
    titulo: 'Ahora sí se puede fallar',
    cosas: [
      {
        texto: 'Cada pregunta tiene **dos intentos**. El primer error te da una pista en oro; si fallas otra vez, la respuesta sale en **rojo** y esa pregunta **vuelve al final** de la lección, en el **repaso**.',
        donde: { etiqueta: 'Probar en la 3.1', href: '#/leccion/3.1' },
      },
      {
        texto: 'En los pasos con piano, el botón de **bombilla** junto al nombre del paso te da la **pista**. Si tocas una nota equivocada, la barra solo dice cuál tocaste: **tócala** para ver la explicación.',
        donde: { etiqueta: 'Abrir la 3.2', href: '#/leccion/3.2' },
      },
    ],
  },
  {
    id: '2026-11-15-recuadros',
    fecha: '15 nov 2026',
    titulo: 'Notas en recuadros',
    cosas: [
      {
        texto: 'En los pasos con piano, las notas son **recuadros**: tócalos para oírlos en el piano, y si tocas su tecla, **tiemblan**. La nota que buscas sale con **candado** y se abre al encontrarla.',
        donde: { etiqueta: 'Probar en la 3.1', href: '#/leccion/3.1' },
      },
    ],
  },
  {
    id: '2026-11-15-niveles',
    fecha: '15 nov 2026',
    titulo: 'Niveles más justos',
    cosas: [
      {
        texto: 'Todos los ejercicios suben de nivel igual: **8 de las últimas 10** bien, y lo **nuevo del nivel** bien al menos **2 veces**. Lo que más fallas y lo recién sumado salen más seguido.',
        donde: { etiqueta: 'Abrir Oído', href: '#/oido' },
      },
      {
        texto: 'Cada nivel recuerda **con qué dificultad lo pasaste**: los puntitos de colores bajo cada número de la rueda. Puedes volver a un nivel con más dificultad para encenderlos.',
        donde: { etiqueta: 'Abrir Intervalos', href: '#/oido/intervalos' },
      },
      {
        texto: '**Acordes** se reordenó: los niveles suman **disminuido** y **aumentado** (las séptimas llegan con sus lecciones) y la forma de sonar —arpegio, solo el acorde, invertidos…— es ahora la rueda **Sonido**. No pierdes lo que ganaste.',
        donde: { etiqueta: 'Abrir Acordes', href: '#/oido/acordes' },
      },
      {
        texto: 'En **Ritmo** eliges el **tempo**: lento para practicar sin prisa, normal o rápido. Y desde una ruta o el curso se practica **sin vidas**.',
        donde: { etiqueta: 'Abrir Ritmo', href: '#/ritmo' },
      },
    ],
  },
  {
    id: '2026-11-15-funciones',
    fecha: '15 nov 2026',
    titulo: 'Módulo 5: funciones',
    cosas: [
      {
        texto: 'Empieza el **Módulo 5**: la lección **5.1 «Funciones»**. Cada acorde tiene un trabajo: **tónica** (casa), **subdominante** (salir) y **dominante** (tensión). Con un **mapa de las tres familias** y un ejercicio nuevo: **ordenar los acordes en su caja**.',
        donde: { etiqueta: 'Abrir la 5.1', href: '#/leccion/5.1' },
      },
      {
        texto: 'En Oído hay un ejercicio nuevo, **Funciones**: suena la casa y luego un acorde, ¿T, S o D? Se abre al terminar la 5.1. Su dificultad son las **tonalidades**; en los demás, la rueda ahora dice qué cambia (**Octavas** o **Margen**).',
        donde: { etiqueta: 'Abrir Oído', href: '#/oido' },
      },
      {
        texto: 'La **ruta de Acordes** suma un tramo: **Funciones y cadencias**.',
        donde: { etiqueta: 'Abrir la ruta', href: '#/ruta/acordes' },
      },
    ],
  },
  {
    id: '2026-11-15-melodia-etapas',
    fecha: '15 nov 2026',
    titulo: 'Ruta de Melodía y etapas',
    cosas: [
      {
        texto: 'Nueva **ruta de Melodía**: notas, tonos e intervalos y las escalas mayor, menor y **pentatónicas**, con práctica de **Intervalos** y **Oído absoluto** y un reto: tu melodía pentatónica en FL Studio. Lo que ya hiciste cuenta solo.',
        donde: { etiqueta: 'Abrir la ruta', href: '#/ruta/melodia' },
      },
      {
        texto: 'El **Curso completo** ahora va por **etapas**: 1 Fundamentos, 2 Tu primera canción y, pronto, 3 Construir canciones, 4 Sonido propio y 5 Terminar y publicar. Toca una etapa para ir a sus bloques.',
        donde: { etiqueta: 'Ver el curso', href: '#/aprender' },
      },
      {
        texto: 'Las notas, intervalos y escalas del curso ahora son de **Melodía** (turquesa): el curso tiene **cuatro colores**.',
      },
    ],
  },
  {
    id: '2026-11-14-barra-iconos',
    fecha: '14 nov 2026',
    titulo: 'La barra con íconos',
    cosas: [
      {
        texto: 'La barra de abajo ahora tiene **íconos**: **Herramientas** (lápiz), **Practicar** (pesas), **Inicio** (casita), **Aprender** (libro) y **Configuración** (tuerquita). La que eliges **crece y muestra su nombre**.',
      },
      {
        texto: 'Las **opciones** (apariencia, vidrio, tu progreso…) están ahora en la pestaña **Configuración**.',
        donde: { etiqueta: 'Abrir Configuración', href: '#/configuracion' },
      },
    ],
  },
  {
    id: '2026-11-14-cuatro-pestanas',
    fecha: '14 nov 2026',
    titulo: 'Cuatro pestañas',
    cosas: [
      {
        texto: 'Abajo hay una **barra con cuatro pestañas**: **Inicio**, **Aprender**, **Practicar** y **Herramientas**. Desliza el dedo por ella para pasar de una a otra; dentro de una ruta o un módulo se vuelve la **barra de puntitos**.',
      },
      {
        texto: '**Inicio** ahora es corto: «Sigue aquí», tu racha y minutos de **hoy** y el Curso completo.',
        donde: { etiqueta: 'Ir a Inicio', href: '#/' },
      },
      {
        texto: 'En **Aprender › Biblioteca** están **todas las lecciones** por área y nivel. Si a una le falta algo, lo dice en oro: «Antes: 3.2».',
        donde: { etiqueta: 'Abrir la Biblioteca', href: '#/aprender/biblioteca' },
      },
      {
        texto: 'Al practicar desde una **ruta** o un **bloque**, cuando cumples la meta (el nivel o las palabras que pide) sale **«¡Meta cumplida!»** y vuelves al camino.',
        donde: { etiqueta: 'Abrir la ruta de ritmo', href: '#/ruta/ritmo' },
      },
    ],
  },
  {
    id: '2026-11-14-ver-lo-que-suena',
    fecha: '14 nov 2026',
    titulo: 'Ve lo que suena',
    cosas: [
      {
        texto: 'En las explicaciones, cada sonido trae **lo que suena**: un **metrónomo** y **pads** que se iluminan en cada golpe (como «caja en 2 y 4»), un **teclado** que enciende cada nota o la **onda** de una frecuencia. Tócalos para oírlos sueltos.',
        donde: { etiqueta: 'Verlo en la 2.2', href: '#/leccion/2.2' },
      },
      {
        texto: 'Ahora suena **un sonido a la vez**: si tocas otro, el que sonaba se para.',
      },
      {
        texto: 'En «Toca al pulso», un **puntito barre la barra** y cruza el centro en cada pulso, y tu **desviación media** es el cuadrito dentro de la barra.',
        donde: { etiqueta: 'Probarlo en la 2.1', href: '#/leccion/2.1' },
      },
    ],
  },
  {
    id: '2026-11-14-antes-te-conviene',
    fecha: '14 nov 2026',
    titulo: 'Antes te conviene',
    cosas: [
      {
        texto: 'Si abres una lección y te falta algo que necesita, primero sale **«Antes te conviene»** con la lección que falta. Puedes ir a ella, probar **«¿Ya lo sabes?»** o seguir de todos modos.',
        donde: { etiqueta: 'Probarlo en la 4.3', href: '#/leccion/4.3' },
      },
      {
        texto: 'En las rutas y en el Curso completo no sale: allí el camino ya va en orden.',
      },
    ],
  },
  {
    id: '2026-11-14-colores-por-area',
    fecha: '14 nov 2026',
    titulo: 'Colores por área y respuestas que se mueven',
    cosas: [
      {
        texto: 'Las respuestas de las lecciones **cambian de lugar** cada vez que abres un paso: ya no te aprendes dónde está la buena.',
      },
      {
        texto: 'Ahora el color dice el **tipo de ruta**: Ritmo naranja, Letras rosa, **Armonía violeta intenso**, Melodía turquesa y, más adelante, Producción en rojo coral.',
        donde: { etiqueta: 'Ver la ruta de acordes', href: '#/ruta/acordes' },
      },
    ],
  },
  {
    id: '2026-11-14-tu-camino',
    fecha: '14 nov 2026',
    titulo: 'Tu camino más simple',
    cosas: [
      {
        texto: 'En **Tu camino** del Curso completo, cada bloque es una tarjeta chica: **«Bloque N»**, su título y la **barra de progreso**. Tócala para entrar directo.',
        donde: { etiqueta: 'Abrir el curso', href: '#/aprender' },
      },
      {
        texto: 'Dentro de un bloque, la casita cambió por una **flechita ‹** que te regresa al Curso completo.',
        donde: { etiqueta: 'Ver el bloque 1', href: '#/curso/bloque/1' },
      },
    ],
  },
  {
    id: '2026-11-14-carrusel-modulos',
    fecha: '14 nov 2026',
    titulo: 'Módulos y prácticas',
    cosas: [
      {
        texto: 'En las **rutas** y los **bloques del curso**, el botón de cuadritos sobre la barra de puntitos ahora **se resalta** y cambia las islas por los **módulos** y las **prácticas** en tarjetas grandes.',
        donde: { etiqueta: 'Abrir la ruta de acordes', href: '#/ruta/acordes' },
      },
      {
        texto: 'Como un **juego de cartas**: la fila elegida va arriba en grande y la otra espera **abajo, chiquita**. Desliza **arriba o abajo** para sacar la de abajo (cada fila guarda su tarjeta) y **de lado** para pasar de tarjeta. Toca la del centro o **sube el botón** para abrirla; tócalo otra vez para volver a las islas.',
      },
      {
        texto: 'La **barra de puntitos** sigue a lo que ves: un puntito por módulo o por práctica, con las prácticas **agrupadas por tipo**. Deslizar la barra arriba o abajo también cambia de fila.',
      },
    ],
  },
  {
    id: '2026-11-14-curso-completo',
    fecha: '14 nov 2026',
    titulo: 'Curso completo',
    cosas: [
      {
        texto: 'Nuevo en Inicio: **Curso completo**, las tres rutas a la par en **bloques** (40 pasos). Un anillo de tres colores dice cuánto llevas.',
        donde: { etiqueta: 'Abrir el curso', href: '#/aprender' },
      },
      {
        texto: 'Cada bloque se abre como un **camino de islas**, cada isla del color de su ruta. La **3.6** y la **3.7** van como **opcionales**.',
        donde: { etiqueta: 'Ver el bloque 1', href: '#/curso/bloque/1' },
      },
      {
        texto: 'Los cuadritos de los **módulos** y las **rutas** entran directo. **«¿Ya lo sabes?»** ahora está en el globo de la **insignia** (el primer cuadro del camino).',
        donde: { etiqueta: 'Probar con el módulo 3', href: '#/modulo/3' },
      },
      {
        texto: 'Ya no sale el **cuadrito gris** bajo la barra de puntitos al deslizarla.',
      },
    ],
  },
  {
    id: '2026-11-14-regla-arrastre',
    fecha: '14 nov 2026',
    titulo: 'Barra de puntitos que se arrastra',
    cosas: [
      {
        texto: 'En el celular, **desliza la barra de puntitos** de una ruta: los puntitos **siguen a tu dedo** y, al soltar, siempre queda **uno en medio** (si la lanzas, sigue un poco más).',
        donde: { etiqueta: 'Probarla en la ruta de acordes', href: '#/ruta/acordes' },
      },
      {
        texto: 'Arreglo: **tocar un puntito** abre siempre ese puntito.',
      },
    ],
  },
  {
    id: '2026-11-14-ya-lo-sabes',
    fecha: '14 nov 2026',
    titulo: '¿Ya lo sabes?',
    cosas: [
      {
        texto: 'Al tocar un **módulo** sube una hoja con **«¿Ya lo sabes?»**: una pregunta por lección y puedes **saltar** las que ya dominas.',
        donde: { etiqueta: 'Probar con el módulo 3', href: '#/prueba/modulo/3' },
      },
      {
        texto: 'En las **rutas**, la prueba es la del **tramo** en el que vas (toca otro tramo para cambiarla).',
        donde: { etiqueta: 'Ver la ruta de acordes', href: '#/ruta/acordes' },
      },
      {
        texto: 'Las lecciones saltadas llevan el **✓ en contorno** y cuentan como hechas: abren la siguiente, avanzan la ruta y abren sus herramientas.',
      },
    ],
  },
  {
    id: '2026-11-14-boton-vidrio',
    fecha: '14 nov 2026',
    titulo: 'Botón de vidrio',
    cosas: [
      {
        texto: 'El botón de abajo (**Continuar**, **Comprobar**, **Atrás**) **sigue siendo de vidrio** mientras lo presionas: ya no se vuelve opaco.',
        donde: { etiqueta: 'Probarlo en la 3.7', href: '#/leccion/3.7' },
      },
    ],
  },
  {
    id: '2026-11-14-menores',
    fecha: '14 nov 2026',
    titulo: 'Menor armónica y melódica',
    cosas: [
      {
        texto: 'Lección **3.7 «Menor armónica y melódica»**: el 7.º que sube para llegar a casa, el salto de tono y medio y la melódica que sube distinta. Con ella se completa el **Módulo 3**.',
        donde: { etiqueta: 'Abrir la 3.7', href: '#/leccion/3.7' },
      },
      {
        texto: 'En la fórmula de la armónica, el **T½** se escribe **Fa → Sol♯** (una 2.ª aumentada), como en la escala.',
        donde: { etiqueta: 'Ver el paso', href: '#/leccion/3.7' },
      },
    ],
  },
  {
    id: '2026-11-14-pentatonicas',
    fecha: '14 nov 2026',
    titulo: 'Pentatónicas',
    cosas: [
      {
        texto: 'Lección **3.6 «Pentatónicas»**: cinco notas que nunca chocan, las teclas negras, la pentatónica menor y un riff en el Piano Roll.',
        donde: { etiqueta: 'Abrir la 3.6', href: '#/leccion/3.6' },
      },
      {
        texto: 'En la fórmula aparece el salto **T½** (tono y medio): **salta dos teclas**, en oro como la S.',
        donde: { etiqueta: 'Ver el paso', href: '#/leccion/3.6' },
      },
    ],
  },
  {
    id: '2026-11-13-explorar',
    fecha: '13 nov 2026',
    titulo: 'Explorar más cómodo',
    cosas: [
      {
        texto: 'Al deslizar el dedo por la **barra de puntitos** sale un **cuadrito** detrás del vidrio que se pega a cada velocidad y, al soltar, vuelve al centro con rebote.',
        donde: { etiqueta: 'Ruta de acordes', href: '#/ruta/acordes' },
      },
      { texto: 'En Inicio, las **Rutas** van arriba, luego las **Prácticas** y hasta abajo los **Módulos**.', donde: { etiqueta: 'Ir a Inicio', href: '#/' } },
      {
        texto: 'Los **puntitos** de abajo siguen a las islas que ves: se inflan un poco y, si son muchos, la barra se corre al bajar la página.',
        donde: { etiqueta: 'Ruta de acordes', href: '#/ruta/acordes' },
      },
      {
        texto: '«**Practicar**» desde una ruta abre el entrenamiento con la **dificultad recomendada** para ese punto del curso.',
        donde: { etiqueta: 'Ruta de ritmo', href: '#/ruta/ritmo' },
      },
      { texto: 'Para pasar de módulo o de ruta tirando de la página, empieza el gesto **ya en el borde** (arriba o abajo del todo).' },
      { texto: 'En la computadora, la primera y la última isla quedan **enteras** y los lados se desvanecen **más leve**.', donde: { etiqueta: 'Ruta de letras', href: '#/ruta/letras' } },
    ],
  },
  {
    id: '2026-11-13-voicings',
    fecha: '13 nov 2026',
    titulo: 'Voicings y novedades',
    cosas: [
      {
        texto: 'Lección **4.5 «Voicings»**: cerrado y abierto, duplicar, el bajo aparte y acordes que se mueven poco. Cierra el **Módulo 4**.',
        donde: { etiqueta: 'Abrir la 4.5', href: '#/leccion/4.5' },
      },
      {
        texto: 'Ejercicio nuevo **«Abre el acorde»**: la 3.ª sube una octava y aquí sí cuenta la octava.',
        donde: { etiqueta: 'Ver el paso', href: '#/leccion/4.5' },
      },
      {
        texto: 'La **ruta de acordes** ya está completa: la 4.5 dejó de decir «Llega pronto».',
        donde: { etiqueta: 'Ruta de acordes', href: '#/ruta/acordes' },
      },
      { texto: 'El botón de **Opciones** ahora es un **engrane**.' },
      { texto: 'En la computadora, los lados del camino de islas se desvanecen **más suave**.', donde: { etiqueta: 'Módulo 2', href: '#/modulo/2' } },
      { texto: 'Este botón **ⓘ**: la versión, qué hay de nuevo y dónde verlo.' },
    ],
  },
  {
    id: '2026-11-13-diatonicos',
    fecha: '13 nov 2026',
    titulo: 'Acordes en la tonalidad',
    cosas: [
      {
        texto: 'Lección **4.3**: acordes diatónicos y **números romanos** (I–V–vi–IV en Do y en Sol).',
        donde: { etiqueta: 'Abrir la 4.3', href: '#/leccion/4.3' },
      },
      {
        texto: 'Lección **4.4**: **inversiones** (C/E, C/G), el bajo que camina y el bajo aparte.',
        donde: { etiqueta: 'Abrir la 4.4', href: '#/leccion/4.4' },
      },
    ],
  },
  {
    id: '2026-11-13-regla',
    fecha: '13 nov 2026',
    titulo: 'Rutas más cómodas',
    cosas: [
      {
        texto: 'En el celular, la **barra de puntitos** de las rutas largas es una regla: deja el dedo a un lado y avanza sola.',
        donde: { etiqueta: 'Ruta de acordes', href: '#/ruta/acordes' },
      },
      { texto: 'Las **rutas van en bucle**: desliza de lado para pasar de una a otra sin tope.', donde: { etiqueta: 'Ruta de ritmo', href: '#/ruta/ritmo' } },
      { texto: 'Las rutas se dividen en **tramos**, con un letrero y su avance.', donde: { etiqueta: 'Ruta de acordes', href: '#/ruta/acordes' } },
    ],
  },
  {
    id: '2026-11-13-triadas',
    fecha: '13 nov 2026',
    titulo: 'Empieza el Módulo 4',
    cosas: [
      {
        texto: 'Lecciones **4.1 «Tríadas»** y **4.2 «¿Mayor o menor?»**, con el ejercicio **«Construir un acorde»**.',
        donde: { etiqueta: 'Módulo 4', href: '#/modulo/4' },
      },
      { texto: '**Ruta de letras**: 5 lecciones de rima, sílabas y flow.', donde: { etiqueta: 'Ruta de letras', href: '#/ruta/letras' } },
    ],
  },
]
