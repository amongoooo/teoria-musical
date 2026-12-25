// Práctica TIMBRE de Oído («¿Qué onda es?»; Producción 3, se abre con la P3.1; propuesta aprobada:
// https://claude.ai/artifact/7SGCcR1hUhSCLAiAc7Y1sf). Todas las ondas suenan con la misma energía (audio/ondas.js).
//
// Nivel = qué ondas entran: 1 seno o sierra · 2 las cuatro · 3 las cuatro, el pulso angosto y el ruido.
// Dificultad = Contexto: nota larga · otras alturas · melodía corta · acorde · dentro de un beat.
// Nivel 4 (con la P3.2): ¿qué le sumaron a la sierra? Nada, una octava, otra desafinada o un unísono de 7 (theory/capas.js).
// Nivel 5 (con la P3.3): ¿qué le hizo el filtro? Nada, lo cerró, le puso pico o le quitó el cuerpo (theory/filtro.js; el corte sigue
// a la nota, para que cada respuesta suene igual en cualquier altura).
// Nivel 6 (con la P3.4): ¿qué forma tiene? Golpe corto, se sostiene, entra lento o se queda sonando (theory/envolvente.js; misma
// onda y mismo filtro; las notas dejan hueco para oír cómo se va cada una).
// Nivel 7 (con la P3.5): ¿qué se mueve? Nada, se abre, se cierra o cae de tono (theory/mueve.js). El filtro se iguala en todo su
// camino, para que no se adivine por el volumen.
// Nivel 8 (con la P3.6): ¿cada cuánto se mueve? Una vez por nota (una envolvente) o una, dos o tres veces por tiempo (un LFO;
// theory/lfo.js), con un pulso bajito para contar.
// Nivel 9 (con la P3.7): ¿a dónde llega? Una tabla que sale de un seno y termina en una cuadrada, una sierra, un pulso angosto o una
// voz (theory/tabla.js); en notas graves, para que la voz se entienda.
// Nivel 10 (con la P3.8): ¿qué pareja es? Una FM con la misma cantidad y otra proporción: ×1, ×2, ×3.5 o ×14 (theory/fm.js).
// Nivel 11 (con la P3.9): ¿qué le falta a este 808? Nada, el golpe, la cola o la suciedad (theory/ocho.js); siempre en notas graves.
// Nivel 12 (con la P3.10): ¿qué hace este lead? Va recto, se desliza, tiembla o las dos cosas (theory/duo.js); la misma línea y el mismo
// sonido, y la respuesta enseña la línea dibujada.
// Nivel 13 (con la P3.11): ¿qué le pasa a este corte? Nada, llega tarde, perdió el golpe o truena (theory/samples.js); siempre sobre un
// pulso, porque «tarde» solo se oye contra algo.
// Nivel 14 (con la P3.12): ¿qué le cambiaron? El original y luego otra vez, con otra nota, otro tempo, los dos (cinta) o igual
// (theory/afinar.js); cuánto y hacia dónde, al azar.
// Se importa vía oido.js.
import { ajusteAbsoluto, elegirPesado } from './oido.js'
import { CAMBIOS, cambioDe } from './afinar.js'
import { con, unisono } from './capas.js'
import { LEAD_CANTO, LIGA, PASO_DUO, TIEMBLA, conPad, notasCanto, ondasCanto } from './duo.js'
import { conEnv } from './envolvente.js'
import { filtrada } from './filtro.js'
import { conFm } from './fm.js'
import { conLfo } from './lfo.js'
import { FIRME, conCaida, conCamino } from './mueve.js'
import { ENTERO, SIN, con808 } from './ocho.js'
import { lineaOnda, notaOnda } from './ondas.js'
import { cambiaUna, ondaDe, sonidoAzar } from './preset.js'
import { FALLAS_CORTE, corteCon } from './samples.js'
import { conViaje } from './tabla.js'

const CONTEXTOS = ['Nota larga', 'Otras alturas', 'Melodía', 'Acorde', 'En un beat']
/** Ancho del pulso de la práctica. */
export const PULSO = 0.12

