# Catálogo de interacciones de las lecciones

Lista cerrada de **todo lo que el usuario puede hacer** dentro de una lección (sacada de las
lecciones 1.1–1.4, 2.1–2.5, 3.1–3.7, 4.1–4.5 y 5.1–5.7) y la **plantilla** que siguen. Al escribir una lección nueva, cada
paso debe ser una de estas interacciones; si hace falta una que no está, se añade aquí
(y en `FORMATO.md` si es un tipo de paso nuevo).

Cómo leerlo: cada interacción tiene un código (`L1`, `O2`…), qué hace el usuario, cómo se
escribe en el contenido (`tipo` + opciones, detalle en `FORMATO.md`) y para qué sirve.

## A. Leer y escuchar (no puntúan)

| Código | Interacción | Qué hace el usuario | Contenido | Para qué |
|---|---|---|---|---|
| **L1** | Texto solo | Lee y pulsa Continuar | `texto` con `parrafos` | Una idea corta sin ejemplo sonoro (raro: casi siempre conviene L2) |
| **L2** | Texto + sonidos | Lee y toca botones de sonido para escuchar los ejemplos | `texto` + `sonidos: []` | **La explicación normal**: cada concepto con su sonido |
| **L3** | Texto + Piano Roll de lectura | Lee, mira el roll y pulsa Reproducir (cabezal) | `texto` + `roll` | Ver una idea en el tiempo: duración, ritmo, pirámide de figuras |
| **L4** | Dato / nota al pie | Lee un recuadro gris («Dato:», «En producción:») | `nota` en `texto` o `siente` | Curiosidad, aclaración o truco de FL; nunca la idea principal |
| **L5** | ¿Qué se siente? | Compara 2 tarjetas (emociones, ejemplos, sonido) | `siente` con `lados` | Unir el concepto con la emoción que produce |
| **L6** | Resumen final | Lee «Lo que aprendiste» al terminar | `resumen` de la lección | Cierre: 3–5 frases con lo esencial |
| **L8** | Texto + letra analizada | Lee unos versos con sus rimas en color (y, si la lección ya lo enseñó, el esquema, las sílabas con «‿» o «multi N») | `texto` + `letra` (`texto`, `colores`, `esquema`, `silabas`, `multis`, `leyenda`) | Rima consonante / asonante, esquemas, sinalefa, multis (ruta de letras) |
| **L7** | Texto + círculo de quintas | Lee y toca tonalidades del círculo: cada una suena y el centro dice su armadura y su relativa | `texto` + `circulo` (`inicial`, `menores`, `armaduras`, `resaltar`) | El círculo de quintas, sostenidos y bemoles, relativas y vecinas (3.5) |
| **L9** | Texto + mapa de funciones | Lee y toca los acordes de una tonalidad repartidos en tres columnas (T · S · D); las notas que comparten con su jefe van en oro | `texto` + `funciones` (`tonalidad`) | Funciones tonales: casa, salir, tensión (5.1) |
| **L10** | Texto + rejilla de compases | Lee una forma de canción en filas de 4 compases (cifrado, grado y el fondo de su función); al escuchar, cada compás se enciende cuando suena; tocar uno lo toca | `texto` + `rejilla` (`compases`, `sonido`, `etiqueta`); **con duraciones**: `acordes` (cada uno sus `tiempos` y `adelanto`) + `sonido: conBeat(…)`, o `versiones` con control segmentado | El blues de 12 compases (5.5); el mismo loop lento / normal / rápido, el pre-coro que acelera y el acorde adelantado (5.6); «Let It Be» ya analizada (5.7); otras formas (verso, coro) en el módulo 7 |
| **L12** | Texto + mapa de bandas | Las 6 bandas (Sub, Graves, Barro, Medios, Presencia, Aire) en una tira y en tarjetas con su Hz y su color; tocar una la hace sonar **sola** (pasa-banda) y sale para qué sirve; «Todo junto» | `texto` + `bandas` (`fuente`) | «El mapa de las bandas» (P2.2); el mismo mapa da las respuestas de la práctica Frecuencias |
| **L13** | Texto + curvas que suenan | Una tarjeta por filtro con su curva; tocarla suena la fuente por ese filtro (y «Sin EQ») | `texto` + `curvas` | «Los tipos de filtro», «La Q» (P2.2) |
| **L14** | Texto + mapa de canales | Cada sonido de la mezcla (bombo, 808, caja, hats, acordes, melodía) en una fila con su **franja** de frecuencias; tocarlo suena **solo** (su canal en solo) y en **oro** sale dónde choca con los demás | `texto` + `canales: { fuente }` | «Dos sonidos en la misma banda» (P2.3) |
| **L15** | Texto + curva del compresor | La curva entrada → salida (la diagonal = sin compresor) con el **umbral en oro**: por encima la curva se dobla según el ratio; con dos curvas, una al lado de la otra (rodilla dura y suave) y sus sonidos | `texto` + `compresor: [{ nombre, umbral, ratio, rodilla }]` | «Una mano en el fader», «La rodilla» (P2.4); con `punto`, la pregunta «¿Cuánto baja?» |
| **L16** | Texto + el golpe y la cola | El dibujo de un golpe de caja: el **golpe** (alto y corto) en **oro** y la **cola** (larga, bajando) en el color de la lección; tocar una parte o sus botones la hace sonar **sola** (un transient shaper a ±100 % la separa) | `texto` + `envolvente: true` | «El golpe y la cola» (P2.6) |
| **L17** | Texto + las partes de una reverb | El dibujo de una reverb en el tiempo: el sonido **directo** (barra oscura), los primeros **rebotes** (oro) y la **cola** (color del área). Tocar una parte, o su botón, la hace sonar sola; «Todo» las junta (`components/PartesReverb.jsx`) | `texto` con `partes: true` | P2.7: «De qué está hecha» |
| **L18** | Texto + la escalera de armónicos | Un Do puro y las **notas que le agrega** la saturación: ocho barras (la primera, oscura = la nota; las demás, del color del área), cada una es un botón que suena **sola**, con su nota escrita y su tecla encendida abajo; el **Drive** las hace crecer (`components/EscaleraArmonicos.jsx`) | `texto` con `armonicos: true` | P2.9: «La escalera de armónicos» |
| **L19** | Texto + quién escucha a quién | Bombo y Acordes, cada uno en su línea, y un **cable de oro** (la llave) del bombo al compresor de los acordes. Cuatro botones: solo el bombo, solo los acordes, acordes agachados (el bombo no se oye y el cable late igual) y todo junto (`components/QuienEscucha.jsx`) | `texto` con `llave: true` | P2.10: «¿Quién escucha a quién?» |
| **L20** | Texto + la perilla que se gira sola | Cuatro botones (Volumen, Tono, Brillo, Lado): al tocar uno, un acorde suena y un LFO mueve eso; la perilla y el punto sobre la onda se mueven con lo que se oye. Perillas Velocidad y Profundidad. | P2.11 |
| **L21** | Texto + nota o forma | Un tono sonando y su onda: abajo se cambia la nota (más vueltas) y arriba la forma (otro dibujo, las mismas vueltas). | P3.1 |
| **L22** | Texto + recetas encimadas | Las barras de una sierra y las de otra que se le suma (octava o quinta): donde caen juntas, oro. Cada opción suena (`components/RecetasEncimadas.jsx`). | P3.2 |
| **L23** | Texto + lo que el filtro quita | Abierto · A medias · Cerrado sobre una sierra sostenida: la onda se redondea y las barras de la derecha se van (`components/LoQueQuita.jsx`). | P3.3 |
| **L24** | El dedo en la tecla | Una tecla grande que se mantiene: un punto de oro recorre la envolvente (ataque, decay y sustain con la tecla abajo; release al soltarla) y se enciende el nombre de cada parte. Listo con un toque corto y uno largo; no puntúa (paso `envolvente`, objetivo `dedo`). | P3.4 |
| **L25** | La mano que abre el filtro | La misma tecla grande, pero la envolvente mueve el corte: la curva del filtro se abre y se cierra sola arriba y su camino se dibuja abajo. Listo con un toque corto y uno largo; no puntúa (paso `envolvente` con `filtro`, objetivo `dedo`). | P3.5 |
| **L26** | Una vuelta del LFO | Una onda lenta con un punto de oro que la recorre y, encima, el filtro que se abre y se cierra con él; cuatro formas. Listo al oír las cuatro; no puntúa (paso `lfo`, objetivo `formas`). | P3.6 |
| **L27** | La tabla | Un montón de ondas en diagonal; se arrastra hacia arriba para pasar las hojas y debajo se ven sus armónicos. Con zonas por encontrar, o el mismo recorrido a saltos y suave. No puntúa. | P3.7 |
| **L28** | Acelera el vibrato | Una nota que sube y baja siempre lo mismo y una sola barra que cambia cuántas veces por segundo (5 a 220): sirena, zumbido, áspero y, al final, un timbre nuevo. No puntúa. | P3.8 |
| **L11** | Rack que cambia de género | Un Channel rack con los géneros en fichas arriba: tocar una transforma el beat sin dejar de sonar, lo que cambió brilla en oro, el tempo se desliza en una regla de BPM y abajo sale la huella del género (bombilla). Se sigue al escuchar `minimo` géneros (un compás entero cada uno) | `generos` (`generos: ['pop', 'boomBap', …]` de `theory/rack.js` → `GENEROS`, `minimo`, `mensaje`, `tituloBien`) | «Cinco géneros, un kit» (P1.2); después, el árbol de géneros (ramas que se abren al dominar al padre) |

