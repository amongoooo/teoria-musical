// HISTORIA DE LA MÚSICA (Herramientas › #/historia; pages/Historia.jsx): el árbol de los géneros de 1600 a hoy.
// Pedido del usuario (2026-12-19; nació como artefacto: https://claude.ai/artifact/Q8fQcTRFimZWkoRuQhiVJ9).
//
// Cada género: id, n (nombre), y (año en que nace o se nombra), f (familia: FAMILIAS), o (origen), p (de qué géneros
// viene), pk (su mejor época [desde, hasta]), im (IMPACTO en el mundo 1–10 = tamaño del punto), pr (PRESENCIA en el
// tiempo, 'año:valor …' de 0 a 10 respecto a la música de su época = la mancha detrás del punto; el último año 2026 = hoy),
// rg (REGIONES 'región:peso …', 3 = origen, 2 = muy presente, 1 = presente = las manchas del fondo), d (qué es),
// s (cómo suena), g (por qué gustó), a (los que más influyeron), x (también aportaron).
// Impacto y presencia son ESTIMACIONES (ventas, listas, radio, streaming): no hay una cifra comparable entre épocas.
// Para agregar un género: una línea en GENEROS (sus `p` deben existir; la prueba docs/pruebas/historia.mjs lo revisa) y,
// si quieres sus barritas en el mapa, los años de sus artistas en EPOCAS. Los inventos van en INVENTOS (con su carril).

/** Familias = las bandas del eje vertical, de arriba abajo. Colores de la paleta con nombre (muchos colores distintos). */
export const FAMILIAS = [
  ['clasica', 'Clásica y Europa', 'var(--color-zinc-500)'],
  ['pop', 'Pop', 'var(--color-rosa)'],
  ['rock', 'Rock', 'var(--color-rojo)'],
  ['folk', 'Country y folk', 'var(--color-pizarra)'],
  ['blues', 'Blues y jazz', 'var(--color-azul)'],
  ['raices', 'Raíces africanas e indígenas', 'var(--color-tierra)'],
  ['soul', 'Gospel, soul y R&B', 'var(--color-naranja)'],
  ['hiphop', 'Hip hop', 'var(--color-zinc-800)'],
  ['elec', 'Electrónica', 'var(--color-morado)'],
  ['caribe', 'Caribe', 'var(--color-celeste)'],
  ['urbano', 'Urbano latino', 'var(--color-fucsia)'],
  ['latam', 'Latinoamérica y México', 'var(--color-turquesa)'],
  ['global', 'Del mundo', 'var(--color-indigo)'],
].map(([id, nombre, color]) => ({ id, nombre, color }))

/** Regiones del mundo (manchas del fondo). */
export const REGIONES = [
  ['africa', 'África', 'var(--color-tierra)'],
  ['europa', 'Europa', 'var(--color-zinc-500)'],
  ['ruk', 'Reino Unido e Irlanda', 'var(--color-morado)'],
  ['eeuu', 'EE. UU. y Canadá', 'var(--color-azul)'],
  ['caribe', 'Caribe', 'var(--color-celeste)'],
  ['mexico', 'México', 'var(--color-rosa)'],
  ['sudam', 'Sudamérica', 'var(--color-naranja)'],
  ['asia', 'Asia', 'var(--color-rojo)'],
].map(([id, nombre, color]) => ({ id, nombre, color }))

