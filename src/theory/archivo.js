// EL ARCHIVO (P4.8 «Exportar y publicar»; propuesta aprobada: https://claude.ai/artifact/MRmcTBwwkBuSgAhMgpHF3a). Lo que le pasa a una
// canción al volverse un archivo: comprimirla (y volver a comprimirla), bajarle los bits, cortarle el final o exportarla mal.
// La compresión es de la misma familia que un MP3 (parte el sonido en pedacitos de frecuencia y tira lo que menos se oye), pero no es uno:
// comparada con MP3 de verdad, de 96 kbps en adelante lo que tira se parece a menos de 1 dB.
// Sin dependencias del navegador: se prueba en node (docs/pruebas/exportar.mjs) y lo toca audio/bufer.js.
import { LARGO, PASO, UNO, nota, pon, vacia } from './ancho.js'
import { SR, azar, registrar } from './cortes.js'
import { muestrasMaster } from './master.js'
import { PAPELES, pista } from './referencias.js'
import { disco, sumarDiscos } from './samples.js'

const TAU = 2 * Math.PI
/** Recuerda los últimos `cuantos` resultados: cada uno pesa cerca de 1 MB. */
function ultimos(cuantos, f) {
  const hechos = new Map()
  return (...a) => {
    const k = JSON.stringify(a)
    let y = hechos.get(k)
    if (y === undefined) {
      y = f(...a)
      if (hechos.size >= cuantos) hechos.delete(hechos.keys().next().value)
      hechos.set(k, y)
    }
    return y
  }
}

// ---------------------------------------------------------------------------
// Partir el sonido en pedacitos (MDCT): cuadros de `M` frecuencias que se enciman a la mitad
// ---------------------------------------------------------------------------
const M = 512
const F = 2 * M
const N0 = 0.5 + M / 2
const tabla = (l, f) => Float64Array.from({ length: l }, (_, i) => f(i))
const VENTANA = tabla(F, (i) => Math.sin((Math.PI * (i + 0.5)) / F))
const [COS, SEN] = [tabla(M, (i) => Math.cos((TAU * i) / F)), tabla(M, (i) => Math.sin((TAU * i) / F))]
/** Los giros que vuelven una FFT normal en esta. */
const giro = (l, f) => [tabla(l, (i) => Math.cos(f(i))), tabla(l, (i) => Math.sin(f(i)))]
const IDA = [giro(F, (i) => (Math.PI * i) / F), giro(M, (k) => (Math.PI * N0 * (k + 0.5)) / M)]
const VUELTA = [giro(M, (k) => (Math.PI * N0 * k) / M), giro(F, (i) => (Math.PI * (i + N0)) / F)]

/** FFT en su lugar (`s` = −1 de ida, 1 de vuelta, sin escalar). */
function fft(re, im, s) {
  for (let i = 1, j = 0; i < F; i++) {
    let b = F >> 1
    for (; j & b; b >>= 1) j ^= b
    j ^= b
    if (i < j) {
      ;[re[i], re[j]] = [re[j], re[i]]
      ;[im[i], im[j]] = [im[j], im[i]]
    }
  }
  for (let l = 2; l <= F; l *= 2) {
    const [h, p] = [l / 2, F / l]
    for (let i = 0; i < F; i += l)
      for (let j = 0; j < h; j++) {
        const [c, z] = [COS[j * p], s * SEN[j * p]]
        const [a, b] = [i + j, i + j + h]
        const x = re[b] * c - im[b] * z
        const y = re[b] * z + im[b] * c
        re[b] = re[a] - x
        im[b] = im[a] - y
        re[a] += x
        im[a] += y
      }
  }
}