## B. Oído y comprensión: elegir (puntúan)

Todas usan `elegir` (`EscuchaElige`), van por **rondas** y al comprobar muestran `explicacion`
(acierto o error: dos intentos; el 1.º error es oro y el 2.º enseña la respuesta en rojo y va al repaso del final).

| Código | Interacción | Qué hace el usuario | Contenido | Ejemplo |
|---|---|---|---|---|
| **O1** | Elegir entre sonidos | Escucha 2+ tarjetas de sonido y elige una (A, B…) | rondas con `sonidos` y **sin** `opciones` (`mezclar`, `mostrarNotas`) | «¿Cuál es más agudo?», «¿Cuál va más rápido?», «¿Cuál camina?» (bajo que camina, 4.4), «¿Cuál es el tritono?», «¿En cuál se cierra?» y «¿Cuál lleva la séptima?» (5.2), «¿Cuál es el amén?» y «¿En cuál te engaña?» (5.3), «¿Cuál pide volver?» (i–iv–V contra i–iv–v, 5.4), «¿Cuál suena más a jazz?», «¿Cuál es I–vi–IV–V?» (5.5) |
| **O2** | Escuchar y elegir respuesta | Escucha un sonido y elige entre 2–4 textos | `sonidos` + `opciones` | «¿4/4 o 3/4?», «¿Semitono o tono?», «¿Qué figura suena?», «¿Escala mayor u otra cosa?», «¿Termina en casa?» (3.3), «¿Mayor o menor?», «¿La mayor o su relativa?» (3.4), «¿En qué grado termina?», «¿Vecina o lejana?» (3.5), «¿Mayor o menor?» con acordes y «¿Cuál de los cuatro es menor?» en una progresión (4.2), «¿Mayor o menor?» dentro de Do e «¿IV o V?» (4.3), «¿Qué nota está en el bajo?» (4.4), «¿Cinco o siete?», «¿Dónde está la casa?» (pentatónica mayor o su relativa menor) y «¿Se coló una nota?» (melodía sobre el acorde de Do, 3.6), «¿Natural o armónica?» y «¿Cuál de las tres menores?» (siempre subiendo, 3.7), «¿Punto o coma?» (5.3), «¿Qué loop suena?» (I–V–vi–IV, vi–IV–I–V, I–IV–V–IV, i–iv–v; 5.4), «¿Qué séptima suena?» (maj7, m7, 7), «¿Adónde fue?» (el blues hasta que cambia) y «¿Qué progresión suena?» (5.5) |
| **O3** | Quiz de texto | Lee la pregunta y elige (sin audio) | solo `opciones` | «Comprueba la idea» |
| **O4** | Leer el roll y elegir | Mira (y reproduce) un Piano Roll y elige | `roll` en la ronda + `opciones` | «Lee el roll», «¿Dónde está el silencio?», «¿Qué acorde es?» (C, C/E o C/G, 4.4) |
| **O5** | Gancho de oído | 1 ronda de O1 al empezar, antes de explicar nada | `elegir` con 1 ronda | «Empecemos con el oído» (1.1, 1.2, 1.3; en la 3.6, dos melodías sobre el acorde de Do: «¿cuál nunca choca?») |
| **O6** | Emparejar | Escucha 3–4 sonidos (A, B…) y pone a cada uno su nombre tocando los nombres de abajo; al comprobar, cada fila dice si está bien o cuál era | `emparejar` con `parejas` (`sonido`, `nombre`, `detalle`) | «Empareja sonido y nombre» (intervalos, 3.2); «Empareja la rotación» (loops que empiezan en C, G, Am o F; 5.4) |
| **O7** | Encontrar en el círculo | Toca una tonalidad del círculo de quintas como respuesta; al comprobar, la correcta en verde y la elegida en oro | `circulo` con `rondas` (`correcta: 'D'` o `'Em'`, `anillo`, `armaduras`, `resaltar`) | «¿Qué mayor tiene 2♯?», «La dominante de Re», «La relativa de Si♭» (3.5) |
| **O8** | Clasificar | Toca una ficha que suena (con nombre o de oído) y luego su caja; al comprobar, las bien en verde y las mal pasan a su caja en oro | `clasificar` con `cajas` y `rondas` (`fichas`: `nombre`, `detalle`, `sonido`, `caja`) | «Ordena la familia»: los 7 acordes en T, S o D, en Do, en Sol y de oído (5.1); «Ordena las cadencias»: 4 cajas en rejilla 2 × 2 (`cajas: ['autentica', 'plagal', 'semi', 'rota']`, la fórmula V → I en grande) con finales «G7 → C» y, de oído, frases enteras (5.3) |
| **O9** | Analiza la rejilla | Escucha una progresión en la rejilla de compases (cada compás se enciende al sonar), toca un compás vacío y luego su número (I, ii, iii, IV, V, vi); la casilla toma el color de su función y el cursor salta al siguiente; al comprobar sale el cifrado | `analizar` con `rondas` (`compases`: `cifrado`, `grado`, `notas`; `dados`, `sonido`) | «Analiza la rejilla»: en Do, en Sol, «Let It Be» (8 compases) y «Hallelujah» (5.7) |

## C. Teclado (puntúan al cumplir el objetivo)

`tocar` (`TocaEnPiano`); `piano: { startOctave, octaves, showLabels }`. `showLabels: false` = más difícil.
A 375 px se ve **una octava** y el teclado va a la de `desde`: en P5/P7 elige `desde` y meta **en la misma octava**
(p. ej. «Encuentra la relativa» de la 3.4: Do4 → La4 subiendo una 6.ª, no Do5 → La4 bajando una 3.ª).