/** Todo el nivel 5 suena igual de fuerte entre sí, un poco más bajito: un pasa-altos deja picos muy altos. */
const bajito = (filtro) => filtrada({ ...filtro, igual: 0.5 })
/** El nivel 7: siempre la misma sierra y el mismo volumen; el corte sigue a la nota. */
const camino = (mueve, corte = 330) => conCamino(mueve, { corte, reso: 0.25, sigue: 1, igual: 0.5 })
const ONDA = {
  seno: { forma: 'seno' },
  triangulo: { forma: 'triangulo' },
  cuadrada: { forma: 'cuadrada' },
  sierra: { forma: 'sierra' },
  pulso: { forma: 'pulso', ancho: PULSO },
  ruido: { forma: 'blanco' },
  // Nivel 4: lo que se le suma a una sierra.
  nada: { capas: [{ forma: 'sierra' }] },
  octava: con({ octava: 1, nivel: 0.8 }),
  otra: unisono(2, 16),
  unisono: unisono(7, 34),
  // Nivel 5: lo que hizo el filtro.
  libre: bajito({ corte: 14000, sigue: 1 }),
  cerrado: bajito({ corte: 360, pend: 24, sigue: 1 }),
  pico: bajito({ corte: 1100, reso: 0.9, sigue: 1 }),
  cuerpo: bajito({ tipo: 'altos', corte: 850, sigue: 1 }),
  // Nivel 6: la forma de la nota.
  corto: conEnv({ a: 0.003, d: 0.2, s: 0, r: 0.1 }),
  sostiene: conEnv({ a: 0.005, d: 0.05, s: 1, r: 0.04 }),
  lento: conEnv({ a: 0.4, d: 0.3, s: 1, r: 0.06 }),
  cola: conEnv({ a: 0.005, d: 0.05, s: 1, r: 1.8 }),
  // Nivel 7: lo que se mueve en cada nota.
  quieto: camino({ a: 0.01, d: 0.1, s: 1, r: 0.1, cant: 0 }, 1300),
  abre: camino({ a: 0.38, d: 0.1, s: 1, r: 0.1, cant: 4 }),
  cierra: camino({ a: 0.003, d: 0.5, s: 0, r: 0.1, cant: 4 }),
  cae: { ...conCaida({ semis: 12, t: 0.45 }, FIRME), filtro: { corte: 1300, reso: 0.25, pend: 24, sigue: 1, igual: 0.5 } },
}
/** El nivel 8: el tempo y las vueltas por tiempo. */
const BPM_PULSO = 80
const VUELTAS = { uno: 1, dos: 2, tres: 3 }
const SUENA_PULSO = { corte: 300, reso: 0.35, sigue: 0.5 }
Object.assign(ONDA, {
  vez: conCamino({ a: 0.12, d: 1.1, s: 0, r: 0.1, cant: 4 }, SUENA_PULSO),
  ...Object.fromEntries(Object.entries(VUELTAS).map(([id, n]) => [id, conLfo({ hz: (n * BPM_PULSO) / 60, filtro: 4, ver: { tiempo: 60 / BPM_PULSO, tiempos: 4 } }, SUENA_PULSO)])),
})
/** El nivel 9: del seno a otra onda, en medio segundo. */
const alLlegar = (hoja) => conViaje(['seno', hoja], { de: 0, a: 1, t: 0.5 })
Object.assign(ONDA, { aCuadrada: alLlegar('cuadrada'), aSierra: alLlegar('sierra'), aPulso: alLlegar('p12'), aVoz: alLlegar('A') })
/** El nivel 10: la misma cantidad siempre; solo cambia la proporción. */
const PAREJAS_FM = { llena: 1, hueca: 2, metal: 3.5, vidrio: 14 }
Object.assign(ONDA, Object.fromEntries(Object.entries(PAREJAS_FM).map(([id, r]) => [id, conFm(r, 0.26)])))
/** El nivel 11: el mismo 808, entero o sin una pieza. */
Object.assign(ONDA, { completo: con808(ENTERO), sinGolpe: con808({ ...ENTERO, ...SIN.golpe }), sinCola: con808({ ...ENTERO, ...SIN.cola }), sinSucio: con808({ ...ENTERO, ...SIN.sucio }) })
/** El nivel 12: cómo va cada nota de la línea (la primera nunca viene ligada). */
const CANTOS = { recto: 0, desliza: LIGA, tiembla: TIEMBLA, ambas: LIGA | TIEMBLA }
Object.assign(ONDA, Object.fromEntries(Object.entries(CANTOS).map(([id, modo]) => [id, { modo }])))
/** El nivel 13: el mismo sample, cortado bien o mal. */
Object.assign(ONDA, Object.fromEntries(FALLAS_CORTE.map((falla) => [falla, { falla }])))
/** El nivel 14: un loop, antes y después. */
Object.assign(ONDA, Object.fromEntries(CAMBIOS.map((cambio) => [cambio, { cambio }])))
/** El nivel 15: un sonido y luego el mismo con una sola parte distinta. */
const PARTES_15 = [
  { id: 'parteOnda', que: 'onda', label: 'La onda', detalle: 'de qué está hecho' },
  { id: 'parteForma', que: 'forma', label: 'La forma', detalle: 'cómo entra y se va' },
  { id: 'parteBrillo', que: 'brillo', label: 'El brillo', detalle: 'qué tan claro es' },
  { id: 'parteMueve', que: 'mueve', label: 'El movimiento', detalle: 'qué va y viene' },
]
Object.assign(ONDA, Object.fromEntries(PARTES_15.map(({ id, que }) => [id, { parte: que }])))
const RESPUESTAS = [
  { id: 'seno', label: 'Seno', detalle: 'redonda' },
  { id: 'triangulo', label: 'Triángulo', detalle: 'suave' },
  { id: 'cuadrada', label: 'Cuadrada', detalle: 'hueca' },
  { id: 'sierra', label: 'Sierra', detalle: 'brillante' },
  { id: 'pulso', label: 'Pulso angosto', detalle: 'nasal' },
  { id: 'ruido', label: 'Ruido', detalle: 'sin nota' },
]
const SUMAS = [
  { id: 'nada', label: 'Nada', detalle: 'quieta' },
  { id: 'octava', label: 'Una octava', detalle: 'más brillo' },
  { id: 'otra', label: 'Otra desafinada', detalle: 'late' },
  { id: 'unisono', label: 'Unísono', detalle: 'un enjambre' },
]
const FILTROS = [
  { id: 'libre', label: 'Nada', detalle: 'la sierra entera' },
  { id: 'cerrado', label: 'Lo cerró', detalle: 'tapada' },
  { id: 'pico', label: 'Le puso pico', detalle: 'silba' },
  { id: 'cuerpo', label: 'Le quitó el cuerpo', detalle: 'delgada' },
]
const FORMAS = [
  { id: 'corto', label: 'Golpe corto', detalle: 'pega y se apaga' },
  { id: 'sostiene', label: 'Se sostiene', detalle: 'pareja y se corta' },
  { id: 'lento', label: 'Entra lento', detalle: 'va subiendo' },
  { id: 'cola', label: 'Se queda sonando', detalle: 'después de soltar' },
]
const MUEVE = [
  { id: 'quieto', label: 'Nada', detalle: 'igual todo el tiempo' },
  { id: 'abre', label: 'Se abre', detalle: 'cada vez más brillo' },
  { id: 'cierra', label: 'Se cierra', detalle: 'pierde el brillo' },
  { id: 'cae', label: 'Cae de tono', detalle: 'baja hasta su nota' },
]
const PULSOS = [
  { id: 'vez', label: 'Una por nota', detalle: 'y espera a la que sigue' },
  { id: 'uno', label: 'Una por tiempo', detalle: 'con cada pulso' },
  { id: 'dos', label: 'Dos por tiempo', detalle: 'una más en medio' },
  { id: 'tres', label: 'Tres por tiempo', detalle: 'tresillos' },
]
const LLEGADAS = [
  { id: 'aCuadrada', label: 'Cuadrada', detalle: 'hueca' },
  { id: 'aSierra', label: 'Sierra', detalle: 'llena y brillante' },
  { id: 'aPulso', label: 'Pulso angosto', detalle: 'nasal' },
  { id: 'aVoz', label: 'Voz', detalle: 'dice «a»' },
]
const PAREJAS = [
  { id: 'llena', label: 'Llena', detalle: '×1' },
  { id: 'hueca', label: 'Hueca', detalle: '×2' },
  { id: 'metal', label: 'Metal', detalle: '×3.5' },
  { id: 'vidrio', label: 'Vidrio', detalle: '×14' },
]
const FALTAS = [
  { id: 'completo', label: 'Nada', detalle: 'pega, dura y raspa' },
  { id: 'sinGolpe', label: 'El golpe', detalle: 'entra sin pegar' },
  { id: 'sinCola', label: 'La cola', detalle: 'se apaga enseguida' },
  { id: 'sinSucio', label: 'La suciedad', detalle: 'redondo, sin raspar' },
]
const MANERAS = [
  { id: 'recto', label: 'Va recto', detalle: 'cada nota, quieta' },
  { id: 'desliza', label: 'Se desliza', detalle: 'de una a otra' },
  { id: 'tiembla', label: 'Tiembla', detalle: 'mientras dura' },
  { id: 'ambas', label: 'Las dos', detalle: 'se desliza y tiembla' },
]
const CORTES = [
  { id: 'limpio', label: 'Nada', detalle: 'a tiempo y entero' },
  { id: 'tarde', label: 'Llega tarde', detalle: 'trae aire antes' },
  { id: 'mocho', label: 'Perdió el golpe', detalle: 'entra sin pegar' },
  { id: 'truena', label: 'Truena', detalle: 'hace clic al final' },
]
const CAMBIADOS = [
  { id: 'soloNota', label: 'Solo la nota', detalle: 'va igual de rápido' },
  { id: 'soloTempo', label: 'Solo el tempo', detalle: 'en la misma nota' },
  { id: 'cinta', label: 'Los dos', detalle: 'como una cinta' },
  { id: 'intacto', label: 'Nada', detalle: 'es el mismo' },
]
const POR_QUE = {
  seno: 'solo la nota, sin armónicos: lo más redondo que hay',
  triangulo: 'casi un seno, con unos pocos armónicos impares muy débiles',
  cuadrada: 'solo armónicos impares, y fuertes: suena hueca',
  sierra: 'todos los armónicos: llena y brillante',
  pulso: 'una cuadrada muy delgada: nasal, casi sin cuerpo',
  ruido: 'no se repite nada, así que no hay nota',
  nada: 'una sola sierra, firme de principio a fin',
  octava: 'otra sierra una octava arriba: más brillo, y sigue sin moverse',
  otra: 'dos sierras casi en la misma nota: late parejo',
  unisono: 'siete copias separadas: tantos latidos a la vez que se oye ancha y revuelta',
  libre: 'pasan todos los armónicos: la sierra, llena y brillante',
  cerrado: 'el corte está abajo y casi no queda brillo',
  pico: 'la resonancia resalta lo que está justo en el corte',
  cuerpo: 'un pasa-altos se llevó lo grave y dejó solo el brillo',
  corto: 'el sustain está en cero, así que se apaga aunque la tecla siga abajo',
  sostiene: 'el sustain está arriba y el release es corto: suena parejo y se corta al soltar',
  lento: 'el ataque es largo y tarda en llegar arriba',
  cola: 'el release es largo y sigue sonando después de soltar',
  quieto: 'el filtro y la altura se quedan en su lugar de principio a fin',
  abre: 'la envolvente sube el corte poco a poco y va entrando el brillo',
  cierra: 'el corte empieza arriba y baja: el brillo se va, la nota se queda',
  cae: 'la envolvente mueve la altura: empieza una octava arriba y baja a su nota',
  vez: 'el filtro se abre al tocar y ya no vuelve hasta la siguiente nota: es una envolvente',
  uno: 'una vuelta del LFO en cada pulso: 1/4',
  dos: 'dos vueltas en cada pulso, 1/8: una cae con él y otra a la mitad',
  tres: 'tres vueltas en cada pulso, 1/8 T: el tresillo',
  aCuadrada: 'entran solo los armónicos impares, y se vuelve hueca',
  aSierra: 'entran todos los armónicos, y se llena',
  aPulso: 'entra mucho agudo y se va el cuerpo',
  aVoz: 'resaltan los armónicos de en medio, como una boca abierta',
  llena: 'con ×1 salen todos los armónicos de la nota',
  hueca: 'con ×2 salen solo los impares, como en una cuadrada',
  metal: 'con ×3.5 las barras de oro caen entre los armónicos y la nota se enturbia',
  vidrio: 'con ×14 lo nuevo queda muy arriba: la nota redonda y un brillo de cristal encima',
  completo: 'pega al entrar, raspa y se queda sonando: están las tres piezas',
  sinGolpe: 'la altura no cae: entra directo en su nota, como un bajo',
  sinCola: 'pega y raspa, pero se apaga enseguida, como un bombo',
  sinSucio: 'pega y dura, pero la onda queda redonda y no raspa',
  recto: 'cada nota empieza en su lugar y ahí se queda',
  desliza: 'la altura se dobla hasta la que sigue, sin volver a golpear',
  tiembla: 'cada nota entra recta y luego vibra alrededor de su lugar',
  ambas: 'llega doblándose y, cuando se queda, vibra',
  limpio: 'empieza justo en el golpe y termina con un fundido que no se oye',
  tarde: 'el corte trae aire antes del golpe y por eso cae después del pulso',
  mocho: 'el corte empieza después del ataque: queda el cuerpo sin la pegada',
  truena: 'el corte termina a media onda y el escalón suena a clic',
  soloNota: 'cambió de altura, pero sigue al mismo paso: está estirado',
  soloTempo: 'cambió el paso y la nota se quedó en su lugar: está estirado',
  cinta: 'la nota y el tempo se movieron juntos, como al cambiar la velocidad de un disco',
  intacto: 'las dos veces suena igual: misma nota y mismo tempo',
  parteOnda: 'el mismo gesto con otro material',
  parteForma: 'cambió cómo entra o cómo se va cada nota',
  parteBrillo: 'el filtro está en otro lugar y lo demás sigue igual',
  parteMueve: 'algo empezó a ir y venir, dejó de hacerlo o cambió de lugar',
}
const NIVELES = [
  { nombre: '¿Seno o sierra?', ids: ['seno', 'sierra'] },
  { nombre: '¿Cuál de las cuatro?', ids: ['seno', 'triangulo', 'cuadrada', 'sierra'] },
  { nombre: '¿Qué onda es?', ids: RESPUESTAS.map((r) => r.id) },
  { nombre: '¿Qué le sumaron?', ids: SUMAS.map((r) => r.id) },
  { nombre: '¿Qué le hizo el filtro?', ids: FILTROS.map((r) => r.id) },
  { nombre: '¿Qué forma tiene?', ids: FORMAS.map((r) => r.id) },
  { nombre: '¿Qué se mueve?', ids: MUEVE.map((r) => r.id) },
  { nombre: '¿Cada cuánto se mueve?', ids: PULSOS.map((r) => r.id) },
  { nombre: '¿A dónde llega?', ids: LLEGADAS.map((r) => r.id) },
  { nombre: '¿Qué pareja es?', ids: PAREJAS.map((r) => r.id) },
  { nombre: '¿Qué le falta a este 808?', ids: FALTAS.map((r) => r.id) },
  { nombre: '¿Qué hace este lead?', ids: MANERAS.map((r) => r.id) },
  { nombre: '¿Qué le pasa a este corte?', ids: CORTES.map((r) => r.id) },
  { nombre: '¿Qué le cambiaron?', ids: CAMBIADOS.map((r) => r.id) },
  { nombre: '¿Qué parte cambió?', ids: PARTES_15.map((r) => r.id) },
]
const TODAS = [...RESPUESTAS, ...SUMAS, ...FILTROS, ...FORMAS, ...MUEVE, ...PULSOS, ...LLEGADAS, ...PAREJAS, ...FALTAS, ...MANERAS, ...CORTES, ...CAMBIADOS, ...PARTES_15]
const nivelDe = (n) => NIVELES[Math.max(1, Math.min(NIVELES.length, n)) - 1]
const nombreDe = (id) => TODAS.find((r) => r.id === id)?.label ?? id
const al = (lista) => lista[Math.floor(Math.random() * lista.length)]