/** Un bucle, alargado hasta que le quepan cuadros enteros: lo que sobra va del principio al final, sin saltos. */
function enCuadros(d) {
  const n = d.length
  const largo = Math.ceil(n / M) * M
  const mas = largo - n
  const y = new Float32Array(largo)
  y.set(d)
  for (let i = 0; i < mas; i++) {
    const w = i / mas
    y[n + i] = (1 - w) * d[i] + w * d[n - mas + i]
  }
  return y
}
/** De muestras a pedacitos. `corre` (muestras) los mueve: cada copia nueva parte la canción en otro lugar. */
function partir(d, corre = 0) {
  const n = d.length
  const [[ac, as], [bc, bs]] = IDA
  const [X, re, im] = [new Float32Array(n), new Float64Array(F), new Float64Array(F)]
  for (let c = 0; c < n; c += M) {
    for (let i = 0; i < F; i++) {
      const x = d[(c + i + corre) % n] * VENTANA[i]
      re[i] = x * ac[i]
      im[i] = -x * as[i]
    }
    fft(re, im, -1)
    for (let k = 0; k < M; k++) X[c + k] = re[k] * bc[k] + im[k] * bs[k]
  }
  return X
}
/** De pedacitos a muestras. */
function juntar(X, corre = 0) {
  const n = X.length
  const [[cc, cs], [dc, ds]] = VUELTA
  const [d, re, im] = [new Float32Array(n), new Float64Array(F), new Float64Array(F)]
  for (let c = 0; c < n; c += M) {
    re.fill(0)
    im.fill(0)
    for (let k = 0; k < M; k++) {
      re[k] = X[c + k] * cc[k]
      im[k] = X[c + k] * cs[k]
    }
    fft(re, im, 1)
    for (let i = 0; i < F; i++) d[(c + i + corre) % n] += (2 / M) * VENTANA[i] * (re[i] * dc[i] - im[i] * ds[i])
  }
  return d
}

// ---------------------------------------------------------------------------
// Comprimir
// ---------------------------------------------------------------------------
const hzDe = (k) => ((k + 0.5) * SR) / F
const bark = (f) => 13 * Math.atan(0.00076 * f) + 3.5 * Math.atan((f / 7500) ** 2)
/** Las bandas del oído: dónde empieza cada una. */
const BANDAS = [...Array(M).keys()].filter((k) => !k || Math.floor(bark(hzDe(k)) * 1.3) !== Math.floor(bark(hzDe(k - 1)) * 1.3)).concat(M)
const CUANTAS = BANDAS.length - 1
/** Qué tan callado ya no se oye, en cada banda. */
const CALLADO = BANDAS.slice(0, -1).map((a, b) => {
  const f = hzDe((a + BANDAS[b + 1] - 1) / 2) / 1000
  const q = 3.64 * f ** -0.8 - 6.5 * Math.exp(-0.6 * (f - 3.3) ** 2) + 0.001 * f ** 4
  return (10 ** ((Math.min(q, 70) - 96) / 10) * M) / 2
})
/** Hasta qué frecuencia guarda cada calidad (kbps, Hz). */
const CORTES = [[32, 5500], [64, 11000], [96, 15000], [128, 16500], [160, 17500], [192, 18600], [256, 19700], [320, 20000]]
export const CALIDADES = CORTES.map(([k]) => k)
export function corteDe(kbps) {
  const i = Math.max(1, CORTES.findIndex(([k]) => k >= kbps))
  const [[a, x], [b, y]] = [CORTES[i - 1], CORTES[i]]
  return x + ((y - x) * (kbps - a)) / (b - a)
}
/** Qué parte de los kbps se va en los números (lo demás son avisos y cuentas del formato): ajustado contra MP3 de verdad. */
const CUPO = 0.7
/** Cuánto se mueven los cuadros en cada copia nueva. */
const CORRE = 1105

