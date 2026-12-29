// EL CLIMA (P5.4; propuesta aprobada: https://claude.ai/artifact/JSgekVk5isu5rQ3DzjPptN): una frase y seis cosas que cambian lo que se siente sin
// cambiar la melodía. Un `ajuste` es { tempo, modo, altura, brillo, toque, fuerza }, cada una de −1 a 1 (modo: −1 menor, 1 mayor; toque: 1 = corto).
// Sin navegador: aquí están las notas y las cuentas; las toca audio/clima.js.
import { notaDesdeMidi } from './notas.js'

/** Las seis, en el orden en que se ven, con sus botones de −1 a 1. `mueve`: la energía o la luz. */
export const SEIS = [
  { id: 'tempo', nombre: 'Tempo', opciones: ['Lento', 'Medio', 'Rápido'], mueve: 'energia' },
  { id: 'modo', nombre: 'Modo', opciones: ['Menor', 'Mayor'], mueve: 'luz' },
  { id: 'altura', nombre: 'Altura', opciones: ['Grave', 'Media', 'Aguda'], mueve: 'luz' },
  { id: 'brillo', nombre: 'Brillo', opciones: ['Tapado', 'Medio', 'Abierto'], mueve: 'luz' },
  { id: 'toque', nombre: 'Toque', opciones: ['Largo', 'Medio', 'Corto'], mueve: 'energia' },
  { id: 'fuerza', nombre: 'Fuerza', opciones: ['Suave', 'Media', 'Fuerte'], mueve: 'energia' },
]
export const CLAVES = SEIS.map((s) => s.id)
export const nombreDe = (id) => SEIS.find((s) => s.id === id).nombre
/** El valor del botón `i` de una de las seis. */
export const valorDe = (id, i) => (id === 'modo' ? [-1, 1][i] : i - 1)
export const ajuste = (tempo, modo, altura, brillo, toque, fuerza) => ({ tempo, modo, altura, brillo, toque, fuerza })
export const NEUTRO = ajuste(0, 1, 0, 0, 0, 0)

// --- La frase: grados de la escala, para que en mayor y en menor sea la misma melodía ---
const ESCALA = { 1: [0, 2, 4, 5, 7, 9, 11], '-1': [0, 2, 3, 5, 7, 8, 10] }
/** [corchea, cuánto dura, grado]. */
const MELODIA = [[0, 3, 2], [3, 1, 3], [4, 4, 4], [8, 3, 5], [11, 1, 4], [12, 4, 2], [16, 3, 3], [19, 1, 4], [20, 4, 5], [24, 2, 4], [26, 2, 3], [28, 4, 1]]
const ACORDES = [[0, 2, 4], [-2, 0, 2], [-4, -2, 0], [-3, -1, 1]]
const RAIZ = [0, -2, -4, -3]
/** Cuatro compases, en corcheas. */
export const PASOS = 32
const grado = (g, modo) => ESCALA[modo][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7)
export const bpmDe = (a) => 98 * 1.37 ** a.tempo
export const corchea = (a) => 30 / bpmDe(a)

/** Lo que empieza en la corchea `paso`: { melodia, acorde, bajo } = { midis, dura (corcheas) } o null. `a.semis` sube toda la frase. */
export function notasPaso(paso, a) {
  const [k, p] = [Math.floor(paso / 8), paso % 8]
  const todo = a.semis ?? 0
  const sube = todo + 12 * Math.round(a.altura)
  const m = MELODIA.find(([q]) => q === paso)
  return {
    melodia: m ? { midis: [72 + sube + grado(m[2], a.modo)], dura: m[1] } : null,
    acorde: p % 4 ? null : { midis: ACORDES[k].map((g) => 60 + sube + grado(g, a.modo)), dura: 4 },
    bajo: { 0: 4, 4: 3, 7: 1 }[p] ? { midis: [36 + todo + grado(RAIZ[k], a.modo) + (RAIZ[k] < -2 ? 12 : 0)], dura: { 0: 4, 4: 3, 7: 1 }[p] } : null,
  }
}

/** Cómo suena un ajuste. El brillo no sube el volumen: se compensa. */
export const timbre = (a) => ({
  corte: 1500 * 3 ** a.brillo,
  vol: 10 ** ((5 * a.fuerza) / 20) * 1.06 ** -a.brillo,
  dura: 0.62 * 1.62 ** -a.toque,
  ataque: 0.014 * 3.5 ** -a.toque,
  cola: 0.03 + 0.05 * (1 - a.toque),
  bateria: 0.55 * 10 ** ((7 * a.fuerza) / 20),
  hats: 3200 * 1.9 ** a.brillo,
})

