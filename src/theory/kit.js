// LA BATERÍA POR DENTRO (P4.3 «Mezclar la batería»; propuesta aprobada: https://claude.ai/artifact/V5dY5qkyF4PobZXUH9u8Cq). Un kit = {
//   bombo: { golpe, cola, semis?, cuerpo? }, caja, hats }
//  - golpe: cuánto pega el principio (0 … 1) · cola: cuánto dura (s) · semis: el tono · cuerpo: el volumen de lo que no es golpe (1)
// Lo toca audio/golpes.js y lo dibuja components/Golpes.jsx. Las cuentas, sin navegador.
import { aMixer, mapa as unMapa } from './buses.js'
import { BPM_MEZCLA, EN_ESCENA, PARTES, SEIS, enSitio } from './mezcla.js'

export const KIT = ['bombo', 'caja', 'hats']
export const NOTA_KIT = { bombo: 'kick', caja: 'snare', hats: 'hat' }
/** Un compás de 16 pasos. */
export const GOLPES_KIT = { bombo: [0, 7, 10], caja: [4, 12], hats: [0, 2, 4, 6, 8, 10, 12, 14] }
/** Pegan, se callan a tiempo y le dejan su lugar al que sigue, a 92 BPM. */
export const BIEN = { bombo: { golpe: 0.6, cola: 0.27 }, caja: { golpe: 0.7, cola: 0.28 }, hats: { golpe: 0.5, cola: 0.08 } }
export const kit = (cambios = {}) => ({ ...BIEN, ...cambios })
export const COLA_MIN = 0.03
export const COLA_MAX = { bombo: 0.95, caja: 0.95, hats: 0.45 }

/** Las fuerzas con las que cada uno queda como el del beat de siempre (medidas con Tone.Offline: docs/pruebas/bateria.mjs). */
export const FUERZA_KIT = { bombo: 0.64, caja: 0.53, hats: 0.7 }

const segundosPaso = (bpm) => 15 / bpm
export const pasosDe = (cola, bpm) => cola / segundosPaso(bpm)
export const textoGolpe = ({ golpe, cola }) => `golpe ${Math.round(golpe * 100)} % · dura ${cola.toFixed(2).replace('.', ',')} s`

/** A quién puede pisar cada uno: el bombo y la caja, entre ellos; los hats, solo a los hats. */
const VICTIMAS = { bombo: ['bombo', 'caja'], caja: ['bombo', 'caja'], hats: ['hats'] }
/** Los pasos que faltan desde un golpe hasta el siguiente que podría pisar. */
export function hasta(id, paso, golpes = GOLPES_KIT) {
  const otros = VICTIMAS[id].flatMap((v) => golpes[v] ?? [])
  return Math.min(...otros.map((p) => (p - paso + 15) % 16 + 1))
}
/** El hueco más corto que tiene cada uno. */
export const hueco = (id, golpes = GOLPES_KIT) => Math.min(...golpes[id].map((p) => hasta(id, p, golpes)))

/** Los que siguen sonando cuando entra el siguiente. */
export const pisan = (k, bpm = BPM_MEZCLA, golpes = GOLPES_KIT) => KIT.filter((id) => k[id] && golpes[id]?.length && pasosDe(k[id].cola, bpm) > hueco(id, golpes) * 1.06)

const PISA = {
  bombo: 'El **bombo** sigue sonando cuando entra la caja. Acórtalo un poco más.',
  caja: 'La **caja** sigue sonando cuando entra el bombo. Acorta su cola.',
  hats: 'Cada **hat** pisa al siguiente y se vuelven un soplido. Acórtalos.',
}
const FLACO = { bombo: [0.12, 'Tan corto, el **bombo** es solo un clic. Déjale algo de cuerpo.'], caja: [0.09, 'Tan corta, la **caja** se queda sin cuerpo. Dale un poco más de cola.'] }
const PEGA = { bombo: 'El **bombo** ya cabe, pero no pega. Sube su punto.', caja: 'La **caja** ya cabe, pero no pega. Sube su punto.' }
/** Lo primero que falla en un kit: { ids, pisa?, texto }, o null. */
export function fallaKit(k, bpm = BPM_MEZCLA) {
  const ids = pisan(k, bpm)
  if (ids.length === 1) return { ids, pisa: true, texto: PISA[ids[0]] }
  if (ids.length) {
    const nombres = ids.map((id) => EN_ESCENA[id].el.toLowerCase())
    return { ids, pisa: true, texto: `Todavía pisan al que sigue: **${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}**.` }
  }
  for (const id of ['bombo', 'caja']) if (k[id].cola < FLACO[id][0]) return { ids: [id], texto: FLACO[id][1] }
  for (const id of ['bombo', 'caja']) if (k[id].golpe < 0.4) return { ids: [id], texto: PEGA[id] }
  return null
}

