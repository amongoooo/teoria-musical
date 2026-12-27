// REFERENCIAS Y ESCUCHA (P4.6; propuesta aprobada: https://claude.ai/artifact/ASAMLDxVLeXGmf2LTL7TkC). Tu mezcla y unas canciones ya
// terminadas, hechas de los mismos cinco papeles; cuánto hay de cada zona, siempre a volumen igualado, y cómo se oyen en otros lugares.
// Sin dependencias del navegador: se prueba en node (docs/pruebas/referencias.mjs) y lo toca audio/bufer.js.
import { F, LARGO, PASO, UNO, dB, fft, hz, nota, pon, unaVez, vacia } from './ancho.js'
import { SR, azar, registrar } from './cortes.js'

const TAU = 2 * Math.PI
const de = (db) => 10 ** (db / 20)
const energiaDe = (db) => 10 ** (db / 10)

// ---------------------------------------------------------------------------
// Las canciones
// ---------------------------------------------------------------------------
export const PAPELES = ['grave', 'caja', 'hats', 'acordes', 'melodia']
/** Lo que mide cada papel ya balanceado (RMS): con esto todas quedan de la misma familia. */
const FUERZA = { grave: 0.082, caja: 0.017, hats: 0.022, acordes: 0.028, melodia: 0.033 }
const acordes = (pasos, a, b) => pasos.flatMap((p) => (p < 16 ? a : b).map((m) => [p, 5, m]))
const CANCIONES = {
  tuya: {
    bombo: [0, 7, 10, 16, 23, 26],
    bajo: [[0, 6, 33], [7, 3, 33], [10, 5, 33], [16, 6, 29], [23, 3, 29], [26, 5, 29]],
    acordes: acordes([0, 3, 6, 10, 16, 19, 22, 26], [57, 60, 64, 69], [53, 60, 65, 69]),
    melodia: [[0, 3, 76], [3, 3, 74], [6, 2, 72], [8, 6, 69], [16, 3, 72], [19, 3, 74], [22, 2, 72], [24, 6, 77]],
    hats: 2,
  },
  otra: {
    bombo: [0, 6, 11, 16, 22, 27],
    bajo: [[0, 5, 36], [6, 4, 36], [11, 5, 36], [16, 5, 31], [22, 4, 31], [27, 5, 31]],
    acordes: acordes([2, 5, 8, 12, 18, 21, 24, 28], [55, 60, 64, 67], [55, 59, 62, 67]),
    melodia: [[0, 2, 72], [2, 4, 76], [6, 2, 79], [8, 7, 76], [16, 2, 74], [18, 4, 71], [22, 2, 74], [24, 7, 67]],
    hats: 1,
  },
  tercera: {
    bombo: [0, 3, 10, 16, 19, 26],
    bajo: [[0, 3, 34], [3, 6, 34], [10, 5, 34], [16, 3, 32], [19, 6, 32], [26, 5, 32]],
    acordes: acordes([0, 6, 12, 16, 22, 28], [58, 61, 65, 70], [56, 60, 63, 68]),
    melodia: [[0, 4, 77], [4, 4, 73], [8, 3, 75], [11, 4, 70], [16, 4, 75], [20, 4, 72], [24, 7, 68]],
    hats: 2,
  },
}
/** Las tres referencias (S54, `rango`): coinciden en unas zonas y en otras cada una hizo lo suyo. */
export const REFERENCIAS = {
  una: { cancion: 'otra', off: {} },
  dos: { cancion: 'tercera', off: { grave: 4, hats: -6 } },
  tres: { cancion: 'otra', off: { grave: -5, hats: 4 } },
}

