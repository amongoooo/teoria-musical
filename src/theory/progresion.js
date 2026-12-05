// Progresiones de acordes escritas como texto (el «Tócala» del Laboratorio de Gigantes, content/gigantes.js):
//   acordes: 'Cmaj7 Bm7 Amaj7'  → un acorde por compás, separados por espacios (b = ♭, # = ♯; «G#7/D#» = con el bajo)
//   notas:   { 'Ab7(no3,5)': 'Ab Gb' } → acordes que Tonal no conoce, con sus notas (la primera va en el bajo)
//   grados:  'IIImaj7 ii7 Imaj7' → opcional, el grado de cada acorde (copiado de la fuente)
import { Chord, Note } from 'tonal'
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