/** El mismo contexto (nota, melodía o acorde al azar) para cualquier onda: así las opciones se comparan. */
function contexto(dif) {
  if (dif === 1) return (v) => notaOnda(v, { nota: 'A3', duracion: 1.6 })
  if (dif === 2) {
    const nota = al(['D3', 'F3', 'A3', 'C4', 'E4'])
    return (v) => notaOnda(v, { nota, duracion: 1.2 })
  }
  if (dif === 4) {
    const nota = al([['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']])
    return (v) => notaOnda(v, { nota, duracion: 1.6 })
  }
  const linea = al([
    [['A3', 0, 3], ['C4', 3, 3], ['E4', 6, 2], ['D4', 8, 3], ['C4', 11, 2], ['A3', 13, 3]],
    [['E4', 0, 2], ['D4', 2, 2], ['C4', 4, 4], ['D4', 8, 2], ['C4', 10, 2], ['A3', 12, 4]],
    [['C4', 0, 4], ['G3', 4, 2], ['A3', 6, 4], ['C4', 10, 2], ['D4', 12, 4]],
  ])
  return (v) => lineaOnda(v, { linea, beat: dif === 5, vueltas: dif === 5 ? 2 : 1 })
}

/** Los contextos de los niveles 6 y 7: cada nota deja un hueco, para oír cómo se va. */
function contextoForma(dif) {
  if (dif === 1) return (v) => notaOnda(v, { duracion: 0.9 })
  if (dif === 2) {
    const nota = al(['D3', 'F3', 'A3', 'C4', 'E4'])
    return (v) => notaOnda(v, { nota, duracion: 0.7 })
  }
  if (dif === 4) {
    const nota = al([['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']])
    return (v) => notaOnda(v, { nota, duracion: 0.8 })
  }
  const linea = al([
    [['A3', 0, 3], ['C4', 6, 3], ['E4', 11, 3]],
    [['E4', 0, 3], ['D4', 5, 3], ['A3', 10, 4]],
    [['C4', 0, 4], ['G3', 6, 3], ['D4', 11, 3]],
  ])
  return (v) => lineaOnda(v, { linea, beat: dif === 5, vueltas: dif === 5 ? 2 : 1 })
}

