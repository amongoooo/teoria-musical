// EL ANCHO (P4.5 «Estéreo y mono»; propuesta aprobada: https://claude.ai/artifact/B93dTyNACjmyyrxoN1FMTE). Un sonido de dos lados es
// lo que tienen igual (`m`) y lo que cambia de uno al otro (`s`): izquierda = m + s, derecha = m − s, y en una sola bocina queda m.
// Aquí se calculan los sonidos, las tres maneras de abrirlos, el ancho por zonas de una mezcla y cuánto se pierde al juntar los lados.
// Sin dependencias del navegador: se prueba en node (docs/pruebas/estereo.mjs) y lo toca audio/bufer.js.
import { SR, azar, registrar } from './cortes.js'

const TAU = 2 * Math.PI
export const BPM_ANCHO = 92
export const PASO = 15 / BPM_ANCHO
/** Un compás y dos (muestras). */
export const UNO = Math.round(16 * PASO * SR)
export const LARGO = 2 * UNO

export const hz = (m) => 440 * 2 ** ((m - 69) / 12)
export const dB = (x) => 10 * Math.log10(Math.max(x, 1e-9))
const entre = (v, a, b) => Math.max(a, Math.min(b, v))
export const vacia = () => new Float32Array(LARGO)
/** Calcula una sola vez por clave. */
export const unaVez = (f) => {
  const hechos = new Map()
  return (...a) => {
    const k = a.join()
    if (!hechos.has(k)) hechos.set(k, f(...a))
    return hechos.get(k)
  }
}

// ---------------------------------------------------------------------------
// Los sonidos
// ---------------------------------------------------------------------------
/** Suma f(segundos) desde un paso; lo que se pasa del final cae en el principio, para que el bucle no se note. */
export function pon(d, paso, seg, f) {
  const a = Math.round(paso * PASO * SR)
  const L = Math.round(seg * SR)
  for (let i = 0; i < L; i++) d[(a + i + LARGO) % LARGO] += f(i / SR) * Math.min(1, i / 60, (L - i) / 400)
}

/** Una sierra tapada. `cents`, `tarde` y `fase` cambian un poco en cada toma. */
export function nota(d, m, paso, pasos, { cents = 0, tarde = 0, fase = 0, vol = 0.1, tapa = 0.3, ataque = 0.01, cae = 0, vib = 0 }) {
  const f = hz(m + cents / 100)
  let [ph, a, b] = [fase, 0, 0]
  pon(d, paso + tarde / PASO, pasos * PASO, (t) => {
    const dt = (f * (1 + vib * Math.sin(TAU * 5.2 * t + fase * 9) * Math.min(1, t * 3))) / SR
    ph += dt
    if (ph >= 1) ph -= 1
    let s = 2 * ph - 1
    if (ph < dt) {
      const z = ph / dt
      s -= z + z - z * z - 1
    } else if (ph > 1 - dt) {
      const z = (ph - 1) / dt
      s -= z * z + z + z + 1
    }
    a += tapa * (s - a)
    b += tapa * (a - b)
    return vol * b * Math.min(1, t / ataque) * (cae ? Math.exp(-t / cae) : 1)
  })
}

const ACORDES = [
  [57, 60, 64, 69],
  [53, 60, 65, 69],
]
const MELODIA = [[0, 3, 76], [3, 3, 74], [6, 2, 72], [8, 6, 69], [16, 3, 72], [19, 3, 74], [22, 2, 72], [24, 6, 77]]
const BAJO = [[0, 6, 33], [7, 3, 33], [10, 5, 33], [16, 6, 29], [23, 3, 29], [26, 5, 29]]
/** Lo que cambia de una toma a otra: nunca salen idénticas. */
const TOMAS = [{ c: -5, t: 0, f: 0.13 }, { c: 6, t: 0.009, f: 0.61 }]
const TOCA = {
  pad(d, o) {
    ACORDES.forEach((notas, q) => notas.forEach((m, j) => nota(d, m, q * 16, 16, { cents: o.c + j, tarde: o.t, fase: (o.f + j * 0.27) % 1, vol: 0.12, tapa: 0.16, ataque: 0.12 })))
  },
  melodia(d, o) {
    MELODIA.forEach(([p, l, m], j) => nota(d, m, p, l * 0.95, { cents: o.c, tarde: o.t * (1 + (j % 3) / 3), fase: (o.f + j * 0.31) % 1, vol: 0.24, tapa: 0.34, vib: 0.004 }))
  },
  acordes(d, o) {
    for (const p of [0, 3, 6, 10, 16, 19, 22, 26])
      ACORDES[p < 16 ? 0 : 1].forEach((m, j) =>
        nota(d, m, p, 5, { cents: o.c + j, tarde: o.t + (j * 0.004 * (o.t ? 2 : 1)), fase: (o.f + j * 0.27 + p * 0.11) % 1, vol: 0.2, tapa: 0.3, cae: 0.28 }),
      )
  },
  bajo(d) {
    for (const [p, l, m] of BAJO) pon(d, p, l * PASO, (t) => 0.26 * Math.tanh(1.5 * Math.sin(TAU * hz(m) * t)) * Math.min(1, t / 0.008) * Math.exp(-t / 0.7))
  },
}
const toca = unaVez((que, k = 0) => {
  const d = vacia()
  TOCA[que](d, TOMAS[k])
  return d
})