/** La copia de un bucle a `kbps`: en cada banda redondea lo que haga falta para que quepa, y primero lo que tapa un sonido más fuerte. */
export function comprimir(original, kbps, vez = 0) {
  const d = enCuadros(original)
  const n = d.length
  const corre = (vez * CORRE) % n
  const X = partir(d, corre)
  const tope = corteDe(kbps)
  const tapa = new Float32Array((n / M) * CUANTAS)
  const e = new Float64Array(CUANTAS)
  for (let c = 0, t = 0; c < n; c += M, t += CUANTAS) {
    for (let b = 0; b < CUANTAS; b++) {
      let s = 0
      for (let k = BANDAS[b]; k < BANDAS[b + 1]; k++) s += X[c + k] ** 2
      e[b] = s / (BANDAS[b + 1] - BANDAS[b])
    }
    for (let b = 0; b < CUANTAS; b++) for (let j = 0; j < CUANTAS; j++) tapa[t + b] = Math.max(tapa[t + b], e[j] * TAPA[j * CUANTAS + b])
  }
  /** Cada frecuencia que se guarda, con el tamaño de su redondeo. */
  const recorrer = (s, f) => {
    for (let c = 0, t = 0; c < n; c += M, t += CUANTAS)
      for (let b = 0; b < CUANTAS; b++) {
        const paso = Math.sqrt(12 * Math.max(tapa[t + b] * s, CALLADO[b] * Math.min(1, s * 60)))
        for (let k = BANDAS[b]; k < BANDAS[b + 1] && hzDe(k) < tope; k++) f(c + k, paso)
      }
  }
  const pesa = (s) => {
    let bits = 0
    recorrer(s, (i, paso) => {
      const q = Math.floor(Math.abs(X[i]) / paso + 0.4)
      bits += q ? 2.5 + 2 * Math.log2(q + 0.5) : 0.15
    })
    return bits
  }
  const cabe = (kbps * 1000 * n * CUPO) / SR
  let [a, z] = [-7, 1]
  for (let i = 0; i < 12; i++) {
    const m = (a + z) / 2
    if (pesa(10 ** m) > cabe) a = m
    else z = m
  }
  const Y = new Float32Array(n)
  recorrer(10 ** z, (i, paso) => (Y[i] = Math.sign(X[i]) * Math.floor(Math.abs(X[i]) / paso + 0.4) * paso))
  return juntar(Y, corre).subarray(0, original.length)
}
/** Cuánto tapa la banda j a la b. */
const TAPA = Float64Array.from({ length: CUANTAS * CUANTAS }, (_, i) => {
  const [j, b] = [Math.floor(i / CUANTAS), i % CUANTAS]
  return 10 ** -(j <= b ? 0.9 * (b - j) : 2 * (j - b))
})

// ---------------------------------------------------------------------------
// El dibujo: qué se quedó y qué se tiró
// ---------------------------------------------------------------------------
export const FILAS = 38
export const COLUMNAS = 90
const FILA = Array.from({ length: M }, (_, k) => Math.min(FILAS - 1, Math.max(0, Math.floor((FILAS * Math.log(hzDe(k) / 60)) / Math.log(20000 / 60)))))
const EN_FILA = Array.from({ length: FILAS }, (_, f) => FILA.filter((x) => x === f).length)
/** Cuánta energía hay en cada casilla: por columnas, de grave a agudo. */
function casillas(d) {
  const X = partir(enCuadros(d))
  const e = new Float32Array(FILAS * COLUMNAS)
  for (let c = 0; c < X.length; c += M) {
    const col = Math.floor((c * COLUMNAS) / X.length) * FILAS
    for (let k = 0; k < M; k++) e[col + FILA[k]] += X[c + k] ** 2 / EN_FILA[FILA[k]]
  }
  // En lo más grave hay filas sin ninguna frecuencia: copian la de abajo.
  for (let f = 1; f < FILAS; f++) if (!EN_FILA[f]) for (let c = 0; c < COLUMNAS; c++) e[c * FILAS + f] = e[c * FILAS + f - 1]
  return e
}
/** Las casillas de un original y su copia: { nivel: 0–1 (qué tan fuerte era), tirado: se fue más de la mitad }. */
export function comparar(original, copia) {
  const [o, c] = [casillas(original), copia === original ? null : casillas(copia)]
  const alto = o.reduce((m, x) => Math.max(m, x), 1e-12)
  const nivel = o.map((x, i) => Math.max(0, Math.min(1, (10 * Math.log10(Math.max(x / alto, 1e-12)) + 66 + (i % FILAS) * 0.5) / 60)))
  return { nivel, tirado: Uint8Array.from(o, (x, i) => (c && c[i] < 0.4 * x ? 1 : 0)) }
}

