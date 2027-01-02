// CADENAS DE ii–V (A5.2, propuesta aprobada: https://claude.ai/artifact/LZ1CAebku1JzbeNLgJXubq): un ii–V detrás de otro hasta llegar a casa.
// «Ficha» y «dominó» son apodos nuestros: en los libros es una cadena o secuencia de ii–V. Una ficha se escribe 'Em7 A7' (medio compás cada acorde) y una casa, 'Cmaj7' (el compás entero).
// Los usan «El dominó» (R29), «La bajada» (R30) y el nivel 10 de Funciones en Oído. De dónde sale: https://viva.pressbooks.pub/openmusictheory/chapter/ii-v-i/
import { Note } from 'tonal'
import { cifrado as cifra } from './acordes.js'
import { nombre, notaDesdeMidi } from './notas.js'
import { enTiempo, toqueEnBarra } from './toques.js'

export const BPM_CADENA = 92
export const BPM_BAJADA = 84
const SEMIS = { m7: [3, 7, 10], 7: [4, 7, 10], maj7: [4, 7, 11], 'm7♭5': [3, 6, 10], m: [3, 7], '': [4, 7], '°7': [3, 6, 9], '°': [3, 6], 'm(maj7)': [3, 7, 11] }

/** 'E♭7' → { raiz: 'Eb', croma: 3, tipo: '7', semis: [4, 7, 10] } */
export function lee(a) {
  const [, letra, alt, tipo] = /^([A-G])([♯♭]?)(.*)$/.exec(a)
  const raiz = letra + ({ '♯': '#', '♭': 'b' }[alt] ?? '')
  return { raiz, croma: Note.chroma(raiz), tipo, semis: SEMIS[tipo] }
}
const acordes = (pieza) => pieza.split(' ')
export const esCasa = (pieza) => acordes(pieza).length === 1
const esMenor = (a) => lee(a).tipo.startsWith('m') && !lee(a).tipo.startsWith('maj')
const enEspanol = (pc) => nombre(`${pc}4`, { octava: false })
const legible = (pc) => (/##|bb|E#|B#|Cb|Fb/.test(pc) ? Note.pitchClass(Note.simplify(pc)) : pc)
const escribe = (pc, tipo) => pc.replace('b', '♭').replace('#', '♯') + tipo
/** La nota a la que quiere ir una pieza: la quinta abajo de su V7; de una casa se sale desde ella misma. */
const quiere = (pieza) => {
  const a = lee(acordes(pieza).at(-1))
  return esCasa(pieza) ? a.raiz : legible(Note.transpose(a.raiz, '4P'))
}

// ——— El dominó ———

/** ¿Pega `b` después de `a`? Empieza en la nota a la que `a` quería ir. */
export const pega = (a, b) => Note.chroma(quiere(a)) === lee(acordes(b)[0]).croma
/** ¿Un ii de menor (m7♭5) camino a una casa mayor? Existe (es un préstamo), pero el juego pide el de mayor. */
const otroColor = (a, b) => !esCasa(a) && lee(acordes(a)[0]).tipo === 'm7♭5' && !esMenor(acordes(b)[0])
/** Lo primero que falla en una fila llena: null, o { que: 'casa' | 'ficha' | 'color', en: el lugar de la izquierda }. */
export function fallaFila(fila) {
  for (let i = 0; i < fila.length - 1; i++) {
    if (!pega(fila[i], fila[i + 1])) return { que: esCasa(fila[i]) ? 'casa' : 'ficha', en: i }
    if (otroColor(fila[i], fila[i + 1])) return { que: 'color', en: i }
  }
  return null
}
/** El aviso en oro: el título dice a dónde quería ir, sin dar la ficha. */
export function avisaFila({ que, en }, fila) {
  const a = acordes(fila[en])
  if (que === 'casa') return [`Busca la que empieza en ${enEspanol(quiere(fila[en]))}.`, `Sales de **${a[0]}**: la casa se vuelve menor y sigue.`, true]
  if (que === 'color') return [`${a[0]} va a una casa menor.`, 'Aquí lo que sigue es **mayor**.', true]
  return [`${a[1]} quiere ir a ${enEspanol(quiere(fila[en]))}.`, 'La que sigue **empieza ahí**.', true]
}
/** Las uniones que pegan, entre lugares ya llenos: [0, 2]. */
export const uniones = (fila) => fila.flatMap((a, i) => (a && fila[i + 1] && pega(a, fila[i + 1]) ? [i] : []))

/** La ficha que llega a una nota: fichaA('D') → 'Em7 A7'; con `menor`, 'Em7♭5 A7'. */
export const fichaA = (pc, menor = false) => `${escribe(legible(Note.transpose(pc, '2M')), menor ? 'm7♭5' : 'm7')} ${escribe(legible(Note.transpose(pc, '5P')), '7')}`
/** Las `n` fichas que llegan a una casa, pegadas. Si la casa es menor, la última lleva el ii de menor. */
export function cadenaA(casa, n) {
  const l = []
  for (let pc = lee(casa).raiz; l.length < n; pc = lee(acordes(l[0])[0]).raiz) l.unshift(fichaA(pc, !l.length && esMenor(casa)))
  return l
}

/** Las casas de «Tu cadena», y las fichas que se le ofrecen: tres que llegan, una de otro color y una que no pega. */
export const CASAS = ['Cmaj7', 'Fmaj7', 'B♭maj7', 'Am', 'Dm']
export function manoDe(casa) {
  const [tres, dos, una] = cadenaA(casa, 3)
  const { raiz } = lee(casa)
  return [dos, fichaA(raiz, !esMenor(casa)), tres, una, fichaA(legible(Note.transpose(raiz, '5P')))]
}
/** Lo guardado (localStorage) → { casa, fichas }, o null si no sirve. */
export const limpiarCadena = (x) =>
  x && CASAS.includes(x.casa) && Array.isArray(x.fichas) && x.fichas.length > 0 && x.fichas.length < 4 && new Set(x.fichas).size === x.fichas.length && x.fichas.every((f) => manoDe(x.casa).includes(f)) ? { casa: x.casa, fichas: [...x.fichas] } : null

// ——— Lo que suena ———

const desde = (croma, m) => m + ((((croma - m) % 12) + 12) % 12)
/** Un acorde: el bajo entre Mi2 y Re♯3 y las voces juntas, en una ventana fija: así de uno a otro casi no se mueven. `guias`: solo su 3.ª y su 7.ª. */
export function voz(a, guias = false) {
  const { croma, semis } = lee(a)
  const arriba = (guias ? [semis[0], semis[2] ?? 12] : semis.length > 2 ? semis : [0, ...semis]).map((s) => desde(croma + s, 59))
  return { bajo: notaDesdeMidi(desde(croma, 40)), notas: [...new Set(arriba)].sort((x, y) => x - y).map(notaDesdeMidi) }
}
const GOLPES = [['kick', 0, 0.6], ['hat', 4, 0.35], ['kick', 8, 0.6], ['hat', 12, 0.35]].map(([nota, p, velocity]) => ({ nota, p, d: 1, ms: 0, velocity }))
/** Un compás en semicorcheas. `pieza`: una ficha, una casa o null (silencio; sigue la batería). `voces`: [[midi, midi]] por medio compás, las de «La bajada». `bajos`: el de cada acorde, por compás, cuando su altura importa (A5.3). */
function compas({ compases, guias, voces, bajos, bateria = true }, c) {
  const pieza = compases[c]
  const l = pieza ? acordes(pieza) : []
  const suenan = l.flatMap((a, k) => {
    const v = voces ? { ...voz(a), notas: voces[2 * c + k].map(notaDesdeMidi) } : voz(a, guias)
    const t = { p: 8 * k, d: l.length > 1 ? 7.5 : 15, ms: 0 }
    return [{ ...t, nota: v.notas, velocity: voces || guias ? 0.62 : 0.5 }, { ...t, nota: bajos ? notaDesdeMidi(bajos[c][k]) : v.bajo, velocity: bajos ? 0.75 : 0.6 }]
  })
  return [...suenan, ...(bateria ? GOLPES : [])]
}
const eventos = (x, t) => {
  const c = Math.floor(t / 4) % x.compases.length
  const pieza = x.compases[c]
  if (!x.toque) return enTiempo(compas(x, c), t % 4, x.bpm)
  const l = pieza ? acordes(pieza).map((a) => voz(a)) : [null]
  return toqueEnBarra(x.toque, l.at(-1), t % 4, x.bpm, l.length > 1 ? l[0] : null)
}
/** Para `useMotivo`: lo que se cambia entra en el siguiente tiempo. `toque` = la mano, el sonido y la batería de la A3.5. */
export const fraseCadena = (compases, { bpm = BPM_CADENA, ...x } = {}) => ({ compases, bpm, ...x, eventos })
/** Lo mismo como un sonido: suenaCadena(['Em7 A7', 'Dm7 G7', 'Cmaj7']). */
export const suenaCadena = (compases, { etiqueta = 'Escuchar', bpm = BPM_CADENA, ...x } = {}) => ({
  etiqueta,
  bpm,
  compases: 1,
  tiempos: 4 * compases.length,
  metro: 4,
  porTiempo: 4,
  groove: compases.flatMap((_, c) => compas({ compases, ...x }, c).map(({ p, d, ms: _ms, ...z }) => ({ ...z, inicio: 16 * c + p, duracion: d }))),
})
/** Acordes de una canción, sin batería: [[acorde, tiempos]]. */
export function suenaCancion(l, { bpm, metro = 4 }) {
  let p = 0
  const groove = l.flatMap(([a, t]) => {
    const { bajo, notas } = voz(a)
    const inicio = 2 * p
    p += t
    return [{ nota: [bajo, ...notas], inicio, duracion: 2 * t * 0.95, velocity: 0.55 }]
  })
  return { etiqueta: 'Escuchar', bpm, compases: 1, tiempos: p, metro, porTiempo: 2, groove }
}

// ——— La bajada ———

/** El acorde de cada punto: dos fichas y su casa → cinco. */
export const cincoDe = (compases) => compases.flatMap(acordes)
/** ¿Es la 3.ª o la 7.ª de ese acorde? */
export const esGuia = (m, a) => {
  const { croma, semis } = lee(a)
  return [semis[0], semis[2]].some((s) => (((m - croma - s) % 12) + 12) % 12 === 0)
}
/** Qué falla en dos voces [[midi × 5], [midi × 5]]: null, o { que: 'nota' | 'salta', en: [[voz, punto]], acorde }. */
export function fallaBajada(voces, compases, mueve) {
  const l = cincoDe(compases)
  const busca = (mal) => mueve.flatMap((i) => voces[i].flatMap((m, c) => (c && mal(m, i, c) ? [[i, c]] : [])))
  const notas = busca((m, i, c) => !esGuia(m, l[c]) || (m - voces[1 - i][c]) % 12 === 0)
  if (notas.length) return { que: 'nota', en: notas, acorde: l[notas[0][1]] }
  const saltos = busca((m, i, c) => Math.abs(m - voces[i][c - 1]) > 2)
  return saltos.length ? { que: 'salta', en: saltos } : null
}
/** Las voces de cada medio compás, para que suenen. */
export const porMitad = (voces) => voces[0].map((_, c) => [voces[1][c], voces[0][c]])
/** Cómo se llama un punto en su acorde: La♭ o Sol♯, según lo que el acorde trae. */
export function nombreEn(m, a) {
  const { raiz, croma, semis } = lee(a)
  const s = (((m - croma) % 12) + 12) % 12
  const IV = { 0: '1P', 3: '3m', 4: '3M', 6: '5d', 7: '5P', 10: '7m', 11: '7M' }
  return enEspanol(s === 0 || semis.includes(s) ? legible(Note.transpose(raiz, IV[s])) : Note.pitchClass(notaDesdeMidi(m)))
}

// ——— El nivel 10 de Funciones: ¿Llegó o siguió? ———

/** Qué pasó después del ii–V, y en qué grado cae (`i7` = la casa vuelta menor). */
export const LLEGADAS = {
  llego: { nombre: 'Llegó', detalle: 'Descansa en casa', grado: 'I' },
  siguio: { nombre: 'Siguió', detalle: 'La casa se vuelve menor', grado: 'i7' },
  desvio: { nombre: 'Se desvió', detalle: 'Cae en el vi', grado: 'vi' },
}
/** La casa vuelta menor: 'i7' de la misma tónica → { raiz, notas, cifrado }. */
export const casaMenor = (tonica) => ({ raiz: tonica, notas: ['1P', '3m', '5P', '7m'].map((x) => Note.simplify(Note.transpose(tonica, x))), cifrado: cifra(tonica, 'm7') })
