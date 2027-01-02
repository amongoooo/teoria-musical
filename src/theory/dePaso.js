// SUSTITUCIÓN TRITONAL Y DISMINUIDOS DE PASO (A5.3, propuesta aprobada: https://claude.ai/artifact/Fa8zPZf6M8gcqw6HGukCGU): llegar a un acorde con el bajo a medio tono.
// Los usan «La pareja» (P16), «El bajo camina» (R31) y el nivel 11 de Funciones en Oído. «Pareja», «doble» y «escalón» son apodos nuestros.
// La regla para calificar también es nuestra: desde arriba, un 7; desde abajo, un °7; bajando a un acorde menor valen los dos.
// De dónde sale: https://viva.pressbooks.pub/openmusictheory/chapter/substitutions/
import { Note } from 'tonal'
import { BPM_CADENA, fraseCadena, lee, suenaCadena, voz } from './cadenas.js'
import { nombre, notaDesdeMidi } from './notas.js'
import { LOOPS, cifra } from './septimas.js'

const mod = (x) => ((x % 12) + 12) % 12
const SOST = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const BEMOL = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
/** La letra de una nota: con ♯ si va subiendo, con ♭ si no. */
export const letra = (pc, sube = false) => (sube ? SOST : BEMOL)[mod(pc)]
/** Su nombre en español: 'Do♯'. */
export const enEspanol = (pc, sube = false) => nombre(`${letra(pc, sube).replace('♯', '#').replace('♭', 'b')}4`, { octava: false })
const acordes = (piezas) => piezas.flatMap((p) => p.split(' '))

// ——— La pareja (P16) ———

export const SEMIS = { 7: [0, 4, 7, 10], '°7': [0, 3, 6, 9] }
export const notasDe = (pc, tipo) => SEMIS[tipo].map((x) => mod(pc + x))
/** La 3.ª y la 7.ª de un 7: las dos que empujan. */
export const par = (pc) => [mod(pc + 4), mod(pc + 10)]
/** El otro 7 con esas mismas dos notas: queda enfrente. */
export const doble = (pc) => mod(pc + 6)
/** A dónde va un 7: una quinta abajo. */
export const vaA = (pc) => mod(pc + 5)
export const lleva = (pc, dos) => dos.every((p) => notasDe(pc, 7).includes(p))
/** Los °7 que de verdad son distintos: los demás repiten sus cuatro notas. */
export const grupo = (pc) => mod(pc) % 3
/** Qué falla al buscar el doble: null, 'mismo' o 'par'. */
export const fallaDoble = (pc, dado) => (pc === doble(dado) ? null : pc === dado ? 'mismo' : 'par')

const de = (a) => {
  const v = voz(a)
  return [v.bajo, ...v.notas]
}
/** Un acorde tras otro, sin batería: suenaAcordes('D♭7', 'C'). */
export const suenaAcordes = (...l) => ({ etiqueta: l.join(' – '), notas: l.map(de), intervalo: 1.05, duracion: 1 })

// ——— El bajo ———

/** El bajo de cada acorde, siempre lo más cerca del anterior: [[midi, midi], [midi]] por compás. */
export function bajosDe(piezas, desde = 43) {
  let antes = null
  return piezas.map((p) =>
    p.split(' ').map((a) => {
      const pc = lee(a).croma
      const todos = Array.from({ length: 17 }, (_, i) => 40 + i).filter((m) => mod(m) === pc)
      antes = antes === null ? (todos.find((m) => m >= desde) ?? todos[0]) : todos.reduce((x, m) => (Math.abs(m - antes) < Math.abs(x - antes) ? m : x))
      return antes
    }),
  )
}
/** Un camino como sonido: suenaCamino(['C C♯°7', 'Dm D♭7', 'C']). Una pieza con dos acordes es medio compás cada uno. */
export const suenaCamino = (piezas, x = {}) => suenaCadena(piezas, { bajos: bajosDe(piezas), ...x })
/** Lo que pinta `BajoChico`: los acordes y sus alturas. `oro` = cuáles. */
export const caminoChico = (piezas, oro = []) => ({ bajo: { acordes: acordes(piezas), alturas: bajosDe(piezas).flat(), oro } })

// ——— El bajo camina (R31) ———