| Código | Interacción | Qué hace el usuario | Objetivo |
|---|---|---|---|
| **P1** | Explorar el teclado | Toca N teclas distintas libremente | `explorar` (`cantidad`) |
| **P2** | Extremos | Toca la tecla más grave y la más aguda | `extremos` |
| **P3** | Comparar con referencia | Oye una nota y toca una más aguda / más grave | `comparar` (`referencia`, `direccion`) |
| **P4** | Encontrar en todas las octavas | Toca una nota en todas las octavas visibles (título corto «Encuentra la nota», sin `intro`: pedido del usuario) | `octavas` (`nota`, `pista`) |
| **P5** | Medir un paso | Desde una nota marcada, toca la que está a un semitono o un tono (sube / baja); dos recuadros: la salida y la buscada con candado, que se abre al tocarla; al fallar dice cuánto se movió y tras 2 fallos marca la tecla | `paso` (`desde`, `paso: 'S' \| 'T'`, `direccion`, `pista`) |
| **P6** | Seguir la fórmula | Desde una nota dada, toca en orden las notas de una fórmula de pasos (T T S T T T S…); la fila de casillas se llena al acertar y, si vuelve a tocar una ya tocada, esa casilla tiembla | `formula` (`desde`, `pasos`, `titulo`, `mensaje`, `grados`: número de grado bajo cada casilla, o una lista propia); paso **`T½`** = tono y medio («salta dos teclas»): pentatónicas T T T½ T T½ y T½ T T T½ T (3.6); en una fórmula de 7 pasos el T½ avanza una letra (2.ª aumentada): menor armónica T S T T S T½ S (Fa → Sol♯) y melódica T S T T T T S (3.7) |
| **P7** | Construir un intervalo | Desde una nota marcada, toca la que forma un intervalo con nombre (3.ª mayor, 5.ª justa, tritono…); el fallo dice qué intervalo tocó y tras 2 fallos marca la tecla | `paso` con `intervalo` (`desde`, `intervalo: '3M'`, `direccion`, `pista`, `mensaje`); en la 3.4, «Encuentra la relativa» (sube una 6.ª mayor / baja una 3.ª menor); en la 3.5, con `grado: 'la dominante'` = «Encuentra el grado» y «Gira el círculo» (sube una 5.ª); en la 3.7, «Encuentra la sensible» (`grado: 'la sensible'`, baja una 2.ª menor desde la tónica menor) |
| **P8** | Construir un acorde | La fundamental viene marcada; toca la 3.ª y la 5.ª (en cualquier orden y octava). Casillas 1 · 3 · 5 que se llenan y, encima, la 3.ª entre cada pareja (3M / 3m); al completarlo suena el acorde. El fallo dice cuántos semitonos subió; tras 2 fallos marca las que faltan | `acorde` (`raiz`, `tipo`: mayor \| menor \| dis \| aum, `guia`, `cifrado`, `escuchar`); 4.1 «Apila terceras», «Construye mayores / menores», «Lee el cifrado»; 4.2 «Escucha y construye» (`escuchar: true`); 4.3 «Apila sobre cada grado» (`revelar`: no dice el tipo) y «Construye el grado» (`romano`: sin nota dada, las tres); 4.4 «Construye la inversión» y «Encadena» (`inversion`: la marcada es el bajo y las otras van encima); 4.5 «Abre el acorde» (`voicing: 'abierto'`: la 5.ª encima y la 3.ª una octava arriba, octava exacta); 5.2 «Construye el V7» (`tipo: 'dom7'`: cuatro casillas 1 · 3 · 5 · 7; y `romano: 'V7'`); 5.4 «Construye el loop» (`romano` en Re y, con `menor: true`, i · VI · III · VII en Mi menor); 5.5 «Construye las séptimas» (`tipo: 'm7' | 'dom7' | 'maj7'`), «El ii–V–I de Fa» (`romano: 'ii7' | 'V7' | 'Imaj7'`) y «Los acordes del blues» (C7, F7, G7) |
| **P9** | Resolver la tensión | Ve un V7 marcado y, en oro, sus dos notas tensas con flecha (la sensible ↑, la 7.ª ↓); toca adónde va cada una (en su octava). Con las dos suena V7 → I; el fallo dice si subió o bajó al revés | `resolver` (`raiz`, `menor`, `mensaje`); 5.2 «Resuelve la tensión»: G7 → C, D7 → G, C7 → F, A7 → Dm; 5.3 «Cierra con una auténtica»: A7 → D, B♭7 → E♭, B7 → Em |
| **P9** (una nota) | ¿A dónde va? | Una nota sobre cualquier acorde: toca la más cercana donde descansa, o «Ya descansa» (M3.1) | `tocar` → `descansar` |

## D. Sonido continuo

| Código | Interacción | Qué hace el usuario | Contenido |
|---|---|---|---|
| **F1** | Pad de frecuencia | Desliza el dedo y oye cómo cambia la altura (Hz) | `frecuencia` (`min`, `max`) |

## E. Piano Roll (puntúan)

`pianoroll` (`PianoRollEjercicio`). Gestos: tocar = crear, arrastrar = alargar, tocar nota = borrar, carril «Vel.».

