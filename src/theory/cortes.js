// LO QUE PASA UNA SOLA VEZ (P2.11): la subida con un filtro que se abre, el stutter y los sonidos al revés. Se calculan
// aquí muestra a muestra (un sonido solo se puede voltear si ya se tiene entero) y audio/bufer.js los toca.
// Sin dependencias del navegador: se prueba en node (docs/pruebas/modulacion.mjs).

export const SR = 44100
/** Un tiempo a 120 BPM (s). */
export const TIEMPO = 0.5
/** Puntos de la curva que se dibuja (S16): 8 por compás. */
export const PUNTOS = 16

/** Ruido repetible (−1…1): el mismo sonido siempre. */
export const azar = (x) => () => {
  x = (x * 16807) % 2147483647
  return x / 1073741823.5 - 1
}

/** Suma un sonido a `d` desde `t0` (s): `fn(t)` por muestra, con orillas de 3 y 10 ms para que no truene. */
function pon(d, t0, dur, fn) {
  const i0 = Math.round(t0 * SR)
  const L = Math.round(dur * SR)
  for (let i = 0; i < L; i++) {
    const y = fn(i / SR) * Math.min(1, i / (0.003 * SR), (L - i) / (0.01 * SR))
    const j = i0 + i
    if (j >= 0 && j < d.length) d[j] += y
  }
}

/** Una sierra sin el chillido digital (polyBLEP). */
function sierra(hz, fase = 0) {
  const dt = hz / SR
  let p = fase
  return () => {
    let y = 2 * p - 1
    if (p < dt) y -= 2 * (p / dt) - (p / dt) ** 2 - 1
    else if (p > 1 - dt) y -= ((p - 1) / dt) ** 2 + (2 * (p - 1)) / dt + 1
    p += dt
    if (p >= 1) p -= 1
    return y
  }
}

const ACORDES = [
  [110, 220, 261.63, 329.63, 392],
  [87.31, 220, 261.63, 329.63, 349.23],
]
function pad(d, t0, dur, notas) {
  const voces = notas.flatMap((hz, i) => [sierra(hz * 1.003, (i * 0.37) % 1), sierra(hz * 0.997, (i * 0.61 + 0.2) % 1)])
  pon(d, t0, dur, () => 0.05 * voces.reduce((s, v) => s + v(), 0))
}
const bombo = (d, t0) => pon(d, t0, 0.3, (t) => 0.7 * Math.sin(2 * Math.PI * (48 * t + 2.6 * (1 - Math.exp(-t * 38)))) * Math.exp(-t / 0.13))
const caja = (d, t0, r, v = 0.28) => pon(d, t0, 0.35, (t) => v * (r() + 0.8 * Math.sin(2 * Math.PI * 190 * t)) * Math.exp(-t / 0.06))
function agudo(d, t0, r, v, cae, dur) {
  let b = 0
  pon(d, t0, dur, (t) => {
    const x = r()
    const y = x - b
    b = x
    return y * v * Math.exp(-t / cae)
  })
}

/** Al revés. */
export const voltear = (d) => Float32Array.from(d).reverse()

/** El platillo de la transición: `PLATILLO` tiempos de largo. Volteado, crece hasta su final. */
export const PLATILLO = 3
function platillo(dur = PLATILLO * TIEMPO) {
  const d = new Float32Array(Math.round(dur * SR))
  agudo(d, 0, azar(21), 0.26, 0.42, dur)
  return d
}

/** La altura del filtro (0 cerrado – 1 abierto) → Hz. */
export const hzDe = (h) => 180 * 100 ** Math.max(0, Math.min(1, h))
/** La altura de la curva dibujada en `u` (0–1 de la subida). */
export function alturaEn(curva, u) {
  const p = Math.max(0, Math.min(curva.length - 1, u * curva.length - 0.5))
  const i = Math.floor(p)
  return curva[i] + (curva[Math.min(curva.length - 1, i + 1)] - curva[i]) * (p - i)
}
/** Una subida buena: casi cerrada y se abre al final. */
export const SUBIDA = Array.from({ length: PUNTOS }, (_, i) => Math.round((0.12 + 0.88 * (i / (PUNTOS - 1)) ** 2) * 100) / 100)

/**
 * Qué le falla a una subida dibujada: 'plana' (no se mueve) | 'abierta' (empieza ya abierta) | 'pronto' (se abrió antes de
 * tiempo) | 'corta' (no termina de abrir) | null.
 */
