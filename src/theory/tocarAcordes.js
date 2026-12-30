// Modo «Toca el acorde» (pedido del usuario, 2026-12-15): la app escribe un acorde (C, Fm, A♯, G♯m…) y se tocan sus
// notas en el piano (en la computadora, con el teclado: Z…M y Q…U como en FL Studio). En cualquier orden y en
// cualquier octava; cada nota que está en el acorde se queda encendida en verde y, al tener todas, es acierto. Una nota
// que no está = fallo. Con «las tres perillas»:
//  - Nivel = qué tipos de acorde salen (de mayor y menor hasta las 13.as y los alterados).
//  - Dificultad = las raíces y las ayudas: 1 naturales · 2 + sostenidos · 3 + bemoles · 4 + con bajo (C/E: la
//    primera nota que toques es el bajo) · 5 sin ayudas (sin nombres en las teclas ni casillas).
//  - Vidas, y los modos de juego Normal y Contrarreloj.
// No usa sonido para preguntar (es leer y tocar): al responder suena el acorde.
import { Interval, Note } from 'tonal'
import { ajusteAbsoluto, elegirPesado } from './oido.js'

/**
 * Tipos de acorde. `cifrado` = lo que va después de la raíz; `intervalos` = desde la fundamental (nombres de Tonal,
 * para escribir bien las notas: A♯m = A♯ – C♯ – E♯); `grados` = cómo se llama cada nota en el acorde.
 */
