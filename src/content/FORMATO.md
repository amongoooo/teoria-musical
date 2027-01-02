# Formato de las lecciones

Cada lección es un archivo `.js` en `src/content/modulo-XX/` que exporta un objeto.
Para publicarla: regístrala en `src/content/index.js` (objeto `LECCIONES`). Su `id`
debe coincidir con el de `src/content/modulos.js`; si no está registrada, la app la
muestra como "Próximamente".

```js
export default {
  id: '1.1',            // igual que en modulos.js
  modulo: 1,
  titulo: 'Qué es una nota',
  subtitulo: 'Frecuencia y altura',
  minutos: 8,
  resumen: ['…', '…'],  // "Lo que aprendiste" en la pantalla final
  pasos: [ /* una idea por paso */ ],
}
```

En los textos se puede usar `**negrita**` y `*cursiva*` (sin anidar: `*co-ra-**zón***` no funciona).

**Lecciones que viven en una RUTA** (no en un módulo; p. ej. las 5 de la ruta de letras): archivo en
`src/content/ruta-ID/` con `ruta: 'letras'` en lugar de `modulo` e `id` corto (`'L1'`, lo que se ve en la isla);
regístrala en `src/content/index.js` y ponla en las `paradas` de la ruta (`content/rutas.js`) con su `titulo`. Toma
el color de la ruta, ✕ y «Volver a la ruta» llevan a `#/ruta/ID` y la ruta la abre en orden (no `estadoLeccion`).

**Antes de escribir una lección**, ver `INTERACCIONES.md`: catálogo de interacciones (L1–L6, O1–O5,
P1–P4, F1, R1–R3, T1–T4, X1) y la plantilla de orden de los pasos.

## Campos comunes de cada paso

- `tipo` (obligatorio): uno de los de abajo.
- `titulo`: título grande del paso.
- `intro`: texto corto bajo el título.
- `pista` (opcional): texto que NO se ve al entrar; sale con el botón de bombilla junto a la etiqueta del paso (cómo hacer el ejercicio, sin dar la respuesta). Úsalo en lugar de `intro` en los pasos de piano.
- **Se puede fallar**: en los pasos que puntúan, cada ronda tiene dos intentos; al segundo fallo la respuesta sale en rojo y esa ronda vuelve en el **repaso** del final de la lección. La `pista` de una ronda (`elegir`, `circulo`) sale con el primer error.

## Sonidos

Donde se pida un sonido:

```js
{ notas: ['C4', 'E4', 'G4'], modo: 'secuencia' | 'acorde', velocidad: 0.8, intervalo: 0.45, duracion: 0.9, etiqueta: 'Escuchar' }
{ notas: [['C3', 'C4'], ['E3', 'E4']] }                  // en secuencia, un array = notas a la vez (p. ej. doblar a la octava)
{ frecuencia: 440, duracion: 1.2, etiqueta: '440 Hz' }   // onda pura
{ groove: 'basico', bpm: 90, compases: 2 }              // groove de theory/bateria.js (lista abajo)
{ groove: [{ nota: 'click', inicio: 0, velocity: 1 }, …], tiempos: 3, porTiempo: 2 }  // patrón propio
{ ...cualquierSonido, efectos: [{ tipo: 'reverb', mezcla: 0.3, decay: 2.5 }] }        // pasa por una cadena de efectos (P2.x)
{ ...cualquierSonido, efectos: […], cambio: 1.55 }       // la cadena se enciende a los 1,55 s (normal → cambiado, práctica Frecuencias)
{ ...cualquierSonido, efectos: { '808': [campana], acordes: [pasaAltos] } }   // efectos POR CANAL (P2.3, audio/canales.js)
{ ...cualquierSonido, solo: ['808'] }                    // solo suenan esos canales (bombo, caja, hats, perc, 808, acordes, melodia)
{ ruido: 'rosa', duracion: 1.2, veces: 2, pausa: 0.35 }   // ruido rosa (todas las frecuencias), sin archivos (P2.2)
```

**Efectos** (`audio/efectos.js`, Producción 2): cualquier sonido puede llevar `efectos`, una lista **en orden** (como los
inserts de un canal): `filtro` (`modo: 'lowpass' | 'highpass'` —24 dB/oct— o, desde la P2.2, `'peaking'` (campana),
`'lowshelf' | 'highshelf'` (estanterías) y `'bandpass'` (una banda sola); `frecuencia`, `q`, `realce` = ganancia en dB de la
campana o la estantería; `theory/frecuencias.js` → `efectosBanda(BANDA.barro)` deja sonar solo una banda), `eq` (`graves`, `medios`, `agudos` en dB),
`compresor` (`umbral`, `ratio`, `ataque`, `release`), `saturacion` (`cantidad` 0–1), `reverb` (`mezcla` 0–1, `decay` s),
`delay` (`tiempo`, `feedback`, `mezcla`), `ganancia` y `fader` (en dB). Suenan en una cadena que se pone a la salida de
todo (solo suena una cosa a la vez) y se quita ~2,5 s después (para oír la cola). Al final hay un **techo** en 0 dB: lo que
se pasa se recorta (clipping de verdad). El loop de trap de la P1.4 ya llega cerca de 0 dB: para un medidor, recórtalo
antes con `{ tipo: 'ganancia', ganancia: -6 }`.

En los pasos `texto` y `siente`, cada sonido sale con **lo que suena** a la vista (`components/VerSonido.jsx`): un groove
trae su metrónomo (`bpm`) y un pad por instrumento; las notas, un teclado que las enciende; una frecuencia, su onda. En las
preguntas no. Solo suena uno a la vez.

Grooves (`GROOVES` de `theory/bateria.js`; `formaGroove()` da su compás y resolución):
`click`, `basico`, `bombo` (4/4) · `click3`, `vals`, `valsPiano` (3/4) · `marchaPiano` (4/4 al piano) ·
`trap` (medio tiempo, caja en el 3) y `trapNormal` (caja en 2 y 4), ambos en semicorcheas ·
`dembow` (reguetón: bombo en cada tiempo, caja en 3, 6, 11, 14) y `bounce` (hip hop: bombo en 0, 7, 10; caja en 2 y 4), en semicorcheas ·
`shuffle` (el beat básico con swing de tresillo) · en semicorcheas (boom bap: bombo 0, 8, 10; caja en 2 y 4):
`boomBapPlano` (hi-hats todas iguales), `boomBap` (hi-hats con acentos), `boomBapGhost` (+ ghost notes de caja en 7, 9, 15),
`boomBapSwing` y `boomBapGhostSwing` (con el Swing del Channel rack: las «e» y las «a» retrasadas).
Un patrón propio puede indicar `tiempos` (tiempos por vuelta, 4 por defecto) y `porTiempo` (casillas por tiempo, 2).
Los eventos pueden tener `inicio` con decimales (notas fuera de la rejilla). Ayudas de `theory/bateria.js`:
`conSwing(eventos, cantidad = SWING)` retrasa las casillas impares (`SWING` = 1/3 de casilla = swing de tresillo) y
`humanizar(eventos, { tiempo, fuerza, semilla })` varía al azar (pero siempre igual) el tiempo y la velocity.
En el Piano Roll de solo lectura, esas notas se dibujan corridas de su línea.