export function fallaSubida(c) {
  const m = (a, b) => c.slice(a, b).reduce((x, y) => x + y, 0) / (b - a)
  const [ini, medio, fin] = [m(0, 4), m(6, 10), m(13, 16)]
  if (ini > 0.6) return 'abierta'
  if (fin - ini < 0.2) return 'plana'
  if (medio > 0.8) return 'pronto'
  if (fin < 0.7) return 'corta'
  return null
}

/** Qué le falla a la transición armada: dónde termina el platillo (`fin`, en pasos; 0 = el 1) y el stutter. */
export const fallaTransicion = ({ fin, stutter }) => (fin > 0 ? 'tarde' : fin < 0 ? 'hueco' : !stutter ? 'sincorte' : null)

/** Cuánto dura una transición (s) y dónde entra el beat. */
export const duracionTransicion = ({ subida = 1, beat = 1 }) => ({ entra: subida * 4 * TIEMPO, total: (subida + beat) * 4 * TIEMPO })

/**
 * Acordes con palmas y, en el 1, el beat. Opciones:
 *  - subida, beat: compases de cada parte · curva: el filtro de los acordes durante la subida (sin ella, abierto)
 *  - stutter: 0 | 2 | 4 | 8 → el último tiempo se corta en ese número de pedacitos y se repite el primero
 *  - reves: el platillo al revés termina en ese paso contado desde el 1 (0 = justo; 2 = dos pasos tarde)
 *  - chorus: true → los acordes, con una copia que se mueve
 */
function transicion({ subida = 1, beat = 1, curva = null, stutter = 0, reves = null, chorus = false }) {
  const { entra, total } = duracionTransicion({ subida, beat })
  const N = Math.round(total * SR)
  const corte = Math.round(entra * SR)
  const r = azar(7)
  let y = new Float32Array(N)
  for (let i = 0; i < subida + beat; i++) pad(y, i * 4 * TIEMPO, 4 * TIEMPO, ACORDES[i % 2])
  if (chorus) y = conChorus(y)
  // El filtro que se abre: un pasa-bajos que relee la curva cada 32 muestras.
  if (curva) {
    let [a, b, G] = [0, 0, 0]
    const k = 0.8
    for (let i = 0; i < N; i++) {
      if (i % 32 === 0) G = Math.tan((Math.PI * Math.min(18000, i < corte ? hzDe(alturaEn(curva, i / corte)) : 18000)) / SR)
      const h = (y[i] - (k + G) * a - b) / (1 + G * (G + k))
      const bp = G * h + a
      const lp = G * bp + b
      a = G * h + bp
      b = G * bp + lp
      y[i] = lp
    }
  }
  for (let i = 0; i < subida * 4; i++) caja(y, i * TIEMPO, r, 0.16)
  if (stutter) {
    const i0 = corte - Math.round(TIEMPO * SR)
    const L = Math.floor((TIEMPO * SR) / stutter)
    const trozo = y.slice(i0, i0 + L)
    for (let i = i0; i < corte; i++) {
      const j = (i - i0) % L
      y[i] = trozo[j] * Math.min(1, j / 80, (L - j) / 120)
    }
  }
  for (let i = 0; i < beat * 4; i++) {
    bombo(y, entra + i * TIEMPO)
    if (i % 2) caja(y, entra + i * TIEMPO, r)
    agudo(y, entra + (i + 0.5) * TIEMPO, r, 0.12, 0.03, 0.08)
  }
  if (reves !== null) {
    const p = voltear(platillo())
    const i0 = corte + Math.round((reves * TIEMPO * SR) / 4) - p.length
    for (let i = 0; i < p.length; i++) if (i0 + i >= 0 && i0 + i < N) y[i0 + i] += p[i] * Math.min(1, (p.length - i) / 60)
  }
  return y
}

/** El chorus de siempre (18 ms, va y viene), a mano. */
function conChorus(x) {
  return x.map((v, i) => {
    const p = i - ((18 + 4.5 * Math.sin((2 * Math.PI * 0.9 * i) / SR)) * SR) / 1000
    if (p < 0) return v
    const e = Math.floor(p)
    return 0.72 * (v + x[e] * (1 - (p - e)) + (x[e + 1] ?? 0) * (p - e))
  })
}

