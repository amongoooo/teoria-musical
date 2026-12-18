// MINI PIANO DE LA RESPUESTA (entrega 3 de Banderas y Apuntes; propuesta: https://claude.ai/artifact/1J3oWiHKhf6J29pzSmNsZu).
// Qué preguntas lo llevan y con qué notas, marcadas UNA POR UNA (así nunca sale un piano equivocado). Las claves son las
// mismas que las de las banderas: 'pN:rM' = paso N, ronda M de la lección; 'bN' = pregunta N del banco de «¿Ya lo sabes?».
// El dato (`{ escala, tipo }`, `{ acorde, tipo, inversion }`, `{ notas }` o `{ de, a }`) se explica en
// theory/pianoRespuesta.js. Al cargar, se copia en la ronda como `ronda.piano` (`ponerPianos`).
// Una lección NUEVA puede escribir `piano` directo en la ronda; esta lista es para las que ya existían.

const mayor = (t) => ({ escala: t })
const menor = (t) => ({ escala: t, tipo: 'minor' })
const acorde = (raiz, tipo = 'mayor', inversion = 0) => ({ acorde: raiz, tipo, ...(inversion ? { inversion } : {}) })

export const PIANOS = {
  // M1.3 · Sostenidos y bemoles: la misma tecla con dos nombres.
  '1.3': {
    'p8:r1': { notas: ['C#4'] }, // Do♯ = Re♭
    'p8:r4': { notas: ['G#4'] }, // Sol♯ = La♭
    b0: { notas: ['D#4'] }, // Re♯ = Mi♭
    b2: { notas: ['F#4'] }, // Sol♭ = Fa♯
  },
  // M2.3 · La escala mayor.
  '3.3': {
    'p9:r0': mayor('G'), // la dominante de Sol mayor
    'p9:r1': mayor('D'), // la sensible de Re mayor: Do♯
    'p9:r2': mayor('F'), // el 4.º de Fa mayor: Si♭
    'p9:r3': mayor('C'), // Sol en Do mayor
    'p12:r0': mayor('C'), // la fórmula
    'p12:r1': mayor('G'), // Fa♯ y no Sol♭
    'p12:r3': mayor('D'), // dos alteraciones
    b2: mayor('C'),
  },
  // M2.4 · La escala menor natural y la relativa.
  '3.4': {
    'p8:r0': mayor('C'),
    'p8:r1': menor('A'),
    'p8:r2': menor('E'),
    'p8:r3': mayor('F'),
    'p8:r4': menor('D'),
    'p12:r0': menor('A'), // la fórmula
    'p12:r1': menor('E'), // relativa menor de Sol mayor
    'p12:r2': mayor('F'), // relativa mayor de Re menor
    'p12:r3': menor('E'), // Mi menor: Fa♯
    'p12:r4': { de: mayor('C'), a: menor('C') }, // bajan el 3.º, el 6.º y el 7.º
    b0: menor('D'), // relativa menor de Fa mayor
  },
  // M2.5 · Grados, tonalidad y círculo de quintas.
  '3.5': {
    'p8:r0': mayor('D'), // 2 sostenidos
    'p8:r1': mayor('Eb'), // 3 bemoles
    'p8:r2': mayor('A'), // dominante de Re mayor
    'p8:r3': mayor('Ab'), // subdominante de Mi♭ mayor
    'p8:r4': mayor('E'), // Fa♯, Do♯, Sol♯ y Re♯
    'p10:r0': menor('E'), // 1 sostenido
    'p10:r1': menor('G'), // relativa menor de Si♭ mayor
    'p10:r2': menor('F#'), // 3 sostenidos
    'p10:r3': mayor('Eb'), // relativa mayor de Do menor
    'p12:r0': mayor('F'), // dominante de Fa mayor: Do
    'p12:r1': mayor('A'), // 3 sostenidos
    'p12:r4': menor('B'), // la misma armadura que Re mayor
    b0: mayor('A'),
    b1: mayor('D'),
    b2: mayor('Bb'),
  },
  // M2.6 · Pentatónicas.
  '3.6': {
    'p8:r0': { escala: 'C', tipo: 'major pentatonic' },
    'p8:r1': { escala: 'A', tipo: 'minor pentatonic' },
    'p8:r2': { escala: 'E', tipo: 'minor pentatonic' },
    'p8:r3': { escala: 'G', tipo: 'major pentatonic' },
    'p11:r0': { de: mayor('C'), a: { escala: 'C', tipo: 'major pentatonic' } }, // quita el 4.º y el 7.º
    'p11:r2': { escala: 'E', tipo: 'minor pentatonic' },
    'p11:r3': { escala: 'A', tipo: 'minor pentatonic' },
    b0: { de: mayor('C'), a: { escala: 'C', tipo: 'major pentatonic' } },
    b1: { escala: 'F#', tipo: 'major pentatonic' }, // las teclas negras
  },
  // M2.7 · Menor armónica y melódica.
  '3.7': {
    'p13:r0': { de: menor('A'), a: { escala: 'A', tipo: 'harmonic minor' } }, // sube el 7.º
    'p13:r1': { escala: 'A', tipo: 'harmonic minor' }, // el salto de tono y medio
    'p13:r3': { escala: 'D', tipo: 'harmonic minor' }, // la sensible de Re menor: Do♯
    'p13:r4': { de: menor('E'), a: { escala: 'E', tipo: 'melodic minor' } }, // suben Do♯ y Re♯
    b2: { de: menor('A'), a: { escala: 'A', tipo: 'harmonic minor' } },
  },
  // A1.1 · Tríadas por terceras apiladas.
  '4.1': {
    'p12:r2': { de: acorde('C4'), a: acorde('C4', 'menor') }, // Mi → Mi♭
    'p12:r3': acorde('D4', 'menor'),
    'p12:r4': acorde('B3', 'dis'),
    b0: acorde('C4', 'dis'),
    b2: acorde('F#4', 'menor'),
  },
  // A1.2 · ¿Mayor o menor?
  '4.2': {
    'p9:r0': { de: acorde('G3'), a: acorde('G3', 'menor') }, // Si → Si♭
    'p9:r3': { de: acorde('A3'), a: acorde('A3', 'menor') }, // Do♯ → Do
  },
  // A1.3 · Acordes diatónicos y números romanos.
  '4.3': {
    'p10:r2': acorde('D4'), // el V de Sol mayor
    'p10:r4': acorde('B3', 'dis'), // el vii°
    b0: acorde('A3', 'menor'),
    b1: acorde('D4'),
    b2: acorde('B3', 'dis'),
  },
  // A1.4 · Inversiones y bajo.
  '4.4': {
    'p5:r0': acorde('F4', 'mayor', 1), // F/A
    'p5:r1': acorde('G3', 'mayor', 2), // G/D
    'p5:r2': acorde('A3', 'menor', 2), // Am/E
    'p10:r1': acorde('C4', 'mayor', 1), // C/E
    'p10:r3': acorde('G3', 'mayor', 1), // G/B
    b0: acorde('C4', 'mayor', 1),
    b1: acorde('G3', 'mayor', 1),
    b2: acorde('F3', 'mayor', 2), // F/C
  },
  // A2.1 · Funciones.
  '5.1': {
    'p8:r1': acorde('D4', 'menor'), // Dm hace el trabajo de F
    'p8:r2': acorde('D4'), // la dominante de Sol mayor
    b1: acorde('D4', 'menor'),
    b2: acorde('D4'),
  },
  // A2.2 · Tensión y resolución.
  '5.2': {
    'p10:r0': acorde('G3', 'dom7'), // la sensible de G7: Si
    'p10:r2': acorde('D4', 'dom7'), // el V7 de Sol mayor
    b1: acorde('D4', 'dom7'),
  },
  // A2.7 · Análisis de canciones.
  '5.7': {
    'p12:r2': acorde('F#4', 'menor'), // el vi de La mayor
  },
}

/**
 * Copia cada dato en su ronda (`ronda.piano`). `pasosDe(id)` = los pasos de la lección; `banco` = las preguntas de
 * «¿Ya lo sabes?» por lección. Devuelve las claves que no encontró (para la prueba).
 */
export function ponerPianos({ pasosDe, banco }) {
  const faltan = []
  for (const [id, suyos] of Object.entries(PIANOS)) {
    for (const [clave, piano] of Object.entries(suyos)) {
      const b = /^b(\d+)$/.exec(clave)
      const p = /^p(\d+):r(\d+)$/.exec(clave)
      const ronda = b ? banco?.[id]?.[Number(b[1])] : p ? pasosDe?.(id)?.[Number(p[1])]?.rondas?.[Number(p[2])] : null
      if (ronda) ronda.piano ??= piano
      else if (b ? banco : pasosDe) faltan.push(`${id} ${clave}`)
    }
  }
  return faltan
}
