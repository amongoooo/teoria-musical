// LABORATORIO DE GIGANTES (#/gigantes): qué hace grandes a artistas y canciones, en lo musical y en la letra,
// comparados con lo típico de su género. Herramienta de estudio; los análisis describen las técnicas con palabras
// propias: aquí NUNCA van letras de canciones (los fragmentos que pegues van en «Tus notas», solo en tu teléfono:
// progress/gigantes.js, nunca en el repo).
//
// ── Cómo agregar una canción (editando este archivo desde GitHub web) ──────────────────────────────────────────
// 1. Si el artista es nuevo, añádelo en ARTISTAS con: name, order, color (uno de la paleta con nombre:
//    'var(--color-azul | naranja | turquesa | morado | rojo | rosa | indigo | tierra | celeste | pizarra)'),
//    origen, activo, firma, voz, temas, produccion y discos.
// 2. Añade la canción en CANCIONES con la clave 'artista--titulo' (copia una de abajo como plantilla):
//    artistId, order, title, album, year, genre y genre2 (ids de GENEROS, al final; genre2 puede ir vacío),
//    key, bpm, feel, fuente, musica { tonalidad, acordes, ritmo, forma, melodia, produccion },
//    letra { tema, perspectiva, imagenes, rima, gancho }, porQuePega, vsGenero, robar (4 técnicas) y
//    radar { armonia, gancho, rima, narrativa, energia, experimento } de 0 a 10.
//    Opcional: genius y spotify con el link directo (si no, se abre la búsqueda con artista + título).
// 3. Opcional, el bloque «Tócala» (la progresión que suena con el piano de la app): añade "progresion" así:
//      "progresion": {
//        "acordes": "E G#7/D# C#m B A",   ← un acorde por compás, separados por espacios. b = ♭, # = ♯ (Ab, F#m);
//                                           con otro bajo: barra (G#7/D#); repetir un acorde = dura más compases.
//                                           Valen: C, Cm, C7, Cmaj7, Cm7, Cdim, Caug, Csus2, Csus4, C6, C6/9, C9…
//        "grados": "I V7/vi vi V IV",     ← opcional: el grado de cada acorde, en el mismo orden (de la fuente).
//        "bpm": 87,                       ← tempo para tocarla (un número; si la fuente da el doble, la mitad).
//        "parte": "Intro",                ← qué parte de la canción es (Intro, Verso, Coro…).
//        "fuente": "Hooktheory (TheoryTab): …",  ← de dónde sale, con la progresión como la escribe la fuente.
//        "aprox": true                    ← SOLO si no es segura: sale «Aproximada» en oro (o "boceto" = sin fuente).
//      }
//    Fuentes, de mejor a peor: Hooktheory (TheoryTab, hooktheory.com/theorytab/view/ARTISTA/CANCION: la progresión
//    sale como grados en «About the Chord Progressions»), partituras oficiales y, al final, hojas de acordes de la
//    comunidad (Ultimate Guitar…): esas, siempre con "aprox": true. Si un acorde es raro (Tonal no lo conoce), pon
//    sus notas en "notas": { "Ab7(no3,5)": "Ab Gb" } (la primera nota va en el bajo). Si no hay fuente, mejor sin «Tócala».
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Artistas (los colores son de la paleta con nombre de la app: siempre van junto a su nombre). */
export const ARTISTAS = {
  "frank-ocean": {
    "name": "Frank Ocean",
    "order": 1,
    "color": "var(--color-naranja)",
    "origen": "Long Beach, California (creció en Nueva Orleans)",
    "activo": "2010 – hoy",
    "firma": "Voz íntima que pasa de casi hablada a falsete, acordes prestados que vuelven agridulce lo luminoso, y canciones que rompen la forma: cambios de beat, coros que no regresan.",
    "voz": "Barítono suave con falsete; a veces altera la voz con efectos para cantar desde otro personaje.",
    "temas": "Memoria, amor y relaciones pasadas, juventud, autos, lugares, el paso del tiempo.",
    "produccion": "Minimalista y cálida: deja huecos y silencios. Trabaja con productores como Pharrell.",
    "discos": "channel ORANGE (2012), Blonde (2016)"
  },
  "mac-miller": {
    "name": "Mac Miller",
    "order": 2,
    "color": "var(--color-azul)",
    "origen": "Pittsburgh, Pensilvania",
    "activo": "2007 – 2018 (Circles salió póstumo en 2020)",
    "firma": "Pasó del rap fiestero al jazz y la canción de autor: voz relajada y honesta, armonías de jazz y vulnerabilidad sin pose.",
    "voz": "Grave, relajada, casi conversada; en sus últimos discos canta más de lo que rapea.",
    "temas": "Crecer, fama, ansiedad, buscar paz y estar bien consigo mismo.",
    "produccion": "También producía bajo el nombre Larry Fisherman. En su etapa final prefirió músicos en vivo (Thundercat, Jon Brion).",
    "discos": "K.I.D.S. (2010), The Divine Feminine (2016), Swimming (2018), Circles (2020)"
  },
  "bad-bunny": {
    "name": "Bad Bunny",
    "order": 3,
    "color": "var(--color-turquesa)",
    "origen": "Vega Baja, Puerto Rico",
    "activo": "2016 – hoy",
    "firma": "Voz grave inconfundible, coros que todo el mundo puede cantar, y cada disco cambia de mundo sonoro (trap, dembow, rock, plena) sin dejar de sonar a Puerto Rico.",
    "voz": "Barítono grave y algo nasal, frases cortas con mucha actitud; canta y rapea.",
    "temas": "Fiesta, desamor, orgullo puertorriqueño, crítica social, nostalgia.",
    "produccion": "Trabaja de cerca con productores como MAG y Tainy; mezcla samples y ritmos tradicionales con producción moderna.",
    "discos": "YHLQMDLG (2020), Un Verano Sin Ti (2022), DeBÍ TiRAR MáS FOToS (2025)"
  },
  "nsqk": {
    "name": "Nsqk",
    "order": 4,
    "color": "var(--color-rosa)",
    "origen": "Monterrey, Nuevo León (creció en Houston)",
    "activo": "2020 – hoy",
    "firma": "Productor antes que cantante: mezcla R&B alternativo, rap, electrónica, reguetón y hasta regional mexicano, casi siempre con letras melancólicas de amor.",
    "voz": "Suave y melancólica, con autotune usado como textura.",
    "temas": "Desamor, extrañar a alguien, identidad, crecer.",
    "produccion": "Produce su propia música; fue productor desde adolescente. En mosca (2026) giró hacia el rock.",
    "discos": "Botánica (EP, 2020), Braille con Méne (EP, 2021), Roy (2022), ATP (2024), mosca (2026)"
  },
  "rusowsky": {
    "name": "rusowsky",
    "order": 5,
    "color": "var(--color-morado)",
    "origen": "Madrid, España (raíces bielorrusas)",
    "activo": "2018 – hoy",
    "firma": "Pianista de formación clásica que hace bedroom pop melancólico con glitch, techno y urbano; sus ganchos están hechos de sonidos más que de palabras.",
    "voz": "Suave, aniñada y cercana; mezcla español e inglés.",
    "temas": "Amor, nostalgia y melancolía hacia una figura (en DAISY, una persona llamada Daisy).",
    "produccion": "Produce todo él mismo. Cofundó el colectivo y sello Rusia-IDK con Ralphie Choo, TRISTÁN!, DRUMMIE y mori.",
    "discos": "So So (sencillo, 2019), DAISY (2025)"
  }
}