| Código | Interacción | Qué hace el usuario | Objetivo |
|---|---|---|---|
| **R1** | Dibujar libre | Dibuja N notas como quiera | `libre` (`cantidad`) |
| **R2** | Copiar un patrón | Dibuja exactamente unas notas (con guía punteada o sin ella); explica fallos y tras 2 ofrece la solución. **Dictado**: con `escuchar`, un botón «Escuchar el original» y se saca de oído (el bajo de un loop, 5.7) | `copiar` (`notas`, `fantasma`, `escuchar`) |
| **R3** | Dar acentos (velocity) | Sube la fuerza de unas notas y baja la de otras | `velocity` (`fuertes`) |
| **R4** | La melodía sobre el acorde | Arrastra notas de altura sobre franjas que cambian con cada acorde: en su franja descansan (turquesa), fuera piden moverse (oro). Buscar, arreglar o unir (puntúan los dos últimos) o la tuya (M3.1). En un modo, su nota en oro: que caiga en una larga y termine en casa, o tu idea en tres modos (A4.2) | `sobre` |
| **R5** | La línea | Ocho notas sobre las filas de la escala: se dibujan pasando el dedo mientras suena; continua = paso, de puntos = salto. Explorar, sacarla de oído (cuenta la forma, no la nota), arreglarla —una cima, un salto que regresa, la cima en una sílaba— (puntúan; vale cualquiera que cumpla) o la tuya, que se guarda (M3.2) | `linea` |
| **R6** | El elástico | Una forma que se estira de una sola nota a puro salto. Explorar, o igualar de oído cuánto se movía la original (puntúa) (M3.2) | `elastico` |
| **R7** | Cuatro veces | Una idea en cuatro compases, uno por acorde: se toca un compás y se le cambia la forma (igual, volteada, otro final, más corta) o se arrastra por escalones. El primero no se toca. Explorar, sacarla de oído (cuenta la forma), arreglarla (vale cualquiera que cumpla; puntúan las dos) o la tuya, que se guarda (M3.3) | `veces` |
| **R8** | Encuéntralo | Ocho compases que suenan: se marca en cuáles vuelve la idea del primero, igual, movida o disfrazada. El dibujo sale con la respuesta. Puntúa (M3.3) | `encuentra` |
| **R9** | Contéstale | Una pregunta y su respuesta, dos compases cada una: se arrastran las notas permitidas y a veces se toca el último acorde. Explorar cómo termina una sola, arreglarlas —que cierre, que deje la duda, que retome lo de arriba— (puntúa; vale cualquiera que cumpla) o las tuyas, que se guardan (M3.4) | `contesta` |
| **R10** | Corta la cinta | Ocho compases sin dibujo: se corta de oído donde termina cada frase. Las notas salen con la respuesta. Puntúa (M3.4) | `cinta` |
| **R11** | Púlelo | Los dos compases de un hook, girando: tocar una nota la calla o la regresa, arrastrarla la mueve. Explorar de lleno a casi vacío, quitar de oído lo que sobra, abrirle aire o darle un salto (puntúan; en los dos últimos vale cualquiera que cumpla), el tuyo —que se guarda, con cuatro señas— y ponerle palabras, una sílaba por nota (M3.5) | `pule` |
| **R12** | ¿Cuál era? | Un hook suena una vez, se atraviesa otra cosa y se reconoce entre tres. El dibujo sale con la respuesta, en oro lo que cambió. Puntúa; con el tuyo, no (M3.5) | `cualEra` |
| **R13** | Vístelo | Cuatro acordes girando, en columnas: solo se mueve la nota de arriba (octava, 7.ª o ♭7) y el cifrado cambia con ella. Sacarlo de oído, arreglar lo que se sale de la escala o le estorba a la melodía (puntúan; en arreglar vale cualquiera que cumpla) o el tuyo, que se guarda (A3.1) | `vistelo` |
| **R14** | La nota quieta | Cuatro acordes girando y una nota arriba, la misma para todos (unida con una línea) o una por acorde. La pieza dice qué es para cada uno: 9, 3, 11… Explorar, sacarla de oído, moverla hasta que no roce (puntúan; vale cualquiera que cumpla) o la tuya, que se guarda (A3.2) | `quieta` |
| **R15** | La espera | Cuatro acordes girando, cada uno en dos mitades. Solo se mueve la nota de en medio (4.ª, 3.ª o 2.ª) y el dedo la dibuja al pasar. Sacarla de oído, arreglar lo que no llega o se sale de la escala (puntúan; vale cualquiera que cumpla) o la tuya, con la 9.ª de cada acorde, que se guarda (A3.3) | `espera` |
| **R16** | Los hilos | Cuatro acordes girando, unidos voz por voz: hilo grueso = se queda, delgado = un paso, de puntos = salta. Cada acorde sube o baja entero, con el dedo o con ▼ ▲. Que nadie salte, que la de arriba baje o que cante una melodía (puntúan; vale cualquiera que cumpla), o el tuyo, que se guarda (A3.4) | `hilos` |
| **R17** | Otro acorde abajo | Cuatro compases con una melodía quieta; el acorde de cada uno sube y baja por los siete de la escala y la nota dice qué es para él (3.ª, 7.ª, 9.ª). De oído, que no roce o de su misma función (puntúan), o el tuyo en tres géneros, que se guarda (A3.5) | `otroAcorde` |
| **R18** | La mano | Las notas de un acorde en una línea de tiempo muy ampliada, del bombo al siguiente hi-hat: abajo se mueve cuánto tarda y arriba, qué tan separadas caen. De oído y arreglar puntúan; la tuya se guarda (A3.5) | `laMano` |
| **R19** | La casa | Dos octavas de teclas blancas y una casa que se arrastra, se toca o se mueve con ◀ ▶. La melodía nunca cambia: cambia la nota del bajo, y con ella el modo. Explorar las siete, sacarla de oído o por su nombre (puntúan), o la tuya, que se guarda (A4.1) | `casa` |
| **R20** | El color | Las siete notas de una escala como escalera, con la casa quieta; se sube o se baja una, medio tono, mientras la melodía sigue. Hallar los cuatro modos, o igualar uno de oído (puntúa) (A4.2) | `colorModo` |
| **R21** | El vaivén | La casa y otro acorde que van y vienen, con el bajo quieto: se elige el segundo para que se oiga el modo. Vale cualquiera que lleve la nota del color (puntúa) (A4.2) | `vaiven` |
| **R22** | Las dos casas | Un loop de Do mayor arriba y el de Do menor abajo: tocar un compás lo cambia de casa, uno a la vez. Explorar, hallar de oído el prestado (puntúa) o el tuyo (A4.3) | `dosCasas` |
| **R23** | También baja | La melodía sobre un loop con un acorde prestado: se tocan las notas que chocan y bajan medio tono (puntúa) (A4.3). Con `sube`, el acorde es un empujón de medio compás y suben (A5.1) | `tambienBaja` |
| **R24** | La subida | De una casa a la de arriba pasando por dos acordes que se tocan o se arrastran; la altura es el bajo y se lee cuánto sube cada paso. Hallar la subida pareja, igualar una de oído o armarla en otra tonalidad (puntúan), o tu final, que se guarda (A4.4) | `llegada` |
| **R25** | La última casa | Una canción menor de tres frases: tocar una casa sube o baja su tercera. Hallar de oído cuál se prendió, dejar una sola, o cambiar la última nota de la voz para que no roce (puntúan) (A4.4) | `ultimaCasa` |
| **R26** | El mapa | Tres zonas con su modo y un personaje que camina: la música cambia en el siguiente compás sin mover la casa. Explorar (o llamar al enemigo, que entra como capa), repartir los modos para que cumplan algo que se cuenta (puntúa), o tu mapa, que se guarda (A4.5) | `mundo` |
| **R27** | La escena | Alguien camina hacia una puerta que se abre en un segundo exacto; se estiran los compases y se elige en cuál cambia el modo hasta que caiga justo (puntúa) (A4.5) | `escena` |
| **R28** | El empujón | Cuatro compases partidos en dos: tocar uno pone en su segunda mitad el V7 del que sigue, con una flecha y la nota que sube. Explorar, hallarlos de oído comparando con la original (puntúa) o los tuyos, que se guardan (A5.1) | `empujon` |
| **R29** | El dominó | Fichas con un ii–V cada una y una fila que termina en una casa: una pega si la siguiente empieza donde quería ir su V7. Se tocan o se arrastran; suena desde que pones la primera. Armar (puntúa) o la tuya, que se guarda (A5.2) | `domino` |
| **R30** | La bajada | La 3.ª y la 7.ª de una cadena como dos líneas que bajan: se dibuja una, o las dos, pasando el dedo (puntúa) (A5.2) | `bajada` |
| **R31** | El bajo camina | Acordes en columnas, a la altura de su bajo: entre cada dos, uno de paso que se sube, se baja y cambia entre °7 y 7. La línea se engruesa cuando el bajo va a medio tono. Arreglar (puntúa) o el tuyo, sobre uno de tus loops, que se guarda (A5.3) | `bajoCamina` |
| **R32** | El viaje | Un reloj con doce acordes y una ruta de saltos de tercera: solo se prenden los cuatro que alcanzas, y debajo queda la nota que se quedó en cada salto. Llegar en los saltos contados (puntúa; valen todas las rutas) o la tuya, que se guarda (A5.4) | `viaje` |

Variantes del roll: notas de piano o **filas de batería** (`filas: ['hat','snare','kick']`),
`compas: 3`, nombres de FL (`etiquetas: 'fl'`, `alternar`), `nombres` propios por fila.

## F. Ritmo (puntúan)

`pulso` (`Pulso`): un ritmo suena en bucle con Empezar/Parar.

| Código | Interacción | Qué hace el usuario | Objetivo |
|---|---|---|---|
| **T1** | Tocar al pulso | Toca el botón grande a tiempo; medidor «antes / tarde» | `seguir` (`cada`, `desfase`, `contar`, `porTiempo`) |
| **T2** | Tap tempo | Marca el pulso de un beat y adivina los BPM | `tempo` |
| **T3** | Explorar tempos | Pasa el mismo beat por varios BPM / géneros | `explorar` (`tempos`) |
| **T4** | Comparar versiones | El mismo beat en varias versiones con nombre (p. ej. cuánto swing) | `explorar` (`tempos` con `titulo` y `groove`) |

