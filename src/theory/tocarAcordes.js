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
  mayor: { nombre: 'Mayor', cifrado: '', intervalos: ['1P', '3M', '5P'] },
  menor: { nombre: 'Menor', cifrado: 'm', intervalos: ['1P', '3m', '5P'] },
  dis: { nombre: 'Disminuido', cifrado: '°', intervalos: ['1P', '3m', '5d'] },
  aum: { nombre: 'Aumentado', cifrado: '+', intervalos: ['1P', '3M', '5A'] },
  sus2: { nombre: 'Suspendido 2', cifrado: 'sus2', intervalos: ['1P', '2M', '5P'] },
  sus4: { nombre: 'Suspendido 4', cifrado: 'sus4', intervalos: ['1P', '4P', '5P'] },
  dom7: { nombre: 'Séptima de dominante', cifrado: '7', intervalos: ['1P', '3M', '5P', '7m'] },
  maj7: { nombre: 'Mayor con 7.ª mayor', cifrado: 'maj7', intervalos: ['1P', '3M', '5P', '7M'] },
  m7: { nombre: 'Menor con 7.ª', cifrado: 'm7', intervalos: ['1P', '3m', '5P', '7m'] },
  sexta: { nombre: 'Sexta', cifrado: '6', intervalos: ['1P', '3M', '5P', '6M'] },
  m6: { nombre: 'Menor con sexta', cifrado: 'm6', intervalos: ['1P', '3m', '5P', '6M'] },
  semidis: { nombre: 'Semidisminuido', cifrado: 'm7♭5', intervalos: ['1P', '3m', '5d', '7m'] },
  dis7: { nombre: 'Disminuido con 7.ª', cifrado: '°7', intervalos: ['1P', '3m', '5d', '7d'] },
  add9: { nombre: 'Mayor con 9.ª añadida', cifrado: 'add9', intervalos: ['1P', '3M', '5P', '9M'] },
  madd9: { nombre: 'Menor con 9.ª añadida', cifrado: 'm(add9)', intervalos: ['1P', '3m', '5P', '9M'] },
  nueve: { nombre: 'Novena', cifrado: '9', intervalos: ['1P', '3M', '5P', '7m', '9M'] },
  maj9: { nombre: 'Mayor con 9.ª', cifrado: 'maj9', intervalos: ['1P', '3M', '5P', '7M', '9M'] },
  m9: { nombre: 'Menor con 9.ª', cifrado: 'm9', intervalos: ['1P', '3m', '5P', '7m', '9M'] },
  seisNueve: { nombre: 'Seis nueve', cifrado: '6/9', intervalos: ['1P', '3M', '5P', '6M', '9M'] },
  sus7: { nombre: 'Séptima suspendida', cifrado: '7sus4', intervalos: ['1P', '4P', '5P', '7m'] },
  mMaj7: { nombre: 'Menor con 7.ª mayor', cifrado: 'm(maj7)', intervalos: ['1P', '3m', '5P', '7M'] },
  aum7: { nombre: 'Séptima aumentada', cifrado: '7♯5', intervalos: ['1P', '3M', '5A', '7m'] },
  once: { nombre: 'Oncena', cifrado: '11', intervalos: ['1P', '3M', '5P', '7m', '9M', '11P'] },
  m11: { nombre: 'Menor con 11.ª', cifrado: 'm11', intervalos: ['1P', '3m', '5P', '7m', '9M', '11P'] },
  maj7s11: { nombre: 'Lidio', cifrado: 'maj7♯11', intervalos: ['1P', '3M', '5P', '7M', '11A'] },
  trece: { nombre: 'Trecena', cifrado: '13', intervalos: ['1P', '3M', '5P', '7m', '9M', '13M'] },
  maj13: { nombre: 'Mayor con 13.ª', cifrado: 'maj13', intervalos: ['1P', '3M', '5P', '7M', '9M', '13M'] },
  m13: { nombre: 'Menor con 13.ª', cifrado: 'm13', intervalos: ['1P', '3m', '5P', '7m', '9M', '13M'] },
  b9: { nombre: 'Séptima con ♭9', cifrado: '7♭9', intervalos: ['1P', '3M', '5P', '7m', '9m'] },
  s9: { nombre: 'Séptima con ♯9', cifrado: '7♯9', intervalos: ['1P', '3M', '5P', '7m', '9A'] },
  s11: { nombre: 'Séptima con ♯11', cifrado: '7♯11', intervalos: ['1P', '3M', '5P', '7m', '11A'] },
  b13: { nombre: 'Séptima con ♭13', cifrado: '7♭13', intervalos: ['1P', '3M', '5P', '7m', '13m'] },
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