/** Los del nivel 8: notas largas que empiezan con un pulso, y el pulso bajito (o un beat). */
function contextoPulso(dif) {
  const linea = {
    1: () => [['A2', 0, 15.4]],
    2: () => [[al(['D2', 'F2', 'C3', 'E3']), 0, 15.4]],
    3: () => al([[['A2', 0, 7.6], ['C3', 8, 7.6]], [['E3', 0, 7.6], ['D3', 8, 7.6]], [['G2', 0, 7.6], ['A2', 8, 7.6]]]),
    4: () => [[al([['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']]), 0, 15.4]],
    5: () => al([[['A2', 0, 7.6], ['F2', 8, 7.6]], [['C3', 0, 7.6], ['G2', 8, 7.6]]]),
  }[dif]()
  const golpe = (nota, inicio, velocity) => ({ nota, inicio, duracion: 1, velocity })
  const pulso = dif === 5 ? [golpe('kick', 0, 0.7), golpe('kick', 10, 0.6), golpe('snare', 4, 0.5), golpe('snare', 12, 0.5), ...[0, 2, 4, 6, 8, 10, 12, 14].map((x) => golpe('hat', x, 0.3))] : [0, 4, 8, 12].map((x) => golpe('hat', x, 0.45))
  return (onda) => ({
    groove: [...linea.map(([nota, inicio, duracion]) => ({ nota, inicio, duracion, velocity: 0.6, inst: 'onda', onda })), ...pulso],
    tiempos: 4,
    porTiempo: 4,
    bpm: BPM_PULSO,
    compases: dif === 5 ? 2 : 1,
    onda,
  })
}

