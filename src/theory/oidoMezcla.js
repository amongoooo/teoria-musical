// Práctica MEZCLA de Oído (Producción 4, se abre con la P4.1; propuesta aprobada: https://claude.ai/artifact/RVqWqnVci1yVYwmpNCeJi7).
// Un compás del beat en su sitio y otro con un solo sonido movido (theory/mezcla.js → `loopMezcla` con `despues`).
//
// Nivel = qué se pregunta: 1 ¿Quién cambió? (tres sonidos) · 2 ¿Quién, y hacia dónde? (los seis, se acercó o se alejó) ·
// 3 ¿De qué lado? · 4 ¿Qué tan al lado? (cinco lugares; los dos últimos, con la melodía)
// 5 ¿Uno o todo el grupo? · 6 ¿Se fue con su reverb? (los dos, con la P4.2 y theory/buses.js)
// 7 ¿Qué le pasa a la batería? (con la P4.3 y theory/kit.js: un compás bien puesto y otro con un sonido mal)
// 8 ¿Qué le pasa a la voz? (con la P4.4 y theory/voz.js: la voz bien puesta y otra vez con un problema)
// 9 ¿Qué se pierde en una bocina? (con la P4.5 y theory/ancho.js: un compás con dos lados y el mismo en mono)
// 10 ¿Qué le falta a la tuya? (con la P4.6 y theory/referencias.js: una canción terminada y luego la tuya, igual de fuertes)
// 11 ¿Qué le hizo el máster? (con la P4.7 y theory/master.js: la mezcla y luego su máster, igual de fuertes)
// 12 ¿Qué le pasó al archivo? (con la P4.8 y theory/archivo.js: el máster y luego lo que salió al exportar)
// Dificultad = Cambio: cuántos dB se mueve; en los niveles de lados, qué tan lejos del centro; en el 6, cuánta reverb y qué tan larga;
// del 7 al 12, cuánto se nota el problema.
// Se importa vía oido.js.
import './ancho.js'
import { QUE_FALTA, elArchivo } from './archivo.js'
import { BATERIA, DIRECTO, MUSICA, NADA, loopMapa, mapa } from './buses.js'
import { espacio } from './espacios.js'
import { BIEN, KIT, kitCon, loopKit } from './kit.js'
import { MEZCLA, conDano, oye } from './master.js'
import { EN_ESCENA, RANGO_DB, enSitio, loopMezcla, textoLado } from './mezcla.js'
import { ajusteAbsoluto, elegirPesado } from './oido.js'
import { REF, conProblema, suena } from './referencias.js'
import { BEAT_VOZ, TERMINADA, loopQueLePasa, vozCon } from './voz.js'

/** Dificultad = cuántos dB se acerca o se aleja. */
export const CAMBIO = [9, 6, 4.5, 3, 2]
/** … y qué tan lejos del centro queda (niveles 3 y 4). */
const LADO = [1, 0.75, 0.5, 0.35, 0.25]
const LADO_5 = [1, 0.85, 0.7, 0.55, 0.45]
const DIFICULTADES = CAMBIO.map((d) => `${String(d).replace('.', ',')} dB`)

/** Nivel 6: cuánto se manda a la reverb y lo que dura (s). */
const COPIA = [1.6, 1.2, 0.9, 0.65, 0.45]
const CUARTOS = [1.9, 1.7, 1.4, 1.2, 1].map((decay) => espacio('hall', { decay, corteGraves: 250, corteAgudos: 9000 }))

const TRES = ['bombo', 'caja', 'melodia']
const TODOS = ['bombo', '808', 'caja', 'melodia', 'acordes', 'hats']
const LUGARES = [
  { id: 'izq', x: -1, label: 'Izquierda', enFila: true },
  { id: 'centro', x: 0, label: 'Centro' },
  { id: 'der', x: 1, label: 'Derecha' },
]
const LUGARES_5 = [
  { id: 'izq2', x: -1, label: 'Izquierda', detalle: 'del todo' },
  { id: 'izq1', x: -0.5, label: 'Izquierda', detalle: 'un poco' },
  { id: 'cen', x: 0, label: 'Centro' },
  { id: 'der1', x: 0.5, label: 'Derecha', detalle: 'un poco' },
  { id: 'der2', x: 1, label: 'Derecha', detalle: 'del todo' },
]
/** Nivel 5: quiénes bajan. */
const GRUPOS = { 'uno-caja': ['caja'], 'grupo-bateria': BATERIA, 'uno-acordes': ['acordes'], 'grupo-musica': MUSICA }
const UNO_O_TODOS = [
  { id: 'uno-caja', label: 'Solo la caja' },
  { id: 'grupo-bateria', label: 'Toda la batería' },
  { id: 'uno-acordes', label: 'Solo los acordes' },
  { id: 'grupo-musica', label: 'Toda la música' },
]
const SU_REVERB = [
  { id: 'despues', label: 'Se fue', detalle: 'con su sonido' },
  { id: 'antes', label: 'Se quedó', detalle: 'flotando' },
]