/** El 808 con suciedad se asoma arriba del grave; el limpio es un tono y nada más. */
const ondaBajo = (x, limpio) => (limpio ? x : Math.max(-0.8, Math.min(1, 4 * x)) - 0.1)
const TOCA = {
  grave(d, c, limpio) {
    for (const p of c.bombo) pon(d, p, 0.3, (t) => 0.5 * Math.sin(TAU * (48 * t + 5 * (1 - Math.exp(-t / 0.028)))) * Math.exp(-t / 0.13))
    for (const [p, l, m] of c.bajo) pon(d, p, l * PASO, (t) => 0.34 * ondaBajo(Math.sin(TAU * hz(m) * t), limpio) * Math.min(1, t / 0.008) * Math.exp(-t / 0.7))
  },
  caja(d) {
    const r = azar(7)
    for (const p of [4, 12, 20, 28]) {
      let l = 0
      pon(d, p, 0.22, (t) => {
        l += 0.28 * (r() - l)
        return (0.24 * l + 0.11 * Math.sin(TAU * 190 * t)) * Math.exp(-t / 0.06)
      })
    }
  },
  hats(d, c) {
    const r = azar(77)
    for (let p = 0; p < 32; p += c.hats) {
      let a = 0
      pon(d, p, 0.07, (t) => {
        const x = r()
        const y = x - a
        a = x
        return (p % 4 ? 0.6 : 1) * y * Math.exp(-t / 0.02)
      })
    }
  },
  acordes(d, c) {
    for (const [p, l, m] of c.acordes) nota(d, m, p, l, { tapa: 0.2, cae: 0.28, fase: 0.3 })
  },
  melodia(d, c) {
    for (const [p, l, m] of c.melodia) nota(d, m, p, l, { tapa: 0.6, vib: 0.004 })
  },
}
export const pista = unaVez((cancion, papel, limpio = false) => {
  const d = vacia()
  TOCA[papel](d, CANCIONES[cancion], limpio)
  let e = 0
  for (const x of d) e += x * x
  const k = FUERZA[papel] / Math.sqrt(e / LARGO)
  return d.map((x) => x * k)
})

// ---------------------------------------------------------------------------
// Medir: treinta barras en cinco zonas
// ---------------------------------------------------------------------------
export const ZONAS = [
  { id: 'graves', nombre: 'Graves', hz: [35, 200] },
  { id: 'barro', nombre: 'Barro', hz: [200, 500] },
  { id: 'medios', nombre: 'Medios', hz: [500, 2000] },
  { id: 'presencia', nombre: 'Presencia', hz: [2000, 6000] },
  { id: 'aire', nombre: 'Aire', hz: [6000, 16000] },
]
const POR_ZONA = 6
export const BARRAS = POR_ZONA * ZONAS.length
const BORDES = [...ZONAS.flatMap(({ hz: [a, b] }) => Array.from({ length: POR_ZONA }, (_, i) => a * (b / a) ** (i / POR_ZONA))), 16000]
export const CENTROS = BORDES.slice(0, BARRAS).map((a, i) => Math.sqrt(a * BORDES[i + 1]))

const [RE, IM] = [new Float32Array(F), new Float32Array(F)]
/** Cuánta energía hay en cada barra de un pedacito de `F` muestras que empieza en `a`. */
function ventana(d, a, sr) {
  for (let i = 0; i < F; i++) RE[i] = d[(a + i) % d.length] * (0.5 - 0.5 * Math.cos((TAU * i) / F))
  IM.fill(0)
  fft(RE, IM)
  return CENTROS.map((_, b) => {
    const [x, y] = [(BORDES[b] * F) / sr, (BORDES[b + 1] * F) / sr]
    let e = 0
    for (let k = Math.floor(x); k <= y; k++) e += (RE[k] ** 2 + IM[k] ** 2) * Math.max(0, Math.min(k + 0.5, y) - Math.max(k - 0.5, x))
    return e
  })
}
/** Cuánta energía hay en cada barra de un sonido. `ventanas`: las que hacen falta para no saltarse nada del bucle. */
export function medir(d, ventanas = 56) {
  const barras = new Array(BARRAS).fill(0)
  for (let v = 0; v < ventanas; v++) ventana(d, Math.floor((v * d.length) / ventanas), SR).forEach((e, b) => (barras[b] += e / ventanas))
  return barras
}
/** Lo mismo de algo que está sonando (P4.6, la Caja): cada ventana de `VENTANA` muestras pesa menos con el tiempo (unos 4 s). */
export const VENTANA = F
const RECUERDA = 80
export const nuevaCuenta = () => ({ n: 0, barras: new Array(BARRAS).fill(0) })
export function sumarVentana(cuenta, d, sr) {
  cuenta.n = Math.min(RECUERDA, cuenta.n + 1)
  ventana(d, 0, sr).forEach((e, b) => (cuenta.barras[b] += (e - cuenta.barras[b]) / cuenta.n))
}
const medida = unaVez((cancion, papel, limpio = false) => medir(pista(cancion, papel, limpio)))