// ---------------------------------------------------------------------------
// Copia de la copia (S58)
// ---------------------------------------------------------------------------
/** La canción: su máster, sin comprimir. */
const ORIGINAL = { empuje: 5 }
/**
 * Un archivo `x`: {} = el WAV · { kbps } = una copia · { kbps, copias } = una copia de una copia de… · { kbps, desde } = hecho desde otro
 * de `desde` kbps · { …, wav: true } = lo mismo, guardado otra vez como WAV (suena igual).
 */
const copia = ultimos(20, (kbps, copias, desde) => {
  if (desde) return comprimir(copia(desde, 1, null), kbps, 1)
  return comprimir(copias > 1 ? copia(kbps, copias - 1, null) : muestrasMaster(ORIGINAL), kbps, copias - 1)
})
export const muestrasArchivo = ({ kbps, copias = 1, desde = null } = {}) => (kbps ? copia(kbps, copias, desde) : muestrasMaster(ORIGINAL))
const loQueTiro = ultimos(6, (x) => {
  const [o, c] = [muestrasMaster(ORIGINAL), muestrasArchivo(x)]
  return o.map((v, i) => v - c[i])
})
export const mapaArchivo = ultimos(30, (x) => comparar(muestrasMaster(ORIGINAL), muestrasArchivo(x)))
/** Cuánto pesa una canción de tres minutos (MB). */
export const pesaMB = (kbps) => (kbps * 1000 * 180) / 8e6
/** Lo que pesa en WAV de 24 bits, dos lados. */
export const PESA_WAV = pesaMB((24 * 2 * SR) / 1000)
/** Desde dónde a mucha gente ya le cuesta notarlo, y desde dónde ya no hace falta más (kbps). */
export const BASTA = [160, 192]
export const fallaCopia = (kbps) => (kbps < BASTA[0] ? 'poco' : kbps > BASTA[1] ? 'mucho' : null)
/** Un sonido de estos, para `elegir`, `siente` o `texto`. */
export const archivo = (x, etiqueta) => ({ bufer: { id: 'archivo', ...x }, etiqueta })

// ---------------------------------------------------------------------------
// El final: un cierre con su cola
// ---------------------------------------------------------------------------
/** Un cuarto sencillo: cuatro ecos que se alimentan y dos que los revuelven. `dura` = segundos hasta apagarse 60 dB. */
function cuarto(d, dura) {
  const n = d.length
  const o = new Float32Array(n)
  for (const s of [0.0297, 0.0371, 0.0411, 0.0437]) {
    const [l, k] = [Math.round(s * SR), 10 ** ((-3 * s) / dura)]
    const y = new Float32Array(n)
    let suave = 0
    for (let i = 0; i < n; i++) {
      suave += 0.45 * ((i >= l ? y[i - l] : 0) - suave)
      y[i] = d[i] + k * suave
      o[i] += 0.25 * y[i]
    }
  }
  for (const s of [0.005, 0.0017]) {
    const l = Math.round(s * SR)
    const antes = o.slice()
    for (let i = 0; i < n; i++) o[i] = -0.7 * antes[i] + (i >= l ? antes[i - l] + 0.7 * o[i - l] : 0)
  }
  return o
}
const GOLPE = {
  grave(d) {
    pon(d, 0, 0.3, (t) => 0.5 * Math.sin(TAU * (48 * t + 5 * (1 - Math.exp(-t / 0.028)))) * Math.exp(-t / 0.13))
    pon(d, 0, 1.6, (t) => 0.3 * Math.sin(TAU * 55 * t) * Math.min(1, t / 0.008) * Math.exp(-t / 0.5))
  },
  caja() {},
  hats(d) {
    const r = azar(31)
    let a = 0
    pon(d, 0, 1.2, (t) => {
      const x = r()
      const y = x - a
      a = x
      return 0.1 * y * Math.exp(-t / 0.25)
    })
  },
  acordes(d) {
    for (const m of [57, 60, 64, 69]) nota(d, m, 0, 6, { tapa: 0.25, cae: 0.4, vol: 0.14 })
  },
  melodia(d) {
    nota(d, 81, 0, 4, { tapa: 0.5, cae: 0.35, vol: 0.12 })
  },
}
const MUSICA = Math.round(12 * PASO * SR)
/** Tres tiempos de la canción y su golpe final, con cola. `sin` = el papel que falta; `cola` y `aire` en segundos (aire = nada, después). */
const cierre = ultimos(8, ({ sin = null, dura = 1.5, cola = 1.65, aire = 0 }) => {
  const papeles = PAPELES.filter((p) => p !== sin)
  const total = new Float32Array(MUSICA + Math.round((cola + aire) * SR))
  const musica = muestrasMaster({ ...ORIGINAL, ...(sin ? { solo: papeles } : {}) })
  const desde = Math.round(4 * PASO * SR)
  for (let i = 0; i < MUSICA; i++) total[i] = musica[desde + i] * Math.min(1, i / 200, (MUSICA - i) / 400)
  const golpe = vacia()
  for (const p of papeles) GOLPE[p](golpe)
  const n = Math.min(LARGO, Math.round(cola * SR))
  const seco = golpe.subarray(0, n)
  const mojado = cuarto(seco, dura)
  for (let i = 0; i < n; i++) total[MUSICA + i] += 0.58 * (seco[i] + 0.45 * mojado[i]) * Math.min(1, (n - i) / 2000)
  return total
})

