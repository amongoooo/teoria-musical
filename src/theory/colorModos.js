// EL COLOR DE CADA MODO (A4.2, propuesta aprobada: https://claude.ai/artifact/5Lof34vFV2nFxzGr2b7u8e): la casa quieta y una sola nota que cambia.
// Un modo = la mayor o la menor con una nota movida medio tono: su «nota del color». Lo usan «El color» (R20), «El vaivén» (R21), R4 con `modo`, el nivel 12 de Melodía en Oído y las plantillas del Círculo.
// La nota del color y los vaivenes de dórico, lidio y mixolidio: https://viva.pressbooks.pub/openmusictheory/chapter/modal-schemas/ (el del frigio lo armamos con la misma idea).
import { escala } from './escalas.js'
import { midi, nombre, notaDesdeMidi } from './notas.js'

const COMPAS = 16 // semicorcheas (motivo.js y toques.js usan sobreAcorde.js, que usa este archivo)
export const MAYOR = [0, 2, 4, 5, 7, 9, 11]
export const MENOR = [0, 2, 3, 5, 7, 8, 10]
export const BASES = { mayor: MAYOR, menor: MENOR }
export const con = (base, g, d) => base.map((s, k) => (k === g ? s + d : s))
/** `g`: el escalón que cambia · `d`: hacia dónde · `otro`: el escalón del segundo acorde de su vaivén · `i`: su lugar en MODOS (modos.js). */
export const COLORES = {
  lidio: { nombre: 'Lidio', base: 'mayor', g: 3, d: 1, otro: 1, i: 3, tonal: 'lydian' },
  mixolidio: { nombre: 'Mixolidio', base: 'mayor', g: 6, d: -1, otro: 6, i: 4, tonal: 'mixolydian' },
  dorico: { nombre: 'Dórico', base: 'menor', g: 5, d: 1, otro: 3, i: 1, tonal: 'dorian' },
  frigio: { nombre: 'Frigio', base: 'menor', g: 1, d: -1, otro: 1, i: 2, tonal: 'phrygian' },
}
export const IDS = Object.keys(COLORES)
/** Los siete semitonos de un modo. */
export const escalaDe = (id) => con(BASES[COLORES[id].base], COLORES[id].g, COLORES[id].d)
const igual = (a, b) => a.every((x, i) => x === b[i])
export const idDe = (esc) => IDS.find((id) => igual(escalaDe(id), esc)) ?? null
/** De claro a oscuro: en cada paso baja una sola nota. */
export const FILA = [
  { nombre: 'Lidio', esc: escalaDe('lidio') },
  { nombre: 'Mayor', esc: MAYOR },
  { nombre: 'Mixolidio', esc: escalaDe('mixolidio') },
  { nombre: 'Dórico', esc: escalaDe('dorico') },
  { nombre: 'Menor', esc: MENOR },
  { nombre: 'Frigio', esc: escalaDe('frigio') },
  { nombre: 'Locrio', esc: [0, 1, 3, 5, 6, 8, 10] },
]
const OTRAS = [
  ['Mayor', MAYOR],
  ['Menor', MENOR],
  ['Menor armónica', con(MENOR, 6, 1)],
  ['Menor melódica', con(MAYOR, 2, -1)],
]
export const nombreEscala = (esc) => COLORES[idDe(esc)]?.nombre ?? OTRAS.find(([, e]) => igual(e, esc))?.[0] ?? 'Otra cosa'

/** El escalón `g` (0 = Do4) de una escala sobre Do, bien escrito: notaDo(MENOR, 9) → 'Eb5'. */
export function notaDo(esc, g) {
  const k = ((g % 7) + 7) % 7
  return `${'CDEFGAB'[k]}${{ '-1': 'b', 0: '', 1: '#' }[esc[k] - MAYOR[k]]}${4 + Math.floor(g / 7)}`
}
export const nomDo = (esc, g) => nombre(notaDo(esc, g), { octava: false })
/** El nombre de la nota del color de un modo, con la casa en Do. */
export const notaColor = (id) => nomDo(escalaDe(id), COLORES[id].g)
/** Lo mismo en cualquier casa: enModo('D4', 'dorico', 5) → 'B4'. */
export function enModo(tonica, id, g) {
  const e = escala(tonica, COLORES[id].tonal)
  return e[((g % 7) + 7) % 7].replace(/-?\d+$/, (o) => Number(o) + Math.floor(g / 7))
}

