// EL PAD Y EL LEAD (P3.10; propuesta aprobada: https://claude.ai/artifact/NQQ8HfKQCA5FGmSMaTacCg): la misma sierra con dos papeles, el
// fondo y el frente. Las cuentas, sin navegador: las toca audio/ondas.js y las dibujan components/DibujoDuo.jsx y DibujoCanto.jsx.
//
//  - un pad = { a, r, corte, lados }: cuándo entra, cuándo se va, su brillo y qué tan abierto está a los lados
//  - una línea = notas [[nota, inicio, duración]…] (semicorcheas) y un modo por nota: 0 recta · 1 se desliza desde la anterior ·
//    2 tiembla · 3 las dos cosas. `ondasCanto` la vuelve una onda por nota: las ligadas son una sola voz.
import { nivelNota, textoEnv } from './envolvente.js'
import { nivelLfo } from './lfo.js'
import { midi } from './notas.js'

const entre = (x, [a, b]) => Math.max(a, Math.min(b, x))
export const BPM_DUO = 100
/** Segundos por semicorchea. */
export const PASO_DUO = 60 / BPM_DUO / 4
/** Lo que dura un acorde (un compás) y lo que está el dedo abajo. */
export const COMPAS_DUO = 16 * PASO_DUO
const DEDO = COMPAS_DUO * 0.95

// --- El pad ---
export const RANGO_PAD = { a: [0.02, 3], r: [0.05, 7], corte: [250, 6000] }
export const PAD = { a: 0.7, r: 1.6, corte: 1100, lados: 0.8 }
const cuerpo = (lado) => [{ forma: 'sierra', voces: 3, sep: 18, lado }]
/** Un pad como `onda`: tres sierras apenas desafinadas en cada nota. `otra` = lo demás (un LFO…). */
export const conPad = ({ a, r, corte, lados = 0.8 }, otra = {}) => ({
  capas: cuerpo(lados),
  filtro: { corte, reso: 0.1, pend: 12, sigue: 0, igual: 0.7 },
  env: { a, d: 0.1, s: 1, r },
  canal: 'acordes',
  nivel: 0.8,
  ...otra,
})
/** El de «Que respire», para `conLfo` (theory/lfo.js). */
export const PAD_LFO = { capas: cuerpo(0.8), canal: 'acordes', nivel: 0.8, corte: 500, reso: 0.1, vol: { a: 0.5, d: 0.1, s: 1, r: 1.4 }, pend: 12 }
/** Cómo se oye el cambio de acorde. */
export const quePad = ({ a, r }) => (a > 2 ? 'No alcanza a llegar' : r >= 3.5 ? 'Lodo' : a <= 0.12 && r <= 0.35 ? 'Escalones' : a < 0.3 || r < 0.8 ? 'Casi' : 'Fundido')
/** Cuánto suena (0–1) el acorde `i` de `cuantos` en el segundo `t` del loop, con lo que le queda de la vuelta anterior. */
export function nivelPad({ a, r }, i, t, cuantos) {
  const vuelta = cuantos * COMPAS_DUO
  let x = t - i * COMPAS_DUO
  if (x < 0) x += vuelta
  const env = { a, d: 0.1, s: 1, r }
  return Math.max(nivelNota(env, x, DEDO), nivelNota(env, x + vuelta, DEDO))
}
/** Dónde va el punto «Se va»: a la mitad de la bajada. */
const MITAD = Math.LN2 / 5
export const seVa = {
  punto: ({ a, r }) => [DEDO + r * MITAD, nivelNota({ a, d: 0.1, s: 1, r }, DEDO + r * MITAD, DEDO)],
  de: (t) => entre((t - DEDO) / MITAD, RANGO_PAD.r),
}
export const ACORDES_DUO = {
  Lam: ['A3', 'C4', 'E4'],
  Fa: ['A3', 'C4', 'F4'],
  Do: ['G3', 'C4', 'E4'],
  Sol: ['G3', 'B3', 'D4'],
}
const VUELTA_4 = ['Lam', 'Fa', 'Do', 'Sol']
/** Los del ejercicio de fundir: sin una sola nota en común. */
export const PAREJA = ['Lam', 'Sol']
const acorde = (nota, inicio, duracion, onda, velocity = 0.8) => ({ nota, inicio, duracion, velocity, inst: 'onda', onda })
const golpe = (nota, inicio, velocity) => ({ nota, inicio, duracion: 1, velocity })
const loop = (groove, compases, { vueltas = 1, etiqueta, ver } = {}) => ({ groove, tiempos: compases * 4, porTiempo: 4, bpm: BPM_DUO, compases: vueltas, ...(ver ? { onda: ver } : {}), ...(etiqueta ? { etiqueta } : {}) })
const notasPad = (onda, nombres) => nombres.map((x, i) => acorde(ACORDES_DUO[x], i * 16, 16, onda))
/** Unos acordes con ese pad. */
export const loopPad = (onda, { nombres = VUELTA_4, ...otra } = {}) => loop(notasPad(onda, nombres), nombres.length, otra)
/** De La menor a Fa: las dos notas que comparten, tocadas otra vez o sostenidas. */
export function dosAcordes(sostener, etiqueta) {
  const onda = conPad({ ...PAD, a: 0.4, r: 0.35 })
  // Un acorde reparte su fuerza entre sus notas: sueltas, que suenen igual que dentro de él.
  const parte = (n) => 0.8 * Math.sqrt(n / 3)
  const notas = sostener ? [acorde(['A3', 'C4'], 0, 32, onda, parte(2)), acorde(['E4'], 0, 16, onda, parte(1)), acorde(['F4'], 16, 16, onda, parte(1))] : notasPad(onda, ['Lam', 'Fa'])
  return loop(notas, 2, { etiqueta })
}