/** Bombo, caja y hats, al centro. */
const beat = unaVez((hats) => {
  const d = vacia()
  const r = azar(77)
  for (const c of [0, 16]) {
    for (const p of [0, 7, 10]) pon(d, c + p, 0.3, (t) => 0.4 * Math.sin(TAU * (48 * t + 5 * (1 - Math.exp(-t / 0.028)))) * Math.exp(-t / 0.13))
    for (const p of [4, 12]) {
      let l = 0
      pon(d, c + p, 0.22, (t) => {
        l += 0.5 * (r() - l)
        return (0.24 * l + 0.11 * Math.sin(TAU * 190 * t)) * Math.exp(-t / 0.06)
      })
    }
    for (let p = 0; p < 16; p += 2) {
      let a = 0
      pon(d, c + p, 0.07, (t) => {
        const x = r()
        const y = x - a
        a = x
        return hats * y * Math.exp(-t / 0.02)
      })
    }
  }
  return d
})

/**
 * El mismo sonido con otra fase en cada frecuencia: igual de fuerte, pero distinto (un pasa-todo por polo, en bucle). Se le quita lo que
 * aún se parezca al original: así los dos lados pesan lo mismo.
 */
function girar(x, polos) {
  let d = x
  for (const f of polos) {
    const t = Math.tan((Math.PI * f) / SR)
    const a = (t - 1) / (t + 1)
    const o = vacia()
    let [x1, y1] = [0, 0]
    for (let v = 0; v < 2; v++)
      for (let i = 0; i < LARGO; i++) {
        const y = a * d[i] + x1 - a * y1
        x1 = d[i]
        y1 = y
        if (v) o[i] = y
      }
    d = o
  }
  return sinParecido(d, [x], x)
}
function suma(a, b) {
  let e = 0
  for (let i = 0; i < a.length; i++) e += a[i] * b[i]
  return e
}
/** Le quita a `d` lo que se parezca a cada uno de `otros` y lo deja tan fuerte como `x`. */
function sinParecido(d, otros, x) {
  const o = Float32Array.from(d)
  for (let v = 0; v < (otros.length > 1 ? 4 : 1); v++)
    for (const y of otros) {
      const k = suma(o, y) / suma(y, y)
      for (let i = 0; i < o.length; i++) o[i] -= k * y[i]
    }
  const g = Math.sqrt(suma(x, x) / suma(o, o))
  return o.map((z) => z * g)
}

// ---------------------------------------------------------------------------
// Abrir un sonido (S52)
// ---------------------------------------------------------------------------
export const MANERAS = {
  tarde: { nombre: 'Copia tarde', hace: 'Un lado llega **11 milésimas** después que el otro.' },
  tomas: { nombre: 'Dos tomas', hace: 'La misma parte tocada **dos veces**, una en cada lado.' },
  reves: { nombre: 'Al revés', hace: 'Lo que un lado empuja, el otro **lo jala**.' },
}
const TARDE = Math.round(0.011 * SR)
/** Lo fuerte que suena siempre, abierto como sea (RMS de los dos lados). */
const FUERTE = 0.13
/** Dónde gira cada sonido «al revés», para que los dos lados pesen parecido. */
const POLOS = { pad: [300], acordes: [300], melodia: [180, 700, 2400], bajo: [45] }