/** Nivel 7: lo que le pasa a la batería, de quién es y por qué. */
const BATERIA_MAL = {
  'bombo-largo': { id: 'bombo', label: 'El bombo no se calla', explicacion: 'El **bombo** sigue sonando cuando entra la caja: le sobra **cola**.' },
  'caja-floja': { id: 'caja', label: 'La caja no pega', explicacion: 'La **caja** dura lo mismo, pero entra blandita: le falta **golpe**.' },
  'caja-flaca': { id: 'caja', label: 'La caja, sin cuerpo', explicacion: 'De la **caja** quedó casi el puro clic: le falta **cuerpo**.' },
  'hats-pican': { id: 'hats', label: 'Los hats pican', explicacion: 'Los **hats** tapan lo de arriba: tienen de más **golpe y brillo**.' },
  nada: { label: 'Está bien', explicacion: 'Los dos compases son **iguales**: a esta batería no le pasa nada.' },
}
const QUE_LE_PASA = Object.entries(BATERIA_MAL).map(([id, { label }]) => ({ id, label }))

/** Nivel 8: lo que le pasa a la voz y por qué. */
const VOZ_MAL = {
  raspan: { label: 'Las eses raspan', explicacion: 'Las **eses** (en azul) saltaron: le falta un **de-esser** después del brillo.' },
  pierden: { label: 'Se pierden sílabas', explicacion: '«por» y «ca» **casi no se oyen**: hay que emparejarla, a mano o con un compresor.' },
  tapa: { label: 'El beat la tapa', explicacion: 'La voz está igual: lo que se acercó es **el beat**.' },
  lejos: { label: 'Está muy lejos', explicacion: 'Tiene de más **cuarto**: las pausas ya no callan y la voz se fue al fondo.' },
  nada: { label: 'Está bien', explicacion: 'Las dos veces suena **igual**: a esta voz no le pasa nada.' },
}
const LE_PASA_VOZ = Object.entries(VOZ_MAL).map(([id, { label }]) => ({ id: `voz-${id}`, label }))

/** Nivel 9: lo que se pierde al juntar los dos lados y por qué. */
const EN_UNA = {
  melodia: { label: 'La melodía', detalle: 'se va', explicacion: 'La **melodía** estaba al revés de un lado al otro: al juntarlos, se borra.' },
  grave: { label: 'El 808', detalle: 'se va', explicacion: 'El **808** estaba abierto. En una bocina, el beat se queda sin piso.' },
  hueco: { label: 'Los acordes', detalle: 'quedan huecos', explicacion: 'Un lado de los **acordes** llegaba tarde: al juntarlos, unas notas se borran.' },
  nada: { label: 'Nada', detalle: 'aguanta todo', explicacion: 'Se cierra, pero **sigue todo**: nadie dependía del otro lado.' },
}
const SE_PIERDE = Object.entries(EN_UNA).map(([id, { label, detalle }]) => ({ id: `una-${id}`, label, detalle }))

/** Nivel 10: lo que separa a la tuya de la referencia y por qué. */
const AL_LADO = {
  grave: { label: 'Le sobra grave', explicacion: 'El **bombo y el 808** de la tuya empujan de más.' },
  turbia: { label: 'Está turbia', explicacion: 'Los **acordes** llenan la zona del barro, justo arriba del grave.' },
  brillo: { label: 'Le falta brillo', explicacion: 'Los **hats** casi no están: la tuya se oye apagada.' },
  melodia: { label: 'La melodía quedó atrás', explicacion: 'En la referencia la **melodía** va adelante; en la tuya hay que buscarla.' },
  cerca: { label: 'Ya está cerca', explicacion: 'Son **distintas**, pero de la misma familia: no le falta nada.' },
}
const LE_FALTA = Object.entries(AL_LADO).map(([id, { label }]) => ({ id: `ref-${id}`, label }))