/** Los del nivel 9: notas graves y con tiempo para llegar. */
function contextoLlegada(dif) {
  if (dif === 1) return (v) => notaOnda(v, { nota: 'A2', duracion: 1.6 })
  if (dif === 2) {
    const nota = al(['D2', 'F2', 'G2', 'C3', 'E3'])
    return (v) => notaOnda(v, { nota, duracion: 1.4 })
  }
  if (dif === 4) {
    // Quintas y octavas: tan abajo, una tercera se enturbia.
    const nota = al([['A2', 'E3', 'A3'], ['F2', 'C3', 'F3'], ['G2', 'D3', 'G3']])
    return (v) => notaOnda(v, { nota, duracion: 1.6 })
  }
  const linea = al([
    [['A2', 0, 4], ['C3', 5, 4], ['G2', 10, 5]],
    [['E3', 0, 4], ['D3', 5, 4], ['A2', 10, 5]],
    [['G2', 0, 4], ['A2', 5, 4], ['D3', 10, 5]],
  ])
  return (v) => lineaOnda(v, { linea, beat: dif === 5, vueltas: dif === 5 ? 2 : 1 })
}

/** Los del nivel 11: un 808, siempre grave y con tiempo para oír la cola. */
function contexto808(dif) {
  if (dif === 1) return (v) => notaOnda(v, { nota: 'A2', duracion: 1.6 })
  if (dif === 2) {
    const nota = al(['F2', 'G2', 'A2', 'C3', 'D3'])
    return (v) => notaOnda(v, { nota, duracion: 1.4 })
  }
  if (dif === 4) {
    const nota = al([['A2', 'E3'], ['F2', 'C3'], ['G2', 'D3']])
    return (v) => notaOnda(v, { nota, duracion: 1.6 })
  }
  const linea = al([
    [['A2', 0, 6], ['C3', 6, 4], ['G2', 10, 6]],
    [['C3', 0, 7], ['A2', 7, 9]],
    [['F2', 0, 6], ['G2', 6, 6], ['A2', 12, 4]],
  ])
  return (v) => lineaOnda(v, { linea, beat: dif === 5, vueltas: dif === 5 ? 2 : 1 })
}

