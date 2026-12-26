// EL ESCENARIO (P4.1 «Balance y paneo»; propuesta aprobada: https://claude.ai/artifact/RVqWqnVci1yVYwmpNCeJi7): una mezcla
// es un lugar para cada sonido. `mezcla` = { canal: [x, y] }:
//  - x: de lado a lado (−1 izquierda … 1 derecha) = el paneo
//  - y: qué tan cerca (0 al fondo … 1 encima de ti) = el volumen; de punta a punta, 30 dB
//  - un tercer número, si lo hay (0 … 1): qué tan estirado está = el ancho (P4.5, solo en la Caja de ritmos)
// Cada sonido suena a su volumen justo cuando está en su `sitio` (los del loop salen ya calibrados). Las cuentas, sin
// navegador: las toca audio/canales.js (`ponerMezcla`) y las dibuja components/Escenario.jsx.
import { SONIDO_MEZCLA } from './frecuencias.js'

const S = SONIDO_MEZCLA
/** Los sonidos: dónde están en su sitio, cómo se nombran en una frase y sus terminaciones. */
export const EN_ESCENA = {
  bombo: { nombre: 'Bombo', color: S.bombo.color, sitio: [0, 0.88], el: 'El bombo', lo: 'lo' },
  melodia: { nombre: 'Melodía', color: S.melodia.color, sitio: [0, 0.7], el: 'La melodía', lo: 'la' },
  caja: { nombre: 'Caja', color: S.caja.color, sitio: [0, 0.52], el: 'La caja', lo: 'la' },
  808: { nombre: '808', color: S[808].color, sitio: [0, 0.34], el: 'El 808', lo: 'lo' },
  acordes: { nombre: 'Acordes', color: S.acordes.color, sitio: [0.7, 0.45], el: 'Los acordes', lo: 'los', son: true },
  hats: { nombre: 'Hats', color: S.hats.color, sitio: [-0.75, 0.42], el: 'Los hats', lo: 'los', son: true },
  // Solo en la Caja de ritmos.
  perc: { nombre: 'Percusión', color: '#7d8b2e', sitio: [0, 0.2], el: 'La percusión', lo: 'la' },
  // La voz y las que la acompañan (P4.4), y tu voz en la Caja de ritmos.
  voz: { nombre: 'Voz', color: S.voz.color, sitio: [0, 0.7], el: 'La voz', lo: 'la' },
  dobleA: { nombre: 'Doble', color: '#a0589f', sitio: [-0.7, 0.42], el: 'El doble', lo: 'lo' },
  dobleB: { nombre: 'Doble', color: '#a0589f', sitio: [0.7, 0.42], el: 'El otro doble', lo: 'lo' },
  adlibs: { nombre: 'Adlibs', color: '#2f8ac2', sitio: [0.45, 0.25], el: 'Los adlibs', lo: 'los', son: true },
}
/** Los seis de la lección, del más importante al que menos (el orden en que entran en «De uno en uno»). */
export const SEIS = ['bombo', '808', 'caja', 'melodia', 'acordes', 'hats']
/** Los sonidos en su sitio, con lo que se quiera cambiar. */
export const enSitio = (cambios = {}, ids = SEIS) => ({ ...Object.fromEntries(ids.map((id) => [id, EN_ESCENA[id].sitio])), ...cambios })

export const RANGO_DB = 30
/** Lo que diría el fader: −24 dB al fondo, +6 encima de ti. */
export const faderDe = (y) => RANGO_DB * y - 24
/** Cuánto se salió de su sitio, en dB (lo que cambia su volumen). */
export const fuera = (m, id) => RANGO_DB * (m[id][1] - EN_ESCENA[id].sitio[1])

const signo = (v) => (v < -0.5 ? '−' : v > 0.5 ? '+' : '')
export const textoLado = (x) => (Math.abs(x) < 0.05 ? 'centro' : `${Math.round(Math.abs(x) * 100)} % ${x < 0 ? 'izquierda' : 'derecha'}`)
/** «50 % derecha, −10 dB». */
export const textoLugar = ([x, y, w]) => `${textoLado(x)}, ${signo(faderDe(y))}${Math.abs(Math.round(faderDe(y)))} dB${w ? `, ${Math.round(w * 100)} % de ancho` : ''}`

/** El bombo se queda en su centro: los demás se estiran. */
export const seEstira = (id) => id !== 'bombo'
/** Lo que de verdad se abre: pegado a un lado hay menos lugar. */
export const anchoEn = ([x, , w = 0]) => w * (1 - 0.6 * Math.abs(x))

/** Lo que baja toda la mezcla (dB): el lugar para lo que se acerca. */
const AIRE = -5

/**
 * Lo que hace cada canal: { canal: { db, lado } }. Los que no están en la mezcla (o en `mudos`), en silencio.
 *  - ids: los canales de los que habla · aire: lo que baja toda la mezcla
 *  - bajito: todo casi en silencio · bocina: en una sola bocina (los lados se juntan y lo que estaba abierto pierde hasta 3 dB)
 */