/** Nivel 11: lo que le hizo el máster y por qué. */
const AL_MASTER = {
  golpe: { label: 'Le mató el golpe', explicacion: 'El limitador aplastó **las puntas**: todo quedó a la misma altura.' },
  truena: { label: 'Truena', explicacion: 'Lo que se pasaba del techo **se cortó de tajo**, sin limitador.' },
  respira: { label: 'Respira con el bombo', explicacion: 'Cada bombo **agacha todo** y tarda en volver.' },
  apagado: { label: 'Le quitó brillo', explicacion: 'Le bajaron los **agudos** a toda la canción.' },
  bien: { label: 'Quedó bien', explicacion: 'Unos dB de empuje y **el golpe sigue vivo**.' },
}
const LE_HIZO = Object.entries(AL_MASTER).map(([id, { label }]) => ({ id: `master-${id}`, label }))

/** Nivel 12: lo que le pasó al exportar y por qué. */
const FALTA = { melodia: 'la melodía', caja: 'la caja', grave: 'el bombo y el 808', hats: 'los hats', acordes: 'los acordes' }
const AL_ARCHIVO = {
  chico: { label: 'Lo hicieron muy chico', explicacion: () => 'Se fueron los **platillos y el aire**: quedó como bajo el agua.' },
  lado: { label: 'Quedó de un lado', explicacion: () => 'Sale casi todo por la **izquierda**. En una sola bocina apenas lo notarías.' },
  falta: { label: 'Le falta un canal', explicacion: (dif) => `Se quedaron en mudo: **${FALTA[QUE_FALTA(dif)]}**.` },
  cortado: { label: 'Le cortaron el final', explicacion: () => 'El último golpe **se calla de tajo**: no dejaron que se apagara.' },
  bien: { label: 'Salió bien', explicacion: () => 'Es **idéntico** a tu máster, con su cola completa.' },
}
const LE_PASO = Object.entries(AL_ARCHIVO).map(([id, { label }]) => ({ id: `archivo-${id}`, label }))

const NIVELES = [
  { nombre: '¿Quién cambió?', respuestas: TRES.map((id) => ({ id, label: EN_ESCENA[id].nombre })) },
  {
    nombre: '¿Quién, y hacia dónde?',
    respuestas: TODOS.flatMap((id) =>
      ['+', '-'].map((dir) => ({ id: `${id}${dir}`, label: EN_ESCENA[id].nombre, color: EN_ESCENA[id].color, banda: id, dir, texto: dir === '+' ? 'Se acercó' : 'Se alejó' })),
    ),
  },
  { nombre: '¿De qué lado?', respuestas: LUGARES },
  { nombre: '¿Qué tan al lado?', respuestas: LUGARES_5 },
  { nombre: '¿Uno o todo el grupo?', respuestas: UNO_O_TODOS },
  { nombre: '¿Se fue con su reverb?', respuestas: SU_REVERB },
  { nombre: '¿Qué le pasa a la batería?', respuestas: QUE_LE_PASA },
  { nombre: '¿Qué le pasa a la voz?', respuestas: LE_PASA_VOZ },
  { nombre: '¿Qué se pierde en una bocina?', respuestas: SE_PIERDE },
  { nombre: '¿Qué le falta a la tuya?', respuestas: LE_FALTA },
  { nombre: '¿Qué le hizo el máster?', respuestas: LE_HIZO },
  { nombre: '¿Qué le pasó al archivo?', respuestas: LE_PASO },
]

const nivelDe = (nivel) => NIVELES[Math.max(1, Math.min(NIVELES.length, nivel)) - 1]
const quienMovio = (id, dir) => `${EN_ESCENA[id].el} se ${dir > 0 ? 'acerc' : 'alej'}${EN_ESCENA[id].son ? 'aron' : 'ó'}`
const NOMBRE = {
  ...Object.fromEntries(TODOS.flatMap((id) => [[id, EN_ESCENA[id].nombre], [`${id}+`, `${EN_ESCENA[id].nombre}: más cerca`], [`${id}-`, `${EN_ESCENA[id].nombre}: más lejos`]])),
  ...Object.fromEntries([...LUGARES, ...LUGARES_5, ...UNO_O_TODOS, ...SU_REVERB, ...QUE_LE_PASA, ...LE_PASA_VOZ, ...SE_PIERDE, ...LE_FALTA, ...LE_HIZO, ...LE_PASO].map((l) => [l.id, l.detalle ? `${l.label}, ${l.detalle}` : l.label])),
}