/** Los dos ingredientes de cada manera; `parteDe` dice cuánto lleva de cada uno lo igual y lo distinto. */
const ingredientes = unaVez((que, manera) => {
  const a = toca(que)
  if (manera === 'tarde') return [a, a.map((_, i) => a[(i - TARDE + LARGO) % LARGO])]
  if (manera === 'reves') return [a, girar(a, POLOS[que])]
  const b = toca(que, 1)
  return [a.map((x, i) => (x + b[i]) / 2), a.map((x, i) => (x - b[i]) / 2)]
})
const PARTES = {
  // El lado de la copia, tan fuerte como el otro.
  tarde: (w, total) => {
    const k = Math.sqrt(total[0] / energia(total, [1 - w, w]))
    return [[(1 + k * (1 - w)) / 2, (k * w) / 2], [(1 - k * (1 - w)) / 2, (-k * w) / 2]]
  },
  tomas: (w) => [[1, 0], [0, w]],
  reves: (w) => [[Math.cos((w * Math.PI) / 2), 0], [0, Math.sin((w * Math.PI) / 2)]],
}

/** Las barras de grave a agudo con las que se ve lo que queda. */
export const BARRAS = 30
export const F = 4096
const [HZ0, HZ1, VENTANAS] = [150, 5000, 24]
const SENO = Float32Array.from({ length: F / 2 }, (_, i) => Math.sin((TAU * i) / F))
const COSENO = Float32Array.from({ length: F / 2 }, (_, i) => Math.cos((TAU * i) / F))
export function fft(re, im) {
  for (let i = 1, j = 0; i < F; i++) {
    let b = F >> 1
    for (; j & b; b >>= 1) j ^= b
    j ^= b
    if (i < j) {
      ;[re[i], re[j]] = [re[j], re[i]]
      ;[im[i], im[j]] = [im[j], im[i]]
    }
  }
  for (let L = 2; L <= F; L *= 2)
    for (let i = 0, h = L / 2, p = F / L; i < F; i += L)
      for (let k = 0; k < h; k++) {
        const [c, s, q, r] = [COSENO[k * p], -SENO[k * p], i + k + h, i + k]
        const x = re[q] * c - im[q] * s
        const y = re[q] * s + im[q] * c
        re[q] = re[r] - x
        im[q] = im[r] - y
        re[r] += x
        im[r] += y
      }
}
/**
 * La energía de los dos ingredientes, y cuánto se parecen, en cada barra y en total: [[uu, vv, uv] × 30, y el total]. Con eso, medir un ancho
 * es una suma: no hay que volver a calcular el sonido mientras el dedo se mueve.
 */
const energias = unaVez((que, manera) => {
  const [u, v] = ingredientes(que, manera)
  const e = Array.from({ length: BARRAS + 1 }, () => [0, 0, 0])
  const [re, im] = [new Float32Array(F), new Float32Array(F)]
  for (let n = 0; n < VENTANAS; n++) {
    const a = Math.floor((n * LARGO) / VENTANAS)
    // Los dos juntos en una sola transformada: parte real y parte imaginaria.
    for (let i = 0; i < F; i++) {
      const w = 0.5 - 0.5 * Math.cos((TAU * i) / F)
      re[i] = u[(a + i) % LARGO] * w
      im[i] = v[(a + i) % LARGO] * w
    }
    fft(re, im)
    for (let k = Math.ceil((HZ0 * F) / SR); k < (HZ1 * F) / SR; k++) {
      const b = Math.floor((Math.log((k * SR) / F / HZ0) / Math.log(HZ1 / HZ0)) * BARRAS)
      if (b < 0 || b >= BARRAS) continue
      const q = F - k
      const [ur, ui, vr, vi] = [(re[k] + re[q]) / 2, (im[k] - im[q]) / 2, (im[k] + im[q]) / 2, (re[q] - re[k]) / 2]
      e[b][0] += ur * ur + ui * ui
      e[b][1] += vr * vr + vi * vi
      e[b][2] += ur * vr + ui * vi
    }
  }
  const t = e[BARRAS]
  for (let i = 0; i < LARGO; i++) {
    t[0] += u[i] * u[i]
    t[1] += v[i] * v[i]
    t[2] += u[i] * v[i]
  }
  return e
})
const energia = ([uu, vv, uv], [a, b]) => a * a * uu + b * b * vv + 2 * a * b * uv