/** El oído casi no cuenta lo muy grave al juzgar qué tan fuerte suena algo. */
const PESO = CENTROS.map((f) => (f ** 2 / (f ** 2 + 90 ** 2)) ** 2 * (1 + (1.2 * f ** 2) / (f ** 2 + 2000 ** 2)))
/** Qué tan fuerte suena (dB). */
export const fuerte = (barras) => dB(barras.reduce((s, x, i) => s + x * PESO[i], 0))
const subir = (barras, db) => barras.map((x) => x * energiaDe(db))

/** `x` = { cancion, off: { papel: dB }, limpio }: sus barras antes de igualar. */
function crudas({ cancion = 'tuya', off = {}, limpio = false }) {
  const l = PAPELES.map((p) => [medida(cancion, p, p === 'grave' && limpio), energiaDe(off[p] ?? 0)])
  return CENTROS.map((_, i) => l.reduce((s, [m, k]) => s + m[i] * k, 0))
}
/** Lo que hay que subirle a una mezcla para que suene tan fuerte como las demás (dB). */
const iguala = (x) => fuerte(crudas({})) - fuerte(crudas(x))
/** Las 30 barras de una mezcla a volumen igualado, `vol` dB arriba o abajo, en un `lugar`. */
export function barrasDe({ vol = 0, lugar, ...x }) {
  const b = subir(crudas(x), iguala(x) + vol)
  return lugar ? b.map((e, i) => e * pasa(lugar)[i]) : b
}
/** Unas barras medidas, tan fuertes como las de la lección, en un `lugar`: para dibujar dos canciones juntas. */
export function igualada(barras, lugar) {
  const b = subir(barras, fuerte(crudas({})) - fuerte(barras))
  return lugar ? b.map((e, i) => e * pasa(lugar)[i]) : b
}
export const enZonas = (barras) => ZONAS.map((_, z) => dB(barras.slice(z * POR_ZONA, (z + 1) * POR_ZONA).reduce((s, x) => s + x, 0)))

/** Cuánto se separa cada zona de la referencia (dB), sin contar si toda la mezcla va más fuerte o más bajita. */
export function lejos(barras, ref) {
  const r = enZonas(ref)
  const d = enZonas(barras).map((x, i) => x - r[i])
  const medio = [...d].sort((a, b) => a - b)[2]
  return d.map((x) => x - medio)
}
/** Con esto (dB) ya son de la misma familia: no hay que copiarla. */
export const CERCA = 2.5
/** La zona que más se separa, { z, sobra }, o null si todas están cerca. */
export function fallaBalance(barras, ref) {
  const l = lejos(barras, ref)
  const z = l.reduce((m, x, i) => (Math.abs(x) > Math.abs(l[m]) ? i : m), 0)
  return Math.abs(l[z]) > CERCA ? { z, sobra: l[z] > 0 } : null
}
/** ¿Alguna gana solo por volumen? 'sobra' | 'falta' | null. `vol` = cuánto queda arriba la referencia (dB). */
export const fallaVolumen = (vol) => (Math.abs(vol) <= 1.5 ? null : vol > 0 ? 'sobra' : 'falta')