/** Dónde queda el sonido que se mueve: { quien, en: [x, y], dir }. `dir` = +1 / −1 en el nivel 1 (en el 2 lo dice la respuesta). */
export function movimiento(nivel, item, dif, dir = 1) {
  if (nivel <= 2) {
    const quien = nivel === 1 ? item : item.slice(0, -1)
    const hacia = nivel === 1 ? dir : item.endsWith('+') ? 1 : -1
    const [x, y] = EN_ESCENA[quien].sitio
    return { quien, dir: hacia, en: [x, y + (hacia * CAMBIO[dif - 1]) / RANGO_DB] }
  }
  const [lugares, ancho] = nivel === 3 ? [LUGARES, LADO] : [LUGARES_5, LADO_5]
  return { quien: 'melodia', en: [lugares.find((l) => l.id === item).x * ancho[dif - 1], EN_ESCENA.melodia.sitio[1]] }
}

/** Nivel 5: baja uno, o todo su grupo. */
function delGrupo(item, dif) {
  const antes = enSitio()
  const hasta = (id) => ({ ...antes, ...Object.fromEntries(GRUPOS[id].map((x) => [x, [antes[x][0], antes[x][1] - CAMBIO[dif - 1] / RANGO_DB]])) })
  const sonidoDe = (id) => loopMezcla(antes, { despues: hasta(id) })
  const que = { 'uno-caja': 'Bajó **solo la caja**: el bombo y los hats no se movieron.', 'grupo-bateria': 'Bajó **toda la batería**: bombo, caja y hats.', 'uno-acordes': 'Bajaron **solo los acordes**: la melodía no se movió.', 'grupo-musica': 'Bajó **toda la música**: los acordes y la melodía.' }
  return { sonidoDe, mezcla: { antes, ahora: hasta(item) }, explicacion: que[item] }
}
/** Nivel 6: un sonido se calla; su reverb se va con él o se queda. */
function conSuReverb(item, dif, id) {
  const { el, son } = EN_ESCENA[id]
  const sonidoDe = (cual) => {
    const m = (db) => mapa({ sale: DIRECTO, sube: { [id]: db }, manda: { [id]: COPIA[dif - 1] }, antes: cual === 'antes', cuarto: 'master' })
    return loopMapa(m(0), { despues: m(NADA), cual: ['bombo', id], lugar: CUARTOS[dif - 1] })
  }
  return {
    sonidoDe,
    mezcla: { envio: { id, antes: item === 'antes' } },
    explicacion: item === 'antes' ? `${el} ya no ${son ? 'están' : 'está'}, pero su reverb **sigue**: el envío sale **antes** del fader.` : `La reverb se fue con ${el.toLowerCase()}: el envío sale **después** del fader.`,
  }
}
/** Nivel 7: la batería bien puesta y, al siguiente compás, con un problema. */
function deLaBateria(item, dif) {
  const { id, explicacion } = BATERIA_MAL[item]
  return { sonidoDe: (cual) => loopKit(BIEN, { cual: KIT, despues: kitCon(cual, dif) }), mezcla: { kit: { id, antes: BIEN, ahora: kitCon(item, dif) } }, explicacion }
}
/** Nivel 8: la voz bien puesta y, otra vez, con un problema. */
function deLaVoz(item, dif) {
  const que = item.slice(4)
  const { voz = TERMINADA, mapa } = vozCon(que, dif)
  const beat = (sube) => enSitio(Object.fromEntries(BEAT_VOZ.map((id) => [id, [EN_ESCENA[id].sitio[0], EN_ESCENA[id].sitio[1] + (sube?.[id] ?? 0) / RANGO_DB]])), [...BEAT_VOZ, 'voz'])
  return {
    sonidoDe: (cual) => loopQueLePasa(cual.slice(4), dif),
    mezcla: mapa ? { antes: beat(), ahora: beat(mapa.sube) } : { voz: { antes: TERMINADA, ahora: voz } },
    explicacion: VOZ_MAL[que].explicacion,
  }
}
/** Nivel 9: un compás con dos lados y el mismo en una bocina. */
function enUnaBocina(item, dif) {
  const falla = item.slice(4)
  return { sonidoDe: (cual) => ({ bufer: { id: 'junta', falla: cual.slice(4), dif } }), mezcla: { queda: { falla, dif } }, explicacion: EN_UNA[falla].explicacion }
}
/** Nivel 10: la referencia y luego la tuya, igual de fuertes. */
function alLado(item, dif) {
  const que = item.slice(4)
  return { sonidoDe: (cual) => suena([REF, conProblema(cual.slice(4), dif)]), mezcla: { balance: conProblema(que, dif) }, explicacion: AL_LADO[que].explicacion }
}
/** Nivel 11: la mezcla y luego su máster, igual de fuertes. */
function delMaster(item, dif) {
  const que = item.slice(7)
  return { sonidoDe: (cual) => oye([MEZCLA, conDano(cual.slice(7), dif)]), mezcla: { master: [MEZCLA, conDano(que, dif)] }, explicacion: AL_MASTER[que].explicacion }
}