Variantes de T1 ya usadas: solo en el 1 (`cada: 4`), «1 y 2 y» (`cada: 0.5`), en la «y» o en el 3
(`desfase`), semicorcheas «1 e y a» (`contar: 'e'`, `porTiempo: 4`).
**Toca en cada cambio** (5.6): el groove es un loop de acordes sobre el beat (`conBeat`) y `toques: cambiosAcordes(acordes)`: se toca cuando cambia el acorde (cada compás, dos por compás o cada 2 compases; el pad late en cada cambio, o sin ayuda con `visual: false`).

## G. Práctica en FL Studio

| Código | Interacción | Qué hace el usuario | Contenido |
|---|---|---|---|
| **X1** | Reto en FL Studio | Sigue pasos en FL, marca «Lo hice» y responde una reflexión | `reto` (`minutos`, `objetivo`, `pasos`, `consejo`, `reflexion`) |

---

## H. Letras (puntúan; ruta de letras)

| Código | Interacción | Qué hace el usuario | Contenido |
|---|---|---|---|
| **E1** | Marcar palabras | Toca en unos versos las palabras que pide la pregunta (p. ej. las que riman en consonante con *corazón*); al comprobar: bien en verde con ✓, las que faltaban en oro y las que sobraban tachadas | `marcar` con `rondas` (`texto`, `correctas: ['razón']`, `fijas`) |
| **E2** | Marcar sílabas | Igual, tocando sílabas (cada palabra partida en sílabas): «toca las tónicas» | `marcar` con `unidad: 'silaba'` y `correctas: 'tonicas'` (o claves `'verso.palabra.silaba'`) |
| **E3** | Acomodar el flow | Un verso repartido parejo en las 16 casillas del compás; mueve sílabas o graba con el pad hasta que las tónicas caigan en el pulso (número o «y»); al fallar enseña una solución | `flow` (`verso`, `explicacion`) |

El quiz O3 también lee versos: `letra` en una ronda de `elegir` («¿Qué esquema tiene?», «¿Cuántas sílabas?»).

## I. Producción (puntúan)

