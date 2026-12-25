// EL LFO DEL SINTE (P3.6; propuesta aprobada: https://claude.ai/artifact/EqW5wwjWRoSnSaN8EhXfuK): una onda muy lenta que mueve algo
// una y otra vez. Sin navegador: lo toca audio/lfo.js y lo dibuja components/DibujoLfo.jsx con estas mismas cuentas.
//
// Cualquier `onda` puede llevar { lfo: { forma, hz, filtro, altura, volumen, entra, porNota } }:
//  - forma: 'seno' | 'triangulo' | 'sierra' (baja) | 'cuadrada' · hz: vueltas por segundo
//  - filtro: octavas (−5…5) desde el corte · altura: semitonos a cada lado de la nota (0–12) · volumen: cuánto baja (0–1)
//  - entra: segundos que tarda en aparecer (callado la primera mitad) · porNota (por defecto): cada nota lo empieza de cero; con
//    `false` va por su cuenta desde que empezó el loop
//  - tramos: [[de, a]…] en segundos (P3.10): solo tiembla ahí; en cada tramo vuelve a entrar poco a poco (notas ligadas)
//  - tabla: cuánto mueve la posición de una wavetable (−1…1; P3.7, theory/tabla.js)
//  - ver: { tiempo, tiempos }: solo para el dibujo de la respuesta (segundos por tiempo y cuántos se ven)
import { conEnv } from './envolvente.js'
import { corteEn, nivelSalida, qDe } from './filtro.js'
import { FIRME, llegaA, textoCant } from './mueve.js'

const entre = (x, [a, b]) => Math.max(a, Math.min(b, x))
export const vuelta = (p) => p - Math.floor(p)

/** Una vuelta (0–1), con las esquinas apenas redondeadas para que no truene. */
const FORMAS = {
  seno: (p) => (1 - Math.cos(2 * Math.PI * p)) / 2,
  triangulo: (p) => 1 - Math.abs(2 * p - 1),
  sierra: (p) => (p < 0.04 ? p / 0.04 : 1 - (p - 0.04) / 0.96),
  cuadrada: (p) => (p < 0.03 ? p / 0.03 : p < 0.5 ? 1 : p < 0.53 ? 1 - (p - 0.5) / 0.03 : 0),
}
export const FORMAS_LFO = Object.keys(FORMAS)
const CRESTA = { seno: 0.5, triangulo: 0.5, sierra: 0.04, cuadrada: 0.25 }
const corre = (forma) => (forma === 'seno' || forma === 'triangulo' ? 0.25 : 0)
/** El filtro y el volumen: de su lugar (0) a la cresta (1). */
export const haciaArriba = (forma, p) => FORMAS[forma](vuelta(p))
/** La altura: sube y baja alrededor de su nota (−1…1), y empieza en ella. */
export const aLosLados = (forma, p) => 2 * haciaArriba(forma, p + corre(forma)) - 1

export const DESTINOS_LFO = { filtro: 'Filtro', altura: 'Altura', volumen: 'Volumen', tabla: 'Tabla' }
export const prendido = (l) => Boolean(l && (l.filtro || l.altura || l.volumen))
/** Cuánto ha entrado (0–1) a los `x` segundos de la nota. */
const crece = (entra, x) => (entra < 0.02 ? 1 : entre((x - entra / 2) / (entra / 2), [0, 1]))
/** Lo que tarda en quedarse quieto al terminar un tramo (s). */
export const SUELTA_LFO = 0.03
export function entrada({ entra = 0, tramos }, x) {
  if (!tramos) return crece(entra, x)
  const va = tramos.findLast(([de]) => x >= de)
  if (!va) return 0
  const [de, a] = va
  return x <= a ? crece(entra, x - de) : crece(entra, a - de) * entre(1 - (x - a) / SUELTA_LFO, [0, 1])
}
/** Dónde va, `x` segundos después de empezar la nota. `f0` = en qué parte de la vuelta la encontró. */
export const nivelLfo = (l, x, destino = 'filtro', f0 = 0) => entrada(l, x) * (destino === 'altura' ? aLosLados : haciaArriba)(l.forma, f0 + x * l.hz)
/** En qué parte de la vuelta está la cresta. */
export const enCresta = (l, destino) => vuelta(CRESTA[l.forma] - (destino === 'altura' ? corre(l.forma) : 0))

