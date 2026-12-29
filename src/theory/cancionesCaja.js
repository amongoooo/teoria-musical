// «TUS CANCIONES» EN LA CAJA DE RITMOS (P5.5): hasta seis, cada una con todo lo suyo, y las NOTAS que marcas mientras suena. La de ahora es la de siempre
// (`teoria-musical:caja:v1`), con `id` y `nombre` si está guardada; lo que le cambias se guarda solo. Sin dependencias del navegador.
import { compases } from './cancionCaja.js'
import { CAUSAS } from './proyecto.js'
import { BREAKS, FILAS_CAJA, GENEROS, PATRONES, normalizar } from './rack.js'

export const MAX_CANCIONES = 6
export const MAX_NOTAS = 12
export const LARGO_NOMBRE = 20
export const LARGO_NOTA = 60
/** Dos toques más cerca que esto (compases) son la misma nota. */
const JUNTAS = 0.25

/** Las canciones con la de ahora al día (si está guardada). */
export const con = (mias, actual) => (!actual?.id ? mias : mias.some((m) => m.id === actual.id) ? mias.map((m) => (m.id === actual.id ? actual : m)) : [...mias, actual])

/** El primer nombre que no se usa: «Canción 1», «Noche 2». */
export function nombreLibre(mias, base) {
  const usado = (n) => mias.some((m) => m.nombre === n)
  if (base && !usado(base)) return base
  const raiz = (base ?? 'Canción').replace(/ \d+$/, '').slice(0, LARGO_NOMBRE - 3)
  let n = base ? 2 : 1
  while (usado(`${raiz} ${n}`)) n++
  return `${raiz} ${n}`
}

const igual = (a, b) => JSON.stringify(normalizar(a, FILAS_CAJA)) === JSON.stringify(normalizar(b, FILAS_CAJA))
const DE_LA_APP = [{}, PATRONES.boomBap, ...Object.values(GENEROS).map((g) => g.patron), ...Object.values(BREAKS).map((b) => b.patron)]
/** ¿Ya hiciste algo aquí? Un ritmo de la app sin tocar no se guarda solo. */
export const esSuya = (d) => Boolean(d.partes || d.voz || d.referencia || d.notas || d.mezcla || d.bus || d.golpes || d.master || d.caracter) || !DE_LA_APP.some((p) => igual(d.patron, p))

/** Una canción vacía. */
export const vacia = (bpm = 90) => ({ id: null, nombre: null, patron: normalizar({}, FILAS_CAJA), bpm, swing: 0, mezcla: null, bus: null, golpes: null, voz: null, referencia: null, referenciaAudio: null, master: null, partes: null, caracter: null, notas: null })

/** Los audios que usan estas canciones (dos copias pueden usar el mismo). `deFabrica` = [voz, referencia]: los de antes de haber varias. */
export const audiosDe = (canciones, [voz, referencia]) => [...new Set(canciones.flatMap((c) => [...(c.voz ? [c.voz.audio ?? voz] : []), ...(c.referencia ? [c.referenciaAudio ?? referencia] : [])]))]

// ——— Las notas: { en: compás (con decimales; así siguen en su lugar con otro tempo), causa?, texto?, lista? }, en orden y sin dos en el mismo lugar.
/** Marcar un momento: { notas, en: la que queda abierta }. */
export function marcar(notas, compas) {
  const antes = notas ?? []
  const en = Math.round(Math.max(0, compas) * 100) / 100
  const ya = antes.find((n) => Math.abs(n.en - en) < JUNTAS)
  if (ya) return { notas: antes, en: ya.en }
  if (antes.length >= MAX_NOTAS) return { notas: antes, en: null }
  return { notas: [...antes, { en }].sort((a, b) => a.en - b.en), en }
}
export const cambiarNota = (notas, en, cambio) => notas.map((n) => (n.en === en ? { ...n, ...cambio } : n))
export function quitarNota(notas, en) {
  const quedan = notas.filter((n) => n.en !== en)
  return quedan.length ? quedan : null
}
/** Dónde cae en tu mapa de ahora (compases): si lo acortaste, al final. */
export const caeEn = (nota, partes) => Math.min(nota.en, compases(partes) - 0.01)
/** El compás desde el que se oye: el de antes. */
export const desdeNota = (nota, partes) => Math.max(0, Math.floor(caeEn(nota, partes)) - 1)

/** Lo guardado, revisado; null = ninguna. */
export function limpiarNotas(x) {
  if (!Array.isArray(x)) return null
  const r = x
    .filter((n) => Number.isFinite(n?.en) && n.en >= 0)
    .map(({ en, causa, texto, lista }) => ({ en, ...(CAUSAS.some((c) => c.id === causa) ? { causa } : {}), ...(typeof texto === 'string' && texto ? { texto: texto.slice(0, LARGO_NOTA) } : {}), ...(lista ? { lista: true } : {}) }))
    .sort((a, b) => a.en - b.en)
    .filter((n, i, l) => !i || n.en !== l[i - 1].en)
    .slice(0, MAX_NOTAS)
  return r.length ? r : null
}