export const GENEROS = [
  {id: "africa", n: "Ritmos de África occidental", y: 1600, f: "raices", o: "África occidental y central → América (siglos XVI–XIX)", p: [], pk: [1600,1900], im: 9, pr: "1600:7 1800:8 1900:5 2026:3", rg: "africa:3 caribe:1 eeuu:1", d: "Millones de personas esclavizadas llevaron a América sus tambores, cantos y danzas. Casi toda la música popular de hoy tiene algo de aquí.", s: "Polirritmia, llamada y respuesta, tambores y el patrón 3 + 3 + 2 (tresillo y clave).", g: "Ritmo hecho para el cuerpo y para cantar en grupo.", a: ["Griots mandinga (tradición oral de Malí y Senegal)","Tambores batá yoruba","Tradición bantú del Congo"], x: ["Babatunde Olatunji (Drums of Passion, 1959)","Toumani Diabaté (kora)","Ali Farka Touré (blues del desierto)"]},
  {id: "indigena", n: "Música indígena de América", y: 1600, f: "raices", o: "Mesoamérica y los Andes", p: [], pk: [1600,1900], im: 4, pr: "1600:6 1800:4 1900:2 2026:1", rg: "mexico:3 sudam:2", d: "Flautas, caracoles, tambores y melodías de los pueblos originarios; se mezclaron con lo español y lo africano.", s: "Percusión de madera y barro (teponaztli, huéhuetl), alientos, melodías pentatónicas.", g: "Lo ritual y lo comunitario: música para ceremonias y fiestas.", a: ["Música mexica y maya","Tradición andina (quena, zampoña)","Sones y danzas rarámuri, wixárika y purépecha"], x: ["Carlos Chávez (Sinfonía india, 1936)","Los Kjarkas","Lila Downs"]},
  {id: "europa", n: "Música clásica europea", y: 1600, f: "clasica", o: "Europa (barroco, clasicismo, romanticismo)", p: [], pk: [1600,1910], im: 10, pr: "1600:7 1750:9 1880:10 1910:8 1950:5 2026:3", rg: "europa:3", d: "Música escrita en partitura: orquestas, óperas y la armonía de tónica, subdominante y dominante que todavía usan las canciones pop.", s: "Escalas mayor y menor, acordes que crean tensión y resuelven, orquesta.", g: "Emoción grande y arquitectura: melodías que construyen y resuelven.", a: ["Johann Sebastian Bach","Wolfgang Amadeus Mozart","Ludwig van Beethoven","Frédéric Chopin"], x: ["Antonio Vivaldi","Piotr Ilich Chaikovski","Claude Debussy","Juventino Rosas («Sobre las olas», 1888)"]},
  {id: "espana", n: "Música española", y: 1600, f: "latam", o: "España → América colonial", p: [], pk: [1600,1900], im: 6, pr: "1600:6 1800:6 1900:4 2026:2", rg: "europa:3 mexico:1 sudam:1", d: "La guitarra, la décima (versos de diez sílabas) y bailes como el fandango cruzaron el océano y se volvieron son, ranchera y bolero.", s: "Guitarra rasgueada, versos que riman, zapateado; mezcla con lo árabe y lo gitano (de ahí salió el flamenco).", g: "Contar historias cantando y bailar zapateando.", a: ["Fandango y seguidilla","Romances y décimas","Guitarra barroca española"], x: ["Gaspar Sanz (guitarra barroca, 1674)","Santiago de Murcia (Códice Saldívar, hallado en México)"]},
  {id: "folkeu", n: "Folk británico e irlandés", y: 1700, f: "folk", o: "Islas Británicas → montes Apalaches (EE. UU.)", p: [], pk: [1700,1900], im: 5, pr: "1700:6 1850:5 1900:3 2026:1", rg: "ruk:3 eeuu:1", d: "Baladas y bailes de violín que los colonos llevaron a las montañas de Estados Unidos; de ahí sale el country.", s: "Violín, baladas que cuentan una historia, melodías sencillas.", g: "Historias cantadas que todos podían aprender de oído.", a: ["Baladas tradicionales («Scarborough Fair»)","Jigs y reels irlandeses","Cantos de los Apalaches"], x: ["The Chieftains","The Pogues","The Dubliners"]},
  {id: "polka", n: "Polka y vals", y: 1835, f: "folk", o: "Bohemia y Austria → Texas y el norte de México", p: ["europa"], pk: [1840,1910], im: 4, pr: "1835:3 1870:6 1910:4 1950:2 2026:1", rg: "europa:3 eeuu:1 mexico:1", d: "Bailes de salón europeos. Inmigrantes checos y alemanes llevaron la polka y el acordeón a Texas y Nuevo León.", s: "Compás de 2 (polka) o de 3 (vals), acordeón, bajo que marca «um-pa».", g: "Fáciles de bailar en pareja.", a: ["Johann Strauss II (valses)","Bandas de inmigrantes checos y alemanes"], x: ["Frankie Yankovic","Juventino Rosas"]},
  {id: "espirituales", n: "Espirituales y cantos de trabajo", y: 1800, f: "soul", o: "Sur de EE. UU.", p: ["africa","europa"], pk: [1800,1920], im: 6, pr: "1800:3 1870:6 1920:4 1960:2 2026:1", rg: "eeuu:3 africa:1", d: "Las personas esclavizadas mezclaron himnos cristianos con la llamada y respuesta africana para cantar en el campo y en la iglesia.", s: "Voces en coro, llamada y respuesta, notas «blue» que no están en la escala europea.", g: "Esperanza y resistencia cantadas en grupo.", a: ["Fisk Jubilee Singers (1871)","«Swing Low, Sweet Chariot»","Cantos de trabajo (work songs)"], x: ["Harry T. Burleigh","Paul Robeson","Marian Anderson"]},
  {id: "habanera", n: "Contradanza y habanera", y: 1830, f: "latam", o: "Cuba", p: ["europa","africa","espana"], pk: [1840,1900], im: 5, pr: "1830:3 1860:6 1900:4 1930:1", rg: "caribe:3 europa:1", d: "La contradanza europea tocada en Cuba con el tresillo africano. De su ritmo salen el tango, el danzón y el «toque español» del jazz.", s: "Ritmo de habanera (3 + 3 + 2), piano y orquesta de salón.", g: "Elegante pero con balanceo.", a: ["Manuel Saumell","Ignacio Cervantes","Sebastián Iradier («La paloma», 1863)"], x: ["Georges Bizet (la habanera de «Carmen», 1875)"]},
  {id: "ragtime", n: "Ragtime", y: 1895, f: "blues", o: "Misuri, EE. UU.", p: ["espirituales","europa","habanera"], pk: [1897,1918], im: 5, pr: "1895:2 1905:7 1918:3 1930:1 2026:.5", rg: "eeuu:3", d: "Piano «desgarrado»: la mano izquierda marcha como una banda y la derecha sincopa. Primer ritmo afroamericano que conquistó a todo el país.", s: "Piano solo, síncopa en la melodía, bajo que alterna.", g: "Síncopa: la melodía llega antes del pulso y dan ganas de moverse.", a: ["Scott Joplin («The Entertainer», 1902)","James Scott","Joseph Lamb"], x: ["Eubie Blake","Jelly Roll Morton"]},
  {id: "danzon", n: "Danzón", y: 1879, f: "latam", o: "Matanzas, Cuba → Veracruz y Ciudad de México", p: ["habanera"], pk: [1900,1950], im: 4, pr: "1879:2 1910:5 1940:5 1960:2 2026:1", rg: "caribe:3 mexico:2", d: "Baile de pareja elegante nacido en Cuba que en México se volvió de salón; en el Salón Los Ángeles de la Ciudad de México todavía se baila.", s: "Orquesta típica o danzonera, güiro, ritmo de cinquillo, partes que se repiten.", g: "Bailar pegado y con pausas: la elegancia.", a: ["Miguel Faílde («Las alturas de Simpson», 1879)","Antonio María Romeu","Acerina y su Danzonera"], x: ["Arturo Márquez («Danzón n.º 2», 1994)","Danzonera Dimas","Israel «Cachao» López"]},
  {id: "tango", n: "Tango", y: 1890, f: "latam", o: "Buenos Aires y Montevideo", p: ["habanera","europa"], pk: [1915,1955], im: 6, pr: "1890:2 1920:6 1945:7 1960:3 2000:2 2026:2", rg: "sudam:3 europa:1", d: "Nació en los arrabales con inmigrantes europeos y la milonga criolla; pasó de los bares de puerto a los salones de París.", s: "Bandoneón, violines, piano, marcato fuerte, melancolía.", g: "Drama y nostalgia: un baile de abrazo.", a: ["Carlos Gardel","Aníbal Troilo","Astor Piazzolla (nuevo tango)","Osvaldo Pugliese"], x: ["Juan D'Arienzo","Roberto Goyeneche","Gotan Project (electrotango)"]},
  {id: "sonmex", n: "Son mexicano", y: 1800, f: "latam", o: "Veracruz, Jalisco, la Huasteca", p: ["espana","indigena","africa"], pk: [1850,1950], im: 5, pr: "1800:3 1880:5 1940:4 1970:2 2026:1.5", rg: "mexico:3", d: "Son jarocho, son huasteco y son jalisciense: guitarras, arpa, violines y zapateado. Del son de Jalisco sale el mariachi.", s: "Jarana, requinto, arpa, violín, zapateado; ritmo que alterna 6/8 y 3/4.", g: "Fiesta, versos improvisados y baile en tarima.", a: ["«La bamba» (son jarocho tradicional)","Trío Huasteco","Mariachi tradicional de Cocula"], x: ["Los Cojolites","Son de Madera","Ritchie Valens («La Bamba», 1958)"]},
  {id: "bolero", n: "Bolero", y: 1885, f: "latam", o: "Santiago de Cuba → México", p: ["habanera","espana"], pk: [1930,1965], im: 7, pr: "1885:1 1930:5 1950:8 1970:4 1995:3 2026:2", rg: "caribe:2 mexico:3 sudam:1", d: "La canción de amor por excelencia. Nació en la trova cubana y en México vivió su época de oro con los tríos y la radio.", s: "Guitarras con requinto, voces en armonía, maracas, tempo lento.", g: "Romance y letras poéticas: se canta al oído.", a: ["Agustín Lara","Trío Los Panchos","Consuelo Velázquez («Bésame mucho», 1940)","Armando Manzanero"], x: ["José «Pepe» Sánchez («Tristezas», 1883)","Benny Moré","Lucho Gatica","Luis Miguel («Romance», 1991)"]},
  {id: "tinpan", n: "Canción de Broadway", y: 1885, f: "pop", o: "Nueva York (Tin Pan Alley)", p: ["europa","polka"], pk: [1910,1950], im: 7, pr: "1885:2 1920:7 1945:6 1960:2 2026:1", rg: "eeuu:3", d: "Desde 1885 las editoriales de Nueva York se juntaron en una calle (Tin Pan Alley) a fabricar canciones para vender partituras y luego discos: nace la canción pop de estrofa y estribillo. Empezó con valses como «After the Ball» (1892) y después se llenó de ragtime («Alexander's Ragtime Band», 1911).", s: "Piano, orquesta, forma AABA de 32 compases, melodías pegajosas.", g: "Melodías fáciles de recordar y cantar en casa.", a: ["George Gershwin","Irving Berlin","Cole Porter"], x: ["Jerome Kern","Rodgers y Hart","Harold Arlen («Over the Rainbow», 1939)"]},
  {id: "blues", n: "Blues del Delta", y: 1900, f: "blues", o: "Delta del Misisipi", p: ["espirituales","africa"], pk: [1920,1945], im: 8, pr: "1900:2 1925:5 1945:4 1965:3 2026:1.5", rg: "eeuu:3 africa:1", d: "Una voz con guitarra contando penas en 12 compases. El primer blues que se vendió en grande fue «Crazy Blues» de Mamie Smith (1920).", s: "Forma de 12 compases (I–IV–V), notas «blue», guitarra con slide.", g: "Cantar el dolor hace que pese menos: honestidad.", a: ["Robert Johnson","Bessie Smith","Ma Rainey","Charley Patton"], x: ["Son House","Lead Belly","Mamie Smith","W. C. Handy («St. Louis Blues», 1914)"]},
  {id: "jazz", n: "Jazz de Nueva Orleans", y: 1912, f: "blues", o: "Nueva Orleans", p: ["ragtime","blues","habanera"], pk: [1917,1932], im: 8, pr: "1912:2 1925:7 1935:5 1950:3 2026:1", rg: "eeuu:3 europa:1", d: "Bandas que improvisan juntas. El primer disco de jazz es de 1917, y Louis Armstrong convirtió el solo en el centro de todo.", s: "Trompeta, clarinete, trombón, banjo y tuba; improvisación colectiva; swing.", g: "Libertad: cada noche suena distinto.", a: ["Louis Armstrong","Jelly Roll Morton","King Oliver","Sidney Bechet"], x: ["Original Dixieland Jass Band (1917)","Bix Beiderbecke","Kid Ory"]},
  {id: "soncubano", n: "Son cubano", y: 1900, f: "latam", o: "Oriente de Cuba → La Habana", p: ["africa","espana"], pk: [1920,1955], im: 6, pr: "1900:2 1930:6 1955:4 1980:2 2026:1", rg: "caribe:3 africa:1", d: "Guitarra española (el tres) con percusión africana: la base de la salsa y del mambo.", s: "Tres, bongó, maracas, claves, bajo que se adelanta al tiempo; patrón de clave.", g: "Bailable y con sabor: la clave te jala.", a: ["Sexteto Habanero","Trío Matamoros","Ignacio Piñeiro","Arsenio Rodríguez"], x: ["Miguelito Valdés","Compay Segundo","Buena Vista Social Club (1997)"]},
  {id: "samba", n: "Samba", y: 1916, f: "global", o: "Río de Janeiro, Brasil", p: ["africa","europa"], pk: [1930,1960], im: 6, pr: "1916:2 1940:6 1960:6 2000:4 2026:3", rg: "sudam:3 africa:1", d: "De las casas de las «tías» bahianas de Río al carnaval. «Pelo telefone» (1916) se considera el primer samba grabado.", s: "Surdo (bombo grave), pandeiro, cavaquinho, compás de 2 con mucha síncopa.", g: "Energía de carnaval para todos.", a: ["Donga («Pelo telefone»)","Cartola","Noel Rosa","Carmen Miranda"], x: ["Pixinguinha","Clara Nunes","Zeca Pagodinho"]},
  {id: "country", n: "Country", y: 1927, f: "folk", o: "Sur de EE. UU. (sesiones de Bristol, 1927)", p: ["folkeu","blues","espirituales"], pk: [1945,2026], im: 8, pr: "1927:2 1950:5 1970:6 1995:7 2010:6 2026:7", rg: "eeuu:3", d: "La música de los Apalaches y de los vaqueros llegó a la radio en 1927. Hoy sigue siendo de lo más vendido en EE. UU.", s: "Guitarra acústica, violín, steel guitar, historias de la vida diaria.", g: "Historias sencillas y voz sincera.", a: ["The Carter Family","Jimmie Rodgers","Hank Williams","Johnny Cash"], x: ["Patsy Cline","Dolly Parton","Willie Nelson","Garth Brooks","Shania Twain","Beyoncé («Cowboy Carter», 2024)"]},
  {id: "gospel", n: "Gospel", y: 1930, f: "soul", o: "Iglesias afroamericanas de Chicago", p: ["espirituales","blues"], pk: [1935,1965], im: 6, pr: "1930:2 1950:6 1970:4 2026:3", rg: "eeuu:3", d: "Thomas A. Dorsey unió el blues con la iglesia. Casi todas las grandes voces del soul aprendieron cantando gospel.", s: "Coro, órgano Hammond, voces con mucho adorno (melisma), aplausos.", g: "Voces enormes que te levantan.", a: ["Thomas A. Dorsey","Mahalia Jackson","Sister Rosetta Tharpe","The Soul Stirrers"], x: ["Sam Cooke","Aretha Franklin (de niña)","Kirk Franklin"]},
  {id: "mariachi", n: "Mariachi y ranchera", y: 1930, f: "latam", o: "Jalisco → Ciudad de México", p: ["sonmex"], pk: [1935,1975], im: 7, pr: "1930:3 1950:8 1970:6 1990:5 2026:4", rg: "mexico:3 sudam:1", d: "El cine de oro y la radio XEW volvieron al mariachi el sonido de México. La ranchera canta amor, orgullo y despecho.", s: "Trompetas, violines, vihuela, guitarrón; voz potente con grito.", g: "Sentimiento a todo pulmón: para cantar en la fiesta y en el duelo.", a: ["Jorge Negrete","Pedro Infante","José Alfredo Jiménez","Lucha Reyes"], x: ["Mariachi Vargas de Tecalitlán","Lola Beltrán","Vicente Fernández","Rocío Dúrcal","Christian Nodal"]},
  {id: "norteno", n: "Norteño y corrido", y: 1928, f: "latam", o: "Nuevo León, Tamaulipas y Texas", p: ["polka","sonmex"], pk: [1955,2010], im: 6, pr: "1928:1 1960:4 1990:6 2010:5 2026:5", rg: "mexico:3 eeuu:1", d: "El acordeón de la polka y el bajo sexto se juntaron con el corrido, que cuenta historias desde la Revolución de 1910.", s: "Acordeón, bajo sexto, tololoche o bajo eléctrico, ritmo de polka o vals; letras que narran.", g: "Historias del pueblo, de amor y de valientes.", a: ["Los Alegres de Terán","Ramón Ayala","Los Tigres del Norte","Cornelio Reyna"], x: ["Lydia Mendoza","Los Cadetes de Linares","Intocable","Grupo Frontera"]},
  {id: "banda", n: "Banda sinaloense", y: 1938, f: "latam", o: "Mazatlán, Sinaloa", p: ["polka","europa"], pk: [1990,2026], im: 6, pr: "1938:1 1970:2 1995:6 2010:6 2026:6", rg: "mexico:3 eeuu:1", d: "Bandas de viento de influencia alemana. Banda El Recodo nació en 1938; en los 90 la banda y la technobanda llenaron México.", s: "Tuba en el bajo, trompetas, clarinetes, trombones, tambora.", g: "Potencia de metales en vivo: suena a fiesta.", a: ["Banda El Recodo","Banda MS","La Arrolladora Banda El Limón","Jenni Rivera"], x: ["Banda Machos (technobanda)","Julio Preciado","Calibre 50","Carín León"]},
  {id: "swing", n: "Swing y big bands", y: 1932, f: "blues", o: "Nueva York, Kansas City, Chicago", p: ["jazz","tinpan"], pk: [1935,1946], im: 8, pr: "1932:2 1940:9 1950:3 1970:1 2026:.5", rg: "eeuu:3 europa:1", d: "El jazz se volvió música de baile para multitudes: orquestas de quince músicos en salones enormes. El pop de su tiempo.", s: "Sección de metales, contrabajo que camina, platillo «ching-chi-ching», corcheas con swing.", g: "Swing: ese balanceo largo-corto que invita a bailar.", a: ["Duke Ellington","Count Basie","Benny Goodman","Glenn Miller"], x: ["Ella Fitzgerald","Billie Holiday","Cab Calloway","Chick Webb","Artie Shaw"]},
  {id: "cumbia", n: "Cumbia", y: 1940, f: "latam", o: "Costa caribe de Colombia → toda Latinoamérica", p: ["africa","indigena","espana"], pk: [1960,2026], im: 8, pr: "1940:2 1960:5 1980:6 2000:7 2026:6", rg: "sudam:3 mexico:2 africa:1", d: "Tambores africanos, gaitas indígenas y versos españoles. En México se volvió de todos (con sus propias ramas: la sonidera y la rebajada), en Perú se volvió chicha y en Argentina, villera.", s: "Guacharaca o güiro, tambores, acordeón o teclado, bajo en dos tiempos.", g: "El paso más fácil de bailar del continente.", a: ["Lucho Bermúdez","Andrés Landero","Totó la Momposina","Los Corraleros de Majagual"], x: ["Sonora Dinamita","Celso Piña","Selena","Los Ángeles Azules","Bomba Estéreo"]},
  {id: "crooners", n: "Crooners", y: 1940, f: "pop", o: "EE. UU.", p: ["swing","tinpan"], pk: [1940,1960], im: 7, pr: "1940:4 1955:8 1965:4 2026:1.5", rg: "eeuu:3", d: "El micrófono eléctrico permitió cantar suave y cerca; nació la estrella de voz íntima.", s: "Voz suave al micrófono, orquesta de cuerdas, estándares del cancionero americano.", g: "Una voz que parece cantarte solo a ti.", a: ["Frank Sinatra","Bing Crosby","Nat King Cole","Dean Martin"], x: ["Perry Como","Tony Bennett","Michael Bublé (revival)"]},
  {id: "bebop", n: "Bebop", y: 1944, f: "blues", o: "Nueva York (Harlem)", p: ["swing"], pk: [1945,1955], im: 5, pr: "1944:3 1950:4 1960:2 2026:.8", rg: "eeuu:3", d: "Músicos jóvenes cansados de tocar para bailar crearon un jazz rapidísimo y complejo para escuchar. El jazz se vuelve arte.", s: "Tempos muy rápidos, acordes con extensiones, solos virtuosos, grupos pequeños.", g: "Virtuosismo y sorpresa.", a: ["Charlie Parker","Dizzy Gillespie","Thelonious Monk","Bud Powell"], x: ["Max Roach","Charles Mingus","Sarah Vaughan"]},
  {id: "latinjazz", n: "Jazz latino", y: 1947, f: "latam", o: "Nueva York y La Habana", p: ["bebop","soncubano","rumbacub"], pk: [1947,1965], im: 4, pr: "1947:2 1955:4 1980:3 2026:1", rg: "eeuu:2 caribe:3", d: "Dizzy Gillespie y el conguero cubano Chano Pozo grabaron «Manteca» (1947): la clave cubana entra al jazz.", s: "Congas y bongó con armonía de jazz, metales, clave.", g: "Lo complejo del jazz con el sabor del baile.", a: ["Machito y sus Afro-Cubans","Mario Bauzá","Chano Pozo","Tito Puente"], x: ["Cal Tjader","Chucho Valdés (Irakere)","Arturo Sandoval","Paquito D'Rivera"]},
  {id: "rnb", n: "Rhythm and blues", y: 1947, f: "soul", o: "EE. UU. (de Kansas City a Nueva Orleans)", p: ["swing","blues","gospel"], pk: [1947,1960], im: 6, pr: "1947:3 1955:6 1965:2 2026:.5", rg: "eeuu:3", d: "Las big bands se encogieron a combos con saxofón y ritmo fuerte para bailar. Así se llamó la música negra popular desde 1949.", s: "Saxofón que grita, piano, batería con golpe fuerte en 2 y 4 (backbeat), voz potente.", g: "El backbeat: el golpe en el 2 y el 4 que todavía usamos.", a: ["Louis Jordan","Ray Charles","Fats Domino","Ruth Brown"], x: ["Big Joe Turner","LaVern Baker","The Drifters","Jackie Brenston («Rocket 88», 1951)"]},
  {id: "folk", n: "Folk de protesta", y: 1940, f: "folk", o: "EE. UU.", p: ["folkeu","country","blues"], pk: [1955,1970], im: 6, pr: "1940:2 1963:7 1975:4 2026:2", rg: "eeuu:3 ruk:1", d: "Guitarra y canciones sobre trabajadores, guerra y derechos civiles. Bob Dylan lo llevó a las listas en los 60.", s: "Guitarra acústica, armónica, letras que dicen algo.", g: "La letra importa: canciones con mensaje.", a: ["Woody Guthrie","Pete Seeger","Bob Dylan","Joan Baez"], x: ["Lead Belly","Simon & Garfunkel","Joni Mitchell","Tracy Chapman"]},
  {id: "mambo", n: "Mambo y chachachá", y: 1949, f: "latam", o: "La Habana → Ciudad de México y Nueva York", p: ["soncubano","swing","danzon"], pk: [1949,1960], im: 6, pr: "1949:4 1955:8 1962:2 2026:.7", rg: "caribe:3 mexico:2 eeuu:1", d: "Dámaso Pérez Prado grabó sus mambos en la Ciudad de México; Enrique Jorrín creó el chachachá en 1953. Fiebre mundial.", s: "Metales de big band con percusión cubana, el «¡uh!» de Pérez Prado, cencerro.", g: "Energía y metales para lucirse bailando.", a: ["Pérez Prado («Mambo n.º 5»)","Benny Moré","Enrique Jorrín","Tito Puente"], x: ["Israel «Cachao» López","Orquesta Aragón","Tito Rodríguez","Lou Bega (1999)"]},
  {id: "rockroll", n: "Rock and roll", y: 1954, f: "rock", o: "Memphis, Chicago, Nueva Orleans", p: ["rnb","country","gospel"], pk: [1954,1963], im: 9, pr: "1954:4 1958:9 1965:3 2026:1", rg: "eeuu:3 ruk:1 mexico:1", d: "El R&B negro y el country blanco se cruzaron en la radio, y los adolescentes tuvieron por fin su propia música. Hasta «La bamba» se volvió rock.", s: "Guitarra eléctrica, contrabajo, backbeat muy marcado, piano martillado.", g: "Rebeldía juvenil y ritmo para bailar sin parar.", a: ["Elvis Presley","Chuck Berry","Little Richard","Buddy Holly"], x: ["Sister Rosetta Tharpe","Jerry Lee Lewis","Bo Diddley","Ritchie Valens","Los Teen Tops (México, 1959)"]},
  {id: "cool", n: "Cool y jazz modal", y: 1949, f: "blues", o: "Nueva York y California", p: ["bebop"], pk: [1955,1968], im: 6, pr: "1949:2 1960:6 1975:3 2026:1.5", rg: "eeuu:3", d: "Un jazz más relajado. «Kind of Blue» (1959) de Miles Davis es el disco de jazz más vendido de la historia.", s: "Sonido suave, escalas (modos) en lugar de muchos acordes, espacio.", g: "Elegancia y calma.", a: ["Miles Davis","Dave Brubeck («Take Five», 1959)","John Coltrane","Bill Evans"], x: ["Chet Baker","Gerry Mulligan","Stan Getz"]},
  {id: "chicago", n: "Blues eléctrico", y: 1948, f: "blues", o: "Chicago y Memphis", p: ["blues"], pk: [1950,1965], im: 6, pr: "1948:3 1960:5 1970:3 2026:1", rg: "eeuu:3 ruk:1", d: "Los músicos del Delta migraron al norte y enchufaron la guitarra. Los Rolling Stones tomaron su nombre de una canción de Muddy Waters.", s: "Guitarra eléctrica distorsionada, armónica amplificada, banda completa.", g: "Más volumen y más crudo.", a: ["Muddy Waters","Howlin' Wolf","B. B. King","Willie Dixon"], x: ["Little Walter","John Lee Hooker","Buddy Guy","Etta James"]},
  {id: "experimental", n: "Electrónica experimental", y: 1948, f: "elec", o: "París, Colonia, Londres", p: ["europa"], pk: [1950,1970], im: 3, pr: "1948:1 1965:2 1990:1 2026:1", rg: "europa:3 ruk:1", d: "Pierre Schaeffer grabó sonidos y los cortó en cinta (1948); luego llegaron los osciladores y el sintetizador Moog (1964, en Inventos).", s: "Cintas cortadas, osciladores, ruidos, sintetizadores.", g: "Sonidos que nadie había oído: el futuro.", a: ["Pierre Schaeffer","Karlheinz Stockhausen","Delia Derbyshire (tema de «Doctor Who», 1963)","Wendy Carlos («Switched-On Bach», 1968)"], x: ["Louis y Bebe Barron («Forbidden Planet», 1956)","Raymond Scott","Isao Tomita"]},
  {id: "bossa", n: "Bossa nova", y: 1958, f: "global", o: "Río de Janeiro", p: ["samba","cool"], pk: [1959,1967], im: 6, pr: "1958:2 1964:7 1975:4 2026:2", rg: "sudam:3 eeuu:1", d: "Samba en voz baja con acordes de jazz. «Chega de saudade» (1958) y luego «La chica de Ipanema» le dieron la vuelta al mundo.", s: "Guitarra de nylon con el ritmo de la samba, voz susurrada, acordes de séptima.", g: "Suavidad sofisticada: música para un atardecer.", a: ["João Gilberto","Antônio Carlos Jobim","Vinicius de Moraes","Astrud Gilberto"], x: ["Stan Getz («Getz/Gilberto», 1964)","Elis Regina","Caetano Veloso","Bebel Gilberto"]},
  {id: "ska", n: "Ska", y: 1959, f: "caribe", o: "Kingston, Jamaica", p: ["rnb"], pk: [1960,1967], im: 5, pr: "1959:2 1965:5 1980:4 1997:4 2026:2", rg: "caribe:3 ruk:1 mexico:1", d: "Los jamaiquinos oían R&B de Nueva Orleans en la radio y lo tocaron a su manera, con el acento a contratiempo. Volvió en 1979 (2 Tone) y en México en los 90.", s: "Guitarra y piano en el contratiempo, metales, bajo que camina.", g: "Energía saltarina.", a: ["The Skatalites","Prince Buster","Desmond Dekker","Toots & the Maytals"], x: ["Millie Small («My Boy Lollipop», 1964)","The Specials","Los Fabulosos Cadillacs","Maldita Vecindad","Panteón Rococó"]},
  {id: "rock60", n: "Rock de los 60", y: 1962, f: "rock", o: "Liverpool y Londres (la Invasión británica)", p: ["rockroll","chicago","folk"], pk: [1963,1970], im: 10, pr: "1962:4 1967:10 1975:7 1990:5 2026:4", rg: "ruk:3 eeuu:2", d: "Bandas británicas le devolvieron a EE. UU. su propio blues y rock and roll, con canciones propias. Nace el álbum como obra.", s: "Dos guitarras, bajo, batería, armonías vocales, canciones propias.", g: "Melodías pegajosas y bandas como grupo de amigos.", a: ["The Beatles","The Rolling Stones","The Who","The Beach Boys"], x: ["The Kinks","The Byrds","The Animals","Los Locos del Ritmo (México)"]},
  {id: "soul", n: "Soul y Motown", y: 1959, f: "soul", o: "Detroit y Memphis", p: ["gospel","rnb"], pk: [1960,1975], im: 8, pr: "1959:3 1967:8 1975:6 1985:3 2026:2", rg: "eeuu:3", d: "Las voces del gospel cantando de amor y de derechos civiles. Motown (1959) fue una fábrica de éxitos.", s: "Voz con toda el alma, metales, bajo melódico, coros.", g: "Emoción a flor de piel, con ritmo.", a: ["Aretha Franklin","Sam Cooke","Otis Redding","Marvin Gaye"], x: ["Stevie Wonder","The Supremes","Smokey Robinson","Al Green","Amy Winehouse (revival)"]},
  {id: "funk", n: "Funk", y: 1965, f: "soul", o: "EE. UU.", p: ["soul","rnb"], pk: [1967,1980], im: 7, pr: "1965:3 1972:7 1980:5 1995:2 2026:2", rg: "eeuu:3 africa:1", d: "James Brown puso todo el peso en el primer tiempo («on the one»): cada instrumento se volvió un tambor. Sus breaks son la base del hip hop.", s: "Bajo con slap, guitarra rasgueada corta, metales cortantes, un groove que se repite.", g: "Groove: un patrón que se repite y te atrapa el cuerpo.", a: ["James Brown","Sly & the Family Stone","Parliament-Funkadelic","Earth, Wind & Fire"], x: ["The Meters","Kool & the Gang","Prince","Chic","Vulfpeck"]},
  {id: "psico", n: "Rock psicodélico", y: 1966, f: "rock", o: "San Francisco y Londres", p: ["rock60","chicago","india"], pk: [1966,1972], im: 7, pr: "1966:5 1969:8 1975:3 2010:2 2026:2", rg: "eeuu:2 ruk:3", d: "Experimentos en el estudio, solos largos y Woodstock (1969), donde Santana mezcló el rock con percusión latina.", s: "Distorsión, efectos (fuzz, wah, cinta al revés), canciones largas, sitar.", g: "Un viaje sonoro: nada sonaba igual.", a: ["Jimi Hendrix","Pink Floyd","The Doors","Jefferson Airplane"], x: ["Cream","Janis Joplin","Santana","Grateful Dead","Tame Impala (revival)"]},
  {id: "balada", n: "Balada romántica", y: 1965, f: "latam", o: "España, México y Sudamérica", p: ["bolero","crooners"], pk: [1968,1992], im: 7, pr: "1965:3 1978:8 1990:6 2005:3 2026:2", rg: "europa:2 mexico:3 sudam:2", d: "El bolero con orquesta moderna y la televisión: los grandes cantantes de amor de la época de tus abuelos.", s: "Voz potente al centro, cuerdas, piano, crescendo al final.", g: "Canciones de amor para cantar con todo.", a: ["José José","Juan Gabriel","Camilo Sesto","Raphael"], x: ["Rocío Dúrcal","Julio Iglesias","Roberto Carlos","Emmanuel","José Luis Perales"]},
  {id: "reggae", n: "Reggae", y: 1968, f: "caribe", o: "Kingston, Jamaica", p: ["rocksteady"], pk: [1972,1985], im: 8, pr: "1968:2 1978:7 1990:5 2026:3", rg: "caribe:3 ruk:1 africa:1 sudam:1", d: "Del ska al rocksteady y luego al reggae, más lento. Bob Marley lo llevó a todo el mundo con mensajes de paz y rastafari.", s: "Bajo profundo y melódico, guitarra en el contratiempo, batería «one drop».", g: "Bajo grave y calma con mensaje.", a: ["Bob Marley & The Wailers","Peter Tosh","Jimmy Cliff","Toots & the Maytals"], x: ["Burning Spear","Gregory Isaacs","UB40","Gondwana (Chile)","Los Pericos (Argentina)"]},
  {id: "nuevacancion", n: "Nueva canción y trova", y: 1965, f: "latam", o: "Chile, Argentina, Cuba", p: ["folk","espana","indigena"], pk: [1965,1985], im: 4, pr: "1965:2 1975:5 1990:2 2026:1", rg: "sudam:3 caribe:1", d: "Instrumentos andinos y guitarra para cantar la realidad de Latinoamérica.", s: "Guitarra, charango, quena, bombo legüero; letras poéticas y políticas.", g: "Identidad y conciencia.", a: ["Violeta Parra","Víctor Jara","Mercedes Sosa","Silvio Rodríguez"], x: ["Pablo Milanés","Atahualpa Yupanqui","Inti-Illimani","Amparo Ochoa (México)"]},
  {id: "hardrock", n: "Hard rock", y: 1968, f: "rock", o: "Reino Unido", p: ["psico","chicago"], pk: [1969,1985], im: 8, pr: "1968:4 1980:8 1990:6 2026:3", rg: "ruk:3 eeuu:2", d: "Blues eléctrico más fuerte y más pesado: riffs de guitarra que se cantan como una melodía.", s: "Riff de guitarra distorsionada, voz aguda y potente, batería pesada.", g: "Potencia y riffs que se te quedan.", a: ["Led Zeppelin","Deep Purple","Queen","AC/DC"], x: ["Aerosmith","Guns N' Roses","Van Halen","El Tri (México)"]},
  {id: "salsa", n: "Salsa", y: 1967, f: "latam", o: "Nueva York (puertorriqueños y cubanos)", p: ["soncubano","mambo","latinjazz","bomba"], pk: [1970,2000], im: 7, pr: "1967:3 1978:7 1995:7 2010:4 2026:4", rg: "eeuu:2 caribe:3 sudam:2", d: "El son cubano reinventado en el barrio latino de Nueva York. El sello Fania la volvió fenómeno mundial.", s: "Clave, piano en montuno, congas y timbales, trombones, coro y soneo.", g: "Sabor y orgullo de barrio.", a: ["Héctor Lavoe","Willie Colón","Celia Cruz","Rubén Blades"], x: ["Johnny Pacheco","Eddie Palmieri","Grupo Niche","Joe Arroyo","Marc Anthony"]},
  {id: "prog", n: "Rock progresivo", y: 1969, f: "rock", o: "Reino Unido", p: ["psico","europa"], pk: [1970,1978], im: 5, pr: "1969:3 1974:6 1985:2 2026:1", rg: "ruk:3 europa:1", d: "Rock con ambición de música clásica: discos conceptuales, compases raros y canciones de veinte minutos.", s: "Teclados (Mellotron, Moog), compases irregulares, suites largas.", g: "Discos para escuchar enteros: el viaje.", a: ["King Crimson","Pink Floyd («The Dark Side of the Moon», 1973)","Yes","Genesis"], x: ["Rush","Emerson, Lake & Palmer","Jethro Tull","Tool"]},
  {id: "metal", n: "Heavy metal", y: 1970, f: "rock", o: "Birmingham, Inglaterra", p: ["hardrock"], pk: [1975,1995], im: 8, pr: "1970:2 1985:7 1995:6 2026:4", rg: "ruk:3 eeuu:2 europa:2", d: "Black Sabbath (1970) bajó la afinación y oscureció el sonido. Después vinieron el thrash, el death y mil ramas más.", s: "Guitarras muy distorsionadas y graves, doble bombo, voz potente o gutural.", g: "Intensidad y desahogo.", a: ["Black Sabbath","Judas Priest","Iron Maiden","Metallica"], x: ["Motörhead","Slayer","Pantera","Sepultura (Brasil)","Rammstein"]},
  {id: "fusion", n: "Jazz fusión", y: 1969, f: "blues", o: "EE. UU.", p: ["cool","funk","psico"], pk: [1970,1980], im: 4, pr: "1969:2 1975:5 1985:2 2026:1", rg: "eeuu:3", d: "Miles Davis enchufó el jazz con «Bitches Brew»: instrumentos eléctricos, rock y funk.", s: "Piano eléctrico, bajo eléctrico, grooves de funk, solos largos.", g: "Virtuosismo con groove.", a: ["Miles Davis","Herbie Hancock («Head Hunters», 1973)","Weather Report","Chick Corea"], x: ["Mahavishnu Orchestra","Jaco Pastorius","Snarky Puppy"]},
  {id: "afrobeat", n: "Afrobeat", y: 1970, f: "global", o: "Lagos, Nigeria", p: ["funk","africa","cool","highlife"], pk: [1970,1985], im: 4, pr: "1970:3 1977:5 1990:2 2026:2", rg: "africa:3", d: "Fela Kuti juntó el highlife de África occidental con el funk de James Brown y el jazz, con letras contra el gobierno.", s: "Grooves larguísimos, metales, polirritmia, guitarras entrelazadas.", g: "Trance de baile con mensaje.", a: ["Fela Kuti","Tony Allen"], x: ["Ebo Taylor","Femi Kuti","Antibalas"]},
  {id: "kraftwerk", n: "Electrónica pionera", y: 1970, f: "elec", o: "Düsseldorf, Alemania", p: ["experimental","krautrock"], pk: [1974,1984], im: 5, pr: "1970:1 1980:4 1990:2 2026:1", rg: "europa:3 asia:1", d: "Kraftwerk hizo canciones pop solo con máquinas. Sin ellos no habría synth-pop, techno ni hip hop electrónico.", s: "Sintetizadores, cajas de ritmos, voces robóticas (vocoder), repetición.", g: "Precisión y futuro.", a: ["Kraftwerk","Giorgio Moroder","Jean-Michel Jarre","Yellow Magic Orchestra"], x: ["Can","Tangerine Dream","Vangelis"]},
  {id: "dub", n: "Dub", y: 1970, f: "caribe", o: "Kingston, Jamaica", p: ["reggae"], pk: [1972,1982], im: 4, pr: "1970:2 1977:4 1990:2 2026:2", rg: "caribe:3 ruk:1", d: "Los ingenieros jamaiquinos quitaron la voz, subieron el bajo y llenaron todo de eco: nace el remix. Sus sound systems inspiraron al hip hop.", s: "Bajo enorme, eco (delay) y reverb, instrumentos que entran y salen.", g: "Sentir el bajo en el pecho.", a: ["King Tubby","Lee «Scratch» Perry","Augustus Pablo","Scientist"], x: ["Mad Professor","Burial"]},
  {id: "disco", n: "Disco", y: 1972, f: "soul", o: "Nueva York (clubes gay, negros y latinos)", p: ["funk","soul"], pk: [1975,1980], im: 9, pr: "1972:2 1975:5 1978:10 1981:3 1995:2 2020:4 2026:3", rg: "eeuu:3 europa:2", d: "En The Loft (1970) y otros clubes de Nueva York el DJ mezcla discos toda la noche; «Soul Makossa» (1972) fue el primer éxito que salió de la pista. «I Feel Love» (1977), de Donna Summer y Giorgio Moroder, anunció la electrónica.", s: "Bombo en cada tiempo («four on the floor»), hi-hat abierto, cuerdas, bajo en octavas, unos 120 BPM.", g: "Bombo constante: imposible no bailar.", a: ["Donna Summer","Bee Gees","Chic","Gloria Gaynor"], x: ["ABBA","Sylvester","KC and the Sunshine Band","Dua Lipa («Future Nostalgia», 2020)"]},
  {id: "hiphop", n: "Hip hop", y: 1973, f: "hiphop", o: "El Bronx, Nueva York", p: ["funk","dub","disco"], pk: [1979,1990], im: 10, pr: "1973:1 1980:3 1988:6 2000:9 2017:10 2026:10", rg: "eeuu:3 caribe:1", d: "En agosto de 1973, DJ Kool Herc (jamaiquino) repitió los breaks de discos de funk en una fiesta; encima, los MC rimaron. El primer éxito, «Rapper's Delight» (1979), rimó sobre el bajo de «Good Times», de Chic (disco).", s: "Breaks de funk con dos tornamesas, rap, scratch; luego cajas de ritmos como la TR-808.", g: "El break y una voz que habla de su barrio.", a: ["DJ Kool Herc","Grandmaster Flash","Afrika Bambaataa («Planet Rock», 1982)","Run-DMC"], x: ["The Sugarhill Gang («Rapper's Delight», 1979)","Kurtis Blow","LL Cool J","Beastie Boys"]},
  {id: "punk", n: "Punk", y: 1976, f: "rock", o: "Nueva York y Londres", p: ["rock60","hardrock"], pk: [1976,1982], im: 7, pr: "1976:6 1979:6 1985:3 2026:2", rg: "ruk:3 eeuu:2", d: "Contra el rock inflado: canciones de dos minutos, tres acordes y «hazlo tú mismo».", s: "Guitarras rápidas y crudas, tres acordes, gritos, canciones muy cortas.", g: "Cualquiera puede hacerlo: rabia y libertad.", a: ["Ramones","Sex Pistols","The Clash","Patti Smith"], x: ["The Stooges","Dead Kennedys","Black Flag","Bad Religion"]},
  {id: "citypop", n: "City pop", y: 1977, f: "global", o: "Tokio", p: ["funk","disco","cool"], pk: [1978,1988], im: 3, pr: "1977:2 1984:5 1990:2 2017:3 2026:2", rg: "asia:3", d: "Pop japonés de la época de bonanza, con funk y jazz suave. YouTube lo revivió en 2017 con «Plastic Love».", s: "Bajo funky, piano eléctrico, metales, producción brillante.", g: "Nostalgia urbana de noche.", a: ["Tatsuro Yamashita","Mariya Takeuchi («Plastic Love», 1984)","Anri","Miki Matsubara"], x: ["Taeko Ohnuki","Junko Yagami","The Weeknd («Out of Time», 2022)"]},
  {id: "postpunk", n: "Post-punk", y: 1978, f: "rock", o: "Mánchester y Londres", p: ["punk","kraftwerk","dub"], pk: [1978,1985], im: 6, pr: "1978:4 1983:6 1990:3 2005:4 2026:3", rg: "ruk:3", d: "La energía del punk con sonidos más oscuros y raros: bajo al frente, sintetizadores y los ecos del dub.", s: "Bajo melódico al frente, guitarras con eco, voz grave, ambiente frío.", g: "Melancolía que se baila.", a: ["Joy Division","The Cure","Siouxsie and the Banshees","Talking Heads"], x: ["New Order","Bauhaus","Interpol","Molchat Doma"]},
  {id: "synthpop", n: "Synth-pop y new wave", y: 1979, f: "pop", o: "Reino Unido", p: ["postpunk","kraftwerk","disco"], pk: [1980,1988], im: 8, pr: "1979:4 1984:9 1990:4 2010:5 2026:5", rg: "ruk:3 europa:2 eeuu:1", d: "Sintetizadores accesibles y MTV: los 80 sonaron a máquina con corazón.", s: "Sintetizadores, cajas de ritmos, batería con mucha reverb, voces dramáticas.", g: "Melodías brillantes y futuristas.", a: ["Depeche Mode","Duran Duran","Eurythmics","Pet Shop Boys"], x: ["Tears for Fears","a-ha","New Order","Soda Stereo","The Weeknd («Blinding Lights», 2019)"]},
  {id: "dancehall", n: "Dancehall", y: 1980, f: "caribe", o: "Kingston, Jamaica", p: ["reggae","dub"], pk: [1985,2005], im: 6, pr: "1980:2 1995:6 2005:6 2026:4", rg: "caribe:3 ruk:1 africa:1", d: "Reggae digital y más rápido, con el DJ hablando-cantando encima. El riddim de «Dem Bow» (Shabba Ranks, 1990) engendró el reggaetón.", s: "Riddims hechos con máquinas, voz «toasting», bajo y bombo fuertes.", g: "Fiesta y actitud.", a: ["Yellowman","Shabba Ranks","Beenie Man","Sean Paul"], x: ["Buju Banton","Shaggy","Vybz Kartel","Popcaan","Steely & Clevie (productores)"]},
  {id: "pop80", n: "Pop de MTV", y: 1981, f: "pop", o: "EE. UU. (MTV nace en 1981)", p: ["soul","disco","synthpop"], pk: [1982,1992], im: 10, pr: "1981:6 1985:10 1992:6 2026:4", rg: "eeuu:3 ruk:1", d: "Con MTV la imagen se volvió parte de la canción. «Thriller» (1982) es el disco más vendido de la historia.", s: "Producción enorme, sintetizadores y batería electrónica, coros pegajosos, videoclip.", g: "Estrellas, baile y estribillos gigantes.", a: ["Michael Jackson","Madonna","Prince","Whitney Houston"], x: ["Cyndi Lauper","George Michael","Janet Jackson","Lionel Richie","Timbiriche (México)"]},
  {id: "alt", n: "Rock alternativo", y: 1983, f: "rock", o: "EE. UU. y Reino Unido (radio universitaria)", p: ["postpunk","punk"], pk: [1985,2000], im: 7, pr: "1983:2 1992:7 2000:5 2026:3", rg: "eeuu:3 ruk:2", d: "Bandas de sellos independientes y radios universitarias, fuera de lo comercial. Abrió el camino al grunge y al indie.", s: "Guitarras con textura, letras introspectivas, menos virtuosismo.", g: "Autenticidad: «no somos el pop de la radio».", a: ["R.E.M.","The Smiths","Pixies","Sonic Youth"], x: ["The Replacements","Radiohead","The Smashing Pumpkins","Pavement"]},
  {id: "house", n: "House", y: 1984, f: "elec", o: "Chicago", p: ["disco","kraftwerk","synthpop"], pk: [1986,2026], im: 8, pr: "1984:2 1990:5 2000:7 2010:8 2026:8", rg: "eeuu:2 europa:3 ruk:2 africa:1", d: "Cuando el disco «murió», los DJ de Chicago lo siguieron haciendo con cajas de ritmos. El nombre viene del club The Warehouse, de Frankie Knuckles.", s: "Bombo en cada tiempo, hi-hat en el contratiempo, piano y voces de diva, 120–128 BPM; el TB-303 creó el acid house.", g: "Comunidad en la pista: el bombo nunca para.", a: ["Frankie Knuckles","Larry Heard","Marshall Jefferson","Daft Punk"], x: ["Phuture («Acid Tracks», 1987)","Masters at Work","Calvin Harris","Fred again..","Peggy Gou"]},
  {id: "rockesp", n: "Rock en español", y: 1984, f: "rock", o: "Argentina, México, España", p: ["postpunk","synthpop","rock60"], pk: [1986,2005], im: 7, pr: "1984:3 1992:7 2005:5 2026:3", rg: "sudam:3 mexico:3 europa:2", d: "Tras años de covers (Los Teen Tops) y el festival de Avándaro (1971), en los 80 el movimiento «Rock en tu idioma» hizo estrellas con letras propias.", s: "Rock y new wave con letras en español; luego mezclado con cumbia, ska y son.", g: "Por fin, rock que hablaba como tú.", a: ["Soda Stereo","Caifanes","Café Tacvba","Maná"], x: ["Charly García","Héroes del Silencio","Los Fabulosos Cadillacs","Molotov","Zoé","El Tri"]},
  {id: "reggaeesp", n: "Reggae en español", y: 1985, f: "caribe", o: "Panamá", p: ["dancehall"], pk: [1987,1995], im: 3, pr: "1985:2 1991:5 1998:2 2026:1", rg: "caribe:3", d: "Panameños traducían y cantaban sobre riddims de dancehall. «Tu pum pum», de El General, fue éxito en todo el continente.", s: "Riddims de dancehall con voz en español.", g: "Fiesta en tu idioma.", a: ["El General","Nando Boom","Renato"], x: ["Aldo Ranks","Kafu Banton"]},
  {id: "boombap", n: "Boom bap", y: 1986, f: "hiphop", o: "Nueva York", p: ["hiphop"], pk: [1986,1998], im: 7, pr: "1986:4 1994:8 2002:4 2026:2", rg: "eeuu:3", d: "La edad de oro del rap: samplers como el SP-1200 y la MPC cortaban discos de soul y jazz. Letras complejas y conscientes.", s: "Bombo («boom») y caja («bap») pesados, samples de soul y jazz, rimas densas, unos 90 BPM.", g: "Cabeceo: el beat te mueve la cabeza.", a: ["Eric B. & Rakim","Public Enemy","A Tribe Called Quest","Nas"], x: ["Wu-Tang Clan","The Notorious B.I.G.","De La Soul","DJ Premier","J Dilla"]},
  {id: "gfunk", n: "Gangsta rap y G-funk", y: 1988, f: "hiphop", o: "Los Ángeles", p: ["hiphop","funk"], pk: [1988,1998], im: 7, pr: "1988:3 1994:8 2000:4 2026:2", rg: "eeuu:3", d: "La costa oeste contó la vida de la calle. Dr. Dre tomó el funk de Parliament con sintetizadores agudos y nació el G-funk.", s: "Sintetizador agudo que silba, bajo funk, tempo relajado.", g: "Actitud relajada para el coche.", a: ["N.W.A","Dr. Dre («The Chronic», 1992)","Snoop Dogg","2Pac"], x: ["Ice Cube","Ice-T","Warren G","Kendrick Lamar (heredero)"]},
  {id: "techno", n: "Techno", y: 1987, f: "elec", o: "Detroit → Berlín", p: ["kraftwerk","house","funk"], pk: [1988,2026], im: 7, pr: "1987:2 1995:6 2010:6 2026:7", rg: "eeuu:2 europa:3", d: "Tres amigos de Belleville (Juan Atkins, Derrick May, Kevin Saunderson) imaginaron el futuro con máquinas; Berlín lo adoptó tras la caída del muro.", s: "Bombo en cada tiempo, sintetizadores repetitivos y oscuros, 125–145 BPM.", g: "Trance colectivo: repetición que hipnotiza.", a: ["Juan Atkins","Derrick May","Kevin Saunderson","Jeff Mills"], x: ["Underground Resistance","Richie Hawtin","Carl Craig","Charlotte de Witte","Amelie Lens"]},
  {id: "rapesp", n: "Rap en español", y: 1989, f: "hiphop", o: "Puerto Rico, México, España, Sudamérica", p: ["hiphop","boombap"], pk: [1996,2026], im: 5, pr: "1989:1 2000:4 2015:5 2026:5", rg: "caribe:3 mexico:2 europa:2 sudam:2", d: "De Vico C en Puerto Rico a Control Machete en Monterrey (1996): el rap aprendió a rimar en español y a mezclarse con cumbia y regional.", s: "Beats de boom bap, luego trap; samples latinos.", g: "Contar tu barrio en tu idioma.", a: ["Vico C","Control Machete","Cartel de Santa","Calle 13"], x: ["Violadores del Verso","Tiro de Gracia","Canserbero","Akwid","Santa Fe Klan","C-Kan"]},
  {id: "rnbmod", n: "R&B moderno", y: 1987, f: "soul", o: "EE. UU.", p: ["soul","funk","hiphop"], pk: [1988,2008], im: 8, pr: "1987:4 1997:9 2005:7 2015:4 2026:4", rg: "eeuu:3", d: "El soul con beats de hip hop: new jack swing, grupos vocales y divas.", s: "Beats de hip hop, voces con melismas, armonías vocales, baladas lentas.", g: "Voces lucidas sobre ritmo moderno.", a: ["Janet Jackson","Boyz II Men","Mariah Carey","TLC"], x: ["Teddy Riley (new jack swing)","Aaliyah","Usher","Destiny's Child","Beyoncé","Alicia Keys"]},
  {id: "funkcarioca", n: "Funk carioca", y: 1989, f: "urbano", o: "Favelas de Río de Janeiro", p: ["miamibass"], pk: [2000,2026], im: 5, pr: "1989:2 2005:5 2020:6 2026:6", rg: "sudam:3", d: "El «Miami bass» llegó a los bailes de las favelas y se volvió propio. Hoy su versión «montagem» se mezcla con el phonk.", s: "Bombo y tamborzão (patrón de batería), voces en bucle, samples cortados.", g: "Baile intenso y ritmo pegajoso.", a: ["DJ Marlboro","Tati Quebra Barraco","Anitta","MC Kevinho"], x: ["MC Bin Laden","Ludmilla"]},
  {id: "grunge", n: "Grunge", y: 1989, f: "rock", o: "Seattle", p: ["alt","hardcore","metal"], pk: [1991,1996], im: 7, pr: "1989:2 1993:9 1997:3 2026:2", rg: "eeuu:3", d: "El punk y el metal de Seattle. «Nevermind» (1991), de Nirvana, sacó de la radio al rock de peinados grandes.", s: "Guitarras sucias, estrofa suave y estribillo explosivo, voz rasgada.", g: "Angustia sincera, sin pose.", a: ["Nirvana","Pearl Jam","Soundgarden","Alice in Chains"], x: ["Melvins","Mudhoney","Stone Temple Pilots","Hole"]},
  {id: "trance", n: "Trance y eurodance", y: 1991, f: "elec", o: "Alemania, Países Bajos, Italia", p: ["techno","house","synthpop"], pk: [1992,2003], im: 6, pr: "1991:2 1999:7 2006:5 2026:3", rg: "europa:3 ruk:2", d: "Electrónica eufórica para estadios y para la radio de los 90: melodías largas que suben y explotan.", s: "Sintetizadores en arpegio, subida y caída, voces pegajosas (eurodance), 130–140 BPM.", g: "Euforia: la subida y la caída.", a: ["Tiësto","Armin van Buuren","Paul van Dyk","Darude («Sandstorm», 1999)"], x: ["Eiffel 65","2 Unlimited","Haddaway","Paul Oakenfold"]},
  {id: "jungle", n: "Jungle y drum & bass", y: 1992, f: "elec", o: "Londres y Bristol", p: ["techno","dub","hiphop"], pk: [1993,2005], im: 5, pr: "1992:3 1997:5 2010:4 2026:4", rg: "ruk:3", d: "Los raves ingleses aceleraron los breaks de funk (el «Amen break» de 1969) y les pusieron el bajo del dub.", s: "Breaks rápidos y cortados, bajo sub enorme, 160–175 BPM.", g: "Velocidad arriba y calma abajo.", a: ["Goldie","LTJ Bukem","Roni Size","Andy C"], x: ["Shy FX","Pendulum","Noisia","Chase & Status"]},
  {id: "kpop", n: "K-pop", y: 1992, f: "global", o: "Seúl, Corea del Sur", p: ["rnbmod","hiphop","synthpop"], pk: [2009,2026], im: 8, pr: "1992:1 2005:3 2012:6 2020:8 2026:8", rg: "asia:3", d: "Seo Taiji and Boys (1992) mezclaron rap y pop; las agencias crearon el sistema de idols. BTS y BLACKPINK lo hicieron global.", s: "Varios géneros en una canción, coreografía, producción impecable, una parte que todos esperan.", g: "Todo es espectáculo: canción, baile y fans.", a: ["Seo Taiji and Boys","BIGBANG","BTS","BLACKPINK"], x: ["H.O.T.","Girls' Generation","PSY («Gangnam Style», 2012)","TWICE","Stray Kids","NewJeans"]},
  {id: "poplatino", n: "Pop latino", y: 1990, f: "latam", o: "México, Miami, Colombia, España", p: ["balada","pop80"], pk: [1991,2010], im: 8, pr: "1990:4 2000:8 2010:6 2026:5", rg: "mexico:3 eeuu:2 sudam:2 europa:1", d: "La balada con producción de pop internacional. En 1999 Ricky Martin y Shakira abrieron el mercado de EE. UU.", s: "Pop brillante con guitarras latinas y percusión; baladas y ritmos bailables.", g: "Romance y baile en el mismo disco.", a: ["Luis Miguel","Shakira","Ricky Martin","Thalía"], x: ["Gloria Trevi","Paulina Rubio","Alejandro Sanz","Enrique Iglesias","RBD","Jesse & Joy"]},
  {id: "rapsur", n: "Rap del sur", y: 1992, f: "hiphop", o: "Atlanta, Memphis, Houston", p: ["gfunk","hiphop"], pk: [1995,2008], im: 6, pr: "1992:2 2003:7 2010:4 2026:2", rg: "eeuu:3", d: "El sur de EE. UU. tomó el rap con la caja de ritmos 808: el crunk de Atlanta, el rap oscuro de Memphis (padre del phonk) y el «chopped & screwed» de Houston.", s: "TR-808 retumbando, hi-hats rápidos, coros gritados, voces ralentizadas.", g: "Graves que hacen temblar los coches.", a: ["OutKast","UGK","Three 6 Mafia","Lil Jon"], x: ["DJ Screw","Master P","Ludacris","8Ball & MJG"]},
  {id: "poppunk", n: "Pop punk y emo", y: 1994, f: "rock", o: "California y el medio oeste de EE. UU.", p: ["punk","hardcore","alt"], pk: [1995,2008], im: 7, pr: "1994:4 2004:8 2012:3 2021:5 2026:4", rg: "eeuu:3", d: "Punk con melodías pop («Dookie», de Green Day, 1994); después el emo le puso letras de corazón roto. Volvió hacia 2020.", s: "Acordes de quinta, batería rápida, voz nasal y estribillos para gritar.", g: "Angustia adolescente que se canta en grupo.", a: ["Green Day","Blink-182","My Chemical Romance","Paramore"], x: ["The Offspring","Sum 41","Fall Out Boy","Avril Lavigne","Olivia Rodrigo («good 4 u», 2021)"]},
  {id: "reggaeton", n: "Reggaetón", y: 1994, f: "urbano", o: "San Juan, Puerto Rico", p: ["reggaeesp","dancehall","hiphop"], pk: [2004,2026], im: 9, pr: "1994:1 2005:7 2017:9 2026:9", rg: "caribe:3 sudam:2 mexico:2 europa:1", d: "Los mixtapes «underground» de Puerto Rico (DJ Playero) juntaron el dembow con rap en español. «Gasolina» (2004) lo hizo global y «Despacito» (2017) rompió récords.", s: "El dembow (bombo y caja en 3 + 3 + 2), 90–100 BPM, voz rapeada y cantada.", g: "El tresillo africano otra vez: un ritmo que nunca falla.", a: ["Daddy Yankee","Tego Calderón","Don Omar","Ivy Queen"], x: ["DJ Playero","Vico C","Wisin & Yandel","Luny Tunes","J Balvin","Karol G"]},
  {id: "ukg", n: "UK garage", y: 1996, f: "elec", o: "Londres", p: ["house","jungle","rnbmod"], pk: [1997,2002], im: 4, pr: "1996:3 2000:5 2005:2 2022:4 2026:4", rg: "ruk:3", d: "House con ritmo saltado (2-step) y voces de R&B, en clubes y radios piratas de Londres. Hoy vuelve con PinkPantheress.", s: "Batería «2-step» que se salta bombos, voces cortadas, bajo grave, unos 130 BPM.", g: "Swing británico: balanceo y sensualidad.", a: ["MJ Cole","Artful Dodger","Craig David","So Solid Crew"], x: ["Todd Edwards","PinkPantheress","Sammy Virji"]},
  {id: "numetal", n: "Nu metal", y: 1994, f: "rock", o: "California", p: ["metal","hiphop","grunge"], pk: [1997,2004], im: 6, pr: "1994:2 2001:8 2006:3 2026:2", rg: "eeuu:3", d: "Metal con rap, scratch y afinaciones muy graves: lo que sonaba en MTV a finales de los 90.", s: "Guitarras de siete cuerdas muy graves, DJ, voz que rapea y grita.", g: "Rabia con ritmo de hip hop.", a: ["Korn","Linkin Park","System of a Down","Limp Bizkit"], x: ["Rage Against the Machine","Deftones","Slipknot","Molotov (México)"]},
  {id: "teenpop", n: "Pop adolescente", y: 1997, f: "pop", o: "EE. UU., Suecia, Reino Unido", p: ["pop80","rnbmod"], pk: [1997,2004], im: 8, pr: "1997:6 2000:9 2005:4 2026:3", rg: "eeuu:3 europa:2 mexico:1", d: "Boy bands, girl groups y productores suecos (Max Martin): estribillos perfectos, hechos casi con fórmula.", s: "Estribillo enorme, coros, beats de R&B pulidos, coreografía.", g: "Ganchos imposibles de olvidar.", a: ["Backstreet Boys","Britney Spears","*NSYNC","Spice Girls"], x: ["Max Martin (productor)","Christina Aguilera","Westlife","RBD","OV7"]},
  {id: "grime", n: "Grime", y: 2002, f: "hiphop", o: "Este de Londres", p: ["ukg","dancehall","jungle"], pk: [2003,2018], im: 4, pr: "2002:2 2005:4 2016:5 2026:3", rg: "ruk:3", d: "Rap británico rápido sobre beats fríos a 140 BPM, hecho en casa y lanzado en radios piratas.", s: "140 BPM, sintetizadores cuadrados, bajo agresivo, rap rápido.", g: "Energía cruda del barrio.", a: ["Dizzee Rascal","Wiley","Skepta","Stormzy"], x: ["Kano","JME","Ghetts","Lethal Bizzle"]},
  {id: "dubstep", n: "Dubstep", y: 2002, f: "elec", o: "Croydon, Londres", p: ["ukg","dub","jungle"], pk: [2005,2014], im: 6, pr: "2002:1 2008:4 2012:8 2016:3 2026:2", rg: "ruk:3 eeuu:2", d: "El UK garage más oscuro y lento, con el bajo del dub. En EE. UU. Skrillex lo volvió música de festival.", s: "140 BPM a medio tiempo, sub bajo, «wobble», caja en el tiempo 3.", g: "El drop: el bajo que explota.", a: ["Skream","Benga","Burial","Skrillex"], x: ["Digital Mystikz (Mala)","Kode9","Rusko","Excision"]},
  {id: "trap", n: "Trap", y: 2003, f: "hiphop", o: "Atlanta", p: ["rapsur"], pk: [2012,2026], im: 10, pr: "2003:2 2010:4 2016:9 2026:9", rg: "eeuu:3 caribe:1 europa:1", d: "Rap de las «trap houses» de Atlanta. Con Lex Luger y Metro Boomin su sonido (808 largo, hi-hats en rolls) conquistó todo el pop.", s: "808 largo que canta la melodía, hi-hats en rolls, caja en el 3, unos 140 BPM a medio tiempo.", g: "Grave que se siente y flow pegajoso.", a: ["T.I. («Trap Muzik», 2003)","Gucci Mane","Future","Migos"], x: ["Young Jeezy","Lex Luger","Metro Boomin","Travis Scott","Young Thug","21 Savage"]},
  {id: "rapmain", n: "Rap de estadio", y: 2004, f: "hiphop", o: "Chicago, Toronto, Compton", p: ["boombap","soul","rnbmod"], pk: [2004,2020], im: 9, pr: "2004:5 2012:8 2018:9 2026:7", rg: "eeuu:3", d: "El rap se volvió lo más escuchado de EE. UU.: samples de soul acelerados, cantar y rapear a la vez, discos muy personales.", s: "Samples de soul, voces con Auto-Tune, mezcla de canto y rap.", g: "Historias personales con producción grande.", a: ["Kanye West","Drake","Kendrick Lamar","J. Cole"], x: ["Mac Miller","Tyler, the Creator","Nicki Minaj","Lil Wayne","Childish Gambino"]},
  {id: "indie", n: "Indie rock", y: 2001, f: "rock", o: "Nueva York, Sheffield, Montreal", p: ["alt","postpunk"], pk: [2001,2015], im: 7, pr: "2001:4 2007:8 2015:5 2026:4", rg: "eeuu:2 ruk:3", d: "«Is This It» (2001), de The Strokes, revivió las guitarras; los blogs y MySpace difundieron miles de bandas.", s: "Guitarras limpias y cortantes, baterías bailables, voz despreocupada.", g: "Lo propio, lo descubierto antes que nadie.", a: ["The Strokes","Arctic Monkeys","The White Stripes","Arcade Fire"], x: ["Yeah Yeah Yeahs","The Killers","Tame Impala","Phoenix","Zoé","Little Jesus"]},
  {id: "edm", n: "EDM", y: 2006, f: "elec", o: "EE. UU. y Europa (festivales)", p: ["house","trance","dubstep"], pk: [2010,2017], im: 8, pr: "2006:2 2010:5 2013:9 2017:6 2026:4", rg: "eeuu:2 europa:3", d: "La electrónica se volvió pop de estadio: la pirámide de Daft Punk en Coachella (2006) prendió la chispa en EE. UU. y de ahí vinieron «Levels» (Avicii, 2011) y los festivales gigantes.", s: "Subida, drop, sintetizadores enormes, unos 128 BPM.", g: "La subida y la explosión compartida.", a: ["David Guetta","Avicii","Calvin Harris","Swedish House Mafia"], x: ["Martin Garrix","Marshmello","The Chainsmokers","Zedd","Skrillex"]},
  {id: "popmod", n: "Pop de streaming", y: 2008, f: "pop", o: "EE. UU. y Reino Unido", p: ["teenpop","edm","rnbmod","trap"], pk: [2008,2026], im: 10, pr: "2008:7 2015:9 2026:9", rg: "eeuu:3 ruk:2", d: "Del electropop de Lady Gaga al susurro de Billie Eilish: el pop absorbe lo que suena en cada momento (EDM, trap, R&B).", s: "Producción mínima o enorme, voces muy cercanas, estribillo en los primeros 30 segundos.", g: "Intimidad y gancho inmediato.", a: ["Taylor Swift","Rihanna","Ariana Grande","Billie Eilish"], x: ["Lady Gaga","Ed Sheeran","Dua Lipa","Olivia Rodrigo","Sabrina Carpenter","Bruno Mars"]},
  {id: "afrobeats", n: "Afrobeats", y: 2010, f: "global", o: "Lagos y Accra", p: ["afrobeat","dancehall","hiphop","rnbmod"], pk: [2015,2026], im: 8, pr: "2010:2 2017:5 2022:8 2026:8", rg: "africa:3 ruk:1 eeuu:1", d: "Pop de África occidental (no confundir con el afrobeat de Fela): highlife, dancehall y R&B. «Calm Down» (2022), de Rema, sonó en todo el mundo.", s: "Percusión ligera y saltarina, bajo suave, voces relajadas, 100–110 BPM.", g: "Groove relajado que se baila sin esfuerzo.", a: ["Wizkid","Burna Boy","Davido","Tems"], x: ["D'banj","P-Square","Rema","Ayra Starr","Asake"]},
  {id: "rnbalt", n: "R&B alternativo", y: 2011, f: "soul", o: "EE. UU. y Canadá", p: ["rnbmod","rapmain","indie"], pk: [2011,2026], im: 7, pr: "2011:2 2017:6 2026:6", rg: "eeuu:3", d: "R&B más íntimo y raro, hecho en internet: «House of Balloons» (The Weeknd, 2011) y «channel ORANGE» (Frank Ocean, 2012).", s: "Ambientes oscuros, voces con efectos, beats lentos, letras confesionales.", g: "Vulnerabilidad y atmósfera.", a: ["Frank Ocean","The Weeknd","SZA","Daniel Caesar"], x: ["Steve Lacy","Brent Faiyaz","Kali Uchis","H.E.R."]},
  {id: "drill", n: "Drill", y: 2012, f: "hiphop", o: "Chicago → Londres → Nueva York", p: ["trap"], pk: [2012,2026], im: 6, pr: "2012:2 2018:5 2022:7 2026:6", rg: "eeuu:2 ruk:3", d: "Chief Keef lo puso en el mapa en 2012; Londres le dio sus 808 que se deslizan (UK drill) y Pop Smoke lo llevó a Brooklyn.", s: "808 con glides, hi-hats en tresillos, caja desplazada, unos 140 BPM; tono oscuro.", g: "Tensión y amenaza en el beat.", a: ["Chief Keef","Pop Smoke","Headie One","Central Cee"], x: ["King Von","Lil Durk","67","Digga D","Fivio Foreign"]},
  {id: "amapiano", n: "Amapiano", y: 2012, f: "global", o: "Townships de Sudáfrica", p: ["house","kwaito"], pk: [2019,2026], im: 5, pr: "2012:1 2019:3 2023:6 2026:6", rg: "africa:3", d: "Deep house sudafricano con piano de jazz y el «log drum», un bajo que golpea. Tyla ganó un Grammy con «Water» (2023).", s: "Log drum (bajo de golpe con slide), piano de jazz, shakers, unos 112 BPM.", g: "Groove lento y profundo para bailar horas.", a: ["Kabza De Small","DJ Maphorisa","Tyla","Uncle Waffles"], x: ["Focalistic","Major League DJz","Young Stunna"]},
  {id: "lofi", n: "Lo-fi hip hop", y: 2013, f: "hiphop", o: "Internet (Japón, EE. UU., Europa)", p: ["boombap","cool"], pk: [2015,2026], im: 5, pr: "2013:2 2018:6 2026:5", rg: "eeuu:3 asia:2 europa:1", d: "Beats tranquilos para estudiar, herederos de Nujabes y J Dilla. El stream «lofi hip hop radio» lleva años en vivo.", s: "Ritmo flojo, piano de jazz, ruido de vinilo, 70–90 BPM.", g: "Compañía tranquila para concentrarse.", a: ["Nujabes","J Dilla","Lofi Girl (ChilledCow)","Idealism"], x: ["Jinsang","Tomppabeats","Kupla"]},
  {id: "phonk", n: "Phonk", y: 2013, f: "hiphop", o: "SoundCloud (raíz en Memphis)", p: ["rapsur","trap"], pk: [2019,2026], im: 5, pr: "2013:1 2019:2 2022:7 2026:5", rg: "eeuu:3 sudam:2 europa:1", d: "Samples del rap de Memphis de los 90 con cencerro y 808 saturados. El «drift phonk» se volvió viral en TikTok hacia 2021.", s: "Cencerro que hace la melodía, 808 distorsionado, voces de Memphis recortadas.", g: "Energía agresiva y repetitiva para videos.", a: ["SpaceGhostPurrp","DJ Smokey","Kordhell","DVRST («Close Eyes», 2021)"], x: ["Three 6 Mafia (fuente de samples)","Ryan Celsius","Interworld («Metamorphosis»)"]},
  {id: "emorap", n: "Emo rap", y: 2015, f: "hiphop", o: "SoundCloud", p: ["trap","poppunk"], pk: [2016,2022], im: 6, pr: "2015:2 2018:8 2022:4 2026:3", rg: "eeuu:3", d: "Jóvenes subiendo canciones a SoundCloud con beats de trap y tristeza emo. Sin disquera, millones de escuchas.", s: "Trap con guitarras tristes, voces con Auto-Tune, canciones cortas.", g: "Confesar lo que duele sin filtro.", a: ["Lil Peep","XXXTentacion","Juice WRLD","Lil Uzi Vert"], x: ["Trippie Redd","Playboi Carti","Ken Carson","Yeat"]},
  {id: "urbano", n: "Urbano latino", y: 2016, f: "urbano", o: "Puerto Rico y Colombia", p: ["reggaeton","trap"], pk: [2016,2026], im: 9, pr: "2016:4 2020:10 2026:9", rg: "caribe:3 sudam:2 mexico:2 europa:1", d: "El trap latino y el reggaetón nuevo. Bad Bunny fue el artista más escuchado del mundo en Spotify en 2020, 2021 y 2022.", s: "808 del trap, dembow, voces con Auto-Tune, mezclas con todo.", g: "Cabe de todo: del perreo a la tristeza.", a: ["Bad Bunny","J Balvin","Karol G","Anuel AA"], x: ["Arcángel y De La Ghetto (pioneros)","Ozuna","Rauw Alejandro","Feid","Young Miko","Mora"]},
  {id: "tumbados", n: "Corridos tumbados", y: 2018, f: "latam", o: "Sonora, Jalisco y California", p: ["sierreno","banda","trap"], pk: [2019,2026], im: 7, pr: "2018:1 2021:5 2023:9 2026:8", rg: "mexico:3 eeuu:2", d: "El corrido con la actitud del trap. «Ella baila sola» (2023), de Eslabón Armado y Peso Pluma, llegó a lo más alto de las listas mundiales. Los «corridos bélicos» (Luis R Conriquez) son su rama más dura.", s: "Requinto, guitarra de doce cuerdas, tololoche o tuba; voz relajada; letras de trap.", g: "Lo tradicional con estética nueva: orgullo y ostentación.", a: ["Natanael Cano","Peso Pluma","Junior H","Fuerza Regida"], x: ["Eslabón Armado","Chino Pacas","Xavi","Gabito Ballesteros","Iván Cornejo (sierreño triste)","Luis R Conriquez (corridos bélicos)"]},
  {id: "hyperpop", n: "Hyperpop", y: 2018, f: "pop", o: "Internet (Londres, EE. UU.)", p: ["popmod","edm","emorap"], pk: [2019,2026], im: 4, pr: "2018:2 2020:4 2024:6 2026:5", rg: "ruk:3 eeuu:2", d: "Pop exagerado hasta romperse, del sello PC Music y SOPHIE a 100 gecs. «brat» (2024), de Charli XCX, lo llevó al centro.", s: "Voces aceleradas con Auto-Tune extremo, distorsión, cambios bruscos.", g: "Caos divertido: todo al máximo.", a: ["SOPHIE","100 gecs","Charli XCX","A. G. Cook"], x: ["Dorian Electra","glaive","Bladee","Arca"]},
  {id: "bedroom", n: "Bedroom pop", y: 2015, f: "rock", o: "Internet (hecho en casa)", p: ["indie","lofi","rnbalt"], pk: [2016,2026], im: 5, pr: "2015:2 2019:6 2026:5", rg: "eeuu:3 ruk:1 europa:1 mexico:1", d: "Canciones grabadas en la habitación con una laptop que se vuelven virales sin estudio ni disquera.", s: "Guitarras suaves, voces susurradas, producción casera, mucha reverb.", g: "Cercanía: suena a un amigo.", a: ["Clairo","Mac DeMarco","beabadoobee","Cuco"], x: ["Rex Orange County","boy pablo","Steve Lacy","girl in red"]},
  // Nuevos (2026-12-20; propuesta aprobada: https://claude.ai/artifact/WP7zB3i2Jy5QiJAVTyEwmR)
  {id: "india", n: "Clásica de la India (raga)", y: 1600, f: "global", o: "Norte y sur de la India", p: [], pk: [1955,1975], im: 6, pr: "1600:6 1900:5 1967:6 2026:3", rg: "asia:3 ruk:1", d: "Ragas y talas con siglos de historia. El sitar de Ravi Shankar entró al pop por los Beatles y al rock psicodélico.", s: "Sitar, sarod, tabla y tanpura (un zumbido fijo de fondo); ragas que se improvisan despacio y talas de muchos tiempos.", g: "Una música que crece sin prisa hasta el trance; al pop le dio sonidos nuevos.", a: ["Ravi Shankar","Ali Akbar Khan","Bismillah Khan","Zakir Hussain"], x: ["George Harrison («Norwegian Wood», 1965)","Anoushka Shankar"]},
  {id: "chanson", n: "Canción francesa", y: 1930, f: "clasica", o: "París", p: ["europa","tinpan"], pk: [1945,1970], im: 6, pr: "1930:3 1950:7 1970:5 2000:3 2026:3", rg: "europa:3", d: "La canción de autor de los cabarets de París: voz que cuenta una historia, orquesta o acordeón.", s: "Voz al frente que casi habla, acordeón, piano u orquesta; la letra manda.", g: "Historias de amor y de calle contadas como en el teatro.", a: ["Édith Piaf","Charles Aznavour","Jacques Brel","Serge Gainsbourg"], x: ["Georges Brassens","Françoise Hardy","Stromae","Christine and the Queens"]},
  {id: "cine", n: "Música de cine", y: 1933, f: "clasica", o: "Hollywood (y luego todo el mundo)", p: ["europa","tinpan"], pk: [1975,2026], im: 8, pr: "1933:3 1960:5 1980:7 2026:7", rg: "eeuu:3 europa:2 asia:1", d: "La orquesta romántica al servicio de la pantalla: temas que se te quedan aunque no sepas quién los escribió.", s: "Orquesta sinfónica, temas cortos que vuelven (leitmotiv), sintetizadores desde los 80.", g: "Te hace sentir la escena: miedo, triunfo o nostalgia en dos notas.", a: ["Max Steiner","Bernard Herrmann","Ennio Morricone","John Williams","Hans Zimmer"], x: ["Nino Rota","Joe Hisaishi","Ludwig Göransson"]},
  {id: "minimal", n: "Minimalismo", y: 1964, f: "clasica", o: "Nueva York y San Francisco", p: ["europa","experimental","india","gamelan"], pk: [1965,1990], im: 3, pr: "1964:2 1980:3 2026:2", rg: "eeuu:3 europa:1", d: "Patrones cortos que se repiten y cambian poco a poco. Su idea de bucle está en el techno, el ambient y las bandas sonoras.", s: "Frases cortas de piano, marimbas o cuerdas que se repiten y se desfasan poco a poco.", g: "Hipnótico: cambia tan despacio que te atrapa.", a: ["Terry Riley","Steve Reich","Philip Glass","La Monte Young"], x: ["John Adams","Max Richter"]},
  {id: "jpop", n: "J-pop", y: 1990, f: "pop", o: "Tokio", p: ["citypop","synthpop"], pk: [1997,2026], im: 6, pr: "1990:3 1999:7 2010:5 2026:6", rg: "asia:3", d: "El pop japonés de las listas, del anime y de Vocaloid. «First Love» (1999), de Utada Hikaru, es de los discos más vendidos de Japón.", s: "Pop brillante con mucho cambio de acordes, voces agudas y producción cargada; ritmos de dance y de rock.", g: "Melodías pegajosas unidas al anime, los videojuegos y los dramas.", a: ["Utada Hikaru","Ayumi Hamasaki","Namie Amuro","Kenshi Yonezu"], x: ["B'z","YOASOBI","Ado"]},
  {id: "mandopop", n: "Mandopop y cantopop", y: 1970, f: "pop", o: "Taipéi y Hong Kong", p: ["crooners","rock60"], pk: [1975,2010], im: 6, pr: "1970:3 1985:6 2005:6 2026:5", rg: "asia:3", d: "El pop en mandarín y cantonés: baladas, cine de Hong Kong y estrellas que llenan estadios en Asia.", s: "Baladas con piano y cuerdas, pop con R&B; voces suaves y muy claras.", g: "Canciones de amor que se cantan en karaoke en toda Asia.", a: ["Teresa Teng","Faye Wong","Jacky Cheung","Jay Chou"], x: ["Leslie Cheung","Eason Chan","JJ Lin"]},
  {id: "surf", n: "Surf rock", y: 1961, f: "rock", o: "California", p: ["rockroll"], pk: [1961,1965], im: 4, pr: "1961:3 1963:6 1966:2 1994:3 2026:1", rg: "eeuu:3", d: "Guitarras con mucho eco de resorte que imitan las olas. Volvió en 1994 con «Pulp Fiction».", s: "Guitarra eléctrica con reverb de resorte, trémolo rapidísimo en una cuerda y batería galopante; casi siempre sin voz.", g: "Sonaba a verano, playa y velocidad.", a: ["Dick Dale","The Ventures","The Beach Boys","Jan and Dean"], x: ["The Chantays («Pipeline», 1962)","Los Straitjackets"]},
  {id: "glam", n: "Glam rock", y: 1971, f: "rock", o: "Londres", p: ["rock60","hardrock"], pk: [1971,1975], im: 6, pr: "1971:4 1973:7 1977:3 2026:2", rg: "ruk:3 eeuu:1", d: "Rock con brillos, maquillaje y personajes. La imagen se volvió parte de la canción, antes de MTV.", s: "Guitarras con riffs sencillos, palmas y coros para gritar, estribillos de estadio.", g: "Diversión, brillo y personajes: ser quien quieras arriba del escenario.", a: ["T. Rex","David Bowie","Roxy Music","Slade"], x: ["Sweet","Mott the Hoople","Queen"]},
  {id: "shoegaze", n: "Shoegaze y dream pop", y: 1988, f: "rock", o: "Reino Unido", p: ["postpunk","alt"], pk: [1989,1993], im: 3, pr: "1988:2 1991:4 1996:1 2021:4 2026:4", rg: "ruk:3 eeuu:2", d: "Muros de guitarras con efectos y voces que se pierden en ellos. Volvió con fuerza en internet hacia 2020.", s: "Guitarras con distorsión, trémolo y reverb hasta formar un muro; voces suaves enterradas en la mezcla.", g: "Te envuelve como una ola: más sensación que canción.", a: ["My Bloody Valentine","Slowdive","Ride","Cocteau Twins"], x: ["Lush","Beach House","Wisp"]},
  {id: "britpop", n: "Britpop", y: 1993, f: "rock", o: "Londres y Mánchester", p: ["alt","rock60"], pk: [1994,1997], im: 6, pr: "1993:3 1995:8 1999:3 2025:4 2026:3", rg: "ruk:3", d: "Guitarras británicas que miraban a los 60 contra el grunge de EE. UU.: la rivalidad Blur contra Oasis llenó portadas.", s: "Guitarras de los 60, estribillos para corear en el estadio, acento británico.", g: "Orgullo británico y canciones para cantar con los amigos.", a: ["Blur","Oasis","Pulp","Suede"], x: ["Elastica","Supergrass","The Verve"]},
  {id: "bluegrass", n: "Bluegrass", y: 1945, f: "folk", o: "Kentucky y los Apalaches", p: ["country","folkeu"], pk: [1945,1965], im: 4, pr: "1945:3 1960:5 1980:3 2000:4 2026:3", rg: "eeuu:3", d: "Country acústico y rapidísimo: banjo de tres dedos, mandolina y voces agudas en armonía.", s: "Banjo de tres dedos, mandolina, violín, guitarra y contrabajo, todo acústico y rapidísimo; voces agudas en armonía.", g: "Virtuosismo y la nostalgia del campo.", a: ["Bill Monroe","Flatt & Scruggs","Ralph Stanley","Alison Krauss"], x: ["Doc Watson","Billy Strings"]},
  {id: "indiefolk", n: "Indie folk", y: 2005, f: "folk", o: "EE. UU.", p: ["folk","indie"], pk: [2007,2016], im: 5, pr: "2005:2 2012:6 2020:4 2026:4", rg: "eeuu:3 ruk:2", d: "Guitarra acústica, voces en coro y grabaciones caseras; muchas nacieron en una cabaña o una habitación.", s: "Guitarra acústica, banjo, voces en coro y grabaciones con aire; a veces falsete.", g: "Íntimo y honesto, como si te cantaran al lado.", a: ["Bon Iver","Fleet Foxes","Mumford & Sons","Sufjan Stevens"], x: ["The Lumineers","Phoebe Bridgers","Noah Kahan"]},
  {id: "doowop", n: "Doo-wop", y: 1950, f: "soul", o: "Esquinas de Nueva York, Filadelfia y Los Ángeles", p: ["rnb","gospel"], pk: [1954,1962], im: 5, pr: "1950:2 1957:6 1963:2 2026:.5", rg: "eeuu:3", d: "Grupos vocales que cantaban en la calle haciendo los instrumentos con la boca («doo-wop»).", s: "Grupo vocal: el bajo canta «bom bom», los coros hacen sílabas y una voz aguda lleva la melodía; la progresión I–vi–IV–V.", g: "Bastaba con tu voz y la de tus amigos en la esquina.", a: ["The Orioles","The Penguins","The Platters","Frankie Lymon & the Teenagers"], x: ["The Five Satins","Dion and the Belmonts"]},
  {id: "neosoul", n: "Neo soul", y: 1995, f: "soul", o: "EE. UU.", p: ["soul","rnbmod","hiphop"], pk: [1995,2002], im: 6, pr: "1995:3 2000:6 2008:4 2026:4", rg: "eeuu:3 ruk:1", d: "El soul de los 70 con ritmo de hip hop y músicos tocando en vivo: groove relajado y voces sin prisa.", s: "Groove de hip hop tocado por músicos, acordes de jazz (séptimas y novenas), Rhodes y voces sin prisa.", g: "Sensual y orgánico cuando todo sonaba a máquina.", a: ["D'Angelo","Erykah Badu","Lauryn Hill","Maxwell"], x: ["Jill Scott","Musiq Soulchild","Jorja Smith"]},
  {id: "miamibass", n: "Electro y Miami bass", y: 1982, f: "hiphop", o: "Nueva York → Miami", p: ["hiphop","kraftwerk"], pk: [1982,1992], im: 4, pr: "1982:4 1988:5 1995:2 2026:1", rg: "eeuu:3 sudam:1", d: "Hip hop hecho con la TR-808 y sintetizadores, de «Planet Rock» a los bajos enormes de Miami. Es el padre del funk carioca.", s: "TR-808 con el bombo largo y retumbante, sintetizadores y voces de robot; tempos rápidos para bailar.", g: "Graves que se sentían en el coche y en el cuerpo.", a: ["Afrika Bambaataa & the Soulsonic Force","Egyptian Lover","2 Live Crew","Mantronix"], x: ["Arabian Prince","DJ Magic Mike"]},
  {id: "ambient", n: "Ambient", y: 1978, f: "elec", o: "Londres", p: ["experimental","kraftwerk","minimal"], pk: [1978,1995], im: 4, pr: "1978:2 1992:4 2026:3", rg: "ruk:3 europa:2 eeuu:1", d: "Música para estar, no para bailar. Brian Eno la nombró con «Music for Airports» (1978).", s: "Capas de sintetizador largas, poco ritmo, notas que se repiten y se mezclan con el silencio.", g: "Acompaña sin pedir atención: para estudiar, dormir o pensar.", a: ["Brian Eno","Harold Budd","The Orb","Aphex Twin"], x: ["Hiroshi Yoshimura","Stars of the Lid"]},
  {id: "triphop", n: "Trip hop", y: 1991, f: "elec", o: "Bristol", p: ["dub","hiphop","soul"], pk: [1991,1998], im: 5, pr: "1991:3 1996:6 2002:2 2026:2", rg: "ruk:3", d: "Beats lentos de hip hop con el bajo del dub, samples de cine y voces melancólicas.", s: "Beats lentos y pesados, bajo de dub, samples de cine y discos viejos, voces melancólicas.", g: "Oscuro y elegante: música para la noche.", a: ["Massive Attack","Portishead","Tricky"], x: ["DJ Shadow","Morcheeba","Björk («Homogenic», 1997)"]},
  {id: "videojuegos", n: "Música de videojuegos", y: 1978, f: "elec", o: "Japón y EE. UU.", p: ["kraftwerk","cine"], pk: [1985,2026], im: 6, pr: "1978:1 1990:4 2005:5 2026:6", rg: "asia:3 eeuu:2 europa:1", d: "De los pitidos de las máquinas al chiptune y a orquestas enteras: melodías que se repiten mil veces sin cansar.", s: "Al principio, ondas cuadradas de pocos canales (chiptune); hoy, orquesta o lo que pida el juego. Bucles que se repiten sin cansar.", g: "La melodía se te queda después de horas jugando.", a: ["Koji Kondo","Nobuo Uematsu","Yuzo Koshiro","Toby Fox"], x: ["C418 («Minecraft»)","Lena Raine","Yoko Shimomura"]},
  {id: "moombahton", n: "Moombahton", y: 2009, f: "elec", o: "Washington D. C.", p: ["house","reggaeton"], pk: [2010,2016], im: 3, pr: "2009:2 2012:4 2016:3 2026:2", rg: "eeuu:3 caribe:1", d: "Dave Nada bajó un remix de house a 108 BPM en una fiesta de 2009: house con ritmo de reggaetón.", s: "House bajado a 108 BPM con el ritmo de dembow, bajos gordos y sintetizadores de festival.", g: "Juntó a los fans del reggaetón y de la electrónica en la misma pista.", a: ["Dave Nada","Munchi","Major Lazer"], x: ["Dillon Francis","Diplo"]},
  {id: "calypso", n: "Calipso y soca", y: 1914, f: "caribe", o: "Trinidad y Tobago", p: ["africa","europa"], pk: [1950,1985], im: 5, pr: "1914:2 1956:6 1980:5 2026:4", rg: "caribe:3 ruk:1 eeuu:1", d: "Canciones de carnaval con humor y crítica. «Calypso» (1956), de Harry Belafonte, fue el primer LP que vendió un millón; la soca lo aceleró en los 70.", s: "Guitarra, metales y steel pan; letras ingeniosas y medio improvisadas. La soca lo acelera con bombo y sintetizadores.", g: "Humor, crítica y carnaval: se baila y se piensa.", a: ["Lord Kitchener","Mighty Sparrow","Harry Belafonte","Lord Shorty"], x: ["Calypso Rose","Machel Montano"]},
  {id: "rocksteady", n: "Rocksteady", y: 1966, f: "caribe", o: "Kingston, Jamaica", p: ["ska","soul"], pk: [1966,1968], im: 3, pr: "1966:4 1968:5 1970:1 2026:.5", rg: "caribe:3 ruk:1", d: "El ska más lento y suave, con voces de soul. Duró unos dos años y de ahí salió el reggae.", s: "El ska más lento: el bajo pasa al frente, guitarra en el contratiempo y voces suaves en armonía.", g: "Más tiempo para bailar pegado y cantar de amor.", a: ["Alton Ellis","The Paragons","Ken Boothe","The Techniques"], x: ["Phyllis Dillon","Desmond Dekker"]},
  {id: "dembow", n: "Dembow dominicano", y: 2005, f: "urbano", o: "Santo Domingo", p: ["reggaeton","dancehall"], pk: [2015,2026], im: 5, pr: "2005:2 2016:4 2022:6 2026:6", rg: "caribe:3 eeuu:1", d: "El dembow más rápido y crudo, de los barrios de Santo Domingo a todo el mundo latino.", s: "El ritmo del dembow rapidísimo y crudo, bajos distorsionados y voces a gritos que se responden.", g: "Pura energía de barrio, hecha para bailar sin parar.", a: ["El Alfa","Tokischa","Chimbala","Rochy RD"], x: ["Shadow Blow","La Perversa"]},
  {id: "merengue", n: "Merengue", y: 1850, f: "latam", o: "República Dominicana", p: ["africa","espana"], pk: [1965,2000], im: 6, pr: "1850:2 1940:4 1985:8 2000:6 2026:4", rg: "caribe:3 eeuu:1 sudam:1", d: "Acordeón, güira y tambora en compás de dos. En los 80 sus orquestas sonaban en todas las fiestas.", s: "Acordeón, güira y tambora (o metales y piano en las orquestas) en compás de dos muy rápido.", g: "Fácil de bailar: el paso es caminar con el ritmo.", a: ["Johnny Ventura","Wilfrido Vargas","Juan Luis Guerra","Elvis Crespo"], x: ["Ñico Lora","Milly Quezada","Los Hermanos Rosario","Olga Tañón"]},
  {id: "vallenato", n: "Vallenato", y: 1940, f: "latam", o: "Valledupar y la costa caribe de Colombia", p: ["africa","indigena","espana"], pk: [1975,2005], im: 5, pr: "1940:2 1975:5 1995:7 2026:5", rg: "sudam:3 mexico:1", d: "Acordeón, caja y guacharaca contando historias de la provincia. Carlos Vives lo llevó al pop en 1993.", s: "Acordeón diatónico, caja vallenata y guacharaca; aires de paseo, son, merengue y puya.", g: "Historias del pueblo y del amor cantadas como crónica.", a: ["Alejo Durán","Diomedes Díaz","Binomio de Oro","Carlos Vives"], x: ["Rafael Escalona (compositor)","Silvestre Dangond","Jorge Celedón"]},
  {id: "bachata", n: "Bachata", y: 1962, f: "latam", o: "República Dominicana", p: ["bolero","soncubano"], pk: [2000,2026], im: 6, pr: "1962:2 1990:4 2005:7 2026:7", rg: "caribe:3 eeuu:2 europa:1", d: "El bolero de guitarra de los barrios dominicanos, mal visto durante años. Aventura y Romeo Santos lo hicieron global.", s: "Guitarra requinto con arpegios, bongó, güira y bajo; sensual y un poco triste.", g: "Amor y despecho que se bailan pegado.", a: ["José Manuel Calderón","Juan Luis Guerra","Aventura","Romeo Santos"], x: ["Blas Durán","Anthony Santos","Prince Royce"]},
  {id: "grupero", n: "Grupero", y: 1975, f: "latam", o: "Michoacán, Nuevo León y Zacatecas", p: ["balada","cumbia","norteno"], pk: [1985,2000], im: 6, pr: "1975:3 1990:8 2005:5 2026:4", rg: "mexico:3 eeuu:2", d: "Teclados, guitarra eléctrica y baladas para bailar: el sonido de los bailes y la radio de los 90 en México.", s: "Teclados, guitarra eléctrica, bajo y batería; baladas y cumbias con voz sentimental.", g: "Canciones de amor para los bailes de pueblo y la radio.", a: ["Los Bukis","Los Temerarios","Bronco","Los Yonic's"], x: ["Marco Antonio Solís","Grupo Límite","Los Caminantes"]},
  {id: "tejano", n: "Tejano", y: 1975, f: "latam", o: "Texas", p: ["norteno","cumbia","rock60"], pk: [1987,1997], im: 5, pr: "1975:2 1994:7 2000:3 2026:2", rg: "eeuu:3 mexico:2", d: "La música de los mexicoamericanos de Texas: polka, cumbia, pop y sintetizadores. Selena fue su reina.", s: "Acordeón y bajo sexto con sintetizadores, cumbia, polka y balada pop.", g: "La identidad de los mexicoamericanos: de los dos lados a la vez.", a: ["Selena","Little Joe y la Familia","La Mafia","Emilio Navaira"], x: ["Laura Canales","Grupo Mazz","Bobby Pulido"]},
  {id: "tropicalia", n: "Tropicália y MPB", y: 1967, f: "latam", o: "Bahía y São Paulo", p: ["bossa","psico","samba"], pk: [1967,1980], im: 5, pr: "1967:3 1975:5 1990:3 2026:2", rg: "sudam:3", d: "Brasil mezcló el rock psicodélico con lo suyo en plena dictadura; Caetano y Gil terminaron en el exilio.", s: "Samba y bossa nova con guitarras eléctricas, psicodelia, orquesta y collage de sonidos.", g: "Libertad y rebeldía en plena dictadura; suena a Brasil y al mundo.", a: ["Caetano Veloso","Gilberto Gil","Os Mutantes","Gal Costa"], x: ["Tom Zé","Jorge Ben Jor","Milton Nascimento","Marisa Monte"]},
  {id: "sertanejo", n: "Sertanejo", y: 1929, f: "latam", o: "Interior de São Paulo, Goiás y Minas Gerais", p: ["europa","country"], pk: [1990,2026], im: 6, pr: "1929:1 1960:3 1990:6 2015:8 2026:8", rg: "sudam:3", d: "La música del campo de Brasil, de los dúos con viola caipira al «sertanejo universitário», lo más escuchado del país.", s: "Dúos de voces en terceras, viola caipira (diez cuerdas), acordeón; hoy, pop con guitarras y fiesta.", g: "Amor, despecho y fiesta: la música del Brasil del interior.", a: ["Tonico & Tinoco","Chitãozinho & Xororó","Zezé Di Camargo & Luciano","Marília Mendonça"], x: ["Jorge & Mateus","Gusttavo Lima","Henrique & Juliano","Ana Castela"]},
  {id: "fado", n: "Fado", y: 1830, f: "global", o: "Lisboa", p: ["europa"], pk: [1945,1975], im: 4, pr: "1830:2 1950:5 1980:3 2026:3", rg: "europa:3", d: "Una voz y la guitarra portuguesa cantando la «saudade». Es patrimonio de la UNESCO desde 2011.", s: "Una voz que se quiebra, guitarra portuguesa de doce cuerdas y guitarra clásica.", g: "La «saudade»: extrañar algo que quizá no vuelva.", a: ["Amália Rodrigues","Carlos do Carmo","Mariza","Ana Moura"], x: ["Dulce Pontes","Carminho"]},
  {id: "highlife", n: "Highlife", y: 1920, f: "global", o: "Acra (Ghana) y Lagos", p: ["africa","europa","jazz"], pk: [1950,1975], im: 5, pr: "1920:2 1955:6 1975:5 2000:2 2026:2", rg: "africa:3 ruk:1", d: "Bandas de metales y guitarras de Ghana y Nigeria. Fela Kuti tocó en una antes de inventar el afrobeat.", s: "Guitarras que se entrelazan, metales de big band y ritmos de África occidental.", g: "Elegante y bailable: el sonido de la independencia de Ghana.", a: ["E. T. Mensah & the Tempos","Victor Olaiya","Nana Ampadu"], x: ["Prince Nico Mbarga («Sweet Mother», 1976)","Osibisa","Pat Thomas"]},
  {id: "rumba", n: "Rumba congoleña y soukous", y: 1948, f: "global", o: "Kinsasa y Brazzaville", p: ["soncubano","africa"], pk: [1955,1990], im: 6, pr: "1948:2 1965:6 1985:6 2026:4", rg: "africa:3 europa:1", d: "Los discos de son cubano volvieron a África y se transformaron: guitarras que se entrelazan. Patrimonio de la UNESCO desde 2021.", s: "Guitarras eléctricas que se enredan, la clave cubana y la «sebene» (la parte rápida para bailar).", g: "Te pone a bailar de una a otra canción sin parar.", a: ["Wendo Kolosoy","Le Grand Kallé","Franco & TPOK Jazz","Tabu Ley Rochereau","Papa Wemba"], x: ["Koffi Olomidé","Kanda Bongo Man","Fally Ipupa"]},
  {id: "tarab", n: "Música árabe (tarab)", y: 1920, f: "global", o: "El Cairo y Beirut", p: [], pk: [1940,1975], im: 6, pr: "1920:3 1960:7 1980:5 2026:3", rg: "africa:3 asia:3", d: "Grandes voces con orquesta que hacen entrar al público en éxtasis («tarab»). Umm Kulthum llenaba el mundo árabe por radio.", s: "Gran orquesta (laúd, violines, qanun, ney) y una voz que adorna cada frase con escalas de cuartos de tono (maqam).", g: "El éxtasis del tarab: canciones de una hora que hacen llorar al público.", a: ["Umm Kulthum","Mohammed Abdel Wahab","Fairuz","Abdel Halim Hafez"], x: ["Warda","Amr Diab"]},
  {id: "filmi", n: "Bollywood (filmi)", y: 1931, f: "global", o: "Bombay (Mumbai)", p: ["india","europa"], pk: [1950,2026], im: 8, pr: "1931:3 1960:7 1990:7 2026:8", rg: "asia:3 ruk:1 africa:1", d: "Las canciones de las películas indias, desde la primera con sonido (1931). Las cantan voces de estudio para millones de personas.", s: "Orquesta india y occidental, sitar, tabla, coros y voces agudas; hoy también electrónica.", g: "Cada película trae sus canciones: se bailan, se cantan y se recuerdan.", a: ["Lata Mangeshkar","Mohammed Rafi","R. D. Burman","A. R. Rahman"], x: ["Asha Bhosle","Kishore Kumar","S. D. Burman","Arijit Singh"]},
  {id: "rai", n: "Raï", y: 1930, f: "global", o: "Orán, Argelia → Francia", p: ["tarab"], pk: [1985,2000], im: 4, pr: "1930:1 1985:4 1996:5 2026:2", rg: "africa:3 europa:2", d: "Canciones de las tabernas de Orán que hablaban de lo prohibido; con sintetizadores se volvió pop en Francia.", s: "Al principio, flautas y tambores; desde los 80, sintetizadores, caja de ritmos y voz con mucho adorno.", g: "Cantaba lo que no se podía decir: amor, alcohol, libertad.", a: ["Cheikha Rimitti","Khaled","Cheb Mami"], x: ["Rachid Taha","Cheb Hasni"]},
  {id: "flamenco", n: "Flamenco", y: 1850, f: "global", o: "Andalucía (comunidad gitana) → cafés cantantes de Sevilla y Madrid", p: ["espana"], pk: [1955,2026], im: 7, pr: "1850:2 1900:4 1960:5 1990:5 2018:6 2026:6", rg: "europa:3 sudam:1 mexico:1", d: "Cante, toque y baile de Andalucía, con raíz gitana. Nació en los cafés cantantes del siglo XIX y es patrimonio de la UNESCO desde 2010.", s: "Guitarra con rasgueos y falsetas, palmas y taconeo, una voz rasgada y el compás de doce tiempos de la bulería y la soleá.", g: "Duelo y fiesta en la misma copla: la emoción a flor de piel («duende»).", a: ["La Niña de los Peines","Camarón de la Isla","Paco de Lucía","Enrique Morente"], x: ["Silverio Franconetti (cafés cantantes, siglo XIX)","Rosalía («El mal querer», 2018)","Estrella Morente"]},
  {id: "rumbacub", n: "Rumba cubana", y: 1880, f: "latam", o: "Solares de La Habana y Matanzas", p: ["africa","espana"], pk: [1950,1990], im: 5, pr: "1880:2 1950:4 1990:3 2026:2", rg: "caribe:3", d: "La fiesta de los patios de La Habana y Matanzas tras la abolición: tambores, canto y baile (yambú, guaguancó, columbia). Patrimonio de la UNESCO desde 2016.", s: "Tres tumbadoras, claves y palitos; un solista que canta y un coro que responde.", g: "Música de barrio para bailar en pareja, con el tambor que «habla».", a: ["Los Muñequitos de Matanzas","Chano Pozo","Celeste Mendoza"], x: ["Los Papines","Yoruba Andabo"]},
  {id: "bomba", n: "Bomba y plena", y: 1700, f: "latam", o: "Puerto Rico (Loíza y Ponce)", p: ["africa","espana"], pk: [1950,1965], im: 4, pr: "1700:2 1900:3 1955:5 2000:2 2026:3", rg: "caribe:3 eeuu:1", d: "La bomba nació de los africanos esclavizados en las haciendas de Puerto Rico; la plena, hacia 1900 en Ponce, es el «periódico cantado». Cortijo e Ismael Rivera las llevaron a la radio.", s: "Bomba: barriles que dialogan con el bailador. Plena: panderos y una copla que cuenta la noticia.", g: "Baile, protesta y crónica del barrio. Bad Bunny las volvió a poner de moda.", a: ["Rafael Cortijo y su Combo","Ismael Rivera","Manuel «Canario» Jiménez"], x: ["Los Hermanos Ayala","Plena Libre","Bad Bunny («Café con ron», 2025)"]},
  {id: "kompa", n: "Kompa", y: 1955, f: "caribe", o: "Puerto Príncipe, Haití", p: ["merengue"], pk: [1965,2026], im: 4, pr: "1955:3 1975:5 2000:4 2026:4", rg: "caribe:3 eeuu:1 europa:1", d: "Nemours Jean-Baptiste hizo más lento el merengue y le puso el sabor de Haití. Es el padre del zouk y llegó hasta la champeta de Cartagena.", s: "Tambora y güira de merengue más lentas, guitarras que repiten, metales y luego teclados.", g: "Bailar pegado, sin prisa: la fiesta de Haití y su diáspora.", a: ["Nemours Jean-Baptiste","Tabou Combo","Sweet Micky"], x: ["Coupé Cloué","T-Vice","Carimi"]},
  {id: "champeta", n: "Champeta", y: 1980, f: "latam", o: "Cartagena y San Basilio de Palenque (picós)", p: ["rumba","highlife","kompa"], pk: [1995,2026], im: 4, pr: "1980:1 1998:4 2010:3 2026:4", rg: "sudam:3 caribe:1", d: "Los picós (sistemas de sonido) de Cartagena ponían discos africanos y caribeños; los músicos de Palenque los volvieron propios.", s: "Guitarras del soukous, bajo que salta y, desde los 90, cajas de ritmos y voces en «palenquero».", g: "El orgullo afro de Cartagena, para bailar sin soltar a la pareja.", a: ["Viviano Torres","Elio Boom","Mr. Black"], x: ["Charles King","Louis Towers"]},
  {id: "huayno", n: "Huayno", y: 1650, f: "latam", o: "Andes de Perú y Bolivia", p: ["indigena","espana"], pk: [1950,1990], im: 4, pr: "1650:3 1900:4 1960:6 1990:5 2026:4", rg: "sudam:3", d: "El canto y el baile más extendido de los Andes, con raíz quechua y colonial. Con la migración a Lima se grabó y llenó coliseos.", s: "Escala pentatónica, compás de dos con el golpe al inicio, arpa, violín, charango y quena; voces agudas.", g: "La nostalgia del pueblo y la fiesta del migrante en la ciudad.", a: ["Picaflor de los Andes","Flor Pucarina","Pastorita Huaracina"], x: ["Dina Páucar","Amanda Portales"]},
  {id: "chicha", n: "Cumbia peruana y chicha", y: 1965, f: "latam", o: "Lima y la Amazonía peruana", p: ["cumbia","huayno","surf"], pk: [1975,2026], im: 5, pr: "1965:2 1980:5 2000:4 2026:5", rg: "sudam:3 mexico:1", d: "La cumbia con guitarras eléctricas del surf y melodías del huayno. La chicha fue la música de los migrantes andinos en Lima.", s: "Guitarra eléctrica con mucho efecto (wah, reverb) que hace la melodía, timbales y güiro de cumbia.", g: "Psicodélica y bailable: el sonido de la Lima que crecía.", a: ["Los Mirlos","Chacalón y la Nueva Crema","Los Shapis","Los Demonios del Mantaro"], x: ["Grupo 5","Corazón Serrano","Agua Marina","Juaneco y su Combo"]},
  {id: "klezmer", n: "Klezmer", y: 1700, f: "global", o: "Comunidades judías de Europa del Este → Nueva York", p: [], pk: [1910,1930], im: 3, pr: "1700:2 1920:4 1950:1 1990:2 2026:2", rg: "europa:3 eeuu:2", d: "La música de las bodas judías askenazíes. Con la emigración a Nueva York se grabó en los años 20 y renació en los 80.", s: "Clarinete y violín que «lloran» y ríen, escalas con segunda aumentada, compases que aceleran.", g: "Alegría y lamento a la vez: música para bailar en las bodas.", a: ["Naftule Brandwein","Dave Tarras","The Klezmatics"], x: ["Klezmer Conservatory Band","Itzhak Perlman (In the Fiddler's House, 1995)"]},
  {id: "gamelan", n: "Gamelan", y: 1600, f: "global", o: "Java y Bali (Indonesia)", p: [], pk: [1600,1950], im: 4, pr: "1600:4 1900:4 2026:2", rg: "asia:3 europa:1", d: "Orquestas de gongs y metalófonos de bronce. Debussy lo oyó en París en 1889 y cambió la música clásica; luego la música minimalista.", s: "Capas de gongs y metalófonos que se entrelazan en ciclos, escalas de cinco notas (sléndro) y siete (pélog).", g: "Un sonido que brilla y gira, hecho entre muchos.", a: ["Gamelan de las cortes de Yogyakarta y Surakarta","Gong kebyar de Bali (desde hacia 1915)","Gamelan de la Exposición de París (1889)"], x: ["Claude Debussy («Pagodes», 1903)","Colin McPhee («Tabuh-Tabuhan», 1936)","Steve Reich","Lou Harrison"]},
  {id: "bhangra", n: "Bhangra", y: 1977, f: "global", o: "Punyab → Southall (Reino Unido)", p: ["filmi","disco"], pk: [1985,2026], im: 5, pr: "1977:2 1990:4 2003:6 2026:6", rg: "ruk:3 asia:3 eeuu:1", d: "El baile de la cosecha del Punyab, mezclado con disco y pop por los jóvenes de origen indio en Reino Unido. «Mundian To Bach Ke» (1998) le dio la vuelta al mundo.", s: "El dhol (tambor grande) en un ritmo que rebota, tumbi (una cuerda), voces con gritos «hoi» y bajos electrónicos.", g: "Energía de fiesta y orgullo de la diáspora.", a: ["Alaap","Heera","Malkit Singh","Panjabi MC («Mundian To Bach Ke», 1998)"], x: ["Daler Mehndi","Diljit Dosanjh","AP Dhillon","Apache Indian"]},
  {id: "enka", n: "Enka", y: 1960, f: "global", o: "Japón", p: [], pk: [1960,1990], im: 4, pr: "1960:5 1975:6 1990:4 2026:2", rg: "asia:3", d: "La balada sentimental de Japón: amores perdidos, puertos y nieve. Fue lo más vendido del país en los 60 y 70.", s: "Escala pentatónica menor, voz con mucho vibrato y adorno (kobushi), orquesta con guitarra eléctrica y cuerdas.", g: "Melancolía elegante: cantar la tristeza en el karaoke.", a: ["Hibari Misora","Saburō Kitajima","Sayuri Ishikawa"], x: ["Kiyoshi Hikawa"]},
  {id: "krautrock", n: "Krautrock", y: 1968, f: "rock", o: "Alemania Occidental (Colonia, Düsseldorf, Berlín)", p: ["psico","experimental"], pk: [1969,1976], im: 5, pr: "1968:1 1972:3 1980:2 2026:2", rg: "europa:3 ruk:1", d: "Jóvenes alemanes que no querían copiar el rock de EE. UU.: improvisación, cinta y máquinas. De aquí salieron Kraftwerk, el post-punk y la electrónica.", s: "Batería que no para y no cambia («motorik»), repetición hipnótica, sintetizadores y cintas.", g: "Avanzar sin prisa: música que te lleva por la carretera.", a: ["Can","Neu!","Faust","Tangerine Dream"], x: ["Cluster","Harmonia","Amon Düül II","Klaus Schulze"]},
  {id: "industrial", n: "Industrial", y: 1976, f: "elec", o: "Londres y Sheffield", p: ["experimental","krautrock"], pk: [1985,1998], im: 5, pr: "1976:1 1990:5 1997:5 2026:2", rg: "ruk:3 europa:2 eeuu:2", d: "Throbbing Gristle fundó Industrial Records en 1976: ruido, máquinas y provocación. Nine Inch Nails y Rammstein lo llevaron a los estadios.", s: "Ruidos de metal y fábrica, cajas de ritmos duras, guitarras distorsionadas y voces gritadas o procesadas.", g: "La rabia de la ciudad de fábricas hecha ritmo.", a: ["Throbbing Gristle","Cabaret Voltaire","Einstürzende Neubauten","Nine Inch Nails"], x: ["Ministry","Skinny Puppy","Front 242 (EBM)","Rammstein"]},
  {id: "hardcore", n: "Hardcore punk", y: 1978, f: "rock", o: "Los Ángeles y Washington D. C.", p: ["punk"], pk: [1980,1986], im: 5, pr: "1978:1 1982:4 1990:3 2026:2", rg: "eeuu:3 europa:1 sudam:1", d: "El punk más rápido, corto y sin adornos, con sellos propios y conciertos para todas las edades («hazlo tú mismo»). De aquí salieron el grunge y el pop punk.", s: "Canciones de un minuto, batería a toda velocidad, guitarras saturadas y voces gritadas.", g: "Energía pura y una comunidad hecha a mano.", a: ["Black Flag","Dead Kennedys","Bad Brains","Minor Threat"], x: ["Circle Jerks","Fugazi","Agnostic Front"]},
  {id: "kwaito", n: "Kwaito", y: 1992, f: "global", o: "Soweto, Sudáfrica", p: ["house","hiphop"], pk: [1994,2005], im: 4, pr: "1992:2 1998:5 2005:4 2026:2", rg: "africa:3", d: "El house más lento de los townships, con voces habladas en lenguas locales. La música de la juventud negra tras el fin del apartheid (1994).", s: "House a medio tiempo (100–110 BPM), bajos gordos, voces en coro y frases que se repiten.", g: "Sonaba a libertad: fiesta y orgullo de una generación nueva.", a: ["Boom Shaka","Arthur Mafokate","TKZee","Mandoza"], x: []},
  {id: "jersey", n: "Jersey club", y: 2002, f: "elec", o: "Newark, Nueva Jersey (desde el Baltimore club)", p: ["house","hiphop"], pk: [2010,2026], im: 4, pr: "2002:1 2012:3 2023:5 2026:5", rg: "eeuu:3 europa:1", d: "El club de Baltimore llegó a Newark y se volvió más rápido y lleno de rebotes. En los 2020 se coló en el rap y el pop.", s: "Unos 140 BPM, el bombo en ráfagas de cinco, el chirrido de una cama y voces cortadas en bucle.", g: "Imposible no saltar: los bombos te empujan.", a: ["DJ Tameil","Brick Bandits","UNIIQU3","DJ Sliink"], x: ["Lil Uzi Vert («Just Wanna Rock», 2022)"]},
  {id: "gqom", n: "Gqom", y: 2010, f: "global", o: "Durban, Sudáfrica", p: ["kwaito","house"], pk: [2015,2026], im: 4, pr: "2010:1 2016:4 2020:4 2026:4", rg: "africa:3 europa:1", d: "House oscuro y crudo hecho en computadoras de los townships de Durban. «Gqom» suena como el golpe del bombo.", s: "Bombos rotos fuera del tiempo, sin hi-hat continuo, bajos graves y voces que se repiten.", g: "Hipnótico y pesado: baile de un barrio que se hizo global.", a: ["DJ Lag","Distruction Boyz («Omunye», 2017)","Babes Wodumo («Wololo», 2016)","Rudeboyz"], x: ["Naked Boyz","Beyoncé («My Power», 2019)"]},
  {id: "afrohouse", n: "Afro house", y: 2005, f: "global", o: "Sudáfrica → clubes de Europa", p: ["house","africa"], pk: [2015,2026], im: 6, pr: "2005:2 2015:4 2024:7 2026:7", rg: "africa:3 europa:2 eeuu:1", d: "House con tambores y voces de África. De los clubes de Johannesburgo pasó a Ibiza y a los festivales; «Move» (2024) llegó a las listas.", s: "Bombo en cada tiempo con percusiones africanas, acordes oscuros y cantos que se repiten.", g: "Profundo y elegante: un baile largo que se siente espiritual.", a: ["Black Coffee","Culoe De Song","Keinemusik"], x: ["Adam Port («Move», 2024)","Themba","Da Capo"]},
  {id: "synthwave", n: "Synthwave", y: 2005, f: "elec", o: "Francia e internet", p: ["synthpop","cine","videojuegos"], pk: [2011,2026], im: 5, pr: "2005:1 2011:4 2020:6 2026:5", rg: "europa:3 eeuu:2", d: "Nostalgia de los 80 que nadie del género vivió: películas, autos y videojuegos. La película «Drive» (2011) y «Stranger Things» lo hicieron famoso.", s: "Sintetizadores analógicos, arpegios, batería con mucha reverb y bajos que corren en corcheas.", g: "Una noche de neón que nunca existió.", a: ["Kavinsky","College","Perturbator","The Midnight"], x: ["The Weeknd («Blinding Lights», 2019)","Kyle Dixon y Michael Stein (tema de «Stranger Things», 2016)","Gunship"]},
  {id: "vaporwave", n: "Vaporwave", y: 2010, f: "elec", o: "Internet", p: ["pop80","ambient"], pk: [2011,2016], im: 3, pr: "2010:1 2012:3 2016:3 2026:2", rg: "eeuu:3 europa:1 asia:1", d: "Música de centro comercial y comerciales de los 80 y 90, ralentizada y en bucle. Un género nacido en internet, con estética de Windows 95 y estatuas griegas.", s: "Samples de pop y jazz de ascensor más lentos, con eco y en bucle; ambiente de sueño.", g: "Ironía y nostalgia por un futuro que no llegó.", a: ["Chuck Person (Daniel Lopatin)","Macintosh Plus (Vektroid)","James Ferraro"], x: ["Saint Pepsi (future funk)","Blank Banshee"]},
  {id: "futurebass", n: "Future bass", y: 2010, f: "elec", o: "Glasgow → Sídney y Los Ángeles", p: ["dubstep","trap"], pk: [2014,2018], im: 5, pr: "2010:1 2015:6 2018:5 2026:3", rg: "ruk:3 eeuu:2 asia:1", d: "Electrónica con acordes grandes que se «abren» como olas. Flume y luego The Chainsmokers lo llevaron al pop.", s: "Acordes de sintetizador que suben y bajan de volumen (sidechain), hi-hats del trap y voces cortadas en el drop.", g: "Eufórico y tierno a la vez: el drop que se siente como abrazo.", a: ["Hudson Mohawke","Rustie","Flume"], x: ["The Chainsmokers («Roses», 2015)","Illenium","San Holo"]},
  {id: "rage", n: "Rage", y: 2020, f: "hiphop", o: "EE. UU. (Atlanta e internet)", p: ["trap","emorap","edm"], pk: [2020,2026], im: 5, pr: "2020:3 2022:6 2026:6", rg: "eeuu:3 europa:1", d: "El trap con sintetizadores de festival. «Whole Lotta Red» (Playboi Carti, 2020) y Ken Carson lo volvieron el sonido de los conciertos de rap más locos.", s: "Sintetizadores distorsionados como de EDM, 808 saturados, voces gritadas o con mucho Auto-Tune.", g: "Energía de mosh: rap para saltar y empujarse.", a: ["Playboi Carti","Trippie Redd","Ken Carson","Yeat"], x: ["Lil Uzi Vert","Destroy Lonely"]},
  {id: "plugg", n: "Plugg y pluggnb", y: 2013, f: "hiphop", o: "Atlanta (productores de SoundCloud)", p: ["trap","rnbmod"], pk: [2018,2026], im: 4, pr: "2013:1 2019:3 2024:4 2026:4", rg: "eeuu:3 europa:1", d: "Trap suave y brillante de SoundCloud, con melodías de videojuego. El «pluggnb» le sumó las voces del R&B.", s: "Sintetizadores brillantes y simples, 808 limpios, la etiqueta del productor al inicio y voces melódicas.", g: "Rap relajado que se siente de ensueño.", a: ["MexikoDro","StoopidXool","BeatPluggz"], x: ["Summrs","Autumn!"]},
  {id: "hardstyle", n: "Hardstyle", y: 2000, f: "elec", o: "Países Bajos", p: ["trance","techno"], pk: [2005,2015], im: 5, pr: "2000:1 2008:5 2014:5 2026:4", rg: "europa:3 asia:1", d: "Bombo distorsionado y melodías épicas del trance: la música de los festivales neerlandeses (Qlimax, Defqon.1).", s: "Unos 150 BPM, bombo saturado que hace la melodía («kick»), sintetizadores épicos y gritos de MC.", g: "Euforia de multitud: el bombo se siente en el pecho.", a: ["The Prophet","Headhunterz","Brennan Heart","Showtek"], x: ["Q-dance (Qlubtempo, 2000)"]},
  {id: "zouk", n: "Zouk", y: 1979, f: "caribe", o: "Guadalupe y Martinica", p: ["kompa","calypso"], pk: [1984,1995], im: 5, pr: "1979:2 1987:6 2000:4 2026:3", rg: "caribe:3 europa:2 africa:2", d: "Kassav' mezcló el kompa y los tambores de las Antillas francesas con sintetizadores. Se escuchó en África y en Brasil (lambada) y de él salió la kizomba.", s: "Tambores gwo ka con caja de ritmos, sintetizadores, bajo que canta y voces en criollo.", g: "Fiesta y romance: «zouk» quiere decir «fiesta».", a: ["Kassav'","Jocelyne Béroard","Zouk Machine («Maldòn», 1989)"], x: ["Edith Lefel","Malavoi","Kaysha"]},
  {id: "kizomba", n: "Kizomba", y: 1984, f: "global", o: "Luanda (Angola) → Lisboa", p: ["zouk","africa"], pk: [1995,2026], im: 5, pr: "1984:1 1995:4 2010:5 2026:5", rg: "africa:3 europa:2", d: "El zouk se volvió más lento y sensual en Angola, con el semba. Hoy se baila en academias de todo el mundo.", s: "Caja de ritmos lenta, bajo grave, sintetizadores suaves y voces románticas en portugués.", g: "Un baile pegado, lento y elegante.", a: ["Eduardo Paim","Nelo Paim (productor)"], x: ["Anselmo Ralph","C4 Pedro","Nelson Freitas"]},
  {id: "dangdut", n: "Dangdut", y: 1970, f: "global", o: "Yakarta, Indonesia", p: ["filmi","tarab","hardrock"], pk: [1975,2026], im: 6, pr: "1970:2 1980:6 2005:7 2026:7", rg: "asia:3", d: "Melodías del cine indio y la música árabe con guitarras de rock. Rhoma Irama lo volvió la música del pueblo en Indonesia; el «koplo» de Java es su versión rápida.", s: "El tambor kendang hace «dang-dut», flauta, guitarra eléctrica y voces con mucho adorno.", g: "Música de toda la gente: para bailar en bodas y en la calle.", a: ["Rhoma Irama","Elvy Sukaesih","Inul Daratista","Via Vallen"], x: ["Nella Kharisma","Didi Kempot"]},
  {id: "sonidera", n: "Cumbia sonidera", y: 1960, f: "latam", o: "Tepito y Peñón de los Baños, Ciudad de México", p: ["cumbia"], pk: [1975,2026], im: 5, pr: "1960:1 1980:5 2000:5 2026:5", rg: "mexico:3 eeuu:1", d: "Los sonideros ponían cumbias en los bailes de barrio con sus equipos de sonido gigantes y saludos al micrófono. Patrimonio cultural de la Ciudad de México desde 2023.", s: "Cumbia con eco, el saludo del sonidero encima («¡Hasta Puebla!») y teclados.", g: "El baile de barrio: los saludos unen a los que se fueron con los que se quedaron.", a: ["Sonido La Changa","Sonido Fascinación"], x: ["Los Ángeles Azules"]},
  {id: "rebajada", n: "Cumbia rebajada", y: 1965, f: "latam", o: "Colonia Independencia, Monterrey", p: ["cumbia","sonidera"], pk: [1990,2010], im: 4, pr: "1965:1 1995:4 2010:3 2026:3", rg: "mexico:3 eeuu:1", d: "En Monterrey se tocaban las cumbias colombianas más lentas, con la tornamesa o la cinta más despacio. Las fuentes no se ponen de acuerdo: algunas dicen mediados de los 60 y otras, los 90.", s: "Cumbia lenta y grave, voces que suenan más graves y espesas.", g: "Un sonido de barrio: la cumbia se vuelve pesada y se baila despacio.", a: ["Sonido Dueñez (Gabriel Dueñez)","Celso Piña"], x: ["Grupo Jejeje (rebajadas por Sonido Dueñez)"]},
  {id: "tribal", n: "Tribal guarachero", y: 2003, f: "elec", o: "Ciudad de México → Monterrey", p: ["house","cumbia"], pk: [2010,2013], im: 4, pr: "2003:1 2011:5 2015:3 2026:2", rg: "mexico:3 eeuu:2", d: "House con percusiones de cumbia y prehispánicas. 3BallMTY lo llevó al mundo con «Inténtalo» (2011) y ganó el Grammy Latino a Mejor Artista Nuevo en 2012.", s: "Bombo de house con tamborazo y percusión de cumbia, flautas, sintetizadores y botas puntiagudas en la pista.", g: "Una fiesta mexicana de club, para bailar en grupo.", a: ["3BallMTY («Inténtalo», 2011)","Toy Selectah (productor)","Erick Rincón"], x: ["DJ Otto","Sheeqo Beat","América Sierra"]},
  {id: "sierreno", n: "Sierreño", y: 1991, f: "latam", o: "Sierra de Sinaloa, Durango y Sonora", p: ["norteno"], pk: [2013,2026], im: 5, pr: "1991:1 2005:2 2015:5 2026:6", rg: "mexico:3 eeuu:2", d: "El corrido sin acordeón: solo guitarras y bajo. Ariel Camacho lo volvió masivo y es la base de los corridos tumbados.", s: "Requinto (guitarra que hace los adornos), guitarra de doce cuerdas y tuba o bajo quinto.", g: "Sencillo y cercano: guitarras que suenan a rancho y a tristeza.", a: ["Los Ciclones del Arroyo","Ariel Camacho y Los Plebes del Rancho","Los Plebes del Rancho de Ariel Camacho"], x: ["Iván Cornejo (sierreño triste)","Eslabón Armado"]},
  {id: "cumbiavillera", n: "Cumbia villera", y: 1999, f: "latam", o: "Villa La Esperanza, San Fernando (Buenos Aires)", p: ["cumbia"], pk: [2000,2005], im: 5, pr: "1999:3 2002:6 2010:4 2026:4", rg: "sudam:3", d: "La cumbia de las villas del conurbano durante la crisis argentina: letras crudas sobre la calle, la policía y la fiesta. Pablo Lescano la fundó con Flor de Piedra.", s: "Cumbia con teclados (el «sonido Lescano»), güiro, timbales y gritos de los músicos.", g: "Contaba la vida de los barrios como era, sin pedir permiso.", a: ["Pablo Lescano","Flor de Piedra","Damas Gratis","Yerba Brava"], x: ["Los Pibes Chorros","Mala Fama"]},
  {id: "mexa", n: "Reggaetón mexa (o ñero)", y: 2018, f: "urbano", o: "Ciudad de México y Estado de México (Neza, Valle de Chalco)", p: ["reggaeton","sonidera"], pk: [2021,2026], im: 6, pr: "2018:1 2021:4 2023:7 2026:7", rg: "mexico:3 eeuu:1", d: "El reggaetón de los barrios del Valle de México, con raíces en los 2000 (cumbiatón, Pablito Mix). «La Bebé» (2021) y «Gatita» (2022) lo volvieron viral.", s: "Dembow rápido y crudo, bajos de sonidero, voces con mucho Auto-Tune y jerga de barrio.", g: "Suena a la calle propia: el reggaetón con acento chilango.", a: ["Yng Lvcas («La Bebé», 2021)","Bellakath («Gatita», 2022)","El Bogueto","Uzielito Mix (productor)"], x: ["Pablito Mix (cumbiatón, pionero)","Yeri Mua","Dani Flow","El Malilla","Kevin AMF"]},
  {id: "rkt", n: "RKT", y: 2011, f: "urbano", o: "Conurbano bonaerense (San Martín)", p: ["cumbiavillera","reggaeton"], pk: [2020,2026], im: 5, pr: "2011:1 2020:5 2023:6 2026:6", rg: "sudam:3", d: "Cumbia villera y reggaetón en los bailes del conurbano (el nombre viene de Rescate Bailable). «L-Gante RKT» (2020) lo llevó a las listas; la «cumbia 420» es parte de él.", s: "El dembow con teclados de cumbia, bajos fuertes, voces con Auto-Tune y el grito del DJ.", g: "Fiesta del barrio argentino: rápido, pegadizo y crudo.", a: ["L-Gante («L-Gante RKT», 2020)","Papu DJ","La Joaqui","Callejero Fino"], x: ["Mambo DJ («El golozo»)","Thomy DJ","El Mas Ladrón"]},
  {id: "neoperreo", n: "Neoperreo", y: 2016, f: "urbano", o: "Santiago de Chile e internet", p: ["reggaeton","edm"], pk: [2017,2022], im: 3, pr: "2016:2 2019:4 2026:3", rg: "sudam:3 europa:2 mexico:1", d: "Reggaetón hecho fuera del Caribe y de las disqueras, con electrónica y estética de internet. Tomasa del Real le dio el nombre.", s: "Dembow con sintetizadores fríos, bajos de club y voces que juegan con el deseo y el humor.", g: "El perreo hecho por ellas: libre, raro y de internet.", a: ["Tomasa del Real","Ms Nina","Bad Gyal"], x: ["La Zowi"]},
  {id: "guaracha", n: "Guaracha (aleteo)", y: 2012, f: "elec", o: "Medellín y el Eje Cafetero (Colombia)", p: ["house"], pk: [2018,2026], im: 4, pr: "2012:1 2018:3 2022:5 2026:5", rg: "sudam:3 mexico:1", d: "House tribal colombiano para bailar «aleteando» y zapateando. No es la guaracha cubana. Víctor Cárdenas y DJ Pereira lo empezaron.", s: "Bombo de house rápido, percusión tribal, flautas y voces cortas que se repiten.", g: "Energía de rumba colombiana: se baila con todo el cuerpo.", a: ["Víctor Cárdenas","DJ Pereira","Marcela Reyes"], x: []},
  {id: "funkauto", n: "Funk automotivo (phonk brasileño)", y: 2016, f: "urbano", o: "São Paulo", p: ["funkcarioca","phonk"], pk: [2022,2026], im: 6, pr: "2016:1 2022:5 2024:8 2026:8", rg: "sudam:3 europa:2 asia:1", d: "El funk de São Paulo, hecho para sonar en los autos con bocinas gigantes. Fuera de Brasil lo llaman «phonk brasileño»; en 2023 «Automotivo Bibi Fogosa» llegó al n.º 1 de Spotify en Ucrania.", s: "Bajos y bombos distorsionados al máximo, cencerro como el del phonk, voces cortadas y sirenas.", g: "Brutal y bailable: el bajo que hace vibrar los autos.", a: ["DJ GBR («Ritmo dos Fluxos», 2016)","Bibi Babydoll y DJ Brunin XM («Automotivo Bibi Fogosa», 2023)"], x: []},
]