/** ¿Se parece a la original? null, o hacia dónde falta. */
export function fallaIgual(mia, original) {
  const partes = []
  if (Math.abs(Math.log2(mia.cola / original.cola)) > 0.5) partes.push(`dura **${original.cola > mia.cola ? 'más' : 'menos'}**`)
  if (Math.abs(mia.golpe - original.golpe) > 0.22) partes.push(`pega **${original.golpe > mia.golpe ? 'más' : 'menos'}**`)
  return partes.length ? `La original ${partes.join(' y ')}.` : null
}

/** ¿Está en esta zona? { id, golpe: [de, a], cola: [de, a] }. */
export const enZonaKit = (k, z) => ['golpe', 'cola'].every((c) => !z[c] || (k[z.id][c] >= z[c][0] && k[z.id][c] <= z[c][1]))

// ---------------------------------------------------------------------------
// El beat con su kit
// ---------------------------------------------------------------------------
/** El fondo de la P4.1; el 808 entra con el bombo en los dos compases. */
const FONDO = { ...PARTES, 808: PARTES[808].map((e) => (e.inicio === 16 ? { ...e, duracion: 7 } : e.inicio === 22 ? { ...e, inicio: 23, duracion: 9 } : e)) }
/** Los golpes de un compás, con la forma de cada uno (un objeto, o una función que la da en el momento). */
const delKit = (k, id, desde) =>
  GOLPES_KIT[id].map((p) => ({ nota: NOTA_KIT[id], inicio: p + desde, velocity: FUERZA_KIT[id] * (id === 'hats' && !(p % 4) ? 0.6 : 1), inst: 'golpe', forma: k[id] }))

/**
 * El beat de la P4.1 con otra batería. Con `despues`, un compás con un kit y el siguiente con el otro (y el mismo fondo en los dos).
 *  - cual: solo estos sonidos · mapa: volúmenes, buses y reverb (theory/buses.js) · despuesMapa: el del segundo compás (con el mismo fondo, y el kit de siempre si no hay `despues`)
 */
export function loopKit(k = BIEN, { bpm = BPM_MEZCLA, cual = SEIS, despues, mapa = unMapa(), despuesMapa, vueltas = 1, etiqueta, efectos } = {}) {
  const fondo = SEIS.filter((id) => !KIT.includes(id) && cual.includes(id)).flatMap((id) => {
    if (!despues && !despuesMapa) return FONDO[id]
    const uno = FONDO[id].filter((e) => e.inicio < 16)
    return [...uno, ...uno.map((e) => ({ ...e, inicio: e.inicio + 16 }))]
  })
  const kits = [k, despues ?? k]
  const mezcla = enSitio({}, cual)
  return {
    groove: [...fondo, ...KIT.filter((id) => cual.includes(id)).flatMap((id) => kits.flatMap((x, c) => delKit(x, id, 16 * c)))],
    tiempos: 8,
    porTiempo: 4,
    metro: 4,
    bpm,
    compases: vueltas,
    mixer: aMixer(mapa, { mezcla }),
    ...(despuesMapa ? { mixerDespues: aMixer(despuesMapa, { mezcla }), cambio: 16 * segundosPaso(bpm) } : {}),
    ...(etiqueta ? { etiqueta } : {}),
    ...(efectos ? { efectos } : {}),
  }
}

/** Cuánto hay que subir el bombo para que su tono sea el La del 808 (55 Hz). */
export const EN_LA = 12 * Math.log2(55 / 48)
/** Un bombo contra una nota larga del 808. */
export const bomboY808 = (forma, etiqueta) => ({
  groove: [
    ...[0, 8].map((inicio) => ({ nota: 'kick', inicio, velocity: FUERZA_KIT.bombo, inst: 'golpe', forma: { golpe: 0.6, ...forma } })),
    { nota: 'A1', inicio: 0, duracion: 15, velocity: 0.2, inst: '808' },
  ],
  tiempos: 4,
  porTiempo: 4,
  metro: 4,
  bpm: BPM_MEZCLA,
  compases: 1,
  mixer: aMixer(unMapa(), { mezcla: enSitio({}, ['bombo', '808']) }),
  etiqueta,
})