/** Los del nivel 12: una línea con notas largas, para que se alcance a oír el temblor. En «Acorde», sobre un pad. */
function contextoCanto(dif) {
  const linea = {
    1: () => [['A4', 0, 9], ['E5', 10, 13]],
    2: () => al([[['G4', 0, 9], ['C5', 10, 13]], [['D5', 0, 9], ['A4', 10, 13]], [['F4', 0, 9], ['C5', 10, 13]], [['E5', 0, 9], ['B4', 10, 13]]]),
  }[dif] ?? (() =>
    al([
      [['A4', 0, 9], ['C5', 10, 5], ['E5', 16, 15]],
      [['E5', 0, 9], ['D5', 10, 5], ['A4', 16, 15]],
      [['C5', 0, 7], ['G4', 8, 7], ['A4', 16, 15]],
    ]))
  const notas = linea()
  const tiempos = notas.length > 2 ? 8 : 6
  const golpe = (nota, inicio, velocity) => ({ nota, inicio, duracion: 1, velocity })
  const encima = {
    4: () => [{ nota: ['A3', 'C4', 'E4'], inicio: 0, duracion: 31, velocity: 0.6, inst: 'onda', onda: conPad({ a: 0.3, r: 0.6, corte: 700 }) }],
    5: () => [0, 16].flatMap((c) => [golpe('kick', c, 0.7), golpe('kick', c + 10, 0.55), golpe('snare', c + 4, 0.5), golpe('snare', c + 12, 0.5), ...[0, 2, 4, 6, 8, 10, 12, 14].map((x) => golpe('hat', c + x, 0.3))]),
  }[dif]?.()
  return ({ modo }) => {
    const modos = notas.map((_, i) => (i ? modo : modo & TIEMBLA))
    return { groove: [...notasCanto(notas, ondasCanto(notas, modos, LEAD_CANTO), dif === 5 ? 0.65 : 0.8), ...(encima ?? [])], tiempos, porTiempo: 4, bpm: 15 / PASO_DUO, compases: 1, onda: { canto: { notas, modos, lead: LEAD_CANTO } } }
  }
}

