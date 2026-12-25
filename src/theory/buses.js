// EL MAPA (P4.2 «Buses y envíos»; propuesta aprobada: https://claude.ai/artifact/2SQ9ecR3eNy8i99o3E9D4o): por dónde viaja cada sonido hasta
// el Máster. Un mapa = {
//   sale: { bombo: ['bateria'] },     a dónde va cada uno: 'master', 'bateria' o 'musica' (con dos, suena dos veces)
//   sube: { bombo: 7 },               lo que mueve su propio fader (dB)
//   buses: { bateria: 0, musica: 0 }, los faders de los buses (dB; −40 = nada)
//   manda: { caja: 0.5 },             la copia que va a la reverb · antes: true = sale antes del fader
//   cuarto: 'master',                 a dónde regresa la reverb (sin él, no hay)
//   eco: { manda, a, alCuarto },      un eco por envío, y cuánto de él va también a la reverb
// }. Las cuentas, sin navegador: las toca audio/mixer.js y las dibuja components/Mapa.jsx.
import { delay } from './ecos.js'
import { espacio } from './espacios.js'
import { BPM_MEZCLA, EN_ESCENA, SEIS, aCanales, enSitio, loopMezcla } from './mezcla.js'

export const BATERIA = ['bombo', 'caja', 'hats']
export const MUSICA = ['acordes', 'melodia']
/** De izquierda a derecha en el mapa. */
export const ORDEN_MAPA = [...BATERIA, '808', ...MUSICA]
export const BUSES_MAPA = ['bateria', 'musica']
export const NOMBRE_DESTINO = { bateria: 'Batería', musica: 'Música', master: 'Máster', cuarto: 'Reverb', eco: 'Eco' }
/** El fondo de un fader: nada. */
export const NADA = -40
export const FADER_MAX = 6
export const textoFader = (db) => (db <= NADA ? 'Nada' : `${db > 0 ? '+' : db < 0 ? '−' : ''}${Math.abs(Math.round(db))} dB`)

/** Todos derecho al Máster. */
export const DIRECTO = Object.fromEntries(SEIS.map((id) => [id, ['master']]))
/** Cada uno con su grupo; el 808, solo. */
export const EN_GRUPOS = { ...DIRECTO, ...Object.fromEntries(BATERIA.map((id) => [id, ['bateria']])), ...Object.fromEntries(MUSICA.map((id) => [id, ['musica']])) }
export const mapa = (cambios = {}) => ({ sale: EN_GRUPOS, buses: { bateria: 0, musica: 0 }, ...cambios })

/** El cuarto de la lección: un hall que se oye cuando se queda solo. */
export const CUARTO = espacio('hall', { decay: 1.9, corteGraves: 250, corteAgudos: 9000 })
const ECO = delay('puntillo', { tiempo: (3 * 15) / BPM_MEZCLA, feedback: 0.45 })

/** Lo que pide audio/mixer.js. `mezcla` = el lugar de cada sonido (P4.1); `lugar` = otra reverb; `aire`, el de `aCanales`. */
export function aMixer(m, { mezcla = enSitio(), lugar = CUARTO, ...como } = {}) {
  const base = aCanales(mezcla, como)
  const canales = Object.fromEntries(Object.entries(base).map(([id, c]) => [id, { ...c, db: (m.sube?.[id] ?? 0) <= NADA ? -90 : c.db + (m.sube?.[id] ?? 0), a: m.sale[id] }]))
  // Antes del fader, la copia no sabe del volumen de su canal: se le da el que tenía en su sitio, para que las dos empiecen igual.
  const envios = Object.fromEntries(Object.entries(m.manda ?? {}).map(([id, v]) => [id, m.antes ? v * 10 ** (base[id].db / 20) : v]))
  return {
    canales,
    buses: { ...m.buses },
    ...(m.cuarto ? { cuarto: { efecto: lugar, envios, antes: Boolean(m.antes), a: m.cuarto } } : {}),
    ...(m.eco ? { eco: { efecto: ECO, envios: { ...m.eco.manda }, a: m.eco.a, alCuarto: m.eco.alCuarto ?? 0 } } : {}),
  }
}

/**
 * El beat por un mapa. Con `despues`, un compás así y el siguiente con el otro mapa. `cual` = solo estos sonidos; `corta` = el
 * beat suena un compás y se calla (queda lo que flote).
 */
