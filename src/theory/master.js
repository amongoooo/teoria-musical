// EL MÁSTER Y LOS LUFS (P4.7; propuesta aprobada: https://claude.ai/artifact/SWUsVAMCbcfPUVo5FG68Nn). La mezcla de theory/referencias.js
// contra un muro (un limitador con pico real), qué tan fuerte la siente el oído (LUFS, BS.1770) y lo que le hace una plataforma.
// Sin dependencias del navegador: se prueba en node (docs/pruebas/master.mjs) y lo toca audio/bufer.js.
import { LARGO, UNO } from './ancho.js'
import { SR, registrar } from './cortes.js'
import { PAPELES, PARTES, coeficientes, pista } from './referencias.js'

const de = (db) => 10 ** (db / 20)
export const aDb = (x) => 20 * Math.log10(Math.max(x, 1e-6))
export const pico = (d) => {
  let m = 0
  for (const x of d) m = Math.max(m, Math.abs(x))
  return m
}
/** Recuerda los últimos `cuantos` cálculos: al arrastrar, cada paso del dedo es otro. */
function ultimos(cuantos, f) {
  const hechos = new Map()
  return (x) => {
    const k = JSON.stringify(x)
    let y = hechos.get(k)
    if (y === undefined) {
      y = f(x)
      if (hechos.size >= cuantos) hechos.delete(hechos.keys().next().value)
      hechos.set(k, y)
    }
    return y
  }
}

// ---------------------------------------------------------------------------
// Medir
// ---------------------------------------------------------------------------
/** Los tres puntos que la curva dibuja entre cada dos muestras. */
const TAPS = 24
export const ENTRE = [0.25, 0.5, 0.75].map((f) =>
  Float64Array.from({ length: TAPS }, (_, k) => {
    const x = k - TAPS / 2 + 1 - f
    return ((0.5 + 0.5 * Math.cos((Math.PI * x) / (TAPS / 2 + 0.5))) * Math.sin(Math.PI * x)) / (Math.PI * x)
  }),
)
/** El pico REAL alrededor de cada muestra de un bucle: ella misma o lo que la curva se asoma después de ella. */
export function picosReales(d) {
  const n = d.length
  const antes = TAPS / 2 - 1
  const x = Float32Array.from({ length: n + TAPS }, (_, i) => d[(i - antes + n) % n])
  // Lo que está muy lejos del pico no puede asomarse: ahí basta la muestra.
  const alto = 0.3 * pico(d)
  const o = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let m = Math.abs(d[i])
    if (m > alto || Math.abs(x[i + antes + 1]) > alto)
      for (const h of ENTRE) {
        let s = 0
        for (let k = 0; k < TAPS; k++) s += h[k] * x[i + k]
        m = Math.max(m, Math.abs(s))
      }
    o[i] = m
  }
  return o
}
export const picoReal = (d) => aDb(pico(picosReales(d)))