// ---------------------------------------------------------------------------
// Dónde empieza y dónde acaba (S38)
// ---------------------------------------------------------------------------
const COLA_LARGA = { dura: 2.4, cola: 2.6, aire: 1.6 }
/** Segundos de nada al principio del segundo disco. */
export const NADA_ANTES = 2
sumarDiscos({
  cierre: () => cierre(COLA_LARGA),
  tarde: () => {
    const d = cierre({ ...COLA_LARGA, aire: 0.3 })
    const y = new Float32Array(Math.round(NADA_ANTES * SR) + d.length)
    y.set(d, Math.round(NADA_ANTES * SR))
    return y
  },
})
const PISO = 10 ** (-48 / 20)
/** Dónde se apaga la cola (s): lo último que pasa de −48 dB. */
export const FIN_COLA = (() => {
  let s = null
  return () => {
    if (s === null) {
      const d = cierre(COLA_LARGA)
      let i = d.length - 1
      while (Math.abs(d[i]) < PISO) i--
      s = i / SR
    }
    return s
  }
})()
/** El final: 'corto' (se come la cola) | 'largo' (sobra más de un segundo de nada) | null. El principio: 'tarde' (nada antes) | 'mocho' | null. */
export const fallaBorde = (que, t) =>
  que === 'final' ? (t < FIN_COLA() ? 'corto' : t > FIN_COLA() + 1 ? 'largo' : null) : t > NADA_ANTES + 0.01 ? 'mocho' : t < NADA_ANTES - 0.3 ? 'tarde' : null

// ---------------------------------------------------------------------------
// ¿Qué pasó al exportar? (la lección) y ¿Qué le pasó al archivo? (el nivel 12 de Mezcla)
// ---------------------------------------------------------------------------
/** Lo que salió: 'mudo' (sin los acordes) | 'referencia' (con otra canción encima) | 'patron' (un solo compás, sin música). */
function mal({ que }) {
  if (que === 'mudo') return muestrasMaster({ ...ORIGINAL, solo: PAPELES.filter((p) => p !== 'acordes') })
  if (que === 'patron') return muestrasMaster({ ...ORIGINAL, solo: ['caja', 'hats'] }).slice(0, UNO)
  const o = Float32Array.from(muestrasMaster(ORIGINAL), (x) => 0.7 * x)
  // Tu canción y la otra, corridas dos tiempos: nunca caen juntas.
  const corre = Math.round(8 * PASO * SR)
  for (const p of PAPELES) {
    const d = pista('otra', p)
    for (let i = 0; i < LARGO; i++) o[i] += 1.6 * d[(i + corre) % LARGO]
  }
  return o
}
export const PROYECTO = { bufer: { id: 'master', tramos: [ORIGINAL], corto: false }, etiqueta: 'En tu proyecto' }
export const CANCION_ENTERA = { bufer: { id: 'master', tramos: [{ ...ORIGINAL, cancion: true }], corto: false }, etiqueta: 'En tu proyecto' }
export const salioMal = (que) => ({ bufer: { id: 'exportado', que }, etiqueta: 'El archivo' })