// --- Velocidad ---
export const RANGO_HZ = [0.3, 12]
export const hzEnPerilla = (hz) => entre(Math.log(hz / RANGO_HZ[0]) / Math.log(RANGO_HZ[1] / RANGO_HZ[0]), [0, 1])
export const hzDePerilla = (p) => RANGO_HZ[0] * (RANGO_HZ[1] / RANGO_HZ[0]) ** entre(p, [0, 1])
/** Las figuras de «A tempo»: [nombre, vueltas por tiempo]. */
export const FIGURAS_LFO = [['1/1', 0.25], ['1/2', 0.5], ['1/4', 1], ['1/8', 2], ['1/8 T', 3], ['1/16', 4], ['1/32', 8]]
/** La figura más cercana a `hz`, con un tiempo de `tiempo` segundos. */
export const figuraDe = (hz, tiempo) => FIGURAS_LFO.reduce((a, b) => (Math.abs(Math.log(b[1] / (hz * tiempo))) < Math.abs(Math.log(a[1] / (hz * tiempo))) ? b : a))
/** La perilla «Velocidad»: { valor, paso, de(p) → hz, texto }. A tempo salta de figura en figura. */
export function perillaHz({ hz, aTempo: puesto }, tiempo) {
  if (!puesto) return { valor: hzEnPerilla(hz), paso: 0.01, de: hzDePerilla, texto: textoHzLfo(hz) }
  const n = FIGURAS_LFO.length - 1
  const cual = figuraDe(hz, tiempo)
  return { valor: FIGURAS_LFO.indexOf(cual) / n, paso: 1 / n, de: (p) => FIGURAS_LFO[Math.round(p * n)][1] / tiempo, texto: cual[0] }
}
export const aTempo = (hz, tiempo) => figuraDe(hz, tiempo)[1] / tiempo
export const textoHzLfo = (hz) => `${hz.toFixed(1)} Hz`
export const textoAltura = (x) => (x < 0.02 ? '0' : x < 1 ? `±${Math.round(x * 100)} cents` : `±${x.toFixed(1).replace('.0', '')} st`)
export const textoEntra = (t) => (t < 0.02 ? '0' : t >= 0.995 ? `${t.toFixed(1)} s` : `${Math.round(t * 100) * 10} ms`)
/** La cantidad de cada destino: de 0–1 (la perilla) a su unidad, y al revés. */
export const CANTIDAD = {
  filtro: { en: (x) => x / 10 + 0.5, de: (p) => entre(Math.round((p * 10 - 5) * 10) / 10, [-5, 5]), texto: textoCant },
  altura: { en: (x) => Math.sqrt(x / 12), de: (p) => p * p * 12, texto: textoAltura },
  volumen: { en: (x) => x, de: (p) => p, texto: (x) => `${Math.round(x * 100)} %` },
  // Cuánta tabla recorre; negativa = hacia atrás.
  tabla: { en: (x) => x / 2 + 0.5, de: (p) => entre(Math.round((p * 2 - 1) * 100) / 100, [-1, 1]), texto: (x) => (Math.abs(x) < 0.005 ? '0' : `${x > 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)} %`) },
}
export const ENTRA_MAX = 2
export const entraEnPerilla = (t) => Math.sqrt(t / ENTRA_MAX)
export const entraDePerilla = (p) => p * p * ENTRA_MAX

// --- El volumen a la salida del filtro ---
const guardadas = new Map()
/** En el Sintetizador, varias teclas abren su filtro a la vez: un poco menos, para no pasarse del techo. */
const A_LA_VEZ = 0.88
/** Uno solo: el que aguanta la resonancia en todo el camino (el del LFO y el de la envolvente juntos). */
export function salidaLfo(onda, hz) {
  const { mueve, igual, ...filtro } = onda.filtro
  const menos = onda.tope ? A_LA_VEZ : 1
  if (!igual && qDe(filtro.reso) <= 1.4) return menos
  const [m, l] = [mueve?.cant ?? 0, onda.lfo.filtro]
  const clave = JSON.stringify([onda.forma, onda.ancho, onda.capas, onda.tope, igual, filtro, m, l, Math.round(hz * 10)])
  let v = guardadas.get(clave)
  if (v === undefined) {
    const lados = [0, m, l, m + l]
    const [de, a] = [Math.min(...lados), Math.max(...lados)]
    const en = (o) => nivelSalida({ ...onda, filtro: { ...filtro, igual, sigue: 0, corte: llegaA(corteEn(filtro, hz), o) } }, hz)
    v = Math.min(...Array.from({ length: 7 }, (_, i) => en(de + ((a - de) * i) / 6)))
    if (guardadas.size > 60) guardadas.delete(guardadas.keys().next().value)
    guardadas.set(clave, v)
  }
  return v * menos
}

