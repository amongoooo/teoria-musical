// LAS PARTES DE UNA CANCIÓN (P5.1): dos canciones calculadas aquí, parte por parte (cuatro compases cada una), para poder saltar entre ellas
// y ponerlas en el orden que sea. audio/partes.js las toca seguidas; `{ bufer: { id: 'forma', … } }` es un pedazo ya armado (audio/bufer.js).
// Sin dependencias del navegador: se prueba en node (docs/pruebas/forma.mjs).
import { SR, azar, registrar } from './cortes.js'

export const BPM = 108
/** Un compás y una parte de cuatro (s). */
export const COMPAS = 240 / BPM
export const PARTE = 4
const P = COMPAS / 16
/** Lo que sigue sonando después de la parte: se encima con la que entra (s). */
export const COLA = 1

export const hz = (m) => 440 * 2 ** ((m - 69) / 12)
const dosVeces = (l) => [...l, ...l.map(([p, d, m]) => [p + 32, d, m])]

/** Melodías: [paso, cuántos pasos, nota]. */
const GANCHO_A = [[0, 3, 76], [3, 3, 79], [6, 4, 81], [12, 4, 79], [16, 3, 76], [19, 3, 79], [22, 8, 74]]
const GANCHO_B = [[0, 6, 79], [6, 2, 77], [8, 6, 75], [16, 6, 77], [22, 2, 75], [24, 7, 72]]
const RAPEA = [0, 1, 2, 4, 6, 7, 8, 10, 12, 13]

export const VUELTA_A = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]]
const VUELTA_B = [[55, 60, 63], [56, 60, 63], [55, 58, 63], [53, 58, 62]]
const BEAT_B = { acordes: VUELTA_B, bajo: [36, 32, 39, 34], bombo: [0, 7, 10], caja: [4, 12], hats: 1, pulsa: 1 }

const CORO_A = { acordes: [[57, 60, 65, 69], [55, 60, 64, 72], [55, 59, 62, 71], [57, 60, 64, 72]], bajo: [41, 48, 43, 45], bombo: [0, 6, 8, 14], caja: [4, 12], hats: 1, ancho: 1, platillo: 1, canta: dosVeces(GANCHO_A), tapa: 5000, fuerza: 0.12 }

/**
 * Las canciones. En la A (La menor) cada parte suena a otra cosa; en la B el beat casi no cambia y lo que avisa es la melodía.
 * I = intro · V = verso · R = precoro · C = coro · P = puente · F = final · N = el coro sin batería · T = solo el redoble del precoro, bajito.
 */
export const CANCIONES = {
  A: {
    I: { acordes: VUELTA_A, arpa: 1, fuerza: 0.05 },
    V: { acordes: VUELTA_A, bajo: [45, 41, 48, 43], bombo: [0, 10], caja: [4, 12], hats: 2, pulsa: 1, canta: [[2, 2, 64], [4, 2, 64], [6, 3, 62], [10, 4, 60], [18, 2, 60], [20, 2, 60], [22, 6, 57], [34, 2, 64], [36, 2, 64], [38, 3, 67], [42, 4, 64], [50, 2, 62], [52, 2, 62], [54, 6, 59]], tapa: 1500, fuerza: 0.075 },
    R: { acordes: [[57, 62, 65], [57, 62, 65], [57, 60, 65], [59, 62, 67]], bajo: [38, 38, 41, 43], bombo: [0, 4, 8, 12], sube: 1, canta: [[0, 6, 65], [8, 6, 69], [16, 6, 65], [24, 6, 69], [32, 6, 72], [40, 6, 69], [48, 6, 74], [56, 4, 71]], tapa: 2200, fuerza: 0.085 },
    C: CORO_A,
    P: { acordes: [[53, 57, 62], [52, 57, 60], [53, 58, 62], [52, 56, 59]], ancho: 1, oscuro: 1, canta: [[0, 14, 69], [16, 14, 72], [32, 14, 74], [48, 14, 71]], tapa: 1800, fuerza: 0.06 },
    F: { acordes: [[53, 57, 60], [55, 60, 64], [55, 59, 62], [57, 60, 64]], arpa: 1, ancho: 1, oscuro: 1, canta: GANCHO_A.slice(0, 4), tapa: 2500, fuerza: 0.055 },
    N: { ...CORO_A, bajo: null, bombo: null, caja: null, hats: 0, platillo: 0, oscuro: 1, tapa: 3000, fuerza: 0.06 },
    T: { acordes: [[57, 62, 65], [57, 62, 65], [57, 60, 65], [59, 62, 67]], sube: 1, fuerza: 0.027 },
  },
  B: {
    V: { ...BEAT_B, canta: [0, 1, 2, 3].flatMap((c) => RAPEA.map((p) => [c * 16 + p, 1, p > 11 ? 63 : 60])), tapa: 1300, fuerza: 0.09 },
    C: { ...BEAT_B, ancho: 1, canta: dosVeces(GANCHO_B), tapa: 4500, fuerza: 0.1 },
    P: { ...BEAT_B, bombo: [0], caja: [8], hats: 4, canta: [[0, 12, 68], [16, 12, 67], [32, 12, 65], [48, 12, 62]], oscuro: 1, tapa: 1800, fuerza: 0.075 },
    F: { acordes: VUELTA_B, bajo: [36, 32, 39, 34], arpa: 1, fuerza: 0.055 },
  },
}