/** Los del nivel 13: un sample cortado, sobre un pulso o un beat. */
function contextoCorte(dif) {
  const id = dif === 1 ? 'stabGrave' : dif === 4 ? 'stabAcorde' : al(['stabGrave', 'stabAcorde', 'stabAgudo'])
  const pasos = dif < 3 || dif === 4 ? [0, 4, 8, 12] : al([[0, 6, 12], [0, 4, 10], [0, 4, 8, 14], [0, 6, 10]])
  return ({ falla }) => {
    const corte = corteCon(falla, id)
    return { bufer: { id: 'corte', ...corte, pasos, beat: dif === 5 }, onda: { corte: { ...corte, falla } } }
  }
}

/** Los del nivel 14: una melodía, un loop o un beat, antes y después. Cuánto se mueve no depende de la respuesta. */
function contextoCambio(dif) {
  const id = dif < 3 ? 'frase0' : dif === 3 ? al(['frase0', 'frase1', 'frase2']) : dif === 4 ? 'acordes' : 'loop'
  const cuanto = al([3, 4, 5]) * al([1, -1])
  const lado = al([1, -1])
  // «Otras alturas»: el original ya viene en otro lugar.
  const sale = dif === 2 ? al([-4, -2, 2, 3]) : 0
  return ({ cambio }) => {
    const x = cambioDe(cambio, cuanto, lado)
    return { bufer: { id: 'antes', disco: id, sale, ...x }, onda: { cambio: { ...x, id: cambio } } }
  }
}

/** Los del nivel 15: la misma frase dos veces, con un hueco en medio. */
function contextoParte(dif) {
  const frase = {
    1: () => [['A3', 0, 7]],
    2: () => [[al(['D3', 'F3', 'A3', 'C4', 'E4']), 0, 7]],
    4: () => [[al([['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']]), 0, 7]],
  }[dif] ?? (() => al([[['A3', 0, 7], ['C4', 8, 6]], [['E4', 0, 7], ['D4', 8, 6]], [['C4', 0, 7], ['G3', 8, 6]]]))
  const notas = frase()
  const base = sonidoAzar()
  const mitad = notas.length > 1 ? 16 : 10
  const golpe = (nota, inicio) => ({ nota, inicio, duracion: 1, velocity: nota === 'hat' ? 0.25 : 0.5 })
  return ({ parte }) => {
    const partes = cambiaUna(base, parte)
    const con = [partes.antes, partes.despues].map(ondaDe)
    return {
      groove: [
        ...con.flatMap((onda, i) => notas.map(([nota, inicio, duracion]) => ({ nota, inicio: inicio + i * mitad, duracion, velocity: 0.7, inst: 'onda', onda }))),
        ...(dif === 5 ? [0, 16].flatMap((c) => [golpe('kick', c), golpe('kick', c + 10), golpe('snare', c + 4), golpe('snare', c + 12), ...[0, 2, 4, 6, 8, 10, 12, 14].map((x) => golpe('hat', c + x))]) : []),
      ],
      tiempos: mitad / 2,
      porTiempo: 4,
      bpm: 100,
      compases: 1,
      onda: { partes },
    }
  }
}