/**
 * AÑOS DE LOS ARTISTAS (las barritas sobre la línea del género elegido): por género, 'Nombre: desde-hasta, desde-hasta; …'
 * con los años en que grabaron lo que los hizo importantes (no las fechas de Spotify, que suelen ser reediciones); dos
 * tramos = dos etapas (Skatalites: 1963–65 y desde 1983); 2026 = hoy. El nombre es el de `a` o `x` sin «(…)».
 */
export const EPOCAS = {
  africa: "Babatunde Olatunji: 1959-1966; Toumani Diabaté: 1987-2024; Ali Farka Touré: 1987-2006",
  indigena: "Carlos Chávez: 1921-1940; Los Kjarkas: 1976-2000; Lila Downs: 1996-2026",
  europa: "Johann Sebastian Bach: 1708-1750; Wolfgang Amadeus Mozart: 1773-1791; Ludwig van Beethoven: 1795-1827; Frédéric Chopin: 1830-1849",
  espana: "Gaspar Sanz: 1674-1697; Santiago de Murcia: 1714-1732",
  folkeu: "The Dubliners: 1962-1979; The Chieftains: 1964-1999; The Pogues: 1984-1990",
  polka: "Johann Strauss II: 1845-1899; Juventino Rosas: 1884-1894; Frankie Yankovic: 1947-1960",
  espirituales: "Fisk Jubilee Singers: 1871-1878; Harry T. Burleigh: 1916-1924; Paul Robeson: 1925-1958; Marian Anderson: 1925-1965",
  habanera: "Manuel Saumell: 1839-1870; Sebastián Iradier: 1859-1865; Ignacio Cervantes: 1870-1905",
  ragtime: "Scott Joplin: 1899-1917; James Scott: 1903-1922; Joseph Lamb: 1907-1919, 1959-1960",
  danzon: "Miguel Faílde: 1879-1900; Antonio María Romeu: 1910-1955; Acerina y su Danzonera: 1945-1975",
  tango: "Carlos Gardel: 1917-1935; Aníbal Troilo: 1937-1960; Osvaldo Pugliese: 1939-1995; Astor Piazzolla: 1955-1990",
  sonmex: "Ritchie Valens: 1958-1959; Son de Madera: 1992-2026",
  bolero: "Agustín Lara: 1928-1955; Consuelo Velázquez: 1940-1960; Trío Los Panchos: 1944-1970; Armando Manzanero: 1959-1985; Luis Miguel: 1991-1997",
  tinpan: "Irving Berlin: 1911-1946; George Gershwin: 1919-1937; Cole Porter: 1928-1956",
  blues: "Ma Rainey: 1923-1928; Bessie Smith: 1923-1933; Charley Patton: 1929-1934; Robert Johnson: 1936-1937",
  jazz: "Louis Armstrong: 1923-1931, 1947-1971; Jelly Roll Morton: 1923-1930, 1938-1940; King Oliver: 1923-1928; Sidney Bechet: 1923-1959",
  soncubano: "Sexteto Habanero: 1925-1931; Ignacio Piñeiro: 1927-1935; Trío Matamoros: 1928-1960; Arsenio Rodríguez: 1940-1956",
  samba: "Donga: 1916-1930; Cartola: 1928-1940, 1974-1980; Noel Rosa: 1929-1937; Carmen Miranda: 1930-1950",
  country: "The Carter Family: 1927-1941; Jimmie Rodgers: 1927-1933; Hank Williams: 1947-1952; Johnny Cash: 1955-1971, 1994-2003",
  gospel: "Thomas A. Dorsey: 1932-1950; Sister Rosetta Tharpe: 1938-1960; The Soul Stirrers: 1939-1957; Mahalia Jackson: 1947-1971",
  mariachi: "Lucha Reyes: 1935-1944; Jorge Negrete: 1937-1953; Pedro Infante: 1943-1957; José Alfredo Jiménez: 1950-1973",
  norteno: "Los Alegres de Terán: 1948-1975; Ramón Ayala: 1963-2010; Cornelio Reyna: 1963-1985; Los Tigres del Norte: 1972-2026",
  banda: "Banda El Recodo: 1955-2026; Jenni Rivera: 1995-2012; La Arrolladora Banda El Limón: 1997-2026; Banda MS: 2003-2026",
  swing: "Duke Ellington: 1927-1956; Benny Goodman: 1934-1945; Count Basie: 1936-1960; Glenn Miller: 1938-1944",
  cumbia: "Lucho Bermúdez: 1940-1965; Andrés Landero: 1960-1985; Los Corraleros de Majagual: 1961-1975; Totó la Momposina: 1982-2026",
  crooners: "Bing Crosby: 1931-1954; Frank Sinatra: 1940-1969; Nat King Cole: 1943-1965; Dean Martin: 1948-1970",
  bebop: "Charlie Parker: 1945-1954; Dizzy Gillespie: 1945-1956; Bud Powell: 1945-1956; Thelonious Monk: 1947-1964",
  latinjazz: "Machito y sus Afro-Cubans: 1940-1960; Mario Bauzá: 1940-1975, 1990-1993; Chano Pozo: 1947-1948; Tito Puente: 1949-2000",
  rnb: "Louis Jordan: 1942-1951; Fats Domino: 1949-1963; Ruth Brown: 1949-1960; Ray Charles: 1952-1962",
  folk: "Woody Guthrie: 1940-1947; Pete Seeger: 1948-1965; Joan Baez: 1960-1975; Bob Dylan: 1962-1965",
  mambo: "Benny Moré: 1948-1963; Pérez Prado: 1949-1958; Tito Puente: 1949-1960; Enrique Jorrín: 1951-1960",
  rockroll: "Elvis Presley: 1954-1958, 1968-1972; Chuck Berry: 1955-1964; Little Richard: 1955-1957; Buddy Holly: 1956-1959",
  cool: "Miles Davis: 1949-1964; Dave Brubeck: 1951-1967; Bill Evans: 1956-1980; John Coltrane: 1957-1967",
  chicago: "Muddy Waters: 1948-1964, 1977-1981; Howlin' Wolf: 1951-1973; B. B. King: 1951-1970; Willie Dixon: 1951-1965",
  experimental: "Pierre Schaeffer: 1948-1959; Louis y Bebe Barron: 1950-1960; Karlheinz Stockhausen: 1952-1970; Delia Derbyshire: 1962-1973; Wendy Carlos: 1968-1982",
  bossa: "Antônio Carlos Jobim: 1956-1976; Vinicius de Moraes: 1956-1980; João Gilberto: 1958-1964; Astrud Gilberto: 1963-1970",
  ska: "Prince Buster: 1961-1967; Toots & the Maytals: 1962-1966; The Skatalites: 1963-1965, 1983-2026; Desmond Dekker: 1963-1970",
  rock60: "The Beatles: 1962-1970; The Beach Boys: 1962-1971; The Rolling Stones: 1963-1972; The Who: 1964-1978",
  soul: "Sam Cooke: 1957-1964; Otis Redding: 1962-1967; Marvin Gaye: 1962-1982; Aretha Franklin: 1967-1975",
  funk: "James Brown: 1965-1976; Sly & the Family Stone: 1967-1975; Parliament-Funkadelic: 1970-1981; Earth, Wind & Fire: 1971-1983",
  psico: "Jefferson Airplane: 1966-1972; Jimi Hendrix: 1967-1970; Pink Floyd: 1967-1972; The Doors: 1967-1971; Grateful Dead: 1967-1995",
  balada: "Raphael: 1962-1985; José José: 1970-1990; Camilo Sesto: 1971-1991; Juan Gabriel: 1971-2016",
  reggae: "Toots & the Maytals: 1968-1981, 2004-2020; Jimmy Cliff: 1969-1986; Bob Marley & The Wailers: 1970-1981; Peter Tosh: 1976-1987",
  nuevacancion: "Violeta Parra: 1953-1967; Mercedes Sosa: 1962-2009; Víctor Jara: 1966-1973; Silvio Rodríguez: 1975-1996",
  hardrock: "Led Zeppelin: 1968-1980; Deep Purple: 1968-1976, 1984-1993; Queen: 1973-1991; AC/DC: 1975-1990",
  salsa: "Héctor Lavoe: 1967-1987; Willie Colón: 1967-1982; Celia Cruz: 1974-2003; Rubén Blades: 1977-1988",
  prog: "King Crimson: 1969-1974, 1981-1984; Genesis: 1970-1977; Pink Floyd: 1971-1979; Yes: 1971-1978",
  metal: "Black Sabbath: 1970-1981; Judas Priest: 1976-1990; Iron Maiden: 1980-1992; Metallica: 1983-1991",
  fusion: "Miles Davis: 1969-1975; Weather Report: 1971-1986; Chick Corea: 1972-1978; Herbie Hancock: 1973-1983",
  afrobeat: "Fela Kuti: 1970-1992; Tony Allen: 1968-1979",
  kraftwerk: "Kraftwerk: 1974-1986; Giorgio Moroder: 1975-1986; Jean-Michel Jarre: 1976-1988; Yellow Magic Orchestra: 1978-1983",
  dub: "Lee «Scratch» Perry: 1968-1979; King Tubby: 1971-1985; Augustus Pablo: 1971-1985; Scientist: 1979-1985",
  disco: "Gloria Gaynor: 1974-1979; Donna Summer: 1975-1983; Bee Gees: 1975-1979; Chic: 1977-1980",
  hiphop: "DJ Kool Herc: 1973-1977; Grandmaster Flash: 1976-1983; Afrika Bambaataa: 1980-1986; Run-DMC: 1983-1990",
  punk: "Patti Smith: 1975-1979, 1996-2012; Ramones: 1976-1980; Sex Pistols: 1976-1978; The Clash: 1977-1982",
  citypop: "Tatsuro Yamashita: 1976-1986; Mariya Takeuchi: 1978-1988; Anri: 1978-1988; Miki Matsubara: 1979-1985",
  postpunk: "Talking Heads: 1977-1985; Joy Division: 1978-1980; Siouxsie and the Banshees: 1978-1988; The Cure: 1979-1992",
  synthpop: "Depeche Mode: 1981-1993; Duran Duran: 1981-1986; Eurythmics: 1983-1989; Pet Shop Boys: 1985-1993",
  dancehall: "Yellowman: 1981-1987; Shabba Ranks: 1988-1995; Beenie Man: 1993-2004; Sean Paul: 2002-2006",
  pop80: "Michael Jackson: 1979-1991; Prince: 1979-1991; Madonna: 1983-1992; Whitney Houston: 1985-1992",
  alt: "R.E.M.: 1983-1996; The Smiths: 1983-1987; Sonic Youth: 1983-1995; Pixies: 1987-1991, 2004-2026",
  house: "Frankie Knuckles: 1977-1995; Larry Heard: 1985-1991; Marshall Jefferson: 1986-1990; Daft Punk: 1995-2013",
  rockesp: "Soda Stereo: 1984-1997, 2007-2008; Caifanes: 1987-1995, 2011-2026; Maná: 1990-2006; Café Tacvba: 1992-2007",
  reggaeesp: "Nando Boom: 1986-1994; El General: 1990-1997",
  boombap: "Eric B. & Rakim: 1986-1992; Public Enemy: 1987-1991; A Tribe Called Quest: 1990-1998, 2016; Nas: 1994-2002, 2020-2023",
  gfunk: "N.W.A: 1987-1991; 2Pac: 1991-1996; Dr. Dre: 1992-2001; Snoop Dogg: 1993-2004",
  techno: "Juan Atkins: 1981-1990; Derrick May: 1987-1990; Kevin Saunderson: 1987-1992; Jeff Mills: 1990-2026",
  rapesp: "Vico C: 1989-2002; Control Machete: 1996-2002; Cartel de Santa: 2002-2016; Calle 13: 2005-2014",
  rnbmod: "Janet Jackson: 1986-1997; Mariah Carey: 1990-1999, 2005-2008; Boyz II Men: 1991-1997; TLC: 1992-1999",
  funkcarioca: "DJ Marlboro: 1989-2005; Tati Quebra Barraco: 2002-2010; Anitta: 2013-2026; MC Kevinho: 2016-2018",
  grunge: "Soundgarden: 1988-1996, 2012-2017; Nirvana: 1989-1994; Alice in Chains: 1990-1996, 2009-2018; Pearl Jam: 1991-1998",
  trance: "Paul van Dyk: 1993-2008; Tiësto: 1997-2009; Armin van Buuren: 1999-2026; Darude: 1999-2001",
  jungle: "LTJ Bukem: 1991-2000; Goldie: 1992-1998; Roni Size: 1993-2000; Andy C: 1993-2026",
  kpop: "Seo Taiji and Boys: 1992-1996; BIGBANG: 2006-2018; BTS: 2013-2022, 2026; BLACKPINK: 2016-2023, 2025-2026",
  poplatino: "Luis Miguel: 1987-1999; Thalía: 1990-2003; Shakira: 1995-2010, 2022-2026; Ricky Martin: 1995-2005",
  rapsur: "UGK: 1992-2007; OutKast: 1994-2006; Three 6 Mafia: 1995-2006; Lil Jon: 1997-2005",
  poppunk: "Green Day: 1994-2005; Blink-182: 1997-2003, 2011-2023; My Chemical Romance: 2004-2013, 2019-2026; Paramore: 2005-2023",
  reggaeton: "Daddy Yankee: 1994-2023; Ivy Queen: 1997-2007; Tego Calderón: 2002-2008; Don Omar: 2003-2012",
  ukg: "MJ Cole: 1998-2000; Artful Dodger: 1998-2001; Craig David: 1999-2002, 2016-2018; So Solid Crew: 2000-2002",
  numetal: "Korn: 1994-2002; Limp Bizkit: 1997-2001; System of a Down: 1998-2005; Linkin Park: 2000-2017, 2024-2026",
  teenpop: "Backstreet Boys: 1996-2001; Spice Girls: 1996-2000; Britney Spears: 1998-2008; *NSYNC: 1998-2002",
  grime: "Wiley: 2002-2008; Dizzee Rascal: 2003-2009; Skepta: 2006-2019; Stormzy: 2014-2023",
  dubstep: "Skream: 2005-2010; Benga: 2005-2012; Burial: 2006-2026; Skrillex: 2010-2014, 2023",
  trap: "T.I.: 2003-2008; Gucci Mane: 2005-2013, 2016-2018; Future: 2011-2026; Migos: 2013-2021",
  rapmain: "Kanye West: 2004-2016; Drake: 2009-2026; Kendrick Lamar: 2011-2026; J. Cole: 2011-2021",
  indie: "The White Stripes: 1999-2007; The Strokes: 2001-2006, 2020; Arcade Fire: 2004-2013; Arctic Monkeys: 2006-2022",
  edm: "David Guetta: 2009-2017; Calvin Harris: 2009-2017; Swedish House Mafia: 2010-2013, 2022; Avicii: 2011-2018",
  popmod: "Rihanna: 2005-2016; Taylor Swift: 2012-2026; Ariana Grande: 2013-2024; Billie Eilish: 2016-2026",
  afrobeats: "Wizkid: 2010-2026; Davido: 2011-2026; Burna Boy: 2012-2026; Tems: 2019-2026",
  rnbalt: "Frank Ocean: 2011-2016; The Weeknd: 2011-2026; SZA: 2014-2026; Daniel Caesar: 2017-2026",
  drill: "Chief Keef: 2012-2015; Headie One: 2017-2022; Pop Smoke: 2019-2020; Central Cee: 2020-2026",
  amapiano: "Kabza De Small: 2018-2026; DJ Maphorisa: 2019-2026; Tyla: 2019-2026; Uncle Waffles: 2021-2026",
  lofi: "J Dilla: 1995-2006; Nujabes: 1998-2010; Lofi Girl: 2017-2026",
  phonk: "SpaceGhostPurrp: 2010-2013; DVRST: 2021-2022; Kordhell: 2021-2023",
  emorap: "Lil Peep: 2015-2017; XXXTentacion: 2015-2018; Lil Uzi Vert: 2015-2023; Juice WRLD: 2018-2019",
  urbano: "J Balvin: 2013-2021; Anuel AA: 2015-2016, 2018-2021; Bad Bunny: 2016-2026; Karol G: 2017-2026",
  tumbados: "Fuerza Regida: 2018-2026; Natanael Cano: 2019-2026; Junior H: 2019-2026; Peso Pluma: 2020-2026",
  hyperpop: "SOPHIE: 2013-2021; A. G. Cook: 2013-2026; Charli XCX: 2016-2026; 100 gecs: 2019-2023",
  bedroom: "Mac DeMarco: 2012-2026; Cuco: 2016-2023; Clairo: 2017-2026; beabadoobee: 2017-2026",
  india: "Bismillah Khan: 1947-2006; Ali Akbar Khan: 1955-2009; Ravi Shankar: 1956-1971; Zakir Hussain: 1970-2024",
  chanson: "Édith Piaf: 1935-1963; Jacques Brel: 1953-1967, 1977; Charles Aznavour: 1955-2018; Serge Gainsbourg: 1958-1987",
  cine: "Max Steiner: 1933-1959; Bernard Herrmann: 1941-1975; Ennio Morricone: 1964-2016; John Williams: 1975-2023; Hans Zimmer: 1988-2026",
  minimal: "La Monte Young: 1958-1966; Terry Riley: 1964-1969; Steve Reich: 1965-1988; Philip Glass: 1976-2002",
  jpop: "Namie Amuro: 1995-2018; Utada Hikaru: 1998-2010, 2016-2026; Ayumi Hamasaki: 1998-2008; Kenshi Yonezu: 2012-2026",
  mandopop: "Teresa Teng: 1970-1990; Jacky Cheung: 1985-2010; Faye Wong: 1989-2003; Jay Chou: 2000-2026",
  surf: "The Ventures: 1960-1970; Dick Dale: 1961-1964, 1993-1996; The Beach Boys: 1962-1965; Jan and Dean: 1963-1966",
  glam: "T. Rex: 1970-1973; Slade: 1971-1974; David Bowie: 1972-1974; Roxy Music: 1972-1975",
  shoegaze: "Cocteau Twins: 1982-1996; My Bloody Valentine: 1988-1991, 2013; Ride: 1990-1994, 2017-2024; Slowdive: 1990-1995, 2017-2023",
  britpop: "Suede: 1992-1996; Blur: 1993-1997; Oasis: 1994-1997, 2025; Pulp: 1994-1998, 2025",
  bluegrass: "Bill Monroe: 1945-1970; Ralph Stanley: 1947-1966, 2000-2002; Flatt & Scruggs: 1948-1969; Alison Krauss: 1987-2011",
  indiefolk: "Sufjan Stevens: 2003-2015; Bon Iver: 2007-2019; Fleet Foxes: 2008-2020; Mumford & Sons: 2009-2018",
  doowop: "The Orioles: 1948-1954; The Penguins: 1954-1956; The Platters: 1955-1960; Frankie Lymon & the Teenagers: 1956-1957",
  neosoul: "D'Angelo: 1995-2000, 2014-2015; Lauryn Hill: 1996-1999; Maxwell: 1996-2001, 2009; Erykah Badu: 1997-2010",
  miamibass: "Afrika Bambaataa & the Soulsonic Force: 1982-1983; Egyptian Lover: 1984-1986; Mantronix: 1985-1988; 2 Live Crew: 1986-1990",
  ambient: "Brian Eno: 1975-1983; Harold Budd: 1978-1984; The Orb: 1990-1992; Aphex Twin: 1992-1994",
  triphop: "Massive Attack: 1991-1998; Portishead: 1994-1997, 2008; Tricky: 1995-1998",
  videojuegos: "Koji Kondo: 1985-1998; Nobuo Uematsu: 1987-2004; Yuzo Koshiro: 1987-1994; Toby Fox: 2015-2026",
  moombahton: "Dave Nada: 2009-2012; Major Lazer: 2009-2017",
  calypso: "Lord Kitchener: 1946-1990; Mighty Sparrow: 1956-1990; Harry Belafonte: 1956-1960; Lord Shorty: 1973-1980",
  rocksteady: "Alton Ellis: 1966-1969; Ken Boothe: 1966-1974; The Paragons: 1966-1968; The Techniques: 1966-1968",
  dembow: "El Alfa: 2010-2026; Tokischa: 2019-2026",
  merengue: "Johnny Ventura: 1964-1990; Wilfrido Vargas: 1975-1990; Juan Luis Guerra: 1984-1998; Elvis Crespo: 1998-2000",
  vallenato: "Alejo Durán: 1960-1989; Diomedes Díaz: 1976-2013; Binomio de Oro: 1976-1992; Carlos Vives: 1993-2026",
  bachata: "José Manuel Calderón: 1962-1965; Juan Luis Guerra: 1990-1992; Aventura: 1999-2011, 2019-2021; Romeo Santos: 2011-2026",
  grupero: "Los Bukis: 1975-1995, 2021-2022; Bronco: 1985-1997, 2003-2019; Los Temerarios: 1986-2024",
  tejano: "Little Joe y la Familia: 1970-1992; Selena: 1989-1995; La Mafia: 1990-1998",
  tropicalia: "Caetano Veloso: 1967-1969, 1972-2000; Gilberto Gil: 1967-1969, 1972-2000; Os Mutantes: 1968-1972; Gal Costa: 1968-1985",
  sertanejo: "Tonico & Tinoco: 1944-1994; Chitãozinho & Xororó: 1982-2010; Zezé Di Camargo & Luciano: 1991-2010; Marília Mendonça: 2016-2021",
  fado: "Amália Rodrigues: 1945-1990; Carlos do Carmo: 1963-2019; Mariza: 2001-2026; Ana Moura: 2003-2026",
  highlife: "E. T. Mensah & the Tempos: 1950-1970; Victor Olaiya: 1954-1975; Nana Ampadu: 1963-1990",
  rumba: "Wendo Kolosoy: 1948-1960; Le Grand Kallé: 1953-1966; Franco & TPOK Jazz: 1956-1989; Tabu Ley Rochereau: 1959-1990; Papa Wemba: 1969-2016",
  tarab: "Umm Kulthum: 1924-1973; Mohammed Abdel Wahab: 1925-1970; Fairuz: 1952-2010; Abdel Halim Hafez: 1952-1977",
  filmi: "Mohammed Rafi: 1946-1980; Lata Mangeshkar: 1949-2000; R. D. Burman: 1961-1994; A. R. Rahman: 1992-2026",
  rai: "Cheikha Rimitti: 1952-2006; Cheb Mami: 1982-2004; Khaled: 1985-2000",
  flamenco: "La Niña de los Peines: 1910-1950; Paco de Lucía: 1967-2014; Enrique Morente: 1967-2010; Camarón de la Isla: 1969-1992; Rosalía: 2017-2026",
  rumbacub: "Chano Pozo: 1940-1948; Los Muñequitos de Matanzas: 1952-2026",
  bomba: "Rafael Cortijo y su Combo: 1954-1962; Ismael Rivera: 1954-1980",
  kompa: "Nemours Jean-Baptiste: 1955-1970; Tabou Combo: 1968-2026",
  champeta: "Viviano Torres: 1988-2000; Elio Boom: 1998",
  huayno: "Flor Pucarina: 1960-1987",
  chicha: "Los Mirlos: 1973-2026",
  klezmer: "Naftule Brandwein: 1923-1927; The Klezmatics: 1986-2026",
  gamelan: "Colin McPhee: 1931-1938",
  bhangra: "Alaap: 1977; Heera: 1979; Panjabi MC: 1998-2003; Diljit Dosanjh: 2004-2026",
  enka: "Hibari Misora: 1949-1989; Saburō Kitajima: 1962-2026; Sayuri Ishikawa: 1973-2026; Kiyoshi Hikawa: 2000-2026",
  krautrock: "Tangerine Dream: 1967-1985; Can: 1968-1979; Neu!: 1971-1975; Faust: 1971-1975",
  industrial: "Cabaret Voltaire: 1973-1994; Throbbing Gristle: 1976-1981; Einstürzende Neubauten: 1980-2026; Nine Inch Nails: 1989-2026",
  hardcore: "Black Flag: 1978-1986; Dead Kennedys: 1978-1986; Bad Brains: 1979-1989; Minor Threat: 1980-1983",
  kwaito: "Boom Shaka: 1993-1998; Arthur Mafokate: 1995-2005; TKZee: 1997-1998; Mandoza: 1999-2016",
  jersey: "DJ Tameil: 1999-2010; Brick Bandits: 2005-2015; Lil Uzi Vert: 2022-2023",
  gqom: "DJ Lag: 2012-2026; Babes Wodumo: 2016-2018; Distruction Boyz: 2016-2026",
  afrohouse: "Black Coffee: 2005-2026; Culoe De Song: 2009-2026; Keinemusik: 2009-2026",
  synthwave: "Kavinsky: 2005-2013; College: 2008-2013; Perturbator: 2012-2026; The Weeknd: 2019-2020",
  vaporwave: "Chuck Person: 2010; Macintosh Plus: 2011; James Ferraro: 2011",
  futurebass: "Hudson Mohawke: 2009-2026; Rustie: 2010-2015; Flume: 2012-2026; The Chainsmokers: 2015-2016",
  rage: "Playboi Carti: 2018-2026; Trippie Redd: 2021-2022; Ken Carson: 2021-2026; Yeat: 2021-2026",
  plugg: "BeatPluggz: 2013",
  hardstyle: "The Prophet: 2002-2026; Headhunterz: 2005-2026; Brennan Heart: 2005-2026",
  zouk: "Kassav': 1979-2026; Jocelyne Béroard: 1980-2026; Zouk Machine: 1989-1990",
  kizomba: "Eduardo Paim: 1991-2026",
  dangdut: "Rhoma Irama: 1973-2026; Inul Daratista: 2003-2010; Via Vallen: 2017-2026",
  sonidera: "Sonido La Changa: 1968-2026",
  rebajada: "Celso Piña: 1980-2019",
  tribal: "3BallMTY: 2011-2013",
  sierreno: "Los Ciclones del Arroyo: 1991-2026; Ariel Camacho y Los Plebes del Rancho: 2013-2015; Los Plebes del Rancho de Ariel Camacho: 2015-2026",
  cumbiavillera: "Pablo Lescano: 1999-2026; Flor de Piedra: 1999-2000; Damas Gratis: 2000-2026",
  mexa: "El Bogueto: 2020-2026; Yng Lvcas: 2021-2026; Bellakath: 2022-2026",
  rkt: "L-Gante: 2020-2026; Papu DJ: 2020-2026",
  neoperreo: "Tomasa del Real: 2016-2026; Ms Nina: 2016-2026; Bad Gyal: 2016-2026",
  guaracha: "Víctor Cárdenas: 2021; Marcela Reyes: 2022",
  funkauto: "DJ GBR: 2016; Bibi Babydoll y DJ Brunin XM: 2023-2024",
}