Escalas y grados (lección 3.3): `theory/escalas.js` (Tonal `Scale`): `MAYOR` (T T S T T T S), `escalaMayor('G3')` (8 notas
con octava; `{ bajando: true }`), `escalaCambiada('C4', { grado: 3, semitonos: -1 })` (para «¿mayor u otra cosa?»),
`grado('D', 7)` → `'C#'`, `alteraciones`, `armadura('D')` → `'2♯'`, `nombresEscala('D')` → «Re · Mi · Fa♯ · …», `GRADOS` y `ordinal`.
Menor natural y relativas (lección 3.4): `MENOR` (T S T T S T T), `escalaMenor('E4')`, `relativaMenor('G')` → `'E'` (6.º grado),
`relativaMayor('D')` → `'F'` (3.er grado de la menor), `melodia('C4', [5, 6, 7, 8, 5, 3, 2, 1], 'minor')` (una melodía por grados:
la misma forma en mayor, en su paralela menor o en la relativa). `grado`, `alteraciones`, `armadura` y `nombresEscala` aceptan `tipo: 'minor'`.
Tonalidad y círculo de quintas (lección 3.5, Tonal `Key`): `CIRCULO` (las 12 mayores en el sentido del reloj desde Do: C G D A E B F# Db Ab Eb Bb F),
`armaduraMayor('A')` → `{ cantidad: 3, signo: '♯', notas: ['F#', 'C#', 'G#'] }`, `dominante('D')` → `'A'`, `subdominante('Eb')` → `'Ab'` y
`conArmadura(notas, 'G')` (las mismas notas con la armadura de otra mayor: cada letra toma su alteración; para «¿vecina o lejana?»).
Pentatónicas (lección 3.6): `PENTA_MAYOR` (T T T½ T T½), `PENTA_MENOR` (T½ T T T½ T), `GRADOS_PENTA_MAYOR` (1 2 3 5 6 1) y
`GRADOS_PENTA_MENOR` (1 ♭3 4 5 ♭7 1), `pentaMayor('C4')` / `pentaMenor('A3')` (6 notas con la octava; `escala()` usa el largo real
de la escala) y `nombresEscala('A', { tipo: 'minor pentatonic' })` → «La · Do · Re · Mi · Sol». `alteraciones` acepta esos `tipo`.
Menores armónica y melódica (lección 3.7): `MENOR_ARMONICA` (T S T T S T½ S), `MENOR_MELODICA` (T S T T T T S), `GRADOS_ARMONICA` / `GRADOS_MELODICA`,
`escalaArmonica('A3')`, `escalaMelodica('A3')`, `melodicaClasica('A3')` (sube melódica y baja natural); `grado`, `melodia` y `nombresEscala`
aceptan `tipo: 'harmonic minor'` y `'melodic minor'`. En `formula()` (P6), el T½ de una escala de 7 pasos se escribe como 2.ª aumentada (Fa → Sol♯).

Acordes (lección 4.1, Tonal `Chord`): `theory/acordes.js`: `TRIADAS` (mayor, menor, dis, aum: terceras, cifrado, carácter),
`triada('D4', 'menor')` → `['D4', 'F4', 'A4']`, `arpegioYAcorde(notas)` (de una en una y luego juntas, para un sonido),
`nombreAcorde('B3', 'dis')` → «Si disminuido», `cifrado('F#4', 'menor')` → «F♯m», `TERCERA` (3 → 3m, 4 → 3M).
Acordes de la tonalidad e inversiones (lecciones 4.3 y 4.4, Tonal `Key`): `diatonicos('C4')` → las 7 tríadas
(`{ grado, romano, raiz, tipo, notas, cifrado }`, de I a vii°; `{ menor: true }` = menor natural), `ROMANOS`
(I ii iii IV V vi vii°) y `ROMANOS_MENOR` (i ii° III iv v VI VII), `acordeDeGrado('G3', 'vi')` → Em (E4…),
`inversion(['C4', 'E4', 'G4'], 1)` → `['E4', 'G4', 'C5']`, `cifradoInversion('G3', 'mayor', 1)` → «G/B», `INVERSIONES` y
`APILADO` (3 → 3m, 4 → 3M, 5 → 4J; 7 → 5J, 8 → 6m, 9 → 6M). Voicings (lección 4.5): `abierto(['C3', 'E3', 'G3'])` →
`['C3', 'G3', 'E4']` (la 3.ª sube una octava); en P8, la ronda `{ raiz: 'C3', tipo: 'mayor', voicing: 'abierto' }` pide esas notas con su octava.
Séptimas y resolución (lección 5.2): `SEPTIMAS` (`dom7` = mayor + 7.ª menor, cifrado «7»; `maj7` = mayor + 7.ª mayor y `m7` = menor + 7.ª menor, de la 5.5; `semidis` = «m7♭5» y `dis7` = «°7», de la 7.1: `'viiø7'` → Bm7♭5; `NOVENAS`: `nueve`, `maj9` y `m9`, de la 7.2, cinco notas en P8 con `raiz` y `tipo`; `SUSPENDIDOS`: `sus4`, `sus2`, `add9` y `madd9`, de la 7.3) y
`TIPOS_ACORDE` (tríadas + séptimas): `triada('G3', 'dom7')` → `['G3', 'B3', 'D4', 'F4']`, `cifrado('G3', 'dom7')` → «G7»,
`nombreAcorde` → «Sol séptima», `acordeDeGrado('F4', 'V7')` → C7 (en menor, `{ menor: true }`, también mayor con 7.ª: E7 en La menor); con cualquier grado + '7' o 'maj7'
(5.5): `'ii7'` → Dm7, `'Imaj7'` → Cmaj7, `'I7'` / `'IV7'` → C7 / F7 (sobre mayor, '7' = de dominante; sobre menor, m7),
`TRITONO` (6) y `resolucionV7('G3')` → `{ v7, tonica: 'C4', sensible: { desde: 'B3', hacia: 'C4' }, septima: { desde: 'F4', hacia: 'E4' }, acordes }`
(`menor: true`: la 7.ª baja un tono; `acordes` = el V7 y el acorde al que llega, para el sonido).
Cadencias (lección 5.3): `CADENCIAS` (`autentica`, `plagal`, `semi`, `rota`: `formula` «V → I», `nombre`, `corto`, `intensidad` del fondo de su caja),
`ORDEN_CADENCIAS` y `cadenciaDe('V7', 'vi')` → 'rota' (los dos últimos grados de una frase; otra cosa → null).

Notas en notación inglesa con octava (`C4` = Do central, `F#4`, `Bb3`). Golpes de batería:
`'kick'` (bombo), `'snare'` (caja), `'hat'` (hi-hat), `'clap'` (palmas), `'click'` (metrónomo):
sirven en `notas`, en los patrones y como filas del Piano Roll (`filas: ['hat', 'snare', 'kick']`).

## Preguntas de la prueba rápida («¿Ya lo sabes?»)

Cada lección lleva **3 preguntas** en el banco de su módulo: `src/content/pruebas/modulo-N.js` (las de la ruta de
letras, en `pruebas/letras.js`), con la forma `{ '3.3': [ronda, ronda, ronda] }`. Cada una es una **ronda de
`elegir`** (O1–O4: `pregunta`, `sonidos`, `opciones`, `correcta`, `roll`, `letra`, `explicacion`…) o de `circulo`
con `tipo: 'circulo'`. La prueba (`pruebas/index.js` → `armarPreguntas`) toma **una al azar** de cada lección
pendiente; si una lección no tiene banco, no entra en la prueba. Reglas: al nivel del **final** de la lección, con
3+ opciones (o dos sonidos parecidos) y `explicacion` corta. `docs/pruebas/prueba-rapida.mjs` comprueba el banco.

## Tipos de paso

| tipo | Componente | Para qué |
|---|---|---|
| `texto` | `components/pasos/PasoTexto.jsx` | Explicación: `parrafos: []`, `sonidos: []`, `nota`; extras: `roll`, `circulo`, `funciones`, `rejilla`, `fichas`, `letra`, **`bandas`** (mapa de bandas, P2.2: `{ fuente }`) y **`curvas`** (curvas de filtro que suenan, P2.2: `{ fuente, sinFiltro, lista: [{ nombre, detalle, filtro }] }`) |
| `siente` | `components/pasos/PasoSiente.jsx` | Tarjeta "¿Qué se siente?": `lados: [{ etiqueta, emociones, ejemplos, sonido }]`, `nota` |
| `elegir` | `components/exercises/EscuchaElige.jsx` | Escucha y elige / quiz, por rondas |
| `emparejar` | `components/exercises/Emparejar.jsx` | Emparejar varios sonidos con su nombre a la vez, por rondas |
| `clasificar` | `components/exercises/Clasificar.jsx` | Mandar fichas que suenan a su caja (funciones T · S · D), por rondas |
| `analizar` | `components/exercises/Analizar.jsx` | Poner el número (I, ii… vi) a cada compás de una rejilla que suena, por rondas |
| `circulo` | `components/exercises/EligeEnCirculo.jsx` | Responder tocando una tonalidad del círculo de quintas, por rondas |
| `tocar` | `components/exercises/TocaEnPiano.jsx` | Responder tocando el piano |
| `frecuencia` | `components/exercises/ExploraFrecuencia.jsx` | Pad para deslizar Hz: `min`, `max` |
| `reto` | `components/exercises/RetoFL.jsx` | Reto en FL Studio con "Lo hice" y reflexión |
| `pianoroll` | `components/exercises/PianoRollEjercicio.jsx` | Mini Piano Roll táctil: dibujar, copiar, velocity |
| `pulso` | `components/exercises/Pulso.jsx` | Ritmo en bucle: tocar al pulso, tap tempo, explorar tempos |
| `marcar` | `components/exercises/MarcaPalabras.jsx` | Tocar palabras o sílabas en unos versos (ruta de letras) |
| `flow` | `components/exercises/FlowEjercicio.jsx` | Acomodar las sílabas de un verso para que las tónicas caigan en el pulso |
| `partes` | `components/exercises/PartesEjercicio.jsx` | El mapa de una canción (S60): recorrerlo o llenarlo de oído |
| `tuMapa` | `components/exercises/TuMapaEjercicio.jsx` | Ordenar y medir las partes de una canción (S61) |
| `arco` | `components/exercises/ArcoEjercicio.jsx` | La energía de cada parte en una línea (S62): dibujarla mientras suena, sacarla de oído, arreglarla o hacer la tuya |
| `salto` | `components/exercises/SaltoEjercicio.jsx` | Lo de antes baja o se calla y el coro queda igual (S63) |
| `arreglo` | `components/exercises/ArregloEjercicio.jsx` | Quién toca en cada parte (S64): prender y apagar, sacarlo de oído, arreglarlo o hacer el tuyo |
| `hueco` | `components/exercises/HuecoEjercicio.jsx` | Mover lo que estorba a donde quepa (S65) |
| `clima` | `components/exercises/ClimaEjercicio.jsx` | Un punto que agita, aquieta, aclara u oscurece una melodía (S66): recorrerlo, encontrarlo de oído o ponerle palabras |
| `seis` | `components/exercises/SeisEjercicio.jsx` | Seis ajustes de una misma melodía (S67): llegar a una emoción con pocos cambios o buscar la tuya |
| `notas` | `components/exercises/NotasEjercicio.jsx` | Una canción que suena entera (S68): marcar en qué momento te saca y decir qué pasó |
| `hoja` | `components/exercises/HojaEjercicio.jsx` | Una canción en una pantalla (S69): cuatro decisiones que suenan, o la tuya con lo que ya guardaste |
| `sobre` | `components/exercises/SobreEjercicio.jsx` | La melodía sobre el acorde (R4): notas que se arrastran sobre las franjas de cada acorde; buscar, arreglar, unir o hacer la tuya |
| `linea` | `components/exercises/LineaEjercicio.jsx` | La línea (R5): una melodía de ocho notas que se dibuja con el dedo; explorar, sacarla de oído, arreglarla o hacer la tuya |
| `elastico` | `components/exercises/ElasticoEjercicio.jsx` | El elástico (R6): la misma forma, de una sola nota a puro salto |
| `veces` | `components/exercises/VecesEjercicio.jsx` | Cuatro veces (R7): la misma idea sobre cuatro acordes, cambiada cada vez; explorar, sacarla de oído, arreglarla o hacer la tuya |
| `encuentra` | `components/exercises/EncuentraEjercicio.jsx` | Encuéntralo (R8): en qué compases vuelve la idea del primero |
| `contesta` | `components/exercises/ContestaEjercicio.jsx` | Contéstale (R9): una pregunta y su respuesta; se mueven notas y el último acorde; explorar, arreglar o hacer la tuya |
| `cinta` | `components/exercises/CintaEjercicio.jsx` | Corta la cinta (R10): cortar de oído donde termina cada frase |
| `pule` | `components/exercises/PuleEjercicio.jsx` | Púlelo (R11): callar y mover notas de un hook; explorar, arreglar, hacer el tuyo o ponerle letra |
| `cualEra` | `components/exercises/CualEraEjercicio.jsx` | ¿Cuál era? (R12): reconocer un hook después de oír otra cosa |
| `torre` | `components/exercises/TorreEjercicio.jsx` | La torre (P11): mover la 3.ª, la 5.ª y la 7.ª de un acorde; explorar o de oído |
| `vistelo` | `components/exercises/VisteloEjercicio.jsx` | Vístelo (R13): la nota de arriba de cuatro acordes; de oído, arreglar o el tuyo |
| `pisos` | `components/exercises/PisosEjercicio.jsx` | Los pisos (P12): prender 9, 11 y 13 sobre una séptima; explorar o de oído |
| `quieta` | `components/exercises/QuietaEjercicio.jsx` | La nota quieta (R14): una nota arriba de cuatro acordes; explorar, de oído, arreglar o la tuya |
| `espera` | `components/exercises/EsperaEjercicio.jsx` | La espera (R15): la de en medio en la 4.ª, la 3.ª o la 2.ª en cada mitad de cuatro acordes; de oído, arreglar o la tuya |
| `justo` | `components/exercises/JustoEjercicio.jsx` | Mueve lo justo (P13): llegar al acorde que sigue moviendo las menos notas, una por una |
| `otroAcorde` | `components/exercises/OtroAcordeEjercicio.jsx` | Otro acorde abajo (R17): la melodía se queda y el acorde sube o baja por la escala; de oído, sin roces, de su familia o el tuyo |
| `laMano` | `components/exercises/LaManoEjercicio.jsx` | La mano (R18): cuánto tarda un acorde y qué tan separadas caen sus notas; de oído, arreglar o la tuya |
| `casa` | `components/exercises/CasaEjercicio.jsx` | La casa (R19): la melodía no cambia y la nota del bajo se muda por las teclas blancas; explorar, de oído, por su nombre o la tuya |
| `colorModo` | `components/exercises/ColorEjercicio.jsx` | El color (R20): las siete notas como escalera, con Do quieto; una sola se mueve medio tono. Explorar los cuatro modos o igualar uno de oído |
| `vaiven` | `components/exercises/VaivenEjercicio.jsx` | El vaivén (R21): la casa puesta y el segundo acorde que se elige, con el bajo quieto; vale cualquiera que lleve la nota del color |
| `dosCasas` | `components/exercises/CasasEjercicio.jsx` | Las dos casas (R22): un loop en Do mayor y, debajo, su versión en Do menor; se baja un solo acorde. Explorar, de oído o el tuyo |
| `tambienBaja` | `components/exercises/TambienBajaEjercicio.jsx` | También baja (R23): bajar medio tono las notas de la melodía que chocan con el acorde prestado, y solo esas |
| `llegada` | `components/exercises/LlegadaEjercicio.jsx` | La subida (R24): una casa, dos acordes que suben o bajan y la casa de arriba; la altura es el bajo. Explorar, igualar (de oído o en otra tonalidad) o tu final |
| `ultimaCasa` | `components/exercises/UltimaCasaEjercicio.jsx` | La última casa (R25): una canción menor que llega tres veces a casa; se prende o se apaga la tercera de cada una, o se cambia la última nota de la voz |
| `mundo` | `components/exercises/MundoEjercicio.jsx` | El mapa (R26): tres zonas con su modo y un personaje que camina; el modo cambia en el siguiente compás. Explorar (también con el enemigo), repartir los modos o el tuyo |
| `escena` | `components/exercises/EscenaEjercicio.jsx` | La escena (R27): los compases se estiran hasta que uno empieza en el segundo exacto en que se abre una puerta |
| `empujon` | `components/exercises/EmpujonEjercicio.jsx` | El empujón (R28): la segunda mitad de un compás se vuelve el V7 del que sigue. Explorar, de oído o los tuyos |
| `unaNota` | `components/exercises/UnaNotaEjercicio.jsx` | Una nota basta (P15): mover una sola nota de un acorde de séptima para que empuje al que sigue |
| `pareja` | `components/exercises/ParejaEjercicio.jsx` | La pareja (P16): un acorde que gira en un reloj de 12 notas; hallar al 7 que comparte la 3.ª y la 7.ª |
| `bajoCamina` | `components/exercises/BajoCaminaEjercicio.jsx` | El bajo camina (R31): acordes de paso para que el bajo vaya de medio en medio tono |
| `seQueda` | `components/exercises/SeQuedaEjercicio.jsx` | Una se queda (P17): un acorde que se desliza entero junto al de donde sale; la nota que no se mueve, en oro |
| `viaje` | `components/exercises/ViajeEjercicio.jsx` | El viaje (R32): una ruta de saltos de tercera en un reloj de doce acordes. Llegar o la tuya |
| `suLugar` | `components/exercises/SuLugarEjercicio.jsx` | Su lugar (P14): el círculo con las siete notas de una mayor prendidas; se toca la casa de un modo |
| `hilos` | `components/exercises/HilosEjercicio.jsx` | Los hilos (R16): cuatro acordes girando, unidos voz por voz; cada uno sube o baja entero; arreglar o el tuyo |
| `rack` | `components/exercises/RackEjercicio.jsx` | Channel rack de FL Studio (S1): oír cada capa, copiar un patrón (con guía o de oído) o hacer uno libre |
| `generos` | `components/pasos/PasoGeneros.jsx` | Rack que cambia de género (L11): fichas de géneros sobre el Channel rack; se sigue al escuchar `minimo` |
| `efecto` | `components/exercises/EfectoEjercicio.jsx` | Panel de efecto (S3 explorar, S4 ajustar al medidor, S5 barrer y cortar, S7 iguala de oído, S8 golpe y cola, S9 cierra la puerta): un loop pasa por efectos y se giran sus perillas |
| `espacio` | `components/exercises/EspacioEjercicio.jsx` | Hacer espacio (S6): el EQ en un solo canal del beat, con el solape de dos sonidos en oro |

### `marcar`

```js
{
  tipo: 'marcar',
  rondas: [
    { pregunta: 'Toca las que riman en **consonante** con *corazón*.', texto: 'Te escribo esta canción\ncon todo el corazón',
      fijas: ['corazón'], correctas: ['canción'], explicacion: '…' },
    { pregunta: 'Toca las tónicas.', unidad: 'silaba', texto: 'Camino de noche por la avenida', correctas: 'tonicas' },
  ],
}
```

Palabras: `correctas` = las palabras (todas sus apariciones); `fijas` se ven en gris y no se tocan; las débiles
(*la*, *de*, *con*…) salen como texto. Sílabas: `'tonicas'` = la tónica de cada palabra que suena fuerte, o claves
`'verso.palabra.silaba'` (desde 0). Exacto = acierto; al comprobar, faltan en oro y sobran tachadas.

### `flow`

```js
{ tipo: 'flow', titulo: 'Acomoda el flow', intro: '…', verso: 'Camino de noche por la avenida', explicacion: '…' }
```

El verso empieza repartido parejo (`repartir` de `letras/flow.js`); elige uno en el que así **no** queden todas las
tónicas en el pulso (`acentosATiempo`). Comprobar exige todas en casilla par; al fallar enseña `repartirConAcentos`.

`texto` acepta además `fichas`: una lista de filas que suenan al tocarlas (nombre, texto y un dato a la derecha
en DM Mono), p. ej. la tabla de intervalos con su canción de referencia:

```js
fichas: { nombre: 'Intervalo', dato: 'Semitonos', filas: [{ nombre: '3.ª mayor', texto: '«When the Saints»', dato: 4, sonido: { notas: ['C4', 'E4'] } }] }
```

`texto` acepta además `funciones`: el **mapa de funciones** (`components/MapaFunciones.jsx`, lección 5.1): los 7 acordes de una
tonalidad mayor en tres columnas **T · S · D** (casa, salir, tensión); el jefe de cada una (I, IV, V) con borde y, en los
demás, las notas que comparten con él en oro. Cada acorde suena al tocarlo (los parientes, después de su jefe):

```js
funciones: { tonalidad: 'C4' }   // ayudas en theory/acordes.js: FUNCIONES, FUNCION_GRADO, funcionDe('vi') → 'T', notasComunes, funcionesDe('C4')
```

`texto` acepta además `rejilla`: la **rejilla de compases** (`components/Rejilla.jsx`, L10, lección 5.5): filas de 4 compases
con su número, el cifrado en grande y el grado, cada uno con el fondo de su función (T · S · D, como el mapa). El botón de
arriba toca toda la forma y **enciende cada compás cuando suena**; tocar una casilla toca solo ese compás. Un acorde por compás:

```js
rejilla: { etiqueta: 'Escuchar los 12 compases', compases: [{ cifrado: 'C7', grado: 'I7' }, …], sonido: { notas: [['C3', 'E4', 'G4', 'Bb4'], …], intervalo: 0.75, duracion: 0.7 } }
```

**Rejilla con duraciones** (lección 5.6, ritmo armónico): en vez de `compases`, `acordes` con lo que dura cada uno (en tiempos) y
el sonido hecho con `conBeat` (los mismos acordes sobre la batería). Cada acorde es un bloque tan largo como dura; debajo,
los tiempos de cada compás laten; un acorde con `adelanto` (0.5 = en la «y» del 4) empieza antes de la línea con el borde en oro.
Con `versiones`, un control segmentado cambia entre versiones del mismo loop (los bloques se estiran o se parten):

```js
const acordes = [{ cifrado: 'C', grado: 'I', notas: ['C3', 'C4', 'E4', 'G4'], tiempos: 4, adelanto: 0.5 }, …]
rejilla: { acordes, sonido: conBeat(acordes, { groove: 'basico', bpm: 90, vueltas: 2, etiqueta: 'Escuchar sobre el beat' }) }
rejilla: { versiones: [{ nombre: 'Lento', acordes, sonido: conBeat(acordes), etiqueta: 'Un acorde cada 2 compases' }, …] }
```

`conBeat(acordes, { groove, bpm, vueltas, etiqueta })` (`theory/bateria.js`) sirve como cualquier sonido (`sonidos`, rondas de
`elegir`, `siente`) y como groove de `pulso`: `{ groove: s.groove, tiempos: s.tiempos, porTiempo: s.porTiempo, toques: cambiosAcordes(acordes) }`
= «Toca en cada cambio». `groove: null` = sin batería; `'click'` = solo el metrónomo.

`texto` acepta además `circulo`: el **círculo de quintas** táctil (`components/CirculoQuintas.jsx`); tocar una tonalidad la elige
y suena su escala, y el centro dice su armadura y su relativa:

```js
circulo: { inicial: 'G', menores: false, armaduras: true, resaltar: ['G', 'D', 'A'] }  // ids: mayor 'D', menor 'Em' / 'F#m' / 'Bbm'
```

`texto` y las rondas de `elegir` aceptan además `letra`: unos **versos analizados** con el motor de `src/letras/`
(`components/LetraAnalizada.jsx`, lo mismo que la pestaña Analizar del cuaderno). Se enciende solo lo ya enseñado:

```js
letra: { texto: 'Me late fuerte el corazón\ny no le encuentro la razón', colores: true, esquema: false, silabas: false, multis: false, leyenda: false }
```

`colores` = rima consonante rellena y asonante subrayada · `esquema` = A/B a la izquierda · `silabas` = número de
sílabas a la derecha y la sinalefa como «‿» · `multis` = «multi N» · `leyenda` = qué es cada marca.
Comprueba siempre con el motor que el análisis dice lo que dice la lección (`analizar(texto)` en node).

`texto` y las rondas de `elegir` aceptan además `roll: { …config, notas }` para mostrar un
Piano Roll de **solo lectura** (con botón Reproducir) junto al texto o la pregunta.

### `elegir`

```js
{
  tipo: 'elegir',
  rondas: [
    {
      pregunta: '¿Cuál es más agudo?',   // admite **negritas**
      sonidos: [{ notas: ['C4'] }, { notas: ['G4'] }],
      // sin `opciones`: las tarjetas de sonido son las respuestas (A, B…)
      opciones: ['texto 1', 'texto 2'],   // opcional; SE BARAJAN cada vez que se abre el paso (la buena no queda
                                          // siempre en el mismo lugar), salvo si tienen orden natural: números que suben
                                          // («60 · 90 · 120 BPM»), «Ninguna · Una · Dos», «La versión A · B»
      ordenFijo: true,      // opcional: no barajar las opciones de texto
      correcta: 1,          // índice de la opción (o del sonido) TAL COMO SE ESCRIBIÓ (no importa dónde se vea)
      mezclar: true,        // orden de los sonidos al azar
      mostrarNotas: true,   // al responder, enseña nota y Hz de cada tarjeta
      explicacion: '…',     // se muestra al comprobar (acierto o error)
      piano: { escala: 'E', tipo: 'minor' }, // opcional: MINI PIANO en la tarjeta de la respuesta (ver abajo)
    },
  ],
}
```

**Mini piano de la respuesta** (`piano`, también en `circulo` y en el banco de «¿Ya lo sabes?»): en las preguntas de
escalas, armaduras, relativas y acordes, la tarjeta de la respuesta enseña un teclado con sus notas en el color del
área, las alteraciones en oro y la tónica o fundamental con un aro, con «Escuchar». Solo cuando la respuesta ya se ve
(acierto o rojo), nunca con el oro. El dato (`theory/pianoRespuesta.js`):
`{ escala: 'G' }` (tipo de Tonal: `'minor'`, `'harmonic minor'`, `'major pentatonic'`…) · `{ acorde: 'D4', tipo: 'menor',
inversion: 1 }` · `{ notas: ['C#4'] }` · `{ de: {…}, a: {…} }` = un cambio (las nuevas en oro, las de antes punteadas).
En una lección nueva, escríbelo en la ronda; las que ya existían lo llevan en `content/pianosRespuesta.js` (por clave
`pN:rM` / `bN`, como las banderas). Ponlo solo si el teclado enseña la respuesta (no en las de oído sin escala clara
ni en progresiones). `docs/pruebas/mini-piano.mjs` revisa que cada uno exista y se calcule.

### `emparejar`

```js
{
  tipo: 'emparejar',
  rondas: [
    {
      pregunta: 'Desde Do, subiendo',          // corta (cabe todo en el celular)
      parejas: [                               // 3–4 parejas (más no caben a 375 px sin desplazar)
        { sonido: { notas: ['C4', 'E4'], intervalo: 0.7 }, nombre: '3.ª mayor', detalle: 'Do → Mi · 4 semitonos' },
      ],
      explicacion: '…',                        // en la barra al comprobar
      mezclar: true,                           // (por defecto) sonidos y nombres en orden al azar
    },
  ],
}
```

Cada sonido es una fila (A, B…) con su botón de escuchar y un hueco; abajo, los nombres. Tocar un nombre lo lleva al
hueco activo (el que se acaba de escuchar o el primero vacío); tocar un hueco lleno lo devuelve. Al comprobar, cada
fila dice si está bien (✓) o cuál era (bombilla) y muestra su `detalle`. Puntúa una pareja por acierto. `rotulo: 'Em/Do'` en una pareja va en el botón del sonido en vez de su letra (A3.1).

### `clasificar`

```js
{
  tipo: 'clasificar',
  cajas: ['T', 'S', 'D'],                  // ids de FUNCIONES (theory/acordes.js): fondo y letra de cada función
                                           // o de CADENCIAS: ['autentica', 'plagal', 'semi', 'rota'] (5.3; rejilla 2 × 2)
                                           // o cajas con nombre: [{ id: 'insert', nombre: 'Insert', detalle: 'Dentro del canal' }]
                                           //   (P2.1; fondo suave del color de la lección; 2 o 4 cajas = 2 columnas)
  ayuda: 'Toca un final y luego su caja',  // opcional: lo que dice la barra antes de empezar
  rondas: [
    {
      pregunta: 'Los 7 acordes de **Do mayor**',
      fichas: [{ nombre: 'Am', detalle: 'vi', sonido: { … }, caja: 'T' }],   // sin `nombre` = de oído (A, B, C…)
      explicacion: '…',
    },
  ],
}
```

Las fichas salen abajo en orden al azar. Tocar una la elige (y suena); tocar una caja, o una ficha que ya está en ella, la
manda ahí (con cadencias, la caja muestra la fórmula —V → I— y el nombre; `cadenciaDe('V7', 'I')` da la caja de una ficha); sin ninguna elegida, tocar una ya puesta la devuelve. Con todas puestas, «Comprobar»: las bien en verde con ✓,
las mal pasan a su caja en oro con bombilla. Puntúa una ficha por acierto. 7 fichas caben a 375 px.

### `analizar`

```js
{
  tipo: 'analizar',
  opciones: ['I', 'ii', 'iii', 'IV', 'V', 'vi'],   // opcional (estos son los de por defecto)
  rondas: [
    {
      pregunta: 'En **Do mayor**',
      compases: [{ cifrado: 'C', grado: 'I', notas: ['C3', 'C4', 'E4', 'G4'] }, …],   // un acorde por compás
      dados: [0],                                   // los que vienen puestos (la casa)
      sonido: { etiqueta: 'Escuchar', notas: [un acorde por compás…], intervalo: 0.9, duracion: 0.85 },
      pista: '…',                                   // opcional: sin ella, la del 1.er error dice el bajo del compás que falló
      explicacion: '…',
    },
  ],
}
```

**Analiza la rejilla** (O9, `components/exercises/Analizar.jsx`, lección 5.7): la rejilla de compases por llenar. Escuchar
enciende cada compás al sonar; se toca un compás vacío (el cursor empieza en el primero) y luego su número: la casilla toma
el fondo de su función y el cursor salta al siguiente vacío. Tocar un compás lo toca solo. El cifrado sale al comprobar.
Dos intentos como en todo: al 1.º los bien quedan fijos y los mal vuelven vacíos en oro con lo tachado; al 2.º, el correcto
en rojo y la ronda al repaso. Puntúa un compás por acierto. 8 compases (2 filas) caben a 375 px.

### `circulo`

```js
{
  tipo: 'circulo',
  rondas: [
    {
      pregunta: '¿Qué tonalidad mayor tiene **2 sostenidos**?',
      correcta: 'D',             // mayor 'D' o menor 'Em' (tónica + 'm')
      anillo: 'mayor',           // qué anillo responde: 'mayor' | 'menor' | 'ambos' (por defecto, el de la respuesta)
      armaduras: false,          // «2♯» bajo cada mayor (por defecto no: suele ser la pregunta)
      menores: false,            // anillo de dentro (por defecto, si la respuesta o el anillo son menores)
      resaltar: ['G'],           // casillas en el tono suave del módulo (p. ej. de dónde se parte)
      sonidos: [],               // opcional: botones de sonido encima
      explicacion: '…',
    },
  ],
}
```

Tocar una casilla la elige (y suena su tónica); al comprobar, la correcta en verde, la elegida en oro y el centro dice la
respuesta con su armadura.

### `tocar`

```js
{
  tipo: 'tocar',
  piano: { startOctave: 4, octaves: 2, showLabels: true },  // showLabels: false = teclas sin nombre
  objetivo: { tipo: 'explorar', cantidad: 5, mensaje: '…' }, // N teclas distintas (mensaje: texto al terminar)
  // objetivo: { tipo: 'extremos' }                    // la más grave y la más aguda
  // objetivo: { tipo: 'comparar', rondas: [{ referencia: 'G4', direccion: 'agudo' | 'grave' }] }
  // objetivo: { tipo: 'octavas', rondas: [{ nota: 'A', pista: '…' }] }
  //   → tocar esa nota en TODAS las octavas del teclado (con 3 octavas: La3, La4, La5).
  //     `pista` (opcional) se muestra al tocar una nota equivocada.
  // objetivo: { tipo: 'paso', rondas: [{ desde: 'E4', paso: 'S' | 'T', direccion: 'sube' | 'baja', pista }] }
  //   → tocar la nota a un semitono / un tono de `desde` (calculada con Tonal en theory/intervalos.js;
  //     vale cualquier nombre de la misma tecla). `pista` se añade al fallar; al 2.º fallo la nota buscada se abre en rojo y la ronda va al repaso.
  //   Con `intervalo` (nombre de Tonal: '2m','2M','3m','3M','4P','4A' = tritono,'5P','6m','6M','7m','7M','8P') en lugar
  //   de `paso` → construir ese intervalo (P7): { desde: 'D4', intervalo: '3M', direccion: 'sube', pista, mensaje }.
  //   Nombres y semitonos: INTERVALOS / nombreIntervalo / notaIntervalo de theory/intervalos.js.
  //   `grado: 'la dominante'` (con `intervalo`) cambia la frase a «Toca la dominante de Do4» (3.5: grados con nombre).
  // objetivo: { tipo: 'formula', rondas: [{ desde: 'C4', pasos: ['T','T','S','T','T','T','S'], titulo, mensaje }] }
  //   → tocar en orden las notas de la fórmula (T = tono, S = semitono) desde `desde` (que ya viene marcada).
  //     Encima, una fila de casillas con los pasos; el teclado pasa solo a la octava de la siguiente nota.
  //     Pasos: 'T', 'S' y 'T½' (tono y medio = 3 semitonos, el salto de las pentatónicas, 3.6; casilla en oro como la S).
  //     `grados: true` → debajo de cada casilla, su grado (1 … 7 y la octava otra vez 1); o una lista propia
  //     (`grados: ['1', '♭3', '4', '5', '♭7', '1']`, pentatónicas). Volver a tocar una
  //     nota ya tocada no es fallo: su casilla tiembla (también con la fórmula completa).
  // objetivo: { tipo: 'acorde', rondas: [{ raiz: 'D4', tipo: 'mayor' | 'menor' | 'dis' | 'aum', titulo, mensaje, pista }] }
  //   → construir la tríada (P8, 4.1): la fundamental viene marcada (y en verde en su casilla); se tocan la 3.ª y la 5.ª
  //     en cualquier orden y en cualquier octava (la tecla tocada queda marcada). Casillas «1 · 3 · 5» y, encima, la 3.ª
  //     que separa cada pareja (3M / 3m). Al completarlo suena el acorde. El fallo dice cuántos semitonos se subió y a
  //     cuántos están la 3.ª y la 5.ª; tras 2 fallos seguidos marca las que faltan.
  //     `guia: false` = sin las terceras encima · `cifrado: true` = pide «Dm» en lugar de «Re menor» ·
  //     `escuchar: true` = «Escucha y construye»: suena el acorde, no se dice cuál es ni hay guía (4.2).
  //     `revelar: true` + `tonalidad: 'C'` = «Apila sobre Re4 con las notas de Do mayor» (4.3): no dice el tipo; la guía
  //       y el nombre salen al completarlo. Al fallar: «nota sí, nota no» o «Fa♯ no está en Do mayor».
  //     `romano: 'vi'` + `tonalidad: 'C4'` (en lugar de raiz/tipo; `menor: true` para i ii° III…) = «Construye el vi de
  //       Do mayor» (4.3): no viene ninguna nota; se tocan las tres (cualquier octava). Suena la tónica de referencia.
  //     `inversion: 1 | 2` = la tecla marcada es el BAJO (la 3.ª o la 5.ª) y las otras dos van ENCIMA de ella (4.4); las
  //       casillas van de abajo arriba (3 · 5 · 1 o 5 · 1 · 3) con 3m / 3M / 4J entre ellas; con `cifrado`, pide «C/E».
  //     `voicing: 'abierto'` = «Abre Do mayor desde Do3» (4.5): encima de la fundamental, la 5.ª y la 3.ª UNA OCTAVA
  //       arriba (C3 · G3 · E4); solo vale la nota exacta (en otra octava es un fallo que lo explica); casillas
  //       1 · 5 · 3 con 5J / 6M (o 6m). Pon el piano en 2 octavas (`startOctave` = la de la fundamental).
  //     `tipo: 'dom7'` = con séptima (5.2): cuatro casillas 1 · 3 · 5 · 7 y guía 3M · 3m · 3m; se tocan la 3.ª, la 5.ª y
  //       la 7.ª. También `romano: 'V7'` + `tonalidad` («Construye el V7 de Fa mayor»: las cuatro, sin nota dada).
  //     `tipo: 'm7' | 'maj7'` (5.5) igual, con su guía (3m 3M 3m / 3M 3m 3M); y `romano: 'ii7' | 'Imaj7' | 'I7'…` + `tonalidad`
  //       («Construye el ii7 de Fa mayor» → Gm7). Con `romano`, no uses I7 / IV7 si la ronda dice «no está en Do mayor».
  // objetivo: { tipo: 'resolver', rondas: [{ raiz: 'G3', menor: false, mensaje }] }
  //   → «Resuelve la tensión» (P9, 5.2): el V7 de `raiz` va marcado en el teclado; arriba, la sensible y la 7.ª en oro
  //     (Si ↑, Fa ↓) y, debajo, con candado, adónde van. Se tocan las dos EN SU OCTAVA (la sensible sube medio tono; la
  //     7.ª baja medio tono, o un tono con `menor: true`). Con las dos suena V7 → I. El fallo explica: «Fa subió a Fa♯:
  //     la 7.ª baja», «Do, pero en otra octava». Dos fallos seguidos: las que faltan en rojo y la ronda va al repaso.
  //     Elige raíces cuyas dos metas caigan en una octava (G3, D4, C4, A3 menor): a 375 px se ve una (`ir` = la tónica).
}
```

### `reto`

```js
{
  tipo: 'reto',
  titulo: 'Reto en FL Studio: …',
  minutos: 15,
  objetivo: '…',
  pasos: ['…', '…'],
  consejo: '…',
  reflexion: '¿Qué sentiste…?',
}
```

### `pianoroll` (y `roll`)

Configuración del roll (componente `components/PianoRoll.jsx`):

```js
roll: {
  rango: ['C4', 'C5'], soloBlancas: true,  // filas de la más aguda (arriba) a la más grave
  // filas: ['C5', 'B4', …]                // o la lista exacta de filas
  columnas: 8, porTiempo: 2, bpm: 100,     // 8 casillas = 4 tiempos (cada casilla, medio tiempo)
  compas: 3,                               // opcional: tiempos por compás (numera «1 2 3 1 2 3» y marca la línea de compás)
  etiquetas: 'app' | 'fl' | 'ambas',       // 'fl' = nombres de FL Studio (Do4 → C5)
  alternar: true,                          // selector «Esta app / FL Studio»
  velocity: true,                          // carril de velocity abajo
  nombres: { C4: 'Redonda', E4: 'Blanca' }, // opcional: texto propio en la columna de la izquierda (más ancha)
  notas: [{ nota: 'C4', inicio: 0, duracion: 2, velocity: 0.8 }],  // inicio/duración en casillas
  // El 808 (P1.4, interacción S2):
  instrumento: '808',                      // las notas suenan en la voz del 808 (una octava más arriba que en FL)
  bombo: [0, 7, 11],                       // fila «Bombo» fija arriba (columnas del roll); la cola que pisa un golpe sale en oro
  fondo: fondoRoll(patron, { compases, porTiempo }), // eventos que suenan con «Reproducir» (theory/rack.js); pueden llevar acordes
  slide: true,                             // pincel «Nota · Slide»; las notas slide: { nota, inicio, duracion, slide: true }
}
```

Sonidos con 808 (theory/rack.js): `con808(patron, [{ nota: 'A2', paso: 0, pasos: 7, slide? }], { bpm, acordes: [{ notas, paso, pasos }], saturado, vueltas, etiqueta })`
= el beat del rack (repetido si la línea dura varios compases) + acordes de piano + el 808 (`inst: '808'`); `notasRoll808(linea)` = la misma
línea como notas del roll. Un género con `bajo808` (reggaetón, phonk) suena con su 808 en `sonidoGenero` y en el Channel rack.

Objetivos del paso `pianoroll`:

```js
// `maximo: 5` = no más de tantas; `guarda: 'motivo'` = es tu idea de la M3.3 y se guarda (progress/melodia.js)
objetivo: { tipo: 'libre', cantidad: 4, mensaje: '…' }   // dibujar N notas (`slides: 1` = y al menos una nota slide, 808)
objetivo: { tipo: 'copiar', notas: [...], fantasma: true, instruccion: '…', pista: '…', explicacion: '…' }
  // dibujar exactamente esas notas (fantasma: contornos punteados de guía).
  // `escuchar: { notas: [...], intervalo, duracion }` = botón «Escuchar el original» encima del roll: dictado de oído (5.7, el bajo)
  // Al fallar explica qué falta/sobra/dura distinto; tras 2 fallos avisa «Si vuelve a fallar, verás la solución» y el tercer «Comprobar» fallido la muestra.
objetivo: { tipo: 'velocity', fuertes: [0, 4], explicacion: '…' }
  // con las notas de roll.notas: subir la velocity de las que empiezan en esas casillas (≥ 0.75)
  // y dejar las demás por debajo de la mitad (≤ 0.55). Solo se edita la velocity.
  // maxSuave: 0.33 → las suaves tienen que quedar muy suaves (ghost notes).
```

Gestos (pensados para el dedo): tocar casilla vacía = crear nota; arrastrar a la derecha =
alargarla; tocar una nota = borrarla; deslizar arriba/abajo en el carril «Vel.» = velocity.

### `pulso`

Un ritmo suena en bucle (`iniciarRitmo()` de `engine.js`) con un botón Empezar/Parar.

```js
objetivo: { tipo: 'seguir', rondas: [{ pregunta, bpm: 90, groove: 'click', meta: 8, visual: true, mensaje }] }
  // tocar el botón grande al pulso; cuenta los toques a ±90 ms. Medidor «antes / tarde».
  // Si todos los toques caen igual de desplazados (auriculares bluetooth), compensa solo (máx. 200 ms).
  // Opcionales de cada ronda:
  //   cada: 4        → tiempos entre toque y toque (4 = solo en el 1 de un 4/4; 0.5 = «1 y 2 y»)
  //   desfase: 2     → en qué tiempo cae el primer toque, contando desde 0 (2 = en el 3; 0.5 = en la «y»)
  //   contar: 'tiempos' | 'y' | 'e' | 'swing'  → muestra la cuenta del compás («1 2 3 4», «1 y 2 y…»,
  //                    «1 e y a 2 e y a…» en dos filas de 8 o «1 · y 2 · y…» —el tiempo en tresillo,
  //                    para el swing— en dos filas de 6); se ilumina lo que suena y las casillas que
  //                    hay que tocar llevan aro. Con swing: toques: [0, 2/3, 1, 5/3, …]
  //   toques: [0, 1.5, 3] → patrón irregular, en tiempos dentro de cada compás (aquí el tresillo:
  //                    1, «y» del 2 y 4). Manda sobre cada/desfase; cada toque se mide contra el golpe
  //                    del patrón más cercano y el pad late solo en esos golpes. Sin `contar`, resolución de semicorchea.
  //   groove + porTiempo → un patrón propio con otra resolución (p. ej. hi-hat en semicorcheas, porTiempo: 4)
  //   ayuda, boton   → textos de la barra («Toca en el 1: 2/4 a tiempo») y del botón grande
objetivo: { tipo: 'tempo', rondas: [{ bpm: 100, groove: 'basico', pregunta }] }
  // tap tempo: marcar el pulso (≥ 6 toques) y comprobar los BPM (±5 %; medio o doble tempo cuenta como bien).
objetivo: { tipo: 'explorar', groove: 'basico', minimo: 3, tempos: [{ bpm: 90, genero: 'Hip hop' }], mensaje }
  // el mismo groove a distintos tempos, con un círculo que late en cada tiempo.
  // Cada opción puede traer su `groove` (y el objetivo un `porTiempo` común) y un `titulo` que se
  // muestra en lugar de los BPM: así sirve también para comparar versiones (p. ej. cuánto swing).
  // Textos opcionales: elige ('Elige cuánto swing'), prueba ('Prueba 3 cantidades de swing'), tituloBien.
```

### `generos` (rack que cambia de género, P1.2)

```js
{ tipo: 'generos', titulo: 'Cinco géneros, un kit', intro: '…', generos: ['pop', 'boomBap', 'trap', 'house', 'dembow'],
  minimo: 3, tituloBien: '¡Mismo kit, otro género!', mensaje: 'Cambian tres cosas: …' }
```

Con `acordes: [{ notas, bajo }]` (un compás cada uno), los `generos` son **toques** (`theory/toques.js`: lofi, soul, rnb): cambian
juntas la batería, la mano y el sonido, sin regla de tempo (A3.5).

Los géneros viven en `theory/rack.js` → **`GENEROS`** (`{ id, nombre, bpm, rango, patron, huella, padre? }`): los troncos del
árbol de géneros (pop, boom bap, house, dembow) más el trap (`padre: 'boomBap'`). Ayudas: `sonidoGenero(id, { etiqueta })`
(el género a su tempo), `filasDeGeneros(ids)` (las filas que hacen falta), `cambiosPatron(antes, despues, filas)`
(los pasos que cambian; el rack los marca con `marcas: { 'kick:7': 'cambio' }`, contorno de oro que se apaga solo) y
`CUATRO` (bombo en los cuatro tiempos). Fila **`ohat`** (hat abierto, «O.Hat»; un `hat` cerrado lo corta) y
`FILAS_CAJA` (las 6 filas de la Caja de ritmos, que empieza con cualquier género a su tempo).

### `rack` (Channel rack, Producción)

```js
import { CORCHEAS, sinFila, sonidoRack } from '../../theory/rack.js'
{
  tipo: 'rack',
  titulo: 'Pon el backbeat',
  // filas: 'kick' (Kick, bombo), 'clap' (Clap, palmas), 'snare' (Snare, caja), 'hat' (Hat), 'tom' (Perc, percusión)
  rack: { filas: ['kick', 'clap'], bpm: 90, patron: { kick: [0, 8] }, fijas: ['kick'] },  // patron = lo que ya viene puesto
  objetivo: {
    tipo: 'copiar',              // 'capas' = oír cada fila sola (silenciando las demás) · 'libre' = `golpes: 6` encendidos
    instruccion: 'El bombo ya está. Pon las **palmas** en el **2** y en el **4**.',
    patron: { clap: [4, 12] },   // pasos 0–15 (0 = el 1; 4 = el 2; 8 = el 3; 12 = el 4); solo cuentan las filas no `fijas`
    guia: false,                 // true = contorno punteado de lo que va
    escuchar: false,             // true = dictado: botón «Escuchar el original» (el patrón entero, sin verlo)
    pista: '…',                  // sale con el 1.er error, junto a «Al bombo le faltan 2 golpes y le sobra 1.»
    explicacion: '…',
  },
}
```

**Pinceles: rolls y golpes suaves** (P1.3): con `rack: { …, pinceles: true }` sale encima de las filas el **pincel**
(Golpe · Suave · ×2 · ×3). En el patrón, lo que no es un golpe normal va aparte, en `tipo` (por fila, paso → `'s'`, `2` o
`3`): `{ hat: SEMICORCHEAS, tipo: { hat: { 1: 's', 14: 2, 15: 2 } } }`. Sirve igual en `rack.patron`, `objetivo.patron`
(la fila del objetivo reemplaza a la de `rack.patron` con sus rolls: `mezclar`), en `sonidoRack` y en `GENEROS`. Un roll
de N suena con N golpes repartidos en la casilla, creciendo; un suave, con menos velocity. El aviso del 1.er error
también habla de rolls y suaves («A los hats les falta un roll.»). En `libre`, `rolls: 1` y `suaves: 1` piden al menos
uno de cada (`cuantos(patron, 'roll' | 's')`).

Un patrón también sirve como **sonido** de cualquier paso: `sonidoRack(patron, { bpm, compases, etiqueta, mudas })` (un groove
de 16 casillas; `sinFila(patron, 'hat')` = el mismo sin una fila, para «¿Qué le falta?»). Ejemplos en `PATRONES` de
`theory/rack.js` (`boomBap`, `pop`) y `CORCHEAS` / `SEMICORCHEAS` para los hats.

### `efecto` (Panel de efecto, Producción 2)

```js
{
  tipo: 'efecto',
  titulo: 'Tu primera perilla',
  fuente: con808(GENEROS.trap.patron, LINEA, { bpm: 140, acordes }),  // lo que suena en bucle (un groove)
  efectos: [{ tipo: 'filtro', modo: 'lowpass', frecuencia: 2000 }],    // la cadena (en orden)
  efecto: 0,                       // cuál de la cadena es el del panel (su dibujo y sus perillas); los demás, fijos
  perillas: ['frecuencia'],        // PERILLAS de audio/efectos.js: frecuencia, q, realce, fader, ganancia, mezcla, decay, cantidad
  comparar: true,                  // control «Con efecto · Sin efecto» (bypass)
  igualar: false,                  // true = igualar el volumen con y sin efecto (auto gain)
  objetivo: {
    tipo: 'explorar',              // oír cada zona 1 s mientras suena (casillas que se ponen verdes)
    instruccion: '…',
    zonas: [{ nombre: 'Oscuro', clave: 'frecuencia', hasta: 500 }, { nombre: 'Sin efecto', ab: 'sin' }],
    tituloBien: '¡Tu primer filtro!', mensaje: '…',
  },
  // o: objetivo: { tipo: 'ajustar', zona: [-6, -3], … }: dejar los picos del medidor en la zona (2,5 s sin pasarse)
  // o (S5, P2.2): efectos: [campana(1600, 11, 9) = la resonancia escondida, campana(250, 10, 6) = la que se barre],
  //   efecto: 1, perillas: ['frecuencia', 'realce'],
  //   objetivo: { tipo: 'encontrar', resonancia: [1000, 1600, 2500] (una al azar), instruccion, mensaje }
  //   → barrer con la campana subida hasta ⅓ de octava de la resonancia (+6 dB, 0,7 s): «Aquí: 1,6 kHz» en oro;
  //     luego bajarla ahí (−6 dB o menos, 0,7 s): «Cortado» en verde.
}
```

El dibujo depende del efecto: **curva** del filtro (la respuesta real, `respuestaFiltro`; se arrastra de lado y, en una campana
o una estantería, también arriba y abajo = la ganancia), **medidor** de picos (`fader`, `ganancia`: verde, oro
pasando −3 dB, rojo y «Clip» pasando 0 dB; la zona en el color de la lección) o **cola** de la reverb (seco y mojado).
No puntúan.

**Compresor** (P2.4): `{ tipo: 'compresor', umbral: −12, ratio: 4, ataque: 0.01 (s), release: 0.15 (s), rodilla: 6 (dB),
salida: 0 (dB) }`. Sin `salida`, el navegador sube solo el volumen (lo de P2.1–P2.3); con `salida`, se quita ese makeup
automático y suena lo que dice la curva + la salida (`curvaCompresor`, `makeupNavegador` de `audio/efectos.js`). Perillas:
`umbral`, `ratio`, `ataque`, `release`, `rodilla`, `salida`. Con un compresor en la cadena, el panel lleva el **dibujo del
compresor** (`components/Compresor.jsx`: curva entrada → salida con el umbral en oro y la bolita de lo que suena, y la
**línea de tiempo** con lo que baja en oro) y el **medidor GR** (reducción de ganancia) a la derecha. Desde la P2.5 el
compresor también lleva `mezcla` (0–1, el **Mix** de la compresión en paralelo: la parte seca va retrasada 6 ms, lo mismo
que mira adelante el compresor del navegador, para que no se cancelen; perilla `mezcla`) y `caracter: 'fet'` (un poco de
saturación después, el «FET» de las tres personalidades). Además, en el paso:

```js
  canal: 'caja',                             // (P2.5) el efecto va SOLO en ese canal (bombo, caja, hats, perc, 808, acordes, melodia)
```

**Dinámica fina** (P2.6, `audio/dinamicaFina.js`: un AudioWorklet que se carga al activar el audio): `{ tipo: 'transitorio',
ataque: 0, sustain: 0 (−100…100 %), profundidad: 15 (dB al 100 %), salida: 0 (dB) }` (transient shaper: sube o baja el golpe
y la cola, sin umbral), `{ tipo: 'puerta', umbral: −40, rango: −80 (−80 = gate; −10 = expansor), release: 0.08, hold: 0.03 }`
y `{ tipo: 'deesser', frecuencia: 6000 (desde dónde escucha), umbral: −24, ratio: 6 }` (solo baja esa banda). Atajos y loops
en `theory/dinamicaFina.js` (`transitorio()`, `puerta()`, `deesser()`, `SALA`, `BRILLO`, `loopFino('bateria' | 'soplido' |
'beat' | 'voz')`: la voz sintética canta «Si sales sola, sé que sigues así» con eventos `inst: 'voz'` y `silaba`). Su
panel dibuja lo que entra y sale en el tiempo, el umbral (en la puerta se arrastra) y su lectura (golpe ±dB, luz de la
puerta, eses que bajan). Las perillas con el mismo nombre que otras van por efecto (`idPerilla`: el Ataque del transient
shaper es un %, el umbral de la puerta baja a −70 dB). Además, en el paso:

```js
  quita: true,                               // (P2.6) «Con · Sin · Lo que quita» (suena solo lo que le saca el efecto);
                                             // una zona con `quita: true` se oye así (y `ab: 'quita'`)
  // objetivo: { tipo: 'puerta', ruido: -38, golpe: -28, zona: [-35, -30], instruccion, pista, mensaje }   (S9)
  // objetivo: { tipo: 'ajustar', medidor: 'reduccion', zona: [3, 6], ayudas: { fuerte, bajo, midiendo } } también con el de-esser
```

Paso `texto` con **`envolvente: true`** (L16): el golpe y la cola de una caja, cada parte suena sola.

**Reverb con espacios** (P2.7, `audio/espacio.js`; lugares calculados en `theory/espacios.js`): `{ tipo: 'espacio', lugar:
'sala' | 'hall' | 'plate' | 'spring', decay (s), preDelay (s), corteGraves (Hz), corteAgudos (Hz), mezcla (0–1) }` (atajo
`espacio(lugar, { … })`; loops con `loopEspacio('golpe' | 'caja' | 'bateria' | 'melodia' | 'beat' | 'voz', { efectos, bus,
etiqueta })`). La `reverb` de antes sigue en la P2.1 y la P2.6. Todos los lugares llevan la misma energía y el Mix no cambia el
volumen. En el panel, `quita: true` = «Solo la cola» (una zona con `quita: 'ambos'` cuenta de las dos formas). En `igualar`,
cada ronda puede traer su `clave` y el objetivo sus `direcciones: { decay: [si falta, si sobra] }`.

Un sonido con **`bus: { efecto, envios: { caja: 0.5, melodia: 0.4 } }`** (atajo `busEspacio(efecto, envios)`) = UNA reverb por
**envío**, 100 % mojada, a la que cada canal manda su parte (`ponerBus` de `audio/efectos.js`).

Paso `texto` con **`partes: true`** (L17): directo, rebotes y cola de una reverb, cada parte suena sola.

Paso **`envios`** (S10 «Reparte los envíos»; no puntúa):

```js
{
  tipo: 'envios',
  fuente: loopEspacio('beat'),
  efecto: espacio('hall', { decay: 1.6 }),            // la reverb del bus
  canales: { caja: 0, melodia: 0, bombo: 0.6, 808: 0 }, // el envío con el que empieza cada canal (0–1)
  objetivo: {
    instruccion: '…',
    meta: { caja: [0.2, 0.85], melodia: [0.2, 0.85] }, // los que deben mandar, y entre cuánto y cuánto
    secos: ['bombo', '808'],                           // los que deben quedar en cero (si mandan: «Retumba», en oro)
    tituloBien: '…', mensaje: '…',
  },
}
```

**Delay** (P2.8, `audio/eco.js`; figuras y loops en `theory/ecos.js`): `{ tipo: 'delay', tiempo (s) | figura (posición en FIGURAS),
feedback (0–0,95), corteGraves, corteAgudos (Hz, dentro del feedback: cada eco más oscuro), pingpong, mezcla }`. Atajos:
`delay('semicorchea' | 'tresillo' | 'corchea' | 'puntillo' | 'negra' | segundos, { … })` y `loopEco('caja' | 'golpe' | 'pulso' |
'melodia' | 'riff' | 'beat' | 'voz', { efectos, bus, etiqueta })`. En el panel, la perilla `tiempo` va en ms y la perilla `figura`
brinca de figura en figura; `quita: true` = «Solo ecos».

Paso **`ecos`** (S11 «¿Dónde cae el eco?»; puntúa): `rondas: [{ figura: 'puntillo', pregunta, pista, explicacion }]`.

Paso **`lanzar`** (S12 «Lanza el eco»; no puntúa):

```js
{
  tipo: 'lanzar',
  fuente: loopEco('voz'),
  efecto: delay('puntillo', { feedback: 0.55 }),   // el delay del bus
  palabras: [[0], [1, 2], [3, 4]],                 // las sílabas (índices del groove) de cada palabra
  inicial: [0, 1, 2],                              // las que empiezan lanzadas
  objetivo: { instruccion: '…', meta: [4], permitidas: [3, 4], tituloBien: '…', mensaje: '…' },
}
```

**Saturación** (P2.9, `audio/color.js`; curvas, armónicos y loops en `theory/color.js`): `{ tipo: 'color', forma: 'cinta' | 'tubo' |
'clipper' | 'bits', cantidad (Drive, 0–1), umbral (dB, solo clipper: recorta ahí y no iguala el volumen), bits (2–16), muestreo (Hz),
mezcla (0–1), perfil }`. **`perfil`** = la fuente que entra ('808', 'beat', 'bateria'… de `FUENTES_COLOR`): con él sale siempre igual de
fuerte que lo limpio. Si cambias un loop o agregas una fuente, corre `node scripts/calibrar-color.mjs`. Atajos: `color({ … })`,
`celular()` (la bocina de un celular) y `loopColor('808', { efectos, etiqueta })`. Un evento del 808 con `limpio: true` no lleva nada
de saturación.

Paso `texto` con **`armonicos: true`** (L18): la escalera de armónicos. Sonido de tonos puros: `tonos(220, [{ n: 1, nivel: 1 },
{ n: 3, nivel: 0.5, desde: 1.4 }], { duracion: 3 })` (el armónico `n` entra en `desde`).

Paso **`celular`** (S13; no puntúa): `{ fuente: loopColor('con808'), canal: '808', efecto: color({ forma: 'tubo', cantidad: 0, perfil:
'808' }), objetivo: { zona: [0.55, 0.8] (Drive), instruccion, tituloBien, mensaje } }`.

**Sidechain** (P2.10, modo `llave` de `audio/dinamicaFina.js`; cuentas y loops en `theory/sidechain.js`): `sidechain({ canal: 'bombo'
(la LLAVE: a quién escucha), umbral y ratio | baja (dB fijos), ataque, release (s), sigue (se queda abajo mientras la llave suene),
salida })`. Se pone en el canal que se agacha: `loopLlave('house' | 'duo' | 'melodia' | 'trap' | 'sub' | 'voz', { efectos: { acordes:
[sidechain({ baja: 12 })] } })`. Con el bombo en silencio (`solo`) la llave sigue mandando. En un `bus`, `despues: [sidechain({ canal:
'voz', sigue: true, … })]` = la reverb que se aparta de la voz. `inst: 'pad'` en un evento = acordes sostenidos (`audio/pad.js`).
En el paso `efecto`, `aislar: { nombre: 'Solo el 808', canal: '808' }` = «Todo · Solo el 808» (y una zona con `aislado: true`).

Paso `texto` con **`llave: true`** (L19): quién escucha a quién.

Paso **`respira`** (S14): `{ fuente, canal: 'acordes', efecto: sidechain({ baja: 4, release: 1 }), objetivo }`, con `objetivo` =
`{ tipo: 'soltar', rondas: [{ instruccion, meta: { baja: [8, 20], release: [0.28, 0.5] }, solucion: { baja, release }, avisos: { poco,
lento, rapido, mucho: [título, texto] }, tituloBien, explicacion }] }` (PUNTÚA) o `{ tipo: 'fantasma', instruccion, tituloBien, mensaje }`
(pintar la llave y silenciar el bombo; no puntúa).

**Modulación** (P2.11, modo `modula` de `audio/dinamicaFina.js`; cuentas y loops en `theory/modulacion.js`): `modula(forma, { velocidad
(Hz), profundidad (0–1), ms, mezcla, feedback, graves })` con forma = `tremolo` | `vibrato` | `filtro` | `lado` | `flanger` | `chorus` |
`eco` | `phaser` | `copia` (la que toque según sus `ms`). `graves: 250` = de ahí para abajo no se toca. `loopModula('pad' | 'bajo',
{ etiqueta, efecto })` = un loop con el efecto en su canal. Con o sin efecto suena igual de fuerte.

**Sonido calculado** `{ bufer }` (`theory/cortes.js`, lo toca `audio/bufer.js`): `{ id: 'transicion', subida, beat, curva, stutter: 0 | 2 |
4 | 8, reves: 0, chorus }` (acordes con palmas y entra el beat; `curva` = 16 alturas 0–1 del filtro; `reves` = en qué paso desde el 1
termina el platillo volteado) o `{ id: 'espejo', que: 'platillo' | 'caja' | 'voz' }` (normal y al revés). En pantalla sale su contorno.

Paso `texto` con **`mano: true`** (L20): la perilla que se gira sola. Paso `efecto` con `modula('copia')` y `perillas: ['ms']` (S15): la
copia se arrastra. En una ronda de `elegir`, **`modula`** = el dibujo de lo que se movía, en la respuesta.
Paso **`subida`** (S16): `{ instruccion, avisos: { plana, abierta, pronto, corta }, tituloBien, explicacion }` (cada aviso = `[título,
texto]`). Paso **`transicion`** (S17): `{ instruccion, inicial: { fin, stutter }, avisos: { tarde, hueco, sincorte }, tituloBien,
explicacion }` (`fin` = pasos desde el 1). Los dos puntúan.

**Ojo:** en `elegir`, lo que se escucha va en **`sonidos: […]`** (lista). Con `sonido` suelto la pregunta sale sin botón.

```js
  vista: 'curva' | 'tiempo' | 'ambas',       // qué dibujo; 'ambas' = control «Curva · Tiempo»
  medidor: 'reduccion',                      // o 'volumen' (barras Sin / Con, para igualar con la Salida)
  objetivo: { tipo: 'ajustar', medidor: 'reduccion', zona: [3, 6] }   // reducción máxima (dB) en la zona 2,5 s
  objetivo: { tipo: 'ajustar', medidor: 'volumen' }                   // con y sin efecto a ±1 dB (media de 2 s)
  // en `zonas` de explorar: `reduccion: { desde, hasta }` (lo que baja mientras suena) y `si: [{ clave, desde, hasta }]`
  //   (varias perillas a la vez, «Tu compresor»)
  objetivo: {                                 // S7 «Iguala de oído» (PUNTÚA: dos intentos, oro y luego rojo)
    tipo: 'igualar', clave: 'ataque',
    rondas: [{ valor: 0.001, inicial: 0.06 }, { valor: 0.03, inicial: 0.0008 }],   // el original y dónde empieza la tuya
    tolerancia: 1 / 3,                        // de la perilla (0–1); bien si estás a la mitad
  }
```

En `texto` y en una ronda de `elegir`, `compresor: [{ nombre?, umbral, ratio, rodilla, punto? }]` dibuja las curvas (L15;
`punto` = una entrada en dB con sus guías, para «¿Cuánto baja?»).

### `espacio` (Hacer espacio, P2.3)

```js
{
  tipo: 'espacio',
  titulo: 'Hazle espacio al bombo',
  fuente: beatMezcla({ melodia: false }),   // theory/frecuencias.js: bombo, caja, hats, 808, acordes y melodía (inst: 'melodia')
  canal: '808',                             // dónde va el EQ (solo ahí: ponerCadena(efectos, { canal }))
  contra: 'bombo',                          // el que se tapa (suena igual)
  efecto: { tipo: 'filtro', modo: 'peaking', frecuencia: 100, realce: 0, q: 1.3 },
  perillas: ['frecuencia', 'realce'],
  rango: { frecuencia: [40, 400], realce: [-12, 6] },   // opcional: el recorrido de las perillas y del arrastre
  objetivo: {
    instruccion: '…',
    meta: { frecuencia: [80, 140], realce: [-6, -3] },          // 1 s sonando dentro = listo
    pasado: { clave: 'realce', menor: -7, texto: '…' },          // o { clave: 'frecuencia', mayor: 90 }: aviso en oro
    tituloBien: '¡Se oyen los dos!', mensaje: '…',
  },
}
```

El espectro usa la **huella** de cada sonido (`SONIDOS_MEZCLA` de `theory/frecuencias.js`) movida por la curva real del EQ;
el solape (`solape`) se calcula de ahí. Mientras suena, encima va una línea fina con el espectro de verdad (`espectro` de
`audio/canales.js`). En un sonido, un filtro con `dinamico: { canal: 'bombo', rango: -9 }` = **EQ dinámico** (baja con ese canal).

## Crear un tipo de paso nuevo

1. Crea el componente en `src/components/exercises/`. Recibe
   `{ paso, leccionId, setAccion, siguiente, completar }`.
2. Usa `setAccion({ label, onClick, disabled, ayuda, feedback, avanza })` para controlar el
   botón grande de abajo (`feedback: { tipo: 'bien' | 'mal', titulo, texto }`).
   **Solo dos palabras**: `label` es «Comprobar» o «Continuar» (también en la última ronda y en el último paso; la
   tercera palabra del botón, «Atrás», solo sale con el gesto).
   **`avanza: true`** cuando ese botón pasa al paso siguiente (el paso ya está resuelto): así el gesto del botón
   deja avanzar sin modo administrador. Si no usa `setAccion`, se muestra «Continuar» (y el paso cuenta como resuelto).
3. Llama a `completar({ aciertos, total })` si el paso puntúa, y `siguiente()` para avanzar.
4. Regístralo en el objeto `PASOS` de `src/pages/Leccion.jsx`.

## Ondas (P3.1, Producción 3)

Cuentas en `theory/ondas.js`, sonido en `audio/ondas.js`. Una onda es `{ forma: 'seno' | 'triangulo' | 'cuadrada' | 'sierra' | 'pulso' |
'blanco' | 'rosa', ancho }` o `{ barras: [16 amplitudes] }`; todas suenan con la misma energía.

- **Sonido con `onda`**: `{ notas: ['A3'], onda: { forma: 'sierra' } }`; con `receta: true` salen también sus 16 barras. En un groove, cada
  evento lleva `inst: 'onda'` y su `onda`. Atajos: `notaOnda`, `dosOndas`, `lineaOnda` (con `beat: true`, sobre un beat).
- `ronda.onda` en `elegir` (y en el banco): la onda y su receta, chicas, en la tarjeta de la respuesta.
- Paso `texto` con **`notaOForma: true`** (L21) y con **`armonicos: 'sierra'`** (L18 con la receta de esa onda, sin Drive).
- Paso **`armar`** (S18): `objetivo: { tipo: 'explorar', instruccion, zonas: [{ nombre, desde, hasta }], tituloBien, mensaje }` (zonas por
  `brillo`: 1 = solo la nota, sierra ≈ 4,7) o `{ tipo: 'meta', rondas: [{ de, a, instruccion, avisos: { falla: [título, texto] },
  tituloBien, explicacion, soloImpares }] }`. Fallas (`fallaOnda`): `nota`, `pares`, y hacia la cuadrada `vacia` y `chueca`; hacia el
  triángulo `fuerte` y `seno`.
- Paso **`ancho`** (S3 / S7): la perilla Ancho de un pulso. `{ tipo: 'explorar', zonas (0,05–0,5) }` o `{ tipo: 'igualar', instruccion,
  rondas: [{ valor, inicial, explicacion, pista }] }`.

## Osciladores juntos (P3.2)

Cuentas en `theory/capas.js`. Una `onda` también puede ser `{ capas: [{ forma, nivel, octava, semis, cents, voces, sep, lado }], crudo }`:
`voces` 1 · 2 · 3 · 5 · 7, `sep` = cents entre las orillas, `lado` 0–1 = abiertas a izquierda y derecha. Todo suena con la misma energía que
una onda sola, salvo con `crudo`. Atajos: `con(capa)` (una sierra más otra) y `unisono(voces, sep, extra)`. Sirve en `notaOnda`, `lineaOnda`
y `ronda.onda` (la respuesta dibuja las voces).

- Paso `texto` con **`encimadas: true`** (L22).
- Paso **`capas`** (S19): `objetivo: { tipo: 'explorar', instruccion, capas, zonas: [{ nombre, suena: 'piso' | 'brillo' | 'lleno' }],
  tituloBien, mensaje }` o `{ tipo: 'arreglar', instruccion, linea, capas: [arriba, abajo], solucion: [voces, voces], avisos: { late, solo },
  tituloBien, tituloMal, explicacion }`.
- Paso **`separa`** (S20 / S7): `{ tipo: 'explorar', elegir, instruccion, zonas: [{ nombre, una | desde, hasta, voces }], … }`,
  `{ tipo: 'afinar', instruccion, rondas: [{ nota, de, rango, explicacion, pista }] }` (0 = afinada) o
  `{ tipo: 'igualar', voces, instruccion, rondas: [{ valor, inicial, explicacion, pista }] }`.

## El filtro del sinte (P3.3)

Cuentas en `theory/filtro.js`; sonido en `audio/filtro.js`. Cualquier `onda` puede llevar `filtro: { tipo: 'bajos' | 'altos' | 'banda' | 'hueco',
corte (Hz), reso (0–1), pend: 12 | 24, sigue (0–2: cuánto sube el corte con la nota; 1 = igual que ella), igual }`. `igual: true` = suena con la
misma energía que sin filtro (un número = esa parte de la energía); sin él, el volumen cambia de verdad, con tope. Atajo: `filtrada(filtro, forma)`
(sierra e `igual`). Sirve en `notaOnda`, `lineaOnda` y `ronda.onda` (la respuesta dibuja la curva y los armónicos). Un evento con
`onda: { …, canal: 'acordes' }` va a ese canal. **Ojo:** un pasa-altos con `igual` deja picos muy altos; medir que no pase de 1.

- Paso `texto` con **`quita: true`** (L23), y tarjetas de `curvas.lista` con **`sonido`** propio (una onda con su filtro).
- Paso **`punto`** (S21; `igualar` = S7), `objetivo`:
  - `{ tipo: 'explorar', instruccion, filtro, ambos, pendientes, zonas: [{ nombre, corte: [de, a], reso: [de, a], pend }], tituloBien, mensaje }`
    (`ambos` = también la resonancia; `pendientes` = botones 12 y 24 dB)
  - `{ tipo: 'atrapar', instruccion, nota, filtro, rango: [Hz, Hz], cuantos, tituloBien, mensaje }`
  - `{ tipo: 'igualar', instruccion, ambos, rondas: [{ corte, reso, inicial: { corte, reso }, explicacion }] }`
  - `{ tipo: 'sigue', instruccion, filtro, linea, avisos: { apaga, grita }, tituloBien, tituloMal, explicacion }`
  - `{ tipo: 'sitio', instruccion, inicial, solucion, avisos: { tapa, perdido }, tituloBien, tituloMal, explicacion }`

## La envolvente (P3.4)

Cuentas en `theory/envolvente.js`; sonido en `audio/ondas.js`. Cualquier `onda` puede llevar `env: { a, d, s, r }` (segundos; `s` de 0 a 1):
la `duracion` del evento es lo que dura el dedo en la tecla y el release suena después. Atajos: `conEnv(env)` (la onda de la lección:
sierra con el filtro en 3 kHz), `loopEnv('acordes' | 'golpes' | 'linea' | 'rapida' | 'rebote' | 'bajo', onda, { beat, vueltas, etiqueta })` y
`notaEnv(env, { nota, duracion, etiqueta })`. `ronda.onda` con `env` dibuja la envolvente en la respuesta.

- `elegir` con **`dibujos: [onda, …]`**: cada opción es el dibujo de una onda; `opciones` son sus nombres, que salen al responder.
- Paso **`envolvente`** (S22; `dedo` = L24; `igualar` = S7), `objetivo`:
  - `{ tipo: 'dedo', instruccion, env, nota, corto, largo, tituloBien, mensaje }`
  - `{ tipo: 'explorar', instruccion, env, partes: ['a' | 'd' | 's' | 'r'], frase, clic, zonas: [{ nombre, a: [de, a], d, s, r }], tituloBien, mensaje }`
  - `{ tipo: 'igualar', instruccion, frase, rondas: [{ env, partes, inicial, explicacion }] }`
  - `{ tipo: 'arreglar', falla: 'llega' | 'enciman' | 'pluck', instruccion, env, partes, frase, beat, solucion, avisos, tituloBien, tituloMal, explicacion }`

## Lo que la envolvente mueve (P3.5)

Cuentas en `theory/mueve.js`. En una `onda`: `filtro.mueve: { a, d, s, r, cant }` (`cant` = octavas desde el corte, −5…5) y `caida: { semis, t }` (la
nota empieza más aguda y cae a su lugar; solo ondas simples, sin `capas`). Atajos: `conCamino(mueve, { vol, corte, reso, pend, sigue, igual })`,
`conCaida(caida, vol)`, `bombo(caida)` y `loopBombo(onda, { beat, vueltas, etiqueta })`; frases nuevas de `loopEnv`: `grave`, `larga` y `amanecer`.
`ronda.onda` con cualquiera de los dos dibuja su camino en la respuesta.

- Paso **`envolvente`** con **`objetivo.filtro: { corte, reso, vol }`** (S23; `dedo` = L25; `igualar` = S7): la envolvente mueve el corte. Las partes
  suman `cant` (la A, arriba y abajo) y `corte` (perilla; va en `env.corte`); las zonas, `cant`. En `dedo`, `partes: { a: 'Se abre', … }` = sus nombres.
  - `arreglar` con `falla: 'abierto' | 'amanece'`, o `'antes'` con `filtro.mueve` (el filtro ya está puesto y se arregla el **volumen**).
- Paso **`caida`** (S24), `objetivo`:
  - `{ tipo: 'explorar', instruccion, caida, zonas: [{ nombre, semis: [de, a], t: [de, a] }], tituloBien, mensaje }`
  - `{ tipo: 'arreglar', falla: 'bombo', instruccion, caida, solucion, avisos: { laser, clic, tono }, tituloBien, tituloMal, explicacion }`

## El LFO y la matriz (P3.6)

Cuentas en `theory/lfo.js`. En una `onda`: `lfo: { forma: 'seno' | 'triangulo' | 'sierra' | 'cuadrada', hz, filtro (octavas), altura (semitonos), volumen
(0–1), entra (s), porNota, ver: { tiempo, tiempos } }`; `ver` = los tiempos que enseña su dibujo. También `afina` (semitonos) y `nivel` (0–1). Atajos:
`conLfo(lfo, { vol, corte, reso, pend, sigue })` y `loopLfo(frase, onda, { vueltas, etiqueta })`, con `FRASES_LFO` (`quieta`, `dos`, `larga`, `beat`,
`canta`, `iguales`, `contar`) y `tiempoDe(frase)`.

- Paso **`lfo`**, `objetivo` (`sonido` = lo que no se mueve, como en `conLfo`):
  - `{ tipo: 'formas', instruccion, lfo, sonido, tituloBien, mensaje }` (L26)
  - `{ tipo: 'explorar', instruccion, lfo, sonido, frase, zonas: [{ nombre, hz: [de, a], cant: [de, a] }], tituloBien, mensaje }` (S25)
  - `{ tipo: 'arreglar', falla: 'pelea' | 'sirena', instruccion, lfo, sonido, frase, mover: ['hz' | 'cant'], perillas: ['hz' | 'cant' | 'entra'], tempo, solucion, avisos, tituloBien, tituloMal, explicacion }`
- Paso **`wobble`** (S26): `objetivo: { instruccion, rondas: [{ meta: [1, 1, 2, 4], explicacion }] }` (vueltas por tiempo: 1, 2, 3 o 4).
- Paso **`cables`** (S27), con cables como `'lfo-filtro'` (`CABLES`):
  - `{ tipo: 'explorar', instruccion, zonas: [{ nombre, cable }], tituloBien, mensaje }`
  - `{ tipo: 'arreglar', instruccion, comparar, notas: 'bajo' | 'acorde', vibra, rondas: [{ cables, meta, pista, explicacion }] }` (falta o sobra **uno**)

## La wavetable (P3.7)

Cuentas en `theory/tabla.js`. En una `onda`: `tabla: { hojas, pos, mueve: { a, d, s, r, cant } | null, saltos }` y, si la mueve un LFO, `lfo.tabla`.
`hojas` = `'basica' | 'pulso' | 'voz' | 'escalera'` o una lista de hojas (`HOJAS`: `seno`, `sierra`, `p12`, `A`, `h6`…); `pos` va de 0 a 1.
Atajos: `conTabla(hojas, pos, { mueve, saltos, vol, l })`, `conViaje(hojas, { de, a, t })` (una vez por nota), `conVaiven(hojas, { de, a, hz })`
(sin parar) y `loopTabla(frase, onda, { etiqueta })`, con `FRASES_TABLA` (`pluck`, `pad`, `notas`) y las de `FRASES_LFO`. Las vocales, en notas graves (La2).

- Paso **`tabla`**, `objetivo`:
  - `{ tipo: 'hojear', instruccion, hojas, pos, zonas: [{ nombre, pos: [de, a] }], tituloBien, mensaje }` (L27)
  - `{ tipo: 'saltos', instruccion, hojas, frase, tituloBien, mensaje }` (L27)
  - `{ tipo: 'explorar', instruccion, hojas, frase, viaje: { de, a, t }, zonas: [{ nombre, sube: [de, a] }], tituloBien, mensaje }` (S28)
  - `{ tipo: 'arreglar', falla: 'pluck' | 'pad', instruccion, hojas, frase, viaje: { de, a, t | hz }, solucion, avisos, tituloBien, tituloMal, explicacion }` (S28)
- Paso **`habla`** (S29): `objetivo: { instruccion, rondas: [{ meta: ['U', 'A', 'I', 'A'], explicacion }] }`.
- Paso **`hojas`** (S30): `{ tipo: 'ordenar', instruccion, hojas, meta, pista, tituloBien, tituloMal, explicacion }` o `{ tipo: 'armar', instruccion, hojas, cuantas, tituloBien, mensaje }`.

## La FM (P3.8)

Una `onda` con `fm` (`theory/fm.js`): `conFm(r, cant, { mueve, vol })` = una pareja (`r` = proporción, `cant` = cantidad 0–1); `conCaidaFm(r, { de, a, t }, vol)` = la cantidad que cae en cada nota; `conReceta({ cuerpo, golpe })` = dos parejas (`PIANO_FM`). Sonidos: `notaFm(onda, { nota, duracion, etiqueta })` y `loopFm(frase, onda)` (`nota`, `campana`, `piano`, `receta`).

```js
{ tipo: 'vibrato', objetivo: { instruccion, zonas: [{ nombre, hz: [de, a] }], tituloBien, mensaje } }                       // L28
{ tipo: 'fm', objetivo: { tipo: 'explorar', mover: ['cant'] | ['r'], punto: { r, cant }, zonas: [{ nombre, cant: [de, a] | r }], … } } // S31
{ tipo: 'fm', objetivo: { tipo: 'arreglar', falla: 'campana', punto, solucion, avisos: { organo, opaca, ruido }, … } }       // S31, puntúa
{ tipo: 'receta', objetivo: { tipo: 'explorar', zonas: [{ nombre, cuerpo: true, golpe: false }], … } }                      // S32
{ tipo: 'receta', objetivo: { tipo: 'adivinar', rondas: [{ meta: { cuerpo: 1, golpe: 14 }, titulo, explicacion }] } }        // S32, puntúa (golpe 0 = nada)
{ tipo: 'envolvente', objetivo: { fm: { r, cant, vol }, env: { a, d, s, r, cant }, falla: 'martillo', … } }                 // S23: mueve la cantidad
```

## El 808 (P3.9)

Todo en `theory/ocho.js`. Un 808 son cuatro números, `{ semis, t, cola, sucio }`: cuánto cae (semitonos), en cuánto (s), lo que dura (s) y la suciedad (0–1). `con808(ocho, otra)` lo vuelve una `onda`; `nota808Sola(onda, { etiqueta, duracion })` y `loop808('trap' | 'lento' | 'encima', onda, { bombo, vueltas, etiqueta })` lo hacen sonar; `cuatroGolpes(ocho, fases, etiqueta)` = cuatro notas que arrancan en puntos distintos de la onda. En una `onda`: `sucio` (0–1, después del volumen; con `sucioAntes: true`, antes), `fase` (0–1 de vuelta) y `desliza: { seg, notas, dura }` (glide). La caída, la suciedad y el glide valen en cualquier onda (también con capas, tabla o FM); `fase` y `sucioAntes`, solo en una simple. En una frase, `glide` (segundos) en la onda y `liga: [[nota, segundos]…]` en el evento.

```js
{ tipo: 'taller', objetivo: { tipo: 'explorar', sonido, frase, piezas: true, zonas: [{ nombre, sin: 'golpe' | 'cola' | 'sucio' }], … } }     // S33
{ tipo: 'taller', objetivo: { tipo: 'explorar', mover: ['golpe' | 'cola' | 'sucio'], bombo: true, bocina: true, zonas: [{ nombre, bombo, semis: [de, a], sucio: [de, a] }], … } }
{ tipo: 'taller', objetivo: { tipo: 'arreglar', falla: 'alcanza' | 'tapa', sonido, solucion, frase, mover, marca, avisos, … } }              // puntúa
{ tipo: 'taller', objetivo: { tipo: 'igualar', frase, rondas: [{ sonido, inicial, explicacion }] } }                                       // S7, puntúa
{ tipo: 'uniones', objetivo: { tipo: 'explorar', zonas: [{ nombre: 'Separadas' }, { nombre, glide }], … } }                              // S34
{ tipo: 'uniones', objetivo: { tipo: 'escribir', rondas: [{ meta: [0, 1, 1], explicacion }] } }                                            // puntúa (1 = ligada)
```

## El pad y el lead (P3.10)

Todo en `theory/duo.js`. Un pad es `{ a, r, corte, lados }` y `conPad(pad)` lo vuelve una `onda`; `conLead({ corte })` es la del lead. `loopPad`, `dosAcordes(ligadas, etiqueta)`, `loopCanto(frase, modos, { etiqueta })` y `loopDuo(ondaPad, ondasLead, { etiqueta })` los hacen sonar. Cómo se toca cada nota es un número: `0` recta, `1` se desliza desde la anterior, `2` tiembla, `3` las dos; `ondasCanto(notas, modos, lead)` da las ondas. En una `onda`: `lfo.tramos` (el temblor entra y sale por tramos de una nota ligada) y `dedo` (0–1: cuánto obedecen el temblor y el brillo a la altura del dedo, solo en notas sostenidas: `audio/dedo.js`).

```js
{ tipo: 'duo', objetivo: { tipo: 'papeles', instruccion, tituloBien, mensaje } }                                              // S35: Pad · Lead · Los dos
{ tipo: 'duo', objetivo: { tipo: 'explorar', pad: { a, r }, zonas: [{ nombre: 'Escalones' | 'Fundido' | 'Lodo' }], … } }      // nombres de `quePad`
{ tipo: 'duo', objetivo: { tipo: 'igualar', rondas: [{ pad: { a, r, corte }, inicial, explicacion }] } }                      // S7, puntúa
{ tipo: 'duo', objetivo: { tipo: 'frente', pad, lead, solucion: { pad, lead }, avisos: { fondoClaro, fondoMudo, frenteTapado }, … } } // puntúa
{ tipo: 'canto', objetivo: { tipo: 'explorar', zonas: [{ nombre, modo: 0 | 1 | 2 }], … } }                                    // S36
{ tipo: 'canto', objetivo: { tipo: 'escribir', rondas: [{ meta: [0, 1, 2, 1], explicacion }] } }                              // puntúa
{ tipo: 'canto', objetivo: { tipo: 'arreglar', modos, solucion, avisos: { cortas, largas }, … } }                             // puntúa
{ tipo: 'dedo', objetivo: { instruccion, zonas: [{ nombre, hace: 'recta' | 'sube' | 'liga' }], tituloBien, mensaje } }        // S37
{ tipo: 'capas', objetivo: { tipo: 'mezclar', capas: [{ nombre, detalle, forma | tabla, octava, nivel }], zonas: [{ nombre, con: [1, 2] }], … } } // S19, solo volúmenes
{ tipo: 'lfo', objetivo: { tipo: 'explorar', frase: 'pad', lento: { hz: [de, a], tiempos: 12, iman: [hz] }, … } }              // S25, vueltas más largas que el compás
```

## Samplear y cortar (P3.11)

Todo en `theory/samples.js`. Un **disco** es una grabación calculada (`disco('bateria' | 'acordes' | 'cancion' | 'dosCompases' | 'caja' | 'nota' | 'stabGrave' | 'stabAcorde' | 'stabAgudo')`; `ponerDisco(id, muestras)` suma uno de fuera) y un **pedazo**, un tramo `{ de, a }` en segundos. Los sonidos van en cualquier `sonidos`:

```js
{ bufer: { id: 'corte', disco, de, a, pasos: [0, 4, 8, 12], beat, pulso, sale: 0 }, etiqueta }   // un pedazo sobre un pulso o un beat; `sale: 0` = sin fundido (truena)
{ bufer: { id: 'separados', disco, cortes }, etiqueta }                                          // los pedazos uno por uno, con aire
{ bufer: { id: 'orden', disco, cortes, orden: [0, null, …], encima, beat, paso }, etiqueta }     // en otro orden; cada uno calla al anterior, salvo con `encima`
```

`corteCon('limpio' | 'tarde' | 'mocho' | 'truena', disco)` da un corte bueno o malo; en una ronda, `onda: { corte: { ...corteCon(falla), falla } }` lo dibuja en la respuesta.

```js
{ tipo: 'sample', objetivo: { tipo: 'tocar', instruccion, zonas: [{ nombre }], tituloBien, mensaje } }                       // S38: una zona por parte de `PARTES_CANCION`
{ tipo: 'sample', objetivo: { tipo: 'inicio', de, zonas: [{ nombre, es: 'tarde' | 'justo' | 'mocho' }], … } }
{ tipo: 'sample', objetivo: { tipo: 'vuelta', a, avisos: { corto, largo }, tituloBien, tituloMal, explicacion } }            // puntúa
{ tipo: 'sample', objetivo: { tipo: 'sostener', zonas: [{ nombre, cruce: [de, a] }], … } }
{ tipo: 'cortes', objetivo: { tipo: 'explorar', zonas: [{ nombre, es: 'juntos' | 'uno' | 'demas' }], … } }                   // S39
{ tipo: 'cortes', objetivo: { tipo: 'poner', faltan: [golpe], sobra: [segundo], avisos: { faltan, sobran }, … } }            // puntúa
{ tipo: 'pedazos', objetivo: { tipo: 'callar', orden, … } }                                                                 // S40
{ tipo: 'pedazos', objetivo: { tipo: 'escribir', rondas: [{ meta: [0, 3, 0, 1], explicacion }] } }                           // puntúa
{ tipo: 'pedazos', objetivo: { tipo: 'libre', … } }
```

## Afinar, estirar y encimar (P3.12)

`theory/afinar.js`. Discos nuevos: `voz`, `vozAlta` (la misma boca, `ARDILLA` semitonos arriba), `loop`, `frase0…2`, `notaRe`, `bajoSol`. Sonidos (`{ bufer: { id, … } }`):

```js
{ id: 'cambio', disco, semis: -2, bpm: 100 }                  // otra nota y otro tempo (90 = el suyo); en cinta, bpm = enCinta(semis)
{ id: 'cambio', …, beat: 100, tono: -2 }                      // sobre un beat a ese tempo, con su bajo `tono` semitonos arriba de La
{ id: 'antes', disco, semis, bpm }                            // el original y luego el cambiado
{ id: 'porPedazos', disco, cortes, bpm }                      // más lento sin estirar: los pedazos se separan
{ id: 'capas', capas: [{ que: 'a' | 'b' | 'golpe' | 'cuerpo' | 'aire', ms, voltea }], pasos, con }

{ tipo: 'afinar', objetivo: { tipo: 'explorar', modo: 'cinta' | 'estirar', disco, zonas: [{ nombre, es }], … } }              // S41: `es` = clave de DONDE
{ tipo: 'afinar', objetivo: { tipo: 'llegar', modo, elige, alto, disco, meta: { semis, bpm }, avisos: { lejos, nota, tempo, ambos }, … } } // PUNTÚA
{ tipo: 'notaDe', objetivo: { instruccion, rondas: [{ disco, nota, octava, explicacion }] } }                               // P10, PUNTÚA
{ tipo: 'teclado', objetivo: { disco, suya, octavas: [[octava, nombre]], zonas: [{ nombre, lejos: [de, a] }], … } }           // S37 con un sample
{ tipo: 'encimar', objetivo: { tipo: 'prender', zonas: [{ nombre, capas }], … } }                                          // S42
{ tipo: 'encimar', objetivo: { tipo: 'correr', zonas: [{ nombre, es: 'suman' | 'estorban' | 'borran' }], … } }
{ tipo: 'encimar', objetivo: { tipo: 'sumar', inicial: { ms, voltea }, avisos: { mover, doble, voltear }, … } }             // PUNTÚA
{ tipo: 'texto', granos: true }                                                                                            // L29
{ tipo: 'siente', …, historia: { genero, texto } }                                                                         // botón a la ficha de un género
onda: { cambio: { semis, bpm } }                                                                                           // en una respuesta: el mapa con sus dos puntos
```

## De la idea al preset (P3.13)

`theory/preset.js` (las cartas) y `theory/macro.js` (la perilla y el espacio). Un sonido se escribe en cuatro palabras, siempre en este orden: `cartas('campana golpe claro quieto')` = onda (`sierra | cuadrada | campana`), forma (`golpe | sostiene | lento`), brillo (`oscuro | medio | claro`) y mueve (`quieto | tiembla | late`).

```js
frasePreset(frase, ondaDe(cartas), { etiqueta, beat, efectos })       // frase: melodia | grave | aguda | acordes | acordesGraves | rapida | pulso
oirSonido(sonidoDe(cartas, { espacio: { reverb, eco } }), frase)      // con su reverb y su eco (0–1)

{ tipo: 'retrato', objetivo: { tipo: 'explorar', cartas, tituloBien, mensaje } }                                             // S43
{ tipo: 'retrato', objetivo: { tipo: 'armar', una, rondas: [{ idea, meta, empieza, explicacion }] } }                        // PUNTÚA
{ tipo: 'macro', objetivo: { tipo: 'explorar', rieles: SUBE, … } }                                                          // S44: rieles([de, a] brillo, reverb, suciedad)
{ tipo: 'macro', objetivo: { tipo: 'contar', rieles, solucion, avisos: { brillo, reverb, sucio }, … } }                      // PUNTÚA
{ tipo: 'preset', objetivo: { ideas, cartas, tituloBien, mensaje, sinGuardar: [titulo, texto] } }                           // guarda un sonido en el Sintetizador
onda: { partes: { que, antes, despues } }                                                                                   // en una respuesta: las dos cartas
```

## Balance y paneo (P4.1)

`theory/mezcla.js`. Una mezcla es `{ canal: [x, y] }`: x de lado a lado (−1 … 1), y de lejos a cerca (0 … 1; de punta a punta, 30 dB). `enSitio(cambios)` = los seis sonidos en su sitio (bombo, 808, caja, melodia, acordes, hats) con lo que se cambie.

```js
loopMezcla(mezcla, { etiqueta, vueltas, bajito, bocina })              // el beat con esa mezcla; sin un canal, ese sonido no suena
loopMezcla(mezcla, { despues })                                        // un compás así y el siguiente con la otra
mezcla: { caja: { db, lado } }, mezclaDespues, cambio                  // en cualquier sonido: volumen y lado por canal

{ tipo: 'escenario', objetivo: { tipo: 'explorar', instruccion, mezcla, zonas: [{ nombre, id, x: [de, a], y: [de, a] }], audifonos?, tituloBien, mensaje } }   // S45
{ tipo: 'escenario', objetivo: { tipo: 'construir', orden, entra, tituloBien, mensaje } }
{ tipo: 'escenario', objetivo: { tipo: 'arreglar', instruccion, rondas: [{ idea, desde, abrir, bien, explicacion }] } }              // PUNTÚA; no hay una sola respuesta
{ tipo: 'escenario', objetivo: { tipo: 'donde', instruccion, sinAudifonos, rondas: [{ mueve, meta, desde, explicacion }] } }         // PUNTÚA
{ tipo: 'escenario', objetivo: { tipo: 'libre', instruccion, mezcla, tituloBien, mensaje } }
mezcla: { antes, ahora }                                               // en una respuesta: el escenario en chiquito con lo que se movió
```

## Buses y envíos (P4.2)

`theory/buses.js`. Un mapa es `mapa({ sale, sube, buses, manda, antes, cuarto, eco })`: a dónde va cada sonido (`DIRECTO`, `EN_GRUPOS`), lo que mueve su fader (dB), los faders de los buses (−40 = nada), la copia que va a la reverb, si sale antes del fader y a dónde regresa la reverb.

```js
loopMapa(m, { despues, cual, corta, efectos, etiqueta })                // el beat por ese mapa; `corta` = un compás y se calla; efectos: { bateria: [...] }

{ tipo: 'mapa', objetivo: { tipo: 'explorar', instruccion, ayuda, mapa, zonas: [{ nombre, bateria: [de, a], musica: [de, a], alCuarto }], tituloBien, mensaje } }   // S46
{ tipo: 'mapa', objetivo: { tipo: 'arreglar', rondas: [{ idea, desde, meta: { sale, cuarto, faders }, textos, quien, bien, explicacion }] } }   // PUNTÚA
{ tipo: 'mapa', objetivo: { tipo: 'libre', instruccion, mapa, tituloBien, mensaje } }
{ tipo: 'fader', objetivo: { rondas: [{ id, antes, manda, explicacion }] } }                                                     // S47: PUNTÚA, un solo intento
{ tipo: 'efecto', fuente: loopMapa(mapa()), canal: 'bateria', … }                                                                // el efecto, en un bus
mezcla: { envio: { id, antes } }                                                                                                 // en una respuesta: de dónde salió la copia
fichas: [{ nombre, caja: ['bajos', 'bateria'] }]                                                                                 // clasificar: vale en varias
```

## La batería por dentro (P4.3)

`theory/kit.js`. Un kit es `{ bombo: { golpe, cola, semis?, cuerpo? }, caja, hats }`: cuánto pega el principio (0 … 1), cuánto dura (s), el tono y el volumen de lo que no es golpe. `kit({ caja })` = el bueno (`BIEN`) con ese cambio. Un evento con `inst: 'golpe'` y su `forma` lo toca `audio/golpes.js`; los golpes sin forma suenan como siempre.

```js
loopKit(k, { bpm, cual, despues, mapa, despuesMapa, efectos, etiqueta })                                    // el beat con esa batería; `despues` = el kit del segundo compás
bomboY808({ cola, semis }, etiqueta)                                                                        // un bombo contra una nota larga del 808 (EN_LA = afinado)

{ tipo: 'golpes', objetivo: { tipo: 'explorar', instruccion, kit, zonas: [{ nombre, id, golpe: [de, a], cola: [de, a] }], tituloBien, mensaje } }   // S48
{ tipo: 'golpes', objetivo: { tipo: 'arreglar', rondas: [{ idea, bpm, desde, sol, quien, bien, explicacion }] } }   // PUNTÚA
{ tipo: 'golpes', objetivo: { tipo: 'igualar', instruccion, rondas: [{ id, desde, meta, explicacion }] } }          // PUNTÚA
{ tipo: 'golpes', objetivo: { tipo: 'libre', instruccion, kit, sube: { bombo, caja, hats }, tituloBien, mensaje } }
{ tipo: 'solo', objetivo: { rondas: [{ id, buena, idea, notas: [A, B], explicacion }] } }                           // S49: PUNTÚA, un solo intento; las versiones, en VERSIONES_SOLO
mezcla: { kit: { id, antes, ahora } }                                                                      // en una respuesta: el golpe como estaba (punteado) y como sonó
```

## La cadena de voz (P4.4)

`theory/voz.js`. Una toma es `{ notas?, gan?, luego?, real?, tau?, soplo?, orden?, cuanto?, doble?, solo?, corre? }`: la misma frase (`FRASE`, 12 sílabas en dos compases a 92) con la nota y el volumen (dB) de cada sílaba, el aire de la «p», lo que tarda el afinador (`tau` en segundos; `null` = sin él; `real` = con el temblor de una persona) y sus efectos en orden (`CADENA`), con cuánto de cada uno (0 … 1). `conCadena(orden, cuanto)` y `TERMINADA` son las de la lección. `loopVoz(toma, { despues, beat, mapa, voces, escena, efectos })` la hace sonar con su beat; con `despues`, un compás de cada una. Suena con eventos `inst: 'toma'` (`audio/toma.js`), un paso a la vez: lo que se mueve se oye en el siguiente.

```js
{ tipo: 'silabas', objetivo: { tipo: 'volumen' | 'nota', rondas: [{ idea, desde: [12], sol: [12], quien: [sílabas], bien, explicacion }] } } // S51: PUNTÚA
{ tipo: 'silabas', objetivo: { tipo: 'velocidad', instruccion, zonas: [{ nombre, de, a }], tituloBien, mensaje } }
{ tipo: 'cadena', objetivo: { tipo: 'prender', instruccion, voz, tituloBien, mensaje } }                                                     // S50
{ tipo: 'cadena', objetivo: { tipo: 'ordenar', rondas: [{ idea, que: 'soplo' | 'eses' | 'pausa', desde: [ids], bien, explicacion }] } }      // PUNTÚA: vale todo orden sin fallas (se mide lo que suena)
{ tipo: 'cadena', objetivo: { tipo: 'libre', instruccion, orden, tituloBien, mensaje } }
```

También: `mezcla: { voz: { antes, ahora } }` dibuja dos tomas en la respuesta; en `escenario` › `construir`, `voces: VOCES` pone voces en vez del beat; en `respira`, `llave: 'voz'` y `piso` (dB que caben en el dibujo) hacen que mande la voz.

## Estéreo y mono (P4.5)

`theory/ancho.js`. Un sonido abierto es `{ que: 'pad' | 'melodia' | 'acordes' | 'bajo', manera: 'tarde' | 'tomas' | 'reves', w }`: qué suena, cómo se abre (una copia 11 ms tarde, dos tomas distintas, un lado volteado) y cuánto (0 … 1). `medir(x)` dice qué tan abierto queda y cuánto pierde en una bocina; `fallaAncho(x)` da `'pierde' | 'hueco' | 'cerrado' | null`. Una mezcla por zonas es `{ graves, medios, agudos }` (0 … 1) y `fallaZonas(partes, pide)` la juzga.

```js
{ tipo: 'bocinas', objetivo: { tipo: 'nube', instruccion, x, zonas: [{ nombre, w: [de, a] }], tituloBien, mensaje } }          // S52
{ tipo: 'bocinas', objetivo: { tipo: 'maneras', instruccion, x, tituloBien, mensaje } }
{ tipo: 'bocinas', objetivo: { tipo: 'abrir', rondas: [{ idea, x, bien, explicacion }] } }                                     // PUNTÚA: vale todo lo que quede abierto y entero
{ tipo: 'zonas', objetivo: { tipo: 'arreglar', rondas: [{ idea, desde: [zonas], pide, sol: [zonas], quien, bien, explicacion }] } } // S53: PUNTÚA. Una parte, o dos (verso y coro). quien: '0-graves'
{ tipo: 'zonas', objetivo: { tipo: 'libre', instruccion, partes: [zonas], tituloBien, mensaje } }
```

`pide`: `{ abierta: true }` (que no quede cerrada) o `{ contraste: 0.6 }` (el verso, cuando mucho a 0,6 del coro).

También: en `elegir`, `audifonos: ['título', 'texto']` pone el botón «No traigo audífonos» (con él, el paso se salta sin contar); `sonidos: [{ bufer: { id: 'abierto' | 'zonas' | 'junta', … } }]` son sonidos calculados de dos lados (un `Float32Array` con `.derecha`); `mezcla: { queda: [falla, dif] }` dibuja en la respuesta lo que queda de cada sonido; y `dibujos: [{ tramos: [ancho] }]`, el ancho compás por compás.

## Referencias y escucha (P4.6)

`theory/referencias.js`. Una mezcla es `x = { cancion: 'tuya' | 'otra' | 'tercera', off: { papel: dB }, limpio, parte: 'intro' | 'verso' | 'coro', vol, lugar }`; los papeles son `grave` (bombo y 808), `caja`, `hats`, `acordes` y `melodia`. Todas salen **igual de fuertes** (salvo `vol`). `barrasDe(x)` = sus 30 barras; `lejos(barras, ref)` = cuánto se separa cada una de las cinco zonas; `fallaBalance` da `{ z, sobra }` si alguna pasa de 2,5 dB. `LUGARES`: audífonos, celular, coche y bajito.

```js
{ tipo: 'alLado', objetivo: { tipo: 'volumen', rondas: [{ idea, desde: 7, bien, explicacion }] } }                      // S54: PUNTÚA. `desde` = cuánto llega arriba la referencia
{ tipo: 'alLado', objetivo: { tipo: 'balance', rondas: [{ idea, desde: { acordes: 11, hats: -5 }, bien, explicacion }] } } // PUNTÚA: vale todo lo que quede cerca
{ tipo: 'alLado', objetivo: { tipo: 'rango', instruccion, tituloBien, mensaje } }
{ tipo: 'lugares', objetivo: { tipo: 'explorar', instruccion, tituloBien, mensaje } }                                   // S55
{ tipo: 'lugares', objetivo: { tipo: 'juzgar', rondas: [{ idea, donde: 'coche', x, ref, es: 'mezcla' | 'lugar', quien: 'graves', explicacion }] } } // PUNTÚA, un intento
{ tipo: 'lugares', objetivo: { tipo: 'lista', instruccion, x, marcas: [{ id, nombre }], repite, sueltas } }
```

También: `suena(x, etiqueta)` es un sonido para `elegir`, `siente` o `texto`; con una lista (`suena([REF, TUYA])`), un compás de cada una. `mezcla: { balance: x }` dibuja en la respuesta cuánto se separó de la referencia.

## El máster y los LUFS (P4.7)

`theory/master.js`. Un máster es la mezcla `{ caja, desde, solo: ['grave'], limpio, parte: 'verso', cancion: true, callado: 3 }` y lo que se le hace: `empuje` (dB contra el muro), `orden` (la cadena: `eq`, `pega`, `muro`, `medidor`) o un error (`truena`, `respira`, `apaga`). Su volumen al sonar: `a` (LUFS), `alla: true` (como en la plataforma), `hasta` (su pico) o `llena` (su energía). `medidas(x)` = `{ lufs, pico, baja, mide }`; `mueve(medidas)` = lo que le hace la plataforma.

```js
{ tipo: 'muro', objetivo: { tipo: 'explorar', instruccion, zonas: [{ nombre: 'Crece', baja: [2, 6] }], tituloBien, mensaje } }            // S56; `baja` = dB aplastados
{ tipo: 'muro', objetivo: { tipo: 'zona', rondas: [{ idea, x, empuje, controles: ['empuje', 'caja'], sol: { empuje, caja }, bien, explicacion }] } } // PUNTÚA: de −12 a −9 LUFS sin aplastar más de 8 dB
{ tipo: 'muro', objetivo: { tipo: 'libre', instruccion, tituloBien } }
{ tipo: 'masters', objetivo: { rondas: [{ idea, m: [x, x], es: 0 | 1 | 2, pista, explicacion }] } }                                    // S57: PUNTÚA; 2 = empatan
{ tipo: 'cadena', objetivo: { tipo: 'master', rondas: [{ idea, desde: ['muro', 'eq', 'pega'], bien, explicacion }] } }                  // S50 con las piezas del máster: PUNTÚA
{ tipo: 'texto', relojes: true }   // L30: los LUFS de ahora, de tres segundos y de toda la canción
{ tipo: 'texto', puntos: true }    // L31: el pico real
```

También: `oye(x, etiqueta)` es un sonido; con una lista (`oye([MEZCLA, conDano('golpe')])`), un compás de cada uno. `mezcla: { master: [x, x] }` dibuja en la respuesta sus dos ondas con sus LUFS.

## Exportar y publicar (P4.8)

`theory/archivo.js`. Un archivo es `{ kbps, copias, desde }`: `{}` = el WAV; `copias: 5` = una copia de una copia de…; `desde: 64` = hecho desde otro de 64 kbps; `tiro: true` = solo lo que se tiró.

```js
{ tipo: 'copia', objetivo: { rondas: [{ que: 'baja' | 'sube' | 'otra', idea, desde: kbps, bien, explicacion }] } }   // S58: `baja` PUNTÚA (de 160 a 192 kbps); las otras, no
{ tipo: 'sample', objetivo: { tipo: 'bordes', rondas: [{ idea, disco: 'cierre' | 'tarde', que: 'final' | 'inicio', desde, sol, avisos: { corto, largo } | { tarde, mocho }, bien, explicacion }] } } // S38: PUNTÚA
{ tipo: 'ficha', objetivo: { tipo: 'frenar', rondas: [{ es: 'archivo' | 'hizo' | 'samples' | 'sale', ficha: { campo: texto }, queda, suena: { kbps }, pista, explicacion }] } } // S59: PUNTÚA
{ tipo: 'ficha', objetivo: { tipo: 'libre', instruccion, tituloBien, mensaje } }   // se guarda en el dispositivo
{ tipo: 'cadena', objetivo: { tipo: 'lanzar', rondas: [{ idea, desde: ['subir', 'exportar', …], bien, explicacion }] } }   // S50 con los pasos para publicar (theory/lanzar.js): PUNTÚA
{ tipo: 'texto', escalones: true }   // L32: pocos bits, con dither y sin él
```

También: `archivo(x, etiqueta)` y `elArchivo('chico' | 'lado' | 'falta' | 'cortado' | 'bien', dif)` (el máster y luego su archivo) son sonidos; `mezcla: { archivo: { que, dif } }` dibuja en la respuesta lo que perdió; `dibujos: [{ portada: 'clara' | 'apretada' | 'palida' | 'pixeles' | 'acostada' }]`, portadas en chiquito.

## Forma de canción (P5.1)

Las partes se escriben con una letra: `I` intro, `V` verso, `R` precoro, `C` coro, `P` puente, `F` final (y `N`, coro sin batería, solo en `tramo`). Hay dos canciones: `'A'` (cada parte suena distinta) y `'B'` (avisa la melodía). Un mapa es `'IVCVCPCF'` (cuatro compases cada una) o, en `tuMapa`, `[['I', 1], ['V', 4], …]` en bloques de cuatro compases.

```js
{ tipo: 'partes', objetivo: { tipo: 'explorar', instruccion, cancion, es: 'IVCVCPCF', filas: 'CPVIF', tituloBien, mensaje } }   // S60: recorrerlo (`filas` = de arriba abajo)
{ tipo: 'partes', objetivo: { tipo: 'oido', rondas: [{ idea, cancion, es, filas, dada: 0, pista, bien, explicacion }] } }        // S60: PUNTÚA (`dada` = el lugar que ya viene puesto)
{ tipo: 'tuMapa', objetivo: { tipo: 'arreglar', rondas: [{ idea, pide: 'llega' | 'vuelve', desde: mapa, sol: mapa, bien, explicacion }] } } // S61: PUNTÚA (cualquier mapa que cumpla)
{ tipo: 'tuMapa', objetivo: { tipo: 'libre', instruccion, desde, tituloBien, mensaje } }   // de 2 a 3 min; se guarda en el dispositivo
{ tipo: 'texto', mapas: [{ nombre, texto, mapa: 'VCVCPC', cancion, compases: 2, igual }] }   // formas que suenan con su silueta
```

`tramo([['V', 4], ['C', 2]], { cancion, dif, igual, corta }, etiqueta)` es un sonido: partes con sus **compases** (`igual` = el verso no cambia de letra; `corta` = se corta de golpe). Un lado de `siente` acepta `mapa: { mapa: 'IVRC', cancion, igual }` en lugar de `sonido`; una pareja de `emparejar`, `silueta: 'VVCVVC'`; y una respuesta, `mezcla: { silueta }`.

## El arco emocional (P5.2)

Una parte puede llevar **altura** (1–5, cuánta energía) y **hueco** (tiempos de silencio al final): en `tramo` y en los mapas de sonido, `[parte, compases, altura, hueco]`. En lugar de la altura puede ir una sola cosa cambiada: `'base'`, `'cosas'`, `'notas'`, `'agudo'`, `'brillo'` o `'fuerte'`. Una letra más: `T`, un redoble bajito.

Un arco es una cifra por parte (`'13513515'`), sobre `Verso Pre Coro Verso Pre Coro Puente Coro` (`theory/arco.js`; los cuatro con nombre, en `ARCOS`).

```js
{ tipo: 'arco', objetivo: { tipo: 'explorar', instruccion, desde: '33333333', tituloBien, mensaje } }          // S62: dibujar mientras suena
{ tipo: 'arco', objetivo: { tipo: 'oido', rondas: [{ idea, altos, bien, explicacion }] } }                     // S62: PUNTÚA (una altura de diferencia se perdona)
{ tipo: 'arco', objetivo: { tipo: 'arreglar', rondas: [{ idea, desde, sol, bien, explicacion }] } }             // S62: PUNTÚA (vale cualquiera donde el último coro sea la única cima y llegue con salto)
{ tipo: 'arco', objetivo: { tipo: 'libre', instruccion, desde: mapa, tituloBien, mensaje } }                    // sobre tu mapa de la P5.1; se guarda en el dispositivo
{ tipo: 'salto', objetivo: { tipo: 'explorar', instruccion, tituloBien, mensaje } }                             // S63
{ tipo: 'salto', objetivo: { tipo: 'oido', rondas: [{ idea, meta: { alto: 2, hueco: 2 }, bien, explicacion }] } } // S63: PUNTÚA
{ tipo: 'texto', arcos: ['sube', 'olas', 'cima', 'baja'] }   // arcos que suenan con su línea
```

`tramo(…, { final: true })` toca cómo **termina** cada parte (sus últimos compases). Una pareja de `emparejar` acepta `arco: '123455'`; una opción del entrenador, `arco`; y una respuesta, `mezcla: { arco }`.

## Arreglo por capas (P5.3)

Los sonidos se escriben con una letra (`theory/arreglo.js`): `k` contesta, `m` melodía, `a` acordes, `b` bajo, `h` hats, `d` batería (`TODOS` = los seis). Una parte es la lista de los que tocan: `'mbd'`. En los sonidos valen además `O` (la melodía doblada), `A` (acordes abiertos), `H` (hats al doble) y el mismo piano con dos trabajos: `r` y `s` rellenan, `c` y `e` contestan.

```js
{ tipo: 'arreglo', objetivo: { tipo: 'explorar', instruccion, tituloBien, mensaje } }                                              // S64: cada uno solo y todos juntos
{ tipo: 'arreglo', objetivo: { tipo: 'oido', rondas: [{ idea, partes: 'IVCV', es: ['ah', 'mbd', TODOS, 'mabd'], dadas: [0, 2], pista, bien, explicacion }] } } // PUNTÚA
{ tipo: 'arreglo', objetivo: { tipo: 'arreglar', rondas: [{ idea, partes, desde: [...], pide: 'coro' | 'otro', sol: [...], bien, explicacion }] } }            // PUNTÚA: el coro, con dos sonidos más que lo de antes; 'otro', además, dos versos distintos
{ tipo: 'arreglo', objetivo: { tipo: 'libre', instruccion, desde: mapa, tituloBien, mensaje } }                                     // sobre tu mapa de la P5.1; se guarda en el dispositivo
{ tipo: 'hueco', objetivo: { rondas: [{ idea, que: 'frase' | 'acordes', oct, mov, soloLado, sol: { oct, mov }, pista, bien, explicacion }] } }                  // S65: PUNTÚA
```

`capas([['V', 2, 'mbd'], ['C', 2, TODOS]], { parejo, bajito: { id, v } }, etiqueta)` es un sonido (`parejo` = todas las partes igual de fuertes) y `conHueco([{ que, oct, mov }], etiqueta)`, otro (`theory/hueco.js`). Una respuesta acepta `mezcla: { capas: { quien: ['mbd', 'mabd'], cambia: 'a' } }`, y una ronda de `clasificar`, sus propias `cajas`.

## Sonido y emoción (P5.4)

Una frase (`theory/clima.js`) y seis cosas: `ajuste(tempo, modo, altura, brillo, toque, fuerza)`, cada una −1, 0 o 1 (`modo`: −1 menor, 1 mayor; `toque`: 1 = corto). `conClima(ajuste | [ajustes], { pasos, etiqueta })` es un sonido: la frase con cada ajuste, uno tras otro (`pasos` = corcheas de cada uno; 16 = dos compases). `cambiaUna('brillo', 1, { sube, modo })` da el antes y el después con una sola cosa distinta.

```js
{ tipo: 'clima', objetivo: { tipo: 'explorar', instruccion, dice: [una frase por esquina], tituloBien, mensaje } }     // S66: las cuatro esquinas (amenaza, fiesta, tristeza, ternura)
{ tipo: 'clima', objetivo: { tipo: 'oido', rondas: [{ idea, es: [x, y], bien, explicacion }] } }                       // S66: PUNTÚA (x = oscura o clara, y = quieta o agitada, de −1 a 1)
{ tipo: 'clima', objetivo: { tipo: 'palabra', instruccion, sonido, opciones, mensaje } }                               // lo que suena y lo que sientes; sin respuesta correcta
{ tipo: 'seis', objetivo: { tipo: 'llegar', rondas: [{ idea, reto: 'nostalgia', bien, explicacion }] } }              // S67: PUNTÚA (los retos, en RETOS; vale cualquiera que llegue)
{ tipo: 'seis', objetivo: { tipo: 'libre', instruccion, desde: ajuste(…), tituloBien, mensaje } }                      // tu palabra y tus seis; se guardan en el dispositivo
```

Una respuesta acepta `mezcla: { clima: enRaya('brillo', versiones) }`.

## Proyecto final (P5.5)

Canciones cortas y completas (`theory/proyecto.js`): `arma('IVCWCPCF')`, dos compases por letra ('V4' = cuatro). I intro · V verso casi solo · W con acordes · X con otra melodía que estorba · L ya con todo · C coro · K el coro que no agrega nada · P puente · F su último acorde. `arma('VK', 0.62)` se corta ahí de su última parte. `oir(cancion, { fuerza, sube }, etiqueta)` es un sonido; `fuerza` pone dos versiones igual de fuertes.

```js
{ tipo: 'notas', objetivo: { rondas: [{ idea, cancion, sana, desde: parte, fallas: [{ causa: 'tarda' | 'crece' | 'estorba' | 'termina', en: [partes donde vale], pin }], pista, bien, explicacion }] } }  // S68: PUNTÚA
{ tipo: 'hoja', objetivo: { tipo: 'explorar', frases: [...], tituloBien, mensaje } }                                   // S69: acaba al probar las cuatro
{ tipo: 'hoja', objetivo: { tipo: 'libre', instruccion, desde: mapa, ajuste, tituloBien, mensaje } }                   // la tuya; hacen falta tu frase y tu mapa
{ tipo: 'cadena', objetivo: { tipo: 'arreglos', rondas: [{ idea, desde: ['master', …], bien, explicacion }] } }        // S50 con qué se arregla primero: PUNTÚA
{ tipo: 'reto', minutos: 40, sesiones: [{ titulo, texto }], … }                                                        // un proyecto: cada sesión con su ✓; hecho al marcar todas
```

Un paso `siente` acepta `frase` (de qué trata, arriba) y una respuesta, `mezcla: { cancion: { cancion, marca: [partes en oro] } }`.

## La melodía sobre el acorde (M3.1)

`theory/sobreAcorde.js`: acordes `C`, `F`, `G`, `Am` y filas `g` = escalones desde Do4 (0) hasta Re5 (8). Un compás = 8 corcheas y un acorde. Una nota es `[p, d, g, mia]`: dónde empieza, cuánto dura, su fila y `1` si se mueve. `frase(['C', 'F'], notas, etiqueta)` y `larga('C', 3)` son sonidos.

```js
{ tipo: 'sobre', objetivo: { tipo: 'arreglar', rondas: [{ idea, pide: 'descansa' | 'une' | 'apoya', acordes, notas, sol: [filas de las que se mueven], pista, bien, explicacion }] } }  // R4: PUNTÚA
{ tipo: 'sobre', objetivo: { tipo: 'explorar', instruccion, acordes, desde: fila, tituloBien, mensaje } }   // una nota larga; acaba al descansar en cada acorde
{ tipo: 'sobre', objetivo: { tipo: 'libre', instruccion, acordes, notas, tituloBien, mensaje } }            // la tuya: progress/melodia.js
{ tipo: 'tocar', objetivo: { tipo: 'descansar', rondas: [{ acorde: 'C', nota: 'F4', bien, explicacion }] } } // P9 con una nota: PUNTÚA; vale la del acorde más cercana, o «Ya descansa»
{ tipo: 'texto', sobre: [{ nombre, texto, acordes, notas: notasDe([...]) }] }                                 // ejemplos que suenan
```

`mezcla: { sobre: { acorde: [0, 2, 4], notas: [[p, d, g]] } }` en una pregunta enseña la nota sobre su acorde en la respuesta (`acorde` = escalones de la tonalidad).

## El contorno (M3.2)

`theory/contorno.js`: una línea = ocho filas (0 = Do4 … 9 = Mi5), siempre con el mismo ritmo sobre C – F – C. `linea([0, 1, 2, 4, 5, 4, 2, 0])` es un sonido. Paso = una fila; salto = dos o más; salto grande = tres o más.

```js
{ tipo: 'linea', objetivo: { tipo: 'explorar', instruccion, tituloBien, mensaje } }                          // R5: acaba al oír una que sube, una que baja y una que va y vuelve
{ tipo: 'linea', objetivo: { tipo: 'oido', rondas: [{ idea, linea, bien, explicacion }] } }                   // PUNTÚA: cuenta si sube, baja o se queda, no la nota
{ tipo: 'linea', objetivo: { tipo: 'arreglar', rondas: [{ idea, pide: 'cima' | 'salta' | 'palabra', desde, sol, avisos, bien, explicacion, entre, rumbo, letra, palabra, fuerte }] } }  // PUNTÚA: vale cualquiera que cumpla
{ tipo: 'linea', objetivo: { tipo: 'libre', instruccion, acordes, tituloBien, mensaje } }                     // la tuya: progress/melodia.js (`leerLinea`)
{ tipo: 'elastico', objetivo: { tipo: 'explorar', forma: 'arco' | 'valle', desde, instruccion, tituloBien, mensaje } }   // R6
{ tipo: 'elastico', objetivo: { tipo: 'igualar', rondas: [{ idea, forma, desde, es, bien, explicacion }] } }   // PUNTÚA
{ tipo: 'texto', lineas: [{ nombre, texto, linea, marcas }] }                                                 // dibujos que suenan
```

`avisos` = un texto por falla: `cima` (`varias`, `final`, `lugar` con `entre`), `salta` (`falta`, `regresa`, `rumbo`), `palabra` (`varias`, `otra`, `acento`: un texto, o uno por sílaba). `linea` sirve en un lado de `siente` (`{ gs, marcas }`), en una pareja de `emparejar` (la lista) y en `mezcla: { linea: { gs, marcas } }` de una respuesta.

## Los motivos (M3.3)

`theory/motivo.js`: una idea = `[[p, d, e]]`: dónde empieza y cuánto dura (semicorcheas; un compás = 16) y su escalón de la escala mayor (0 = Do4; puede ser negativo). Se cambia por escalones: `mover`, `voltear`, `otroFinal`, `acortar`, `estirar`. `versiones([['igual', 0], ['volteada', 1]])` = la idea con una forma (`igual`, `volteada`, `final`, `corta`) y cuánto se movió.

```js
{ tipo: 'veces', objetivo: { tipo: 'explorar', instruccion, desde, tituloBien, mensaje } }                     // R7: acaba al oír los cuatro cambios
{ tipo: 'veces', objetivo: { tipo: 'oido', rondas: [{ idea, es, desde, bien, explicacion }] } }                 // PUNTÚA: cuenta la forma de cada compás
{ tipo: 'veces', objetivo: { tipo: 'arreglar', rondas: [{ idea, pide: 'descansa' | 'idea', acordes, desde, sol, bien, explicacion }] } }  // PUNTÚA: vale cualquiera que cumpla
{ tipo: 'veces', objetivo: { tipo: 'libre', instruccion, tituloBien, mensaje } }                                // la tuya: `leerMotivo`
{ tipo: 'encuentra', objetivo: { acordes, bpm, rondas: [{ idea, compases, es: [2, 4, 7], pista, bien, explicacion }] } }  // R8. PUNTÚA; `es` cuenta desde 0
{ tipo: 'texto', motivos: [{ nombre, texto, compases, acordes, bpm, tonica, bateria, gris }] }                  // dibujos que suenan
```

`suena({ compases, acordes })` = un sonido para preguntas. `motivo: { compases, … }` sirve en un lado de `siente`, y `mezcla: { motivo: { antes, ahora } }` enseña la idea y su cambio en la respuesta.

## Las frases (M3.4)

`theory/frases.js`: una frase = dos compases de notas `[p, d, e]` (semicorcheas 0–31 y escalones, como en los motivos). `termina(notas, acorde)` = `abierta` | `medias` | `cerrada`. Un par = `{ frases: [pregunta, respuesta], ac: ['G', 'C'] }`: `ac` es el último acorde de cada una. `con(notas, { 6: 1 })` cambia la altura de una nota.

```js
{ tipo: 'contesta', objetivo: { tipo: 'explorar', instruccion, desde, tituloBien, mensaje } }     // R9: una sola frase; acaba al oír los tres finales
{ tipo: 'contesta', objetivo: { tipo: 'arreglar', rondas: [{ idea, pide: ['cierra' | 'abre' | 'retoma'], mueve: [[1, 6]], acorde: [0], desde, sol, bien, explicacion }] } }  // PUNTÚA: vale cualquiera que cumpla
{ tipo: 'contesta', objetivo: { tipo: 'libre', instruccion, tituloBien } }                        // la tuya: `leerFrase`, o tu motivo
{ tipo: 'cinta', objetivo: { bpm, rondas: [{ idea, compases, acordes, es: [2, 4, 6], pista, bien, explicacion }] } }  // R10. PUNTÚA; 2 = después del 2.º compás
```

En `suena`, `motivos` y `motivo`, un acorde puede ser una lista: `['G', 'C']` = medio compás cada uno. `mezcla: { frase: { notas, casa: true } }` enseña en la respuesta dónde termina. En `emparejar`, una pareja con `suena` hace sonar su nombre al tocarlo, y `frase` lo dibuja.

## El hook (M3.5)

`theory/hook.js`: un hook = dos compases de notas `[p, d, e]` (semicorcheas 0–31 y escalones) que dan dos vueltas sobre `Am G F C`; `callan` = los índices de las notas calladas. `HOOK` y `HOOK_2` son los de la app.

```js
{ tipo: 'pule', objetivo: { tipo: 'explorar', instruccion, desde, tituloBien, mensaje } }      // R11: acaba al oírlo lleno, a la mitad y casi vacío
{ tipo: 'pule', objetivo: { tipo: 'arreglar', rondas: [{ idea, pide: 'original', desde, sobran: [3, 7], sol: { callan: [3, 7] }, bien, explicacion }] } }  // PUNTÚA
//   pide: 'aire' (con `maximo`; sol: { callan }) y 'salto' (se mueve una sola; sol: { notas }): vale cualquiera que cumpla
{ tipo: 'pule', objetivo: { tipo: 'libre' | 'letra', instruccion, tituloBien, mensaje } }      // el tuyo: `leerHook`, o tu motivo
{ tipo: 'cualEra', objetivo: { tipo: 'oido', otra: { compases, acordes }, rondas: [{ idea, tres: [el bueno, copia, copia], otra?, pista, bien, explicacion }] } }  // R12. PUNTÚA; se barajan
{ tipo: 'cualEra', objetivo: { tipo: 'tuyo', idea, otra, bien: [título, texto], casi: [título, texto] } }  // no puntúa
```

`otroRitmo(notas)` y `otrasNotas(notas)` hacen copias parecidas. En `motivos`, `letra: ['si', 'me', '*lla', …]` pone una sílaba bajo cada nota (con `*`, fuerte).

## Las séptimas (A3.1)

`theory/septimas.js`: la nota de arriba se dice en semitonos desde la fundamental: 12 = octava (sin séptima), 11 = 7.ª mayor, 10 = ♭7, 9 = °7. `LOOPS` (`do`, `sol`, `pop`, `noche`) son las progresiones; `suyas`, la séptima que le toca a cada acorde. `suenaViste('do', [11, 10, 11, 10])` es un sonido.

```js
{ tipo: 'torre', objetivo: { tipo: 'explorar', instruccion, desde: { ter: 4, qui: 7, sep: 12 }, tituloBien, mensaje } }   // P11: acaba al hallar los cinco
{ tipo: 'torre', objetivo: { tipo: 'oido', rondas: [{ idea, desde, es, bien, explicacion }] } }                            // PUNTÚA
{ tipo: 'vistelo', objetivo: { tipo: 'oido', rondas: [{ idea, loop, desde, es, pista, bien, explicacion }] } }             // R13. PUNTÚA
{ tipo: 'vistelo', objetivo: { tipo: 'arreglar', rondas: [{ idea, loop, desde, sol, mel?, bien, explicacion }] } }         // PUNTÚA: vale cualquiera en la escala, sin medio tono con `mel` y con tres séptimas o más
{ tipo: 'vistelo', objetivo: { tipo: 'libre', instruccion, tituloBien, mensaje } }                                         // el tuyo: `leerSeptimas` de progress/armonia.js
```

## Las extensiones (A3.2)

`theory/extensiones.js`. La regla: una nota **roza** si queda medio tono arriba, en cualquier octava, de la fundamental, la 3.ª o la 7.ª (`roza(x, c, fila)`). La nota de arriba se dice por su fila: 0 = la tónica … 6 = la 7.ª de la escala. `x` = `{ loop, septimas? }`, con los `LOOPS` de `septimas.js`.

```js
{ tipo: 'pisos', objetivo: { tipo: 'explorar', acordes: [{ acorde: 'C' | 'D' | 'G', idea, cada: { 9, 11, 13 } }], tituloBien, mensaje } }  // P12: uno a la vez; acaba al oír los tres de cada acorde
{ tipo: 'pisos', objetivo: { tipo: 'oido', rondas: [{ idea, acorde, es: [9, 11], explicacion }] } }                                    // PUNTÚA
{ tipo: 'quieta', objetivo: { tipo: 'explorar', instruccion, loop, desde, tituloBien, mensaje } }                                      // R14: acaba al hallar la que es 9, 11 y 13
{ tipo: 'quieta', objetivo: { tipo: 'oido', rondas: [{ idea, loop, desde, es, bien, explicacion }] } }                                 // PUNTÚA
{ tipo: 'quieta', objetivo: { tipo: 'arreglar', rondas: [{ idea, loop, desde, sol, bien, explicacion }] } }                            // PUNTÚA: vale cualquiera que no roce
{ tipo: 'quieta', objetivo: { tipo: 'libre', instruccion, tituloBien, mensaje } }                                                      // la tuya: `leerColor` de progress/armonia.js
```

`suenaQuieta({ loop, notas?, dentro? })` es un sonido: sin `notas`, solo las séptimas; con `dentro`, la toca el piano.

## Los suspendidos (A3.3)

`theory/suspendidos.js`. Cada acorde tiene dos mitades; en cada una, la nota de en medio va en 4 (la 4.ª), 3 (su tercera) o 2 (la 2.ª): ocho números por loop. `loop` = los `LOOPS` de `septimas.js` o `'tercero'` (C · Em · F · G).

```js
{ tipo: 'torre', objetivo: { juego: 'sus', tipo: 'explorar' | 'oido', … } }                                          // P11 con otras casillas: `{ med: 5 | 4 | 3 | 2, arr: 14 | 12 }`
{ tipo: 'espera', objetivo: { tipo: 'oido', rondas: [{ idea, loop, desde, es, pista, bien, explicacion }] } }        // R15. PUNTÚA
{ tipo: 'espera', objetivo: { tipo: 'arreglar', rondas: [{ idea, loop, desde, sol, bien, explicacion }] } }          // PUNTÚA: en la escala, el sus4 llega y al menos dos esperan
{ tipo: 'espera', objetivo: { tipo: 'libre', instruccion, tituloBien, mensaje } }                                    // la tuya: `leerEspera` de progress/armonia.js
{ tipo: 'tocar', objetivo: { tipo: 'descansar', rondas: [{ acorde: 'D', voces: ['D2', 'A2', 'D3'], nota: 'G4', va: 'F#4', bien, explicacion }] } }  // P9: `voces` = lo que suena debajo, sin la tercera
```

`suenaEspera(loop, mitades, nueves?)` es un sonido.

## Las voces (A3.4)

`theory/voces.js`. Un acorde = cuatro voces seguidas desde su nota de abajo; esa nota es su **posición** (`'C4'`). El bajo va aparte. Un hilo se queda (0 semitonos), da un paso (1 o 2) o salta (3 o más). Las voces van de Sol3 a Fa5 (`RANGO`).

```js
{ tipo: 'justo', objetivo: { tipo: 'arreglar', rondas: [{ de: 'Cmaj7', a: 'Am7', desde: 'C4 E4 G4 B4', asi: 'C4 E4 G4 A4', min: 1, explicacion }] } }   // P13. PUNTÚA. Solo teclas blancas, de Si3 a Do5
{ tipo: 'hilos', objetivo: { tipo: 'arreglar', rondas: [{ idea, acordes: 'Cmaj7 Am7 Fmaj7 G7', pide, mel, desde: 'C4 A3 F4 G3', asi, bien, explicacion }] } }   // R16. PUNTÚA
{ tipo: 'hilos', objetivo: { tipo: 'libre', tituloBien, mensaje } }   // el tuyo: empieza con el de la A3.1; `leerVoces` de progress/armonia.js
{ tipo: 'otroAcorde', objetivo: { tipo: 'arreglar', rondas: [{ idea, t: 'C', mel: [37, 34, 33, 32], desde: [0, 5, 3, 4], es: [0, 2, 1, 4], fijos: [0, 3], bien, explicacion }] } }   // R17. PUNTÚA. Acordes = grados 0–6; mel = renglones de la escala (28 = la tónica). Sin `es`: `pide: 'cabe' | 'familia'` y `asi`
{ tipo: 'laMano', objetivo: { tipo: 'arreglar', rondas: [{ idea, desde: { tarde: 0, abre: 0 }, es: { tarde: 80, abre: 0 }, bien, explicacion }] } }   // R18. PUNTÚA. Milésimas, de 20 en 20; con `asi` en vez de `es`, vale cualquiera que suene a propósito
// Los dos con { tipo: 'libre', tituloBien, mensaje } = el tuyo, que se guarda
{ tipo: 'casa', objetivo: { tipo: 'buscar', rondas: [{ idea, desde: 0, es: 4, bien, explicacion }] } }   // R19. PUNTÚA. 0 = Do … 6 = Si. Con `nombre: true` y `pista`, por su nombre (sin original)
{ tipo: 'casa', objetivo: { tipo: 'explorar' | 'libre', tituloBien, mensaje } }   // explorar pide oír las siete; la libre se guarda (`leerCasa` de progress/armonia.js)
{ tipo: 'suLugar', objetivo: { tipo: 'encontrar', rondas: [{ mayor: 'Bb', modo: 3, pista }] } }   // P14. PUNTÚA. `modo` = posición en MODOS (theory/modos.js)
```

`pide`: `'nadie'` (que nadie salte), `'baja'` (la de arriba nunca sube, y nadie salta) o `'canta'` (la de arriba dice `mel`; ahí sí se puede saltar). Vale cualquiera que cumpla.
Sonidos: `suenaVoces('Cmaj7 Am7', 'C4 C4', { etiqueta, solo: 'voces' | 'bajo' })` y `deUnoAOtro(notas, notas)`.

## El color de cada modo (A4.2)

`theory/colorModos.js`. Un modo es la mayor o la menor de Do con una nota movida medio tono, su **nota del color**: `'lidio'` (4.ª arriba), `'mixolidio'` (7.ª abajo), `'dorico'` (6.ª arriba) y `'frigio'` (2.ª abajo). Escalones: 0 = Do4.

```js
{ tipo: 'colorModo', objetivo: { tipo: 'explorar', tituloBien, mensaje } }                                              // R20: acaba al hallar los cuatro
{ tipo: 'colorModo', objetivo: { tipo: 'igualar', rondas: [{ idea, es: 'dorico', bien, explicacion }] } }              // PUNTÚA. De oído
{ tipo: 'vaiven', objetivo: { tipo: 'elegir', rondas: [{ es: 'dorico', opciones: ['Fm', 'E♭', 'F', 'B♭'], explicacion }] } }   // R21. PUNTÚA. Acordes: los de `ACORDES`
{ tipo: 'sobre', objetivo: { tipo: 'arreglar', rondas: [{ modo: 'dorico', pide: 'color', acordes: ['Cm', 'F', 'F', 'Cm'], … }] } }   // R4 en un modo: su nota en una larga (3 corcheas o más) y terminar en casa
{ tipo: 'sobre', objetivo: { tipo: 'modos', notas, tituloBien, mensaje } }                                             // tu idea en tres modos: `leerIdea` de progress/armonia.js
```

Sonidos: `suenaColor({ esc, mel, acordes?, bajo? })` y `suenaVaiven('dorico', { mel? })`. `mel` = `[[semicorchea, cuánto dura, escalón]]`.

## Préstamo modal (A4.3)

`theory/prestamo.js`. Siempre en Do. `MENOR` dice qué acorde de Do menor está en el lugar de cada uno de Do mayor; `NUMERO`, su número romano.

```js
{ tipo: 'dosCasas', objetivo: { tipo: 'explorar', loop: ['C', 'Am', 'F', 'G'], tituloBien, mensaje } }                       // R22: acaba al bajar los cuatro
{ tipo: 'dosCasas', objetivo: { tipo: 'oido', rondas: [{ idea, loop, es: 2, bien, explicacion }] } }                        // PUNTÚA. `es` = el compás prestado (desde 0)
{ tipo: 'dosCasas', objetivo: { tipo: 'libre', tituloBien, mensaje } }                                                      // el tuyo: `leerPrestamo` de progress/armonia.js
{ tipo: 'tambienBaja', objetivo: { tipo: 'arreglar', rondas: [{ idea, acordes, prestado: 2, mel: ['G4', …×8], bien, explicacion }] } }   // R23. PUNTÚA. Dos notas por compás; las que chocan salen solas (`chocan`)
// P9 cuando al descansar cambia el acorde: `llega` = las notas del acorde nuevo y `a` = su cifrado
{ acorde: 'Fm', a: 'C', voces: ['F2', 'Ab3', 'C4', 'F4'], llega: ['C2', 'G3', 'C4', 'E4'], nota: 'Ab4', va: 'G4', bien, explicacion }
```

Sonidos: `suenaPrestamo(['C', 'F', 'Fm', 'C'], { etiqueta?, mel?, bateria? })`; `cantaDe(loop)` = una nota larga por compás que cabe en las dos casas.

## ♭VI–♭VII–I y tercera de Picardía (A4.4)

`theory/llegada.js`. Los acordes van en semitonos desde la casa: 3 = ♭III, 5 = IV (iv si `deMenor`), 7 = V, 8 = ♭VI, 10 = ♭VII. `luz` = la casa del final es mayor.

```js
{ tipo: 'llegada', objetivo: { tipo: 'explorar', es: [8, 10], tituloBien, mensaje } }                                  // R24: hasta armar la subida
{ tipo: 'llegada', objetivo: { tipo: 'igualar', rondas: [{ idea, tonica: 'G3', es: [3, 10], oido: true, bien, explicacion }] } }   // PUNTÚA. Sin `oido`, no hay original
{ tipo: 'llegada', objetivo: { tipo: 'libre', mensaje } }                                                              // el tuyo: `leerFinal` de progress/armonia.js
{ tipo: 'ultimaCasa', objetivo: { tipo: 'prender', rondas: [{ idea, de: [1, 1, 1], es: [0, 0, 1], oido?, bien, explicacion }] } }  // R25. PUNTÚA
{ tipo: 'ultimaCasa', objetivo: { tipo: 'voz', rondas: [{ idea, de: [0, 0, 1], voz: 3, bien, explicacion }] } }          // PUNTÚA. Vale cualquier nota del acorde
{ romano: '♭VI', tonalidad: 'C4', mensaje }                                                                            // P8 con ♭VI y ♭VII (tríadas mayores)
```

Sonidos: `suenaLlegada({ va: [8, 10], tonica?, deMenor?, luz?, loop? }, etiqueta)` y `suenaCasas({ luz: [false, false, true], voz? }, etiqueta)`.

## Modos para cine y videojuegos (A4.5)

`theory/cine.js`. Modos por su id, de claro a oscuro: `lidio`, `mayor`, `mixolidio`, `dorico`, `menor`, `frigio`; siempre con la casa en Do.

```js
{ tipo: 'mundo', objetivo: { tipo: 'explorar', modos: ['lidio', 'dorico', 'frigio'], enemigo?: true, tituloBien, mensaje } }                 // R26: visitar las tres o, con `enemigo`, prenderlo y quitarlo
{ tipo: 'mundo', objetivo: { tipo: 'repartir', rondas: [{ idea, de: [id × 3], es: [id × 3], regla: 'oscurece' | 'respira' | 'baja', bien, explicacion }] } }  // PUNTÚA. Vale todo lo que cumpla su regla (`REGLAS`)
{ tipo: 'mundo', objetivo: { tipo: 'libre', mensaje } }                                                                 // el tuyo: `leerMapa` de progress/armonia.js, con tu motivo de la M3.3
{ tipo: 'escena', objetivo: { rondas: [{ idea, t: 8, hay: 'jardin' | 'ojos' | 'salida', va, viene, min?, max?, es: [120, 4], bien, explicacion }] } }  // R27. PUNTÚA. `t` = segundo en que se abre; `es` = [BPM, compás desde 0]
{ tipo: 'texto', escena: { t, hay, va, viene, bpm, versiones: [['Antes', 3], ['Justo', 4]] } }                           // la misma escena con el cambio en otro compás
{ tipo: 'siente', escena: 'puerta', … }                                                                               // una puerta cerrada arriba
```

Sonidos: `suenaMundo([[modo, compases, { capa?, golpe? }]], { etiqueta?, bpm?, tema?, corte? })`; `corte` = la semicorchea en que la segunda parte interrumpe. En `fichas`, `enlace: { etiqueta, href }` pone un botón a la original.

## Dominantes secundarias (A5.1)

`theory/dominantes.js`. Siempre en Do. `EMPUJA` dice el V7 de cada acorde; un compás partido se escribe `['Am', 'A7']`.

```js
{ tipo: 'empujon', objetivo: { tipo: 'explorar', loop: ['C', 'Am', 'Dm', 'G'], tituloBien, mensaje } }                       // R28: acaba al probar los cuatro
{ tipo: 'empujon', objetivo: { tipo: 'oido', rondas: [{ idea, loop, es: [1], bien, explicacion }] } }                       // PUNTÚA. `es` = los compases que empujan (desde 0); el último empuja al primero
{ tipo: 'empujon', objetivo: { tipo: 'libre', tituloBien, mensaje } }                                                     // los tuyos: `leerEmpujon` de progress/armonia.js
{ tipo: 'unaNota', objetivo: { tipo: 'mover', rondas: [{ acorde: 'Am7', a: 'Dm', pista, bien, explicacion }] } }           // P15. PUNTÚA. `acorde` de `CASI`; la respuesta sale sola (`laNota`)
{ tipo: 'tambienBaja', objetivo: { tipo: 'arreglar', sube: true, rondas: [{ idea, acordes: ['C', ['Am', 'A7'], 'Dm', 'G'], mel: [nota × 8], bien, explicacion }] } }   // R23 hacia arriba; no usar C7 (su nota nueva baja)
```

Sonidos: `suenaEmpujon(acordes, { etiqueta?, mel?, bateria? })`, `conEmpujones(loop, [1])` y `deAcordeA('A7', 'Dm')`.

## Cadenas de ii–V (A5.2)

`theory/cadenas.js`. Una ficha se escribe `'Em7 A7'` (medio compás cada acorde); una casa, `'Cmaj7'` o `'Am'`. Con ♯ y ♭ de verdad.

```js
{ tipo: 'domino', objetivo: { tipo: 'armar', rondas: [{ idea, fila: [null, null, 'Cmaj7'], mano: [ficha…], sol: [ficha…], bien, explicacion }] } }   // R29. PUNTÚA. Los `null` son lugares; `mano` en desorden y con fichas que sobran. Acepta toda fila que pegue (`fallaFila`): que `sol` sea la única
{ tipo: 'domino', objetivo: { tipo: 'libre', mensaje } }                                                                                              // la tuya: `leerCadena` de progress/armonia.js. Un brinco también deja seguir
{ tipo: 'bajada', objetivo: { rondas: [{ idea, compases: ['Em7 A7', 'Dm7 G7', 'Cmaj7'], sol: [[arriba × 5], [abajo × 5]], mueve: [1], bien, explicacion }] } }   // R30. PUNTÚA. midi por acorde; la primera nota viene dada; `mueve` = las voces que se dibujan (0 arriba, 1 abajo)
```

Sonidos: `suenaCadena(['Dm7 G7', 'Cmaj7'], { etiqueta?, bateria?, guias? })` (`guias` = solo la 3.ª y la 7.ª) y `suenaCancion([['F', 4], ['Em7', 2]…], { bpm })`.

## La pareja y El bajo camina (A5.3)

```js
{ tipo: 'pareja', objetivo: { tipo: 'explorar', desde: 9, es: [7, 1], va: 'C', tituloBien, mensaje } }                    // P16. Hallar los dos 7 que llevan las notas de oro. Notas 0–11, Do = 0. No puntúa
{ tipo: 'pareja', objetivo: { tipo: 'cuadro', desde: 0, tituloBien, mensaje } }                                            // lo mismo con el °7: los tres distintos y uno repetido. No puntúa
{ tipo: 'pareja', objetivo: { tipo: 'doble', rondas: [{ dado: 0, menor?, desde: 2, bien, explicacion }] } }                // PUNTÚA. La respuesta sale sola (`doble`); `menor`: a dónde va es menor; que `desde` no sea la respuesta
{ tipo: 'bajoCamina', objetivo: { tipo: 'arreglar', rondas: [{ idea, fijos: [[0, ''], [2, 'm'], [4, 'm']], con: [[0, '7'], [2, '7']], sol: [[1, '°7'], [3, '°7']], bien, explicacion }] } }   // R31. PUNTÚA. Semitonos desde Do. Vale todo lo que cumple `fallaHueco`
{ tipo: 'bajoCamina', objetivo: { tipo: 'libre', mensaje } }                                                               // el tuyo: `leerPaso` de progress/armonia.js
```

- Sonidos de `theory/dePaso.js`: `suenaCamino(['C C♯°7', 'Dm'], { etiqueta })` (un texto por compás; el bajo, siempre cerca del anterior) y `suenaAcordes('D♭7', 'C')` (sin batería).
- En `elegir`, `mezcla: caminoChico(['Dm7 D♭7', 'C'], [1])` dibuja el camino del bajo en la respuesta, con esos acordes en oro.

## Una se queda y El viaje (A5.4)

```js
{ tipo: 'seQueda', objetivo: { tipo: 'explorar', raiz: 'C', tituloBien, mensaje } }                                       // P17. Hallar los cuatro a 3 o 4 semitonos. No puntúa
{ tipo: 'seQueda', objetivo: { tipo: 'quieta', rondas: [{ raiz: 'G', menor?, fija: 1, va: 4, idea, bien, explicacion }] } }   // PUNTÚA. `fija`: qué nota no se mueve (0 = fundamental, 1 = 3.ª, 2 = 5.ª); `va`: semitonos, con su lado; la idea dice si sube o baja
{ tipo: 'viaje', objetivo: { tipo: 'llegar', rondas: [{ idea, saltos: 2, meta: 6, mezcla?, sol: [3, 6], bien, explicacion }] } }   // R32. PUNTÚA. Sale de Do; vale cualquier ruta que llegue. `mezcla`: no todos los saltos iguales
{ tipo: 'viaje', objetivo: { tipo: 'libre', mensaje } }                                                                    // el tuyo: `leerViaje` de progress/armonia.js
```

- Los sonidos, con `suenaAcordes('C', 'A♭', 'C')` de `theory/dePaso.js`. En una pregunta, `piano: { de: { acorde: 'C4', tipo: 'mayor' }, a: { acorde: 'Ab3', tipo: 'mayor' } }` enseña qué se quedó.
