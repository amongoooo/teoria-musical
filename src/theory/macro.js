// LA MACRO Y EL ESPACIO (P3.13; propuesta aprobada: https://claude.ai/artifact/56m7L9MMSpFY8GSaGo8UNR): una perilla que mueve hasta tres
// cosas de un sonido del Sintetizador (theory/sinte.js), cada una con su 0 y su 100, y la reverb y el eco de ese sonido. Sin navegador.
//
// Un sonido lleva { macro: { valor, rieles: [{ que, de, a }] }, espacio: { reverb, eco } } (todo 0–1). Girar la macro ESCRIBE en el sonido
// (`girar`): lo que se ve en cada pestaña es siempre lo que suena.
import { delay } from './ecos.js'
import { espacio } from './espacios.js'
import { aTempo, hzDePerilla, hzEnPerilla } from './lfo.js'

export const MAX_RIELES = 3
/** Lo que dura un tiempo de las frases del Sintetizador (s): con «A tempo», el LFO y el eco se miden con él. */
export const TIEMPO_SINTE = 60 / 72

const entre = (x) => Math.max(0, Math.min(1, x))
/** El brillo, de un sonido tapado a uno abierto: cinco octavas de corte. */
const [ABAJO, OCTAVAS] = [220, 5.1]
export const corteDe = (v) => ABAJO * 2 ** (OCTAVAS * v)
export const brilloEn = (corte) => entre(Math.log2(corte / ABAJO) / OCTAVAS)

/** Lo que una macro puede mover: su nombre, qué hay en cada orilla, dónde está (0–1) y cómo queda el sonido con otro valor. `corto` = como se llama en el Sintetizador, donde «Espacio» son la reverb y el eco. */
export const DESTINOS = {
  brillo: { nombre: 'Brillo', lados: ['Oscuro', 'Claro'], en: (s) => brilloEn(s.filtro.corte), pone: (s, v) => ({ ...s, filtro: { ...s.filtro, corte: corteDe(v) } }) },
  reverb: { nombre: 'Espacio', corto: 'Reverb', lados: ['Cerca', 'Lejos'], en: (s) => s.espacio.reverb, pone: (s, v) => ({ ...s, espacio: { ...s.espacio, reverb: v } }) },
  sucio: { nombre: 'Suciedad', lados: ['Limpio', 'Sucio'], en: (s) => s.toque.sucio, pone: (s, v) => ({ ...s, toque: { ...s.toque, sucio: v } }) },
  eco: { nombre: 'Eco', lados: ['Nada', 'Mucho'], en: (s) => s.espacio.eco, pone: (s, v) => ({ ...s, espacio: { ...s.espacio, eco: v } }) },
  pico: { nombre: 'Pico', lados: ['Liso', 'Silba'], en: (s) => s.filtro.reso, pone: (s, v) => ({ ...s, filtro: { ...s.filtro, reso: v } }) },
  vueltas: {
    nombre: 'Velocidad',
    lados: ['Lento', 'Rápido'],
    en: (s) => hzEnPerilla(s.lfo.hz),
    pone: (s, v) => ({ ...s, lfo: { ...s.lfo, hz: s.lfo.aTempo ? aTempo(hzDePerilla(v), TIEMPO_SINTE) : hzDePerilla(v) } }),
  },
}
export const SIN_MACRO = { valor: 0.5, rieles: [] }
export const SECO = { reverb: 0, eco: 0 }

/** Dónde queda un riel con la perilla en `valor`. */
export const enRiel = ({ de, a }, valor) => de + (a - de) * valor
/** El sonido con su macro en `valor`. */
export const girar = (s, valor) => s.macro.rieles.reduce((x, r) => DESTINOS[r.que].pone(x, enRiel(r, valor)), { ...s, macro: { ...s.macro, valor } })
/** El sonido con otros rieles, y la perilla donde estaba. */
export const conRieles = (s, rieles) => girar({ ...s, macro: { ...s.macro, rieles } }, s.macro.valor)
/** Un riel nuevo: en 0, el sonido como está ahora; en 100, la orilla más lejana. */
export function nuevoRiel(s, que) {
  const de = DESTINOS[que].en(s)
  return { que, de, a: de < 0.5 ? 1 : 0 }
}
/** El sonido con un riel más. El primero deja la perilla en 0: nada cambia hasta que la giras. */
export const sumarRiel = (s, que) => conRieles(s.macro.rieles.length ? s : { ...s, macro: { ...s.macro, valor: 0 } }, [...s.macro.rieles, nuevoRiel(s, que)])

/** Con todo arriba, todavía se entiende la nota. */
const TOPE = { reverb: 0.62, eco: 0.5 }
/** Los efectos de su espacio (audio/efectos.js), primero el eco. `tiempo` = lo que dura un tiempo (s). */
export const efectosDe = ({ reverb, eco }, tiempo = TIEMPO_SINTE) => [
  delay(tiempo * 0.75, { feedback: 0.42, corteAgudos: 4500, mezcla: eco * TOPE.eco }),
  espacio('hall', { decay: 2.4, corteGraves: 220, corteAgudos: 9000, mezcla: reverb * TOPE.reverb }),
]
export const conEspacio = (e) => Boolean(e && (e.reverb > 0.005 || e.eco > 0.005))

/** Un `espacio` y una `macro` leídos del dispositivo. Los sonidos guardados antes de la P3.13 no los traen: secos y sin macro. */
const numero = (x, si) => (Number.isFinite(x) ? entre(x) : si)
export const limpiarEspacio = (e) => ({ reverb: numero(e?.reverb, 0), eco: numero(e?.eco, 0) })
export function limpiarMacro(m) {
  const rieles = (Array.isArray(m?.rieles) ? m.rieles : [])
    .filter((r, i, l) => Object.hasOwn(DESTINOS, r?.que) && l.findIndex((x) => x?.que === r.que) === i)
    .slice(0, MAX_RIELES)
  return { valor: numero(m?.valor, 0.5), rieles: rieles.map(({ que, de, a }) => ({ que, de: numero(de, 0), a: numero(a, 1) })) }
}