/** Práctica Forma: qué tanto cambia una parte de otra (1 = lo de siempre · 0 = mismo volumen, mismo beat, mismo color). */
export const CONTRASTE = [1, 0.75, 0.5, 0.25, 0]
/** La parte, más parecida a las demás: `c` de CONTRASTE. La melodía y los acordes nunca cambian. */
function conContraste(x, c) {
  if (c === 1) return x
  const hacia = (v, a) => a + (v - a) * c
  const y = { ...x, fuerza: hacia(x.fuerza, 0.085), ...(x.canta ? { tapa: hacia(x.tapa, 2200) } : {}), ...(x.sube ? { sube: 0.35 + 0.65 * c } : {}) }
  if (c <= 0.75) y.platillo = 0
  // Desde la mitad, todas llevan el mismo beat (el precoro conserva su redoble).
  if (c <= 0.5 && !x.arpa) Object.assign(y, { hats: 2, caja: [4, 12], bombo: [0, 10], ...(x.bajo ? {} : { bajo: x.acordes.map((a) => a[0] - 12) }) })
  if (c <= 0.25) y.oscuro = 1
  return y
}

/** Con una altura, de cada parte suenan dos compases. */
export const MITAD = 2
/** Qué suena en cada altura del arco (P5.2), de casi nada a todo (`velo` = todo tapado desde esos Hz); y «Con qué sube»: la misma base con una sola cosa cambiada. */
const SOLO_BASE = { bombo: [0, 10], caja: [4, 12], hats: 4, grave: 1, pulsa: 1, tapa: 2200, velo: 1500, fuerza: 0.075 }
const ALTURAS = {
  1: { ancho: 1, oscuro: 1, tapa: 900, velo: 1200, fuerza: 0.045 },
  2: { arpa: 1, hats: 4, tapa: 1400, velo: 2000, fuerza: 0.06 },
  3: { bombo: [0, 10], caja: [4, 12], hats: 2, pulsa: 1, grave: 1, tapa: 2200, velo: 3000, fuerza: 0.078 },
  4: { bombo: [0, 6, 10], caja: [4, 12], hats: 2, pulsa: 1, grave: 1, arpa: 1, luz: 2600, tapa: 4200, fuerza: 0.096 },
  5: { bombo: [0, 6, 8, 14], caja: [4, 12], hats: 1, ancho: 1, grave: 1, arpa: 1, platillo: 1, tapa: 5200, fuerza: 0.12 },
  base: SOLO_BASE,
  cosas: { ...SOLO_BASE, arpa: 1, ancho: 1 },
  notas: { ...SOLO_BASE, hats: 1, bombo: [0, 3, 6, 10, 14], doble: 1 },
  agudo: { ...SOLO_BASE, sube8: 1 },
  brillo: { ...SOLO_BASE, tapa: 9000, luz: 5000, velo: 0 },
  fuerte: { ...SOLO_BASE, fuerza: 0.15 },
}
export const NIVELES_ALTURA = 5
/** Cuántos dB más fuerte suena la altura `b` que la `a`. */
export const saltoDb = (a, b = NIVELES_ALTURA) => 20 * Math.log10(ALTURAS[b].fuerza / ALTURAS[a].fuerza)
/** Los acordes y la melodía de una parte (dos compases; del precoro, los que avisan), con las capas de una altura. */
function conAltura(x, alto, id) {
  const de = id === 'R' ? PARTE - MITAD : 0
  const dos = (l) => l.slice(de, de + MITAD)
  const { grave, doble, sube8, ...capas } = ALTURAS[alto]
  const canta = (x.canta ?? []).filter(([p]) => p >= de * 16 && p < (de + MITAD) * 16).map(([p, d, m]) => [p - de * 16, d, m + (sube8 ? 12 : 0)])
  return {
    acordes: dos(x.acordes),
    ...(grave ? { bajo: dos(x.bajo ?? x.acordes.map((a) => a[0] - 12)) } : {}),
    canta: doble ? canta.flatMap(([p, d, m]) => (d > 1 ? [[p, d / 2, m], [p + d / 2, d / 2, m]] : [[p, d, m]])) : canta,
    ...capas,
  }
}