/** Carriles de los inventos (la franja de abajo del árbol), de arriba abajo. */
export const CARRILES = [{"id":"grabar","nombre":"Grabar"},{"id":"micro","nombre":"Micrófonos y consolas"},{"id":"dinamica","nombre":"Compresores y voz"},{"id":"espacio","nombre":"Reverb y eco"},{"id":"instrumento","nombre":"Instrumentos y sintes"},{"id":"ritmo","nombre":"Cajas de ritmos y samplers"},{"id":"escuchar","nombre":"Cómo escuchamos"}]

/**
 * INVENTOS que cambiaron el sonido: año, nombre, carril, q (qué cambió), e (ejemplos: canciones o artistas que lo usaron;
 * con «canción», botón de Spotify) y g (géneros que ayudó a crear: se encienden en el mapa). Revisados en fuentes.
 */
export const INVENTOS = [
  {id: "fonografo", y: 1877, n: "Fonógrafo", c: "grabar", q: "Por primera vez la música se pudo guardar y volver a oír.", e: ["Thomas Edison graba «Mary Had a Little Lamb» (1877)","El primer disco de jazz (1917)"], g: ["tinpan","jazz","blues"]},
  {id: "grabacion-electrica", y: 1925, n: "Grabación eléctrica", c: "grabar", q: "El micrófono y el amplificador reemplazan a la bocina de grabar: se oyen los graves y la voz suave.", e: ["Bing Crosby","Las orquestas de swing"], g: ["crooners","swing","bolero"]},
  {id: "cinta-magnetica", y: 1948, n: "Cinta magnética (Ampex 200)", c: "grabar", q: "Se puede grabar, cortar y pegar. Bing Crosby la pagó para grabar su programa de radio.", e: ["The Bing Crosby Show (1948)","Pierre Schaeffer corta cintas (1948)","Les Paul y Mary Ford, «How High the Moon» (1951)"], g: ["experimental","crooners","dub"]},
  {id: "octopus", y: 1957, n: "Grabadora de 8 pistas (Ampex «Octopus»)", c: "grabar", q: "Cada instrumento en su pista: grabar encima de lo ya grabado sin perderlo (Sel-Sync).", e: ["Les Paul, su «Octopus» (1957)","Atlantic Records y el R&B de Ray Charles"], g: ["rnb","soul"]},
  {id: "4-pistas", y: 1963, n: "4 pistas en Abbey Road", c: "grabar", q: "Los Beatles graban por capas y luego juntan pistas para seguir agregando.", e: ["The Beatles, «I Want to Hold Your Hand» (1963)","«Sgt. Pepper's» (1967), en dos máquinas de 4"], g: ["rock60","psico"]},
  {id: "8-pistas", y: 1968, n: "8 pistas en el estudio", c: "grabar", q: "Más pistas, más capas: coros, cuerdas y efectos sin juntar nada.", e: ["The Beatles, «Hey Jude» en Trident (1968)","El «Álbum blanco» (1968)"], g: ["psico","prog"]},
  {id: "24-pistas", y: 1968, n: "Grabadora de 24 pistas (MCI)", c: "grabar", q: "La primera de 24 pistas en cinta de 2 pulgadas: el formato de casi todos los discos de los 70 y 80.", e: ["Queen, «Bohemian Rhapsody» (1975)"], g: ["prog","hardrock","pop80"]},
  {id: "portastudio", y: 1979, n: "Portastudio (TEAC 144)", c: "grabar", q: "Cuatro pistas en un casete: el estudio en tu cuarto.", e: ["Bruce Springsteen, «Nebraska» (1982)","Las maquetas del punk y el indie"], g: ["alt","bedroom"]},
  {id: "pro-tools", y: 1991, n: "Pro Tools", c: "grabar", q: "La grabadora se vuelve computadora: cortar y corregir sin cinta.", e: ["Ricky Martin, «Livin' la Vida Loca» (1999): el primer n.º 1 hecho todo en Pro Tools"], g: ["poplatino","teenpop","popmod"]},
  {id: "fruityloops", y: 1997, n: "FruityLoops (FL Studio)", c: "grabar", q: "Un estudio entero barato en la PC: patrones, Channel rack y Piano roll.", e: ["Soulja Boy, «Crank That» (2007)","Martin Garrix, «Animals» (2013)","Metro Boomin"], g: ["trap","drill","phonk","edm"]},
  {id: "ableton-live", y: 2001, n: "Ableton Live", c: "grabar", q: "Un estudio que también se toca en vivo, en clips.", e: ["Daft Punk, gira «Alive 2007»","Skrillex"], g: ["edm","dubstep","hyperpop"]},
  {id: "garageband", y: 2004, n: "GarageBand", c: "grabar", q: "Producir viene gratis en la computadora; se graban discos enteros en una habitación.", e: ["Rihanna, «Umbrella» (2007): nació de un loop de GarageBand","Billie Eilish y Finneas graban en su cuarto (con Logic, 2019)"], g: ["bedroom","popmod"]},
  {id: "rca-44", y: 1931, n: "Micrófono de cinta RCA 44", c: "micro", q: "El micrófono de la radio y del estudio por 15 años: voz cálida y cercana.", e: ["Los crooners","Las big bands en la radio"], g: ["crooners","swing"]},
  {id: "neumann-u-47", y: 1949, n: "Neumann U 47", c: "micro", q: "Un micrófono de condensador que capta el detalle de la voz.", e: ["The Beatles lo usaron en casi todas sus voces","Frank Sinatra"], g: ["crooners","rock60"]},
  {id: "shure-sm58", y: 1966, n: "Shure SM58", c: "micro", q: "El micrófono duro y barato de casi todos los escenarios.", e: ["Los conciertos de rock desde los 70"], g: ["hardrock","punk"]},
  {id: "consola-neve", y: 1970, n: "Consola Neve", c: "micro", q: "Previos con un color cálido; la Neve 8028 de Sound City hizo un «sonido».", e: ["Fleetwood Mac, «Never Going Back Again» (1976)","Nirvana, «Nevermind» (1991)"], g: ["hardrock","grunge"]},
  {id: "ssl-4000", y: 1979, n: "Consola SSL 4000 E", c: "micro", q: "Compresor y puerta en cada canal y compresor de bus que «pega» la mezcla.", e: ["El pop y el hip hop de los 80 y 90"], g: ["pop80","rnbmod","boombap"]},
  {id: "fairchild", y: 1959, n: "Compresor Fairchild 660/670", c: "dinamica", q: "Compresor de válvulas que empareja voces y baterías sin que se note.", e: ["Abbey Road: la batería de Ringo desde 1966 y las voces de los Beatles"], g: ["rock60","psico"]},
  {id: "la-2a", y: 1965, n: "Compresor LA-2A", c: "dinamica", q: "Compresión óptica, suave y lenta: la voz al frente sin saltos.", e: ["Voces y bajos de innumerables discos"], g: ["soul","rnbmod"]},
  {id: "1176", y: 1967, n: "Compresor 1176", c: "dinamica", q: "Compresor rapidísimo (FET) que le da pegada y agresividad.", e: ["Voces de rock y rap, cajas y bajos"], g: ["hardrock","boombap"]},
  {id: "reverb-con-puerta", y: 1980, n: "Reverb con puerta (gated reverb)", c: "dinamica", q: "Una reverb enorme que se corta de golpe: la batería de los 80.", e: ["Peter Gabriel, «Intruder» (1980)","Phil Collins, «In the Air Tonight» (1981)"], g: ["pop80","synthpop"]},
  {id: "auto-tune", y: 1997, n: "Auto-Tune", c: "dinamica", q: "Afinaba la voz y, exagerado, se volvió un instrumento.", e: ["Cher, «Believe» (1998)","T-Pain","Kanye West, «808s & Heartbreak» (2008)"], g: ["rapmain","trap","urbano","emorap","hyperpop"]},
  {id: "camara-de-eco", y: 1947, n: "Cámara de eco", c: "espacio", q: "Un cuarto vacío con bocina y micrófono: la primera reverb artificial en un disco de éxito.", e: ["The Harmonicats, «Peg o' My Heart» (1947)"], g: ["crooners","doowop"]},
  {id: "reverb-de-placa-emt-140", y: 1957, n: "Reverb de placa EMT 140", c: "espacio", q: "Una placa de acero que vibra: reverb en cualquier estudio.", e: ["El pop de los 60 y 70"], g: ["soul","rock60"]},
  {id: "echoplex", y: 1959, n: "Echoplex (eco de cinta)", c: "espacio", q: "Eco portátil con un bucle de cinta: la guitarra se repite a sí misma.", e: ["Jimmy Page","Brian May","Andy Summers"], g: ["hardrock","psico"]},
  {id: "reverb-de-resorte", y: 1961, n: "Reverb de resorte (Fender)", c: "espacio", q: "Unos resortes dentro de una caja dan el sonido «mojado» de la guitarra.", e: ["Dick Dale, «Misirlou» (1962)","El surf rock"], g: ["surf","dub"]},
  {id: "space-echo", y: 1974, n: "Space Echo (Roland RE-201)", c: "espacio", q: "Eco de cinta con reverb de resorte que se toca en vivo.", e: ["Lee «Scratch» Perry","King Tubby"], g: ["dub","reggae"]},
  {id: "organo-hammond", y: 1935, n: "Órgano Hammond", c: "instrumento", q: "Un órgano eléctrico para iglesias pequeñas que se volvió el sonido del gospel y del soul.", e: ["Las iglesias de gospel","Jimmy Smith"], g: ["gospel","soul","prog"]},
  {id: "guitarra-electrica", y: 1951, n: "Guitarra y bajo eléctricos", c: "instrumento", q: "La Telecaster y el Precision Bass de Fender: guitarra sólida y bajo con trastes.", e: ["El rock and roll","Muddy Waters enchufado"], g: ["rockroll","chicago","rnb"]},
  {id: "pianos-electricos", y: 1955, n: "Pianos eléctricos (Wurlitzer y Rhodes)", c: "instrumento", q: "Pianos que se amplifican y suenan a campana.", e: ["Ray Charles, «What'd I Say» (1959)","The Doors, «Riders on the Storm» (1971)","Herbie Hancock, «Head Hunters» (1973)"], g: ["rnb","fusion","lofi"]},
  {id: "fuzz", y: 1962, n: "Fuzz (Maestro Fuzz-Tone)", c: "instrumento", q: "La primera distorsión en pedal; nadie la quería hasta 1965.", e: ["The Rolling Stones, «(I Can't Get No) Satisfaction» (1965)"], g: ["rock60","psico","hardrock"]},
  {id: "amplificador-marshall", y: 1962, n: "Amplificador Marshall", c: "instrumento", q: "Volumen y distorsión de amplificador: el muro de guitarras.", e: ["Jimi Hendrix","The Who"], g: ["hardrock","metal"]},
  {id: "mellotron", y: 1963, n: "Mellotron", c: "instrumento", q: "Un teclado que toca cintas grabadas de flautas, cuerdas y coros.", e: ["The Beatles, «Strawberry Fields Forever» (1967)","King Crimson (1969)"], g: ["psico","prog"]},
  {id: "sintetizador-moog", y: 1964, n: "Sintetizador Moog", c: "instrumento", q: "Sonidos hechos con electricidad, controlados con un teclado.", e: ["Wendy Carlos, «Switched-On Bach» (1968)"], g: ["experimental","prog"]},
  {id: "pedal-wah-wah", y: 1967, n: "Pedal wah-wah", c: "instrumento", q: "La guitarra «habla» al mover el pie.", e: ["Jimi Hendrix","Isaac Hayes, «Theme from Shaft» (1971)"], g: ["psico","funk"]},
  {id: "minimoog", y: 1970, n: "Minimoog", c: "instrumento", q: "El primer sintetizador portátil: bajos y solos que nadie había oído.", e: ["Kraftwerk, «Autobahn» (1974)","Parliament, «Flash Light» (1977)"], g: ["funk","kraftwerk","prog"]},
  {id: "prophet-5", y: 1978, n: "Prophet-5", c: "instrumento", q: "Sintetizador polifónico que guarda sus sonidos: acordes de sintetizador en todo el pop.", e: ["Michael Jackson, «Thriller» (1982)","Madonna, «Like a Virgin» (1984)"], g: ["synthpop","pop80"]},
  {id: "juno", y: 1982, n: "Roland Juno-60 y Juno-106", c: "instrumento", q: "Sintetizadores baratos y cálidos: pads y bajos del pop y del house.", e: ["a-ha, «Take On Me» (1985)","Mr. Fingers, «Can You Feel It» (1986)"], g: ["synthpop","house"]},
  {id: "yamaha-dx7", y: 1983, n: "Yamaha DX7", c: "instrumento", q: "Síntesis FM digital: su piano eléctrico sonó en la mayoría de las baladas de 1986.", e: ["Whitney Houston","a-ha, «Take On Me» (1985)","Kenny Loggins, «Danger Zone» (1986)"], g: ["pop80","rnbmod","balada"]},
  {id: "midi", y: 1983, n: "MIDI", c: "instrumento", q: "Un idioma común: cualquier teclado, caja de ritmos o computadora se entienden.", e: ["Todos los estudios desde los 80"], g: ["synthpop","house"]},
  {id: "sl-1200", y: 1972, n: "Tornamesa Technics SL-1200", c: "ritmo", q: "Una tornamesa fuerte y precisa: el instrumento del DJ.", e: ["Los DJ del Bronx","Los clubes de house y techno"], g: ["hiphop","house","techno"]},
  {id: "roland-cr-78", y: 1978, n: "Roland CR-78", c: "ritmo", q: "La primera caja de ritmos que se programa a tu gusto.", e: ["Blondie, «Heart of Glass» (1978)","Phil Collins, «In the Air Tonight» (1981)"], g: ["disco","synthpop"]},
  {id: "fairlight-cmi", y: 1979, n: "Fairlight CMI", c: "ritmo", q: "Sampler en una computadora: cualquier sonido grabado se toca con el teclado.", e: ["Kate Bush, «Babooshka» (1980)","Peter Gabriel, «Shock the Monkey» (1982)","El golpe de orquesta de «Planet Rock» (1982)"], g: ["synthpop","pop80","miamibass"]},
  {id: "tr-808", y: 1980, n: "Caja de ritmos TR-808", c: "ritmo", q: "Un bombo largo que canta, palmas y cencerro: fracasó en ventas y cambió la música.", e: ["Marvin Gaye, «Sexual Healing» (1982)","Afrika Bambaataa, «Planet Rock» (1982)","Kanye West, «808s & Heartbreak» (2008)"], g: ["hiphop","miamibass","rapsur","trap","drill"]},
  {id: "linn-lm-1", y: 1980, n: "Linn LM-1", c: "ritmo", q: "La primera caja con sonidos grabados de batería real.", e: ["Prince, «1999» (1982) y «Purple Rain» (1984)"], g: ["pop80"]},
  {id: "roland-tb-303", y: 1981, n: "Roland TB-303", c: "ritmo", q: "Un bajo que fracasó imitando bajos y, torcido, inventó el acid house.", e: ["Phuture, «Acid Tracks» (1987)"], g: ["house","techno","trance"]},
  {id: "tr-909", y: 1983, n: "Caja de ritmos TR-909", c: "ritmo", q: "Bombo seco y platillos grabados: el pulso del house y del techno.", e: ["Los clubes de Chicago y Detroit","Jeff Mills"], g: ["house","techno","trance","hardstyle"]},
  {id: "e-mu-sp-1200", y: 1987, n: "E-mu SP-1200", c: "ritmo", q: "Sampler de 12 bits con «swing»: el sonido sucio de la época dorada del rap.", e: ["Pete Rock","DJ Premier"], g: ["boombap"]},
  {id: "akai-mpc60", y: 1988, n: "Akai MPC60", c: "ritmo", q: "Pads para tocar samples con los dedos y secuenciar: el instrumento del beatmaker.", e: ["DJ Shadow, «Endtroducing.....» (1996)","J Dilla (con la MPC3000)"], g: ["boombap","lofi","triphop"]},
  {id: "radio", y: 1920, n: "Radio", c: "escuchar", q: "Música gratis y en vivo en todas las casas.", e: ["Las big bands y la radio XEW (1930)"], g: ["swing","mariachi","country"]},
  {id: "lp-y-45", y: 1948, n: "Disco LP y sencillo de 45", c: "escuchar", q: "20 minutos por lado: nace el álbum; el 45 es la canción de la rocola.", e: ["El rock and roll en la rocola"], g: ["rockroll","cool"]},
  {id: "casete", y: 1963, n: "Casete", c: "escuchar", q: "Copiar y grabar música en casa: mixtapes y piratería.", e: ["Los mixtapes de hip hop","Los casetes de reggaetón «underground»"], g: ["hiphop","reggaeton","rebajada"]},
  {id: "walkman", y: 1979, n: "Walkman", c: "escuchar", q: "La música va contigo y solo tú la oyes.", e: [], g: []},
  {id: "mtv", y: 1981, n: "MTV", c: "escuchar", q: "La canción también se ve.", e: ["Michael Jackson, «Thriller» (1983, el video)"], g: ["pop80","synthpop"]},
  {id: "cd", y: 1982, n: "CD", c: "escuchar", q: "Sonido digital limpio y 74 minutos.", e: [], g: []},
  {id: "mp3-y-napster", y: 1999, n: "MP3 y Napster", c: "escuchar", q: "Toda la música gratis por internet; las disqueras pierden el control.", e: [], g: []},
  {id: "youtube", y: 2005, n: "YouTube", c: "escuchar", q: "Cualquiera sube su canción y su video.", e: ["PSY, «Gangnam Style» (2012)"], g: ["kpop","citypop","vaporwave"]},
  {id: "soundcloud", y: 2007, n: "SoundCloud", c: "escuchar", q: "Subir canciones sin disquera: de ahí salieron el emo rap y el phonk.", e: ["Lil Peep","XXXTentacion"], g: ["emorap","phonk","lofi","plugg","rage","neoperreo"]},
  {id: "spotify", y: 2008, n: "Spotify", c: "escuchar", q: "Pagar por escuchar todo, no por tener discos; las listas por estado de ánimo.", e: [], g: ["popmod","urbano"]},
  {id: "tiktok", y: 2018, n: "TikTok", c: "escuchar", q: "15 segundos deciden un éxito.", e: ["DVRST, «Close Eyes» (2021)"], g: ["phonk","hyperpop","tumbados","funkauto","mexa"]},
  {id: "ia-que-compone", y: 2024, n: "IA que compone", c: "escuchar", q: "Programas que generan canciones enteras a partir de un texto.", e: [], g: []},
]