// --- El lead ---
export const RANGO_LEAD = [350, 8000]
/** Vueltas por segundo del vibrato. */
export const HZ_CANTO = 5.4
export const LEAD_DUO = { corte: 3400, glide: 0.12, vib: 0.4, tarda: 0.5 }
/** Un lead como `onda`: una sierra firme, sin moverse. */
export const conLead = ({ corte }, otra = {}) => ({
  forma: 'sierra',
  filtro: { corte, reso: 0.15, pend: 12, sigue: 0.3, igual: 0.7 },
  env: { a: 0.015, d: 0.3, s: 0.85, r: 0.14 },
  canal: 'melodia',
  ...otra,
})
export const LIGA = 1
export const TIEMBLA = 2
export const MODOS = ['Recta', 'Se desliza', 'Tiembla', 'Las dos']
export const ligada = (modos, i) => i > 0 && Boolean(modos[i] & LIGA)
/** Hasta dónde llega cada nota (semicorcheas): si la siguiente viene ligada, la toca. */
const finDe = (notas, modos, i) => (ligada(modos, i + 1) ? notas[i + 1][1] : notas[i][1] + notas[i][2])
/** La onda de cada nota de una línea: la primera de unas ligadas las trae a todas; las demás callan. */
export function ondasCanto(notas, modos, lead = LEAD_DUO, paso = PASO_DUO) {
  return notas.map(([, inicio], i) => {
    const quieta = { hz: HZ_CANTO, altura: lead.vib, forma: 'seno', entra: lead.tarda, filtro: 0, volumen: 0 }
    if (ligada(modos, i)) return conLead(lead, { muda: true, desliza: null, lfo: { ...quieta, tramos: [] } })
    let j = i
    const liga = []
    const tramos = []
    const mirar = () => {
      if (modos[j] & TIEMBLA) tramos.push([(notas[j][1] - inicio) * paso, (finDe(notas, modos, j) - inicio) * paso])
    }
    mirar()
    while (ligada(modos, j + 1) && j + 1 < notas.length) {
      j++
      liga.push([notas[j][0], (notas[j][1] - inicio) * paso])
      mirar()
    }
    return conLead(lead, { muda: false, desliza: { seg: lead.glide, notas: liga, dura: (finDe(notas, modos, j) - inicio) * paso - 0.04 }, lfo: { ...quieta, tramos } })
  })
}
/** Los eventos de una línea con esas ondas. */
export const notasCanto = (notas, ondas, velocity = 0.8) => notas.map(([nota, inicio, duracion], i) => acorde(nota, inicio, duracion, ondas[i], velocity))
/** Por dónde va la altura: un trazo por voz, [[segundos, nota (midi), temblor (semitonos)]…]. */
export function trazosCanto(notas, ondas, paso = PASO_DUO, cada = 0.012) {
  return ondas.flatMap((o, i) => {
    if (o.muda) return []
    const { seg, notas: liga, dura } = o.desliza
    const t0 = notas[i][1] * paso
    const n = Math.ceil(dura / cada)
    return [
      Array.from({ length: n + 1 }, (_, k) => {
        const x = Math.min(dura, k * cada)
        let m = midi(notas[i][0])
        for (const [nota, t] of liga) if (x >= t) m += (midi(nota) - m) * entre((x - t) / Math.max(0.01, seg), [0, 1])
        return [t0 + x, m, nivelLfo(o.lfo, x, 'altura') * o.lfo.altura]
      }),
    ]
  })
}