export const TIPOS_TOCAR = {
  mayor: { nombre: 'Mayor', cifrado: '', intervalos: ['1P', '3M', '5P'], idea: 'La fundamental, una **3.ª mayor** y encima una **3.ª menor**. Luminoso y estable.', leccion: '4.1' },
  menor: { nombre: 'Menor', cifrado: 'm', intervalos: ['1P', '3m', '5P'], idea: 'Como el mayor, con la 3.ª **medio tono abajo** (♭3): primero la 3.ª menor y encima la mayor. Íntimo.', leccion: '4.1' },
  dis: { nombre: 'Disminuido', cifrado: '°', intervalos: ['1P', '3m', '5d'], idea: '**Dos 3.as menores**: la 3.ª y la 5.ª bajadas (♭3 y ♭5). Apretado, pide moverse.', leccion: '4.1' },
  aum: { nombre: 'Aumentado', cifrado: '+', intervalos: ['1P', '3M', '5A'], idea: '**Dos 3.as mayores**: la 5.ª subida (♯5). Flota, ninguna nota se siente casa.', leccion: '4.1' },
  sus2: { nombre: 'Suspendido 2', cifrado: 'sus2', intervalos: ['1P', '2M', '5P'], idea: '**Sin 3.ª**: en su lugar va la **2.ª**. Ni mayor ni menor, abierto.', leccion: '7.3' },
  sus4: { nombre: 'Suspendido 4', cifrado: 'sus4', intervalos: ['1P', '4P', '5P'], idea: '**Sin 3.ª**: en su lugar va la **4.ª**. Queda suspendido: pide bajar a la 3.ª.', leccion: '7.3' },
  dom7: { nombre: 'Séptima de dominante', cifrado: '7', intervalos: ['1P', '3M', '5P', '7m'], idea: 'El **mayor** + la **7.ª menor** (♭7, un tono abajo de la octava). Es el V7: pide volver a casa.', leccion: '5.2' },
  maj7: { nombre: 'Mayor con 7.ª mayor', cifrado: 'maj7', intervalos: ['1P', '3M', '5P', '7M'], idea: 'El **mayor** + la **7.ª mayor** (medio tono abajo de la octava). Suave, con brillo de jazz.', leccion: '5.5' },
  m7: { nombre: 'Menor con 7.ª', cifrado: 'm7', intervalos: ['1P', '3m', '5P', '7m'], idea: 'El **menor** + la **7.ª menor** (♭7). Menor pero relajado.', leccion: '5.5' },
  sexta: { nombre: 'Sexta', cifrado: '6', intervalos: ['1P', '3M', '5P', '6M'], idea: 'El **mayor** + la **6.ª** (un tono arriba de la 5.ª). Dulce, sin la tensión de la 7.ª.' },
  m6: { nombre: 'Menor con sexta', cifrado: 'm6', intervalos: ['1P', '3m', '5P', '6M'], idea: 'El **menor** + la **6.ª mayor**. Misterioso, de bossa y tango.' },
  semidis: { nombre: 'Semidisminuido', cifrado: 'm7♭5', intervalos: ['1P', '3m', '5d', '7m'], idea: 'El **disminuido** + la **7.ª menor** (♭7). También se escribe ø7: el ii de las tonalidades menores.', leccion: '7.1' },
  dis7: { nombre: 'Disminuido con 7.ª', cifrado: '°7', intervalos: ['1P', '3m', '5d', '7d'], idea: 'El **disminuido** + la **7.ª disminuida** (°7, que suena como la 6.ª): todo en 3.as menores, cuatro notas a la misma distancia.', leccion: '7.1' },
  add9: { nombre: 'Mayor con 9.ª añadida', cifrado: 'add9', intervalos: ['1P', '3M', '5P', '9M'], idea: 'El **mayor** + la **9.ª** (la 2.ª una octava arriba), **sin 7.ª**.', leccion: '7.3' },
  madd9: { nombre: 'Menor con 9.ª añadida', cifrado: 'm(add9)', intervalos: ['1P', '3m', '5P', '9M'], idea: 'El **menor** + la **9.ª**, **sin 7.ª**.', leccion: '7.3' },
  nueve: { nombre: 'Novena', cifrado: '9', intervalos: ['1P', '3M', '5P', '7m', '9M'], idea: 'El **7** (de dominante) + la **9.ª**: cinco notas, todo en 3.as.', leccion: '7.2' },
  maj9: { nombre: 'Mayor con 9.ª', cifrado: 'maj9', intervalos: ['1P', '3M', '5P', '7M', '9M'], idea: 'El **maj7** + la **9.ª**.', leccion: '7.2' },
  m9: { nombre: 'Menor con 9.ª', cifrado: 'm9', intervalos: ['1P', '3m', '5P', '7m', '9M'], idea: 'El **m7** + la **9.ª**.', leccion: '7.2' },
  seisNueve: { nombre: 'Seis nueve', cifrado: '6/9', intervalos: ['1P', '3M', '5P', '6M', '9M'], idea: 'El **mayor** + la **6.ª** + la **9.ª**, sin 7.ª. Muy abierto.' },
  sus7: { nombre: 'Séptima suspendida', cifrado: '7sus4', intervalos: ['1P', '4P', '5P', '7m'], idea: 'El **7** con la **4.ª** en lugar de la 3.ª.' },
  mMaj7: { nombre: 'Menor con 7.ª mayor', cifrado: 'm(maj7)', intervalos: ['1P', '3m', '5P', '7M'], idea: 'El **menor** + la **7.ª mayor**. Oscuro, de película de espías.' },
  aum7: { nombre: 'Séptima aumentada', cifrado: '7♯5', intervalos: ['1P', '3M', '5A', '7m'], idea: 'El **7** con la 5.ª subida (**♯5**).' },
  once: { nombre: 'Oncena', cifrado: '11', intervalos: ['1P', '3M', '5P', '7m', '9M', '11P'], idea: 'El **9** + la **11.ª** (la 4.ª una octava arriba): seis notas.', leccion: '7.2' },
  m11: { nombre: 'Menor con 11.ª', cifrado: 'm11', intervalos: ['1P', '3m', '5P', '7m', '9M', '11P'], idea: 'El **m9** + la **11.ª**.', leccion: '7.2' },
  maj7s11: { nombre: 'Lidio', cifrado: 'maj7♯11', intervalos: ['1P', '3M', '5P', '7M', '11A'], idea: 'El **maj7** + la **♯11** (la 4.ª subida medio tono): el sonido lidio.', leccion: '7.2' },
  trece: { nombre: 'Trecena', cifrado: '13', intervalos: ['1P', '3M', '5P', '7m', '9M', '13M'], idea: 'El **9** + la **13.ª** (la 6.ª una octava arriba); la 11.ª se deja fuera porque choca con la 3.ª.', leccion: '7.2' },
  maj13: { nombre: 'Mayor con 13.ª', cifrado: 'maj13', intervalos: ['1P', '3M', '5P', '7M', '9M', '13M'], idea: 'El **maj9** + la **13.ª**.', leccion: '7.2' },
  m13: { nombre: 'Menor con 13.ª', cifrado: 'm13', intervalos: ['1P', '3m', '5P', '7m', '9M', '13M'], idea: 'El **m9** + la **13.ª**.', leccion: '7.2' },
  b9: { nombre: 'Séptima con ♭9', cifrado: '7♭9', intervalos: ['1P', '3M', '5P', '7m', '9m'], idea: 'El **7** + la 9.ª bajada (**♭9**). Muy tenso.' },
  s9: { nombre: 'Séptima con ♯9', cifrado: '7♯9', intervalos: ['1P', '3M', '5P', '7m', '9A'], idea: 'El **7** + la 9.ª subida (**♯9**): el «acorde de Hendrix», mayor y menor a la vez.' },
  s11: { nombre: 'Séptima con ♯11', cifrado: '7♯11', intervalos: ['1P', '3M', '5P', '7m', '11A'], idea: 'El **7** + la **♯11**.' },
  b13: { nombre: 'Séptima con ♭13', cifrado: '7♭13', intervalos: ['1P', '3M', '5P', '7m', '13m'], idea: 'El **7** + la 13.ª bajada (**♭13**).' },
}