/**
 * CANCIONES CLAVE de cada género (pedido del usuario, 2026-12-20; plan: https://claude.ai/artifact/FVgGy5D9P95N4wMPw6ZGvY):
 * las que lo definen, una línea por género como EPOCAS ('Artista — Título: año; …'). Salen como notas (♪) sobre la línea
 * del género elegido y en su ficha, con su búsqueda en Spotify. Nunca letras. El año va en la línea del género (no antes
 * de que nazca; la prueba docs/pruebas/historia.mjs lo revisa). Entrega 1: los 51 géneros con impacto 7 o más y los
 * de algunos samples (dancehall, jungle, city pop). Entrega 2 (2026-12-21): los 117 restantes, revisados en fuentes; en
 * los de raíces van piezas o grabaciones históricas (y en la cumbia rebajada, la película que la retrata).
 */
export const CANCIONES = {
  africa: "Babatunde Olatunji — Jin-Go-Lo-Ba: 1959; Mory Kanté — Yé ké yé ké: 1987; Toumani Diabaté — Kaira: 1988",
  europa: "Johann Sebastian Bach — Conciertos de Brandeburgo: 1721; Wolfgang Amadeus Mozart — Pequeña serenata nocturna: 1787; Ludwig van Beethoven — Sinfonía n.º 5: 1808",
  flamenco: "Paco de Lucía — Entre dos aguas: 1973; Camarón de la Isla — La leyenda del tiempo: 1979; Rosalía — Malamente: 2018",
  bolero: "Consuelo Velázquez — Bésame mucho: 1940; Agustín Lara — Solamente una vez: 1941; Armando Manzanero — Somos novios: 1968",
  tinpan: "Charles K. Harris — After the Ball: 1892; Irving Berlin — Alexander's Ragtime Band: 1911; Harold Arlen — Over the Rainbow: 1939",
  blues: "W. C. Handy — St. Louis Blues: 1914; Mamie Smith — Crazy Blues: 1920; Robert Johnson — Cross Road Blues: 1936",
  jazz: "Original Dixieland Jass Band — Livery Stable Blues: 1917; King Oliver's Creole Jazz Band — Dippermouth Blues: 1923; Louis Armstrong — West End Blues: 1928",
  country: "The Carter Family — Wildwood Flower: 1928; Hank Williams — Your Cheatin' Heart: 1953; Dolly Parton — Jolene: 1973",
  mariachi: "Pedro Infante — Amorcito corazón: 1948; José Alfredo Jiménez — El Rey: 1971; Vicente Fernández — Volver, volver: 1972",
  swing: "Duke Ellington — It Don't Mean a Thing: 1932; Benny Goodman — Sing, Sing, Sing: 1937; Glenn Miller — In the Mood: 1939",
  filmi: "Lata Mangeshkar — Aayega Aanewala: 1949; Asha Bhosle — Dum Maro Dum: 1971; A. R. Rahman — Jai Ho: 2008",
  cine: "Max Steiner — King Kong: 1933; Ennio Morricone — El bueno, el feo y el malo: 1966; John Williams — Star Wars: 1977",
  cumbia: "Pedro Salcedo — La pollera colorá: 1960; Los Ángeles Azules — Cómo te voy a olvidar: 1996; Celso Piña — Cumbia sobre el río: 2001",
  crooners: "Bing Crosby — White Christmas: 1942; Nat King Cole — Unforgettable: 1951; Frank Sinatra — My Way: 1969",
  rockroll: "Bill Haley & His Comets — Rock Around the Clock: 1954; Elvis Presley — Heartbreak Hotel: 1956; Chuck Berry — Johnny B. Goode: 1958",
  soul: "Sam Cooke — A Change Is Gonna Come: 1964; Aretha Franklin — Respect: 1967; Marvin Gaye — What's Going On: 1971",
  rock60: "The Beatles — I Want to Hold Your Hand: 1963; The Rolling Stones — Satisfaction: 1965; The Beach Boys — Good Vibrations: 1966",
  funk: "James Brown — Papa's Got a Brand New Bag: 1965; Parliament — Give Up the Funk: 1976; Earth Wind & Fire — September: 1978",
  balada: "Raphael — Yo soy aquel: 1966; José José — El triste: 1970; Juan Gabriel — Querida: 1984",
  psico: "The Beatles — Tomorrow Never Knows: 1966; Jimi Hendrix — Purple Haze: 1967; Jefferson Airplane — White Rabbit: 1967",
  salsa: "Fania All-Stars — Quítate tú: 1971; Rubén Blades y Willie Colón — Pedro Navaja: 1978; Celia Cruz — La vida es un carnaval: 1998",
  reggae: "Toots & the Maytals — Do the Reggay: 1968; Jimmy Cliff — The Harder They Come: 1972; Bob Marley & The Wailers — No Woman, No Cry: 1974",
  hardrock: "Led Zeppelin — Whole Lotta Love: 1969; Deep Purple — Smoke on the Water: 1972; AC/DC — Back in Black: 1980",
  metal: "Black Sabbath — Paranoid: 1970; Iron Maiden — The Number of the Beast: 1982; Metallica — Enter Sandman: 1991",
  disco: "Donna Summer — I Feel Love: 1977; Bee Gees — Stayin' Alive: 1977; Gloria Gaynor — I Will Survive: 1978",
  hiphop: "The Sugarhill Gang — Rapper's Delight: 1979; Grandmaster Flash and the Furious Five — The Message: 1982; Run-DMC — Walk This Way: 1986",
  punk: "Ramones — Blitzkrieg Bop: 1976; Sex Pistols — Anarchy in the U.K.: 1976; The Clash — London Calling: 1979",
  synthpop: "The Human League — Don't You Want Me: 1981; Eurythmics — Sweet Dreams: 1983; Depeche Mode — Enjoy the Silence: 1990",
  dancehall: "Sister Nancy — Bam Bam: 1982; Shabba Ranks — Dem Bow: 1990; Sean Paul — Get Busy: 2003",
  pop80: "Michael Jackson — Billie Jean: 1983; Madonna — Like a Virgin: 1984; Whitney Houston — I Wanna Dance with Somebody: 1987",
  alt: "The Smiths — There Is a Light That Never Goes Out: 1986; Pixies — Where Is My Mind?: 1988; R.E.M. — Losing My Religion: 1991",
  house: "Marshall Jefferson — Move Your Body: 1986; Phuture — Acid Tracks: 1987; Daft Punk — Around the World: 1997",
  rockesp: "Caifanes — La negra Tomasa: 1988; Soda Stereo — De música ligera: 1990; Café Tacvba — Chilanga banda: 1996",
  boombap: "Eric B. & Rakim — Paid in Full: 1987; Public Enemy — Fight the Power: 1989; Nas — N.Y. State of Mind: 1994",
  techno: "Rhythim Is Rhythim — Strings of Life: 1987; Inner City — Good Life: 1988; Jeff Mills — The Bells: 1997",
  rnbmod: "Janet Jackson — Rhythm Nation: 1989; Boyz II Men — End of the Road: 1992; TLC — No Scrubs: 1999",
  gfunk: "N.W.A — Straight Outta Compton: 1988; Snoop Doggy Dogg — Gin and Juice: 1994; 2Pac — California Love: 1995",
  grunge: "Nirvana — Smells Like Teen Spirit: 1991; Pearl Jam — Alive: 1991; Soundgarden — Black Hole Sun: 1994",
  poplatino: "Shakira — Estoy aquí: 1995; Thalía — Amor a la mexicana: 1997; Ricky Martin — Livin' la Vida Loca: 1999",
  kpop: "Seo Taiji and Boys — Nan Arayo: 1992; PSY — Gangnam Style: 2012; BTS — Dynamite: 2020",
  jungle: "Shy FX y UK Apachi — Original Nuttah: 1994; Goldie — Inner City Life: 1994; Roni Size — Brown Paper Bag: 1997",
  poppunk: "Green Day — Basket Case: 1994; Blink-182 — All the Small Things: 1999; My Chemical Romance — Welcome to the Black Parade: 2006",
  reggaeton: "Ivy Queen — Quiero bailar: 2003; Daddy Yankee — Gasolina: 2004; Don Omar — Danza Kuduro: 2010",
  teenpop: "Britney Spears — ...Baby One More Time: 1998; Backstreet Boys — I Want It That Way: 1999; *NSYNC — Bye Bye Bye: 2000",
  indie: "The Strokes — Last Nite: 2001; The White Stripes — Seven Nation Army: 2003; Arctic Monkeys — Do I Wanna Know?: 2013",
  trap: "Gucci Mane — Lemonade: 2009; Migos — Bad and Boujee: 2016; Travis Scott — Sicko Mode: 2018",
  rapmain: "Kanye West — Gold Digger: 2005; Drake — Hotline Bling: 2015; Kendrick Lamar — HUMBLE.: 2017",
  edm: "Avicii — Levels: 2011; Swedish House Mafia — Don't You Worry Child: 2012; Calvin Harris — Summer: 2014",
  popmod: "Lady Gaga — Poker Face: 2008; Taylor Swift — Shake It Off: 2014; Billie Eilish — bad guy: 2019",
  afrobeats: "Wizkid — Ojuelegba: 2014; Burna Boy — Ye: 2018; Rema — Calm Down: 2022",
  rnbalt: "The Weeknd — Wicked Games: 2011; Frank Ocean — Thinkin Bout You: 2012; SZA — Kill Bill: 2022",
  urbano: "J Balvin — Mi gente: 2017; Karol G — Tusa: 2019; Bad Bunny — Tití me preguntó: 2022",
  tumbados: "Natanael Cano — Soy el diablo: 2019; Fuerza Regida y Grupo Frontera — Bebé dame: 2022; Eslabon Armado y Peso Pluma — Ella baila sola: 2023",
  citypop: "Miki Matsubara — Mayonaka no Door: 1979; Tatsuro Yamashita — Ride on Time: 1980; Mariya Takeuchi — Plastic Love: 1984",
  indigena: "Carlos Chávez — Sinfonía india: 1936; Los Incas — El cóndor pasa: 1963; Los Kjarkas — Llorando se fue: 1981",
  espana: "Gaspar Sanz — Canarios: 1674; Luigi Boccherini — Fandango (Quinteto con guitarra n.º 4): 1798; Isaac Albéniz — Asturias (Leyenda): 1892",
  folkeu: "Simon & Garfunkel — Scarborough Fair/Canticle: 1966; The Dubliners — Seven Drunken Nights: 1967; The Pogues — Fairytale of New York: 1987",
  polka: "Johann Strauss II — El Danubio azul: 1867; Juventino Rosas — Sobre las olas: 1888; Frankie Yankovic — Just Because: 1948",
  espirituales: "Fisk University Jubilee Quartet — Swing Low, Sweet Chariot: 1909; Harry T. Burleigh — Deep River: 1916; James Carter and the Prisoners — Po' Lazarus: 1959",
  habanera: "Sebastián Iradier — La paloma: 1863; Georges Bizet — Habanera (Carmen): 1875; Eduardo Sánchez de Fuentes — Tú: 1892",
  ragtime: "Scott Joplin — Maple Leaf Rag: 1899; Scott Joplin — The Entertainer: 1902; James Scott — Frog Legs Rag: 1906",
  danzon: "Miguel Faílde — Las alturas de Simpson: 1879; Antonio María Romeu — Tres lindas cubanas: 1926; Arturo Márquez — Danzón n.º 2: 1994",
  tango: "Ángel Villoldo — El choclo: 1903; Carlos Gardel — Mi noche triste: 1917; Astor Piazzolla — Libertango: 1974",
  sonmex: "José Pablo Moncayo — Huapango: 1941; Ritchie Valens — La Bamba: 1958; Mariachi Vargas de Tecalitlán — La negra: 1959",
  soncubano: "Trío Matamoros — Son de la loma: 1928; Septeto Nacional de Ignacio Piñeiro — Échale salsita: 1930; Buena Vista Social Club — Chan Chan: 1997",
  samba: "Donga — Pelo telefone: 1917; Ary Barroso — Aquarela do Brasil: 1939; Cartola — As rosas não falam: 1976",
  gospel: "Sister Rosetta Tharpe — Strange Things Happening Every Day: 1944; Mahalia Jackson — Move On Up a Little Higher: 1947; Edwin Hawkins Singers — Oh Happy Day: 1969",
  norteno: "Lydia Mendoza — Mal hombre: 1934; Los Tigres del Norte — Contrabando y traición: 1972; Grupo Frontera y Bad Bunny — un x100to: 2023",
  banda: "Banda Machos — Al gato y al ratón: 1992; Banda El Recodo — Te presumo: 2008; Banda MS — Mi razón de ser: 2012",
  bebop: "Charlie Parker — Ko-Ko: 1945; Dizzy Gillespie — Salt Peanuts: 1945; Thelonious Monk — 'Round Midnight: 1947",
  latinjazz: "Dizzy Gillespie y Chano Pozo — Manteca: 1947; Tito Puente — Oye cómo va: 1962; Mongo Santamaría — Watermelon Man: 1963",
  rnb: "Jackie Brenston — Rocket 88: 1951; Ruth Brown — (Mama) He Treats Your Daughter Mean: 1953; Ray Charles — What'd I Say: 1959",
  folk: "Woody Guthrie — This Land Is Your Land: 1944; Bob Dylan — Blowin' in the Wind: 1963; Tracy Chapman — Fast Car: 1988",
  mambo: "Pérez Prado — Mambo n.º 5: 1950; Orquesta América — La engañadora: 1953; Pérez Prado — Cerezo rosa: 1955",
  cool: "Miles Davis — Boplicity: 1949; Miles Davis — So What: 1959; Dave Brubeck Quartet — Take Five: 1959",
  chicago: "Muddy Waters — Hoochie Coochie Man: 1954; Howlin' Wolf — Smokestack Lightnin': 1956; B. B. King — The Thrill Is Gone: 1969",
  experimental: "Pierre Schaeffer — Étude aux chemins de fer: 1948; Karlheinz Stockhausen — Gesang der Jünglinge: 1956; Delia Derbyshire — Doctor Who (tema): 1963",
  bossa: "João Gilberto — Chega de saudade: 1958; Stan Getz y João Gilberto con Astrud Gilberto — Garota de Ipanema: 1964; Elis Regina y Tom Jobim — Águas de março: 1974",
  ska: "Millie Small — My Boy Lollipop: 1964; The Skatalites — Guns of Navarone: 1965; The Specials — Ghost Town: 1981",
  nuevacancion: "Violeta Parra — Gracias a la vida: 1966; Víctor Jara — Te recuerdo Amanda: 1969; Silvio Rodríguez — Ojalá: 1978",
  prog: "King Crimson — 21st Century Schizoid Man: 1969; Yes — Roundabout: 1971; Pink Floyd — Money: 1973",
  fusion: "Miles Davis — Bitches Brew: 1970; Herbie Hancock — Chameleon: 1973; Weather Report — Birdland: 1977",
  afrobeat: "Fela Kuti — Water No Get Enemy: 1975; Fela Kuti — Zombie: 1976; Femi Kuti — Beng Beng Beng: 1998",
  kraftwerk: "Kraftwerk — Autobahn: 1974; Jean-Michel Jarre — Oxygène (Part IV): 1976; Yellow Magic Orchestra — Rydeen: 1979",
  dub: "The Upsetters — Blackboard Jungle Dub: 1973; Augustus Pablo — King Tubby Meets Rockers Uptown: 1976; Scientist — Heavyweight Dub Champion: 1980",
  postpunk: "The Cure — Boys Don't Cry: 1979; Joy Division — Love Will Tear Us Apart: 1980; Molchat Doma — Sudno (Boris Rižij): 2018",
  reggaeesp: "El General — Tu pun pun: 1991; El General — Muévelo: 1991; Nando Boom — Ellos benia: 1991",
  rapesp: "Vico C — La recta final: 1989; Control Machete — Comprendes Mendes: 1996; Calle 13 — Atrévete-te-te: 2005",
  funkcarioca: "DJ Marlboro y MC Abdullah — Melô da mulher feia: 1989; Bonde do Tigrão — Cerol na mão: 2001; Anitta — Show das Poderosas: 2013",
  trance: "Haddaway — What Is Love: 1993; Paul van Dyk — For an Angel: 1994; Darude — Sandstorm: 1999",
  rapsur: "OutKast — Ms. Jackson: 2000; Three 6 Mafia — Stay Fly: 2005; UGK y OutKast — Int'l Players Anthem (I Choose You): 2007",
  ukg: "MJ Cole — Sincere: 1998; Artful Dodger y Craig David — Re-Rewind: 1999; So Solid Crew — 21 Seconds: 2001",
  numetal: "Korn — Blind: 1994; Linkin Park — In the End: 2001; System of a Down — Chop Suey!: 2001",
  grime: "Dizzee Rascal — I Luv U: 2003; Wiley — Wot Do U Call It?: 2004; Skepta — Shutdown: 2015",
  dubstep: "Skream — Midnight Request Line: 2005; Burial — Archangel: 2007; Skrillex — Scary Monsters and Nice Sprites: 2010",
  drill: "Chief Keef — I Don't Like: 2012; Pop Smoke — Dior: 2019; Central Cee — Doja: 2022",
  amapiano: "Focalistic — Ke Star: 2020; Uncle Waffles — Tanzania: 2022; Tyla — Water: 2023",
  lofi: "Jinsang — affection: 2016; Tomppabeats — Monday Loop: 2016; Powfu y beabadoobee — death bed (coffee for your head): 2020",
  phonk: "DVRST — Close Eyes: 2021; Interworld — Metamorphosis: 2021; Kordhell — Murder In My Mind: 2022",
  emorap: "Lil Peep — Star Shopping: 2015; XXXTentacion — Jocelyn Flores: 2017; Juice WRLD — Lucid Dreams: 2018",
  hyperpop: "SOPHIE — Immaterial: 2018; 100 gecs — Money Machine: 2019; Charli XCX — Claws: 2020",
  bedroom: "Cuco — Lo que siento: 2016; Clairo — Pretty Girl: 2017; Steve Lacy — Bad Habit: 2022",
  india: "Ali Akbar Khan — Raga Sindhi Bhairavi: 1955; Ali Akbar Khan — Raga Piloo: 1955; Ravi Shankar — Dhun (Dadra and Fast Teental): 1967",
  chanson: "Édith Piaf — La vie en rose: 1947; Jacques Brel — Ne me quitte pas: 1959; Charles Aznavour — La Bohème: 1965",
  minimal: "Terry Riley — In C: 1964; Steve Reich — Music for 18 Musicians: 1976; Philip Glass — Einstein on the Beach: 1976",
  jpop: "Utada Hikaru — First Love: 1999; Kenshi Yonezu — Lemon: 2018; YOASOBI — Yoru ni Kakeru: 2019",
  mandopop: "Teresa Teng — La luna representa mi corazón: 1977; Jacky Cheung — Wenbie: 1993; Jay Chou — Qing hua ci: 2007",
  surf: "Dick Dale — Misirlou: 1962; The Chantays — Pipeline: 1962; The Beach Boys — Surfin' U.S.A.: 1963",
  glam: "T. Rex — Get It On: 1971; David Bowie — Starman: 1972; Slade — Cum On Feel the Noize: 1973",
  shoegaze: "Cocteau Twins — Heaven or Las Vegas: 1990; My Bloody Valentine — Only Shallow: 1991; Slowdive — Alison: 1993",
  britpop: "Blur — Parklife: 1994; Oasis — Wonderwall: 1995; Pulp — Common People: 1995",
  bluegrass: "Bill Monroe — Blue Moon of Kentucky: 1946; Flatt & Scruggs — Foggy Mountain Breakdown: 1949; Ralph Stanley — O Death: 2000",
  indiefolk: "Bon Iver — Skinny Love: 2007; Fleet Foxes — White Winter Hymnal: 2008; Mumford & Sons — Little Lion Man: 2009",
  doowop: "The Penguins — Earth Angel: 1954; The Platters — Only You: 1955; Frankie Lymon & the Teenagers — Why Do Fools Fall in Love: 1956",
  neosoul: "D'Angelo — Brown Sugar: 1995; Erykah Badu — On & On: 1997; Lauryn Hill — Doo Wop (That Thing): 1998",
  miamibass: "Afrika Bambaataa & the Soulsonic Force — Planet Rock: 1982; 2 Live Crew — Throw the D: 1986; Tag Team — Whoomp! (There It Is): 1993",
  ambient: "Brian Eno — Music for Airports 1/1: 1978; The Orb — Little Fluffy Clouds: 1990; Aphex Twin — Xtal: 1992",
  triphop: "Massive Attack — Unfinished Sympathy: 1991; Portishead — Sour Times: 1994; DJ Shadow — Midnight in a Perfect World: 1996",
  videojuegos: "Koji Kondo — Super Mario Bros. (tema): 1985; Nobuo Uematsu — One-Winged Angel: 1997; C418 — Sweden: 2011",
  moombahton: "Chuckie y Silvio Ecomo — Moombah (Afrojack Remix): 2009; Dillon Francis y Diplo con Maluca — Que Que: 2011; Major Lazer y DJ Snake con MØ — Lean On: 2015",
  calypso: "Mighty Sparrow — Jean and Dinah: 1956; Lord Shorty — Indrani: 1973; Kevin Lyttle — Turn Me On: 2003",
  rocksteady: "Alton Ellis — Rock Steady: 1967; The Paragons — The Tide Is High: 1967; Desmond Dekker — 007 (Shanty Town): 1967",
  dembow: "El Alfa — Coche bomba: 2009; Chimbala — Maniquí: 2018; El Alfa — La mamá de la mamá: 2021",
  merengue: "Wilfrido Vargas — El jardinero: 1984; Juan Luis Guerra 4.40 — Ojalá que llueva café: 1989; Elvis Crespo — Suavemente: 1998",
  vallenato: "Carlos Vives — La gota fría: 1993; Diomedes Díaz y Juancho Rois — Mi primera cana: 1993; Carlos Vives — Fruta fresca: 1999",
  bachata: "José Manuel Calderón — Borracho de amor: 1962; Juan Luis Guerra 4.40 — Burbujas de amor: 1990; Aventura — Obsesión: 2002",
  grupero: "Los Bukis — Tu cárcel: 1987; Bronco — Que no quede huella: 1989; Los Temerarios — Mi vida eres tú: 1992",
  tejano: "La Mafia — Cómo me duele amor: 1991; Selena — Como la flor: 1992; Bobby Pulido — Desvelado: 1995",
  tropicalia: "Caetano Veloso — Alegria, alegria: 1967; Gilberto Gil — Domingo no parque: 1967; Os Mutantes — A minha menina: 1968",
  sertanejo: "Tonico & Tinoco — Chico Mineiro: 1946; Chitãozinho & Xororó — Evidências: 1990; Marília Mendonça — Infiel: 2016",
  fado: "Amália Rodrigues — Uma casa portuguesa: 1953; Carlos do Carmo — Um homem na cidade: 1977; Mariza — Ó gente da minha terra: 2001",
  highlife: "E. T. Mensah & the Tempos — All for You: 1956; Prince Nico Mbarga — Sweet Mother: 1976; Osita Osadebe — Osondi Owendi: 1984",
  rumba: "Wendo Kolosoy — Marie-Louise: 1948; Le Grand Kallé et l'African Jazz — Indépendance Cha Cha: 1960; Franco & TPOK Jazz — Mario: 1985",
  tarab: "Umm Kulthum — Enta Omri: 1964; Abdel Halim Hafez — Qariat al-Fingan: 1976; Fairuz — Li Beirut: 1984",
  rai: "Cheikha Rimitti — Charrak gattaa: 1954; Khaled — Didi: 1992; Rachid Taha — Ya Rayah: 1997",
  rumbacub: "Los Muñequitos de Matanzas — Los muñequitos: 1956; Celeste Mendoza — Aquí el guaguancó: 1966; Yoruba Andabo — El callejón de los rumberos: 1993",
  bomba: "Canario y su Grupo — Santa María: 1929; Cortijo y su Combo con Ismael Rivera — El bombón de Elena: 1954; Bad Bunny — Café con ron: 2025",
  kompa: "Tabou Combo — New York City: 1974; Sweet Micky — Pa manyen: 1997; Carimi — Ayiti Bang Bang: 2002",
  champeta: "Anne Swing (Viviano Torres) — El champetúo: 1988; Elio Boom — La turbina: 1995; Mr. Black — El serrucho: 2013",
  huayno: "Miguel Ángel Hurtado — Valicha: 1945; Picaflor de los Andes — Corazón mañoso: 1960; Dina Páucar — Mi tesoro: 1990",
  chicha: "Los Destellos — Elsa: 1970; Los Shapis — El aguajal: 1981; Grupo 5 — Motor y motivo: 2006",
  klezmer: "Naftule Brandwein — Das Teureste in Bukowina: 1924; Dave Tarras — Dovidl bazetst di kale: 1928; Itzhak Perlman — In the Fiddler's House: 1995",
  gamelan: "Claude Debussy — Pagodes: 1903; Gong kebyar de Belaluan — Kebyar Ding: 1928; Colin McPhee — Tabuh-Tabuhan: 1936",
  bhangra: "Panjabi MC — Mundian To Bach Ke: 1998; Daler Mehndi — Tunak Tunak Tun: 1998; AP Dhillon — Brown Munde: 2020",
  enka: "Sayuri Ishikawa — Tsugaru kaikyō fuyugeshiki: 1977; Saburō Kitajima — Matsuri: 1984; Hibari Misora — Kawa no nagare no yō ni: 1989",
  krautrock: "Neu! — Hallogallo: 1972; Can — Vitamin C: 1972; Tangerine Dream — Phaedra: 1974",
  industrial: "Throbbing Gristle — Hamburger Lady: 1978; Nine Inch Nails — Closer: 1994; Rammstein — Du hast: 1997",
  hardcore: "Dead Kennedys — Holiday in Cambodia: 1980; Black Flag — Rise Above: 1981; Minor Threat — Straight Edge: 1981",
  kwaito: "Boom Shaka — It's About Time: 1993; Arthur Mafokate — Kaffir: 1995; Mandoza — Nkalakatha: 2000",
  jersey: "DJ Jayhood — Hand On Ya Hips: 2011; Drake — Sticky: 2022; Lil Uzi Vert — Just Wanna Rock: 2022",
  gqom: "Babes Wodumo — Wololo: 2016; Distruction Boyz — Omunye: 2017; Beyoncé — My Power: 2019",
  afrohouse: "Black Coffee con Bucie — Superman: 2009; Culoe De Song — Webaba: 2010; Adam Port, Stryv y Keinemusik — Move: 2024",
  synthwave: "Kavinsky — Nightcall: 2010; Kyle Dixon y Michael Stein — Stranger Things (tema): 2016; The Weeknd — Blinding Lights: 2019",
  vaporwave: "Chuck Person — Eccojams Vol. 1: 2010; Macintosh Plus — リサフランク420 / 現代のコンピュー: 2011; Saint Pepsi — Enjoy Yourself: 2013",
  futurebass: "Hudson Mohawke — Cbat: 2011; The Chainsmokers — Roses: 2015; Flume — Never Be Like You: 2016",
  rage: "Playboi Carti — Stop Breathing: 2020; Trippie Redd y Playboi Carti — Miss the Rage: 2021; Yeat — Get Busy: 2022",
  plugg: "Playboi Carti — Magnolia: 2017; Playboi Carti y Lil Uzi Vert — wokeuplikethis*: 2017; Summrs — Stuck in My Ways: 2024",
  hardstyle: "Headhunterz — Dragonborn: 2012; Brennan Heart y Wildstylez — Lose My Mind: 2012; Brennan Heart y Jonathan Mendelsohn — Imaginary: 2013",
  zouk: "Kassav' — Zouk la sé sèl médikaman nou ni: 1984; Jocelyne Béroard — Siwo: 1986; Zouk Machine — Maldòn: 1989",
  kizomba: "Eduardo Paím — Rosa baila: 1994; Anselmo Ralph — Não me toca: 2012; C4 Pedro — Vamos ficar por aqui: 2015",
  dangdut: "Rhoma Irama — Begadang: 1973; Inul Daratista — Goyang Inul: 2003; Via Vallen — Sayang: 2017",
  sonidera: "Los Ángeles Azules — Cómo te voy a olvidar: 1996; Raymix — Oye mujer: 2015; Los Ángeles Azules y Natalia Lafourcade — Nunca es suficiente: 2018",
  rebajada: "Lisandro Meza — Lejanía: 1992; Celso Piña con Control Machete y Blanquito Man — Cumbia sobre el río: 2001; Fernando Frías — Ya no estoy aquí (la película de la cumbia rebajada): 2019",
  tribal: "3BallMTY con América Sierra y El Bebeto — Inténtalo: 2011; 3BallMTY con América Sierra y Smoky — Besos al aire: 2012; 3BallMTY con Becky G — Quiero bailar (All Through the Night): 2013",
  sierreno: "Ariel Camacho y Los Plebes del Rancho — El karma: 2014; Eslabon Armado y DannyLux — Jugaste y sufrí: 2021; Iván Cornejo — Está dañada: 2022",
  cumbiavillera: "Damas Gratis — Se te ve la tanga: 2001; Pibes Chorros — Llegamos los pibes chorros: 2002; Los Wachiturros — Tírate un paso: 2011",
  mexa: "Yng Lvcas — La Bebé: 2021; Bellakath — Gatita: 2022; El Bogueto — G-Low Kitty: 2023",
  rkt: "L-Gante y Papu DJ — L-Gante RKT: 2020; Bizarrap y L-Gante — L-Gante: Bzrp Music Sessions, Vol. 38: 2021; La T y La M — Pa la selección: 2022",
  neoperreo: "Bad Gyal — Fiebre: 2016; Tomasa del Real y DJ Blass — Barre con el pelo: 2018; Ms Nina y Tomasa del Real — Y dime: 2019",
  guaracha: "DJ Goozo y Massianello — La isla: 2018; Víctor Cárdenas, DJ Dayvi y Kelly Ruiz — Baila conmigo: 2019; Farruko — Pepas: 2021",
  funkauto: "MC Niack, DJ Léo da 17 y Two Maloka — Oh Juliana: 2020; Bibi Babydoll y DJ Brunin XM — Automotivo Bibi Fogosa: 2023; DJ Duarte, MC Lipivox y DJ Kayo Original — Ritmada Interestelar: 2024",
}