/** La línea que va sobre los cuatro acordes, con sus modos. */
export const LINEA_DUO = [['E5', 2, 12], ['A5', 16, 6], ['G5', 22, 2], ['F5', 24, 6.8], ['E5', 34, 8], ['D5', 42, 2], ['C5', 44, 4], ['D5', 50, 12]]
export const MODOS_DUO = [2, 0, 1, 3, 2, 1, 1, 2]
/** Los dos juntos. `beat`: con un beat suave. */
export const loopDuo = (pad, ondas, { beat = false, ...otra } = {}) =>
  loop([...notasPad(pad, VUELTA_4), ...notasCanto(LINEA_DUO, ondas), ...(beat ? Array.from({ length: 4 }, (_, c) => [golpe('kick', c * 16, 0.6), golpe('snare', c * 16 + 8, 0.45), ...[0, 4, 8, 12].map((x) => golpe('hat', c * 16 + x, 0.25))]).flat() : [])], 4, otra)

// --- Cómo se canta (S36) ---
/** Cuatro notas con aire: la primera nunca viene ligada. */
export const FRASE_CANTO = [['E5', 0, 10.4], ['G5', 12, 6.8], ['A5', 20, 14.4], ['E5', 36, 14.4]]
/** Cortas y largas: solo las largas piden temblor. */
export const FRASE_LARGA = [['E5', 0, 2], ['G5', 2, 2], ['A5', 4, 13], ['G5', 20, 2], ['F5', 22, 2], ['E5', 24, 14]]
export const FRASES_CANTO = { cuatro: [FRASE_CANTO, 13], seis: [FRASE_LARGA, 10] }
/** Desde cuánto (semicorcheas) una nota es larga. */
const LARGA = 8
export const LEAD_CANTO = { corte: 3800, glide: 0.16, vib: 0.45, tarda: 0.6 }
export const ondasFrase = (frase, modos) => ondasCanto(FRASES_CANTO[frase][0], modos, LEAD_CANTO)
/** La frase en bucle, o una vez con su dibujo (`etiqueta`). */
export function loopCanto(frase, modos, { ondas = ondasFrase(frase, modos), etiqueta } = {}) {
  const [notas, tiempos] = FRASES_CANTO[frase]
  return { groove: notasCanto(notas, ondas), tiempos, porTiempo: 4, bpm: BPM_DUO, compases: 1, onda: { canto: { notas, modos, lead: LEAD_CANTO } }, ...(etiqueta ? { etiqueta } : {}) }
}
/** Las notas que no son: [índices]. */
export const cantoMal = (tuyos, meta) => meta.flatMap((x, i) => (tuyos[i] === x ? [] : [i]))
/** «Todo tiembla, nada canta»: 'cortas' (tiembla una corta) | 'largas' (una larga se quedó quieta) | null, y cuáles. */
export function fallaCanto(frase, modos) {
  const larga = FRASES_CANTO[frase][0].map(([, , d]) => d >= LARGA)
  const mal = (f) => modos.flatMap((m, i) => (f(m, i) ? [i] : []))
  const cortas = mal((m, i) => !larga[i] && m & TIEMBLA)
  if (cortas.length) return ['cortas', cortas]
  const largas = mal((m, i) => larga[i] && !(m & TIEMBLA))
  return largas.length ? ['largas', largas] : null
}

// --- El dedo que canta (S37) ---
/** Lo que mueve el dedo al subir del todo: semitonos de temblor y octavas de brillo. */
export const DEDO_LLENO = { altura: 0.7, brillo: 1.6 }

// --- Lo que se comprueba ---
/** S7: en qué se aleja más tu pad del original, o null = igual. */
export function fallaIgualarPad(tuyo, original) {
  const raiz = (k) => Math.sqrt(tuyo[k]) - Math.sqrt(original[k])
  const lista = [
    ['aEntra', 'aPega', raiz('a') / 0.32],
    ['rLargo', 'rCorto', raiz('r') / 0.42],
    ['cMas', 'cMenos', Math.log2(tuyo.corte / original.corte) / 0.75],
  ].sort((x, y) => Math.abs(y[2]) - Math.abs(x[2]))
  const [mas, menos, x] = lista[0]
  return Math.abs(x) <= 1 ? null : x > 0 ? mas : menos
}
/** «Que pase al frente»: se arregla con el brillo de los dos. */
export const fallaFrente = (pad, lead) => (pad.corte > 1900 ? 'fondoClaro' : pad.corte < 330 ? 'fondoMudo' : lead.corte < 2400 ? 'frenteTapado' : null)
export const textoPad = ({ a, r }) => `entra en ${textoEnv('a', a)} y se va en ${textoEnv('r', r)}`