/** Nombre de cada intervalo dentro del acorde (lo que se ve debajo de cada casilla al encontrar la nota). */
const GRADO = {
  '1P': '1', '2M': '2', '3m': '♭3', '3M': '3', '4P': '4', '5d': '♭5', '5P': '5', '5A': '♯5', '6M': '6', '7d': '°7',
  '7m': '♭7', '7M': '7', '9m': '♭9', '9M': '9', '9A': '♯9', '11P': '11', '11A': '♯11', '13m': '♭13', '13M': '13',
}

/** Lo que entra en cada nivel (un nivel suma tipos al anterior). */
export const NIVELES_TOCAR = [
  { nombre: 'Mayor y menor', tipos: ['mayor', 'menor'] },
  { nombre: '+ Disminuido y aumentado', tipos: ['dis', 'aum'] },
  { nombre: '+ Suspendidos', tipos: ['sus2', 'sus4'] },
  { nombre: '+ Séptima de dominante', tipos: ['dom7'] },
  { nombre: '+ maj7 y m7', tipos: ['maj7', 'm7'] },
  { nombre: '+ Sextas', tipos: ['sexta', 'm6'] },
  { nombre: '+ m7♭5 y °7', tipos: ['semidis', 'dis7'] },
  { nombre: '+ add9', tipos: ['add9', 'madd9'] },
  { nombre: '+ Novenas', tipos: ['nueve', 'maj9', 'm9'] },
  { nombre: '+ 6/9, 7sus4, m(maj7) y 7♯5', tipos: ['seisNueve', 'sus7', 'mMaj7', 'aum7'] },
  { nombre: '+ Oncenas', tipos: ['once', 'm11', 'maj7s11'] },
  { nombre: '+ Trecenas', tipos: ['trece', 'maj13', 'm13'] },
  { nombre: '+ Alterados', tipos: ['b9', 's9', 's11', 'b13'] },
]
const ORDEN_TIPOS = NIVELES_TOCAR.flatMap((n) => n.tipos)

function tiposDelNivel(nivel) {
  return NIVELES_TOCAR.slice(0, Math.max(1, nivel)).flatMap((n) => n.tipos)
}

/** Dificultad: raíces y ayudas. */
const DIFICULTADES_TOCAR = ['Raíces naturales', '+ Sostenidos (♯)', '+ Bemoles (♭)', '+ Con bajo (C/E)', 'Sin ayudas']
const RAICES = {
  1: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
  2: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C#', 'D#', 'F#', 'G#', 'A#'],
  3: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C#', 'D#', 'F#', 'G#', 'A#', 'Db', 'Eb', 'Gb', 'Ab', 'Bb'],
}

/** Nombre de una nota escrita como en un cifrado: 'A#' → 'A♯', 'Bb' → 'B♭'. */
export function letraNota(n) {
  return Note.pitchClass(n).replaceAll('#', '♯').replace(/b+$/, (b) => '♭'.repeat(b.length))
}

/**
 * La nota escrita para la explicación; si es rara (doble alteración, o E♯, B♯, C♭, F♭), con la tecla que es:
 * en A♯ (como lo escribe FL Studio) la 3.ª es C♯♯ → «C♯♯ (= D)».
 */
export function notaVista(n) {
  const rara = /##|bb/.test(n) || ['E#', 'B#', 'Cb', 'Fb'].includes(n)
  return rara ? `${letraNota(n)} (= ${letraNota(Note.enharmonic(n))})` : letraNota(n)
}

/** El acorde escrito: acordeTocar('A#', 'menor') → { simbolo: 'A♯m', notas: [{ nota: 'A#', grado: '1', chroma }…] }. */
export function acordeTocar(raiz, tipo, bajo = null) {
  const t = TIPOS_TOCAR[tipo]
  const notas = t.intervalos.map((iv) => {
    const nota = Note.pitchClass(Note.transpose(raiz, iv))
    return { nota, grado: GRADO[iv] ?? Interval.get(iv).num, chroma: Note.chroma(nota) }
  })
  const simbolo = `${letraNota(raiz)}${t.cifrado}${bajo ? `/${letraNota(bajo)}` : ''}`
  return { raiz, tipo, simbolo, notas, bajo }
}