/** Canciones analizadas. */
export const CANCIONES = {
  "frank-ocean--pink-white": {
    "artistId": "frank-ocean",
    "order": 1,
    "title": "Pink + White",
    "album": "Blonde",
    "year": "2016",
    "genre": "rnb_alt",
    "genre2": "",
    "key": "La mayor (A)",
    "bpm": "≈80",
    "feel": "Balanceo en tresillos",
    "fuente": "Tonalidad y tempo coinciden en varias fuentes (Klang, PaidTabs, NoiseChest); acordes aproximados.",
    "progresion": {
      "acordes": "Cmaj7 Bm7 Amaj7",
      "grados": "♭IIImaj7 ii7 Imaj7",
      "bpm": 80,
      "parte": "Verso",
      "fuente": "Hooktheory (TheoryTab): III7 – ii7 – I7 en La dórico, el mismo ciclo en verso, pre-outro y outro; el Amaj7 viene prestado del modo lidio."
    },
    "musica": {
      "tonalidad": "Está en La mayor, pero el loop arranca con un acorde de Do que no pertenece a La mayor: está prestado de su lado menor. Ese ingrediente ajeno le pone un toque agridulce a una canción que suena luminosa.",
      "acordes": "Un ciclo que baja paso a paso: Do → Si menor → La, y vuelve a empezar. Es como bajar una escalera despacio: cada escalón te acerca a casa (La), por eso se siente en paz aunque se repita toda la canción.",
      "ritmo": "Unos 80 BPM con columpio en tresillos: cada pulso se divide en tres en vez de dos. Eso da la sensación de mecerse en lugar de marchar.",
      "forma": "Versos y coros sin pre-coro ni drop. La intensidad no sube con volumen, sino sumando capas: cuerdas y, al final, coros de Beyoncé.",
      "melodia": "Casi hablada en los versos y más abierta en el coro. Muchas frases caen hacia abajo, como suspiros.",
      "produccion": "Coproducida con Pharrell. Piano eléctrico tipo Rhodes con reverb amplia, batería suave, bajo redondo. Todo cálido, nada filoso."
    },
    "letra": {
      "tema": "Recuerdos de una relación y de la juventud vistos desde lejos: lo que alguien te enseñó y la conciencia de que ya pasó.",
      "perspectiva": "Primera persona hablándole a un 'tú' que ya no está. Tono de gratitud, no de reproche.",
      "imagenes": "Naturaleza, colores y sensaciones del cuerpo en lugar de explicaciones. Te deja sentir la escena en vez de contarte qué pasó.",
      "rima": "Suave y espaciada; prioriza que la frase suene bien sobre rimar fuerte. Densidad baja.",
      "gancho": "El coro se apoya en el título, dos colores que funcionan como imagen. Se repite pocas veces; el loop de piano también hace de gancho."
    },
    "porQuePega": "Contraste: una progresión luminosa con un acorde prestado que la vuelve nostálgica, y una letra agradecida sobre algo perdido. Te hace sentir feliz y triste a la vez, y esa mezcla es la firma de Blonde.",
    "vsGenero": "Muy R&B alternativo en armonía y tono íntimo, pero más simple y repetitiva que el promedio del género: un solo loop sostiene toda la canción.",
    "robar": [
      "Mete un acorde prestado (en La mayor, un Do) al inicio de un loop mayor para volverlo agridulce.",
      "Escribe imágenes sensoriales (colores, clima, texturas) en vez de explicar lo que sientes.",
      "Construye intensidad sumando capas (coros, cuerdas) en lugar de subir volumen.",
      "Usa columpio de tresillos para que un beat lento se sienta mecido."
    ],
    "radar": {
      "armonia": 6,
      "gancho": 6,
      "rima": 4,
      "narrativa": 6,
      "energia": 3,
      "experimento": 4
    }
  },
  "frank-ocean--nights": {
    "artistId": "frank-ocean",
    "order": 2,
    "title": "Nights",
    "album": "Blonde",
    "year": "2016",
    "genre": "rnb_alt",
    "genre2": "hiphop",
    "key": "Mi♭ mayor (aprox.)",
    "bpm": "≈80–90, cambia entre partes",
    "feel": "Dos canciones en una",
    "fuente": "Tempo y tonalidad cambian dentro de la canción; las fuentes (Hooktheory, Klang, SongBPM) no coinciden en un solo valor.",
    "progresion": {
      "acordes": "Bb6/9 Cm7 Abmaj7 Gm Ab",
      "grados": "V6/9 vi7 IVmaj7 iii IV",
      "bpm": 80,
      "parte": "Verso (antes del cambio de beat)",
      "fuente": "Hooktheory (TheoryTab): V(add6 add9) – vi7 – IV7 – iii – IV en Mi♭ mayor a 80. El ritmo de los cambios es aproximado: aquí, uno por compás."
    },
    "musica": {
      "tonalidad": "La primera mitad gira alrededor de Mi♭ y suena urgente; después del cambio de beat la armonía se vuelve difusa y soñadora. Es como si cambiara el clima.",
      "acordes": "Usa acordes de séptima (cuatro notas en vez de tres), que suenan abiertos y sin terminar. Por eso nunca se siente del todo resuelta.",
      "ritmo": "Primera mitad: guitarra y batería que empujan hacia adelante. Cerca del minuto 3:30 todo se rompe con un glitch y renace como un loop lento y relajado. Pulso parecido, sensación totalmente distinta.",
      "forma": "Dos canciones unidas por el famoso beat switch. No hay un coro que regrese al final: la segunda parte es otra escena.",
      "melodia": "Mitad cantada, mitad rapeada. Antes del cambio las frases son rápidas y cortadas; después se alargan, como alguien que por fin descansa.",
      "produccion": "Guitarras eléctricas con efectos, sintes y batería. El corte central es un efecto a propósito: el sonido se desarma antes de volver."
    },
    "letra": {
      "tema": "La diferencia entre el día (trabajo, prisa, responsabilidades) y la noche (soledad, recuerdos, una relación). También las mudanzas y los lugares que dejó atrás.",
      "perspectiva": "Primera persona, casi como diario: cuenta momentos concretos de su vida.",
      "imagenes": "Lugares, horarios de trabajo y objetos cotidianos. Lo concreto hace que la historia se sienta real.",
      "rima": "Sube en las partes rapeadas y baja en las cantadas: la rima sigue la energía del beat.",
      "gancho": "El título se repite como palabra suelta, más ambiente que coro. El gancho real es el beat switch: la gente recuerda el momento, no una frase."
    },
    "porQuePega": "La estructura cuenta la historia: el cambio de beat ES el paso del día a la noche. Cuando la forma de la canción significa algo, el oyente lo siente aunque no sepa explicarlo.",
    "vsGenero": "Rompe la forma del R&B y del hip-hop: no tiene coro que regrese y la mitad de la canción es otra canción. Es de las más experimentales del laboratorio.",
    "robar": [
      "Haz que un cambio de beat signifique algo (día/noche, antes/después).",
      "Mantén el tempo pero cambia la densidad: menos golpes = más calma sin bajar BPM.",
      "Alterna rap y canto según la emoción: rap para la prisa, canto para la reflexión.",
      "Usa detalles concretos (horas, calles, objetos) para que una historia personal se sienta real."
    ],
    "radar": {
      "armonia": 7,
      "gancho": 4,
      "rima": 6,
      "narrativa": 8,
      "energia": 6,
      "experimento": 9
    }
  },
  "mac-miller--good-news": {
    "artistId": "mac-miller",
    "order": 3,
    "title": "Good News",
    "album": "Circles",
    "year": "2020",
    "genre": "altpop",
    "genre2": "hiphop",
    "key": "Mi mayor, girando en Do♯ menor",
    "bpm": "≈87 (174 contando doble)",
    "feel": "Lenta, de cuna",
    "fuente": "Tonalidad, acordes y rango según Hooktheory; tempo según Hooktheory y SFR Beats.",
    "progresion": {
      "acordes": "E G#7/D# C#m B A",
      "grados": "I V7/vi vi V IV",
      "bpm": 87,
      "parte": "Intro",
      "fuente": "Hooktheory (TheoryTab): I – V⁴₃/vi – vi – V – IV en Mi mayor (174 = 87 contando doble). El G♯7 con Re♯ en el bajo es el acorde con el bajo cambiado."
    },
    "musica": {
      "tonalidad": "Está en Mi mayor, pero el acorde que más usa es su gemelo triste, Do♯ menor. Es como una casa luminosa donde siempre estás en el cuarto con la luz apagada: esperanzadora y melancólica a la vez.",
      "acordes": "Mi → (acorde con el bajo cambiado) → Do♯ menor → Si → La. El bajo camina de nota en nota, como pasos, y por eso todo fluye sin saltos bruscos.",
      "ritmo": "Unos 87 BPM. Guitarra pulsada con los dedos, casi canción de cuna, y batería muy suave.",
      "forma": "Versos largos y un coro que regresa; al final se alarga en un outro tranquilo. No tiene prisa por terminar.",
      "melodia": "Mac canta en vez de rapear, con voz suave y cansada. La melodía abarca una octava y se mueve poco, casi conversada.",
      "produccion": "Coproducida con Jon Brion, con Wendy Melvoin en guitarra y Matt Chamberlain en batería. Sonido cálido y orgánico, como grabado en un cuarto."
    },
    "letra": {
      "tema": "Cansancio emocional, la presión de verse bien para los demás y las ganas de descansar. La tensión entre cómo te sientes y lo que la gente quiere oír de ti.",
      "perspectiva": "Primera persona, conversación consigo mismo. Muy honesta, sin pose.",
      "imagenes": "Pocas metáforas; mucho lenguaje cotidiano. La fuerza está en lo directo.",
      "rima": "Relajada, de cantautor más que de rapero. Densidad media-baja.",
      "gancho": "El título repetido en el coro, con ironía: 'buenas noticias' es justo lo que él no siente. Cada repetición suena más triste."
    },
    "porQuePega": "Ironía: una frase positiva repetida sobre música tranquila y una letra cansada. El choque entre lo que dice el coro y lo que sientes al oírlo la vuelve inolvidable, y pesa más por haber salido después de su muerte.",
    "vsGenero": "Mac viene del rap, pero aquí suena a pop alternativo de cantautor: casi sin rima densa, mucha armonía y voz cantada. Muestra cómo salirte de tu género sin perder tu voz.",
    "robar": [
      "Usa el menor relativo como base de una canción mayor para un tono agridulce.",
      "Cambia la nota del bajo en los acordes para que el bajo camine por pasos.",
      "Repite en el coro una frase que contradiga lo que se siente: la ironía crece con cada repetición.",
      "Canta bajito y conversado: la intimidad también es un gancho."
    ],
    "radar": {
      "armonia": 7,
      "gancho": 7,
      "rima": 4,
      "narrativa": 6,
      "energia": 3,
      "experimento": 5
    }
  },
  "mac-miller--small-worlds": {
    "artistId": "mac-miller",
    "order": 4,
    "title": "Small Worlds",
    "album": "Swimming",
    "year": "2018",
    "genre": "hiphop",
    "genre2": "rnb_alt",
    "key": "Si♭ menor",
    "bpm": "≈77 (154 contando doble)",
    "feel": "Jazz relajado",
    "fuente": "Tonalidad, tempo y métricas según Hooktheory: complejidad de acordes 96/100 y novedad de progresión 97/100.",
    "progresion": {
      "acordes": "Bbsus4/Eb Dm#5 Db7sus2/Cb Ab7(no3,5) G5(add6)",
      "grados": "i(sus4) ♯iii(♯5) V7/VI vii7 V/ii",
      "notas": {
        "Dm#5": "D F A#",
        "Db7sus2/Cb": "Cb Db Eb Ab",
        "Ab7(no3,5)": "Ab Gb",
        "G5(add6)": "G D E"
      },
      "bpm": 77,
      "parte": "Outro",
      "fuente": "Hooktheory (TheoryTab), outro en Si♭ menor: i6sus4 – ♯iii(♯5) – V⁴₂sus2/VI – vii7(sin 3.ª ni 5.ª) – V(add6)(sin 3.ª ni 5.ª)/iiø. Acordes poco comunes: algunos son solo dos o tres notas."
    },
    "musica": {
      "tonalidad": "Si♭ menor, pero con acordes tan llenos de notas extra que la casa se siente borrosa, como en el jazz. Nunca sabes del todo dónde estás.",
      "acordes": "Según Hooktheory es de las progresiones más complejas y menos comunes de su base de datos. Acordes suspendidos, aumentados y de séptima: cada uno deja una pregunta abierta.",
      "ritmo": "Unos 77 BPM con groove relajado de jazz y batería que se siente tocada a mano.",
      "forma": "Versos y coro, y en la segunda mitad un largo solo de guitarra que se vuelve el protagonista.",
      "melodia": "Rango amplio (casi dos octavas según Hooktheory): pasa de frases graves rapeadas a líneas cantadas agudas.",
      "produccion": "Instrumentación de banda: guitarra con tono jazz, bajo vivo, teclados. Suena a sesión de músicos, no a loop."
    },
    "letra": {
      "tema": "Sentirse atrapado en tu propio mundo y la sensación de que todo es pequeño hasta que deja de serlo. Salió en un momento de mucha atención pública sobre su vida.",
      "perspectiva": "Primera persona, introspectiva, con humor seco.",
      "imagenes": "El contraste entre lo pequeño y lo enorme, que ya está en el título.",
      "rima": "Rimas internas y juegos de palabras en los versos rapeados; el coro cantado es más simple.",
      "gancho": "Un coro cantado y relajado contra versos más densos. El gancho es la sensación, no una frase repetida mil veces."
    },
    "porQuePega": "Es jazz disfrazado de rap: armonía de músico serio con la voz cotidiana de Mac. Si quieres sonar a neo-soul, es un mapa de cómo meter acordes complejos sin perder lo relajado.",
    "vsGenero": "Muy por encima del hip-hop típico en complejidad armónica; se acerca más al jazz y al neo-soul que a un beat de rap normal.",
    "robar": [
      "Agrega notas extra (7ª, 9ª, sus) a acordes simples para que suenen a jazz.",
      "Deja espacio para un solo instrumental largo: la canción no tiene que terminar con la voz.",
      "Combina versos rapeados con un coro cantado y más simple.",
      "Programa la batería con pequeñas variaciones humanas, no todo cuadrado."
    ],
    "radar": {
      "armonia": 10,
      "gancho": 5,
      "rima": 6,
      "narrativa": 5,
      "energia": 4,
      "experimento": 7
    }
  },
  "bad-bunny--dtmf": {
    "artistId": "bad-bunny",
    "order": 5,
    "title": "DtMF",
    "album": "DeBÍ TiRAR MáS FOToS",
    "year": "2025",
    "genre": "caribe",
    "genre2": "reggaeton",
    "key": "Mi mayor",
    "bpm": "≈111–114",
    "feel": "De íntima a fiesta",
    "fuente": "Tonalidad y tempo coinciden en Beatport, Hooktheory y Klang.",
    "progresion": {
      "acordes": "A E A F#m E",
      "grados": "IV I IV ii I",
      "bpm": 114,
      "parte": "Coro",
      "fuente": "Hooktheory (TheoryTab): IV – I – IV – ii – I en Mi mayor a 114. El ritmo de los cambios es aproximado: aquí, uno por compás."
    },
    "musica": {
      "tonalidad": "Mi mayor, brillante. Es una canción nostálgica que NO usa tonalidad menor: la nostalgia viene de la letra, mientras la música te invita a bailar.",
      "acordes": "Acordes sencillos, todos del mismo barrio (de la tonalidad). La simpleza deja el protagonismo a la voz y al coro.",
      "ritmo": "Empieza con un beat suave con sabor a videojuego y luego entra la plena (panderos puertorriqueños) a unos 112 BPM. Del ambiente íntimo a la fiesta en la calle.",
      "forma": "Intro tranquila, verso y coro, y en la segunda mitad la plena con coros que responden. Crece como una fiesta que se va llenando de gente.",
      "melodia": "Cantable y corta, pensada para que el público entero la cante. Registro medio cómodo.",
      "produccion": "Sintes retro, panderos de plena y coros grupales: mezcla lo digital con lo tradicional."
    },
    "letra": {
      "tema": "Arrepentimiento por no haber valorado (ni fotografiado) momentos y personas mientras los tenías. Puerto Rico, la familia y el paso del tiempo.",
      "perspectiva": "Primera persona dirigida a alguien que ya no está, y de paso al oyente.",
      "imagenes": "Lugares y costumbres de Puerto Rico; la foto como símbolo de la memoria.",
      "rima": "Frecuente y natural, con frases cortas fáciles de repetir.",
      "gancho": "El título vuelto frase universal: todos sentimos que debimos tomar más fotos. Se volvió frase de redes."
    },
    "porQuePega": "Toma un sentimiento universal (no valorar el momento) y lo pone sobre un ritmo para bailar: lloras y bailas a la vez. Además mete un género tradicional a un hit global, y eso suena a orgullo y raíces.",
    "vsGenero": "Usa la llamada y respuesta y la crónica de la plena, con producción urbana. Más narrativa y nostálgica que un reggaetón típico.",
    "robar": [
      "Escribe el coro alrededor de una frase que cualquiera haya pensado alguna vez.",
      "Pon letra triste sobre música alegre: el contraste multiplica la emoción.",
      "Mezcla un ritmo tradicional de tu región con producción moderna.",
      "Haz crecer la canción sumando gente: coros grupales y más percusión al final."
    ],
    "radar": {
      "armonia": 3,
      "gancho": 9,
      "rima": 6,
      "narrativa": 8,
      "energia": 7,
      "experimento": 5
    }
  },
  "bad-bunny--titi-me-pregunto": {
    "artistId": "bad-bunny",
    "order": 6,
    "title": "Tití Me Preguntó",
    "album": "Un Verano Sin Ti",
    "year": "2022",
    "genre": "reggaeton",
    "genre2": "caribe",
    "key": "Fa menor",
    "bpm": "≈106, cambia por secciones",
    "feel": "Collage de fiesta",
    "fuente": "Tonalidad y tempo según Music Gateway, Karaoke Version y Beatport; el tempo varía entre secciones.",
    "progresion": {
      "acordes": "Fm Eb Db C",
      "grados": "i VII VI V",
      "bpm": 104,
      "parte": "Intro",
      "fuente": "Hooktheory (TheoryTab): i – VII – VI – V en Fa menor a 104: la cadencia andaluza."
    },
    "musica": {
      "tonalidad": "Fa menor, pero no suena triste: la energía del ritmo vuelve pícaro el tono menor.",
      "acordes": "Cuatro acordes que bajan uno a uno: Fa menor → Mi♭ → Re♭ → Do. Es la cadencia andaluza, la del flamenco, y aquí se repite como fondo: en este género el ritmo es el protagonista.",
      "ritmo": "Arranca con un sample de bachata (No Te Puedo Olvidar, de Antony Santos), salta a dembow dominicano a toda velocidad y luego a trap. Tres mundos en una canción.",
      "forma": "Collage de secciones con cambios de beat. Nunca te deja acostumbrarte.",
      "melodia": "Frases repetitivas y percusivas, casi de tambor; luego partes más melódicas y un final más lento.",
      "produccion": "Producida por MAG, quien la describió como meter todos los géneros que le gustan en una licuadora."
    },
    "letra": {
      "tema": "La pregunta de la tía sobre sus novias como pretexto para hablar, con humor, de no comprometerse.",
      "perspectiva": "Primera persona contestándole a la tía, con humor y algo de autocrítica.",
      "imagenes": "Una escena familiar que cualquier latino reconoce.",
      "rima": "Rápida y repetitiva, con una lista de nombres al estilo de Mambo No. 5.",
      "gancho": "La situación familiar es el gancho, y la última sílaba se repite como tartamudeo rítmico."
    },
    "porQuePega": "Situación universal + humor + cambios de beat que sorprenden. Es de fiesta, pero cada cambio te vuelve a despertar.",
    "vsGenero": "Más experimental que el reggaetón típico por sus cambios de beat, pero conserva lo esencial: gancho repetido y energía alta.",
    "robar": [
      "Usa una situación familiar cotidiana como premisa del coro.",
      "Repite y 'tartamudea' una sílaba como recurso rítmico.",
      "Abre con un sample de un género viejo de tu región para dar contexto.",
      "Cambia de beat a mitad de canción para reactivar la atención."
    ],
    "radar": {
      "armonia": 2,
      "gancho": 10,
      "rima": 7,
      "narrativa": 5,
      "energia": 9,
      "experimento": 7
    }
  },
  "nsqk--misa": {
    "artistId": "nsqk",
    "order": 7,
    "title": "misa",
    "album": "ATP (Aún Te Pienso)",
    "year": "2024",
    "genre": "regional",
    "genre2": "reggaeton",
    "key": "Por verificar",
    "bpm": "≈74",
    "feel": "Serenata urbana",
    "fuente": "Solo el tempo está verificado (Shazam). Escúchala y anota la tonalidad en tus notas: buen ejercicio.",
    "musica": {
      "tonalidad": "Por verificar. Lo que se escucha: un tono romántico y luminoso, de serenata.",
      "acordes": "Inspirada en la balada ranchera y el bolero: progresiones mayores clásicas con acordes que empujan de regreso a casa, como en el mariachi, pasadas por la producción de Nsqk.",
      "ritmo": "Lenta, unos 74 BPM, con cadencia de balada mexicana sobre un beat urbano.",
      "forma": "Versos y coro clásicos; el verso regresa casi igual, como en las canciones de mariachi.",
      "melodia": "Frases largas y románticas, con una intro en inglés antes de entrar al español.",
      "produccion": "Producida por Nsqk con Luis Gómez; bajo de Paco Lazo y guitarra de Iván Azael García. Coescrita con Nina Mínguez. Nsqk contó que quería hacer algo romántico inspirado en el mariachi, la banda y los corridos."
    },
    "letra": {
      "tema": "Un amor nuevo que ilumina y ordena la vida. El título compara la forma de hablar de ella con algo sagrado.",
      "perspectiva": "Primera persona hablándole directamente a ella, como serenata.",
      "imagenes": "Luz y lo divino mezclados con detalles cotidianos de pareja: la ropa compartida, cómo todo le combina.",
      "rima": "Consonante y clara al final de cada línea, como en la canción mexicana tradicional.",
      "gancho": "Una comparación inesperada en una sola palabra: fácil de recordar y resume la devoción."
    },
    "porQuePega": "Toma la forma de la canción romántica mexicana que todos traemos en la memoria y la pasa por el filtro de un artista urbano. Suena nueva y familiar a la vez.",
    "vsGenero": "Más fiel al regional mexicano en forma y rima que a lo urbano; lo urbano está en el sonido y la voz.",
    "robar": [
      "Toma un género que creciste oyendo en tu familia y ponle tu producción encima.",
      "Busca una comparación inesperada para el título (sagrado + cotidiano).",
      "Mezcla lo grande (lo divino) con detalles pequeños de la vida real.",
      "Usa rima consonante clara si quieres sonar a canción clásica."
    ],
    "radar": {
      "armonia": 5,
      "gancho": 7,
      "rima": 7,
      "narrativa": 6,
      "energia": 4,
      "experimento": 5
    }
  },
  "rusowsky--malibu": {
    "artistId": "rusowsky",
    "order": 8,
    "title": "malibU",
    "album": "DAISY",
    "year": "2025",
    "genre": "altpop",
    "genre2": "",
    "key": "Por verificar",
    "bpm": "Por verificar",
    "feel": "Melancolía pegajosa",
    "fuente": "No encontré tonalidad ni tempo confiables. Escúchala y anótalos en tus notas.",
    "musica": {
      "tonalidad": "Por verificar. El piano marca el tono: melancólico pero tierno.",
      "acordes": "El piano es el hilo conductor de toda la canción. rusowsky tiene formación clásica de piano y se nota en lo suave que se mueven los acordes.",
      "ritmo": "Pop electrónico melódico: beat suave y moderno encima del piano.",
      "forma": "Secciones cortas que se repiten como cantos; se siente más como un loop emocional que como verso-coro tradicional.",
      "melodia": "Voz suave y cercana, con frases en inglés y en español.",
      "produccion": "Todo DAISY lo produjo él mismo; en esta canción coescribió con Ruairí O'Flaherty y Nathan Phillips. Producción de cuarto pero pulida: íntima y con brillo. Fue el cuarto sencillo del disco y llegó a doble platino en España."
    },
    "letra": {
      "tema": "Extrañar a alguien que no está: guardar cariño para una persona ausente. Todo DAISY gira en torno al amor, la nostalgia y la melancolía hacia una figura llamada Daisy.",
      "perspectiva": "Primera persona, hablándole a ella.",
      "imagenes": "Un estilo (el de Malibú) como símbolo de la persona: la recuerda por cómo se veía.",
      "rima": "Ligera; le importa más cómo suenan las palabras que rimar.",
      "gancho": "Una frase corta en inglés repetida y una palabra inventada, sin significado, repetida tres veces. El sonido es el gancho, no el sentido."
    },
    "porQuePega": "Usa sonidos sin significado como gancho: el cerebro los repite aunque no signifiquen nada, como un 'la la la'. Junta eso con piano melancólico y sale algo pegajoso y triste a la vez.",
    "vsGenero": "Muy de pop alternativo: experimental en el sonido pero con un gancho simple. Menos narrativa que el R&B, más juego sonoro.",
    "robar": [
      "Inventa una palabra o sílaba como gancho: si suena bien, se queda.",
      "Mezcla dos idiomas para cambiar el color de una frase.",
      "Haz que un instrumento (piano) sea el hilo de toda la canción.",
      "Usa un objeto o un estilo como símbolo de la persona que extrañas."
    ],
    "radar": {
      "armonia": 6,
      "gancho": 8,
      "rima": 3,
      "narrativa": 3,
      "energia": 4,
      "experimento": 7
    }
  }
}