| Código | Nombre | Qué hace el usuario | Tipo en el contenido | Ejemplos |
|---|---|---|---|---|
| **S1** | Channel rack | El Channel rack de FL Studio en el celular (`components/ChannelRack.jsx`): una fila por sonido (Kick, Clap, Snare, Hat, O.Hat = hat abierto, Perc) y 16 pasos en 4 grupos de tono alterno. Tocar un paso lo enciende o lo apaga; arrastrar el dedo pinta la fila. «Reproducir» lo repite en bucle (lo que cambias se oye al tiempo siguiente) y la luz de cada fila la silencia. Al 1.er error, lo de más tachado en oro y cuántos golpes faltan o sobran por fila (sin decir dónde); al 2.º, la solución con lo que faltaba con borde rojo | `rack` con `rack: { filas, bpm, patron, fijas }` y `objetivo`: `capas` (oír cada sonido solo), `copiar` (`patron`, `guia`, `escuchar` = dictado), `libre` | P1.1: «Escucha cada capa», «Pon el backbeat», «Los hats, el motor» (con guía), «Escucha y copia el bombo» y «Copia el beat entero» (dictados); P1.2: four on the floor, el hat abierto, la caja del dembow, «Del pop al boom bap» (empieza con otro patrón puesto), la caja del trap y el trap entero; P1.3 con **pincel** (`rack.pinceles`: Golpe · Suave · ×2 · ×3; `tipo` en el patrón): «Hats con mano» (suaves con guía), «Tu primer roll» (×2 con guía), «Escucha y copia el roll» y «Programa los hats del drill» (dictados), «Tu fila de hats» (libre con `rolls` y `suaves`) |
| **S2** | Piano roll del 808 | El mini Piano roll con la voz del **808** (`roll.instrumento: '808'`, Mi2–Do3): la fila del **Bombo** fija arriba para alinear, el beat de fondo al reproducir y la **cola que pisa un bombo tachada en oro**. Con `roll.slide`, el pincel **Nota · Slide**: tocar una nota con Slide la marca (triangulito de FL y rampa desde la nota anterior) y el 808 se desliza hasta ella. Comprobar mira también el glide («le falta el glide») | `pianoroll` con `roll: { instrumento: '808', bombo, fondo, slide }` y `objetivo` `copiar` (con `fantasma` o `escuchar` = dictado) o `libre` (`cantidad`, `slides`) | P1.4: «Tu primer 808» (con cada bombo, guía), «Que respire» (recortar la cola), «Escucha y copia el 808» (dictado, un compás por acorde), «Haz un glide» (pincel Slide), «Tu 808» (libre: 4 notas y un glide) |
| **S3** | Panel de efecto | Un loop suena en bucle por una cadena de efectos (`audio/efectos.js`) y se gira la perilla del efecto (`components/PanelEfecto.jsx`): su dibujo cambia en vivo (curva del filtro que se arrastra, cola de la reverb) y se compara «Con efecto · Sin efecto». Unas casillas se ponen verdes al oír cada zona 1 s (Oscuro, Brillante, Sin efecto…). No puntúa | `efecto` con `fuente`, `efectos`, `perillas`, `comparar` y `objetivo: { tipo: 'explorar', zonas }` | P2.1: «Tu primera perilla» (pasa-bajos), «Seco y mojado» (Mix de una reverb); P2.5: «La caja con pegada» (con `canal`: el compresor solo en la caja), «Compresión en paralelo» (Mix del compresor) |
| **S4** | Ajustar al medidor | El mismo panel con un **medidor de picos** (verde, oro, rojo y «Clip» pasando 0 dB) y una zona marcada: mover el volumen hasta que los picos se queden en la zona 2,5 s. Con `medidor: 'reduccion'`, el **medidor GR** del compresor (lo que baja, en oro) y su zona; con `medidor: 'volumen'`, barras «Sin · Con» para igualar con la Salida. No puntúa | `efecto` con `objetivo: { tipo: 'ajustar', zona: [-6, -3] }` (o `medidor: 'reduccion'` / `'volumen'`) | P2.1: «Deja espacio» (headroom); P2.4: «Que baje entre 3 y 6 dB», «Recupera el volumen»; P2.5: «Que se oigan todas» (melodía, 4–8 dB), «El bus: pegamento» (1–3 dB) |
| **S5** | Barrer y cortar | El panel con una **campana** (curva de EQ real que se arrastra de lado y de arriba abajo) sobre un sonido con una resonancia escondida: barrer con la campana subida hasta que chille → «Aquí: 1,6 kHz» en **oro**; bajar la ganancia ahí → «Cortado» en **verde**. No puntúa | `efecto` con `objetivo: { tipo: 'encontrar', resonancia }` | P2.2: «Encuentra el pitido» |
| **S6** | Hacer espacio | Un beat suena en bucle con un EQ en **un solo canal** (`audio/canales.js`); arriba, el espectro de los dos sonidos que se tapan con el **solape en oro** (se achica al hacer espacio) y la curva del EQ que se arrastra; «Juntos · Solo X · Solo Y». Con el EQ en la meta 1 s sonando → «¡Se oyen los dos!» en verde; de más → «De más» en oro. No puntúa | `espacio` con `fuente`, `canal`, `contra`, `efecto`, `perillas`, `rango`, `objetivo: { meta, pasado }` | P2.3: «Hazle espacio al bombo», «El bombo deja el sub», «Hazle sitio a la melodía» |
| **S7** | Iguala de oído | El panel del compresor con «**Original · Tuyo**»: suena el original (perilla escondida), se gira la tuya hasta que suene igual y Comprobar (solo después de oír el original). 1.er fallo en **oro** con la dirección («Te pasaste: el original agarra más rápido»); 2.º en **rojo**: la perilla salta al valor («Era 1 ms») y la ronda va al repaso. **Puntúa** (bandera) | `efecto` con `objetivo: { tipo: 'igualar', clave, rondas: [{ valor, inicial }], tolerancia }` | P2.4: «Iguala el ataque»; P2.5: «Que respire con el tempo» (release), «¿Cuánto paralelo?» (Mix); después ratio, EQ… |
| **S8** | Golpe y cola | El panel del **transient shaper** (Ataque y Sustain en %, sin umbral): lo que entra y lo que sale en el tiempo y, debajo, una franja con lo que **sube** (color) y lo que **baja** (oro) en cada golpe; al lado la lectura «Golpe ±dB». Zonas como S3. No puntúa | `efecto` con `efectos: [transitorio(…)]` (theory/dinamicaFina.js) y `objetivo: { tipo: 'explorar', zonas }` | P2.6: «Más golpe» (Ataque en la caja), «Seca la sala» (Sustain contra una reverb) |
| **S9** | Cierra la puerta | El panel de la **puerta**: lo que entra en gris y el **umbral** como una línea de **oro** que se **arrastra** arriba y abajo (o con las flechas), con marcas del **soplido** (gris) y del **golpe más suave** (verde) y la luz de la puerta (verde = abierta). Encima del golpe más suave = oro «Te comiste los golpes fantasma»; entre las dos marcas 2 s sonando = «¡Silencio entre golpes!». No puntúa | `efecto` con `efectos: [puerta()]`, `perillas: ['umbral']`, `objetivo: { tipo: 'puerta', ruido, golpe, zona: [lo, hi] }` | P2.6: «Cierra la puerta» |
| **S10** | Reparte los envíos | Un mini **Mixer**: un beat en bucle y cuatro canales con su perilla de **envío**, todos a la **misma reverb** (en medio); de cada uno sale un cable tan grueso como lo que manda. Un grave mandando = oro «Retumba»; un canal pasado = oro «Se fue al fondo»; los que deben mandar en su rango y los graves en cero 2 s sonando = listo. No puntúa | `envios` con `efecto`, `canales`, `objetivo: { meta, secos }` | P2.7: «Reparte los envíos» |
| **S11** | ¿Dónde cae el eco? | Los 16 pasos del compás con un golpe en el 1: tocar las casillas donde caen sus **tres** ecos (negra, corchea, puntillo). Al 1.er error las buenas se quedan en verde y las que sobran se quitan (oro); al 2.º, las que faltaban en **rojo** y va al repaso. Al responder suena y cada casilla se enciende con su eco. Puntúa | `ecos` con `rondas: [{ figura }]` |
| **S12** | Lanza el eco | Una frase cantada en bucle, sílaba por sílaba: tocar una la **manda al delay** (el envío se abre justo mientras suena). Lanzar las del principio = oro «Los ecos tapan la siguiente palabra»; solo el final, y oído, = listo. No puntúa | `lanzar` con `palabras`, `inicial` y `objetivo.meta` |
| **S13** | Que se oiga en el celular | Un beat con un 808 limpio y un control **Audífonos · Celular** (un pasa-altos en 300 Hz). Al subir el **Drive** del 808 crece la barra «El 808 en el celular» hasta su zona; de más = oro «Ya no es un 808: es un zumbido». Listo al oírlo ahí en las dos bocinas. No puntúa | `celular` con `efecto`, `canal` y `objetivo.zona` | P2.9 |
| **S14** | Que respire | El volumen de los acordes (o del 808) sobre el compás, con los bombos en barras de oro y un **punto que se arrastra** mientras suena: abajo = baja más, a la derecha = tarda más en volver; las perillas **Baja** y **Release** hacen lo mismo. Dos intentos: oro con lo que falla, luego la curva buena en rojo y la tuya punteada. **Puntúa.** Modo «fantasma»: pintar la llave en los 16 pasos y poner el bombo en Mudo (no puntúa) | `respira` con `objetivo.tipo: 'soltar'` o `'fantasma'` | P2.10 |
| **S15** | La copia | El original y su copia, que va y viene: se **arrastra** más cerca (flanger), más lejos (chorus) y más (eco); debajo, en oro, los huecos que abre. Listo al oír las tres. No puntúa. | P2.11 |
| **S16** | Dibuja la subida | Dos compases y entra el beat: con el dedo se **dibuja** cómo se abre el filtro y se oye al momento. Oro con lo que falla (plana, abierta, muy pronto, corta); luego la curva buena en rojo. Puntúa. | P2.11 |
| **S17** | Arma la transición | El platillo al revés se **arrastra** de paso en paso hasta que termine en el 1, y se elige el stutter del último tiempo. Puntúa. | P2.11 |
| **S18** | Arma la onda | 16 barras (los armónicos) que se pintan con el dedo; la onda y el sonido cambian al momento. Explorar con zonas, o convertir una onda en otra (puntúa). | P3.1 |
| **S19** | Arma las capas | Tres osciladores (onda, octava, volumen) sobre una melodía en bucle, con zonas; o un bajo que late y hay que arreglar eligiendo voces (puntúa). | P3.2 |
| **S20** | Separa las voces | Las voces de una nota se separan con el dedo y se ve el latido: explorar con zonas (2 voces o 1–7), o afinar de oído sin números (puntúa, 3 cents). | P3.2 |
| **S21** | El punto del filtro | Un punto sobre la curva: de lado, el corte; hacia arriba, la resonancia. Explorar con zonas, atrapar armónicos con el pico, que el corte siga a la nota (puntúa) o cerrar un acorde para que se oiga la melodía (puntúa). Igualar de oído = S7. | P3.3 |
| **S22** | La envolvente | Los puntos A, D (de lado el decay, arriba y abajo el sustain) y R sobre el dibujo de una nota, con una frase en bucle: explorar con zonas, o arreglar un problema (puntúa): la nota que no llega, los acordes que se enciman, de pad a pluck. Igualar de oído = S7. | P3.4 |
| **S23** | El camino del filtro | El dibujo de la envolvente con Hz: la línea de oro es el corte; la A sube y baja la cantidad (por debajo = se cierra). Explorar con zonas, o arreglar (puntúa): el corte ya abierto, el volumen que se va antes, el pad que llega con el beat. Igualar de oído = S7. Con la FM (P3.8), lo que se mueve es la **cantidad**: el martillo, el piano sin martillo. | P3.5, P3.8 |
| **S24** | La caída | Un punto para la altura que cae: arriba, desde más agudo; de lado, tarda más. Explorar (tono, bombo, láser) o arreglar el bombo dentro de un beat (puntúa). | P3.5 |
| **S25** | La onda del LFO | La cresta de la onda se arrastra: de lado la velocidad, hacia afuera la cantidad; las líneas son los tiempos. Explorar con zonas o arreglar (puntúa): el wobble que no va con el beat, el vibrato que suena a sirena. | P3.6 |
| **S26** | Escribe el wobble | Un compás con cuatro casillas; en cada una, cuántas vueltas da el LFO (1/4, 1/8, 1/8 T, 1/16), de oído con «Original · El tuyo» (puntúa; en oro, las que no son). | P3.6 |
| **S27** | Los cables | La matriz: LFO, envolvente y fuerza a la izquierda; filtro, altura y volumen a la derecha. Tocar uno de cada lado pone el cable; su ✕ lo quita. Explorar, o poner el que falta y quitar el que sobra (puntúa). | P3.6 |
| **S28** | El viaje | Sobre la tabla, dos puntos: dónde empieza cada nota y a dónde llega (en oro), con cuánto tarda o a qué velocidad va y viene. Explorar con zonas o arreglar (puntúa): el pluck que no se apaga, el pad nervioso. | P3.7 |
| **S29** | Escribe lo que dice | Un bajo que dice una vocal por tiempo; se escribe en cuatro casillas, de oído, con «Original · El tuyo» (puntúa; en oro, las que no son). | P3.7 |
| **S30** | Las hojas | Las hojas de una tabla como fichas: ordenarlas de la más suave a la más brillante tocando dos (puntúa), o armar una tabla con tres de ocho. | P3.7 |
| **S31** | El punto de la FM | Sobre la onda de una pareja, un punto: de lado la proporción, hacia arriba la cantidad; debajo, sus barras (en oro, las que caen entre dos armónicos). Explorar con zonas o arreglar (puntúa): la campana que parece órgano. | P3.8 |
| **S32** | Cuerpo y golpe | Un sonido de dos parejas de FM: prender y apagar cada una, o adivinar la proporción de las dos con «Original · El tuyo» (puntúa; en oro, la que no es). | P3.8 |
| **S33** | El taller del 808 | Un 808 en un dibujo: la altura del primer punto es el golpe, el del final es la cola y el riel de la derecha, la suciedad (aplasta la onda). Explorar con zonas (prender y apagar piezas, con o sin bombo, Audífonos · Celular) o arreglar (puntúa): la cola que no alcanza, la que tapa el bombo. Igualar de oído = S7 con los tres puntos. | P3.9 |
| **S34** | Las uniones | Cuatro notas y un círculo entre cada dos: separadas (‖) o ligadas (se desliza). Explorar con el tiempo del glide o escribir lo que se oye con «Original · El tuyo» (puntúa; en oro, las que no son). | P3.9 |
| **S35** | Fondo y frente | El pad (acordes que suben y bajan) y el lead (una línea encima) en un solo dibujo; lo que se encima va en oro. Callar uno u otro, arrastrar «Entra» y «Se va», igualar el pad de oído (puntúa) o sacar al lead del fondo con dos perillas de brillo (puntúa). | P3.10 |
| **S36** | Cómo se canta | Cada nota es un botón que cambia al tocarlo: recta, se desliza, tiembla o las dos; el dibujo enseña la altura que se dobla y vibra. Explorar, escribir lo que se oye con «Original · El tuyo» (puntúa) o quitar el temblor que sobra (puntúa). | P3.10 |
| **S37** | El dedo que canta | Un teclado en el que subir el dedo sobre la tecla hace temblar y brillar la nota, y pasar a otra la desliza. Con teclado del computador, la flecha ↑. | P3.10 |
| **S38** | Principio y fin | La onda de una grabación. Tocarla suena desde ahí; se arrastran su inicio, su final (que el loop mida un compás: puntúa) y el fundido con el que una nota da la vuelta. | P3.11 |
| **S39** | Los cortes | La misma onda con cortes numerados que suenan uno por uno. Con la sensibilidad salen solos; o se ponen tocando (se pegan al golpe), se quitan tocándolos y se arrastran (puntúa). | P3.11 |
| **S40** | Los pedazos | Pads que tocan cada pedazo y pasos donde se ponen. Encimados o callándose, escribir el orden de oído con «Original · El tuyo» (puntúa) y armar un beat libre. | P3.11 |
| **S41** | Nota y largo | Un mapa: de lado el tempo, hacia arriba la nota. En cinta el punto va por la línea; estirado, va libre. Explorar no puntúa; llegar a la nota y al tempo de tu canción, sí. | P3.12 |
| **S42** | Las capas | Dos o tres ondas y su suma debajo. Se prenden, se corren unas milésimas y se voltean. Lograr que sumen puntúa. | P3.12 |
| **S43** | Retrato hablado | Cuatro cartas: de qué está hecho, cómo entra y se va, qué tan claro es y qué se mueve. Tocar una la cambia. Explorar no puntúa; armar el sonido que se oye, sí (con `una`, solo se puede cambiar una carta). | P3.13 |
| **S44** | Tu perilla | Una perilla grande mueve hasta tres cosas; cada una lleva en su línea su 0 y su 100, que se arrastran. Que la perilla cuente algo puntúa. | P3.13 |
| **S45** | El escenario | Cada sonido es una bolita en un piso: de lado a lado, el paneo; hacia ti, el volumen. Explorar, armar de uno en uno y mezclar libre no puntúan; arreglar una mezcla y poner un sonido donde sonaba, sí. | P4.1 |
| **S46** | El mapa | Los sonidos arriba, los buses en medio y el Máster abajo, unidos por cables que laten con cada golpe. Se arrastra un cable, o se toca un sonido y luego su destino: el cable se muda. Explorar y armar el tuyo no puntúan; juntar un grupo y arreglar un camino, sí. | P4.2 |
| **S47** | ¿Antes o después del fader? | Se baja el fader de un sonido y se oye si su reverb se va o se queda. Dos respuestas y un solo intento. Puntúa. | P4.2 |
| **S48** | Los golpes | Un compás con el bombo, la caja y los hats; cada golpe es un pico y su cola. Un punto por sonido: de lado la cola, hacia arriba el golpe. Explorar y armar la tuya no puntúan; que quepan e igualar de oído, sí. | P4.3 |
| **S49** | Solo engaña | Dos versiones de un sonido, «Solo · Con todos», sin que el beat se detenga. Un solo intento, después de oír las dos con todos. La respuesta enseña qué parte se asoma. Puntúa. | P4.3 |
| **S50** | La cadena | Los cinco efectos de una voz, en fila; arrastrar uno lo cambia de lugar y abajo se ve lo que sale, con las eses en azul. Prender uno a la vez y armar la tuya no puntúan; ordenarla, sí: vale cualquier orden en el que ya no se oiga el problema. | P4.4 |
| **S51** | Sílaba por sílaba | Una frase cantada; cada sílaba se arrastra hacia arriba o hacia abajo. De volumen o de nota (puntúan), o una perilla de qué tan rápido corrige el afinador (no puntúa). | P4.4 |
| **S52** | Una o dos bocinas | Un sonido como una nube: se estira de los lados y, al pasar a «Una», se junta en una raya y abajo se ve qué queda. Explorar el ancho, comparar tres maneras de abrir y abrir sin perder (puntúa por lo que se oye: hay varias respuestas) | P4.5 |
| **S53** | El ancho por zonas | Tres franjas, agudos arriba y graves abajo, que se estiran desde el centro; con «Una bocina» se desvanece lo que se pierde. Una mezcla, o el verso y el coro lado a lado. Arreglar (puntúa) y libre | P4.5 |
| **S54** | Al lado de la referencia | Tu mezcla y una canción terminada suenan a la vez; un botón cambia entre las dos sin perder el lugar. Igualar el volumen y arreglar el balance con los faders (puntúan; vale quedar cerca, y la silueta de la referencia sale solo al fallar), o tres referencias que se vuelven una franja | P4.6 |
| **S55** | Otros lugares | La misma mezcla en audífonos, en el celular, en el coche y bajito. Explorar; ¿tu mezcla o el lugar? (puntúa, un solo intento, después de oír la referencia ahí mismo); y la lista de lo que oyes, con lo que se repite arriba | P4.6 |
| **S56** | El muro | Una mezcla que se empuja contra el techo: en oro, lo que se aplasta, y abajo sus LUFS. «Al parejo» deja oír lo que se perdió. Explorar, llegar a la zona (puntúa) y tu máster, libre | P4.7 |
| **S57** | Dos másters | Dos másters de la misma canción, en tu programa y en una plataforma que los empareja. Puntúa, después de oír los dos allá; sus LUFS salen con la respuesta | P4.7 |
| **L30** | Tres relojes | Una canción corta y sus LUFS de ahora, de los últimos tres segundos y de toda (`texto` con `relojes`) | P4.7 |
| **L31** | Entre los puntos | La curva que une los puntos se asoma del límite: el pico real (`texto` con `puntos`) | P4.7 |
| **S58** | Copia de la copia | Una canción que se hace más chica: en coral lo que se quedó y en oro lo que se tiró, que también suena solo. Hallar la más chica que no se note (puntúa), intentar salvar una mala y copiar la copia | P4.8 |
| **S59** | La ficha | Lo que se llena al subir una canción. Tocar lo que la va a frenar (puntúa), o llenar la tuya, que se guarda y se copia | P4.8 |
| **L32** | Escalones o soplido | Una nota que se apaga con muy pocos bits, con dither y sin él (`texto` con `escalones`) | P4.8 |
| **S60** | El mapa | Una canción como cuadrícula: una fila por parte, una columna por lugar. Recorrerla tocando dónde ir, o llenarla de oído (puntúa) | P5.1 |
| **S61** | Tu mapa | Las partes de una canción con lo que dura cada una; se ve en qué segundo llega el coro. Arreglar uno (puntúa: vale cualquiera que cumpla) o armar el tuyo, que se guarda; en la Caja de ritmos, con tus propias partes | P5.1 |
| **S62** | El arco | La energía de cada parte en una línea de cinco alturas que se dibuja con el dedo y suena. Explorar, sacarla de oído y arreglarla (puntúan; al arreglar vale cualquiera que cumpla) o hacer la tuya, que se guarda | P5.2 |
| **S63** | El salto | Dos bloques: el coro con candado y lo de antes, que baja o se calla con un solo punto. Explorar, o sacar de oído cuánto bajó y cuánto calló (puntúa) | P5.2 |
| **S64** | Las capas | Las partes en columnas y los sonidos en filas; se prenden y se apagan mientras suena. Explorar (cada uno solo y todos juntos), sacar de oído quién toca y arreglar (puntúan; al arreglar vale cualquiera que cumpla) o hacer el tuyo sobre tu mapa, que se guarda | P5.3 |
| **S65** | El hueco | Todas las notas en un dibujo: lo que estorba se arrastra de octava o de lugar hasta que quepa; lo que se encima, en oro. Puntúa (vale cualquier lugar libre) | P5.3 |
| **S66** | El clima | Un punto en un plano: hacia arriba se agita, hacia un lado se aclara; mueve seis cosas a la vez sin cortar la melodía. Recorrer sus esquinas, encontrar de oído dónde está la original (puntúa) o decir qué suena y qué sientes (sin respuesta) | P5.4 |
| **S67** | Los seis | Tempo, modo, altura, brillo, toque y fuerza con sus botones, y un cuadrito que enseña hacia dónde vas. Llegar a una emoción con pocos cambios (puntúa; vale cualquiera que llegue) o buscar la tuya, que se guarda | P5.4 |
| **S68** | Las notas | Una canción suena entera sin ver sus partes; «Aquí» marca el momento en que algo te saca, y luego se dice qué fue: tarda en llegar, no crece, algo se estorba o no termina. Puntúa. Al resolver salen las partes y se compara con la arreglada | P5.5 |
| **S69** | La hoja | Una canción en una pantalla: su frase, sus partes y sus decisiones, y cada cambio suena desde donde se nota. La tuya junta el mapa, el arco, las capas y la emoción que guardaste, y lo que falte se hace ahí mismo. No puntúa | P5.5 |
| **L29** | Los granos | Un loop partido en granos que se repiten (en oro) o se saltan al cambiar su largo (`texto` con `granos`). | P3.12 |
| **P10** | La nota del sample | Suena un sample y se busca su nota en el piano, en cualquier octava. Puntúa. | P3.12 |
| **P11** | La torre | Un acorde de Do en grande: la séptima, la quinta y la tercera suben y bajan cada una en su riel, y el nombre cambia. Explorar hasta hallar los cinco, o igualar uno de oído (puntúa). En la A3.3, con otras casillas (`juego: 'sus'`). | A3.1 |
| **P12** | Los pisos | Un acorde de séptima con tres pisos encima (9, 11 y 13) que se prenden y se apagan. Explorar, uno a la vez, o armar el que suena (puntúa). | A3.2 |
| **P13** | Mueve lo justo | Un acorde quieto y sus cuatro notas al lado, que se arrastran una por una hasta formar el siguiente con las menos posibles (puntúa). | A3.4 |
| **P14** | Su lugar | El círculo de quintas con las siete notas de una mayor prendidas: se toca cuál es la casa de un modo, y suena (puntúa). | A4.1 |
| **P15** | Una nota basta | Un acorde de séptima y el que sigue: se mueve una sola de sus cuatro notas, medio tono, hasta que lo empuje; el nombre cambia con ella (puntúa). | A5.1 |
| **P16** | La pareja | Un reloj con las 12 notas y un acorde que gira: hallar el otro 7 que lleva las mismas dos notas (puntúa), o girar un °7 hasta ver que solo hay tres. | A5.3 |
| **P17** | Una se queda | Un acorde quieto y al lado el mismo, que se desliza entero: la nota que no se mueve se une con una línea de oro. Explorar, o hallar cuál deja quieta la que se pide viendo solo la fundamental (puntúa). | A5.4 |