// ——— El color: una nota que se mueve ———

/** Hasta dónde llega una nota: medio tono arriba o abajo de la blanca, sin alcanzar a sus vecinas. */
export const cabe = (base, g, d) => {
  const s = con(base, g, d)
  return g > 0 && Math.abs(d) <= 1 && Math.abs(s[g] - MAYOR[g]) <= 1 && s[g] > s[g - 1] && s[g] < (s[g + 1] ?? 12)
}
/** La melodía de la lección, que toca las siete: [semicorchea, cuánto dura, escalón]. */
export const MEL_COLOR = [[0, 2, 0], [2, 2, 2], [4, 4, 4], [8, 4, 5], [12, 4, 3], [16, 4, 6], [20, 4, 7], [24, 4, 1], [28, 4, 0]]
export const BPM_COLOR = 100

// ——— El vaivén: la casa y otro acorde, con el bajo quieto ———

/** Cada acorde en la octava de Do4, y sus escalones desde Do (de la fundamental a la 5.ª). */
export const ACORDES = {
  C: ['C4', 'E4', 'G4'], Cm: ['C4', 'Eb4', 'G4'], D: ['D4', 'F#4', 'A4'], Dm: ['D4', 'F4', 'A4'], 'D♭': ['Db4', 'F4', 'Ab4'], 'E♭': ['Eb4', 'G4', 'Bb4'], F: ['C4', 'F4', 'A4'], Fm: ['C4', 'F4', 'Ab4'],
  G: ['D4', 'G4', 'B4'], Gm: ['D4', 'G4', 'Bb4'], Am: ['C4', 'E4', 'A4'], 'A♭': ['C4', 'Eb4', 'Ab4'], 'B♭': ['D4', 'F4', 'Bb4'],
  Em: ['E4', 'G4', 'B4'], 'B°': ['D4', 'F4', 'B4'], 'D°': ['D4', 'F4', 'Ab4'], 'Dm7♭5': ['C4', 'D4', 'F4', 'Ab4'],
}
/** Los dos acordes del vaivén de cada modo, con la casa en Do. */
export const VAIVEN = { lidio: ['C', 'D'], mixolidio: ['C', 'B♭'], dorico: ['Cm', 'F'], frigio: ['Cm', 'D♭'] }
export const lleva = (acorde, id) => ACORDES[acorde].some((n) => (midi(n) - 60) % 12 === escalaDe(id)[COLORES[id].g])
export const nombresDe = (acorde) => ACORDES[acorde].map((n) => nombre(n, { octava: false }))
export const BPM_VAIVEN = 92

// ——— Lo que suena ———

const baja = (n, o = 1) => n.replace(/\d+$/, (x) => Number(x) - o)
/**
 * Un compás, en semicorcheas. Sin `acordes`, la casa (Do y Sol) se queda debajo; `firme: false` le quita el Sol (el locrio no lo tiene).
 *  - acordes: [cifrado] uno por compás · bajo: [nota] o, si falta, Do quieto · mel: [[p, d, g]] · esc: los siete semitonos
 */