/** Las 6 dimensiones del radar (0–10), en el orden en que giran: arriba y en el sentido del reloj. */
export const DIMENSIONES = [
  { id: 'armonia', nombre: 'Armonía', que: 'cuánto color y sorpresa tienen los acordes' },
  { id: 'gancho', nombre: 'Gancho', que: 'qué tan rápido se te pega' },
  { id: 'rima', nombre: 'Rima', que: 'densidad y juego de las rimas' },
  { id: 'narrativa', nombre: 'Narrativa', que: 'cuánto cuenta una historia o una escena' },
  { id: 'energia', nombre: 'Energía', que: 'empuje, volumen y ganas de moverse' },
  { id: 'experimento', nombre: 'Experimento', que: 'cuánto rompe la forma o el sonido de su género' },
]

/**
 * Perfiles TÍPICOS de cada género: un promedio aproximado para comparar, no una regla. Los ids son los que usan
 * `genre` y `genre2` de las canciones.
 */
export const GENEROS = {
  rnb_alt: {
    nombre: 'R&B alternativo / neo-soul',
    corto: 'R&B alternativo',
    order: 1,
    tempo: '60–95 BPM, muchas veces con columpio (swing) o tresillos.',
    armonia: 'Acordes de séptima y novena, préstamos del modo menor y progresiones que no terminan de cerrar: suena íntimo y abierto.',
    letra: 'Primera persona y tono confesional: relaciones, deseo, memoria. Más imágenes y sensaciones que historias completas.',
    forma: 'Verso y coro flexibles; a veces sin coro que regrese, con interludios, cambios de beat y finales abiertos.',
    sonido: 'Rhodes y sintes cálidos, bajo redondo, batería suave o programada con swing; la voz cerca y con capas.',
    radar: { armonia: 7, gancho: 5, rima: 4, narrativa: 6, energia: 4, experimento: 6 },
  },
  hiphop: {
    nombre: 'Hip-hop / rap',
    corto: 'hip-hop',
    order: 2,
    tempo: '80–100 BPM en el boom bap; 130–160 contando doble en el trap (se siente a la mitad).',
    armonia: 'Un loop de 1 a 4 acordes o un sample que se repite: la armonía es el fondo y la voz manda.',
    letra: 'Rima densa: internas, multisílabas y juegos de palabras. Crónica personal, actitud y detalles concretos.',
    forma: 'Versos largos (16 compases) y un coro corto (hook) que se repite; a veces puente o cambio de beat.',
    sonido: 'Batería al frente, bajo o 808, sample o loop; mucho espacio para la voz.',
    radar: { armonia: 3, gancho: 6, rima: 9, narrativa: 7, energia: 6, experimento: 4 },
  },
  reggaeton: {
    nombre: 'Reggaetón / dembow',
    corto: 'reggaetón',
    order: 3,
    tempo: '88–100 BPM en el reggaetón; el dembow dominicano corre más rápido (110–130).',
    armonia: '2 a 4 acordes en loop, muchas veces menores: la armonía acompaña y el ritmo es el protagonista.',
    letra: 'Fiesta, deseo y desamor con frases cortas, repetibles y mucho habla de la calle.',
    forma: 'Coro temprano que vuelve mucho, versos cortos y cambios de flow; canciones de unos 3 minutos.',
    sonido: 'El patrón dembow (tresillo 3 + 3 + 2) con bombo en cada tiempo, sintes y voces con autotune.',
    radar: { armonia: 2, gancho: 9, rima: 6, narrativa: 3, energia: 8, experimento: 3 },
  },
  pop: {
    nombre: 'Pop',
    corto: 'pop',
    order: 4,
    tempo: '90–130 BPM, casi siempre cuadrado y bailable.',
    armonia: 'Progresiones de 4 acordes de la tonalidad (I–V–vi–IV y sus rotaciones) que se repiten toda la canción.',
    letra: 'Directa y universal: amor, desamor, autoestima. El título vive dentro del coro.',
    forma: 'Verso, pre-coro, coro, verso, pre-coro, coro, puente y coro final; el coro llega antes del minuto.',
    sonido: 'Pulido y brillante, voz al frente, capas que crecen hacia el coro.',
    radar: { armonia: 4, gancho: 9, rima: 5, narrativa: 5, energia: 7, experimento: 3 },
  },
  regional: {
    nombre: 'Regional mexicano',
    corto: 'regional mexicano',
    order: 5,
    tempo: 'Baladas y rancheras lentas (60–80); corridos y cumbias más rápidos (90–140), muchas veces en 3/4 o 6/8.',
    armonia: 'Mayores con dominantes claras (I–IV–V7) y cadencias que siempre vuelven a casa.',
    letra: 'Narrativa: los corridos cuentan historias; las baladas y rancheras, amor y despecho con rima consonante clara.',
    forma: 'Estrofas que se repiten con intro e interludios instrumentales (trompetas, requinto, acordeón).',
    sonido: 'Mariachi, banda, norteño o sierreño: instrumentos acústicos y metales tocados en vivo.',
    radar: { armonia: 5, gancho: 7, rima: 7, narrativa: 8, energia: 5, experimento: 2 },
  },
  altpop: {
    nombre: 'Pop alternativo / bedroom',
    corto: 'pop alternativo',
    order: 6,
    tempo: '70–120 BPM, muy variable.',
    armonia: 'Acordes con color (sus, add9, préstamos) en loops de piano o guitarra.',
    letra: 'Íntima y a veces fragmentada; el sonido de las palabras pesa tanto como su sentido; mezcla de idiomas.',
    forma: 'Libre: secciones cortas, loops y canciones breves, muchas sin puente.',
    sonido: 'Producción casera pero cuidada: texturas, glitch, voces procesadas.',
    radar: { armonia: 6, gancho: 6, rima: 3, narrativa: 4, energia: 4, experimento: 8 },
  },
  caribe: {
    nombre: 'Raíces caribeñas',
    corto: 'raíces caribeñas',
    order: 7,
    tempo: 'Plena y salsa alrededor de 90–110 (contando la clave); bachata 120–130.',
    armonia: 'Pocos acordes (I–IV–V) con dominantes, herencia del son y del bolero.',
    letra: 'Crónica del barrio y de la vida diaria, con llamada y respuesta entre el solista y el coro.',
    forma: 'Pregón (solista) y coro que contesta; una parte de improvisación o montuno que sube la energía.',
    sonido: 'Percusión de mano (panderos, congas, güiro), guitarras o tres y metales.',
    radar: { armonia: 4, gancho: 7, rima: 6, narrativa: 7, energia: 8, experimento: 3 },
  },
}