export const modoTimbre = {
  id: 'timbre',
  titulo: 'Timbre',
  acento: 'var(--color-produccion)',
  descripcion: '¿Qué onda suena: seno, cuadrada, sierra…?',
  info:
    'Suena una **onda** de sintetizador, siempre con la misma fuerza. No te fijes en la nota: fíjate en si es **redonda**, **hueca** ' +
    'o **brillante**. Primero seno o sierra, luego las cuatro y al final también el pulso angosto y el ruido. Con la P3.2, **qué le sumaron** a una sierra; con la P3.3, **qué le hizo el filtro**; con la P3.4, **qué forma tiene** cada nota; con la P3.5, **qué se mueve** en ella; con la P3.6, **cada cuánto**; con la P3.7, **a dónde llega**; con la P3.8, **qué pareja** de FM es, con la P3.9, **qué le falta** a un 808, con la P3.10, **qué hace** un lead, con la P3.11, **qué le pasa** a un corte, con la P3.12, **qué le cambiaron** a un loop, y con la P3.13, **qué parte cambió** de un sonido. Subes al acertar ' +
    '**8 de las últimas 10**, con cada onda nueva bien **2 veces**. La dificultad cambia el **contexto**: de una nota larga a una ' +
    'melodía dentro de un beat.',
  pregunta: '¿Qué onda es?',
  requiere: '13.1',
  // El nivel 4 (lo que se suma) es de la P3.2; el 5 (el filtro), de la P3.3; el 6 (la envolvente), de la P3.4; el 7 (lo que mueve), de la P3.5; el 8 (el LFO), de la P3.6; el 9 (la tabla), de la P3.7; el 10 (la FM), de la P3.8; el 11 (el 808), de la P3.9; el 12 (el lead), de la P3.10; el 13 (el corte), de la P3.11; el 14 (nota y tempo), de la P3.12; el 15 (las cuatro partes), de la P3.13.
  requiereNivel: { 4: '13.2', 5: '13.3', 6: '13.4', 7: '13.5', 8: '13.6', 9: '13.7', 10: '13.8', 11: '13.9', 12: '13.10', 13: '13.11', 14: '13.12', 15: '13.13' },
  sinTeclado: true,
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Contexto',
  puntosDificultad: (d) => ({ encendidos: CONTEXTOS.map((_, i) => i < d), etiquetas: CONTEXTOS }),
  puntosNivel: (nivel) => ({ encendidos: NIVELES.map((_, i) => i < nivel), etiquetas: NIVELES.map((n) => n.nombre) }),
  niveles: NIVELES.length,
  nuevosEnNivel: (nivel) => {
    const antes = NIVELES[nivel - 2]?.ids ?? []
    return (NIVELES[nivel - 1]?.ids ?? []).filter((id) => !antes.includes(id)).map(nombreDe)
  },
  elementosNuevos: (nivel) => {
    const antes = NIVELES[nivel - 2]?.ids ?? []
    return (NIVELES[nivel - 1]?.ids ?? []).filter((id) => !antes.includes(id))
  },
  preguntaNivel: (nivel) => nivelDe(nivel).nombre,
  nombreItem: nombreDe,
  opciones: (nivel) => TODAS.filter((r) => nivelDe(nivel).ids.includes(r.id)).map((r) => ({ ...r })),
  generar(nivel, ajustes = {}, anterior, ctx = {}) {
    const item = elegirPesado(nivelDe(nivel).ids, ctx)
    const suena = (ONDA[item].parte ? contextoParte : ONDA[item].cambio ? contextoCambio : ONDA[item].falla ? contextoCorte : ONDA[item].modo !== undefined ? contextoCanto : FALTAS.some((f) => f.id === item) ? contexto808 : ONDA[item].tabla ? contextoLlegada : PULSOS.some((p) => p.id === item) ? contextoPulso : ONDA[item].env ? contextoForma : contexto)(ajusteAbsoluto(ajustes, 'dificultad'))
    const sonidoDe = (id) => suena(ONDA[id])
    const sonido = sonidoDe(item)
    return { item, sonido, notas: [], sonidoDe, // En los niveles 12 a 15 lo que se dibuja depende de lo que tocó.
      onda: ONDA[item].modo === undefined && !ONDA[item].falla && !ONDA[item].cambio && !ONDA[item].parte ? ONDA[item] : sonido.onda, explicacion: `**${nombreDe(item)}**: ${POR_QUE[item]}.` }
  },
}