/** Lo igual y lo distinto de un sonido abierto `w` (0–1): cuánto lleva cada uno de sus dos ingredientes, siempre igual de fuerte. */
function mitades(que, manera, w) {
  const total = energias(que, manera)[BARRAS]
  const partes = PARTES[manera](w, total)
  const g = FUERTE / Math.sqrt((energia(total, partes[0]) + energia(total, partes[1])) / LARGO)
  return partes.map((p) => p.map((x) => x * g))
}

/**
 * Qué tan ancho suena y qué queda en una bocina: { ancho (0 = igual en los dos lados · 0,5 = distintos · 1 = al revés), pierde (dB), hueco (dB
 * en la barra que más pierde), barras: [{ alto 0–1, queda 0–1 }] }.
 */
export function medir({ que, manera, w }) {
  const e = energias(que, manera)
  const partes = PARTES[manera](w, e[BARRAS])
  const pares = e.map((x) => partes.map((p) => Math.max(0, energia(x, p))))
  const [m, s] = pares[BARRAS]
  const zonas = pares.slice(0, BARRAS)
  const max = Math.max(...zonas.map(([a, b]) => a + b))
  const queda = ([a, b]) => a / Math.max(a + b, 1e-12)
  return {
    ancho: s / (m + s),
    pierde: -dB(m / (m + s)),
    hueco: Math.max(...zonas.filter(([a, b]) => dB((a + b) / max) > -20).map((z) => -dB(queda(z)))),
    barras: zonas.map((z) => ({ alto: entre(1 + dB((z[0] + z[1]) / max) / 42, 0, 1), queda: queda(z) })),
  }
}

const [CERRADO, HUECO, PIERDE] = [0.18, 6.5, 3.4]
/** Qué le falta a un sonido abierto: 'hueco' (se vacían unas notas) | 'pierde' (se va) | 'cerrado' (ya no está abierto) | null. */
export function fallaAncho(x) {
  const { ancho, pierde, hueco } = medir(x)
  if (hueco > HUECO && hueco - pierde > 4) return 'hueco'
  if (pierde > PIERDE || hueco > HUECO) return 'pierde'
  return ancho < CERRADO ? 'cerrado' : null
}
export const AVISO_ANCHO = {
  pierde: 'En una bocina todavía **se va**. Ciérrala un poco, o ábrela de otra manera.',
  hueco: 'No se va, pero queda **hueca**: mira las barras que se vaciaron.',
  cerrado: 'Aguanta, pero ya **casi no está abierta**.',
}

/** La nube: `n` puntos [de lado, hacia arriba] desde la muestra `desde`, uno cada `salto`. */
export function nube({ que, manera, w }, n, desde, salto) {
  const [u, v] = ingredientes(que, manera)
  const [[a, b], [c, d]] = mitades(que, manera, w)
  return Array.from({ length: n }, (_, i) => {
    const j = (desde + i * salto) % LARGO
    return [-(c * u[j] + d * v[j]), a * u[j] + b * v[j]]
  })
}

/** El sonido de un `bufer` con sus dos lados: el izquierdo y, en `derecha`, el otro (audio/bufer.js). */
function dosLados(n, f) {
  const izq = new Float32Array(n)
  const der = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const [m, s] = f(i)
    izq[i] = m + s
    der[i] = m - s
  }
  izq.derecha = der
  return izq
}

const CON_BEAT = 0.8
/** { id: 'abierto', que, manera, w, una (en una sola bocina), beat } */
function abierto({ que, manera, w, una = false, beat: conBeat = false }) {
  const [u, v] = ingredientes(que, manera)
  const [[a, b], [c, d]] = mitades(que, manera, w)
  const ritmo = conBeat ? beat(0.035) : null
  return dosLados(LARGO, (i) => [a * u[i] + b * v[i] + (ritmo ? CON_BEAT * ritmo[i] : 0), una ? 0 : c * u[i] + d * v[i]])
}