/** Los dos filtros K de la norma, para una frecuencia de muestreo. */
export function filtrosK(sr) {
  const t = Math.tan((Math.PI * 1681.974450955533) / sr)
  const [q, h] = [0.7071752369554196, 10 ** (3.999843853973347 / 20)]
  const b = h ** 0.4996667741545416
  const a = 1 + t / q + t * t
  const u = Math.tan((Math.PI * 38.13547087602444) / sr)
  const r = 0.5003270373238773
  const c = 1 + u / r + u * u
  return [
    [(h + (b * t) / q + t * t) / a, (2 * (t * t - h)) / a, (h - (b * t) / q + t * t) / a, (2 * (t * t - 1)) / a, (1 - t / q + t * t) / a],
    [1, -2, 1, (2 * (u * u - 1)) / c, (1 - u / r + u * u) / c],
  ]
}
const K = filtrosK(SR)
/** La energía que siente el oído en cada décima de segundo de un bucle que sale igual por las dos bocinas. */
function decimas(d) {
  const [n, pre, paso] = [d.length, SR >> 1, Math.round(SR / 10)]
  const y = Float32Array.from({ length: n + pre }, (_, i) => d[(i - pre + n) % n])
  for (const [b0, b1, b2, a1, a2] of K) {
    let [x1, x2, y1, y2] = [0, 0, 0, 0]
    for (let i = 0; i < y.length; i++) {
      const x = y[i]
      const z = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
      x2 = x1
      x1 = x
      y2 = y1
      y1 = z
      y[i] = z
    }
  }
  const o = []
  for (let i = pre; i + paso <= y.length; i += paso) {
    let e = 0
    for (let j = 0; j < paso; j++) e += y[i + j] ** 2
    o.push((2 * e) / paso)
  }
  return o
}
export const nivel = (e) => 10 * Math.log10(Math.max(e, 1e-10)) - 0.691
const media = (l) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : 0)
/** Bloques de 0,4 s; lo callado (−70, y 10 abajo del promedio) no cuenta. */
export function integrar(bloques) {
  const oye = bloques.filter((e) => nivel(e) > -70)
  const piso = nivel(media(oye)) - 10
  return nivel(media(oye.filter((e) => nivel(e) > piso)))
}
/** LUFS de todo el bucle. */
export function lufs(d) {
  const t = decimas(d)
  return integrar(t.map((_, i) => media([0, 1, 2, 3].map((j) => t[(i + j) % t.length]))))
}
/** Los tres relojes, cada décima de segundo desde que empieza: { ahora: 0,4 s, tres: 3 s, toda }. */
export function relojes(d) {
  const t = decimas(d)
  const hasta = (i, n) => media(t.slice(Math.max(0, i - n + 1), i + 1))
  const bloques = t.map((_, i) => hasta(i, 4))
  return t.map((_, i) => ({ ahora: nivel(bloques[i]), tres: nivel(hasta(i, 30)), toda: integrar(bloques.slice(0, i + 1)) }))
}

// ---------------------------------------------------------------------------
// El muro
// ---------------------------------------------------------------------------
/** El techo (dB). */
export const TECHO = -1
/** Lo que mira adelante (muestras, 2 ms) para bajar justo a tiempo. */
const MIRA = 88
/** Limita un bucle: lo sube `empuje` dB y nada pasa del techo. `tp` = sus picos (o los de quien lo mueve); `suelta` en s. { d, baja: dB } */
export function limitar(d, tp, empuje, { suelta = 0.06, techo = TECHO } = {}) {
  const [n, k, c, vuelve] = [d.length, de(empuje), de(techo), 1 - Math.exp(-1 / (suelta * SR))]
  const pide = tp.map((x) => (k * x > c ? c / (k * x) : 1))
  // La menor de los próximos 2 ms, con una cola que solo guarda las que todavía pueden ganar.
  const [indice, valor] = [new Int32Array(2 * n + MIRA + 2), new Float32Array(2 * n + MIRA + 2)]
  let [a, b] = [0, 0]
  const mete = (i) => {
    const x = pide[i % n]
    while (b > a && valor[b - 1] >= x) b--
    valor[b] = x
    indice[b++] = i
  }
  for (let i = 0; i < MIRA; i++) mete(i)
  const linea = new Float32Array(MIRA + 1).fill(1)
  const o = new Float32Array(n)
  let [r, suma, menor] = [1, MIRA + 1, 1]
  // Dos vueltas: la segunda ya trae lo que venía pasando, porque es un bucle.
  for (let i = 0; i < 2 * n; i++) {
    mete(i + MIRA)
    if (indice[a] < i) a++
    r = valor[a] < r ? valor[a] : r + (valor[a] - r) * vuelve
    const j = i % (MIRA + 1)
    suma += r - linea[j]
    linea[j] = r
    if (i < n) continue
    const g = Math.min(1, suma / (MIRA + 1))
    o[i - n] = d[i - n] * k * g
    if (g < menor) menor = g
  }
  return { d: o, baja: -aDb(menor) }
}