/** Las notas del acorde con octava, para que suene: la fundamental entre Do3 y Si3 y las demás apiladas encima, juntas; el bajo (si hay), una octava abajo. */
function sonar(acorde) {
  let ultimo = 47
  const midis = acorde.notas.map(({ chroma }) => {
    let m = ultimo + 1
    while (m % 12 !== chroma) m++
    ultimo = m
    return m
  })
  if (acorde.bajo) midis.unshift(36 + Note.chroma(acorde.bajo))
  return midis.map((m) => Note.fromMidiSharps(m))
}

export const modoTocar = {
  id: 'tocar',
  titulo: 'Toca el acorde',
  acento: 'var(--color-armonia)',
  descripcion: 'Lee el acorde y toca sus notas en el piano.',
  info:
    'Sale un acorde escrito, como **C**, **Fm**, **A♯** o **G♯m**, y tocas sus notas en el piano: en cualquier orden y ' +
    'en cualquier octava. En la computadora, con el teclado: **Z…M** y **Q…U**, como en FL Studio. Cada nota buena se ' +
    'queda encendida; una que no está en el acorde es fallo. En cada nivel entran acordes más complejos: disminuidos, ' +
    'suspendidos, séptimas, sextas, novenas, oncenas, trecenas y alterados. Subes al acertar **8 de las últimas 10**, ' +
    'con lo nuevo bien **2 veces**. La dificultad suma raíces con ♯ y ♭, acordes con bajo (en **C/E**, la primera ' +
    'nota que toques es el bajo) y al final quita las ayudas.',
  pregunta: 'Toca el acorde',
  tocarAcorde: true, // se responde tocando las notas (ver PianoAcorde en pages/Oido.jsx)
  sinBocina: true, // no hay nada que escuchar antes de responder
  unidad: 'acorde', // Contrarreloj: «segundos por acorde»
  juegos: [
    { id: 'normal', nombre: 'Normal' },
    { id: 'contrarreloj', nombre: 'Contrarreloj', segundos: 10 },
  ],
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Raíces',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES_TOCAR.map((_, i) => i < d), etiquetas: DIFICULTADES_TOCAR }),
  // Puntitos del Nivel: un puntito por nivel (13), encendidos hasta el elegido.
  puntosNivel: (nivel) => ({ encendidos: NIVELES_TOCAR.map((_, i) => i < nivel), etiquetas: NIVELES_TOCAR.map((n) => n.nombre) }),
  niveles: NIVELES_TOCAR.length,
  nuevosEnNivel: (nivel) => (NIVELES_TOCAR[nivel - 1]?.tipos ?? []).map((id) => TIPOS_TOCAR[id].nombre),
  elementosNuevos: (nivel) => NIVELES_TOCAR[nivel - 1]?.tipos ?? [],
  nombreItem: (id) => TIPOS_TOCAR[id]?.nombre ?? id,
  opciones: (nivel) => tiposDelNivel(nivel).map((id) => ({ id, label: TIPOS_TOCAR[id].nombre })),
  generar(nivel, ajustes, anterior, contexto = {}) {
    const tipos = tiposDelNivel(nivel)
    const dif = ajusteAbsoluto(ajustes, 'dificultad')
    const raices = RAICES[Math.min(3, dif)]
    const tipo = elegirPesado(tipos, contexto)
    // Una raíz que no repita el acorde de antes (raíz y tipo).
    const posibles = raices.filter((r) => !(anterior?.acorde.raiz === r && anterior?.acorde.tipo === tipo))
    const raiz = posibles[Math.floor(Math.random() * posibles.length)]
    // Con bajo (dificultad 4 y 5): la mitad de las veces va abajo la 3.ª, la 5.ª o la 7.ª (nunca una tensión; el 6/9
    // ya lleva su barra).
    let bajo = null
    if (dif >= 4 && Math.random() < 0.5 && !TIPOS_TOCAR[tipo].cifrado.includes('/')) {
      const otras = TIPOS_TOCAR[tipo].intervalos.slice(1).filter((iv) => Interval.get(iv).num <= 7 && Interval.get(iv).num !== 2 && Interval.get(iv).num !== 4)
      if (otras.length) bajo = Note.pitchClass(Note.transpose(raiz, otras[Math.floor(Math.random() * otras.length)]))
    }
    const acorde = acordeTocar(raiz, tipo, bajo)
    const notas = sonar(acorde)
    const lista = acorde.notas.map((n) => `${notaVista(n.nota)} · ${n.grado}`).join(', ')
    return {
      item: tipo,
      acorde,
      ayudas: dif < 5,
      sonido: { notas, modo: 'acorde', duracion: 1.8 },
      notas,
      sonidoDe: () => ({ notas, modo: 'acorde', duracion: 1.8 }),
      // Título al fallar: la tecla que no estaba o, con bajo, que no empezaste por él (`r` = 'nota:F#4').
      tituloFallo: (r) => {
        const tecla = String(r).replace(/^nota:/, '')
        const c = Note.chroma(tecla)
        if (bajo && acorde.notas.some((n) => n.chroma === c)) return `Empieza por el bajo: ${letraNota(bajo)}.`
        return `${letraNota(Note.pitchClass(tecla))} no está en ${acorde.simbolo}.`
      },
      explicacion: `**${acorde.simbolo}** = ${lista}${bajo ? `; abajo, ${notaVista(bajo)}` : ''}.`,
    }
  },
}