// ---------------------------------------------------------------------------
// Ayudas
// ---------------------------------------------------------------------------

const porOrden = (a, b) => (a.order ?? 99) - (b.order ?? 99)

/** Artistas en orden, con su id. */
export const listaArtistas = () =>
  Object.entries(ARTISTAS)
    .map(([id, a]) => ({ id, ...a }))
    .sort(porOrden)

/** Canciones de un artista (o todas), en orden, con su id. */
export const listaCanciones = (artistId = null) =>
  Object.entries(CANCIONES)
    .map(([id, c]) => ({ id, ...c }))
    .filter((c) => !artistId || c.artistId === artistId)
    .sort(porOrden)

/** Géneros en orden, con su id. */
export const listaGeneros = () =>
  Object.entries(GENEROS)
    .map(([id, g]) => ({ id, ...g }))
    .sort(porOrden)

/** Canciones cuyo género principal o secundario es este. */
export const cancionesDeGenero = (genero) => listaCanciones().filter((c) => c.genre === genero || c.genre2 === genero)

/** Promedio del radar de las canciones de un artista (con un decimal). */
export function radarArtista(artistId) {
  const suyas = listaCanciones(artistId)
  return Object.fromEntries(
    DIMENSIONES.map(({ id }) => [id, suyas.length ? Math.round((suyas.reduce((s, c) => s + (c.radar?.[id] ?? 0), 0) / suyas.length) * 10) / 10 : 0]),
  )
}