/** Nivel 12: el final de la canción y luego su archivo. */
function delArchivo(item, dif) {
  const que = item.slice(8)
  return { sonidoDe: (cual) => elArchivo(cual.slice(8), dif), mezcla: { archivo: { que, dif } }, explicacion: AL_ARCHIVO[que].explicacion(dif) }
}

export const modoMezcla = {
  id: 'mezcla',
  titulo: 'Mezcla',
  acento: 'var(--color-produccion)',
  descripcion: '¿Quién se movió? ¿De qué lado?',
  info:
    'Suena un compás normal y luego otro con **un solo sonido movido**. Primero, quién cambió; luego hacia dónde, y al final **de qué ' +
    'lado** quedó la melodía. Con la P4.2, si bajó **uno o todo su grupo**, y si un sonido se fue **con su reverb**. Con la P4.3, qué le pasa a **una batería**, con la P4.4, a **una voz**, con la P4.5, qué se pierde en **una sola bocina**, con la P4.6, qué le falta a la tuya **al lado de otra**, con la P4.7, **qué le hizo el máster**, y con la P4.8, qué le pasó **al exportarla**. Subes al acertar **8 de las últimas 10**, con cada respuesta nueva bien **2 veces**. La dificultad lo ' +
    'mueve **menos**. Para los niveles 3, 4, 9 y 12, usa **audífonos**.',
  pregunta: '¿Quién cambió?',
  requiere: '15.1',
  requiereNivel: { 5: '15.2', 6: '15.2', 7: '15.3', 8: '15.4', 9: '15.5', 10: '15.6', 11: '15.7', 12: '15.8' },
  sinTeclado: true,
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Cambio',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES.map((_, i) => i < d), etiquetas: DIFICULTADES }),
  puntosNivel: (nivel) => ({ encendidos: NIVELES.map((_, i) => i < nivel), etiquetas: NIVELES.map((n) => n.nombre) }),
  niveles: NIVELES.length,
  nuevosEnNivel: (nivel) => [NIVELES[nivel - 1]?.nombre].filter(Boolean),
  elementosNuevos: (nivel) => (NIVELES[nivel - 1]?.respuestas ?? []).map((r) => r.id),
  preguntaNivel: (nivel) => nivelDe(nivel).nombre,
  nombreItem: (id) => NOMBRE[id] ?? id,
  opciones: (nivel) => nivelDe(nivel).respuestas.map((r) => ({ ...r })),
  generar(nivel, ajustes = {}, anterior, contexto = {}) {
    const n = Math.max(1, Math.min(NIVELES.length, nivel))
    const dif = ajusteAbsoluto(ajustes, 'dificultad')
    const item = elegirPesado(nivelDe(n).respuestas.map((r) => r.id), contexto)
    if (n >= 5) {
      const { sonidoDe, ...resto } = n === 12 ? delArchivo(item, dif) : n === 11 ? delMaster(item, dif) : n === 10 ? alLado(item, dif) : n === 9 ? enUnaBocina(item, dif) : n === 8 ? deLaVoz(item, dif) : n === 7 ? deLaBateria(item, dif) : n === 5 ? delGrupo(item, dif) : conSuReverb(item, dif, Math.random() < 0.5 ? 'caja' : 'melodia')
      return { item, sonido: sonidoDe(item), notas: [], sonidoDe, ...resto }
    }
    const dir = Math.random() < 0.5 ? 1 : -1
    const antes = enSitio()
    const conItem = (id) => {
      const m = movimiento(n, id, dif, dir)
      return { ...m, ahora: { ...antes, [m.quien]: m.en } }
    }
    const sonidoDe = (id) => loopMezcla(antes, { despues: conItem(id).ahora })
    const { quien, ahora, en, dir: hacia } = conItem(item)
    return {
      item,
      sonido: sonidoDe(item),
      notas: [],
      sonidoDe,
      mezcla: { antes, ahora },
      explicacion:
        n <= 2
          ? `**${quienMovio(quien, hacia)}**: ${DIFICULTADES[dif - 1]} ${hacia > 0 ? 'más' : 'menos'}. Lo demás no se movió.`
          : en[0]
            ? `La melodía se fue del centro: **${textoLado(en[0])}**.`
            : 'La melodía se quedó en el **centro**: igual en los dos oídos.',
    }
  },
}
