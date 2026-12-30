// LAS VOCES DE TU PROGRESIÓN (Círculo de quintas, A3.4): a qué altura va cada acorde de la barra. `pos` = { compás: midi de su nota de abajo };
// el que no se ha movido no está. Es una capa: no cambia los acordes. No se guarda, como el resto de la barra.
import { Chord, Note } from 'tonal'
import { cifradoBonito, sonarCifrado, transportar } from './progresion.js'
import { acorde, lugares, voces } from './voces.js'

/** El acorde de un compás (cifrado normalizado) para Los hilos: las mismas notas que ya suenan, bien escritas. null = silencio. */
export function acordeDe(norm) {
  const c = sonarCifrado(norm)
  if (!c) return null
  const escritas = Chord.get(norm).notes
  const clases = c.notas.map((n) => escritas.find((x) => Note.chroma(x) === Note.chroma(n)) ?? Note.pitchClass(n))
  const bajo = escritas.find((x) => Note.chroma(x) === Note.chroma(c.bajo)) ?? Note.pitchClass(c.bajo)
  return acorde(norm, { clases, bajo, cifrado: cifradoBonito(norm) })
}
/** Dónde queda: donde se puso o lo más cerca (si el acorde cambió); sin moverlo, desde Do4, como suena sin «Voces». */
export function lugarDe(ac, m) {
  const l = lugares(ac)
  if (m === undefined) return l.find((x) => x >= 60) ?? l.at(-1)
  return l.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a))
}
/** Lo que suena en un compás con «Voces»: { bajo, notas }, como `sonarCifrado`. */
export function sonarVoces(norm, m) {
  const ac = acordeDe(norm)
  if (!ac) return null
  const limpia = (n) => Note.fromMidiSharps(Note.midi(n))
  return { ...sonarCifrado(norm), notas: voces(ac, lugarDe(ac, m)).map(limpia) }
}
const TODOS = [36, 96]
/**
 * «Llevar a…»: todos se mueven lo mismo, para que cada hilo siga igual. Si no caben, todos cambian además a la inversión de junto (los hilos dan la
 * vuelta: el de abajo pasa arriba). De lo que cabe, lo más cerca de donde estaban. Sin nada movido, nada cambia.
 */
export function mudarVoces(acordes, pos, de, a) {
  if (!Object.keys(pos).length) return pos
  const van = acordes.flatMap((norm, i) => {
    const ac = acordeDe(norm)
    if (!ac) return []
    const nuevo = acordeDe(transportar(norm, de, a))
    return [{ i, m: lugarDe(ac, pos[i]), todos: lugares(nuevo, TODOS), caben: lugares(nuevo) }]
  })
  const d = (Note.chroma(a) - Note.chroma(de) + 12) % 12
  const salidas = [-3, -2, -1, 0, 1, 2, 3].map((vueltas) => {
    const l = van.map(({ m, todos }) => todos[todos.indexOf(m + d) + vueltas])
    const fuera = l.filter((m, k) => !van[k].caben.includes(m)).length
    return { l, costo: fuera * 1000 + l.reduce((s, m, k) => s + Math.abs(m - van[k].m), 0) }
  })
  const { l } = salidas.reduce((x, y) => (y.costo < x.costo ? y : x))
  return Object.fromEntries(van.map(({ i }, k) => [i, l[k]]))
}