// ---------------------------------------------------------------------------
// La mezcla y su máster
// ---------------------------------------------------------------------------
const sumar = (off, limpio) => {
  const o = new Float32Array(LARGO)
  for (const p of PAPELES) {
    if (off[p] <= -60) continue
    const [m, k] = [pista('tuya', p, p === 'grave' && limpio), de(off[p] ?? 0)]
    for (let i = 0; i < LARGO; i++) o[i] += k * m[i]
  }
  return o
}
const ganancia = ultimos(8, (caja) => TECHO - picoReal(sumar({ caja })))
/** La canción corta: un compás de intro, uno de verso y dos de coro. */
export const CANCION = [['intro', 1], ['verso', 1], ['coro', 2]]
function mezclar({ caja = 0, desde = caja, solo, limpio, parte, cancion, callado = 0 }) {
  const g = de(ganancia(desde))
  if (cancion) {
    const o = new Float32Array(UNO * CANCION.reduce((s, [, n]) => s + n, 0))
    let a = 0
    for (const [p, cuantos] of CANCION) {
      const d = sumar({ caja, ...PARTES[p] })
      for (let i = 0; i < cuantos * UNO; i++) o[a + i] = g * d[i]
      a += cuantos * UNO
    }
    return o
  }
  const off = solo ? Object.fromEntries(PAPELES.map((p) => [p, solo.includes(p) ? 0 : -90])) : { caja, ...(parte ? PARTES[parte] : {}) }
  const d = sumar(off, limpio)
  const antes = Math.round(callado * SR)
  const o = new Float32Array(antes + LARGO)
  for (let i = 0; i < LARGO; i++) o[antes + i] = g * d[i] * (antes ? Math.min(1, i / 300, (LARGO - i) / 300) : 1)
  return o
}
const base = ultimos(6, (x) => {
  const d = mezclar(x)
  return { d, tp: picosReales(d) }
})
const pasar = (d, filtro) => {
  const [b0, b1, b2, a1, a2] = coeficientes(filtro)
  const n = d.length
  const o = new Float32Array(n)
  let [x1, x2, y1, y2] = [0, 0, 0, 0]
  for (let i = -Math.min(SR, n); i < n; i++) {
    const x = d[(i + n) % n]
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    if (i >= 0) o[i] = y
  }
  return o
}
/** Un compresor suave (2 a 1, lento): junta sin aplastar. */
const pegar = (d) => {
  const n = d.length
  const o = new Float32Array(n)
  let e = 0
  for (let i = 0; i < 2 * n; i++) {
    const x = Math.abs(d[i % n])
    e += (x - e) * (x > e ? 1 / (0.03 * SR) : 1 / (0.2 * SR))
    if (i >= n) o[i - n] = d[i - n] * de(2 - Math.max(0, aDb(e) + 16) / 2)
  }
  return o
}
/** Las piezas de la cadena del máster (S50, «El muro va al final»). */
export const EFECTOS_MASTER = {
  eq: { nombre: 'EQ', hace: 'Una pizca de brillo para **toda** la canción.', trazo: 'M3 19H12C17 19 17 9 22 9H27' },
  pega: { nombre: 'Compresor', hace: 'Suave y lento: junta todo **sin aplastar**.', trazo: 'M6 8V22M12 12V18M18 12V18M24 12V18M9 5H27' },
  muro: { nombre: 'Limitador', hace: 'El muro: sube todo y **nada pasa del techo**.', trazo: 'M4 9H26M8 23V9M15 23V9M22 23V9' },
  medidor: { nombre: 'Medidor', hace: 'No cambia nada: dice cuántos LUFS **le llegan**.', trazo: 'M5 21A10 10 0 0 1 25 21M15 21L20 13' },
}
/** Empuje del limitador en la cadena (dB). */
const EMPUJE_CADENA = 6
const PIEZA = {
  eq: (d) => pasar(d, ['highshelf', 5000, 5]),
  pega: pegar,
  muro: (d) => limitar(d, picosReales(d), EMPUJE_CADENA).d,
  medidor: (d) => d,
}

/**
 * Un máster `x`: la mezcla { caja (dB de más), desde (con qué caja se puso su volumen), solo: [papeles], limpio, parte, cancion, callado (s) } y lo
 * que se le hace:
 *  - empuje (dB): contra el muro · orden: [piezas de EFECTOS_MASTER]
 *  - truena (dB de más, recortados), respira (dB que se agacha con cada bombo), apaga (dB menos de brillo): los errores del nivel 11
 */