export function aCanales(m, { bajito = false, bocina = false, ids = SEIS, aire = AIRE } = {}) {
  return Object.fromEntries(
    ids.map((id) => {
      if (!m[id]) return [id, { db: -90, lado: 0 }]
      const [x] = m[id]
      const a = ((x + 1) * Math.PI) / 4
      const junta = bocina ? 20 * Math.log10((Math.cos(a) + Math.sin(a)) / Math.SQRT2) : 0
      return [id, { db: fuera(m, id) + junta + aire - (bajito ? 18 : 0), lado: bocina ? 0 : x, ...(m[id][2] && !bocina && seEstira(id) ? { ancho: anchoEn(m[id]) } : {}) }]
    }),
  )
}

/** Cuánto pesa cada lado: [izquierda, derecha] (volumen × qué tan lejos del centro). */
export function pesos(m) {
  const p = [0, 0]
  for (const id of Object.keys(m)) p[m[id][0] < 0 ? 0 : 1] += 10 ** (fuera(m, id) / 20) * Math.abs(m[id][0])
  return p
}
/** Hacia dónde se ladea: −1, 1, o 0 si está pareja. */
export function ladeada(m) {
  const [i, d] = pesos(m)
  return Math.abs(i - d) > 0.35 ? (i > d ? -1 : 1) : 0
}

const CERCA = 6
const LEJOS = -7
const GRAVES = ['bombo', '808']

/**
 * Lo primero que falla en una mezcla: { que, ids, texto }, o null si todo se oye y nada estorba (no hay una sola respuesta
 * buena). `abrir`: además tiene que haber algo a cada lado. `entrando`: faltan sonidos, así que no se mira si se ladea.
 */
export function falla(m, { abrir = false, entrando = false } = {}) {
  const ids = Object.keys(m)
  const peor = (l, s) => l.sort((a, b) => s * (fuera(m, a) - fuera(m, b)))[0]
  const tapa = peor(ids.filter((id) => fuera(m, id) > CERCA), -1)
  const e = (id) => EN_ESCENA[id]
  if (tapa) return { que: 'tapa', ids: [tapa], texto: `**${e(tapa).el}** ${e(tapa).son ? 'tapan' : 'tapa'} a los demás. Aléja${e(tapa).lo} un poco.` }
  const pierde = peor(ids.filter((id) => fuera(m, id) < LEJOS), 1)
  if (pierde) return { que: 'pierde', ids: [pierde], texto: `**${e(pierde).el}** casi no se ${e(pierde).son ? 'oyen' : 'oye'}. Tráe${e(pierde).lo} hacia ti.` }
  const grave = GRAVES.find((id) => m[id] && Math.abs(m[id][0]) > 0.18)
  if (grave) return { que: 'grave', ids: [grave], texto: `**${e(grave).el}** está de lado. Los graves sostienen todo: suelen ir en el **centro**.` }
  if (abrir && !(ids.some((id) => m[id][0] < -0.28) && ids.some((id) => m[id][0] > 0.28))) {
    const lados = ids.filter((id) => ['acordes', 'hats', 'perc'].includes(id))
    return { que: 'junta', ids: lados, texto: 'Sigue amontonada en medio. **Abre** algo a cada lado, como los acordes y los hats.' }
  }
  const l = entrando ? 0 : ladeada(m)
  if (l) return { que: 'lado', ids: ids.filter((id) => m[id][0] * l > 0.2), texto: `Pesa más del lado **${l < 0 ? 'izquierdo' : 'derecho'}**. Pasa algo al otro lado o acércalo al centro.` }
  return null
}

/** ¿Quedó donde sonaba? null, o hacia dónde falta. */
export function lejosDe([x, y], [mx, my]) {
  const partes = []
  if (Math.abs(x - mx) > 0.24) partes.push(`más a la **${mx < x ? 'izquierda' : 'derecha'}**`)
  if (Math.abs(y - my) > 0.14) partes.push(my > y ? 'más **cerca de ti**' : 'más **al fondo**')
  return partes.length ? `El original está ${partes.join(' y ')}.` : null
}

// ---------------------------------------------------------------------------
// La Caja de ritmos: sus filas en el escenario (las que comparten canal van juntas).
// ---------------------------------------------------------------------------
const FILAS_DE = { bombo: ['kick'], caja: ['clap', 'snare'], hats: ['hat', 'ohat'], perc: ['tom', 'cencerro'] }
export const CANALES_CAJA = Object.keys(FILAS_DE)
/** El canal de cada fila: { kick: 'bombo', … }. */
export const CANAL_DE = Object.fromEntries(Object.entries(FILAS_DE).flatMap(([canal, filas]) => filas.map((f) => [f, canal])))
/** Todos en medio, cada uno a su distancia: así suena la Caja sin mezcla. */
export const MEZCLA_CAJA = Object.fromEntries(CANALES_CAJA.map((id) => [id, [0, EN_ESCENA[id].sitio[1]]]))
/** Los pasos en que suena cada canal de un patrón: { bombo: [0, 7] }; solo los que tienen golpes. */
export const golpesCaja = (patron, mudas = []) =>
  Object.fromEntries(
    CANALES_CAJA.map((id) => [id, FILAS_DE[id].filter((f) => !mudas.includes(f)).flatMap((f) => patron[f] ?? [])]).filter(([, l]) => l.length),
  )
