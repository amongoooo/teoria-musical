// UNA PAREJA DE LA FM (P3.8): sus barras, su energía y su dibujo. Aparte de theory/fm.js (que la reexporta) para que también la usen
// capas.js y filtro.js: en el Sintetizador, cada onda puede ser una pareja.

/** Hasta dónde llega β con la cantidad en 1. */
export const HONDO_FM = 6
/** Las que se pueden elegir en S31. */
export const PROPORCIONES = [1, 1.4, 2, 3, 3.5, 4, 5, 7]
/** Y en el Sintetizador. */
export const PROPORCIONES_SINTE = [0.5, 1, 1.4, 2, 3, 3.5, 4, 5, 7, 9, 11, 14]
export const entera = (r) => Number.isInteger(r)
export const veces = (r) => `×${r}`
export const comoSuena = (r) => ({ 0.5: 'grave', 1: 'llena', 2: 'hueca', 14: 'vidrio' })[r] ?? (entera(r) ? 'nota' : 'metal')

export const entre = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))

/** Bessel J0…Jm de `b`: cuánto suena cada barra de los lados. */
function bessel(b, m) {
  const N = 64
  return Array.from({ length: m + 1 }, (_, k) => {
    let s = 0
    for (let i = 0; i < N; i++) {
      const x = (2 * Math.PI * i) / N
      s += Math.cos(k * x - b * Math.sin(x))
    }
    return s / N
  })
}
const lineas = new Map()
/** Las barras de una pareja con su signo: [[veces la nota, amplitud de su seno]…]. Las que caen bajo cero rebotan y se suman a las de arriba. */
export function lineasFm(r, cant) {
  const clave = `${r} ${cant}`
  let lista = lineas.get(clave)
  if (lista) return lista
  const b = entre(cant) * HONDO_FM
  const m = Math.ceil(b) + 7
  const J = bessel(b, m)
  const suma = new Map()
  for (let k = -m; k <= m; k++) {
    let f = 1 + k * r
    let a = J[Math.abs(k)] * (k < 0 && k % 2 ? -1 : 1)
    if (f < 0) [f, a] = [-f, -a]
    f = Math.round(f * 1000) / 1000
    if (f) suma.set(f, (suma.get(f) ?? 0) + a)
  }
  lista = [...suma].sort((p, q) => p[0] - q[0])
  if (lineas.size > 200) lineas.delete(lineas.keys().next().value)
  lineas.set(clave, lista)
  return lista
}
/** Lo mismo sin el signo: lo que se dibuja. */
export const barrasFm = (r, cant) => lineasFm(r, cant).map(([f, a]) => [f, Math.abs(a)])
/** Su energía frente a la del seno solo: al rebotar, unas barras se suman y otras se cancelan. */
export const energiaFm = (r, cant) => Math.hypot(...barrasFm(r, cant).map(([, a]) => a))
/** Hasta qué cantidad se puede en esa nota sin que las barras pasen de lo que un teléfono puede tocar. */
export const cantTope = (r, hz) => entre(((20000 / hz - 1) / r - 2) / HONDO_FM)
/** La altura (−1…1) de la onda, `x` = vueltas de la nota. */
export const alturaFm = (r, cant, x) => Math.sin(2 * Math.PI * x + entre(cant) * HONDO_FM * Math.sin(2 * Math.PI * r * x))
