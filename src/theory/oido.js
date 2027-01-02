// Datos y generadores de preguntas del Entrenamiento de oído.
// Cada modo define: niveles, opciones(nivel), elementosNuevos(nivel) (lo que se sumó en ese nivel: cada uno tiene que
// salir bien 2 veces para aprobarlo; ver progress/entrenamiento.js) y generar(nivel, ajustes, anterior, contexto).
// `contexto` = { items, nuevos }: las estadísticas del modo y los elementos nuevos, para que el sorteo saque más lo
// que más se falla y lo recién sumado (`elegirPesado`).
// Una pregunta es { item, sonido, notas, sonidoDe(id), explicacion }:
//  - item: id de la respuesta correcta
//  - sonido: lo que suena (formato de audio/sonido.js)
//  - notas: notas para marcar en el piano al responder
//  - sonidoDe(id): cómo sonaría otra opción (para comparar tras responder)
import { Note } from 'tonal'
import { FUNCIONES, FUNCION_GRADO, ORDEN_FUNCIONES, ROMANOS, acordeDeGrado, cifrado } from './acordes.js'
import { frecuencia, hz, midi, nombre, notaDesdeMidi } from './notas.js'
import { FINALES, FRASES_FINAL, ORO_FINAL } from './llegada.js'
import { A_QUIEN, RESPUESTAS_EMPUJON, dominanteDe, fraseDeEmpujon } from './dominantes.js'
import { LLEGADAS, casaMenor } from './cadenas.js'
import { POR_DONDE, fraseDonde, vocesDonde } from './dePaso.js'
import { DISTANCIAS, compartidas, saltoA, vocesSalto } from './mediantes.js'
import { MARCOS, PRESTADOS, RESPUESTAS_PRESTAMO, prestadoEn, sinPrestar } from './prestamo.js'
// «Toca el acorde» vive en su archivo y usa elegirPesado y ajusteAbsoluto de aquí: impórtalo siempre a través de
// este archivo (MODOS_OIDO), no antes.
import { modoTocar } from './tocarAcordes.js'
import { modoDinamica } from './oidoDinamica.js'
import { modoEspacio } from './oidoEspacio.js'
import { modoTimbre } from './oidoTimbre.js'
import { modoMezcla } from './oidoMezcla.js'
import { modoMelodia } from './oidoMelodia.js'
import { modoForma } from './oidoForma.js'
import { modoFrecuencias } from './oidoFrecuencias.js'

function azar(lista) {
  return lista[Math.floor(Math.random() * lista.length)]
}