const hecho = ultimos(12, ({ empuje, orden, truena, respira, apaga, ...mezcla }) => {
  const { d, tp } = base(mezcla)
  if (orden) {
    let [o, mide] = [d, null]
    for (const id of orden) {
      o = PIEZA[id](o)
      if (id === 'medidor') mide = lufs(o)
    }
    return { d: o, baja: 0, mide }
  }
  if (truena) return { d: d.map((x) => Math.max(-de(TECHO), Math.min(de(TECHO), x * de(truena)))), baja: 0 }
  if (respira) {
    // Lo mueve el bombo con el 808, no el pico: por eso se agacha hasta la melodía.
    const g = pista('tuya', 'grave')
    const alto = pico(g)
    return limitar(d, g.map((x) => (Math.abs(x) / alto) * de(TECHO + respira)), 0, { suelta: 0.16 })
  }
  if (apaga) return { d: pasar(d, ['highshelf', 2500, -apaga]), baja: 0 }
  return empuje === undefined ? { d, baja: 0 } : limitar(d, tp, empuje)
})
/** Sus muestras, sin cambiarle el volumen. */
export const muestrasMaster = (x) => hecho(x).d
/** Lo que mide un máster: { lufs, pico (dB, real), baja (dB aplastados en lo más duro), mide (lo que lee el medidor de la cadena) }. */
export const medidas = ultimos(40, (x) => {
  const { d, baja, mide } = hecho(x)
  return { lufs: lufs(d), pico: picoReal(d), baja, mide }
})

/** Lo que hace una plataforma como Spotify (dB): baja lo fuerte a −14; lo callado lo sube solo hasta que su pico llega a −1. */
export const PLATAFORMA = -14
export function mueve({ lufs: l, pico: p }) {
  const falta = PLATAFORMA - l
  return falta <= 0 ? falta : Math.max(0, Math.min(falta, TECHO - p))
}

/** Lo más alto de cada una de `n` columnas (0–1). */
export const columnas = (d, n = 100) =>
  Array.from({ length: n }, (_, c) => {
    let m = 0
    for (let i = Math.floor((c * d.length) / n), f = Math.floor(((c + 1) * d.length) / n); i < f; i++) m = Math.max(m, Math.abs(d[i]))
    return m
  })
/** Lo que se dibuja: { sale: alturas, pide: dB que cada columna se pasaba del techo }. */
export const dibujoMuro = ultimos(12, (x) => {
  const { empuje, ...mezcla } = x
  const entra = empuje === undefined ? null : columnas(base(mezcla).d)
  return { sale: columnas(hecho(x).d), pide: entra?.map((v) => Math.max(0, aDb(v) + empuje - TECHO)) }
})

// ---------------------------------------------------------------------------
// ¿Quedó bien?
// ---------------------------------------------------------------------------
/** La zona (LUFS) y lo más que se vale aplastar (dB). */
export const ZONA = [-12, -9]
export const MUCHO = 8
export const deMas = (baja) => baja >= MUCHO + 0.05
/** 'poco' | 'mucho' | 'unico' (casi todo es por la caja, y todavía sobra) | null. */
export function fallaMuro(x) {
  const { lufs: l, baja } = medidas(x)
  if (deMas(baja)) return x.caja > 4 ? 'unico' : 'mucho'
  return l < ZONA[0] ? 'poco' : l > ZONA[1] ? 'mucho' : null
}
export const AVISO_MURO = {
  poco: 'Todavía llega **bajita**. Aún cabe más empuje.',
  mucho: 'Se murió **el golpe**: hay demasiado oro. Regrésate.',
  unico: 'Casi todo el oro es de **un solo sonido**. ¿Quién es?',
}
/** La cadena del máster: 'pasa' (algo se asoma del techo) | 'medidor' (mide antes de tiempo) | null. */
export function fallaOrden(orden) {
  const { lufs: l, pico: p, mide } = medidas({ orden })
  if (p > TECHO + 0.3) return 'pasa'
  return mide != null && Math.abs(mide - l) > 0.2 ? 'medidor' : null
}
export const AVISO_ORDEN = {
  pasa: 'Algo se asoma **por encima del techo**. ¿Quién sube después del muro?',
  medidor: 'Nada se pasa, pero el medidor lee algo que **todavía va a cambiar**.',
}