/** Lo que hace cada canal de la Caja. Sin aire: al mover el primero, los demás no cambian. */
export const canalesCaja = (m) => aCanales(m, { ids: [...CANALES_CAJA, 'voz'], aire: 0 })
/** Una mezcla guardada, revisada; null si no hay o está rota. */
export function limpiarMezcla(m) {
  const bien = (p) => Array.isArray(p) && (p.length === 2 || p.length === 3) && p.every(Number.isFinite) && Math.abs(p[0]) <= 1 && p[1] >= 0 && p[1] <= 1 && (p.length < 3 || (p[2] >= 0 && p[2] <= 1))
  if (!m || typeof m !== 'object') return null
  return { ...Object.fromEntries(CANALES_CAJA.map((id) => [id, bien(m[id]) ? m[id] : MEZCLA_CAJA[id]])), ...(bien(m.voz) ? { voz: m.voz } : {}) }
}

// ---------------------------------------------------------------------------
// El beat de la mezcla: sin piano (el sampler cambia de volumen según cargue), para que el balance sea siempre el mismo.
// ---------------------------------------------------------------------------
const golpes = (nota, pasos, velocity) => pasos.map((inicio) => ({ nota, inicio, velocity }))
const HATS = Array.from({ length: 16 }, (_, i) => 2 * i)
const TOQUES = [0, 3, 6, 10]
const ACORDE = { forma: 'sierra', canal: 'acordes', filtro: { corte: 1500, sigue: 0.3 }, env: { a: 0.004, d: 0.7, s: 0.15, r: 0.12 } }
const LEAD = { forma: 'sierra', canal: 'melodia', filtro: { corte: 4200 }, env: { a: 0.01, d: 0.25, s: 0.6, r: 0.12 } }
const LINEA = [['E5', 0, 3], ['C5', 3, 3], ['D5', 6, 2], ['E5', 8, 4], ['G5', 12, 4], ['A5', 16, 3], ['G5', 19, 3], ['E5', 22, 2], ['D5', 24, 3], ['C5', 27, 5]]
/** Las fuerzas: medidas con Tone.Offline para que cada uno quede a su volumen en su sitio (docs/pruebas/mezcla.mjs). */
const FUERZA = { bombo: 0.6, caja: 0.7, hats: 0.55, 808: 0.24, acordes: 0.4, melodia: 0.5 }
export const PARTES = {
  bombo: golpes('kick', [0, 7, 10, 16, 22, 26], FUERZA.bombo),
  caja: golpes('snare', [4, 12, 20, 28], FUERZA.caja),
  hats: HATS.map((inicio) => ({ nota: 'hat', inicio, velocity: FUERZA.hats * (inicio % 4 ? 1 : 0.6) })),
  808: [['A1', 0, 7], ['A1', 7, 9], ['F1', 16, 6], ['F1', 22, 10]].map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: FUERZA[808], inst: '808' })),
  acordes: [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4']].flatMap((nota, c) => TOQUES.map((p) => ({ nota, inicio: 16 * c + p, duracion: 2, velocity: FUERZA.acordes, inst: 'onda', onda: ACORDE }))),
  melodia: LINEA.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: FUERZA.melodia, inst: 'onda', onda: LEAD })),
}
/** Los pasos (de 32) en que suena cada uno: lo que late en el escenario. */
export const GOLPES = Object.fromEntries(Object.entries(PARTES).map(([id, l]) => [id, l.map((e) => e.inicio)]))
export const BPM_MEZCLA = 92
export const PASOS_MEZCLA = 32
/** Lo que dura un compás (s). */
export const COMPAS_MEZCLA = (4 * 60) / BPM_MEZCLA

/**
 * El beat con su mezcla. Con `despues`, un compás con la mezcla y el siguiente con la otra (la práctica Mezcla).
 * `vueltas` = de dos compases. `bajito`, `bocina`: ver `aCanales`.
 */
export function loopMezcla(m = enSitio(), { despues, vueltas = 1, etiqueta, ...como } = {}) {
  const corto = despues !== undefined
  // Los que no están en la mezcla no se mandan: tampoco se ven sus golpes.
  const todos = Object.entries(PARTES).flatMap(([id, l]) => (m[id] ? l : []))
  return {
    groove: corto ? todos.filter((e) => e.inicio < 16) : todos,
    tiempos: corto ? 4 : 8,
    porTiempo: 4,
    metro: 4,
    bpm: BPM_MEZCLA,
    compases: corto ? 2 : vueltas,
    mezcla: aCanales(m, como),
    ...(corto ? { mezclaDespues: aCanales(despues, como), cambio: COMPAS_MEZCLA } : {}),
    ...(etiqueta ? { etiqueta } : {}),
  }
}