/** Qué tan alto se dibuja cada barra (0–1). El agudo siempre trae menos energía: se compensa para que lo parejo se vea parejo. */
export const altoDe = (e, i) => Math.max(0.02, Math.min(1, 1 + (dB(e) + 3 * Math.log2(CENTROS[i] / 1000) - tope()) / 40))
const tope = unaVez(() => Math.max(...crudas({}).map((e, i) => dB(e) + 3 * Math.log2(CENTROS[i] / 1000))) + 7)

// ---------------------------------------------------------------------------
// Otros lugares
// ---------------------------------------------------------------------------
/** Cada lugar: qué tan fuerte llega y sus filtros [tipo, Hz, dB, Q]. */
export const LUGARES = {
  audifonos: { nombre: 'Audífonos', vol: 1, filtros: [] },
  celular: { nombre: 'Celular', vol: 1.25, filtros: [['highpass', 300, 0, 0.54], ['highpass', 300, 0, 1.31], ['peaking', 1800, 3, 0.8], ['highshelf', 9000, -4]] },
  coche: { nombre: 'Coche', vol: 0.72, filtros: [['lowshelf', 130, 9], ['peaking', 300, 3, 0.9], ['highshelf', 5000, -5]] },
  bajito: { nombre: 'Bajito', vol: 0.3, filtros: [['lowshelf', 180, -11], ['highshelf', 8000, -3]] },
}

/** Los números de un filtro (los mismos que usa el navegador): [b0, b1, b2, a1, a2]. */
export function coeficientes([tipo, f, g, q]) {
  const w = (TAU * f) / SR
  const [c, s, A] = [Math.cos(w), Math.sin(w), 10 ** (g / 40)]
  const a = tipo.endsWith('shelf') ? (s / 2) * Math.SQRT2 : s / (2 * q)
  const r = 2 * Math.sqrt(A) * a
  const [b0, b1, b2, a0, a1, a2] = {
    highpass: () => [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + a, -2 * c, 1 - a],
    peaking: () => [1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A],
    lowshelf: () => [A * (A + 1 - (A - 1) * c + r), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - r), A + 1 + (A - 1) * c + r, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - r],
    highshelf: () => [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r), A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r],
  }[tipo]()
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]
}
/** Lo que deja pasar un lugar en cada barra (energía). */
export const pasa = unaVez((lugar) =>
  CENTROS.map((f) =>
    LUGARES[lugar].filtros.map(coeficientes).reduce((e, [b0, b1, b2, a1, a2]) => {
      const w = (TAU * f) / SR
      const [c1, s1, c2, s2] = [Math.cos(w), Math.sin(w), Math.cos(2 * w), Math.sin(2 * w)]
      return (e * ((b0 + b1 * c1 + b2 * c2) ** 2 + (b1 * s1 + b2 * s2) ** 2)) / ((1 + a1 * c1 + a2 * c2) ** 2 + (a1 * s1 + a2 * s2) ** 2)
    }, LUGARES[lugar].vol ** 2),
  ),
)
/** Pasa un bucle por un lugar: dos vueltas, para que el principio ya traiga la cola del final. */
function enLugar(d, lugar) {
  const { vol, filtros } = LUGARES[lugar]
  const o = d.map((x) => x * vol)
  for (const [b0, b1, b2, a1, a2] of filtros.map(coeficientes)) {
    let [x1, x2, y1, y2] = [0, 0, 0, 0]
    for (let i = -Math.min(SR, o.length); i < o.length; i++) {
      const x = i < 0 ? o[i + o.length] : o[i]
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
      x2 = x1
      x1 = x
      y2 = y1
      y1 = y
      if (i >= 0) o[i] = y
    }
  }
  return o
}