## Prueba rápida «¿Ya lo sabes?» (hecha)

Al tocar el cuadrito de un módulo o de una ruta sube una hoja con «¿Ya lo sabes?»: **una pregunta por lección
pendiente** (O1–O4, u O7 en la 3.5), con «No lo sé». Las acertadas se pueden **saltar** (cuentan como hechas).
**Cada lección nueva trae 3 preguntas de prueba** en `src/content/pruebas/` (ver FORMATO.md → «Preguntas de la
prueba rápida»): al nivel del final de la lección y con 3+ opciones o dos sonidos parecidos, para que no se adivinen.

## Plantilla de lección

Orden que siguen las lecciones (10–16 pasos, 8–15 min). Alternar **explicar → hacer → oír**:
nunca dos explicaciones seguidas sin una interacción en medio (salvo cuando la segunda es muy corta).

1. **Gancho** — `O5` (un sonido que plantea la pregunta de la lección) o, si el tema no se oye, `L2`/`L3`.
2. **Bloque de concepto** (se repite 2–4 veces, uno por idea):
   - Explicar: `L2` (o `L3` si es de tiempo/ritmo).
   - Hacer: `P1–P4`, `R1–R3`, `T1–T4` o `F1` (con las manos).
   - Oír: `O1`/`O2` (3–5 rondas) para fijarlo con el oído.