/** Cuánto daño, según la dificultad (1–5). */
const DANO = {
  chico: [32, 40, 48, 64, 80], // kbps
  lado: [60, 24, 16, 11, 7], // dB menos en el otro lado
  falta: ['melodia', 'caja', 'grave', 'hats', 'acordes'],
  cortado: [0.2, 0.35, 0.5, 0.7, 0.9], // segundos de cola que le dejaron
}
const CIERRE = {}
/** El archivo con un problema: { d, derecha } (`derecha` solo si los lados son distintos). */
const conProblema = ultimos(8, (que, dif) => {
  const d = cierre(CIERRE)
  const x = DANO[que]?.[dif - 1]
  if (que === 'chico') return { d: comprimir(d, x) }
  if (que === 'lado') return { d, derecha: d.map((v) => v * 10 ** (-x / 20)) }
  if (que === 'falta') return { d: cierre({ sin: x }) }
  if (que === 'cortado') {
    const fin = MUSICA + Math.round(x * SR)
    return { d: d.map((v, i) => (i < fin ? v : 0)) }
  }
  return { d }
})
/** El máster y luego el archivo, con un respiro en medio. */
function salio({ que, dif }) {
  const antes = cierre(CIERRE)
  const { d, derecha = d } = conProblema(que, dif)
  const a = antes.length + Math.round(0.35 * SR)
  const y = new Float32Array(a + d.length)
  y.set(antes)
  y.derecha = y.slice()
  y.set(d, a)
  y.derecha.set(derecha, a)
  return y
}
/** El máster y su archivo, seguidos. que: 'chico' | 'lado' | 'falta' | 'cortado' | 'bien' · dif: 1–5. */
export const elArchivo = (que, dif = 1, etiqueta) => ({ bufer: { id: 'salio', que, dif }, etiqueta })
/** Para la respuesta: sus casillas (`comparar`) o, si quedó de un lado, qué tan fuerte sale cada uno. */
export const dibujoSalio = ultimos(10, (que, dif) =>
  que === 'lado' ? { lados: [1, 10 ** (-DANO.lado[dif - 1] / 20)], onda: cierre(CIERRE) } : comparar(cierre(CIERRE), conProblema(que, dif).d),
)
export const QUE_FALTA = (dif) => DANO.falta[dif - 1]

// ---------------------------------------------------------------------------
// Escalones o soplido (L32)
// ---------------------------------------------------------------------------
const NOTA = Math.round(4.2 * SR)
/** Exagerado: con 16 bits de verdad habría 65 536 alturas; aquí, unas veinte. */
export const ESCALON = 0.06
/** Una nota que se apaga: 'completa' | 'escalones' (redondeada) | 'soplido' (redondeada con un ruidito antes). */
function notaBits({ modo }) {
  const r = azar(12)
  return Float32Array.from({ length: NOTA }, (_, i) => {
    const t = i / SR
    const x = 0.62 * (Math.sin(TAU * 220 * t) + 0.3 * Math.sin(TAU * 440 * t)) * Math.min(1, i / 200) * Math.exp(-t / 0.75)
    if (modo === 'completa') return x
    const ruido = modo === 'soplido' ? (r() + r()) / 2 : 0
    return ESCALON * Math.round(x / ESCALON + ruido)
  })
}
/** Un pedacito de la nota ya casi apagada, para dibujarla: `n` puntos. */
export function trazoBits(modo, n = 340) {
  const d = notaBits({ modo })
  const a = Math.round(1.3 * SR)
  return Array.from({ length: n }, (_, i) => d[a + Math.floor((i / n) * 0.0182 * SR)])
}

registrar({
  /** Un tramo de un disco, con un respiro al final para que se oiga dónde acaba. */
  disco: ({ disco: id, de: a, a: z }) => {
    const d = disco(id).subarray(Math.round(a * SR), Math.round(z * SR))
    const y = new Float32Array(d.length + Math.round(0.7 * SR))
    y.set(d)
    return y
  },
  archivo: ({ tiro, wav: _wav, ...x }) => (tiro ? loQueTiro(x) : muestrasArchivo(x)), 
  exportado: mal,
  salio,
  bits: notaBits,
})