// ---------------------------------------------------------------------------
// Lo que suena
// ---------------------------------------------------------------------------
/** Lo fuerte que sale todo (la referencia a +7 dB todavía cabe) y el techo, por si se sube más. */
const [SALE, TECHO] = [1.2, 1.45]
/** Las partes de una canción: quién toca y cuánto (dB). */
export const PARTES = {
  intro: { grave: -90, caja: -90, hats: -90, melodia: -90, acordes: 3 },
  verso: { melodia: -90, acordes: -3, hats: -3 },
  coro: {},
}
function mezclar({ cancion = 'tuya', off = {}, limpio = false, parte, vol = 0, lugar }) {
  const x = { cancion, off: parte ? PARTES[parte] : off, limpio }
  const sube = SALE * de((parte ? 0 : iguala(x)) + vol)
  const d = vacia()
  for (const p of PAPELES) {
    const [m, k] = [pista(cancion, p, p === 'grave' && limpio), sube * de(x.off[p] ?? 0)]
    for (let i = 0; i < LARGO; i++) d[i] += k * m[i]
  }
  const o = lugar && lugar !== 'audifonos' ? enLugar(d, lugar) : d
  for (let i = 0; i < LARGO; i++) o[i] = Math.max(-TECHO, Math.min(TECHO, o[i]))
  return o
}
/**
 * { id: 'mezclada', tramos: [x], corto }: cada `x` = { cancion: 'tuya' | 'otra' | 'tercera', off, limpio, parte, vol, lugar }, igual de fuerte
 * que las demás (salvo `vol`). Un tramo son dos compases en bucle; con `corto`, uno, y uno detrás de otro.
 */
function mezclada({ tramos, corto = false }) {
  if (tramos.length === 1 && !corto) return mezclar(tramos[0])
  const cada = corto ? UNO : LARGO
  const o = new Float32Array(cada * tramos.length)
  tramos.forEach((x, k) => {
    const d = mezclar(x)
    // Un respiro de 7 ms donde cambia.
    for (let i = 0; i < cada; i++) o[k * cada + i] = d[i] * Math.min(1, i / 300, (cada - i) / 300)
  })
  return o
}
registrar({ mezclada })

export const TUYA = { cancion: 'tuya' }
export const REF = { cancion: 'otra' }
/** Un sonido para tocar: una mezcla sola, o varias seguidas, un compás de cada una. */
export const suena = (x, etiqueta) => ({ bufer: { id: 'mezclada', tramos: [x].flat(), corto: Array.isArray(x) }, etiqueta })

/** Lo que más tarda, por partes: para calcularlo a ratos antes del primer toque. */
export const preparar = (canciones = ['tuya', 'otra'], limpio = false) => [
  ...canciones.flatMap((c) => PAPELES.map((p) => () => pista(c, p))),
  ...(limpio ? [() => pista('tuya', 'grave', true)] : []),
]

// ---------------------------------------------------------------------------
// ¿Qué le falta a la tuya? (la lección y el nivel 10 de Mezcla)
// ---------------------------------------------------------------------------
/** Cuánto se separa el que falla (dB), según la dificultad (1–5). */
const TANTO = {
  grave: [9, 7.5, 6.5, 5.5, 4.5],
  turbia: [11, 9.5, 8, 7, 6],
  brillo: [14, 11, 9, 7, 5.5],
  melodia: [16, 12, 9.5, 8, 6.5],
}
/** Tu mezcla con un problema: 'grave' (le sobra) | 'turbia' | 'brillo' (le falta) | 'melodia' (quedó atrás) | 'cerca'. */
export function conProblema(que, dif = 1) {
  const db = TANTO[que]?.[dif - 1]
  return { cancion: 'tuya', off: { grave: { grave: db }, turbia: { acordes: db }, brillo: { hats: -db }, melodia: { melodia: -db }, cerca: {} }[que] }
}