// ---------------------------------------------------------------------------
// El ancho por zonas (S53)
// ---------------------------------------------------------------------------
export const ZONAS = [
  { id: 'agudos', nombre: 'Agudos' },
  { id: 'medios', nombre: 'Medios' },
  { id: 'graves', nombre: 'Graves' },
]
const [CORTE_GRAVE, CORTE_AGUDO] = [190, 2600]
const GIRO = { graves: [50], medios: [250, 700, 1900], agudos: [3000, 6000, 11000] }
/** Lo que se puede abrir cada zona sin que se pierda en una bocina. */
const TOPE = { graves: 0.2, medios: 0.58, agudos: 0.86 }
/** Cuánto queda en el centro y cuánto se va a los lados. */
export const reparto = (w) => [Math.cos(w * 1.45), Math.sin(w * 1.45)]

/** Un pasa-bajos de ida (dos polos), en bucle. */
function bajos(x, f) {
  let o = x
  const k = 1 - Math.exp((-TAU * f) / SR)
  for (let v = 0; v < 2; v++) {
    const y = vacia()
    let l = 0
    for (let vuelta = 0; vuelta < 2; vuelta++)
      for (let i = 0; i < LARGO; i++) {
        l += k * (o[i] - l)
        y[i] = l
      }
    o = y
  }
  return o
}

/** La mezcla en tres zonas, con lo igual y lo que se puede abrir de cada una. `coro`: entra el pad y suben los acordes. */
const mezcla = unaVez((coro) => {
  const [b, me, ac, pad, bajo] = [beat(0.11), toca('melodia'), toca('acordes'), toca('pad', 1), toca('bajo')]
  const d = b.map((x, i) => 0.9 * x + 0.62 * me[i] + (coro ? 0.42 : 0.3) * ac[i] + (coro ? 0.55 * pad[i] : 0) + bajo[i])
  const g = bajos(d, CORTE_GRAVE)
  const gm = bajos(d, CORTE_AGUDO)
  const z = { graves: g, medios: gm.map((x, i) => x - g[i]), agudos: d.map((x, i) => x - gm[i]) }
  // Las zonas se tocan en la orilla: lo distinto de una tampoco se debe parecer a las otras.
  return Object.fromEntries(Object.entries(z).map(([id, m]) => [id, { m, s: sinParecido(girar(m, GIRO[id]), Object.values(z), m) }]))
})

/**
 * { id: 'zonas', partes: [{ graves, medios, agudos }], una, ganancia (dB) }: con una parte, dos compases de coro; con dos, un compás de verso y
 * uno de coro. Con `coros: [false, …, true]`, un compás por parte: cuáles son coro.
 */
function porZonas({ partes, coros, una = false, ganancia = 0 }) {
  const cada = partes.length > 1 ? UNO : LARGO
  const n = cada * partes.length
  const g = 10 ** (ganancia / 20)
  const tramos = partes.map((p, k) => {
    const z = mezcla(coros ? coros[k] : partes.length === 1 || k === 1)
    return ZONAS.map(({ id }) => ({ ...z[id], r: reparto(p[id]) }))
  })
  return dosLados(n, (i) => {
    const k = Math.floor(i / cada)
    const j = i % cada
    // Un respiro de 7 ms donde cambia la parte.
    const orilla = partes.length > 1 ? g * Math.min(1, j / 300, (cada - j) / 300) : g
    let [m, s] = [0, 0]
    for (const z of tramos[k]) {
      m += z.r[0] * z.m[i % LARGO]
      s += z.r[1] * z.s[i % LARGO]
    }
    return [m * orilla, una ? 0 : s * orilla]
  })
}

/**
 * Qué le falta a un ancho por zonas: { que: 'ancha' | 'cerrada' | 'igual', z, q (qué parte) } | null.
 *  - abierta: que algo quede a los lados · contraste: cuánto más ancho debe ser el coro que el verso
 */