// ---------------------------------------------------------------------------
// Solo engaña (S49): cuánto suena cada versión en seis bandas, de grave a agudo, y cuánto ocupan los demás en ese momento (0 … 100).
// ---------------------------------------------------------------------------
export const VERSIONES_SOLO = {
  bombo: [{ golpe: 0.05, cola: 0.75, cuerpo: 1.05 }, { golpe: 1, cola: 0.22, cuerpo: 0.9 }],
  caja: [{ golpe: 0.7, cola: 0.28, cuerpo: 1.1 }, { golpe: 1, cola: 0.07, cuerpo: 0.35 }],
  hats: [{ golpe: 0.9, cola: 0.42, cuerpo: 2.4 }, { golpe: 0.6, cola: 0.07, cuerpo: 0.9 }],
}
/** Medidas con Tone.Offline (docs/pruebas/bateria.mjs las vuelve a medir y avisa si ya no son estas). */
export const BANDAS_SOLO = {
  bombo: { suyas: [[100, 100, 89, 37, 34, 27], [86, 100, 94, 79, 78, 70]], otros: [100, 100, 91, 92, 78, 62] },
  caja: { suyas: [[57, 85, 84, 79, 84, 84], [40, 63, 66, 66, 75, 85]], otros: [95, 85, 85, 89, 77, 61] },
  hats: { suyas: [[0, 2, 24, 48, 71, 84], [0, 0, 7, 29, 50, 64]], otros: [100, 100, 92, 92, 79, 58] },
}

// ---------------------------------------------------------------------------
// Mezcla, nivel 7: ¿Qué le pasa a la batería?
// ---------------------------------------------------------------------------
const MALES = {
  'bombo-largo': { bombo: { golpe: 0.6, cola: 0.95 } },
  'caja-floja': { caja: { golpe: 0, cola: 0.28 } },
  'caja-flaca': { caja: { golpe: 0.7, cola: 0.28, cuerpo: 0.06 } },
  'hats-pican': { hats: { golpe: 1, cola: 0.16, cuerpo: 3 } },
  nada: {},
}
/** Cuánto del problema se oye, según la dificultad. */
const CUANTO = [1, 0.8, 0.64, 0.5, 0.4]
/** El kit con ese problema: entre el bueno y el peor (la cola y el cuerpo, por proporción). */
export function kitCon(mal, dif = 1) {
  const p = CUANTO[dif - 1]
  const entre = (a, b) => a * (b / a) ** p
  return kit(
    Object.fromEntries(
      Object.entries(MALES[mal]).map(([id, peor]) => [
        id,
        { golpe: BIEN[id].golpe + (peor.golpe - BIEN[id].golpe) * p, cola: entre(BIEN[id].cola, peor.cola), ...(peor.cuerpo ? { cuerpo: entre(1, peor.cuerpo) } : {}) },
      ]),
    ),
  )
}

// ---------------------------------------------------------------------------
// Los golpes de la Caja de ritmos (2.ª entrega): por cada fila, { golpe, cola, semis }. Lo que no se mueve no está, y suena como siempre.
// ---------------------------------------------------------------------------
/** Cómo suena cada fila si nadie la mueve: con el golpe al medio y la cola que tiene en audio/bateria.js (s, hasta −30 dB). */
export const GOLPES_CAJA = Object.fromEntries(
  Object.entries({ kick: 0.2, clap: 0.075, snare: 0.1, hat: 0.03, ohat: 0.18, tom: 0.085, cencerro: 0.11 }).map(([f, cola]) => [f, { golpe: 0.5, cola, semis: 0 }]),
)
export const SEMIS_MAX = 5
export const COLAS_CAJA = Object.fromEntries(Object.keys(GOLPES_CAJA).map((f) => [f, [0.015, f === 'hat' ? COLA_MAX.hats : COLA_MAX.bombo]]))
/** Unos golpes guardados, revisados; null si no hay ninguno movido o están rotos. */
export function limpiarGolpes(g) {
  if (!g || typeof g !== 'object') return null
  const en = (v, a, b) => Number.isFinite(v) && v >= a && v <= b
  const bien = Object.entries(GOLPES_CAJA).flatMap(([f, d]) => {
    const x = g[f]
    if (!x || !en(x.golpe, 0, 1) || !en(x.cola, ...COLAS_CAJA[f]) || !en(x.semis, -SEMIS_MAX, SEMIS_MAX)) return []
    return Object.keys(d).some((c) => x[c] !== d[c]) ? [[f, { golpe: x.golpe, cola: x.cola, semis: x.semis }]] : []
  })
  return bien.length ? Object.fromEntries(bien) : null
}