// ---------- Los sonidos ----------
/** Lo que canta cada letra: una vocal por nota. La melodía del segundo verso es la misma; lo que dice, no. */
const LETRAS = ['aoeaieoauei', 'eiaoueiaoia']
const VOCALES = { a: [800, 1250], e: [480, 1900], i: [310, 2300], o: [500, 900], u: [340, 760] }

const RUIDO = (() => {
  const r = azar(7)
  return Float32Array.from({ length: SR }, r)
})()

/** Un filtro de dos polos: lp | hp | bp. */
export function filtro(tipo, f, q = 0.9) {
  const w = (2 * Math.PI * Math.min(f, SR * 0.45)) / SR
  const [s, c] = [Math.sin(w), Math.cos(w)]
  const al = s / (2 * q)
  const a0 = 1 + al
  const [b0, b1, b2] = tipo === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : tipo === 'hp' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [al, 0, -al]
  const [B0, B1, B2, A1, A2] = [b0 / a0, b1 / a0, b2 / a0, (-2 * c) / a0, (1 - al) / a0]
  let [x1, x2, y1, y2] = [0, 0, 0, 0]
  return (x) => {
    const y = B0 * x + B1 * x1 + B2 * x2 - A1 * y1 - A2 * y2
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    return y
  }
}

/** Escalón sin chillido digital (polyBLEP). */
const blep = (p, dt) => (p < dt ? 2 * (p / dt) - (p / dt) ** 2 - 1 : p > 1 - dt ? ((p - 1) / dt) ** 2 + (2 * (p - 1)) / dt + 1 : 0)
export function sierra(f, fase = 0) {
  const dt = f / SR
  let p = fase
  return () => {
    const y = 2 * p - 1 - blep(p, dt)
    p += dt
    if (p >= 1) p -= 1
    return y
  }
}
function cuadrada(f) {
  const [a, b] = [sierra(f), sierra(f, 0.5)]
  return () => a() - b()
}
function triangulo(f) {
  const dt = f / SR
  let p = 0
  return () => {
    const y = 1 - 4 * Math.abs(p - 0.5)
    p = (p + dt) % 1
    return y
  }
}
const sumar = (l) => (l.length === 2 ? () => l[0]() + l[1]() : () => l.reduce((s, f) => s + f(), 0))
const soplo = (f, tipo) => {
  const pasa = filtro(tipo, f)
  let i = 0
  return () => pasa(RUIDO[i++ % SR])
}

/** Suma a `d`, desde `t` (s), lo que da `fn` con su envolvente: sube, se queda hasta `dura` y baja sola. */
export function pon(d, t, { sube, pico, dura, baja, fn }) {
  const i0 = Math.round(t * SR)
  const [n1, n2] = [sube * SR, Math.max(sube, dura) * SR]
  const cae = Math.exp(-1 / (baja * SR))
  let g = pico
  for (let i = 0; i0 + i < d.length; i++) {
    if (i > n2) g *= cae
    if (g < pico * 0.002) return
    d[i0 + i] += fn(i) * (i < n1 ? (pico * i) / n1 : g)
  }
}

export const bombo = (d, t, v) => {
  let fase = 0
  pon(d, t, { sube: 0.003, pico: 0.8 * v, dura: 0.03, baja: 0.07, fn: (i) => Math.sin((fase += (2 * Math.PI * (48 + 110 * Math.exp(-i / (0.02 * SR)))) / SR)) })
}
const caja = (d, t) => {
  pon(d, t, { sube: 0.002, pico: 0.75, dura: 0.002, baja: 0.05, fn: soplo(1700, 'bp') })
  pon(d, t, { sube: 0.002, pico: 0.25, dura: 0.01, baja: 0.03, fn: triangulo(190) })
}

/** Una voz que canta sin palabras: la nota y las dos zonas de su vocal. */
function canto(fuente, tapa, vocal) {
  const [f1, f2] = VOCALES[vocal]
  const [todo, uno, dos] = [filtro('lp', tapa), filtro('bp', f1, 4), filtro('bp', f2, 6)]
  return () => {
    const x = fuente()
    return 0.45 * todo(x) + 1.1 * uno(x) + 0.7 * dos(x)
  }
}