export function fallaZonas(partes, { contraste = 0, abierta = false } = {}) {
  for (const z of ['graves', 'medios', 'agudos']) {
    const q = partes.findIndex((p) => p[z] > TOPE[z])
    if (q >= 0) return { que: 'ancha', z, q }
  }
  const [uno, dos] = partes
  if (abierta && (uno.agudos < 0.3 || uno.medios < 0.1)) return { que: 'cerrada', z: uno.agudos < 0.3 ? 'agudos' : 'medios', q: 0 }
  if (contraste && dos.medios + dos.agudos - uno.medios - uno.agudos < contraste) return { que: 'igual', z: 'medios', q: 0 }
  return null
}
/** El mismo ancho (0–1) en toda la mezcla: el grave se queda en el centro. */
export const deAncho = (w) => ({ graves: 0, medios: 0.65 * w, agudos: w })
/** Una canción de ocho compases, cuatro de verso y cuatro de coro, con un ancho en cada uno. */
export const cancion = (tramos, etiqueta = 'Ocho compases') => ({ bufer: { id: 'zonas', partes: tramos.map(deAncho), coros: tramos.map((_, i) => i > 3) }, etiqueta })
export const avisoZonas = ({ que, z }) =>
  que === 'ancha'
    ? { graves: 'Los **graves** todavía se van en una bocina.', medios: 'Los **medios** están tan abiertos que el centro se vacía.', agudos: 'Los **agudos** casi desaparecen en una bocina.' }[z]
    : que === 'cerrada'
      ? 'Aguanta, pero **se cerró de más**. Deja algo a los lados.'
      : 'Todavía se sienten **igual**. El coro ya no da más: ¿y si cambia el verso?'

// ---------------------------------------------------------------------------
// ¿Qué se perdió? (la lección y el nivel 9 de Mezcla)
// ---------------------------------------------------------------------------
/** Lo que se va del que falla (dB) o qué tan abierta está la copia tarde, según la dificultad (1–5). */
const SE_VA = [18, 13, 10, 7.5, 6]
const TAN_TARDE = [1, 0.96, 0.92, 0.88, 0.84]
const anchoQuePierde = (db) => (2 / Math.PI) * Math.acos(10 ** (-db / 20))
const NIVEL = { melodia: 0.75, acordes: 0.6, bajo: 1.15 }
/** Cómo está abierto cada uno: todos bien, menos `falla` ('melodia' | 'grave' | 'hueco' | 'nada'). */
export function conFalla(falla, dif = 1) {
  const alReves = { manera: 'reves', w: anchoQuePierde(SE_VA[dif - 1]) }
  return {
    melodia: falla === 'melodia' ? alReves : { manera: 'tomas', w: 0.4 },
    acordes: falla === 'hueco' ? { manera: 'tarde', w: TAN_TARDE[dif - 1] } : { manera: 'tomas', w: 0.7 },
    bajo: falla === 'grave' ? alReves : { manera: 'reves', w: 0 },
  }
}
/** Lo que queda de cada sonido en una bocina (dB que pierde, o su peor hueco), para la respuesta. */
export const queQueda = (falla, dif) =>
  Object.entries(conFalla(falla, dif)).map(([que, x]) => {
    const { pierde, hueco } = medir({ que, ...x })
    return { que, pierde: que === 'acordes' && falla === 'hueco' ? hueco : pierde, mal: { melodia: 'melodia', acordes: 'hueco', bajo: 'grave' }[que] === falla }
  })

/** { id: 'junta', falla, dif }: un compás con dos lados y el mismo en una sola bocina. */
function junta({ falla, dif = 1 }) {
  const ritmo = beat(0.08)
  const voces = Object.entries(conFalla(falla, dif)).map(([que, { manera, w }]) => ({ i: ingredientes(que, manera), p: mitades(que, manera, w), g: NIVEL[que] }))
  return dosLados(LARGO, (i) => {
    const j = i % UNO
    const orilla = Math.min(1, j / 300, (UNO - j) / 300)
    let [m, s] = [0.9 * ritmo[j], 0]
    for (const { i: [u, v], p, g } of voces) {
      m += g * (p[0][0] * u[j] + p[0][1] * v[j])
      s += g * (p[1][0] * u[j] + p[1][1] * v[j])
    }
    return [m * orilla, i < UNO ? s * orilla : 0]
  })
}

/** Lo que más tarda, por partes: para calcularlo a ratos antes del primer toque. */
export const PREPARAR = {
  bocinas: (ques) => [() => beat(0.035), ...ques.flatMap((que) => Object.keys(MANERAS).map((manera) => () => energias(que, manera)))],
  zonas: () => [() => toca('melodia'), () => toca('acordes'), () => toca('pad', 1), () => mezcla(true), () => mezcla(false)],
}

registrar({ abierto, zonas: porZonas, junta })