// --- Sonidos ---
/** Un LFO completo. */
export const lfo = (otro = {}) => ({ forma: 'seno', hz: 2, filtro: 0, altura: 0, volumen: 0, entra: 0, porNota: true, ...otro })
/** Una sierra con su filtro movida por un LFO. */
export const conLfo = (l, { vol = FIRME, corte = 260, reso = 0.4, pend = 24, sigue = 0, ...otra } = {}) => ({ ...conEnv(vol, { filtro: { corte, reso, pend, sigue }, ...otra }), lfo: lfo(l) })
/** Un lead que canta: filtro abierto, lo que tiembla es la altura. */
export const LEAD = { corte: 2600, reso: 0.1, pend: 12, sigue: 0.5, vol: { a: 0.04, d: 0.4, s: 0.85, r: 0.25 } }

const golpe = (nota, inicio, velocity) => ({ nota, inicio, duracion: 1, velocity })
/** Medio tiempo, como en el dubstep: la caja cae en el 3. */
const MEDIO = (c) => [golpe('kick', c, 0.7), golpe('kick', c + 7, 0.6), golpe('snare', c + 8, 0.6), ...[0, 2, 4, 6, 8, 10, 12, 14].map((x) => golpe('hat', c + x, 0.3))]
/** Las frases, en semicorcheas: { bpm, tiempos, notas, beat }. */
export const FRASES_LFO = {
  quieta: { bpm: 60, tiempos: 4, notas: [['A2', 0, 16]] },
  dos: { bpm: 90, tiempos: 8, notas: [['A2', 0, 15.4], ['G2', 16, 15.4]] },
  larga: { bpm: 90, tiempos: 8, notas: [['A2', 0, 31.4]] },
  beat: { bpm: 140, tiempos: 8, notas: [['A1', 0, 15.6], ['G1', 16, 15.6]], beat: [...MEDIO(0), ...MEDIO(16)] },
  canta: { bpm: 72, tiempos: 8, notas: [['A4', 0, 7.6], ['C5', 8, 7.6], ['B4', 16, 7.6], ['G4', 24, 7.6]] },
  // Notas parejas que no caen en vueltas enteras de un LFO suelto.
  iguales: { bpm: 90, tiempos: 4, notas: [['A2', 0, 3.6], ['A2', 4, 3.6], ['A2', 8, 3.6], ['A2', 12, 3.6]] },
  // Un pad de un compás por acorde (P3.10): para un LFO más lento que todos los demás.
  pad: { bpm: 100, tiempos: 16, notas: [[['A3', 'C4', 'E4'], 0, 16], [['A3', 'C4', 'F4'], 16, 16], [['G3', 'C4', 'E4'], 32, 16], [['G3', 'B3', 'D4'], 48, 16]] },
  // Una nota y el pulso para contar.
  contar: { bpm: 80, tiempos: 4, notas: [['A2', 0, 15.6]], beat: [0, 4, 8, 12].map((x) => golpe('hat', x, 0.45)) },
}
export const tiempoDe = (frase) => 60 / FRASES_LFO[frase].bpm
export function loopLfo(frase, onda, { vueltas = 1, etiqueta } = {}) {
  const { bpm, tiempos, notas, beat = [] } = FRASES_LFO[frase]
  return {
    groove: [...notas.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: beat.length ? 0.6 : 0.8, inst: 'onda', onda })), ...beat],
    tiempos,
    porTiempo: 4,
    bpm,
    compases: vueltas,
    onda,
    ...(etiqueta ? { etiqueta } : {}),
  }
}

// --- El wobble escrito (S26) ---
export const BPM_WOBBLE = 70
/** Lo que cabe en una casilla: [figura, vueltas]. */
export const CASILLAS = [['1/4', 1], ['1/8', 2], ['1/8 T', 3], ['1/16', 4]]
export const FIGURA_DE = Object.fromEntries(CASILLAS.map(([f, n]) => [n, f]))
/** Un tiempo de bajo que da `n` vueltas. */
export const ondaCasilla = (n) => conLfo({ hz: (n * BPM_WOBBLE) / 60, filtro: 4.2 }, { corte: 220 })
/** Un compás de cuatro casillas, con esas ondas. */
export const loopCasillas = (ondas) => ({
  groove: [
    ...ondas.map((onda, i) => ({ nota: 'A1', inicio: i * 4, duracion: 4.1, velocity: 0.7, inst: 'onda', onda })),
    ...[golpe('kick', 0, 0.7), golpe('snare', 8, 0.55), ...[0, 4, 8, 12].map((x) => golpe('hat', x, 0.4))],
  ],
  tiempos: 4,
  porTiempo: 4,
  bpm: BPM_WOBBLE,
})
/** Las casillas que no son: [índices]. */
export const casillasMal = (tuyas, meta) => meta.map((n, i) => (tuyas[i] === n ? -1 : i)).filter((i) => i >= 0)