/** Los compases de `x.acordes` con sus capas, y su cola. `toca` (P5.3) = notas sueltas con el sonido del arpegio. */
export function armar(x, letra = 0) {
  const compases = x.acordes.length
  const N = Math.round(compases * COMPAS * SR)
  const d = new Float32Array(N + Math.round(COLA * SR))
  for (let k = 0; k < compases; k++) {
    const t = k * COMPAS
    const notas = x.acordes[k]
    const ultimo = k === compases - 1
    for (const p of x.bombo ?? []) if (!(x.sube && ultimo && p === 12)) bombo(d, t + p * P, x.sube ? 0.6 + k * 0.1 : 1)
    for (const p of x.caja ?? []) caja(d, t + p * P)
    if (x.hats) for (let p = 0; p < 16; p += x.hats) pon(d, t + p * P, { sube: 0.002, pico: p % 4 ? 0.1 : 0.17, dura: 0.002, baja: 0.012, fn: soplo(7500, 'hp') })
    if (x.sube) for (let p = 0; p < (ultimo ? 12 : 16); p += [4, 4, 2, 1][k]) pon(d, t + p * P, { sube: 0.002, pico: x.sube * (0.12 + 0.08 * k + 0.01 * p), dura: 0.002, baja: 0.03, fn: soplo(1900, 'bp') })
    if (x.bajo)
      for (const p of x.ancho ? [0, 6, 8, 14] : [0, 10]) {
        const [voz, pasa] = [sierra(hz(x.bajo[k])), filtro('lp', 500)]
        pon(d, t + p * P, { sube: 0.008, pico: 0.3, dura: P * (p ? 1.8 : 5), baja: 0.03, fn: () => pasa(voz()) })
      }
    if (x.arpa) for (let p = 0; p < 16; p += 2) pon(d, t + p * P, { sube: 0.004, pico: 0.16, dura: 0.01, baja: 0.16, fn: triangulo(hz(notas[[0, 1, 2, 1][(p / 2) % 4]] + 12)) })
    if (x.pulsa)
      for (const p of [0, 3, 6, 11]) {
        const [voz, pasa] = [sumar(notas.map((m, i) => sierra(hz(m), i * 0.37))), filtro('lp', x.luz ?? 1100)]
        pon(d, t + p * P, { sube: 0.005, pico: 0.055, dura: P * 1.4, baja: 0.05, fn: () => pasa(voz()) })
      }
    if (x.ancho || x.sube) {
      const voz = sumar(notas.flatMap((m, i) => [0.996, 1.004].map((c, j) => sierra(hz(m) * c, (i * 0.37 + j * 0.61) % 1))))
      const pasa = filtro('lp', x.oscuro ? 800 : x.sube ? 700 + 500 * k : 3200)
      pon(d, t, { sube: x.oscuro ? 0.25 : 0.02, pico: 0.04, dura: COMPAS - 0.12, baja: 0.05, fn: () => pasa(voz()) })
    }
  }
  if (x.platillo) pon(d, 0, { sube: 0.002, pico: 0.35, dura: 0.002, baja: 0.45, fn: soplo(4500, 'hp') })
  // El precoro se va llenando y se calla un tiempo antes de lo que sigue.
  if (x.sube) {
    const dura = 2 * COMPAS - 4 * P
    let [bajo, banda] = [0, 0]
    pon(d, 2 * COMPAS, {
      sube: 0.002,
      pico: 0.3 * x.sube,
      dura,
      baja: 0.005,
      fn: (i) => {
        const u = Math.min(1, i / SR / dura)
        const f = 2 * Math.sin((Math.PI * 500 * 14 ** u) / SR)
        bajo += f * banda
        banda += f * (RUIDO[i % SR] - bajo - banda)
        return banda * 1000 ** (u - 1)
      },
    })
  }
  const dice = LETRAS[letra % LETRAS.length]
  ;(x.canta ?? []).forEach(([p, dura, m], i) => {
    const voz = sumar([cuadrada(hz(m)), sierra(hz(m) * 1.0035), ...(x.ancho && !x.oscuro ? [sierra(hz(m - 12))] : [])])
    pon(d, p * P, { sube: 0.012, pico: 0.17, dura: dura * P * 0.85, baja: 0.05, fn: canto(voz, x.tapa, dice[i % dice.length]) })
  })
  for (const [p, , m] of x.toca ?? []) pon(d, p * P, { sube: 0.004, pico: 0.16, dura: 0.01, baja: 0.16, fn: triangulo(hz(m)) })
  // El velo (P5.2): todo pasa por un filtro, como cuando se cierra uno en la mezcla.
  if (x.velo) {
    const pasa = filtro('lp', x.velo)
    for (let i = 0; i < d.length; i++) d[i] = pasa(d[i])
  }
  // Cada parte a su volumen (el de sus compases), sin picos de más.
  let e = 0
  for (let i = 0; i < N; i++) e += d[i] * d[i]
  const g = x.fuerza / Math.sqrt(e / N)
  for (let i = 0; i < d.length; i++) {
    const v = d[i] * g
    d[i] = Math.abs(v) < 0.6 ? v : Math.sign(v) * (0.6 + 0.35 * Math.tanh((Math.abs(v) - 0.6) / 0.35))
  }
  return d
}