/** «So-la», cantada por una voz de robot: una sierra por tres filtros de boca y una «s» de ruido. */
function palabra() {
  const d = new Float32Array(Math.round(0.62 * SR))
  agudo(d, 0, azar(5), 0.16, 0.09, 0.11)
  const boca = (t0, dur, hz, formantes) => {
    const v = sierra(hz)
    const bandas = formantes.map(([f, q, gan]) => {
      const w = (2 * Math.PI * f) / SR
      const al = Math.sin(w) / (2 * q)
      return { b: (al / (1 + al)) * gan, a1: (-2 * Math.cos(w)) / (1 + al), a2: (1 - al) / (1 + al), x1: 0, x2: 0, y1: 0, y2: 0 }
    })
    pon(d, t0, dur, (t) => {
      const x = v()
      let s = 0
      for (const f of bandas) {
        const y = f.b * (x - f.x2) - f.a1 * f.y1 - f.a2 * f.y2
        Object.assign(f, { x2: f.x1, x1: x, y2: f.y1, y1: y })
        s += y
      }
      return 0.9 * s * Math.min(1, t / 0.03, (dur - t) / 0.06)
    })
  }
  boca(0.08, 0.22, 196, [[570, 8, 1], [840, 10, 0.6], [2410, 12, 0.3]])
  boca(0.3, 0.32, 220, [[730, 8, 1], [1090, 10, 0.6], [2440, 12, 0.3]])
  return d
}

/** Unos ecos detrás de un sonido (cada `cada` s, cada vez más bajitos). */
function conEcos(x, { cada = 0.25, feedback = 0.6, cola = 1.5 } = {}) {
  const d = new Float32Array(x.length + Math.round(cola * SR))
  for (let n = 0, v = 1; v > 0.03; n++, v = 0.75 * feedback ** n) {
    const i0 = Math.round(n * cada * SR)
    for (let i = 0; i < x.length && i0 + i < d.length; i++) d[i0 + i] += x[i] * v
  }
  return d
}

/** Un golpe de caja en un cuarto: con su cola. */
function golpeCaja() {
  const d = new Float32Array(Math.round(0.8 * SR))
  const r = azar(3)
  caja(d, 0, r, 0.45)
  pon(d, 0.01, 0.78, (t) => 0.13 * r() * Math.exp(-t / 0.2))
  return d
}

const MUESTRAS = {
  platillo: () => [platillo(1.3), null],
  caja: () => [golpeCaja(), null],
  // El eco al revés: se voltea la palabra, se le ponen ecos y se vuelve a voltear. La palabra queda al derecho y los ecos, antes.
  voz: () => [conEcos(palabra()), voltear(conEcos(voltear(palabra())))],
}
/** El hueco entre el sonido normal y el volteado (s). */
const HUECO = 0.35
/** Un sonido normal y, luego, al revés. */
function espejo({ que }) {
  const [normal, otro] = MUESTRAS[que]()
  const reves = otro ?? voltear(normal)
  const i0 = normal.length + Math.round(HUECO * SR)
  const d = new Float32Array(i0 + reves.length)
  d.set(normal)
  d.set(reves, i0)
  return d
}

const HACER = { transicion, espejo }
/** Otros sonidos calculados (theory/samples.js, P3.11): `{ id: (opciones) => Float32Array }`. */
export const registrar = (mas) => Object.assign(HACER, mas)
const guardados = new Map()
/** El sonido de un `bufer` ({ id: 'transicion' | 'espejo', …opciones }), calculado una vez. */
export function muestrasDe(bufer) {
  const clave = JSON.stringify(bufer)
  let d = guardados.get(clave)
  if (!d) {
    d = HACER[bufer.id](bufer)
    // Al dibujar una subida cada trazo es otro sonido: solo se guardan los últimos.
    if (guardados.size > 16) guardados.delete(guardados.keys().next().value)
    guardados.set(clave, d)
  }
  return d
}

/** El contorno (0–1) en `n` tramos: para dibujar la onda. */
export function contorno(d, n = 90) {
  const c = Array.from({ length: n }, (_, k) => {
    let m = 0
    for (let i = Math.floor((k * d.length) / n); i < Math.floor(((k + 1) * d.length) / n); i++) m = Math.max(m, Math.abs(d[i]))
    return m
  })
  const tope = Math.max(...c, 1e-6)
  return c.map((x) => x / tope)
}