function entre(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

/**
 * Elige al azar dando más peso a lo que más se falla (`items`: { id: { a, t } }) y a lo recién sumado al nivel
 * (`nuevos`), sin repetir `anterior` (si hay más de una opción). Todo puede salir: nunca deja de cubrir el nivel.
 */
export function elegirPesado(lista, { anterior, items = {}, nuevos = [] } = {}) {
  const resto = lista.length > 1 && anterior != null ? lista.filter((x) => x !== anterior) : lista
  const peso = (id) => {
    const it = items[id] ?? { a: 0, t: 0 }
    const fallo = (it.t - it.a + 1) / (it.t + 2) // 0…1 (sin datos, 0,5)
    return 1 + 2 * fallo + (nuevos.includes(id) ? 1.5 : 0)
  }
  const total = resto.reduce((s, id) => s + peso(id), 0)
  let r = Math.random() * total
  for (const id of resto) {
    r -= peso(id)
    if (r < 0) return id
  }
  return resto.at(-1)
}

// ---------------------------------------------------------------------------
// Intervalos
// ---------------------------------------------------------------------------

export const INTERVALOS = {
  '2m': { semitonos: 1, nombre: '2.ª menor', siente: 'un roce tenso, muy pegado' },
  '2M': { semitonos: 2, nombre: '2.ª mayor', siente: 'un paso de escala' },
  '3m': { semitonos: 3, nombre: '3.ª menor', siente: 'melancólica, la base del acorde menor' },
  '3M': { semitonos: 4, nombre: '3.ª mayor', siente: 'luminosa, la base del acorde mayor' },
  '4J': { semitonos: 5, nombre: '4.ª justa', siente: 'abierta, como un llamado' },
  TT: { semitonos: 6, nombre: 'Tritono', siente: 'inestable e inquietante, pide resolver' },
  '5J': { semitonos: 7, nombre: '5.ª justa', siente: 'hueca y estable, el «power chord»' },
  '6m': { semitonos: 8, nombre: '6.ª menor', siente: 'dulce y algo triste' },
  '6M': { semitonos: 9, nombre: '6.ª mayor', siente: 'cálida y amplia' },
  '7m': { semitonos: 10, nombre: '7.ª menor', siente: 'pide moverse, suena a blues' },
  '7M': { semitonos: 11, nombre: '7.ª mayor', siente: 'muy tensa, casi llega a la octava' },
  '8J': { semitonos: 12, nombre: 'Octava', siente: 'la misma nota, más aguda' },
}

const ORDEN_INTERVALOS = Object.keys(INTERVALOS)

// Cada nivel suma intervalos al anterior.
const NUEVOS_POR_NIVEL = [['3M', '5J'], ['8J'], ['3m'], ['4J'], ['2M', '6M'], ['2m', '6m'], ['7m', '7M'], ['TT']]

function intervalosDelNivel(nivel) {
  const ids = NUEVOS_POR_NIVEL.slice(0, nivel).flat()
  return ORDEN_INTERVALOS.filter((id) => ids.includes(id))
}

export const DIRECCIONES = [
  { id: 'sube', label: 'Subiendo' },
  { id: 'baja', label: 'Bajando' },
  { id: 'juntas', label: 'A la vez' },
]

function sonidoIntervalo(raiz, semitonos, direccion) {
  const grave = notaDesdeMidi(raiz)
  const aguda = notaDesdeMidi(raiz + semitonos)
  if (direccion === 'juntas') return { notas: [grave, aguda], modo: 'acorde', duracion: 1.6 }
  const notas = direccion === 'baja' ? [aguda, grave] : [grave, aguda]
  return { notas, modo: 'secuencia', intervalo: 0.7, duracion: 1.1 }
}

export const modoIntervalos = {
  id: 'intervalos',
  titulo: 'Intervalos',
  // Color del área que entrena (Oído no es un área): intervalos → Melodía, acordes → Armonía, notas → Melodía.
  acento: 'var(--color-melodia)',
  descripcion: 'Escucha dos notas y elige la distancia entre ellas.',
  info:
    'Cada intervalo tiene su **carácter**: la 3.ª mayor es luminosa, la 5.ª justa hueca y estable, el tritono ' +
    'inquietante. Empiezas con 3.ª mayor y 5.ª justa y en cada nivel se suman más. Subes al acertar ' +
    '**8 de las últimas 10**, con lo nuevo del nivel bien **2 veces**. La dificultad abre más octavas para la nota de ' +
    'abajo; cada nivel recuerda la más alta con la que lo pasaste.',
  pregunta: '¿Qué intervalo suena?',
  dificultad: true, // rueda de Dificultad (octavas en las que puede sonar)
  nombreDificultad: 'Octavas',
  direcciones: true, // Subiendo / Bajando / A la vez
  // Puntitos del arranque: los 12 intervalos de la 2.ª menor (abajo) a la octava (arriba); encendidos los del nivel.
  puntosNivel: (nivel) => {
    const ids = new Set(intervalosDelNivel(nivel))
    return { encendidos: ORDEN_INTERVALOS.map((id) => ids.has(id)), etiquetas: ORDEN_INTERVALOS.map((id) => INTERVALOS[id].nombre) }
  },
  niveles: NUEVOS_POR_NIVEL.length,
  nuevosEnNivel: (nivel) => (NUEVOS_POR_NIVEL[nivel - 1] ?? []).map((id) => INTERVALOS[id].nombre),
  elementosNuevos: (nivel) => NUEVOS_POR_NIVEL[nivel - 1] ?? [],
  nombreItem: (id) => INTERVALOS[id]?.nombre ?? id,
  opciones: (nivel) => intervalosDelNivel(nivel).map((id) => ({ id, label: INTERVALOS[id].nombre })),
  generar(nivel, ajustes = {}, anterior, contexto = {}) {
    const direccion = ajustes.direccion ?? 'sube'
    const ids = intervalosDelNivel(nivel)
    const item = elegirPesado(ids, { anterior: anterior?.item, ...contexto })
    // La nota de abajo, entre Fa de la octava anterior y Mi de una de las octavas elegidas (dificultad 1 = Fa3–Mi4).
    const o = azar(octavasDe(ajusteAbsoluto(ajustes, 'octavas')))
    const raiz = entre(midi(`F${o - 1}`), midi(`E${o}`))
    const semitonos = INTERVALOS[item].semitonos
    return {
      item,
      sonido: sonidoIntervalo(raiz, semitonos, direccion),
      notas: [notaDesdeMidi(raiz), notaDesdeMidi(raiz + semitonos)],
      sonidoDe: (id) => sonidoIntervalo(raiz, INTERVALOS[id].semitonos, direccion),
      explicacion: `${nombre(notaDesdeMidi(raiz))} → ${nombre(notaDesdeMidi(raiz + semitonos))}: ${semitonos} semitono${semitonos === 1 ? '' : 's'}. Se siente ${INTERVALOS[item].siente}.`,
    }
  },
}

// ---------------------------------------------------------------------------
// Acordes (reordenado con «las tres perillas»): el NIVEL suma tipos de acorde y la DIFICULTAD es cómo suena
// (antes los niveles eran arpegio → solo el acorde → invertidos; ahora son las dificultades 1–3).
// ---------------------------------------------------------------------------

/** Tipos de acorde: semitonos desde la fundamental. */
export const ACORDES = {
  mayor: { nombre: 'Mayor', semitonos: [0, 4, 7], siente: 'luminoso y estable' },
  menor: { nombre: 'Menor', semitonos: [0, 3, 7], siente: 'íntimo y melancólico' },
  dis: { nombre: 'Disminuido', semitonos: [0, 3, 6], siente: 'apretado y tenso: pide moverse' },
  aum: { nombre: 'Aumentado', semitonos: [0, 4, 8], siente: 'flotante, como un sueño sin suelo' },
  dom7: { nombre: 'Séptima de dominante', corto: '7 de dominante', semitonos: [0, 4, 7, 10], siente: 'mayor con un roce que pide volver a casa' },
  maj7: { nombre: 'Mayor con 7.ª mayor', corto: 'Maj7', semitonos: [0, 4, 7, 11], siente: 'mayor y suave, con brillo de jazz' },
  m7: { nombre: 'Menor con 7.ª', corto: 'm7', semitonos: [0, 3, 7, 10], siente: 'menor pero relajado, sin drama' },
  semidis: { nombre: 'Semidisminuido', corto: 'm7♭5', semitonos: [0, 3, 6, 10], siente: 'oscuro, a medio camino' },
  dis7: { nombre: 'Disminuido con 7.ª', corto: '°7', semitonos: [0, 3, 6, 9], siente: 'a suspenso puro' },
  maj9: { nombre: 'Mayor con 9.ª', corto: 'Maj9', semitonos: [0, 4, 7, 11, 14], siente: 'suave y con aire: es el Maj7 con una nota más arriba' },
  m9: { nombre: 'Menor con 9.ª', corto: 'm9', semitonos: [0, 3, 7, 10, 14], siente: 'cálido y con espacio: es el m7 con una nota más arriba' },
  sus2: { nombre: 'Suspendido 2', corto: 'sus2', semitonos: [0, 2, 7], siente: 'abierto, sin decidirse: no hay tercera' },
  sus4: { nombre: 'Suspendido 4', corto: 'sus4', semitonos: [0, 5, 7], siente: 'a espera: la 4.ª quiere bajar a la tercera' },
  add9: { nombre: 'Mayor con 9.ª añadida', corto: 'add9', semitonos: [0, 4, 7, 14], siente: 'mayor y con aire: la tercera sigue ahí' },
  nueve: { nombre: 'Novena de dominante', corto: '9', semitonos: [0, 4, 7, 10, 14], siente: 'a tensión con brillo: es el 7 con una nota más arriba' },
}

/** El nivel de la 7.3 «¿Está la tercera?»: no suma a los de antes; solo estas cinco respuestas. */
const NIVEL_SUS = 8
const CINCO_SUS = ['mayor', 'menor', 'sus2', 'sus4', 'add9']

/** Lo que se suma en cada nivel; las séptimas se abren con su lección (`requiereNivel`). */
const NUEVOS_ACORDES = [['mayor', 'menor'], ['dis'], ['aum'], ['dom7'], ['maj7', 'm7'], ['semidis', 'dis7'], ['maj9', 'm9', 'nueve'], ['sus2', 'sus4', 'add9']]
const ORDEN_ACORDES = NUEVOS_ACORDES.flat()

function acordesDelNivel(nivel) {
  if (nivel === NIVEL_SUS) return CINCO_SUS
  return NUEVOS_ACORDES.slice(0, Math.max(1, nivel)).flat()
}

/** Dificultad = cómo suena: 1 arpegio y luego el acorde · 2 solo el acorde · 3 + inversiones · 4 + registro amplio · 5 + abiertos. */
const DIFICULTADES_ACORDES = ['Arpegio y acorde', 'Solo el acorde', '+ Inversiones', '+ Registro amplio', '+ Voicings abiertos']

function notasAcorde(raiz, tipo, { inversion = 0, abierto = false } = {}) {
  const m = ACORDES[tipo].semitonos.map((s) => raiz + s)
  const novena = m.at(-1) > 12 ? m.pop() : null
  for (let i = 0; i < inversion; i++) m.push(m.shift() + 12)
  // Abierto: la segunda voz sube una octava (1 · 5 · 3 en una tríada), como en la lección 4.5.
  if (abierto) m.push(m.splice(1, 1)[0] + 12)
  // La 9 va siempre arriba, se voltee lo que se voltee: ahí es donde se reconoce.
  if (novena) m.push(novena > Math.max(...m) ? novena : novena + 12)
  // Lo muy agudo baja una octava entero.
  if (novena && m.at(-1) > 96) return m.map((x) => notaDesdeMidi(x - 12))
  return m.map(notaDesdeMidi)
}

function sonidoAcorde(notas, dificultad) {
  if (dificultad <= 1) return { notas: [...notas, notas], modo: 'secuencia', intervalo: 0.4, duracion: 1.4 }
  return { notas, modo: 'acorde', duracion: 1.8 }
}

export const modoAcordes = {
  id: 'acordes',
  titulo: 'Acordes',
  acento: 'var(--color-armonia)',
  descripcion: 'Escucha un acorde y elige qué tipo es.',
  info:
    'El acorde **mayor** suena luminoso y el **menor** íntimo; solo cambia la nota del medio (la 3.ª). En cada nivel ' +
    'entra un tipo más: disminuido, aumentado y, con sus lecciones, las séptimas y las novenas. El último solo pregunta **si está la tercera**: mayor, menor, sus2, sus4 o add9, siempre con su nota abajo (un Csus2 volteado es un Gsus4). Subes al acertar **8 de las ' +
    'últimas 10**, con el tipo nuevo bien **2 veces**. La dificultad cambia cómo suena: primero el arpegio, luego solo ' +
    'el acorde, invertido, en otros registros y abierto.',
  pregunta: '¿Qué acorde es?',
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Sonido',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES_ACORDES.map((_, i) => i < d), etiquetas: DIFICULTADES_ACORDES }),
  // Puntitos del arranque: todos los tipos (mayor abajo), encendidos los del nivel.
  puntosNivel: (nivel) => {
    const ids = new Set(acordesDelNivel(nivel))
    return { encendidos: ORDEN_ACORDES.map((id) => ids.has(id)), etiquetas: ORDEN_ACORDES.map((id) => ACORDES[id].nombre) }
  },
  niveles: NUEVOS_ACORDES.length,
  // Las séptimas, con candado hasta su lección: la 5.2 trae el V7, la 5.5 el ii–V–I (m7 y maj7) la 7.1, m7♭5 y °7, la 7.2, las novenas, y la 7.3, los sus y el add9.
  requiereNivel: { 4: '5.2', 5: '5.5', 6: '7.1', 7: '7.2', [NIVEL_SUS]: '7.3' },
  nuevosEnNivel: (nivel) => (NUEVOS_ACORDES[nivel - 1] ?? []).map((id) => ACORDES[id].nombre),
  elementosNuevos: (nivel) => NUEVOS_ACORDES[nivel - 1] ?? [],
  nombreItem: (id) => ACORDES[id]?.nombre ?? id,
  opciones: (nivel) => acordesDelNivel(nivel).map((id) => ({ id, label: ACORDES[id].corto ?? ACORDES[id].nombre })),
  generar(nivel, ajustes, anterior, contexto = {}) {
    // Sin evitar repeticiones: que salga dos veces seguidas el mismo es parte del reto.
    const item = elegirPesado(acordesDelNivel(nivel), contexto)
    const dif = ajusteAbsoluto(ajustes, 'dificultad')
    // Registro: Do4–La4; desde la dificultad 4, de Do3 a La5.
    // Un sus no se voltea (Csus2 con Sol abajo es Gsus4): en su nivel, la dificultad 3 abre una octava más en vez de invertir.
    const sus = nivel === NIVEL_SUS
    const o = dif >= 4 ? azar([3, 4, 5]) : sus && dif === 3 ? azar([3, 4]) : 4
    const raiz = entre(midi(`C${o}`), midi(`A${o}`))
    const tam = Math.min(4, ACORDES[item].semitonos.length)
    const inversion = dif >= 3 && !sus ? entre(0, tam - 1) : 0
    const abierto = dif >= 5 && Math.random() < 0.5
    const forma = { inversion, abierto }
    const notas = notasAcorde(raiz, item, forma)
    const nombreRaiz = nombre(notaDesdeMidi(raiz), { octava: false })
    return {
      item,
      sonido: sonidoAcorde(notas, dif),
      notas,
      sonidoDe: (id) => sonidoAcorde(notasAcorde(raiz, id, { ...forma, inversion: Math.min(inversion, ACORDES[id].semitonos.length - 1, 3) }), dif),
      explicacion: `${nombreRaiz} ${ACORDES[item].nombre.toLowerCase()}: ${notas.map((n) => nombre(n, { octava: false })).join(' – ')}. Suena ${ACORDES[item].siente}.`,
    }
  },
}

/**
 * Migración de los datos de Acordes de antes (niveles = arpegio, solo el acorde, invertidos; mayor o menor): llegar
 * al nivel N de antes = aprobar «Mayor y menor» con la dificultad N − 1. La forma de sonar que tenías elegida pasa a
 * ser la Dificultad. `legado` guarda el nivel de antes (las metas de Acordes de las rutas lo traducen con `legado`).
 */
export function migrarAcordes(m) {
  const antes = Math.max(1, Math.min(3, Math.floor(Number(m.nivelMax) || 1)))
  const elegido = Math.max(1, Math.min(3, Math.floor(Number(m.nivel) || 1)))
  const superado = antes > 1 ? { 1: antes - 1 } : {}
  const nivelMax = antes > 1 ? 2 : 1
  return { ...m, nivel: nivelMax, nivelMax, superado, legado: antes, ajustes: { ...(m.ajustes ?? {}), dificultad: elegido } }
}

// ---------------------------------------------------------------------------
// Oído absoluto (juego): adivinar la nota sin referencia
// ---------------------------------------------------------------------------

// Orden en que se van sumando notas: primero naturales bien separadas.
const ORDEN_ABSOLUTO = ['C', 'G', 'E', 'A', 'D', 'F', 'B', 'F#', 'A#', 'C#', 'G#', 'D#']
export const CROMATICA = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

/**
 * Nombre de la clase de nota: 'C#' -> 'Do♯'. Con cifrado 'en' (pedido del usuario: se cambia tocando una nota en la
 * cajita de notas del arranque), en letras: 'C#' -> 'C♯'.
 */
export function nombreClase(clase, cifrado = 'es') {
  if (cifrado === 'en') return clase.replace('#', '♯')
  return nombre(`${clase}4`, { octava: false })
}

/** Nombre de una nota con octava según el cifrado: 'C#4' -> 'Do♯4' o 'C♯4'. */
function nombreCifrado(nota, cifrado = 'es') {
  return cifrado === 'en' ? nota.replace('#', '♯') : nombre(nota)
}

/** Clase de nota de una nota con octava: 'C#4' -> 'C#'. */
export function claseDe(nota) {
  return nota.replace(/-?\d+$/, '')
}

/**
 * Modos de juego del oído absoluto (pedido del usuario; se eligen en el arranque, `ajustes.juego`).
 *  - normal: se sube como en todos los modos (8 de las últimas 10, con la nota nueva bien 2 veces).
 *  - rapido: el nivel es un MULTIPLICADOR (`ajustes.multiplicador`, ×1…×10): empiezas con 2 + N notas, cada
 *    `ajustes.cadaAciertos` aciertos (8 por defecto) se suman N más y cada fallo quita una al azar. Es una partida
 *    aparte: no mueve el nivel del modo normal.
 *  - contrarreloj: como el normal, con `ajustes.segundos` por nota (5 por defecto).
 */
export const JUEGOS_ABSOLUTO = [
  { id: 'normal', nombre: 'Normal' },
  { id: 'rapido', nombre: 'Rápido', multiplicador: true },
  { id: 'contrarreloj', nombre: 'Contrarreloj', segundos: 5 },
]

/** Ajustes que se pueden cambiar en el arranque (valor por defecto y límites). */
export const AJUSTES_ABSOLUTO = {
  multiplicador: { defecto: 1, min: 1, max: 10 },
  cadaAciertos: { defecto: 8, min: 2, max: 20 },
  segundos: { defecto: 5, min: 2, max: 15 },
  octavas: { defecto: 1, min: 1, max: 5 },
  // Vidas (pedido del usuario): 1…20 y, encima, ∞ (21). En Rápido, debajo del 1 está la Escalada (0).
  vidas: { defecto: 5, min: 0, max: 21 },
  // Entrenamiento de ritmo: su rueda de Dificultad no son octavas sino el margen de precisión (theory/ritmo.js).
  dificultad: { defecto: 1, min: 1, max: 5 },
}

export const VIDAS_INFINITAS = 21
/** Rápido con 0 vidas: las vidas son las notas que subes desde el inicio; si vuelves al inicio, se acaba. */
export const VIDAS_ESCALADA = 0

/** Vidas elegidas para un juego (fuera de Rápido no existe la Escalada: mínimo 1). */
export function vidasDe(ajustes, rapido = false) {
  const v = ajusteAbsoluto(ajustes, 'vidas')
  return rapido ? v : Math.max(1, v)
}

/** Valor de un ajuste del oído absoluto, dentro de sus límites. */
export function ajusteAbsoluto(ajustes, clave) {
  const { defecto, min, max } = AJUSTES_ABSOLUTO[clave]
  const v = Number(ajustes?.[clave])
  return Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : defecto
}

/** Segundos del Contrarreloj: los elegidos o, si no, los del juego (5 por nota; 10 por acorde en «Toca el acorde»). */
export function segundosDe(ajustes, juego) {
  return ajusteAbsoluto({ segundos: juego?.segundos, ...ajustes }, 'segundos')
}

/** Texto de cada modo de juego según los ajustes (los números van en negrita). `modo.unidad`: «nota» o «acorde». */
export function textoJuego(id, ajustes, modo) {
  const unidad = modo?.unidad ?? 'nota'
  if (id === 'rapido') {
    const n = ajusteAbsoluto(ajustes, 'multiplicador')
    const k = ajusteAbsoluto(ajustes, 'cadaAciertos')
    return `Tu nivel multiplica: empiezas con **${n} ${n === 1 ? 'nota extra' : 'notas extra'}** y cada **${k} aciertos** se suman ${n} más. Cada fallo quita una nota al azar.`
  }
  if (id === 'contrarreloj') {
    return `Tienes **${segundosDe(ajustes, modo?.juegos?.find((j) => j.id === id))} segundos** por ${unidad}. Si se acaba el tiempo, cuenta como fallo.`
  }
  if (unidad === 'acorde') return 'Acierta **8 de las últimas 10**, con los acordes nuevos bien **2 veces**, y entran acordes más complejos.'
  return 'Acierta **8 de las últimas 10**, con la nota nueva bien **2 veces**, y se suma otra nota.'
}

/** El modo de juego elegido (`juegos`: los del modo; por defecto, los del oído absoluto). */
export function getJuego(id, juegos = JUEGOS_ABSOLUTO) {
  return juegos.find((j) => j.id === id) ?? juegos[0]
}

// Octavas (pedido del usuario): se van sumando una arriba, una abajo y así: 4 → 4–5 → 3–5 → 3–6 → 2–6.
const ORDEN_OCTAVAS = [4, 5, 3, 6, 2]
export const OCTAVAS_POSIBLES = [2, 3, 4, 5, 6]

/** Las octavas en las que puede sonar la nota con `n` octavas elegidas (de grave a aguda). */
export function octavasDe(n) {
  return ORDEN_OCTAVAS.slice(0, Math.max(1, Math.min(ORDEN_OCTAVAS.length, n))).sort((a, b) => a - b)
}

export function notasDelNivel(nivel) {
  const set = ORDEN_ABSOLUTO.slice(0, nivel + 1) // nivel 1 = 2 notas
  return CROMATICA.filter((c) => set.includes(c))
}

/** La nota que se suma en ese nivel (null en el 1, que empieza con dos). */
export function notaNuevaDelNivel(nivel) {
  return nivel >= 2 ? (ORDEN_ABSOLUTO[nivel] ?? null) : null
}

/** Modo Rápido: las dos notas de base (Do y Sol) y las del principio con el multiplicador N (2 + N). */
export const NOTAS_BASE = ORDEN_ABSOLUTO.slice(0, 2)
export function notasInicialesRapido(n) {
  return notasDelNivel(Math.min(ORDEN_ABSOLUTO.length - 1, 1 + n))
}

/** Modo Rápido: suma `n` notas (las siguientes del orden que aún no estén). Devuelve { notas, sumadas }. */
export function sumarNotas(notas, n) {
  const sumadas = ORDEN_ABSOLUTO.filter((c) => !notas.includes(c)).slice(0, n)
  return { notas: CROMATICA.filter((c) => notas.includes(c) || sumadas.includes(c)), sumadas }
}

/** Modo Rápido: quita una nota al azar (siempre quedan al menos 2). Devuelve { notas, quitada }. */
export function quitarNotaAlAzar(notas) {
  if (notas.length <= 2) return { notas, quitada: null }
  const quitada = azar(notas)
  return { notas: notas.filter((c) => c !== quitada), quitada }
}

export const modoAbsoluto = {
  id: 'absoluto',
  titulo: 'Oído absoluto',
  acento: 'var(--color-melodia)',
  descripcion: 'Un juego: adivina la nota sin ninguna referencia.',
  // Burbuja ⓘ del arranque (se despliega al tocarla).
  info:
    'Es un **juego**: suena una nota sin ninguna referencia y la tocas en el piano. Empiezas con 2 notas (las demás ' +
    'tienen candado) y se desbloquea una más al acertar **8 de las últimas 10**, con la nota nueva bien **2 veces**. ' +
    'En adultos el oído absoluto ' +
    'es muy difícil de adquirir, así que tómalo como un reto divertido, no como una promesa. Entre nota y nota suenan ' +
    'unas notas al azar y un ruido corto: así la nota anterior no te sirve de pista.',
  pregunta: '¿Qué nota es?',
  limpiar: true, // borrador de oído entre preguntas (ver limpiarOido en audio/engine.js)
  niveles: ORDEN_ABSOLUTO.length - 1,
  nombreNivel: (nivel) => `${nivel + 1} notas`,
  nuevosEnNivel: (nivel) =>
    nivel === 1 ? ORDEN_ABSOLUTO.slice(0, 2).map((c) => nombreClase(c)) : [nombreClase(ORDEN_ABSOLUTO[nivel])],
  elementosNuevos: (nivel) => (nivel === 1 ? ORDEN_ABSOLUTO.slice(0, 2) : [ORDEN_ABSOLUTO[nivel]].filter(Boolean)),
  nombreItem: (id, ajustes) => nombreClase(id, ajustes?.cifrado),
  dificultad: true,
  nombreDificultad: 'Octavas',
  // Puntitos del arranque: un piano roll de 12 notas (Do abajo) con las del nivel (en Rápido, las 2 + N del principio).
  puntosNivel: (nivel, { rapido } = {}) => {
    const notas = new Set(rapido ? notasInicialesRapido(nivel) : notasDelNivel(nivel))
    return {
      encendidos: CROMATICA.map((c) => notas.has(c)),
      etiquetas: CROMATICA.map((c) => nombreClase(c)),
      negras: CROMATICA.map((c) => c.includes('#')),
    }
  },
  piano: true, // se responde tocando el piano (las notas aún no desbloqueadas van con candado)
  juegos: JUEGOS_ABSOLUTO,
  // `ajustes.notas` (modo Rápido): las notas de la partida en lugar de las del nivel.
  opciones: (nivel, ajustes) => (ajustes?.notas ?? notasDelNivel(nivel)).map((id) => ({ id, label: nombreClase(id, ajustes?.cifrado) })),
  generar(nivel, ajustes, anterior, contexto = {}) {
    // En Rápido, las notas de la partida al azar; si no, con más peso lo que más se falla y la nota nueva.
    const item = ajustes?.notas ? azar(ajustes.notas) : elegirPesado(notasDelNivel(nivel), contexto)
    // La octava sale al azar entre las elegidas en el arranque (`ajustes.octavas`: 1 = solo la 4).
    const octava = azar(octavasDe(ajusteAbsoluto(ajustes, 'octavas')))
    const nota = `${item}${octava}`
    return {
      item,
      sonido: { notas: [nota], modo: 'secuencia', duracion: 1.6 },
      notas: [nota],
      sonidoDe: (id) => ({ notas: [`${id}${octava}`], modo: 'secuencia', duracion: 1.6 }),
      explicacion: `Sonó ${nombreCifrado(nota, ajustes?.cifrado)} (${hz(frecuencia(nota))}).`,
    }
  },
}


// ---------------------------------------------------------------------------
// Funciones (se abre con la lección 5.1): suena la casa (el I) y luego un acorde: ¿T, S o D?
// Propuesta aprobada de «las tres perillas» (https://claude.ai/artifact/3L2HVesmNfUkDZ9ww1Z2BF):
//  - Nivel = qué entra (los grados que pueden sonar).
//  - Dificultad = cómo suena: aquí, las TONALIDADES (y luego inversiones y registro), no las octavas.
// ---------------------------------------------------------------------------

/** Lo que se suma en cada nivel (el 5 es la frase: suenan cuatro acordes y se pregunta por el último). */
/** `nuevos`: los grados que entran en ese nivel (cada uno tiene que salir bien 2 veces para aprobarlo; el I no, que sale poco). */
const NIVELES_FUNCIONES = [
  { nombre: 'T o D', grados: ['I', 'V'], nuevos: ['V'] },
  { nombre: '+ Subdominante', grados: ['I', 'IV', 'V'], nuevos: ['IV'] },
  { nombre: '+ vi y ii', grados: ['I', 'ii', 'IV', 'V', 'vi'], nuevos: ['vi', 'ii'] },
  { nombre: 'Los 7 acordes', grados: ROMANOS, nuevos: ['iii', 'vii°'] },
  { nombre: 'Dentro de una frase', grados: ROMANOS, frase: true, nuevos: [] },
  { nombre: 'Con séptima o novena', grados: ROMANOS, vestido: true, nuevos: ['V7', 'IVmaj7', 'ii7', 'vi7'] },
  { nombre: '¿Cuál es el prestado?', grados: ROMANOS, prestado: true, nuevos: RESPUESTAS_PRESTAMO },
  { nombre: '¿Cómo terminó?', grados: ROMANOS, final: true, nuevos: Object.keys(FINALES) },
  { nombre: '¿A quién empujó?', grados: ROMANOS, empujon: true, nuevos: RESPUESTAS_EMPUJON },
  { nombre: '¿Llegó o siguió?', grados: ROMANOS, llegada: true, nuevos: Object.keys(LLEGADAS) },
  { nombre: '¿Por dónde llegó?', grados: ROMANOS, camino: true, nuevos: Object.keys(POR_DONDE) },
  { nombre: '¿Qué tan lejos saltó?', grados: ROMANOS, salto: true, nuevos: Object.keys(DISTANCIAS) },
]
/** Cada grado con su séptima (nivel 6, A3.5), y los que además pueden llevar novena: en iii y vii° roza (A3.2). */
const VESTIDO = { I: 'Imaj7', ii: 'ii7', iii: 'iii7', IV: 'IVmaj7', V: 'V7', vi: 'vi7', 'vii°': 'viiø7' }
const CON_NUEVE = ['I', 'ii', 'IV', 'V', 'vi']

/** Dificultad = tonalidades: 1 Do · 2 Do, Sol y Fa · 3 todas las mayores · 4 + inversiones · 5 + registro amplio. */
const DIFICULTADES_FUNCIONES = ['Do', 'Do, Sol y Fa', 'Todas las mayores', '+ inversiones', '+ registro amplio']
const TONICAS = { 1: ['C'], 2: ['C', 'G', 'F'], 3: ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'] }

/** La tónica con octava, en el centro del teclado (entre Sol3 y Fa♯4). */
function tonicaCentrada(pc) {
  const m = Note.midi(`${pc}4`)
  return m > 66 ? `${pc}3` : `${pc}4`
}

/** Las notas del acorde puestas lo más cerca posible de `cerca` (media de alturas): voces que se mueven poco. */
function vocesCerca(notas, cerca) {
  const base = notas.map((n) => Note.midi(n))
  let mejor = base
  const mediaDe = (m) => m.reduce((s, x) => s + x, 0) / m.length
  for (let inv = 0; inv < base.length; inv++) {
    for (const sube of [-12, 0, 12]) {
      const m = base.map((x, i) => x + (i < inv ? 12 : 0) + sube).sort((a, b) => a - b)
      if (Math.abs(mediaDe(m) - cerca) < Math.abs(mediaDe(mejor) - cerca)) mejor = m
    }
  }
  return mejor
}

/**
 * Un acorde de la tonalidad listo para sonar: las voces de arriba cerca de Mi4 y el bajo abajo (la fundamental; con
 * `inversion`, la 3.ª o la 5.ª). Devuelve las notas (bajo primero). Con `vestido`, su séptima —y su novena con `nueve`—: la
 * fundamental la lleva solo el bajo.
 */
function vozFuncion(tonica, romano, { inversion = 0, subir = 0, vestido = false, nueve = false, menor = false } = {}) {
  const a = romano === 'i7' ? casaMenor(tonica) : /^V7\//.test(romano) ? dominanteDe(tonica, A_QUIEN[romano]) : PRESTADOS[romano] && !menor ? prestadoEn(tonica, romano) : acordeDeGrado(tonica, vestido ? VESTIDO[romano] : romano, { menor: menor && /^i/.test(romano) })
  const arriba = vocesCerca(vestido && !inversion ? [...a.notas.slice(1), ...(nueve ? [Note.transpose(a.raiz, '9M')] : [])] : a.notas, 65 + subir)
  const bajoPc = Note.chroma(a.notas[inversion])
  // El bajo: la primera nota con ese nombre por debajo de las voces, entre Mi2 y Sol3.
  let bajo = arriba[0] - 1
  while (((bajo % 12) + 12) % 12 !== bajoPc) bajo--
  if (bajo > 55) bajo -= 12
  if (bajo < 40) bajo += 12
  return [bajo, ...arriba].map((m) => Note.fromMidiSharps(m))
}

/**
 * Nivel 7 (A4.3): cuatro acordes que salen de la casa, y uno puede venir de la menor: ¿cuál es, o ninguno?
 * Al comparar, el mismo loop con el otro prestado; con «ninguno», sin préstamo.
 */
function preguntaPrestado(tonica, { subir, inversion, anterior, contexto }) {
  const item = elegirPesado(RESPUESTAS_PRESTAMO, { anterior: anterior?.elemento, items: contexto.items, nuevos: contexto.nuevos })
  const marco = azar(MARCOS)
  const k = marco.indexOf(null)
  const giros = marco.map((_, i) => (i && i < 3 ? inversion() : 0))
  const grados = (id) => marco.map((g) => g ?? (id === 'ninguno' ? sinPrestar(marco, item) : id))
  const voces = grados(item).map((g, i) => vozFuncion(tonica, g, { inversion: giros[i], subir }))
  const sonidoDe = (id) => ({ notas: grados(id).map((g, i) => vozFuncion(tonica, g, { inversion: giros[i], subir })), intervalo: 1.1, duracion: 1.05 })
  const suyo = PRESTADOS[item]
  const acordes = grados(item).map((g) => (PRESTADOS[g] ? prestadoEn(tonica, g).cifrado : cifrado(acordeDeGrado(tonica, g).raiz, acordeDeGrado(tonica, g).tipo)))
  const casa = nombre(tonica, { octava: false })
  return {
    item,
    elemento: item,
    sonido: sonidoDe(item),
    notas: voces[k].slice(1),
    sonidoDe,
    mezcla: { loop: { acordes, prestado: suyo ? k : null } },
    explicacion: suyo ? `${acordes[k]} es el **${item}** de ${casa} mayor, prestado de la menor: ${suyo.porque}.` : `Los cuatro son de ${casa} mayor.`,
  }
}

/**
 * Nivel 8 (A4.4; theory/llegada.js): cuatro acordes que acaban en la casa: ¿cómo llegaron? En la Picardía, la frase viene en menor.
 * Al comparar, la misma frase con el otro final.
 */
function preguntaFinal(tonica, { subir, inversion, anterior, contexto }) {
  const item = elegirPesado(Object.keys(FINALES), { anterior: anterior?.elemento, items: contexto.items, nuevos: contexto.nuevos })
  const frase = azar(FRASES_FINAL)
  // El bajo es la pista de la subida: las inversiones, solo en el segundo acorde de las demás.
  const giro = inversion()
  const voces = (id) => {
    const l = frase[id].map((g, i) => vozFuncion(tonica, g, { inversion: i === 1 && id !== 'subida' ? giro : 0, subir, menor: id === 'picardia' }))
    if (id !== 'subida') return l
    // Que el bajo de verdad suba: ♭VI y ♭VII, justo debajo de la casa.
    const casa = Note.midi(l[3][0])
    return l.map(([bajo, ...arriba], i) => [i === 1 || i === 2 ? Note.fromMidiSharps(casa - (i === 1 ? 4 : 2)) : bajo, ...arriba])
  }
  const sonidoDe = (id) => ({ notas: voces(id), intervalo: 1.1, duracion: 1.05 })
  const acordes = frase[item].map((g) => acordeDeGrado(tonica, g, { menor: item === 'picardia' && /^i/.test(g) }).cifrado)
  return {
    item,
    elemento: item,
    sonido: sonidoDe(item),
    notas: voces(item).at(-1).slice(1),
    sonidoDe,
    mezcla: { loop: { acordes, prestado: ORO_FINAL[item] } },
    explicacion: `**${FINALES[item].nombre}**, en ${nombre(tonica, { octava: false })}: ${FINALES[item].porque}.`,
  }
}

/**
 * Nivel 9 (A5.1; theory/dominantes.js): la casa y una frase de cuatro acordes; uno puede ser el V7 del que sigue: ¿a quién empujó?
 * Al comparar, otra frase con esa respuesta; con «ninguno», la misma sin su empujón.
 */
function preguntaEmpujon(tonica, { subir, inversion, anterior, contexto }) {
  const item = elegirPesado(RESPUESTAS_EMPUJON, { anterior: anterior?.elemento, items: contexto.items, nuevos: contexto.nuevos })
  const cual = entre(0, 1)
  const de = item === 'nadie' ? azar(Object.keys(A_QUIEN)) : item // con «ninguno», la frase de otro, sin empujar
  const giros = [0, 1, 2, 3].map(inversion)
  const grados = (id) => fraseDeEmpujon(id === 'nadie' ? de : id, cual, id !== 'nadie')
  const sonidoDe = (id) => ({ notas: [vozFuncion(tonica, 'I', { subir }), ...grados(id).map((g, i) => vozFuncion(tonica, g, { inversion: giros[i], subir }))], intervalo: 1, duracion: 0.95 })
  const suyos = grados(item)
  const k = item === 'nadie' ? null : suyos.indexOf(item)
  const acordes = suyos.map((g) => (A_QUIEN[g] ? dominanteDe(tonica, A_QUIEN[g]).cifrado : acordeDeGrado(tonica, g).cifrado))
  const casa = nombre(tonica, { octava: false })
  return {
    item,
    elemento: item,
    sonido: sonidoDe(item),
    notas: sonidoDe(item).notas[(k ?? 3) + 1].slice(1),
    sonidoDe,
    mezcla: { loop: { acordes, prestado: k, empuja: k !== null } },
    explicacion: k === null ? `Nadie empujó: los cuatro son de ${casa} mayor.` : `**${acordes[k]}** empujó a **${acordes[k + 1]}**, el ${A_QUIEN[item]} de ${casa}. Se escribe **${item}**.`,
  }
}

/**
 * Nivel 10 (A5.2; theory/cadenas.js): la casa, un ii–V y un acorde más: ¿llegó, siguió o se desvió?
 * Al comparar, lo mismo con el otro último acorde. En la respuesta, el mini piano: en oro, lo que cambió de la casa.
 */
function preguntaLlegada(tonica, { subir, inversion, anterior, contexto }) {
  const item = elegirPesado(Object.keys(LLEGADAS), { anterior: anterior?.elemento, items: contexto.items, nuevos: contexto.nuevos })
  const giros = [0, inversion(), inversion(), 0]
  const sonidoDe = (id) => ({ notas: ['I', 'ii', 'V', LLEGADAS[id].grado].map((g, i) => vozFuncion(tonica, g, { inversion: giros[i], subir, vestido: true })), intervalo: 1.1, duracion: 1.05 })
  const casa = nombre(tonica, { octava: false })
  const de = (g) => acordeDeGrado(tonica, g)
  const acordes = ['Imaj7', 'ii7', 'V7'].map((g) => de(g).cifrado)
  const fin = { llego: de('Imaj7'), siguio: { ...casaMenor(tonica), tipo: 'm7' }, desvio: de('vi7') }[item]
  const raiz = item === 'desvio' ? Note.transpose(fin.raiz, '-8P') : fin.raiz
  return {
    item,
    elemento: item,
    sonido: sonidoDe(item),
    notas: sonidoDe(item).notas[3].slice(1),
    sonidoDe,
    piano: item === 'llego' ? { acorde: tonica, tipo: 'maj7' } : { de: { acorde: tonica, tipo: 'maj7' }, a: { acorde: raiz, tipo: 'm7' } },
    explicacion: {
      llego: `${acordes[1]} – ${acordes[2]} – **${fin.cifrado}**: la casa, ${casa} mayor.`,
      siguio: `${acordes[1]} – ${acordes[2]} – **${fin.cifrado}**: la casa se volvió menor, y ya puede empezar otro ii–V.`,
      desvio: `${acordes[1]} – ${acordes[2]} – **${fin.cifrado}**: es el vi de ${casa} mayor, la cadencia rota.`,
    }[item],
  }
}

/**
 * Nivel 11 (A5.3; theory/dePaso.js): I – ii – un acorde – I: ¿el bajo llegó desde arriba, desde abajo o con su V7?
 * La pista es el bajo: las inversiones, solo en el segundo acorde. En la respuesta, su camino dibujado.
 */
function preguntaDonde(tonica, { subir, inversion, anterior, contexto }) {
  const item = elegirPesado(Object.keys(POR_DONDE), { anterior: anterior?.elemento, items: contexto.items, nuevos: contexto.nuevos })
  const giro = inversion()
  const de = (id) => vocesDonde(fraseDonde(tonica, id), { subir, giro })
  const sonidoDe = (id) => ({ notas: de(id).notas, intervalo: 1.1, duracion: 1.05 })
  const acordes = fraseDonde(tonica, item)
  const paso = `**${acordes[2]}** – ${acordes[3]}`
  return {
    item,
    elemento: item,
    sonido: sonidoDe(item),
    notas: sonidoDe(item).notas[2].slice(1),
    sonidoDe,
    mezcla: { bajo: { acordes, alturas: de(item).alturas, oro: [2] } },
    explicacion: {
      arriba: `${paso}: el bajo **baja medio tono**. Es el doble del V7.`,
      abajo: `${paso}: el bajo **sube medio tono**, con un disminuido.`,
      quinta: `${paso}: el bajo **salta** de la quinta a la casa.`,
    }[item],
  }
}

/**
 * Nivel 12 (A5.4; theory/mediantes.js): la casa, un acorde a una tercera y la casa: ¿cuántas notas se quedaron?
 * En la respuesta, el mini piano: en oro las que entraron, punteadas las que se fueron.
 */
function preguntaSalto(tonica, { subir, inversion, anterior, contexto }) {
  const item = elegirPesado(Object.keys(DISTANCIAS), { anterior: anterior?.elemento, items: contexto.items, nuevos: contexto.nuevos })
  const giro = inversion()
  const casa = saltoA(tonica, ['1P', ''])
  const de = Object.fromEntries(Object.entries(DISTANCIAS).map(([id, { son }]) => [id, azar(son)]))
  const sonidoDe = (id) => ({ notas: [casa, saltoA(tonica, de[id]) + de[id][1], casa].map((a) => vocesSalto(a, { giro, subir })), intervalo: 1.1, duracion: 1.05 })
  const raiz = saltoA(tonica, de[item])
  const tipo = de[item][1]
  const quedan = compartidas(casa, '', raiz, tipo)
  const paso = `${casa} – **${raiz}${tipo}**`
  // El segundo, en la octava que queda más cerca: así la nota quieta cae en la misma tecla.
  const plana = (r) => r.replace('♯', '#').replace('♭', 'b')
  const cerca = [3, 4, 5].reduce((a, o) => (Math.abs(midi(`${plana(raiz)}${o}`) - midi(`${plana(casa)}4`)) < Math.abs(midi(`${plana(raiz)}${a}`) - midi(`${plana(casa)}4`)) ? o : a))
  const enPiano = (r, t, alto) => ({ acorde: `${plana(r)}${alto}`, tipo: t ? 'menor' : 'mayor' })
  return {
    item,
    elemento: item,
    sonido: sonidoDe(item),
    notas: sonidoDe(item).notas[1].slice(1),
    sonidoDe,
    piano: { de: enPiano(casa, '', 4), a: enPiano(raiz, tipo, cerca) },
    explicacion: quedan.length === 2 ? `${paso}: se quedan **${quedan.join('** y **')}**.` : quedan.length ? `${paso}: solo se queda **${quedan[0]}**.` : `${paso}: se mueven **las tres**.`,
  }
}

const FRASES_ANTES = [['I', 'vi', 'IV'], ['I', 'IV', 'ii'], ['vi', 'IV', 'I'], ['I', 'V', 'vi'], ['I', 'ii', 'V'], ['IV', 'I', 'vi'], ['I', 'iii', 'IV']]

export const modoFunciones = {
  id: 'funciones',
  titulo: 'Funciones',
  acento: 'var(--color-armonia)',
  descripcion: 'Suena la casa y luego un acorde: ¿tónica, subdominante o dominante?',
  info:
    'Cada acorde tiene un **trabajo**: la **tónica** es la casa, la **subdominante** sale de ella y la **dominante** ' +
    'pide volver. Primero suena el **I** (la casa) y luego otro acorde. Empiezas con T o D y en cada nivel entran más ' +
    'acordes; en el 5 suena una frase y se pregunta por el último acorde, en el 6 los acordes llevan **séptima o novena**, en el 7 buscas el **prestado** de la menor, en el 8 dices **cómo terminó** la frase, en el 9, **a quién empujó** un V7 prestado, en el 10, si un ii–V **llegó, siguió o se desvió**, en el 11, **por dónde llegó** el bajo a casa, y en el 12, **qué tan lejos saltó** un acorde. Subes al acertar **8 de las últimas 10**, ' +
    'con los acordes nuevos bien **2 veces**. ' +
    'La dificultad abre más tonalidades.',
  pregunta: '¿Qué función tiene?',
  preguntaNivel: (nivel) => ({ 7: '¿Cuál es el prestado?', 8: '¿Cómo terminó?', 9: '¿A quién empujó?', 10: '¿Llegó o siguió?', 11: '¿Por dónde llegó?', 12: '¿Qué tan lejos saltó?' })[nivel],
  requiere: '5.1',
  requiereNivel: { 6: '7.5', 7: '8.3', 8: '8.4', 9: '9.1', 10: '9.2', 11: '9.3', 12: '9.4' },
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Tonalidad',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES_FUNCIONES.map((_, i) => i < d), etiquetas: DIFICULTADES_FUNCIONES }),
  // Puntitos del Nivel: los 7 grados (el I abajo) con los que pueden sonar; del 7 al 12, sus respuestas.
  puntosNivel: (nivel) => {
    if (nivel === 7) return { encendidos: RESPUESTAS_PRESTAMO.map(() => true), etiquetas: RESPUESTAS_PRESTAMO }
    if (nivel === 8) return { encendidos: Object.keys(FINALES).map(() => true), etiquetas: Object.values(FINALES).map((f) => f.nombre) }
    if (nivel === 9) return { encendidos: RESPUESTAS_EMPUJON.map(() => true), etiquetas: RESPUESTAS_EMPUJON.map((id) => A_QUIEN[id] ?? 'Ninguno') }
    if (nivel === 10) return { encendidos: Object.keys(LLEGADAS).map(() => true), etiquetas: Object.values(LLEGADAS).map((f) => f.nombre) }
    if (nivel === 11) return { encendidos: Object.keys(POR_DONDE).map(() => true), etiquetas: Object.values(POR_DONDE).map((f) => f.nombre) }
    if (nivel === 12) return { encendidos: Object.keys(DISTANCIAS).map(() => true), etiquetas: Object.values(DISTANCIAS).map((f) => f.nombre) }
    const n = NIVELES_FUNCIONES[Math.max(1, Math.min(NIVELES_FUNCIONES.length, nivel)) - 1]
    return { encendidos: ROMANOS.map((rn) => n.grados.includes(rn)), etiquetas: ROMANOS.map((rn) => `${rn} · ${FUNCIONES[FUNCION_GRADO[rn]].nombre}`) }
  },
  niveles: NIVELES_FUNCIONES.length,
  nuevosEnNivel: (nivel) => [NIVELES_FUNCIONES[nivel - 1]?.nombre].filter(Boolean),
  // Lo que se cubre son los GRADOS (la respuesta es la función): la pregunta lleva `elemento` = el grado.
  elementosNuevos: (nivel) => NIVELES_FUNCIONES[nivel - 1]?.nuevos ?? [],
  nombreItem: (id) => FUNCIONES[id]?.nombre ?? FINALES[id]?.nombre ?? LLEGADAS[id]?.nombre ?? POR_DONDE[id]?.nombre ?? DISTANCIAS[id]?.nombre ?? (id === 'ninguno' ? 'ninguno de los tres' : id === 'nadie' ? 'ninguno' : A_QUIEN[id] ?? id),
  // Nivel 1: solo T y D; desde el 2, las tres; en el 7, qué acorde es el prestado; en el 8, cómo terminó; en el 9, a quién empujó; en el 10, si llegó; en el 11, por dónde; en el 12, qué tan lejos.
  opciones: (nivel) => (nivel === 12 ? Object.entries(DISTANCIAS).map(([id, f]) => ({ id, label: f.nombre, detalle: f.detalle })) : nivel === 11 ? Object.entries(POR_DONDE).map(([id, f]) => ({ id, label: f.nombre, detalle: f.detalle })) : nivel === 10 ? Object.entries(LLEGADAS).map(([id, f]) => ({ id, label: f.nombre, detalle: f.detalle })) : nivel === 9 ? RESPUESTAS_EMPUJON.map((id) => ({ id, label: A_QUIEN[id] ?? 'Ninguno' })) : nivel === 8 ? Object.entries(FINALES).map(([id, f]) => ({ id, label: f.nombre, detalle: f.detalle })) : nivel === 7 ? RESPUESTAS_PRESTAMO.map((id) => ({ id, label: PRESTADOS[id] ? id : 'Ninguno', detalle: PRESTADOS[id]?.detalle ?? 'Todos de casa' })) : (nivel <= 1 ? ['T', 'D'] : ORDEN_FUNCIONES).map((id) => ({ id, label: `${FUNCIONES[id].nombre} · ${id}` }))),
  generar(nivel, ajustes = {}, anterior, contexto = {}) {
    const n = NIVELES_FUNCIONES[Math.max(1, Math.min(NIVELES_FUNCIONES.length, nivel)) - 1]
    const dif = ajusteAbsoluto(ajustes, 'dificultad')
    const tonica = tonicaCentrada(azar(TONICAS[Math.min(3, dif)]))
    const subir = dif >= 5 ? azar([-7, 0, 7]) : 0
    const inversion = () => (dif >= 4 ? entre(0, 2) : 0)
    if (n.salto) return preguntaSalto(tonica, { subir, inversion, anterior, contexto })
    if (n.camino) return preguntaDonde(tonica, { subir, inversion, anterior, contexto })
    if (n.llegada) return preguntaLlegada(tonica, { subir, inversion, anterior, contexto })
    if (n.empujon) return preguntaEmpujon(tonica, { subir, inversion, anterior, contexto })
    if (n.final) return preguntaFinal(tonica, { subir, inversion, anterior, contexto })
    if (n.prestado) return preguntaPrestado(tonica, { subir, inversion, anterior, contexto })
    // En los niveles 1–4 sale un grado distinto de la casa la mayoría de las veces (el I solo de vez en cuando).
    const posibles = n.grados.filter((rn) => rn !== anterior?.romano)
    const frase = n.frase ? azar(FRASES_ANTES) : ['I']
    const romano = n.frase
      ? azar(ROMANOS.filter((rn) => rn !== frase.at(-1)))
      : Math.random() < 0.15
        ? 'I'
        : elegirPesado(posibles.some((rn) => rn !== 'I') ? posibles.filter((rn) => rn !== 'I') : n.grados.filter((rn) => rn !== 'I'), { nuevos: ROMANOS.filter((rn) => contexto.nuevos?.includes(n.vestido ? VESTIDO[rn] : rn)) })
    const item = FUNCION_GRADO[romano]
    const vestido = Boolean(n.vestido)
    const vuelta = inversion()
    const nueve = vestido && !vuelta && CON_NUEVE.includes(romano) && Math.random() < 0.5
    const acorde = vozFuncion(tonica, romano, { inversion: vuelta, subir, vestido, nueve })
    const antes = frase.map((rn) => vozFuncion(tonica, rn, { inversion: rn === 'I' && !n.frase ? 0 : inversion(), subir, vestido }))
    const sonido = { notas: [...antes, acorde], intervalo: 1.0, duracion: 0.95 }
    const a = acordeDeGrado(tonica, vestido ? VESTIDO[romano] : romano)
    const suCifrado = nueve ? cifrado(a.raiz, a.tipo).replace('7', '9') : cifrado(a.raiz, a.tipo)
    const nombreTonalidad = `${nombre(tonica, { octava: false })} mayor`
    // Cómo sonaría la otra función: su acorde principal desde la casa.
    const sonidoDe = (id) => ({ notas: [...antes, vozFuncion(tonica, FUNCIONES[id].jefe, { subir, vestido })], intervalo: 1.0, duracion: 0.95 })
    const porque = { T: 'descansa: es de la familia de la casa', S: 'sale de casa sin prisa', D: 'pide volver a casa' }[item]
    return {
      item,
      elemento: vestido ? VESTIDO[romano] : romano,
      romano,
      sonido,
      notas: acorde.slice(1),
      sonidoDe,
      explicacion: `${suCifrado} es el **${romano}** de ${nombreTonalidad}: ${FUNCIONES[item].nombre.toLowerCase()}, ${porque}.`,
    }
  },
}

export const MODOS_OIDO = [modoIntervalos, modoAcordes, modoTocar, modoFunciones, modoFrecuencias, modoDinamica, modoEspacio, modoTimbre, modoMezcla, modoForma, modoMelodia, modoAbsoluto]

export function getModoOido(id) {
  return MODOS_OIDO.find((m) => m.id === id) ?? null
}
