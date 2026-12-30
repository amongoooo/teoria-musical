// ESCENAS EN EL CÍRCULO (A4.5, https://claude.ai/artifact/D4qHKDLXpFzsm81kh2G8De): hasta tres versiones de tu progresión, que se cambian mientras suena.
// Una escena guarda lo que se escribe (acordes, modo, séptimas, esperas, voces, melodía y final); el tempo y el toque son de todas. No se guarda en el dispositivo.

export const N_ESCENAS = 3
/** Una escena sin acordes ni melodía es como si no estuviera: al tocarla vuelve a empezar como copia. */
export const tieneAlgo = (e) => Boolean(e && (e.acordes.slice(0, e.n).some(Boolean) || e.melodia.some((g) => g !== null)))
/** Lo guardado, en la tonalidad `t` de ahora: si es otra que cuando se dejó, sus acordes se quedan y se ofrece llevarlos. */
export function alVolver(e, t) {
  const { de, ...x } = e
  if (de.id === t.id || x.modal) return x
  const base = x.origen ?? de
  return { ...x, origen: x.acordes.some(Boolean) && base.mayor !== t.mayor ? base : null }
}
/** El compás en el que entra la otra: el que sigue, contando con lo que dura. */
export const entraEn = (compas, n) => compas % n