/** Un sonido para el contenido: la frase con cada ajuste, uno tras otro (`pasos` corcheas de cada uno; 16 = dos compases). */
export const conClima = (ajustes, { etiqueta, pasos = 16, desde = 0 } = {}) => ({ clima: [ajustes].flat(), pasos, desde, ...(etiqueta ? { etiqueta } : {}) })
/** El silencio entre una versión y la que sigue (s). */
const ENTRE = 0.5
/** Sus eventos, uno por corchea; `nota` = la de la melodía, para verla en el teclado. */
export function eventosClima({ clima, pasos, desde }, retraso = 0) {
  let t = retraso
  return clima.flatMap((a, v) => {
    if (v) t += ENTRE
    return Array.from({ length: pasos }, (_, i) => {
      const paso = (desde + i) % PASOS
      const { melodia } = notasPaso(paso, a)
      const e = { t, nota: melodia ? melodia.midis.map(notaDesdeMidi) : [], duracion: melodia ? melodia.dura * corchea(a) * 0.9 : corchea(a), velocidad: 0.8, inst: 'clima', clima: { paso, ajuste: a, dura: Math.min(4, pasos - i) } }
      t += corchea(a)
      return e
    })
  })
}

// --- El plano: de lado, la luz; hacia arriba, la energía ---
/** Dónde cae un ajuste. Tres cosas aclaran y tres agitan; los pesos son una regla del ejercicio, no una medida. */
export const lugar = (a) => [0.5 * a.modo + 0.25 * a.altura + 0.25 * a.brillo, 0.45 * a.tempo + 0.3 * a.fuerza + 0.25 * a.toque]
/** El ajuste de un punto del plano (S66): las seis se mueven juntas. */
export const deXY = ([x, y]) => ajuste(y, x < 0 ? -1 : 1, x, x, y, y)
/** El punto, dentro del plano y nunca en la raya entre menor y mayor. */
export function enPlano([x, y]) {
  const [a, b] = [x, y].map((v) => Math.max(-1, Math.min(1, v)))
  return [Math.abs(a) < 0.08 ? (a < 0 ? -0.08 : 0.08) : a, b]
}
export const ESQUINAS = [
  { id: 'amenaza', nombre: 'Amenaza', x: -1, y: 1 },
  { id: 'fiesta', nombre: 'Fiesta', x: 1, y: 1 },
  { id: 'tristeza', nombre: 'Tristeza', x: -1, y: -1 },
  { id: 'ternura', nombre: 'Ternura', x: 1, y: -1 },
]
/** En qué esquina está un punto (0–3), o −1. */
export const esquinaDe = ([x, y]) => ESQUINAS.findIndex((e) => x * e.x > 0.55 && y * e.y > 0.55)

/** De oído: null si el punto quedó cerca de la original y del mismo lado (menor o mayor); si no, hacia dónde falta. */
export function fallaClima([x, y], [ox, oy]) {
  const [dx, dy] = [ox - x, oy - y]
  if (Math.hypot(dx, dy) < 0.42 && ox * x > 0) return null
  const falta = []
  if (Math.abs(dy) > 0.25) falta.push(dy > 0 ? 'más agitada' : 'más quieta')
  if (Math.abs(dx) > 0.25 || ox * x < 0) falta.push(dx > 0 ? 'más clara' : 'más oscura')
  return falta.join(' y ')
}

export function textoLugar([x, y]) {
  return `${y > 0.2 ? 'agitada' : y < -0.2 ? 'quieta' : 'a media energía'} y ${x > 0.2 ? 'clara' : x < -0.2 ? 'oscura' : 'entre clara y oscura'}`
}

