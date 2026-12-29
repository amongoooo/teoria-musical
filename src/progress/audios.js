// Los audios de la Cortadora (los que abres o grabas) y tu voz y tu referencia en la Caja de ritmos, en IndexedDB: solo en este dispositivo, no se suben a ningún lado. En 16 bits: 20 s
// ocupan 1,7 MB. Sin almacenamiento (modo privado) todo sigue sonando y se pierde al salir.
const BASE = 'teoria-musical-audios'
const CAJON = 'audios'

let base = null
const abrir = () =>
  (base ??= new Promise((bien, mal) => {
    const r = indexedDB.open(BASE, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(CAJON)
    r.onsuccess = () => bien(r.result)
    r.onerror = () => mal(r.error)
  }).catch((e) => {
    base = null
    throw e
  }))
async function hacer(modo, que) {
  const t = (await abrir()).transaction(CAJON, modo)
  const r = que(t.objectStore(CAJON))
  return new Promise((bien, mal) => {
    t.oncomplete = () => bien(r.result)
    t.onerror = t.onabort = () => mal(t.error)
  })
}

/** ¿Se guardó? */
export async function guardarAudio(id, muestras) {
  try {
    await hacer('readwrite', (c) => c.put(Int16Array.from(muestras, (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)), id))
    return true
  } catch {
    return false
  }
}
/** Las muestras, o null si ya no está. */
export async function leerAudio(id) {
  try {
    const d = await hacer('readonly', (c) => c.get(id))
    return d ? Float32Array.from(d, (x) => x / 32767) : null
  } catch {
    return null
  }
}
/** Donde guarda la Caja de ritmos tu voz (P4.4). */
export const VOZ_CAJA = 'caja-voz'
/** Y tu referencia (P4.6). */
export const CAJA_REF = 'caja-referencia'
/** Uno nuevo de la Caja: cada toma y cada referencia lleva el suyo, para que cada canción tenga las suyas (P5.5). */
export const nuevoAudio = (que) => `${que}-${Date.now().toString(36)}`
/** Borra los que ya no usa ningún corte o, con `deCaja`, ninguna canción de la Caja. */
export async function limpiarAudios(usados, deCaja = false) {
  try {
    const todos = await hacer('readonly', (c) => c.getAllKeys())
    const sobran = todos.filter((id) => id.startsWith('caja-') === deCaja && !usados.includes(id))
    if (sobran.length) await hacer('readwrite', (c) => sobran.map((id) => c.delete(id))[0])
  } catch {
    // Sin almacenamiento no hay nada que limpiar.
  }
}
/** Borra uno. */
export const borrarAudio = (id) => hacer('readwrite', (c) => c.delete(id)).catch(() => {})