/** «Pink + White» → búsqueda en Genius y en Spotify (o el link directo si la canción lo trae). */
export function enlaces(cancion) {
  const q = encodeURIComponent(`${ARTISTAS[cancion.artistId]?.name ?? ''} ${cancion.title}`.trim())
  return {
    genius: cancion.genius || `https://genius.com/search?q=${q}`,
    spotify: cancion.spotify || `https://open.spotify.com/search/${q}`,
  }
}

/**
 * Algo comparable: 'c:<canción>', 'a:<artista>' o 'g:<género>' → { clave, tipo, id, nombre, detalle, radar, punteada }
 * (o null si no existe). Los géneros van con línea punteada (son un perfil típico, no una obra).
 */
export function comparable(clave) {
  const [tipo, id] = String(clave ?? '').split(':')
  if (tipo === 'c' && CANCIONES[id]) {
    const c = CANCIONES[id]
    return { clave, tipo, id, nombre: c.title, detalle: ARTISTAS[c.artistId]?.name ?? '', radar: c.radar, punteada: false }
  }
  if (tipo === 'a' && ARTISTAS[id]) return { clave, tipo, id, nombre: ARTISTAS[id].name, detalle: 'Promedio del artista', radar: radarArtista(id), punteada: false }
  if (tipo === 'g' && GENEROS[id]) return { clave, tipo, id, nombre: GENEROS[id].nombre, detalle: 'Perfil típico del género', radar: GENEROS[id].radar, punteada: true }
  return null
}

/** Diferencias de A − B por dimensión, de la mayor a la menor (en valor absoluto). */
export function diferencias(a, b) {
  return DIMENSIONES.map((d) => ({ ...d, a: a[d.id] ?? 0, b: b[d.id] ?? 0, dif: Math.round(((a[d.id] ?? 0) - (b[d.id] ?? 0)) * 10) / 10 })).sort(
    (x, y) => Math.abs(y.dif) - Math.abs(x.dif),
  )
}

/** Valor del radar en texto (sin «.0»). */
export const valor = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1))