const hechas = new Map()
/** Cuántas muestras se guardan: unos tres minutos y medio. */
const CABEN = 210 * SR
/** Cuántos compases trae una parte: con `alto`, dos. */
export const compasesDe = ({ alto }) => (alto ? MITAD : PARTE)
/** Una parte: cuatro compases y su cola. `letra` = qué dice (0, 1…); `dif` = Contraste de la práctica (1–5); `alto` = su energía (P5.2: 1–5, dos compases). Se calcula una vez. */
export function parteDe({ cancion = 'A', id, letra = 0, dif = 1, alto }) {
  const x = CANCIONES[cancion][id]
  const clave = [cancion, id, id === 'V' ? letra % LETRAS.length : 0, dif, alto].join()
  let d = hechas.get(clave)
  // La que se acaba de usar pasa al final: solo se guardan las últimas.
  if (d) hechas.delete(clave)
  else {
    d = armar(alto ? conAltura(x, alto, id) : conContraste(x, CONTRASTE[dif - 1]), id === 'V' ? letra : 0)
    let van = d.length + [...hechas.values()].reduce((s, y) => s + y.length, 0)
    for (const [k, y] of hechas) {
      if (van <= CABEN) break
      van -= y.length
      hechas.delete(k)
    }
  }
  hechas.set(clave, d)
  return d
}

/** En qué compás de la parte entra un pedazo de `n` compases que ya lleva `van`: del precoro corto se oye el final, que es el que avisa. */
export const compasDe = (id, van, n) => (id === 'R' && n < PARTE ? PARTE - n : van % PARTE)

/**
 * Un pedazo de canción: { cancion, mapa: [[parte, compases], …], dif, corta }. Un verso de más de cuatro compases sigue con otra letra
 * (`igual: true` = siempre la misma). `corta` = se acaba de tajo, sin cola. `final` = de cada parte, sus últimos compases.
 * Con energía (P5.2): [parte, compases, alto, hueco] — alto 1–5 y, al final, `hueco` tiempos de silencio.
 */
function forma({ cancion = 'A', mapa, dif = 1, corta = false, igual = false, final = false }) {
  const compas = Math.round(COMPAS * SR)
  const total = mapa.reduce((s, [, n]) => s + n, 0) * compas
  const cola = Math.round(COLA * SR)
  const d = new Float32Array(total + (corta ? 0 : cola))
  let i0 = 0
  let versos = 0
  for (const [id, n, alto, hueco = 0] of mapa) {
    const trae = compasesDe({ alto })
    for (let k = 0; k < n; k += trae) {
      const suena = Math.min(trae, n - k)
      const desde = (final ? trae - suena : alto ? 0 : compasDe(id, k, suena)) * compas
      const p = parteDe({ cancion, id, letra: igual || id !== 'V' ? 0 : versos++, dif, alto })
      const calla = k + suena >= n ? Math.round((hueco * compas) / 4) : 0
      // Si llega al final de la parte, deja su cola; una a medias (o con un hueco) se funde en 10 ms.
      const entera = !calla && desde + suena * compas >= trae * COMPAS * SR - 4
      const largo = entera ? p.length - desde : suena * compas - calla
      for (let i = 0; i < largo && i0 + i < d.length; i++) d[i0 + i] += p[desde + i] * (entera ? 1 : Math.min(1, (largo - i) / 441)) * (desde ? Math.min(1, i / 180) : 1)
      i0 += suena * compas
    }
  }
  if (corta) for (let i = 1; i <= 220; i++) d[d.length - i] *= i / 220
  return d
}
registrar({ forma })

/** Un sonido para el contenido: tramo([['V', 4], ['C', 4]], { cancion: 'B' }, 'Escuchar'). */
export const tramo = (mapa, opciones = {}, etiqueta) => ({ bufer: { id: 'forma', mapa, ...opciones }, ...(etiqueta ? { etiqueta } : {}) })