/**
 * SAMPLES que viajaron de un género a otro (mismo plan): n (nombre), y (año de la grabación original), de (género donde
 * nació: el rombo relleno), t (tipo: TIPOS_SAMPLE), o (la canción original 'Artista — Título'), q (qué es y por qué se
 * usó tanto), g (géneros a los que llegó, con el año aproximado del primer uso conocido: el rombo hueco y la línea
 * punteada) y e (ejemplos que lo usan; con «canción», botón de Spotify, como los inventos). Revisados en fuentes; lo
 * dudoso se dice en el texto. Nunca letras ni el audio original.
 */
export const TIPOS_SAMPLE = { break: 'Break de batería', voz: 'Frase de voz', golpe: 'Un solo golpe', melodia: 'Melodía y ritmo', riddim: 'Riddim (la base entera)', cancion: 'Canción entera' }
export const SAMPLES = [
  {id: "amen", n: "Amen break", y: 1969, de: "funk", t: "break", o: "The Winstons — Amen, Brother", q: "Unos seis segundos de solo de batería de Gregory C. Coleman en la cara B de un sencillo. El hip hop lo puso en bucle; en Londres lo aceleraron y lo cortaron en pedazos hasta inventar el jungle. Es de los sonidos más sampleados de la historia, y la banda casi no cobró por él.", g: {hiphop: 1986, gfunk: 1988, jungle: 1992}, e: ["N.W.A, «Straight Outta Compton» (1988)", "Shy FX y UK Apachi, «Original Nuttah» (1994)", "Oasis, «D'You Know What I Mean?» (1997)"]},
  {id: "funkydrummer", n: "Funky Drummer", y: 1970, de: "funk", t: "break", o: "James Brown — Funky Drummer", q: "A la mitad de la canción, Clyde Stubblefield toca ocho compases de batería solo. El hip hop de finales de los 80 lo usó tanto que se volvió el sonido de su época de oro.", g: {hiphop: 1986, boombap: 1987}, e: ["Public Enemy, «Fight the Power» (1989)", "Sinéad O'Connor, «I Am Stretched on Your Grave» (1990)"]},
  {id: "think", n: "Think (About It)", y: 1972, de: "funk", t: "break", o: "Lyn Collins — Think (About It)", q: "Un break de batería con un «Yeah! Woo!» que James Brown produjo para Lyn Collins. Se volvió base del hip hop y, acelerado, del jungle y del club de Baltimore (el padre del jersey club), junto con «Sing Sing».", g: {hiphop: 1988, jungle: 1992, jersey: 2002}, e: ["Rob Base y DJ E-Z Rock, «It Takes Two» (1988)"]},
  {id: "apache", n: "Apache", y: 1973, de: "funk", t: "break", o: "Incredible Bongo Band — Apache", q: "Una versión con bongós de un tema de guitarra de 1960. DJ Kool Herc lo ponía en sus fiestas del Bronx y alargaba el break con dos discos iguales: por eso le dicen «el himno nacional del hip hop».", g: {hiphop: 1975, boombap: 2002}, e: ["The Sugarhill Gang, «Apache» (1981)", "Nas, «Made You Look» (2002)"]},
  {id: "impeach", n: "Impeach the President", y: 1973, de: "funk", t: "break", o: "The Honey Drippers — Impeach the President", q: "Batería seca con una caja que truena. Audio Two la tomó para «Top Billin'» (1987, algunas fuentes dicen 1988) y reordenó sus golpes; desde entonces es un clásico del boom bap.", g: {boombap: 1987}, e: ["Audio Two, «Top Billin'» (1987)", "The Notorious B.I.G., «Unbelievable» (1994)"]},
  {id: "roachclip", n: "Ashley's Roachclip", y: 1974, de: "funk", t: "break", o: "The Soul Searchers — Ashley's Roachclip", q: "Un break de batería con flauta de la banda de go-go de Washington. Eric B. & Rakim lo pusieron debajo de «Paid in Full».", g: {boombap: 1987}, e: ["Eric B. & Rakim, «Paid in Full» (1987)"]},
  {id: "atomicdog", n: "Atomic Dog", y: 1982, de: "funk", t: "melodia", o: "George Clinton — Atomic Dog", q: "El bajo de sintetizador lento y los ladridos se volvieron el ADN del G-funk de la costa oeste.", g: {gfunk: 1993}, e: ["Snoop Doggy Dogg, «What's My Name (Who Am I?)» (1993)"]},
  {id: "lovesensation", n: "Love Sensation", y: 1980, de: "disco", t: "voz", o: "Loleatta Holloway — Love Sensation", q: "La voz enorme de Loleatta Holloway, cortada en frases, llenó los discos de house de finales de los 80.", g: {house: 1989}, e: ["Black Box, «Ride on Time» (1989)", "Marky Mark and the Funky Bunch, «Good Vibrations» (1991)"]},
  {id: "singsing", n: "Sing Sing", y: 1978, de: "disco", t: "break", o: "Gaz — Sing Sing", q: "Un break de un disco de disco que ya sonaba en los clubes de Baltimore. Cortado en pedazos cortos y rápidos, con «Think», se volvió la base del club de Baltimore (principios de los 90) y de su hijo, el jersey club.", g: {jersey: 2002}, e: ["El club de Baltimore (años 90) y el jersey club"]},
  {id: "orch5", n: "Orch5, el golpe de orquesta", y: 1910, de: "europa", t: "golpe", o: "Igor Stravinsky — El pájaro de fuego", q: "Un acorde de toda la orquesta de «El pájaro de fuego» venía grabado en el sampler Fairlight CMI con el nombre ORCH5. Un solo golpe, ¡pam!, se volvió el sonido de los 80.", g: {miamibass: 1982, pop80: 1983}, e: ["Afrika Bambaataa & the Soulsonic Force, «Planet Rock» (1982)", "Yes, «Owner of a Lonely Heart» (1983)"]},
  {id: "transeuropa", n: "Trans-Europe Express", y: 1977, de: "kraftwerk", t: "melodia", o: "Kraftwerk — Trans-Europe Express", q: "La melodía de «Trans-Europe Express» y el ritmo de «Numbers» (1981), juntos sobre una caja de ritmos, se volvieron «Planet Rock»: de ahí salieron el electro y el Miami bass.", g: {miamibass: 1982}, e: ["Afrika Bambaataa & the Soulsonic Force, «Planet Rock» (1982)"]},
  {id: "geniusoflove", n: "Genius of Love", y: 1981, de: "synthpop", t: "melodia", o: "Tom Tom Club — Genius of Love", q: "El grupo de la base rítmica de Talking Heads hizo un tema bailable que el hip hop y el R&B tomaron enseguida: su riff de sinte vuelve una y otra vez.", g: {hiphop: 1981, rnbmod: 1995}, e: ["Grandmaster Flash and the Furious Five, «It's Nasty» (1981)", "Mariah Carey, «Fantasy» (1995)"]},
  {id: "ladidadi", n: "La Di Da Di", y: 1985, de: "hiphop", t: "voz", o: "Doug E. Fresh y Slick Rick — La Di Da Di", q: "Slick Rick rapea solo sobre el beatbox de Doug E. Fresh. Sus frases se repiten en cientos de canciones: suele salir como la canción de hip hop más sampleada.", g: {gfunk: 1993, boombap: 1997}, e: ["Snoop Doggy Dogg, «Lodi Dodi» (1993)", "The Notorious B.I.G., «Hypnotize» (1997)"]},
  {id: "levee", n: "When the Levee Breaks", y: 1971, de: "hardrock", t: "break", o: "Led Zeppelin — When the Levee Breaks", q: "John Bonham grabó la batería al pie de una escalera, con los micrófonos lejos: un golpe enorme y con eco. El hip hop la sampleó por ese tamaño.", g: {hiphop: 1986}, e: ["Beastie Boys, «Rhymin & Stealin» (1986)", "Björk, «Army of Me» (1995)"]},
  {id: "voltmix", n: "Volt Mix", y: 1988, de: "miamibass", t: "break", o: "DJ Battery Brain — 8 Volt Mix", q: "Un break de 808 de un disco casi desconocido de Los Ángeles (el «808 Beatapella» de la cara B). En los bailes de Río lo pusieron en bucle y fue la base del funk carioca hasta que llegó el tamborzão, después del 2000.", g: {funkcarioca: 1989}, e: ["MC Marcinho, «Rap do Solitário»", "Bonde do Tigrão, «Cerol na Mão»"]},
  {id: "memphis", n: "Voces del rap de Memphis", y: 1995, de: "rapsur", t: "voz", o: "Three 6 Mafia — Tear da Club Up", q: "Las cintas caseras del rap de Memphis de los 90 (Three 6 Mafia, DJ Spanish Fly y muchos más), oscuras y con cencerro, son la materia prima del phonk: voces cortadas, cencerro de 808 y graves que retumban.", g: {phonk: 2013}, e: ["Las cintas de DJ Spanish Fly y de Three 6 Mafia (años 90)"]},
  {id: "bambam", n: "Bam Bam", y: 1982, de: "dancehall", t: "voz", o: "Sister Nancy — Bam Bam", q: "Uno de los primeros éxitos de una mujer DJ en el dancehall, sobre el riddim «Stalag». Su voz aparece en el hip hop una y otra vez (a veces cantada de nuevo, no sampleada).", g: {hiphop: 1998, rapmain: 2016}, e: ["Lauryn Hill, «Lost Ones» (1998)", "Kanye West, «Famous» (2016)"]},
  {id: "dembow", n: "Dem Bow", y: 1990, de: "dancehall", t: "riddim", o: "Shabba Ranks — Dem Bow", q: "Shabba Ranks cantó «Dem Bow» sobre un riddim de Steely & Clevie (el de «Poco Man Jam», que luego salió como «Fish Market»), producido por Bobby Digital. En Panamá y Puerto Rico ese ritmo se volvió la base de todo un género: el dembow del reggaetón. Las fuentes no coinciden en las fechas exactas de los riddims.", g: {reggaeton: 1994, dembow: 2005}, e: ["Nando Boom, «Ellos benia»", "Daddy Yankee, «Gasolina» (2004)"]},
  {id: "plasticlove", n: "Plastic Love", y: 1984, de: "citypop", t: "cancion", o: "Mariya Takeuchi — Plastic Love", q: "Un éxito modesto en Japón que, treinta años después, se volvió viral en YouTube con un video subido en 2017 y con los remixes del future funk.", g: {vaporwave: 2017}, e: ["Los remixes de future funk (Night Tempo y otros)"]},
  {id: "itsyourmove", n: "It's Your Move", y: 1984, de: "pop80", t: "cancion", o: "Diana Ross — It's Your Move", q: "Macintosh Plus la puso lenta y en bucle en «リサフランク420 / 現代のコンピュー» (2011): la pieza más famosa del vaporwave.", g: {vaporwave: 2011}, e: ["Macintosh Plus, «リサフランク420 / 現代のコンピュー» (2011)"]},
  {id: "pounder", n: "Pounder (Dub Mix II)", y: 1991, de: "reggaeesp", t: "riddim", o: "Nando Boom — Ellos benia", q: "Una versión del riddim del «Dem Bow» con timbales que no estaban en el original, hecha en Nueva York para el reggae en español de Panamá (hacia 1991). Las fuentes no coinciden en quién la hizo: se atribuye a Ramon Bustamante y a Dennis «The Menace» Halliburton. En Puerto Rico, DJ Playero la cortó y la mezcló en sus casetes («Playero 38») y se volvió el esqueleto del reggaetón: hay quien dice que está en la mayoría de sus producciones.", g: {reggaeton: 1994}, e: ["Nando Boom, «Ellos benia»", "Los casetes de DJ Playero («Playero 38», años 90)"]},
  {id: "coolie", n: "Coolie Dance (riddim)", y: 2003, de: "dancehall", t: "riddim", o: "Cordel «Skatta» Burrell — Coolie Dance Riddim", q: "Un riddim de dancehall con aires del sur de Asia que hicieron los hermanos Skatta y Eva Burrell. En 2004 sonó en todas partes con «Culo» (y su remix con Ivy Queen) y «Move Ya Body»; veinte años después volvió con Karol G.", g: {reggaeton: 2004, urbano: 2025}, e: ["Pitbull con Lil Jon, «Culo» (2004)", "Nina Sky con Jabba, «Move Ya Body» (2004)", "Karol G, «BbY WOW» (2025)"]},
  {id: "moombah", n: "Moombah! (remix de Afrojack)", y: 2009, de: "edm", t: "cancion", o: "Chuckie y Silvio Ecomo — Moombah!", q: "En noviembre de 2009 Dave Nada tocaba en una fiesta de chavos en Washington que querían reggaetón. No traía, así que bajó este remix de house holandés de 128 a 108 BPM: sonó a reggaetón y nació el moombahton (Moombah + reggaetón).", g: {moombahton: 2009}, e: ["Dave Nada, «Moombahton» (EP, 2010)"]},
  {id: "freakon", n: "Get Ur Freak On", y: 2001, de: "hiphop", t: "melodia", o: "Missy Elliott — Get Ur Freak On", q: "Timbaland armó el beat con un riff de cuerda al estilo del bhangra. Casi veinte años después, Bad Bunny metió ese riff en «Safaera», una canción hecha de pedazos de clásicos del perreo y del hip hop.", g: {urbano: 2020}, e: ["Bad Bunny, «Safaera» (2020)"]},
  {id: "hierencore", n: "Hier encore", y: 1964, de: "chanson", t: "melodia", o: "Charles Aznavour — Hier encore", q: "Una canción francesa sobre la juventud que se fue. Bad Bunny la puso, un poco más aguda, sobre un 808 distorsionado en «Mónaco»: Aznavour y Georges Garvarentz salen como autores.", g: {urbano: 2023}, e: ["Bad Bunny, «Mónaco» (2023)"]},
]