function compas({ esc = MAYOR, mel = [], acordes = null, bajo = null, firme = true, bateria = true }, c) {
  const son = acordes && ACORDES[acordes[c % acordes.length]]
  return [
    ...(son ? [[0, 5], [6, 3.5], [10, 3.5]].flatMap(([p, d]) => son.map((nota) => ({ nota: mel.length ? baja(nota) : nota, p, d, velocity: 0.4 }))) : (firme ? ['C3', 'G3'] : ['C3']).map((nota) => ({ nota, p: 0, d: 15, velocity: 0.42 }))),
    ...[[0, 9], [10, 5]].map(([p, d]) => ({ nota: bajo?.[c % bajo.length] ?? 'C2', p, d, velocity: 0.6 })),
    ...(bateria ? [['kick', 0], ['hat', 4], ['kick', 8], ['hat', 12]].map(([nota, p]) => ({ nota, p, d: 1, velocity: nota === 'kick' ? 0.6 : 0.35 })) : []),
    ...mel.filter(([p]) => Math.floor(p / COMPAS) === c).map(([p, d, g]) => ({ nota: notaDo(esc, g), p: p % COMPAS, d, velocity: 0.8, inst: 'melodia' })),
  ]
}
const cuantos = ({ mel = [], acordes = [] }) => Math.max(1, acordes?.length ?? 0, ...mel.map(([p]) => Math.floor(p / COMPAS) + 1))
/** Lo que empieza en el tiempo `k` (0–3) de un compás, en tiempos. */
const enTiempo = (l, k, bpm) => l.filter((z) => z.p >= 4 * k && z.p < 4 * k + 4).map(({ p, d, ...z }) => ({ ...z, t: (p - 4 * k) / 4, duracion: (d * 15 * 0.95) / bpm }))
/** Para `useMotivo`. */
export const fraseColor = ({ bpm = BPM_COLOR, ...x }) => ({ bpm, ...x, compases: Array.from({ length: cuantos(x) }, (_, i) => i), eventos: (y, k) => enTiempo(compas(y, Math.floor(k / 4) % y.compases.length), k % 4, y.bpm) })
/** Lo mismo como un sonido, para textos y preguntas. */
export function suenaColor({ etiqueta = 'Escuchar', bpm = BPM_COLOR, veces = 1, ...x }) {
  const n = cuantos(x)
  return {
    etiqueta,
    bpm,
    compases: 1,
    tiempos: 4 * n * veces,
    metro: 4,
    porTiempo: 4,
    groove: Array.from({ length: n * veces }, (_, c) => compas(x, c % n).map(({ p, d, ...z }) => ({ ...z, inicio: COMPAS * c + p, duracion: d }))).flat(),
  }
}
/** El vaivén de un modo, con una melodía encima si hay (`mel`). */
export const suenaVaiven = (id, mas = {}) => suenaColor({ bpm: BPM_VAIVEN, esc: escalaDe(id), acordes: VAIVEN[id], ...(mas.mel ? {} : { veces: 2 }), ...mas })

// ——— La melodía sobre un modo (R4 con `modo`) ———

/** Debajo, con el bajo quieto en Do: casa · otro · otro · casa. */
export const VOCES_MODO = Object.fromEntries(['C', 'Cm', 'D', 'D♭', 'F', 'B♭'].map((a) => [a, ['C2', ...ACORDES[a].map((n) => baja(n))]]))
export const acordesModo = (id) => [VAIVEN[id][0], VAIVEN[id][1], VAIVEN[id][1], VAIVEN[id][0]]
export const esColor = (id, g) => ((g % 7) + 7) % 7 === COLORES[id].g
/** «Larga» = tres corcheas o más. Es regla nuestra, para calificar. */
export const LARGA = 3
const suenan = (notas) => notas.filter((z) => !z.callada)
export const seOyeColor = (id, notas) => suenan(notas).some((z) => z.d >= LARGA && esColor(id, z.g))
export const enCasa = (notas) => suenan(notas).at(-1)?.g % 7 === 0
/** Qué falta: null, 'color' (no cae en una larga) o 'casa' (no termina en Do). */
export const fallaColor = (id, notas) => (!seOyeColor(id, notas) ? 'color' : enCasa(notas) ? null : 'casa')
/** Tu motivo de la M3.3 (en semicorcheas) → tres compases con él y la casa en el último. */
export function deMotivo(idea) {
  const l = idea.map(([p, d, g]) => ({ p: Math.floor(p / 2), d: Math.max(1, Math.floor(d / 2)), g: Math.max(0, Math.min(8, g)) }))
  return [...[0, 8, 16].flatMap((de) => l.map((z) => ({ ...z, p: de + z.p, mia: true }))), { p: 24, d: 8, g: 0, mia: true }]
}
export const TRES = ['dorico', 'lidio', 'frigio']
/** Lo guardado (localStorage) → { modo, notas }, o null si no sirve. */
export function limpiarIdea(x) {
  const va = (z) => [z?.p, z?.d, z?.g].every(Number.isInteger) && z.p >= 0 && z.d > 0 && z.p + z.d <= 32 && z.g >= 0 && z.g <= 8
  if (!TRES.includes(x?.modo) || !Array.isArray(x.notas) || !x.notas.length || !x.notas.every(va)) return null
  return { modo: x.modo, notas: x.notas.map(({ p, d, g, callada }) => ({ p, d, g, mia: true, ...(callada ? { callada: true } : {}) })) }
}