/** Para las pruebas: todos los tipos, en orden de nivel. */
export const TIPOS_EN_ORDEN = ORDEN_TIPOS

// ---------------------------------------------------------------------------
// «¿Por qué?» (pedido del usuario): la receta del acorde y qué fue la nota que no iba.
// ---------------------------------------------------------------------------

/** Nombre corto del salto entre dos notas seguidas del acorde (en semitonos). */
const SALTO = { 1: '2.ª m', 2: '2.ª M', 3: '3.ª m', 4: '3.ª M', 5: '4.ª J', 6: 'Tritono', 7: '5.ª J' }

/** Qué es cada distancia desde la fundamental (semitonos) y cómo se llama. */
const DESDE_RAIZ = {
  0: ['1', 'la fundamental'], 1: ['♭2', 'una 2.ª menor'], 2: ['2', 'una 2.ª mayor'], 3: ['♭3', 'una 3.ª menor'],
  4: ['3', 'una 3.ª mayor'], 5: ['4', 'una 4.ª justa'], 6: ['♭5', 'un tritono'], 7: ['5', 'una 5.ª justa'],
  8: ['♭6', 'una 6.ª menor'], 9: ['6', 'una 6.ª mayor'], 10: ['♭7', 'una 7.ª menor'], 11: ['7', 'una 7.ª mayor'],
}

/** La tecla tocada con el nombre que pega con el acorde (en uno con bemoles, A♯ se llama B♭). */
function nombreTecla(tecla, acorde) {
  const pc = Note.pitchClass(tecla)
  const bemoles = acorde.notas.some((n) => n.nota.includes('b')) || acorde.raiz.includes('b')
  return letraNota(bemoles && pc.includes('#') ? Note.enharmonic(pc) : pc)
}

/**
 * La explicación de un acorde: `saltos` entre sus notas apiladas (3.ª M, 3.ª m…), su `idea`, la `leccion` donde se ve
 * (con bajo, la 4.4 de inversiones si fallaste el bajo) y, si tocaste una tecla que no iba (`tecla`, 'B4'), `error`:
 * qué es esa nota desde la fundamental y la del acorde que estaba a medio tono.
 */
export function explicarAcorde(acorde, tecla = null) {
  const t = TIPOS_TOCAR[acorde.tipo]
  const saltos = acorde.notas.slice(1).map((n, i) => {
    const s = (n.chroma - acorde.notas[i].chroma + 12) % 12
    return SALTO[s] ?? `${s} st`
  })
  let error = null
  let leccion = t.leccion ?? null
  if (tecla) {
    const c = Note.chroma(tecla)
    const nombre = nombreTecla(tecla, acorde)
    const raiz = letraNota(acorde.raiz)
    if (acorde.bajo && acorde.notas.some((n) => n.chroma === c)) {
      error = `**${nombre}** sí está en el acorde, pero en **${acorde.simbolo}** la barra dice qué va abajo: la primera nota es **${letraNota(acorde.bajo)}**.`
      leccion = '4.4'
    } else {
      const [grado, como] = DESDE_RAIZ[(c - Note.chroma(acorde.raiz) + 12) % 12]
      const cerca = acorde.notas.find((n) => Math.abs(((n.chroma - c + 18) % 12) - 6) === 1)
      error = `**${nombre}** es ${como} desde ${raiz} (la **${grado}**): no va en ${acorde.simbolo}.`
      if (cerca) {
        const arriba = (cerca.chroma - c + 12) % 12 === 1
        error += ` La que va es **${notaVista(cerca.nota)}** (${cerca.grado}), medio tono ${arriba ? 'arriba' : 'abajo'}.`
      }
    }
  }
  return { saltos, idea: t.idea, nombre: t.nombre, leccion, error }
}