/** Una ronda: fijos [[semitonos desde Do, tipo] × 3]; entre cada dos, un hueco [semitonos, '°7' | '7']. */
export const sube = (fijos, h) => fijos[h + 1][0] > fijos[h][0]
/** Qué falla en un hueco: null, 'nota' o 'tipo'. Bajando a un acorde menor valen los dos tipos. */
export function fallaHueco(fijos, h, [s, tipo]) {
  const [[a], [b, tb]] = [fijos[h], fijos[h + 1]]
  if (Math.abs(s - a) !== 1 || Math.abs(b - s) !== 1) return 'nota'
  if (sube(fijos, h)) return tipo === '°7' ? null : 'tipo'
  return tipo === '7' || tb.startsWith('m') ? null : 'tipo'
}
/** Los cinco acordes de una ronda: [{ cifra, s, hueco }]. */
export function cinco(fijos, con) {
  return fijos.flatMap(([s, t], i) => [
    { cifra: letra(s) + t, s, hueco: null },
    ...(i < con.length ? [{ cifra: letra(con[i][0], sube(fijos, i)) + con[i][1], s: con[i][0], hueco: i }] : []),
  ])
}
/** El aviso en oro del primer hueco que falla. */
export function avisaHueco(fijos, h, falla) {
  if (falla === 'nota') return ['Ahí el bajo no va de medio en medio.', 'Busca la tecla que queda **entre los dos**.', true]
  return [`La nota está bien.`, `Para ${sube(fijos, h) ? 'subir' : 'bajar'} a **${letra(fijos[h + 1][0]) + fijos[h + 1][1]}**, prueba el otro acorde.`, true]
}
/** Cuánto se mueve el bajo. */
export const cuanto = (d) => {
  const m = Math.abs(d)
  return m === 0 ? 'igual' : m === 1 ? '½ tono' : m === 2 ? '1 tono' : m % 2 ? `${(m - 1) / 2}½ tonos` : `${m / 2} tonos`
}
const enCompases = (l) => {
  const c = []
  for (let i = 0; i < l.length; i += 2) c.push(l.slice(i, i + 2))
  return c
}
/** Para `useMitades`: la ronda sonando, con el bajo a la altura que se ve. */
export function fraseBajo(l) {
  const base = Math.min(...l.map((x) => x.s)) < 4 ? 48 : 36
  const c = enCompases(l)
  return fraseCadena(c.map((x) => x.map((a) => a.cifra).join(' ')), { bajos: c.map((x) => x.map((a) => base + a.s)), bpm: BPM_CADENA })
}

// ——— Tu bajo ———

export const CAMINOS = [null, 'arriba', 'abajo']
/** El acorde que llega a otro a medio tono: llegaA('Dm7', 'abajo') → 'C♯°7'; 'arriba' → 'E♭7'. */
export const llegaA = (a, por) => (por === 'abajo' ? `${letra(lee(a).croma - 1, true)}°7` : `${letra(lee(a).croma + 1)}7`)
/** Tu loop y lo que le pusiste: los ocho lugares [{ cifra, s, hueco }], con cifra '' en los vacíos. `altos`: las séptimas de cada acorde. */
export function ocho({ loop, pasos }, altos = LOOPS[loop].suyas) {
  const l = altos.map((a, c) => cifra(loop, c, a))
  const bajos = bajosDe(l).flat()
  return l.flatMap((a, c) => {
    const sig = (c + 1) % l.length
    const por = pasos[c]
    return [
      { cifra: a, s: bajos[c], hueco: null },
      { cifra: por ? llegaA(l[sig], por) : '', s: por ? bajos[sig] + (por === 'abajo' ? -1 : 1) : null, hueco: c },
    ]
  })
}
export function fraseTuya(l) {
  const c = enCompases(l).map((x) => x.filter((a) => a.cifra))
  return fraseCadena(c.map((x) => x.map((a) => a.cifra).join(' ')), { bajos: c.map((x) => x.map((a) => a.s)) })
}
export const pasoNuevo = (loop) => ({ loop: LOOPS[loop] ? loop : 'do', pasos: [null, null, null, null] })
/** Lo guardado (localStorage) → { loop, pasos }, o null si no sirve. */
export const limpiarPaso = (x) =>
  x && Object.hasOwn(LOOPS, x.loop) && Array.isArray(x.pasos) && x.pasos.length === 4 && x.pasos.every((p) => CAMINOS.includes(p)) && x.pasos.some(Boolean) ? { loop: x.loop, pasos: [...x.pasos] } : null

// ——— El nivel 11 de Funciones: ¿Por dónde llegó? ———

/** Cómo llegó a la casa: [semitonos desde la tónica, tipo]. */
export const POR_DONDE = {
  arriba: { nombre: 'Desde arriba', detalle: 'El bajo baja ½ tono', es: [1, '7'] },
  abajo: { nombre: 'Desde abajo', detalle: 'El bajo sube ½ tono', es: [11, '°7'] },
  quinta: { nombre: 'Con su V7', detalle: 'El bajo salta', es: [7, '7'] },
}
/** La frase en una tonalidad: I – ii – [por dónde] – I. Con el bajo siempre cerca. */
export function fraseDonde(tonica, id) {
  const t = Note.chroma(tonica)
  const [s, tipo] = POR_DONDE[id].es
  const fija = Note.pitchClass(tonica)
  const esc = (pc) => Note.simplify(pc).replace('#', '♯').replace('b', '♭')
  const casa = `${esc(fija)}maj7`
  const medio = { arriba: letra(t + s), abajo: esc(Note.transpose(fija, '7M')), quinta: esc(Note.transpose(fija, '5P')) }[id]
  return [casa, `${esc(Note.transpose(fija, '2M'))}m7`, medio + tipo, casa]
}
/** Lo que suena y lo que se dibuja: { notas, alturas }. Acaba en el mismo bajo en el que empezó. `giro`: qué nota del ii lleva su bajo; `subir`: el registro cambia de octava (1: las voces; -1: todo). */
export function vocesDonde(l, { subir = 0, giro = 0 } = {}) {
  const alturas = bajosDe(l).flat()
  alturas[3] = alturas[0]
  if (giro) alturas[1] += [0, 3, -5][giro]
  const arriba = (a, i) => {
    const l = voz(a).notas.map(Note.midi)
    // Si su bajo no es la raíz, la raíz va entre las voces.
    return giro && i === 1 ? [...l, 60 + lee(a).croma].sort((x, y) => x - y) : l
  }
  return { alturas, notas: l.map((a, i) => [notaDesdeMidi(alturas[i] + (subir < 0 ? 12 : 0)), ...arriba(a, i).map((m) => notaDesdeMidi(m + (subir ? 12 : 0)))]) }
}