// ——— El nivel 12 de Melodía: ¿Qué modo es? ———

/** Las casas donde los cuatro modos se escriben sin dobles alteraciones. */
export const CASAS = ['C', 'G', 'D', 'A', 'E', 'B', 'F', 'Bb']
const azarDe = (l) => l[Math.floor(Math.random() * l.length)]
export const RITMO_MODO = [[0, 4], [4, 2], [6, 2], [8, 8], [16, 4], [20, 4], [24, 8], [32, 14]]
/** Una frase que sale de la casa, se detiene en la nota del color y vuelve. */
export function fraseModo(id) {
  const { g } = COLORES[id]
  for (;;) {
    const gs = [0]
    while (gs.length < 6) gs.push(gs.at(-1) + azarDe([1, -1, 2, -2, 3]))
    const color = azarDe([g, g - 7])
    gs.push(color, azarDe([0, 7]))
    if (gs.some((x, i) => x < -2 || x > 8 || (i && (x === gs[i - 1] || Math.abs(x - gs[i - 1]) > 3)))) continue
    return gs
  }
}
/** El vaivén en cualquier casa. Compañía: los dos acordes, con su bajo, en otra casa, con batería, y la del color más corta y dos vueltas. */
export function sonidoModo(tonica, id, gs, dif) {
  const tercia = (raiz) => [0, 2, 4].map((k) => {
    let m = midi(enModo(tonica, id, raiz + k))
    while (m > 60) m -= 12
    return notaDesdeMidi(m)
  })
  let abajo = midi(tonica) - 12
  while (abajo > 47) abajo -= 12
  const veces = dif > 4 ? 2 : 1
  const n = 3 * veces
  return {
    bpm: BPM_VAIVEN,
    compases: 1,
    tiempos: 4 * n,
    porTiempo: 4,
    groove: Array.from({ length: n }, (_, c) => [
      { nota: tercia(c % 3 === 1 ? COLORES[id].otro : 0), inicio: 16 * c, duracion: 15, velocity: 0.42 },
      ...(dif > 1 ? [[0, 9], [10, 5]].map(([p, d]) => ({ nota: notaDesdeMidi(abajo), inicio: 16 * c + p, duracion: d, velocity: 0.55 })) : []),
      ...(dif > 3 ? [['kick', 0], ['hat', 4], ['kick', 8], ['hat', 12]].map(([nota, p]) => ({ nota, inicio: 16 * c + p, duracion: 1, velocity: 0.35 })) : []),
    ])
      .flat()
      .concat(
        Array.from({ length: veces }, (_, v) =>
          gs.map((g, i) => ({ nota: enModo(tonica, id, g), inicio: 48 * v + RITMO_MODO[i][0], duracion: i === 6 && dif > 4 ? 4 : RITMO_MODO[i][1], velocity: 0.8, inst: 'melodia' })),
        ).flat(),
      ),
  }
}
export const PALABRA = { lidio: 'Por eso flota', mixolidio: 'Por eso no tiene prisa', dorico: 'Por eso se aclara', frigio: 'Por eso aprieta' }