// ---------------------------------------------------------------------------
// Lo que suena
// ---------------------------------------------------------------------------
const energia = (d) => 10 * Math.log10(Math.max(1e-10, media(d.map((v) => v * v))))
/** Lo que se le sube a un máster al tocarlo (dB): `a` = a esos LUFS · `alla` = como en la plataforma · `hasta` = su pico, ahí · `llena` = esa energía. */
function volumen({ a, alla, hasta, llena, ...x }) {
  if (alla) return mueve(medidas(x))
  if (a !== undefined) return a - medidas(x).lufs
  if (hasta !== undefined) return hasta - medidas(x).pico
  return llena === undefined ? 0 : llena - energia(muestrasMaster(x))
}
const solo = ({ a: _a, alla: _b, hasta: _c, llena: _d, ...x }) => x
/** LUFS de lo que de verdad suena. */
export const suenaA = (x) => medidas(solo(x)).lufs + volumen(x)
function tocar(x) {
  const [d, k] = [muestrasMaster(solo(x)), de(volumen(x))]
  return k === 1 ? d : d.map((v) => Math.max(-1.45, Math.min(1.45, v * k)))
}
/** Lo más alto de cada columna, a su volumen: para la respuesta. */
export const columnasDe = (x, n) => columnas(muestrasMaster(solo(x)).subarray(0, UNO), n).map((v) => v * de(volumen(x)))
/** { id: 'master', tramos: [x], corto }: un máster en bucle; con `corto`, un compás de cada uno, seguidos. */
function master({ tramos, corto = false }) {
  if (!corto) return tocar(tramos[0])
  const o = new Float32Array(UNO * tramos.length)
  tramos.forEach((x, k) => {
    const d = tocar(x)
    for (let i = 0; i < UNO; i++) o[k * UNO + i] = d[i] * Math.min(1, i / 300, (UNO - i) / 300)
  })
  return o
}
registrar({ master })
/** Un sonido para tocar: un máster solo, o varios seguidos, un compás de cada uno. */
export const oye = (x, etiqueta) => ({ bufer: { id: 'master', tramos: [x].flat(), corto: Array.isArray(x) }, etiqueta })

/** Lo que más tarda, por partes: para calcularlo a ratos antes del primer toque. */
export const preparar = (xs = []) => [...PAPELES.map((p) => () => pista('tuya', p)), ...xs.map((x) => () => medidas(x))]

// ---------------------------------------------------------------------------
// ¿Qué le hizo el máster? (la lección y el nivel 11 de Mezcla)
// ---------------------------------------------------------------------------
/** A qué volumen se comparan (LUFS). */
export const PAREJO = -16
/** Cuánto daño, según la dificultad (1–5). */
const DANO = {
  golpe: ['empuje', [18, 16, 14, 12.5, 11]],
  truena: ['truena', [18, 15, 12.5, 10.5, 9]],
  respira: ['respira', [16, 13, 11, 9, 7.5]],
  apagado: ['apaga', [16, 13, 10, 8, 6]],
}
/** Un máster con un error: 'golpe' | 'truena' | 'respira' | 'apagado' | 'bien', al mismo volumen que su mezcla. */
export function conDano(que, dif = 1) {
  const [campo, cuanto] = DANO[que] ?? ['empuje', [4, 4, 4, 4, 4]]
  return { [campo]: cuanto[dif - 1], a: PAREJO }
}
export const MEZCLA = { a: PAREJO }

// ---------------------------------------------------------------------------
// Tu máster en la Caja de ritmos
// ---------------------------------------------------------------------------
export const EMPUJE_MAX = 18
/** El empuje guardado: 1 … 18 dB, o null (sin máster). */
export const limpiarEmpuje = (v) => (Number(v) > 0 ? Math.min(EMPUJE_MAX, Math.round(Number(v))) : null)