3. **Comprueba la idea** — `O3`/`O4`, 3–5 rondas con lo esencial.
4. **¿Qué se siente?** — `L5`.
5. **Reto en FL Studio** — `X1` (siempre el último paso).
6. **Resumen** — `L6` (pantalla final).

Reglas:
- Cada concepto debe **oírse** (L2/O1/O2) además de leerse.
- Al menos una interacción «con las manos» (C, D, E o F) por lección.
- Dificultad creciente dentro del bloque: con nombres → sin nombres, con guía → sin guía, lento → rápido.
- `explicacion` en todas las rondas: di por qué, no solo «correcto».

### Desviaciones actuales (para revisar)

- **2.1, 2.2 y 2.3 no empiezan con gancho de oído** (empiezan con texto).
- **2.2 y 2.3 no tienen «¿Qué se siente?»** (`L5`).
- Explicaciones seguidas en 2.3 (pasos 1–2 y 11–12).
- 1.2, paso 7 («El mapa de las teclas negras»): texto sin sonido (`L1`).

## Interacciones que faltarán (módulos 3–10)

Ideas para cuando lleguen esos temas; aún **no existen** (Emparejar ya existe: `O6`; construir un acorde: `P8`; clasificar: `O8`):

- **Ordenar** (arrastrar tarjetas: grados de una escala, partes de una canción) — módulos 3, 8.
- **Dictado**: oír una melodía corta y dibujarla en el Piano Roll (R2 sin guía y sin verla).
- **Mezclador / perillas** (volumen, filtro, paneo con antes/después) — Producción 2 y 3 (Sound design, Mezcla y máster).