// --- Los seis (S67) ---
export const movidas = (a, desde) => CLAVES.filter((k) => a[k] !== desde[k])
const E = 1e-6
/** Las rondas de «Los seis»: a dónde hay que llegar. Vale cualquier ajuste que llegue sin pasarse de cambios. */
export const RETOS = {
  nostalgia: {
    max: 2,
    desde: ajuste(1, 1, 1, 0, 1, 0),
    sol: { tempo: -1, modo: -1 },
    falta: ([x, y]) => (x > -0.2 + E ? 'Todavía suena clara. ¿Cuál de las seis la oscurece **de un golpe**?' : y > -0.1 + E ? 'Ya se oscureció, pero **sigue con prisa**.' : null),
  },
  intima: {
    fijo: 'tempo',
    desde: ajuste(0, 1, 1, 1, 1, 1),
    sol: { fuerza: -1, toque: -1, brillo: -1 },
    falta: ([x, y]) => (y > -0.3 + E ? 'Todavía grita. ¿Cómo toca alguien que **no quiere despertar a nadie**?' : x > 0.5 + E ? 'Ya está quieta, pero sigue **muy brillante o muy aguda**.' : null),
  },
  duele: {
    max: 2,
    desde: ajuste(-1, -1, 0, -1, -1, 0),
    sol: { tempo: 1, toque: 1 },
    falta: ([x, y]) => (y < 0.4 - E ? 'Todavía no se baila. ¿Qué es lo primero que **mueve al cuerpo**?' : x > -0.25 + E ? 'Ya se baila, pero **dejó de doler**.' : null),
  },
  tierna: {
    max: 3,
    fijo: 'fuerza',
    desde: ajuste(1, -1, 0, 0, 1, 1),
    sol: { tempo: -1, modo: 1, toque: -1 },
    falta: ([x, y]) => (x < 0.4 - E ? 'Todavía amenaza. ¿Cuál de las seis la **aclara de un golpe**?' : y > -0.1 + E ? 'Ya es clara, pero le falta calma. Con la fuerza quieta, quedan **dos** que la calman.' : null),
  },
}
/** null si llegó, o qué le falta. */
export function fallaSeis(reto, a) {
  const { max, desde, falta } = RETOS[reto]
  const falla = falta(lugar(a))
  if (falla) return falla
  const n = movidas(a, desde).length
  return max && n > max ? `Suena bien, pero van **${n} cambios**. Regresa los que menos se oigan.` : null
}

// --- Forma, nivel 8 ---
/** De cuánto a cuánto cambia (de −d a d), del cambio más grande al más chico. El modo solo tiene dos lados. */
const PASO = [1, 0.75, 0.55, 0.42, 0.32]
const PASO_TEMPO = [1, 0.7, 0.48, 0.32, 0.19]
const PASO_ALTURA = [12, 9, 7, 5, 3]
/** El mismo ajuste con una sola cosa distinta: [antes, después]. `sube` = hacia arriba; `modo` = el de las dos cuando no es lo que cambia. */
export function cambiaUna(que, dif, { sube = true, modo = 1 } = {}) {
  const base = { ...NEUTRO, modo }
  const d = (que === 'tempo' ? PASO_TEMPO : PASO)[dif - 1] * (sube ? 1 : -1)
  if (que === 'modo') return [{ ...base, modo: -Math.sign(d) }, { ...base, modo: Math.sign(d) }]
  // La altura mueve toda la frase, con su bajo: así puede cambiar menos de una octava.
  if (que === 'altura') return [base, { ...base, semis: PASO_ALTURA[dif - 1] * (sube ? 1 : -1) }]
  return [{ ...base, [que]: -d }, { ...base, [que]: d }]
}
/** Dónde queda en su rayita (−1 a 1) cada versión de `cambiaUna`. */
export function enRaya(que, versiones) {
  const [antes, ahora] = versiones.map((a) => (que === 'altura' ? (a.semis ?? 0) / 12 : a[que]))
  return { que, antes, ahora }
}

// --- Tu emoción (se guarda en progress/forma.js) ---
export const LARGO_PALABRA = 24
/** Lo guardado, revisado: { palabra, ajuste, siento }; null si no hay nada. */
export function limpiarEmocion(e) {
  if (!e || typeof e !== 'object') return null
  const texto = (x) => (typeof x === 'string' ? x.slice(0, LARGO_PALABRA) : '')
  const bien = e.ajuste && CLAVES.every((k) => (k === 'modo' ? [-1, 1] : [-1, 0, 1]).includes(e.ajuste[k]))
  const limpia = { palabra: texto(e.palabra), ajuste: bien ? Object.fromEntries(CLAVES.map((k) => [k, e.ajuste[k]])) : null, siento: texto(e.siento) }
  return limpia.palabra || limpia.ajuste || limpia.siento ? limpia : null
}