/** «Lo que a la gente siempre le gusta»: título, texto y una cadena de géneros que se tocan. */
export const IDEAS = [
  {titulo: "El ritmo de África nunca se fue", texto: "El tresillo (3 + 3 + 2) viajó de África occidental a la habanera y de ahí a casi todo. Cuando un ritmo nuevo pega, casi siempre lleva síncopa: notas que llegan antes del pulso.", generos: ["africa","habanera","tango","mambo","dancehall","reggaeton","afrobeats"]},
  {titulo: "Cada generación quiere más grave", texto: "Tuba y contrabajo, luego bajo eléctrico, el bajo del reggae y el dub, la TR-808 y el sub del trap y el amapiano. Bocinas, coches y audífonos mejores hicieron que el grave se sienta en el cuerpo.", generos: ["dub","rapsur","trap","drill","amapiano"]},
  {titulo: "La voz se acerca cada vez más", texto: "Sin micrófono había que proyectar (ópera, mariachi). Con el micrófono llegaron los crooners y el bolero al oído; con audífonos y Auto-Tune, el susurro de Billie Eilish o Frank Ocean. La gente quiere sentir que le cantan a ella.", generos: ["crooners","bolero","rnbalt","popmod","bedroom"]},
  {titulo: "Cada invento abre un género", texto: "Guitarra eléctrica: rock. Sintetizador: disco y synth-pop. Sampler: hip hop. 808: trap. Laptop y FL Studio: el bedroom pop y el phonk hechos en casa. TikTok: canciones con gancho en los primeros segundos.", generos: ["rockroll","synthpop","boombap","trap","phonk"]},
  {titulo: "Lo prohibido de hoy es lo clásico de mañana", texto: "El jazz, el rock and roll, el punk, el rap y el reggaetón fueron llamados «ruido» o «mala influencia» por la generación anterior. Unas décadas después son nostalgia y museo.", generos: ["jazz","rockroll","punk","hiphop","reggaeton"]},
  {titulo: "El amor y el desamor no pasan de moda", texto: "Del bolero a la balada, de la ranchera al R&B y del reggaetón a los corridos tumbados: cambia el sonido, pero el tema más cantado sigue siendo el mismo.", generos: ["bolero","mariachi","balada","rnbmod","tumbados"]},
  {titulo: "La nostalgia vuelve cada 20 o 30 años", texto: "Los 70 regresaron en los 90, los 80 en los 2010 («Blinding Lights») y hoy vuelven los 2000: pop punk, UK garage, estética Y2K. Los jóvenes reviven lo que oían sus papás cuando eran niños.", generos: ["disco","synthpop","citypop","poppunk","ukg"]},
  {titulo: "Mezclar es la regla, no la excepción", texto: "Ningún género nació puro: el rock and roll es R&B con country, la salsa es son con jazz, los corridos tumbados son corrido con trap. Lo nuevo casi siempre es una mezcla que nadie había probado.", generos: ["rockroll","salsa","tumbados","kpop"]},
]

