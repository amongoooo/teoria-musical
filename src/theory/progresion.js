// Progresiones de acordes escritas como texto (el «Tócala» del Laboratorio de Gigantes, content/gigantes.js):
//   acordes: 'Cmaj7 Bm7 Amaj7'  → un acorde por compás, separados por espacios (b = ♭, # = ♯; «G#7/D#» = con el bajo)
//   notas:   { 'Ab7(no3,5)': 'Ab Gb' } → acordes que Tonal no conoce, con sus notas (la primera va en el bajo)
//   grados:  'IIImaj7 ii7 Imaj7' → opcional, el grado de cada acorde (copiado de la fuente)
import { Chord, Interval, Note } from 'tonal'
import { notasTonalidad } from './escalas.js'
import { notaDesdeMidi } from './notas.js'

/** «Bbsus4/Eb» → «B♭sus4/E♭»: los bemoles y sostenidos con su signo (solo tras una nota: «sus», «add» no cambian). */
export const cifradoBonito = (texto) => String(texto).replace(/([A-G])b/g, '$1♭').replace(/#/g, '♯')

/** Midi de la clase de una nota dentro de [desde, desde + 11]. */
const enOctava = (nota, desde) => desde + ((((Note.chroma(nota) - desde) % 12) + 12) % 12)

/**
 * Un acorde escrito → { cifrado, notas, bajo } o null si no se entiende.
 * Voicing para tocarlo y verlo: el bajo entre Mi2 y Re♯3, y el acorde entero DENTRO de la octava de Do4 a Si4 (así
 * en el celular, donde el Piano muestra una octava, se ven todas sus teclas; y de un acorde al otro las voces se
 * mueven poco).
 */
export function leerAcorde(texto, extra = {}) {
  const propias = extra[texto]
  let clases
  let bajo
  if (propias) {
    clases = propias.split(/\s+/).filter(Boolean)
    bajo = clases[0]
  } else {
    const ch = Chord.get(texto)
    if (ch.empty) return null
    clases = ch.notes
    bajo = ch.bass || ch.tonic
  }
  if (!clases.length || Note.chroma(bajo) == null || Number.isNaN(Note.chroma(bajo))) return null
  const arriba = [...new Set(clases.map((n) => enOctava(n, 60)))].sort((a, b) => a - b).map(notaDesdeMidi)
  return { texto, cifrado: cifradoBonito(texto), bajo: notaDesdeMidi(enOctava(bajo, 40)), notas: arriba }
}

/**
 * La progresión de una canción (el campo `progresion` de content/gigantes.js) → { acordes: [{ cifrado, grado,
 * notas, bajo }], bpm, tiempos, compas } (compas = segundos por acorde) o null si falta algo o un acorde no se entiende.
 */
export function leerProgresion(prog) {
  if (!prog?.acordes) return null
  const textos = String(prog.acordes).trim().split(/\s+/)
  const grados = prog.grados ? String(prog.grados).trim().split(/\s+/) : []
  const acordes = textos.map((t) => leerAcorde(t, prog.notas))
  if (!acordes.length || acordes.some((a) => !a)) return null
  const bpm = Number(prog.bpm) > 0 ? Number(prog.bpm) : 80
  const tiempos = Number(prog.tiempos) > 0 ? Number(prog.tiempos) : 4
  return {
    acordes: acordes.map((a, i) => ({ ...a, grado: grados.length === textos.length ? cifradoBonito(grados[i]) : null })),
    bpm,
    tiempos,
    compas: (60 / bpm) * tiempos,
  }
}

/**
 * Los eventos para `programar` (audio/engine.js): cada acorde con su bajo, `vueltas` veces seguidas.
 * Cada evento lleva `acorde` (su índice) para encender su ficha al sonar.
 */
export function eventosProgresion(p, { vueltas = 2 } = {}) {
  return Array.from({ length: vueltas }, (_, v) =>
    p.acordes.map((a, i) => ({ t: (v * p.acordes.length + i) * p.compas, nota: [a.bajo, ...a.notas], duracion: p.compas * 0.96, velocidad: 0.7, acorde: i })),
  ).flat()
}

// ——— Barra de acordes del explorador del círculo (#/circulo, components/BarraAcordes.jsx) ———
// Un acorde se guarda «normalizado» (texto que Tonal entiende: 'F#dim7', 'Bm7b5', 'C/E') y se MUESTRA bonito
// ('F♯°7', 'Bø7', 'C/E'). Su número romano se calcula en la tonalidad elegida en el círculo.

const LETRAS = 'CDEFGAB'
const ESCALA_MAYOR = [0, 2, 4, 5, 7, 9, 11]
const ESCALA_MENOR = [0, 2, 3, 5, 7, 8, 10]
const NUMEROS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
/** Función de cada grado (1.º…7.º) dentro de la tonalidad: T = 1, 3, 6 · S = 2, 4 · D = 5, 7 (como el mapa de la A2.1). */
const FUNCION_GRADO = ['T', 'S', 'T', 'S', 'D', 'T', 'D']

/**
 * Lo que alguien escribe → el cifrado que entiende Tonal, o null si no se entiende ('' si está vacío).
 * Acepta ♯ ♭ # b, minúsculas en la nota ('am'), «°», «o» y «0» = disminuido ('F#07' = F♯°7), «ø» = semidisminuido,
 * «-» = menor, «Δ» = maj7 y el bajo con barra ('C/E').
 */
export function normalizarCifrado(texto) {
  const t = String(texto ?? '').replace(/\s+/g, '').replace(/♯/g, '#').replace(/♭/g, 'b')
  if (!t) return ''
  const m = /^([A-Ga-g])([#b]*)([^/]*)(?:\/([A-Ga-g])([#b]*))?$/.exec(t)
  if (!m) return null
  const [, letra, alt, resto, letraBajo, altBajo] = m
  const sufijo = resto
    .replace(/^ø7?/, 'm7b5')
    .replace(/^[°º0o]7/, 'dim7')
    .replace(/^[°º0o]$/, 'dim')
    .replace(/^-/, 'm')
    .replace(/^Δ7?/, 'maj7')
  const cifrado = `${letra.toUpperCase()}${alt}${sufijo}${letraBajo ? `/${letraBajo.toUpperCase()}${altBajo}` : ''}`
  return Chord.get(cifrado).empty ? null : cifrado
}

/** El cifrado normalizado, para leerlo: 'F#dim7' → 'F♯°7', 'Bm7b5' → 'Bø7', 'Caug' → 'C+', 'Bbmaj7/D' → 'B♭maj7/D'. */
export function mostrarCifrado(norm) {
  const m = /^([A-G][#b]*)([^/]*)(\/.*)?$/.exec(norm ?? '')
  if (!m) return ''
  const sufijo = m[2].replace(/^dim7/, '°7').replace(/^dim$/, '°').replace(/^m7b5$/, 'ø7').replace(/^aug$/, '+').replace(/^M$/, '')
  return cifradoBonito(`${m[1]}${sufijo}${m[3] ?? ''}`)
}

/** El acorde normalizado para tocarlo: { bajo, notas } (voicing de leerAcorde) o null. */
export const notasDeCifrado = (norm) => (norm ? leerAcorde(norm) : null)

/** ¿Esa nota (en cualquier octava) es del acorde, bajo incluido? Con `espera`, de su sus. Sin acorde (silencio), nada está fuera. */
export function enAcorde(norm, nota, espera) {
  const c = suspender(notasDeCifrado(norm), norm, espera)
  return !c || [c.bajo, ...c.notas].some((n) => Note.chroma(n) === Note.chroma(nota))
}

// Mayúscula o minúscula y lo que va pegado al número, según el tipo de acorde de Tonal.
const SUFIJOS = {
  major: ['M', ''],
  minor: ['m', ''],
  diminished: ['m', '°'],
  augmented: ['M', '+'],
  'dominant seventh': ['M', '7'],
  'major seventh': ['M', 'maj7'],
  'minor seventh': ['m', '7'],
  'half-diminished': ['m', 'ø7'],
  'diminished seventh': ['m', '°7'],
  'minor/major seventh': ['m', '(maj7)'],
  'suspended fourth': ['M', 'sus4'],
  'suspended second': ['M', 'sus2'],
  sixth: ['M', '6'],
  'minor sixth': ['m', '6'],
  'dominant ninth': ['M', '9'],
  'major ninth': ['M', 'maj9'],
  'minor ninth': ['m', '9'],
  fifth: ['M', '5'],
}
// Cifras de la inversión (la nota del bajo): tríada 6 · 6/4; con séptima 6/5 · 4/3 · 4/2.
const CIFRAS = { 3: ['6', '64'], 4: ['65', '43', '42'] }

// Las séptimas que puede llevar cada tríada; vale la primera que esté en la tonalidad.
const VESTIDOS = { '': ['maj7', '7'], m: ['m7'], dim: ['m7b5', 'dim7'] }

/**
 * Una tríada de la tonalidad con su séptima (A3.1): vestir('F', { tonica: 'C' }) → 'Fmaj7'; 'G' → 'G7'; 'Bdim' → 'Bm7b5'.
 * Lo demás (de fuera, ya con séptima, con otro bajo, silencio) queda igual.
 */
export function vestir(norm, tonalidad) {
  const [, raiz, tipo] = /^([A-G][#b]*)(m|dim)?$/.exec(norm) ?? []
  if (!raiz || !romanoEn(norm, tonalidad)?.dentro) return norm
  return VESTIDOS[tipo ?? ''].map((x) => raiz + x).find((x) => romanoEn(x, tonalidad).dentro) ?? norm
}

/** Las novenas de cada séptima. Cuando la 9 roza con la fundamental no está en la escala (iii, vii; ii° y v en menor): ese acorde se queda en su séptima. */
const CON_NOVENA = { maj7: 'maj9', m7: 'm9', 7: '9' }
/**
 * Un acorde de la tonalidad con su novena (A3.2): conNovena('F', { tonica: 'C' }) → 'Fmaj9'; 'Em' → 'Em7'; 'G7' → 'G9'.
 * Lo demás (de fuera, con otro bajo, silencio) queda igual.
 */
export function conNovena(norm, tonalidad) {
  const septima = vestir(norm, tonalidad)
  const [, raiz, tipo] = /^([A-G][#b]*)(maj7|m7|7)$/.exec(septima) ?? []
  if (!raiz || !romanoEn(septima, tonalidad)?.dentro) return septima
  const novena = raiz + CON_NOVENA[tipo]
  return romanoEn(novena, tonalidad).dentro ? novena : septima
}

/** Lo que suena en la barra: el acorde de siempre; si lleva 9, va una octava arriba de las demás. Con séptima, además, sin la 5.ª, que es la que sobra. */
export function sonarCifrado(norm) {
  const c = notasDeCifrado(norm)
  const { tonic, intervals } = Chord.get(norm ?? '')
  if (!c || !intervals.includes('9M')) return c
  const conSeptima = intervals.some((i) => /^7/.test(i))
  const [nueve, quinta] = ['9M', '5P'].map((i) => Note.chroma(Note.transpose(tonic, i)))
  const abajo = c.notas.filter((n) => Note.chroma(n) !== nueve && !(conSeptima && Note.chroma(n) === quinta))
  return { ...c, notas: [...abajo, notaDesdeMidi(enOctava(Note.fromMidi(nueve + 60), 72))] }
}

// ——— «Espera» (A3.3): el compás empieza en sus4 o sus2 y a la mitad llega a su acorde ———

const LUGAR = { sus4: 5, sus2: 2 }
/** Los semitonos de la tercera de un acorde que puede esperar, o null: tiene tercera y 5.ª justa, y el bajo no es la tercera. */
function terceraDe(norm) {
  const [solo, bajo] = (norm || '').split(/\/(?=[A-G])/) // con bajo, Tonal reordena los intervalos
  const ch = solo ? Chord.get(solo) : null
  const tercera = ch && !ch.empty && ch.intervals.includes('5P') && (ch.intervals.includes('3M') ? 4 : ch.intervals.includes('3m') ? 3 : null)
  if (!tercera) return null
  return bajo && (Note.chroma(bajo) - Note.chroma(ch.tonic) + 12) % 12 === tercera ? null : tercera
}
export const puedeEsperar = (norm) => terceraDe(norm) != null
/** El mismo { bajo, notas } con la tercera fuera de su lugar: solo se mueve esa voz. Si no puede esperar, queda igual. */
export function suspender(c, norm, espera) {
  const tercera = espera && c ? terceraDe(norm) : null
  if (!tercera) return c
  const donde = (Note.chroma(Chord.get(norm).tonic) + tercera) % 12
  return { ...c, notas: c.notas.map((n) => (Note.chroma(n) === donde ? notaDesdeMidi(Note.midi(n) + LUGAR[espera] - tercera) : n)) }
}
/** La nota que ocupa el lugar de la tercera y a cuál llega, bien escritas, y si es de la tonalidad: notaEspera('F', 'sus4', { tonica: 'C' }) → { nota: 'Bb', llega: 'A', dentro: false }. */
export function notaEspera(norm, espera, tonalidad) {
  const { tonic } = Chord.get(norm)
  const nota = Note.transpose(tonic, espera === 'sus4' ? '4P' : '2M')
  return { nota, llega: Note.transpose(tonic, terceraDe(norm) === 4 ? '3M' : '3m'), dentro: cromasDe(tonalidad).has(Note.chroma(nota)) }
}
/** Cómo se lee mientras espera: 'G7' → 'G7sus4'; 'Am7' → 'A7sus4' (sin tercera ya no es menor); 'Cmaj7' → 'Cmaj7sus4'. */
export const mostrarEspera = (norm, espera) =>
  espera && puedeEsperar(norm) ? mostrarCifrado(norm).replace(/^([A-G][♯♭]*)(?:m(?!aj)|M(?!aj))?([^/]*)/, (_, letra, resto) => (resto === 'add9' ? `${letra}${espera}${espera === 'sus2' ? '' : resto}` : `${letra}${resto}${espera}`)) : mostrarCifrado(norm)

/** Las 7 notas de una tonalidad y su tónica: { tonica: 'A', menor: true }. En menor también vale el 7.º que sube (V, vii°). Con `esc` (un modo; theory/vaivenCirculo.js), solo las suyas. */
function cromasDe({ tonica, menor, esc }) {
  if (esc) return new Set(esc.map((s) => (Note.chroma(tonica) + s) % 12))
  const cromas = new Set(notasTonalidad(tonica, menor).map(Note.chroma))
  if (menor) cromas.add((Note.chroma(tonica) + 11) % 12)
  return cromas
}

/**
 * El número romano de un acorde (normalizado) en una tonalidad { tonica: 'C', menor: false }:
 * → { romano: '♭VII', base: 'VII', alteracion: '♭', sufijo: '', cifras: '', grado: 7, dentro: false, funcion: null }.
 * El grado sale de la LETRA (G♯ en Do = ♯V, A♭ = ♭VI) y el ♭ / ♯ de comparar con la escala (mayor o menor natural).
 * `dentro` = todas sus notas son de la tonalidad (en menor, también con la sensible); solo entonces lleva función.
 * En un modo (`esc`), el número se compara con su mayor o su menor y no lleva función.
 * `cifras` = inversión si el bajo es una nota del acorde ('6', '64', '65', '43', '42').
 */
export function romanoEn(norm, tonalidad) {
  const ch = norm ? Chord.get(norm) : null
  if (!ch || ch.empty) return null
  const { tonica, menor, esc } = tonalidad
  const raiz = ch.tonic
  const g = (LETRAS.indexOf(raiz[0]) - LETRAS.indexOf(tonica[0]) + 7) % 7
  const semis = (((Note.chroma(raiz) - Note.chroma(tonica)) % 12) + 12) % 12
  let d = semis - (menor ? ESCALA_MENOR : ESCALA_MAYOR)[g]
  if (d > 6) d -= 12
  if (d < -6) d += 12
  // En menor, la sensible (el 7.º que sube: vii° de La menor = G♯°) se escribe sin ♯, como en la A2.2.
  if (menor && g === 6 && d === 1) d = 0
  const alteracion = d > 0 ? '♯'.repeat(d) : '♭'.repeat(-d)
  const [caso, sufijo] = SUFIJOS[ch.type] ?? [['Minor', 'Diminished'].includes(ch.quality) ? 'm' : 'M', (ch.aliases[0] ?? '').replace(/^[mM](?!aj)/, '')]
  const base = caso === 'm' ? NUMEROS[g].toLowerCase() : NUMEROS[g]
  // Inversión: `rootDegree` de Tonal dice qué nota del acorde va en el bajo (2 = la 3.ª, 3 = la 5.ª, 4 = la 7.ª).
  const tonos = Chord.get(`${raiz}${ch.aliases[0] === 'M' ? '' : ch.aliases[0]}`).notes.length
  const cifras = (ch.bass && ch.rootDegree > 1 && CIFRAS[tonos]?.[ch.rootDegree - 2]) || ''
  const escala = cromasDe(tonalidad)
  const dentro = ch.notes.every((n) => escala.has(Note.chroma(n)))
  return { romano: `${alteracion}${base}${sufijo}`, base, alteracion, sufijo, cifras, grado: g + 1, dentro, funcion: dentro && !esc ? FUNCION_GRADO[g] : null }
}

/**
 * Un número romano escrito → el acorde normalizado en esa tonalidad: acordeDeRomano('vi', { tonica: 'C' }) → 'Am';
 * 'V7' → 'G7', 'ii7' → 'Dm7', 'Imaj7' → 'Cmaj7', 'vii°' → 'Bdim', 'ii°' → 'Bdim' en La menor, '♭VII' → 'Bb'.
 */
export function acordeDeRomano(romano, { tonica, menor = false }) {
  const m = /^([♭♯b#]*)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(.*)$/.exec(romano)
  if (!m) return null
  const [, alt, num, suf] = m
  const g = NUMEROS.indexOf(num.toUpperCase())
  const subir = [...alt].reduce((s, c) => s + (c === '♯' || c === '#' ? 1 : -1), 0)
  let raiz = notasTonalidad(tonica, menor)[g]
  for (let k = 0; k < Math.abs(subir); k++) raiz = Note.transpose(raiz, subir > 0 ? '1A' : '-1A')
  const menorAcorde = num === num.toLowerCase()
  const calidad =
    { '°': 'dim', '°7': 'dim7', ø7: 'm7b5', maj7: 'maj7', '+': 'aug' }[suf] ?? (suf === '7' ? (menorAcorde ? 'm7' : '7') : menorAcorde ? 'm' : '')
  return normalizarCifrado(`${raiz}${calidad}`)
}

/** Los 7 acordes de la tonalidad (tríadas), como cifrados normalizados, en orden de grado. Los de un modo son los de su mayor, desde su casa. */
export const acordesDeTonalidad = (tonalidad) =>
  tonalidad.esc ? acordesDeTonalidad({ tonica: tonalidad.mayor }).map((_, k, l) => l[(k + tonalidad.casa) % 7]) : (tonalidad.menor ? ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'] : ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']).map((r) => acordeDeRomano(r, tonalidad))

/** Plantillas de un toque (en números: se escriben en la tonalidad elegida). Mayores y menores aparte. */
export const PLANTILLAS = {
  mayor: ['I V vi IV', 'I vi IV V', 'vi IV I V', 'ii7 V7 Imaj7 Imaj7', 'I IV V IV', 'I ♭VII IV I'],
  menor: ['i VI III VII', 'i iv v i', 'i VII VI V7', 'i VI iv V7', 'ii° V7 i i'],
}

/** Una plantilla repetida hasta llenar `n` compases (en la tonalidad dada). */
export function llenarConPlantilla(plantilla, n, tonalidad) {
  const acordes = plantilla.split(' ').map((r) => acordeDeRomano(r, tonalidad))
  return Array.from({ length: n }, (_, i) => acordes[i % acordes.length] ?? '')
}

/** Transporta un acorde normalizado por el intervalo de una tónica a otra ('C' → 'G': 'Bb' → 'F', 'F#dim7' → 'C#dim7'). */
export function transportar(norm, de, a) {
  if (!norm) return norm
  const iv = Interval.distance(de, a)
  const mover = (n) => {
    const x = Note.transpose(n, iv)
    return /##|bb/.test(x) ? Note.simplify(x) : x
  }
  const m = /^([A-G][#b]*)([^/]*)(?:\/([A-G][#b]*))?$/.exec(norm)
  if (!m) return norm
  return normalizarCifrado(`${mover(m[1])}${m[2]}${m[3] ? `/${mover(m[3])}` : ''}`) ?? norm
}
