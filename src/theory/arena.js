// LA ARENA del jarrón (#/jarron): la forma del jarrón en una malla de 100 × 130 granos y los 50 puñitos que le caben.
// Cada puñito cae siempre igual (azar con semilla) y nunca mueve a los de abajo: la malla de un jarrón con n beats es la
// del jarrón lleno sin los puñitos que siguen, así que se calcula UNA vez.
export const ANCHO = 100
export const ALTO = 130
/** Beats por jarrón (aprobado: con uno por semana, casi un año). */
export const POR_JARRON = 50

/**
 * Un color por MES, de enero a diciembre (los vecinos se distinguen). Es la única paleta de la app que no dice área ni
 * estado: dice cuándo.
 */
export const COLOR_MES = ['#40619f', '#9a83c9', '#e592a6', '#5aa88a', '#edc75c', '#ee8b45', '#d2503f', '#dcbb86', '#37898a', '#c26a3c', '#7d4b80', '#79b1d6']
/** El mes (0–11) de una fecha 'AAAA-MM-DD'. */
export const mesDe = (f) => Number(f.slice(5, 7)) - 1

/** Azar con semilla (mulberry32). */
function azar(n) {
  return () => {
    n = (n + 0x6d2b79f5) | 0
    let t = Math.imul(n ^ (n >>> 15), 1 | n)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const suave = (t) => t * t * (3 - 2 * t)
/** Medio ancho del jarrón a cada altura (0 = la boca). */
export function medioAncho(y) {
  const m = y < 14 ? 26 : y < 56 ? 26 + 23 * suave((y - 14) / 42) : 49 - 14 * suave((y - 56) / 74)
  const c = y - (ALTO - 10)
  return c > 0 ? m - 10 + Math.sqrt(Math.max(0, 100 - c * c)) : m
}

const DENTRO = new Uint8Array(ANCHO * ALTO)
let cabe = 0
for (let y = 0; y < ALTO; y++) {
  for (let x = 0; x < ANCHO; x++) {
    if (Math.abs(x - 49.5) > medioAncho(y)) continue
    DENTRO[y * ANCHO + x] = 1
    if (y >= 30) cabe++
  }
}
export const dentro = (x, y) => x >= 0 && x < ANCHO && y >= 0 && y < ALTO && DENTRO[y * ANCHO + x] === 1
/** Granos por puñito: 50 puñitos llegan al cuello. */
export const GRANOS = Math.floor((cabe * 0.97) / POR_JARRON)

/** Suelta el puñito `n` sobre la malla. Con `caminos`, apunta por dónde pasó cada grano. */
function echar(malla, n, caminos) {
  const r = azar(n * 7919)
  const boca = 50 + (r() - 0.5) * 34
  const libre = (x, y) => dentro(x, y) && !malla[y * ANCHO + x]
  for (let i = 0; i < GRANOS; i++) {
    let x = Math.round(Math.max(26, Math.min(74, boca + (r() + r() - 1) * 9)))
    let y = 0
    if (!libre(x, y)) continue
    const camino = caminos ? [[x, y]] : null
    for (;;) {
      if (!libre(x, y + 1)) {
        // Resbala hasta 4 granos a un lado si ahí puede bajar: montones bajitos, como los de arena fina.
        const d = r() < 0.5 ? 1 : -1
        let va = 0
        for (const s of [d, -d]) {
          for (let k = 1; k <= 4 && libre(x + s * k, y); k++) {
            if (!libre(x + s * k, y + 1)) continue
            va = s * k
            break
          }
          if (va) break
        }
        if (!va) break
        x += va
      }
      y++
      camino?.push([x, y])
    }
    malla[y * ANCHO + x] = n
    caminos?.push(camino)
  }
}

let llena = null
function mallaLlena() {
  if (!llena) {
    llena = new Uint8Array(ANCHO * ALTO)
    for (let n = 1; n <= POR_JARRON; n++) echar(llena, n)
  }
  return llena
}

/** La malla con `cuantos` puñitos: en cada lugar, el número de su puñito (1…50) o 0. */
export const mallaDe = (cuantos) => mallaLlena().map((n) => (n <= cuantos ? n : 0))

/** Los caminos de los granos del puñito `n` al caer sobre los de antes: [[x, y], …] cada uno. */
export function caminosDe(n) {
  const caminos = []
  echar(mallaDe(n - 1), n, caminos)
  return caminos
}

/** El puñito más cercano a un punto de la malla (0 si no hay arena cerca). */
export function punitoEn(malla, x, y, cerca = 7) {
  let mejor = 0
  let d = cerca * cerca
  for (let v = -cerca; v <= cerca; v++) {
    for (let u = -cerca; u <= cerca; u++) {
      if (!dentro(x + u, y + v)) continue
      const n = malla[(y + v) * ANCHO + x + u]
      if (!n || u * u + v * v >= d) continue
      d = u * u + v * v
      mejor = n
    }
  }
  return mejor
}

const TONO = Float32Array.from({ length: ANCHO * ALTO }, ((r) => () => 0.86 + r() * 0.26)(azar(5)))
/** Qué tan claro sale cada grano: la arena nunca es lisa. */
export const tonoDe = (i, n) => TONO[(i * 31 + n * 7) % TONO.length]