export function loopMapa(m = mapa(), { despues, cual, corta = false, vueltas, etiqueta, efectos, ...como } = {}) {
  const sitio = cual ? enSitio({}, cual) : enSitio()
  const loop = loopMezcla(sitio, { vueltas, etiqueta, ...(despues ? { despues: sitio } : {}) })
  const conMezcla = { mezcla: sitio, ...como }
  // El volumen y el lado los pone el Mixer.
  delete loop.mezcla
  delete loop.mezclaDespues
  return {
    ...loop,
    ...(corta ? { groove: loop.groove.filter((e) => e.inicio < 16), tiempos: 4, compases: 1 } : {}),
    ...(efectos ? { efectos } : {}),
    mixer: aMixer(m, conMezcla),
    ...(despues ? { mixerDespues: aMixer(despues, conMezcla) } : {}),
  }
}

const e = (id) => EN_ESCENA[id]
const lista = (ids) => {
  const l = ids.map((id) => e(id).el.toLowerCase())
  return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`
}
const varios = (ids) => ids.length > 1 || Boolean(e(ids[0]).son)
const delBus = (b) => (b === 'master' ? 'el **Máster**' : `el bus de **${NOMBRE_DESTINO[b].toLowerCase()}**`)
/** «a el bus» → «al bus». */
const al = (b) => delBus(b).replace(/^el/, 'al')

/**
 * Lo primero que falla contra `meta` = { sale, cuarto?, faders: { bateria: [de, a] } }: { ids, texto }, o null. `textos` cambia lo que
 * dice un fader: { bateria: [si falta bajar, si se pasó] }.
 */
export function fallaMapa(m, { meta, textos = {} }) {
  const ids = Object.keys(meta.sale)
  const doble = ids.filter((id) => m.sale[id].length > 1)
  if (doble.length) return { ids: doble, texto: `**${e(doble[0]).el}** ${varios(doble) ? 'tienen' : 'tiene'} **dos cables**: llega${varios(doble) ? 'n' : ''} por el bus y también directo.` }
  for (const bus of BUSES_MAPA) {
    const faltan = ids.filter((id) => meta.sale[id][0] === bus && m.sale[id][0] !== bus)
    if (faltan.length) return { ids: faltan, texto: `Falta${varios(faltan) ? 'n' : ''} **${lista(faltan)}** en ${delBus(bus)}.` }
    const sobran = ids.filter((id) => m.sale[id][0] === bus && meta.sale[id][0] !== bus)
    if (sobran.length) return { ids: sobran, texto: `Al mover ${delBus(bus)}, también se mueve${varios(sobran) ? 'n' : ''} **${lista(sobran)}**.` }
  }
  if (meta.cuarto && m.cuarto !== meta.cuarto) return { ids: ['cuarto'], texto: `La reverb llega por **${m.cuarto === 'master' ? 'su lado' : 'otro bus'}**. Mándala ${al(meta.cuarto)}.` }
  for (const [bus, [de, a]] of Object.entries(meta.faders ?? {})) {
    const db = m.buses[bus]
    const [falta, pasa] = textos[bus] ?? ['Quedó muy fuerte. Regresa su fader cerca de **0 dB**.', 'Quedó muy abajo. Regresa su fader cerca de **0 dB**.']
    if (db > a) return { ids: [bus], texto: falta }
    if (db < de) return { ids: [bus], texto: pasa }
  }
  return null
}

const CALLADO = -20
/** Lo que se pone en oro en «Tu mapa», sin detener a nadie: { ids, texto } o null. */
export function avisoMapa(m) {
  const muda = BUSES_MAPA.find((b) => m.buses[b] < CALLADO && ORDEN_MAPA.some((id) => m.sale[id].includes(b)))
  if (muda) return { ids: [muda], texto: `${muda === 'bateria' ? 'La batería' : 'La música'} casi no se oye. Sube su fader.` }
  const mandan = Object.keys(m.manda ?? {}).filter((id) => m.manda[id] > 0)
  if (!m.cuarto || !mandan.length) return null
  const de = [...new Set(mandan.map((id) => m.sale[id][0]))]
  if (m.cuarto === 'master' && de.length === 1 && de[0] !== 'master') return { ids: ['cuarto'], texto: `Si apagas ${delBus(de[0])}, su reverb se queda **sola**.` }
  const ajenos = mandan.filter((id) => m.cuarto !== 'master' && m.sale[id][0] !== m.cuarto)
  if (ajenos.length) return { ids: ['cuarto'], texto: `Si apagas ${delBus(m.cuarto)}, se va también la reverb de **${lista(ajenos)}**.` }
  return null
}

/** ¿Está en esta zona? { bateria: [de, a], musica: [de, a], alCuarto: true | false }. */
export const enZonaMapa = (m, z) =>
  BUSES_MAPA.every((b) => !z[b] || (m.buses[b] >= z[b][0] && m.buses[b] <= z[b][1])) && (z.alCuarto === undefined || z.alCuarto === Boolean(m.eco?.alCuarto))