/** «Hacia dónde va la música de tu época» (lectura de tendencias, no predicción segura). */
export const TENDENCIAS = [
  {titulo: "Canciones más cortas, gancho inmediato", texto: "El estribillo llega antes y a veces ya no hay intro: si a los 30 segundos no atrapa, se salta. Espera canciones de 2 a 3 minutos pensadas para repetirse."},
  {titulo: "Todo es fusión", texto: "Corrido con trap, afrobeats con amapiano y reggaetón, hyperpop con emo. Las playlists se arman por estado de ánimo, no por género. Vendrán más géneros «con apellido»."},
  {titulo: "Lo local se vuelve global", texto: "K-pop, afrobeats, reggaetón y corridos tumbados llegaron a la cima sin cantar en inglés. El próximo gran sonido puede salir de cualquier ciudad, incluida la tuya."},
  {titulo: "Cualquiera produce, pocos destacan", texto: "Con una laptop se hace un disco, y por eso salen más canciones que nunca. Destaca quien tiene una identidad clara (un sonido, una historia, una estética) y una comunidad."},
  {titulo: "La IA entra al estudio", texto: "Ya hay herramientas que generan beats y voces. Lo más probable es que sea una herramienta más, como lo fue el sampler, y que lo humano —la historia, la voz, el directo— valga más."},
  {titulo: "El siguiente regreso", texto: "Si el ciclo de 20 a 30 años se cumple, después de los 2000 volverán los sonidos de 2010–2015: EDM de festival, electropop, el indie de blogs y el primer emo rap."},
  {titulo: "El cuerpo manda", texto: "Lo que más crece (reggaetón, afrobeats, amapiano, funk brasileño, corridos para bailar) gira alrededor del baile y del grave. La música para moverse nunca pierde."},
]

/* ---------- ayudas ---------- */

/** El año de hoy en el árbol (la mancha de presencia llega hasta aquí). */
export const AHORA = 2026

// pr y rg se escriben cortos ('1984:2 2026:8', 'eeuu:3 ruk:1') y aquí se vuelven listas.
for (const g of GENEROS) {
  g.pr = g.pr.split(' ').map((t) => t.split(':').map(Number))
  g.rg = g.rg
    .split(' ')
    .map((t) => {
      const [r, w] = t.split(':')
      return [r, Number(w)]
    })
    .sort((a, b) => b[1] - a[1])
}

export const POR_ID = Object.fromEntries(GENEROS.map((g) => [g.id, g]))
export const FAMILIA = Object.fromEntries(FAMILIAS.map((f) => [f.id, f]))
export const REGION = Object.fromEntries(REGIONES.map((r) => [r.id, r]))
/** Hijos de cada género (a qué dio origen). */
export const HIJOS = {}
for (const g of GENEROS) for (const p of g.p) (HIJOS[p] ||= []).push(g.id)

export const colorDe = (g) => FAMILIA[g.f].color
export const PESO_REGION = ['', 'presente', 'muy presente', 'origen']

/** Eje del tiempo: antes de 1900 comprimido (300 años en 330 px), después 17 px por año. */
export const xDe = (anio) => (anio < 1900 ? 24 + (anio - 1600) * 1.1 : 354 + (anio - 1900) * 17)

/** Presencia (0–10) de un género en el año t: curva suave entre sus puntos; antes de nacer, 0. */
export function presencia(g, t) {
  const P = g.pr
  if (t < P[0][0]) return 0
  for (let i = 1; i < P.length; i++) {
    if (t <= P[i][0]) {
      const [a, va] = P[i - 1]
      const [b, vb] = P[i]
      const k = (1 - Math.cos(Math.PI * ((t - a) / (b - a)))) / 2
      return va + (vb - va) * k
    }
  }
  return P.at(-1)[1]
}
export const finDe = (g) => Math.min(AHORA, g.pr.at(-1)[0])

/** El género, todo lo que vino antes y todo lo que salió de él. */
export function linaje(id) {
  const on = new Set([id])
  const sube = (i) => POR_ID[i].p.forEach((p) => !on.has(p) && (on.add(p), sube(p)))
  const baja = (i) => (HIJOS[i] || []).forEach((k) => !on.has(k) && (on.add(k), baja(k)))
  sube(id)
  baja(id)
  return on
}

/**
 * Generaciones de tu familia a partir de tu año de nacimiento: ~28 años entre una y otra y la música de los 13 a los
 * 27 años (la que más marca).
 */
export function generaciones(nacimiento) {
  const b = nacimiento
  return [
    { id: 'bis', nombre: 'Bisabuelos', quien: 'tus bisabuelos', a: b - 71, z: b - 57 },
    { id: 'abu', nombre: 'Abuelos', quien: 'tus abuelos', a: b - 43, z: b - 29 },
    { id: 'pap', nombre: 'Papás', quien: 'tus papás', a: b - 15, z: b - 1 },
    { id: 'tu', nombre: 'Tú', quien: 'tú', a: Math.min(b + 13, AHORA - 3), z: AHORA },
  ]
}
/** Años en que la mejor época de un género coincide con la juventud de una generación. */
export const coincide = (g, gen) => Math.max(0, Math.min(g.pk[1], gen.z) - Math.max(g.pk[0], gen.a))
export const loEscuchaban = (g, gen) => coincide(g, gen) >= 3

/** Lo que más sonaba en la juventud de una generación (por coincidencia e impacto). */
export function lomasDe(gen, n = 8) {
  return GENEROS.map((g) => ({ g, v: (coincide(g, gen) / Math.sqrt(g.pk[1] - g.pk[0] + 1)) * g.im }))
    .filter((o) => loEscuchaban(o.g, gen))
    .sort((a, b) => b.v - a.v)
    .slice(0, n)
    .map((o) => o.g)
}

/** Radio del punto: con la capa de impacto, crece con él. */
export const radioDe = (g, conImpacto) => (conImpacto ? 3.5 + g.im * 1.05 : 6.5)

/** El nombre de un artista sin «(…)» ni «« … »» al final: «Pérez Prado («Mambo n.º 5»)» → «Pérez Prado». */
export const sinParentesis = (s) => s.replace(/ \(.*\)$/, '').replace(/ «.*»$/, '')

// EPOCAS se escribe corto ('Nombre: 1963-1965, 1983-2026; …') y aquí se vuelve { género: { nombre: [[desde, hasta], …] } }.
const TRAMOS = {}
for (const [id, texto] of Object.entries(EPOCAS)) {
  TRAMOS[id] = {}
  for (const parte of texto.split('; ')) {
    const k = parte.lastIndexOf(': ')
    TRAMOS[id][parte.slice(0, k)] = parte
      .slice(k + 2)
      .split(', ')
      .map((r) => {
        const [a, b] = r.split('-').map(Number)
        return [a, b || a]
      })
  }
}
/** Tramos de un artista de un género ([[1963, 1965], [1983, 2026]]) o null si no tiene años seguros. */
export const tramosDe = (id, artista) => TRAMOS[id]?.[sinParentesis(artista)] ?? null
/** Los años como se leen: «1963–65 · 1983–hoy». */
export const textoTramos = (t) =>
  t
    .map(([a, b]) => {
      if (a === b) return String(a)
      const fin = b >= AHORA ? 'hoy' : String(a).slice(0, 2) === String(b).slice(0, 2) ? String(b).slice(2) : String(b)
      return `${a}–${fin}`
    })
    .join(' · ')

/**
 * Los artistas que salen en el mapa sobre la línea del género elegido: «Los que más influyeron» con años y, si son menos
 * de 3 (algunos son tradiciones sin fecha), los de «También aportaron» que sí tienen años. Ordenados por cuándo empiezan.
 */
export function artistasDe(g) {
  const lista = g.a.map((n) => ({ n: sinParentesis(n), t: tramosDe(g.id, n) })).filter((o) => o.t)
  for (const n of g.x || []) {
    if (lista.length >= 3) break
    const t = tramosDe(g.id, n)
    if (t && !lista.some((o) => o.n === sinParentesis(n))) lista.push({ n: sinParentesis(n), t })
  }
  return lista.sort((a, b) => a.t[0][0] - b.t[0][0])
}

/** Las barritas de los artistas del género en carriles que no se enciman (nombre encima de la barrita). */
const ALTO_ARTISTA = 24
function carrilesArtistas(g) {
  const fin = []
  const lista = artistasDe(g).map((o) => {
    const x0 = xDe(o.t[0][0])
    const barras = o.t.map(([a, b]) => {
      const xa = xDe(a)
      return { x: xa, w: Math.max(6, xDe(Math.min(b + 1, AHORA)) - xa) }
    })
    const x1 = Math.max(...barras.map((b) => b.x + b.w))
    let c = fin.findIndex((v) => v < x0 - 10)
    if (c < 0) c = fin.push(0) - 1
    fin[c] = Math.max(x1, x0 + o.n.length * 6.8 + 6)
    return { ...o, x0, barras, carril: c }
  })
  return { lista, n: fin.length }
}

/** Las canciones del género elegido (notas ♪) en carriles que no se enciman: la nota en su año y el título a la derecha. */
const ALTO_CANCION = 22
function carrilesCanciones(id) {
  const fin = []
  const lista = cancionesDe(id).map((c) => {
    const x = xDe(c.y)
    let carril = fin.findIndex((v) => v < x - 8)
    if (carril < 0) carril = fin.push(0) - 1
    fin[carril] = x + 12 + c.t.length * 6.6
    return { ...c, x, carril }
  })
  return { lista, n: fin.length }
}

/** INVENTOS: por id y los de cada género (los que ayudaron a crearlo). */
export const INVENTO = Object.fromEntries(INVENTOS.map((t) => [t.id, t]))
export const INVENTOS_DE = {}
for (const t of INVENTOS) for (const g of t.g) (INVENTOS_DE[g] ||= []).push(t.id)

/** CANCIONES de cada género: [{ a: artista, t: título, y: año }], en orden de año. */
const CANCIONES_DE = {}
for (const [id, texto] of Object.entries(CANCIONES)) {
  CANCIONES_DE[id] = texto
    .split('; ')
    .map((parte) => {
      const k = parte.lastIndexOf(': ')
      const [a, t] = parte.slice(0, k).split(' — ')
      return { a, t, y: Number(parte.slice(k + 2)) }
    })
    .sort((x, z) => x.y - z.y)
}
export const cancionesDe = (id) => CANCIONES_DE[id] || []

/** SAMPLES: por id, sus llegadas ([[género, año], …]) y los de cada género (los que nacieron ahí y los que usa). */
export const SAMPLE = Object.fromEntries(SAMPLES.map((s) => [s.id, s]))
export const llegadas = (s) => Object.entries(s.g).sort((a, b) => a[1] - b[1])
export const SAMPLES_DE = {}
for (const s of SAMPLES) for (const id of [s.de, ...Object.keys(s.g)]) (SAMPLES_DE[id] ||= []).push(s.id)
/** «Artista — Título» → { a, t } (para mostrar y buscar en Spotify). */
export const partesCancion = (o) => {
  const [a, t] = o.split(' — ')
  return { a, t }
}

/**
 * Acomoda el árbol: cada familia es una banda y dentro sus géneros van en filas sin encimar los nombres (el primero
 * hueco a la derecha). Con un género elegido (`sel`), su fila y las de abajo bajan para dejar arriba de su línea el
 * espacio de sus artistas (`artistas`). Abajo, los inventos en sus carriles. Devuelve el ancho, el alto, las bandas, la
 * posición de cada género, los artistas, los carriles y los inventos.
 */
/** Las filas que se pliegan (Historia: botón de plegar y nombre de cada fila): las familias y los carriles de inventos. */
export const FILAS = [...FAMILIAS.map((f) => f.id), ...CARRILES.map((c) => c.id)]
/** Alto de una familia plegada (su nombre arriba y una línea con sus puntos) y de un carril plegado. */
const ALTO_PLEGADA = 58
const ALTO_CARRIL_PLEGADO = 44

/** Acomodo del mapa. `plegadas`: las filas plegadas (FILAS) = solo sus puntos sobre una línea, sin nombres. */
export function acomodar(conImpacto, sel = null, plegadas = []) {
  const plegada = new Set(plegadas)
  const W = Math.round(xDe(AHORA) + 200)
  const pos = {}
  const bandas = []
  let artistas = null
  // Los años van fuera del mapa, en dos tiras fijas arriba y abajo (pages/Historia.jsx): aquí solo las bandas.
  let y = 8
  FAMILIAS.forEach((f) => {
    const top = y
    if (plegada.has(f.id)) {
      GENEROS.filter((g) => g.f === f.id).forEach((g) => {
        pos[g.id] = { x: xDe(g.y), y: top + 42, r: radioDe(g, conImpacto), w: g.n.length * 7.4, plegado: true }
      })
      y += ALTO_PLEGADA
      bandas.push({ id: f.id, nombre: f.nombre, color: f.color, top, h: y - top, plegada: true })
      return
    }
    const fin = []
    const filas = {}
    GENEROS.filter((g) => g.f === f.id)
      .sort((a, b) => a.y - b.y)
      .forEach((g) => {
        const x = xDe(g.y)
        const w = g.n.length * 7.4
        const r = radioDe(g, conImpacto)
        let fila = fin.findIndex((v) => v < x - r - 6)
        if (fila < 0) fila = fin.push(0) - 1
        fin[fila] = x + r + 10 + w
        filas[g.id] = fila
        pos[g.id] = { x, y: top + 44 + fila * 32, r, w }
      })
    let hueco = 0
    if (sel && filas[sel] !== undefined) {
      // Encima de su línea: sus artistas (barritas) y, debajo de ellos, sus canciones (notas).
      const c = carrilesArtistas(POR_ID[sel])
      const cc = carrilesCanciones(sel)
      if (c.n || cc.n) {
        const altoArt = c.n * ALTO_ARTISTA
        hueco = 22 + altoArt + cc.n * ALTO_CANCION
        const fila = filas[sel]
        for (const id in filas) if (filas[id] >= fila) pos[id].y += hueco
        const Y = pos[sel].y
        artistas = {
          id: sel,
          top: Y - hueco,
          lista: c.lista.map((o) => ({ ...o, y: Y - hueco + 8 + o.carril * ALTO_ARTISTA + 16 })),
          canciones: cc.lista.map((o) => ({ ...o, yy: Y - hueco + 8 + altoArt + o.carril * ALTO_CANCION + 16 })),
        }
      }
    }
    y += 44 + fin.length * 32 + 4 + hueco
    bandas.push({ id: f.id, nombre: f.nombre, color: f.color, top, h: y - top })
  })
  const topInv = y
  y += 40
  const carriles = CARRILES.map((c) => {
    const top = y
    if (plegada.has(c.id)) {
      const lista = INVENTOS.filter((t) => t.c === c.id).map((t) => ({ ...t, x: xDe(t.y), yy: top + 30, plegado: true }))
      y = top + ALTO_CARRIL_PLEGADO
      return { ...c, top, h: y - top, lista, plegada: true }
    }
    const fin = []
    const lista = INVENTOS.filter((t) => t.c === c.id)
      .sort((a, b) => a.y - b.y)
      .map((t) => {
        const x = xDe(t.y)
        const w = (t.n.length + 7) * 7.2
        let fila = fin.findIndex((v) => v < x - 10)
        if (fila < 0) fila = fin.push(0) - 1
        fin[fila] = x + 14 + w
        return { ...t, x, yy: top + 32 + fila * 26 }
      })
    y = top + 32 + fin.length * 26
    return { ...c, top, h: y - top, lista }
  })
  y += 6
  bandas.push({ id: 'inventos', nombre: 'Inventos que cambiaron el sonido', color: 'var(--color-zinc-500)', top: topInv, h: y - topInv })
  y += 8
  // Samples: el rombo donde nacieron (en la línea de su género) y sus llegadas (en la línea de cada género que lo usó).
  const samples = SAMPLES.map((s) => ({
    ...s,
    x: xDe(s.y),
    yy: pos[s.de].y,
    llegan: llegadas(s).map(([g, anio]) => ({ g, x: xDe(anio), yy: pos[g].y })),
  }))
  return { W, H: y, pos, bandas, artistas, carriles, inventos: carriles.flatMap((c) => c.lista), samples }
}

/** Contorno de la mancha de presencia de un género, desde su punto hasta hoy (grosor = presencia). */
export function caminoPresencia(g, p) {
  const t0 = g.pr[0][0]
  const t1 = finDe(g)
  const arriba = []
  const abajo = []
  for (let t = t0; ; t += t < 1900 ? 5 : 2) {
    const tt = Math.min(t, t1)
    const x = xDe(tt).toFixed(1)
    const h = presencia(g, tt) * 1.6
    arriba.push(`${x} ${(p.y - h).toFixed(1)}`)
    abajo.push(`${x} ${(p.y + h).toFixed(1)}`)
    if (tt >= t1) break
  }
  return `M${p.x} ${p.y}L${arriba.join('L')}L${abajo.reverse().join('L')}Z`
}

/** Peso de una familia en el año t: la suma de la presencia de sus géneros (0 antes de que nazca el primero). */
export const presenciaFamilia = (fid, t) => GENEROS.reduce((suma, g) => (g.f === fid ? suma + presencia(g, t) : suma), 0)
const pasos = (t0) => {
  const lista = []
  for (let t = t0; t < AHORA; t += t < 1900 ? 5 : 2) lista.push(t)
  return [...lista, AHORA]
}
let pesoMaximo = 0
/** El peso más alto de cualquier familia en cualquier año (para que todas se midan con la misma vara). */
const maximoFamilias = () =>
  pesoMaximo || (pesoMaximo = Math.max(...FAMILIAS.flatMap((f) => pasos(1600).map((t) => presenciaFamilia(f.id, t)))))

/** Fila plegada: la línea de la familia engrosada por su peso en el tiempo (raíz cuadrada: la que más pesó, ±`alto` px; las chicas se siguen viendo). */
export function caminoFamilia(fid, y, alto = 12) {
  const t0 = Math.min(...GENEROS.filter((g) => g.f === fid).map((g) => g.pr[0][0]))
  const max = maximoFamilias()
  const puntos = pasos(t0).map((t) => [xDe(t).toFixed(1), Math.sqrt(presenciaFamilia(fid, t) / max) * alto])
  const arriba = puntos.map(([x, h]) => `${x} ${(y - h).toFixed(1)}`)
  const abajo = puntos.map(([x, h]) => `${x} ${(y + h).toFixed(1)}`).reverse()
  return `M${arriba.join('L')}L${abajo.join('L')}Z`
}

/** Manchas de región de un género: centradas entre su nacimiento y el centro de su presencia; más grandes si pesan más. */
export function manchasRegion(g, p) {
  let suma = 0
  let sumaAnios = 0
  for (let t = g.pr[0][0]; t <= finDe(g); t += 2) {
    const v = presencia(g, t)
    suma += v
    sumaAnios += v * t
  }
  const xm = xDe(suma ? sumaAnios / suma : g.y)
  const cx = (p.x + xm) / 2
  const n = g.rg.length
  return g.rg.map(([r, w], i) => {
    const k = w / 3
    return {
      r,
      cx,
      cy: p.y + (i - (n - 1) / 2) * 10,
      rx: (40 + g.im * 9 + Math.abs(xm - p.x) * 0.5) * (0.45 + 0.55 * k),
      ry: (20 + g.im * 3.2) * (0.5 + 0.5 * k),
    }
  })
}

/* ---------- MI AVANCE (#/historia/avance; propuesta aprobada: https://claude.ai/artifact/C123Hds7pb48xeBAzymFsx) ---------- */

/** Géneros del Árbol de géneros (#/generos, theory/rack.js) que tienen pareja en la Historia: dominarlos allá los marca
 *  como estudiados aquí. Pop y Dembow son troncos rítmicos (no un género de la historia). */
export const DEL_ARBOL = {
  rock: 'rock60',
  funk: 'funk',
  boomBap: 'boombap',
  lofi: 'lofi',
  trap: 'trap',
  drill: 'drill',
  phonk: 'phonk',
  dnb: 'jungle',
  house: 'house',
  techno: 'techno',
  garage: 'ukg',
  dubstep: 'dubstep',
  reggaeton: 'reggaeton',
  dominicano: 'dembow',
  afro: 'afrobeats',
  moombahton: 'moombahton',
  jersey: 'jersey',
}

/** Parte del ancho que toma 1600–1900 en el mapa compacto (apretado, como en el mapa grande). */
const K_AVANCE = 0.16
const ORILLA_AVANCE = 10
/** Mapa compacto de «Mi avance»: el año → x en un ancho `W` (y al revés, con imán en las décadas desde 1900). */
export function xAvance(anio, W) {
  const p = anio < 1900 ? ((anio - 1600) / 300) * K_AVANCE : K_AVANCE + ((anio - 1900) / (AHORA - 1900)) * (1 - K_AVANCE)
  return ORILLA_AVANCE + p * (W - 2 * ORILLA_AVANCE)
}
export function anioAvance(x, W) {
  const p = (x - ORILLA_AVANCE) / (W - 2 * ORILLA_AVANCE)
  let a = p < K_AVANCE ? 1600 + (p / K_AVANCE) * 300 : 1900 + ((p - K_AVANCE) / (1 - K_AVANCE)) * (AHORA - 1900)
  a = Math.round(Math.max(1600, Math.min(AHORA, a)))
  const decada = Math.round(a / 10) * 10
  return a >= 1900 && Math.abs(a - decada) <= 1 ? decada : a
}
/** Separación mínima entre puntitos de un mismo carril y entre carriles. */
export const PASO_AVANCE = 11
/** Acomodo del mapa compacto: una fila por familia (nombre arriba, puntitos en carriles que no se enciman debajo). */
export function acomodoAvance(W) {
  let y = 4
  const filas = FAMILIAS.map((f) => {
    const carriles = []
    const pts = GENEROS.filter((g) => g.f === f.id)
      .sort((a, b) => a.y - b.y || a.n.localeCompare(b.n))
      .map((g) => {
        const x = xAvance(g.y, W)
        let c = carriles.findIndex((u) => x - u >= PASO_AVANCE)
        if (c < 0) c = carriles.push(x) - 1
        else carriles[c] = x
        return { id: g.id, y: g.y, x, c }
      })
    const top = y
    pts.forEach((p) => (p.yy = top + 26 + p.c * (PASO_AVANCE - 1)))
    const h = 34 + (carriles.length - 1) * (PASO_AVANCE - 1)
    y += h
    return { id: f.id, nombre: f.nombre, color: f.color, top, h, pts, linea: top + 26 }
  })
  return { filas, H: y + 4 }
}