// --- La matriz (S27) ---
export const FUENTES = [['lfo', 'LFO', 'sin parar'], ['envolvente', 'Envolvente', 'una vez por nota'], ['fuerza', 'Fuerza', 'qué tan duro tocas']]
export const DESTINOS = [['filtro', 'Filtro', 'el brillo'], ['altura', 'Altura', 'la nota'], ['volumen', 'Volumen', 'lo fuerte']]
/** Qué se oye con cada cable: [nombre, texto]. */
export const CABLES = {
  'lfo-filtro': ['Wobble', 'El brillo va y viene.'],
  'lfo-altura': ['Vibrato', 'La nota tiembla.'],
  'lfo-volumen': ['Trémolo', 'El volumen late.'],
  'envolvente-filtro': ['«Wow»', 'Se abre y se cierra en cada nota.'],
  'envolvente-altura': ['Caída', 'Cada nota llega desde arriba.'],
  'envolvente-volumen': ['Pluck', 'Cada nota se apaga sola.'],
  'fuerza-filtro': ['Fuerte = brillante', 'Las suaves suenan más tapadas.'],
  'fuerza-altura': ['Raro', 'Las fuertes suben un tono.'],
  'fuerza-volumen': ['Dinámica', 'Las suaves suenan más bajito.'],
}
export const nombreCable = (k) => k.split('-').map((x) => [...FUENTES, ...DESTINOS].find(([id]) => id === x)[1]).join(' → ')
const BPM_CABLES = 90
/** Con qué fuerza va cada nota de la frase. */
export const FUERZAS = [1, 0.25, 1, 0.25]
/** Cómo suena una nota tocada con esa `fuerza` y esos cables. `vibra` = semitonos del LFO en la altura. */
export function ondaCables(cables, fuerza, { vibra = 0.6 } = {}) {
  const con = (k) => cables.includes(k)
  const seMueve = con('lfo-filtro') || con('envolvente-filtro')
  const corte = (seMueve ? 280 : 900) * (con('fuerza-filtro') ? 2 ** (4 * fuerza - 2) : 1)
  return {
    // Todas las claves siempre: el loop cambia la onda por dentro y no debe quedar nada del cable de antes.
    ...conEnv(con('envolvente-volumen') ? { a: 0.003, d: 0.3, s: 0, r: 0.1 } : { a: 0.005, d: 0.2, s: 0.9, r: 0.08 }),
    filtro: { corte, reso: 0.35, pend: 24, ...(con('envolvente-filtro') ? { mueve: { a: 0.06, d: 0.4, s: 0.05, r: 0.1, cant: 3.5 } } : {}) },
    lfo: lfo({ hz: (4 * BPM_CABLES) / 60, filtro: con('lfo-filtro') ? 3.4 : 0, altura: con('lfo-altura') ? vibra : 0, volumen: con('lfo-volumen') ? 0.85 : 0 }),
    caida: con('envolvente-altura') ? { semis: 12, t: 0.22 } : null,
    afina: con('fuerza-altura') && fuerza > 0.5 ? 2 : 0,
    nivel: con('fuerza-volumen') ? 0.2 + 0.8 * fuerza : 0.8,
  }
}
const NOTAS_CABLES = { bajo: ['A2', 'A2', 'C3', 'G2'], acorde: [['A3', 'C4', 'E4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']] }
/** Cuatro notas, fuerte y suave: `ondas` = [la fuerte, la suave]. */
export const loopCables = ([fuerte, suave], notas = 'bajo') => ({
  groove: NOTAS_CABLES[notas].map((nota, i) => ({ nota, inicio: i * 4, duracion: 3.5, velocity: 0.8, inst: 'onda', onda: FUERZAS[i] > 0.5 ? fuerte : suave })),
  tiempos: 4,
  porTiempo: 4,
  bpm: BPM_CABLES,
})
/** El primer error frente a la meta: 'de más' (el cable), 'falta' (el cable) o null. */
export function fallaCables(tuyos, meta) {
  const sobra = tuyos.find((k) => !meta.includes(k))
  if (sobra) return { tipo: 'sobra', cable: sobra }
  const falta = meta.find((k) => !tuyos.includes(k))
  return falta ? { tipo: 'falta', cable: falta } : null
}

// --- Lo que se arregla (S25) ---
export const FALLAS_LFO = {
  // Dos vueltas por tiempo, y a tempo.
  pelea: (l, tiempo) => {
    if (!l.aTempo) return 'suelto'
    const n = figuraDe(l.hz, tiempo)[1]
    return n < 2 ? 'pocas' : n > 2 ? 'muchas' : null
  },
  sirena: ({ altura, entra }) => (altura > 0.8 ? 'sirena' : altura < 0.08 ? 'plano' : entra < 0.25 ? 'pronto' : entra > 1.4 ? 'tarde' : null),
}
