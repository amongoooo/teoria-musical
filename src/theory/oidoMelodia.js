// Práctica MELODÍA de Oído (Melodía 3, se abre con la M3.1; propuesta aprobada: https://claude.ai/artifact/RFrKBxh3PUnRZkVFXUJH9o).
// Una melodía corta sobre un acorde, y se pregunta qué hace la nota larga.
//
// Nivel = qué se pregunta: 1 ¿Descansa o pide moverse? · 2 ¿Sube o baja? · 3 ¿De paso o apoyada? · 4 ¿Qué nota del acorde canta?
// · 5 ¿Qué forma tiene? · 6 ¿Dónde está la cima? (los dos con la M3.2: una frase de ocho notas en los dos últimos compases)
// · 7 ¿Qué le cambió? (con la M3.3: una idea en un compás y luego su cambio; con más dificultad, el cambio se nota menos)
// · 8 ¿Cómo termina? (con la M3.4: una frase de dos compases; abierta, a medias o cerrada)
// · 9 ¿Era este? (con la M3.5: un hook, otra cosa y vuelve; con más dificultad, tarda más en volver y cambia menos)
// · 10 ¿Qué voz se movió? (con la A3.4: dos acordes de séptima y una sola nota distinta; con más dificultad, hay más cosas alrededor)
// · 11 ¿Dónde está la casa? (con la A4.1: una frase en un modo y luego tres notas sueltas; con más dificultad, el bajo ayuda menos)
// · 12 ¿Qué modo es? (con la A4.2: una frase sobre el vaivén de un modo, con su casa quieta; con más dificultad, cambia la casa y su nota dura menos)
// · 13 ¿A qué modo pasó? (con la A4.5: la frase sale en mayor o en menor y a la mitad cambia de modo, con la casa quieta; con más dificultad, no siempre sale de su parecida)
// Dificultad = Compañía: del acorde solo, en Do, a un loop de cuatro acordes con bajo y batería en cualquier tonalidad. La pregunta es siempre por el
// ÚLTIMO acorde, y la melodía solo suena ahí.
// Se importa vía oido.js.
import { GROOVES } from './bateria.js'
import { CASAS, COLORES, PALABRA, RITMO_MODO, enModo, fraseModo, sonidoModo } from './colorModos.js'
import { enCasa, modoDe, sonidoPaso } from './cine.js'
import { FORMAS, cimas, fraseDe } from './contorno.js'
import { CIRCULO } from './escalas.js'
import { HOOK, HOOK_2, otrasNotas, otroRitmo } from './hook.js'
import { acortar, estirar, mover, otroFinal, voltear } from './motivo.js'
import { MODOS, nombreModo } from './modos.js'
import { midi, nombre, notaDesdeMidi } from './notas.js'
import { ajusteAbsoluto, elegirPesado } from './oido.js'
import { CASILLAS, enTono } from './sobreAcorde.js'
import { unaVoz } from './voces.js'

const DIFICULTADES = ['El acorde solo', 'Con bajo', 'En otra tonalidad', 'Con batería', 'Un loop entero']
const azarDe = (l) => l[Math.floor(Math.random() * l.length)]

/** Los acordes por los escalones de su tonalidad (de la fundamental a la 5.ª). */
const ACORDES = { I: [0, 2, 4], IV: [3, 5, 0], V: [4, 6, 1], vi: [5, 0, 2] }
const TIPO = { I: '', IV: '', V: '', vi: 'm' }
const suya = (rn, g) => ACORDES[rn].includes(g % 7)
/** Los escalones por los que canta la melodía: una octava y un poco. */
const CANTA = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const semis = (a, b) => midi(enTono('C4', b)) - midi(enTono('C4', a))
/** Las que le quedan a un semitono a una nota del acorde: hacia dónde jalan (+1 sube, −1 baja). Solo jalan a UN lado. */
const JALAN = Object.keys(ACORDES).flatMap((rn) =>
  CANTA.filter((g) => g > 0 && g < 8 && !suya(rn, g)).flatMap((g) => {
    const [sube, baja] = [semis(g, g + 1) === 1 && suya(rn, g + 1), semis(g - 1, g) === 1 && suya(rn, g - 1)]
    return sube === baja ? [] : [{ rn, g, va: sube ? 1 : -1 }]
  }),
)
/** Tres notas por escalones, a – z – b: a y b del acorde, z en medio. */
const PASAN = Object.keys(ACORDES).flatMap((rn) => CANTA.flatMap((a) => [1, -1].flatMap((s) => (suya(rn, a) && CANTA.includes(a + 2 * s) && suya(rn, a + 2 * s) ? [{ rn, tres: [a, a + s, a + 2 * s] }] : []))))

const NIVELES = [
  {
    nombre: '¿Descansa o pide moverse?',
    respuestas: [
      { id: 'mel-descansa', label: 'Descansa' },
      { id: 'mel-pide', label: 'Pide moverse' },
    ],
  },
  {
    nombre: '¿Sube o baja?',
    respuestas: [
      { id: 'mel-sube', label: 'Sube' },
      { id: 'mel-baja', label: 'Baja' },
    ],
  },
  {
    nombre: '¿De paso o apoyada?',
    respuestas: [
      { id: 'mel-paso', label: 'De paso' },
      { id: 'mel-apoyada', label: 'Apoyada' },
    ],
  },
  {
    nombre: '¿Qué nota del acorde canta?',
    respuestas: [
      { id: 'mel-1', label: 'La fundamental' },
      { id: 'mel-3', label: 'La 3.ª' },
      { id: 'mel-5', label: 'La 5.ª' },
    ],
  },
  { nombre: '¿Qué forma tiene?', respuestas: Object.entries(FORMAS).map(([id, f]) => ({ id: `forma-${id}`, label: f.nombre, linea: f.linea })) },
  {
    nombre: '¿Dónde está la cima?',
    respuestas: [
      { id: 'cima-0', label: 'Al principio', enFila: true },
      { id: 'cima-1', label: 'En medio' },
      { id: 'cima-2', label: 'Al final' },
    ],
  },
  {
    nombre: '¿Qué le cambió?',
    respuestas: [
      { id: 'cambio-mueve', label: 'Se movió' },
      { id: 'cambio-voltea', label: 'Se volteó' },
      { id: 'cambio-final', label: 'Otro final' },
      { id: 'cambio-corta', label: 'Se acortó' },
      { id: 'cambio-estira', label: 'Se estiró' },
    ],
  },
  {
    nombre: '¿Cómo termina?',
    respuestas: [
      { id: 'fin-abierta', label: 'Abierta', enFila: true },
      { id: 'fin-medias', label: 'A medias' },
      { id: 'fin-cerrada', label: 'Cerrada' },
    ],
  },
  {
    nombre: '¿Era este?',
    respuestas: [
      { id: 'era-igual', label: 'Volvió igual' },
      { id: 'era-ritmo', label: 'Otro ritmo' },
      { id: 'era-notas', label: 'Otras notas' },
    ],
  },
  {
    nombre: '¿Qué voz se movió?',
    respuestas: [
      { id: 'voz-arriba', label: 'Arriba', enFila: true },
      { id: 'voz-medio', label: 'En medio' },
      { id: 'voz-abajo', label: 'Abajo' },
    ],
  },
  {
    nombre: '¿Dónde está la casa?',
    respuestas: [
      { id: 'casa-0', label: 'La 1.ª', enFila: true },
      { id: 'casa-1', label: 'La 2.ª' },
      { id: 'casa-2', label: 'La 3.ª' },
    ],
  },
  {
    nombre: '¿Qué modo es?',
    respuestas: ['lidio', 'mixolidio', 'dorico', 'frigio'].map((id) => ({ id: `modo-${id}`, label: COLORES[id].nombre })),
  },
  {
    nombre: '¿A qué modo pasó?',
    respuestas: ['lidio', 'mixolidio', 'dorico', 'frigio'].map((id) => ({ id: `pasa-${id}`, label: COLORES[id].nombre })),
  },
]
const nivelDe = (nivel) => NIVELES[Math.max(1, Math.min(NIVELES.length, nivel)) - 1]
const ITEM = Object.fromEntries(NIVELES.flatMap((n) => n.respuestas).map((r) => [r.id, r.label]))

const entero = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
/** Ocho alturas que suben sin regresar, `alto` filas en total (a lo mucho se quedan una vez). */
function subida(alto) {
  const d = Array(7).fill(1)
  for (let falta = alto - 7; falta; falta -= Math.sign(falta)) {
    const libres = d.flatMap((x, i) => (x === 1 && i !== 6 ? [i] : []))
    d[azarDe(libres)] += Math.sign(falta)
  }
  return d.reduce((l, x) => [...l, l.at(-1) + x], [0])
}
/** Una frase al azar de cada forma, entre las filas 0 y 8. */
const DIBUJA = {
  sube: () => {
    const l = subida(entero(6, 8))
    const desde = entero(0, 8 - l[7])
    return l.map((g) => g + desde)
  },
  baja: () => DIBUJA.sube().map((g) => 8 - g),
  arco: () => {
    const [a, c, b] = [entero(0, 1), entero(6, 8), entero(0, 2)]
    const punta = entero(3, 4)
    const entreDos = (x, y, n) => Array.from({ length: n }, (_, i) => Math.round(x + ((y - x) * (i + 1)) / n))
    return [a, ...entreDos(a, c, punta), ...entreDos(c, b, 7 - punta)]
  },
  valle: () => DIBUJA.arco().map((g) => 8 - g),
  olas: () => {
    const [abajo, medio] = [entero(0, 1), entero(0, 1)]
    const l = [abajo, entero(2, 3), entero(5, 7), entero(2, 3), medio, entero(2, 3), entero(5, 7), entero(2, 3)]
    return Math.random() < 0.5 ? l : l.map((g) => 8 - g)
  },
}
/** Vueltas chiquitas y una sola nota que se asoma: al principio, en medio o al final. */
function conCima(donde) {
  const i = [entero(0, 1), entero(3, 4), entero(6, 7)][donde]
  const l = [entero(2, 4)]
  while (l.length < 8) {
    const g = l.at(-1) + azarDe([1, -1, 1, -1, 2, -2])
    if (g >= 1 && g <= 5) l.push(g)
  }
  l[i] = Math.max(...l) + entero(2, 3)
  return l
}
/** Los niveles de la M3.2: la frase dura dos compases. */
function dibujo(nivel) {
  const gs = Object.fromEntries(NIVELES[nivel - 1].respuestas.map(({ id }) => [id, nivel === 5 ? DIBUJA[id.slice(6)]() : conCima(Number(id.slice(5)))]))
  return {
    gs,
    porque: (id) => (nivel === 5 ? FORMAS[id.slice(6)].texto : ['Llega luego luego y **lo demás es bajada**.', 'Va, llega **a la mitad** y regresa.', 'Da vueltas y **se guarda** la más alta.'][Number(id.slice(5))]),
    marcas: (id) => (nivel === 6 ? cimas(gs[id]) : []),
  }
}

/** Ideas del nivel 7: su ritmo, en semicorcheas. */
const RITMOS = [[[0, 2], [2, 2], [4, 4], [8, 6]], [[0, 4], [4, 2], [6, 2], [8, 6]], [[0, 2], [2, 4], [6, 2], [8, 6]]]
/** Una idea al azar y su cambio para cada respuesta. `dif` 1–5: lo que se mueve va de cuatro escalones a uno. */
function motivo(dif) {
  const pasos = Math.max(1, 5 - dif)
  const ritmo = azarDe(RITMOS)
  const en = (l) => l.every(([, , g]) => g >= 0 && g <= 8)
  for (;;) {
    const gs = [entero(2, 6)]
    // Con más dificultad, la idea también se mueve menos: voltearla se nota menos.
    while (gs.length < 4) gs.push(gs.at(-1) + azarDe(dif < 3 ? [2, -2, 1, -1, 3, -3] : [1, -1, 2, -2]))
    const idea = ritmo.map(([p, d], i) => [p, d, gs[i]])
    const s = azarDe([1, -1])
    const cambio = { 'cambio-mueve': mover(idea, s * pasos), 'cambio-voltea': voltear(idea), 'cambio-final': otroFinal(idea, azarDe([1, -1]) * pasos), 'cambio-corta': acortar(idea), 'cambio-estira': estirar(idea) }
    // Dos notas iguales al final no se distinguen de una sola: la idea termina en otra nota, antes y después.
    if (en(idea) && Object.values(cambio).every(en) && cambio['cambio-final'][3][2] !== gs[2]) return { idea, cambio, pasos }
  }
}
const PORQUE_CAMBIO = {
  'cambio-mueve': (n) => `El mismo dibujo, **${n === 1 ? 'un escalón' : `${n} escalones`}** más arriba o más abajo.`,
  'cambio-voltea': () => 'Lo que subía **ahora baja**, con el mismo ritmo.',
  'cambio-final': () => 'Todo igual, menos **la última nota**.',
  'cambio-corta': () => 'Se quedó con **el principio** nada más.',
  'cambio-estira': () => 'Las mismas notas, **el doble de largas**.',
}

/**
 * El nivel 8: una frase de dos compases (semicorcheas) para cada respuesta, con el mismo principio, y su último acorde ('V' o 'I').
 * Desde la dificultad 2, la abierta a veces ya tiene el I debajo: ahí solo lo dice la nota.
 */
function final(dif) {
  const enI = dif > 1 && Math.random() < 0.5
  const fin = {
    'fin-abierta': { g: azarDe(enI ? [1, 6] : [1, 4, 6]), rn: enI ? 'I' : 'V' },
    'fin-medias': { g: azarDe([2, 4]), rn: 'I' },
    'fin-cerrada': { g: azarDe([0, 7]), rn: 'I' },
  }
  const primero = [azarDe([2, 4])]
  while (primero.length < 4) {
    const g = primero.at(-1) + azarDe([1, -1, 2, -2])
    if (g >= 1 && g <= 6) primero.push(g)
  }
  return Object.fromEntries(
    Object.entries(fin).map(([id, { g, rn }]) => {
      // Llega por paso, para que la última no suene a salto.
      const lado = g < 1 ? 1 : g > 6 ? -1 : primero[3] < g ? -1 : 1
      return [id, { rn, notas: [...primero.map((x, i) => [4 * i, 4, x]), [16, 4, g + lado], [20, 10, g]] }]
    }),
  )
}
const PORQUE_FINAL = {
  'fin-abierta': (n, rn) => (rn === 'V' ? `Se queda en **${n}**, sobre el V: los dos piden seguir.` : `El acorde ya llegó al I, pero **${n}** todavía pide seguir.`),
  'fin-medias': (n) => `Descansa en **${n}**, que es del I pero **no es la tónica**.`,
  'fin-cerrada': (n) => `La melodía llega a **${n}**, la tónica, y el acorde al I.`,
}

/** Ritmos del nivel 9, en semicorcheas: dos compases con aire. */
const RITMOS_HOOK = [...[HOOK, HOOK_2].map((l) => l.map(([p, d]) => [p, d])), [[0, 4], [4, 2], [6, 6], [16, 4], [20, 2], [22, 6]], [[0, 2], [4, 2], [8, 4], [14, 2], [16, 6], [24, 6]]]
/** Un hook al azar, cómo vuelve para cada respuesta y lo que se atraviesa: de uno a tres compases largos y graves. `dif` 1–5. */
function hook(dif) {
  const cambios = dif < 3 ? 3 : dif < 5 ? 2 : 1
  const ritmo = azarDe(RITMOS_HOOK)
  for (;;) {
    const gs = [entero(3, 7)]
    while (gs.length < ritmo.length) gs.push(gs.at(-1) + azarDe([1, -1, 2, -2, 3, -3]))
    const suyo = ritmo.map(([p, d], i) => [p, d, gs[i]])
    const vuelve = { 'era-igual': suyo, 'era-ritmo': otroRitmo(suyo, cambios), 'era-notas': otrasNotas(suyo, cambios) }
    if (!Object.values(vuelve).every((l) => l.every(([, , g]) => g >= 1 && g <= 8))) continue
    const entre = Array.from({ length: Math.ceil(dif / 2) }, () => azarDe([[[0, 8, 2], [8, 6, 1]], [[0, 6, 0], [6, 8, 2]], [[0, 14, 1]], [[0, 8, 0], [8, 6, 3]]]))
    return { suyo, vuelve, entre }
  }
}
const PORQUE_HOOK = {
  'era-igual': 'Volvió **igualito**: el mismo ritmo y las mismas notas.',
  'era-ritmo': 'Las mismas notas, **con otro ritmo**.',
  'era-notas': 'El mismo ritmo, **con otras notas**.',
}

/** El nivel 10: para cada respuesta, los dos acordes (en escalones). El primero es el mismo tipo de acorde en las tres; solo cambia cuál de sus voces da el paso. */
function voz() {
  const grado = entero(0, 5) // sin el vii: su m7♭5 llamaría más la atención que la voz
  const alReves = Math.random() < 0.5
  const cual = { 'voz-arriba': 3, 'voz-medio': azarDe([1, 2]), 'voz-abajo': 0 }
  return Object.fromEntries(
    Object.entries(cual).map(([id, v]) => {
      const par = unaVoz(grado, v, alReves)
      const baja = 7 * Math.floor((Math.min(...par.flat()) + 3) / 7)
      return [id, { v, par: par.map((l) => l.map((g) => g - baja)) }]
    }),
  )
}
/** Los dos acordes, dos tiempos cada uno y dos veces, y lo que pone la Compañía: el bajo quieto en casa, la batería y dos acordes antes. */
function sonidoVoz(tonica, par, dif) {
  const antes = dif < 5 ? [] : [[0, 2, 4, 7], [0, 3, 5, 7]]
  const notas = (l) => l.map((g) => enTono(tonica, g))
  const lista = [...antes, ...par, ...par].map(notas)
  let bajo = midi(tonica) - 12
  while (bajo > 52) bajo -= 12
  const compases = lista.length / 2
  return {
    bpm: dif < 4 ? 80 : 84,
    compases: 1,
    tiempos: 4 * compases,
    porTiempo: 2,
    groove: [
      ...lista.map((nota, i) => ({ nota, inicio: 4 * i, duracion: 4, velocity: 0.6 })),
      ...Array.from({ length: compases }, (_, c) => [
        ...(dif > 1 ? [{ nota: notaDesdeMidi(bajo), inicio: c * CASILLAS, duracion: CASILLAS, velocity: 0.5 }] : []),
        ...(dif > 3 ? GROOVES.basico.map((e) => ({ ...e, inicio: e.inicio + c * CASILLAS, velocity: e.velocity * 0.5 })) : []),
      ]).flat(),
    ],
  }
}
const DONDE_VOZ = { 'voz-arriba': 'Arriba', 'voz-medio': 'En medio', 'voz-abajo': 'Abajo' }

/**
 * El nivel 11: una frase de ocho notas en un modo (todos menos el locrio), en escalones desde su casa: empieza y termina en ella, y la repite en una larga.
 * `sueltas`: la casa y otras dos de la frase, revueltas; nunca la 5.ª, que también suena a descanso.
 */
const RITMO_CASA = [[0, 4], [4, 2], [6, 2], [8, 8], [16, 4], [20, 2], [22, 2], [24, 8]]
function casa(donde) {
  for (;;) {
    const gs = [0]
    while (gs.length < 6) gs.push(gs.length === 3 ? 0 : gs.at(-1) + azarDe([1, -1, 2, -2, 3]))
    gs.push(azarDe([1, -1]), 0)
    const otras = [...new Set(gs)].filter((g) => g && g !== 4 && g !== -3)
    if (gs.some((g) => g < -1 || g > 6) || otras.length < 2 || gs.some((g, i) => i && g === gs[i - 1])) continue
    const sueltas = otras.sort(() => Math.random() - 0.5).slice(0, 2)
    sueltas.splice(donde, 0, 0)
    return { gs, sueltas, pasea: [0, azarDe([1, 3, 5]), azarDe([2, 3, 6]), 0] }
  }
}
/** Debajo, según la Compañía: el acorde de la casa, el bajo en ella, el bajo solo al empezar con batería, y un bajo que se pasea. */
function sonidoCasa(tonica, m, { gs, sueltas, pasea }, dif) {
  const baja = midi(enTono(tonica, m)) > 67 ? 7 : 0
  const n = (g) => enTono(tonica, g + m - baja)
  const abajo = (g) => {
    let x = midi(n(g)) - 12
    while (x > 51) x -= 12
    return notaDesdeMidi(x)
  }
  const veces = dif > 4 ? 2 : 1
  const compases = 2 * veces
  const bajo = dif < 2 ? [] : dif < 4 ? [0, 0] : dif < 5 ? [0] : pasea
  return {
    bpm: 92,
    compases: 1,
    tiempos: 4 * compases + 8,
    porTiempo: 4,
    groove: [
      ...(dif < 2 ? [0, 1].map((c) => ({ nota: [abajo(0), notaDesdeMidi(midi(abajo(0)) + 7)], inicio: 16 * c, duracion: 16, velocity: 0.45 })) : []),
      ...bajo.map((g, c) => ({ nota: abajo(g), inicio: 16 * c, duracion: 14, velocity: 0.55 })),
      ...(dif > 3 ? Array.from({ length: compases }, (_, c) => GROOVES.basico.map((e) => ({ ...e, inicio: 16 * c + 2 * e.inicio, velocity: e.velocity * 0.5 }))).flat() : []),
      ...Array.from({ length: veces }, (_, v) => gs.map((g, i) => ({ nota: n(g), inicio: 32 * v + RITMO_CASA[i][0], duracion: RITMO_CASA[i][1], velocity: 0.8, inst: 'melodia' }))).flat(),
      ...sueltas.map((g, i) => ({ nota: n(g), inicio: 16 * compases + 8 + 8 * i, duracion: 6, velocity: 0.8, inst: 'melodia' })),
    ],
  }
}

/** Lo que suena para cada respuesta: { rn, notas: [[p, d, g]] } sobre el último acorde, y su porqué. */
function pregunta(nivel, n) {
  const rn = azarDe(Object.keys(ACORDES))
  if (nivel === 1) {
    const g = { 'mel-descansa': azarDe(CANTA.filter((x) => suya(rn, x))), 'mel-pide': azarDe(CANTA.filter((x) => !suya(rn, x))) }
    return {
      rn: () => rn,
      notas: (id) => [[0, 8, g[id]]],
      porque: (id, c) => (id === 'mel-descansa' ? `**${n(g[id])}** es una de las notas de **${c}**.` : `**${n(g[id])}** no es de **${c}**: le queda ${ladosDe(rn, g[id]).map((x) => n(x)).join(' o ')} al lado.`),
    }
  }
  if (nivel === 2) {
    const que = { 'mel-sube': azarDe(JALAN.filter((x) => x.va > 0)), 'mel-baja': azarDe(JALAN.filter((x) => x.va < 0)) }
    return {
      rn: (id) => que[id].rn,
      notas: (id) => [[0, 8, que[id].g]],
      // Al comparar, se oye a dónde iba.
      resuelve: (id) => [[0, 4, que[id].g], [4, 4, que[id].g + que[id].va]],
      porque: (id, c) => `**${n(que[id].g)}** quiere ${que[id].va > 0 ? 'subir' : 'bajar'} a **${n(que[id].g + que[id].va)}**, que es de ${c} y está a un semitono.`,
    }
  }
  if (nivel === 3) {
    const { rn: suyo, tres } = azarDe(PASAN)
    const [a, z, b] = tres
    return {
      rn: () => suyo,
      notas: (id) => (id === 'mel-paso' ? [[0, 3, a], [3, 1, z], [4, 4, b]] : [[0, 4, z], [4, 4, b]]),
      porque: (id) => (id === 'mel-paso' ? `**${n(z)}** se cuela, corta, entre ${n(a)} y ${n(b)}.` : `**${n(z)}** cae en el tiempo 1, dura y luego descansa en ${n(b)}.`),
    }
  }
  const de = (id) => azarDe(CANTA.filter((x) => x % 7 === ACORDES[rn][{ 'mel-1': 0, 'mel-3': 1, 'mel-5': 2 }[id]]))
  const g = Object.fromEntries(['mel-1', 'mel-3', 'mel-5'].map((id) => [id, de(id)]))
  const QUE = { 'mel-1': 'la que le da nombre', 'mel-3': 'la que dice si es mayor o menor', 'mel-5': 'la que lo sostiene sin cambiarle el color' }
  return { rn: () => rn, notas: (id) => [[0, 8, g[id]]], porque: (id, c) => `**${n(g[id])}** es ${ITEM[id].toLowerCase()} de **${c}**: ${QUE[id]}.` }
}
/** Los descansos que le quedan a un escalón. */
const ladosDe = (rn, g) => [g - 1, g + 1].filter((x) => x >= 0 && suya(rn, x))

/** Lo que va antes de la pregunta en cada Compañía. */
const antesDe = (rn, dif) => (dif < 5 ? (dif < 2 ? [] : ['I']) : azarDe([['I', 'IV', 'V'], ['vi', 'IV', 'I'], ['I', 'vi', 'IV']]).map((x, i, l) => (i === l.length - 1 && x === rn ? 'I' : x)))

/** Debajo de una frase de dos compases: casa y, según la Compañía, un acorde más o el loop entero. */
const debajoDe = (dif) => (dif < 2 ? ['I', 'I'] : dif < 5 ? [azarDe(['IV', 'V', 'vi']), 'I'] : [...azarDe([['I', 'vi'], ['vi', 'IV'], ['I', 'V']]), 'IV', 'I'])

/** Los acordes en el piano, con sus voces entre Do3 y Si3 (el bajo, una octava abajo), y la melodía encima del último. */
export function sonidoMelodia(tonica, acordes, notas, dif) {
  const abajo = (g, de) => {
    let m = midi(enTono(tonica, g)) % 12
    while (m < de) m += 12
    return notaDesdeMidi(m)
  }
  const ultimo = acordes.length - 1
  return {
    bpm: dif < 4 ? 92 : 88,
    compases: 1,
    tiempos: 4 * acordes.length,
    porTiempo: 2,
    groove: [
      ...acordes.flatMap((rn, c) => [
        { nota: ACORDES[rn].map((g) => abajo(g, 48)), inicio: c * CASILLAS, duracion: CASILLAS, velocity: 0.42 },
        ...(dif > 1 ? (dif > 3 ? [0, 3, 4, 7] : [0, 4]).map((p) => ({ nota: abajo(ACORDES[rn][0], 36), inicio: c * CASILLAS + p, duracion: dif > 3 ? 1.5 : 4, velocity: 0.55 })) : []),
        ...(dif > 3 ? GROOVES.basico.map((e) => ({ ...e, inicio: e.inicio + c * CASILLAS, velocity: e.velocity * 0.6 })) : []),
      ]),
      ...notas.map(([p, d, g]) => ({ nota: enTono(tonica, g), inicio: ultimo * CASILLAS + p, duracion: d, velocity: 0.8, inst: 'melodia' })),
    ],
  }
}

/** La tónica de donde sale la melodía: entre La3 y Sol♯4. */
const tonicaDe = (pc) => (midi(`${pc}4`) > 68 ? `${pc}3` : `${pc}4`)

export const modoMelodia = {
  id: 'melodia',
  titulo: 'Melodía',
  acento: 'var(--color-melodia)',
  descripcion: '¿Esa nota descansa o pide moverse?',
  info:
    'Suena un acorde y una nota encima. Primero, si **descansa o pide moverse**; luego, **hacia dónde** quiere ir, si pasa **de largo o se apoya**, y ' +
    '**qué nota del acorde** está cantando. Pregunta siempre por el **último acorde**. Con la M3.2, además, **qué forma** dibuja una frase y **dónde está su cima**; con la M3.3, **qué le cambió** a una idea al volver; con la M3.4, **cómo termina** una frase; con la M3.5, **si un hook vuelve igual** después de otra cosa; con la A3.4, **cuál de cuatro voces** se movió; con la A4.1, **dónde está la casa** de una frase; con la A4.2, **qué modo** es; con la A4.5, **a qué modo pasó** a la mitad. La rueda **Compañía** suma bajo, otras tonalidades, batería y, al final, un loop entero.',
  pregunta: '¿Descansa o pide moverse?',
  requiere: '6.1',
  sinTeclado: true,
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Compañía',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES.map((_, i) => i < d), etiquetas: DIFICULTADES }),
  puntosNivel: (nivel) => ({ encendidos: NIVELES.map((_, i) => i < nivel), etiquetas: NIVELES.map((n) => n.nombre) }),
  niveles: NIVELES.length,
  requiereNivel: { 5: '6.2', 6: '6.2', 7: '6.3', 8: '6.4', 9: '6.5', 10: '7.4', 11: '8.1', 12: '8.2', 13: '8.5' },
  nuevosEnNivel: (nivel) => [NIVELES[nivel - 1]?.nombre].filter(Boolean),
  elementosNuevos: (nivel) => (NIVELES[nivel - 1]?.respuestas ?? []).map((r) => r.id),
  preguntaNivel: (nivel) => nivelDe(nivel).nombre,
  nombreItem: (id) => ITEM[id] ?? id,
  opciones: (nivel) => nivelDe(nivel).respuestas.map((r) => ({ ...r })),
  generar(nivel, ajustes = {}, anterior, contexto = {}) {
    const n = Math.max(1, Math.min(NIVELES.length, nivel))
    const dif = Math.min(DIFICULTADES.length, ajusteAbsoluto(ajustes, 'dificultad'))
    const item = elegirPesado(nivelDe(n).respuestas.map((r) => r.id), contexto)
    const tonica = tonicaDe(dif < 3 ? 'C' : azarDe(CIRCULO))
    const nom = (g) => nombre(enTono(tonica, g), { octava: false })
    if (n > 12) {
      const id = item.slice(5)
      const { base, g, nombre: modo } = COLORES[id]
      const casaDo = tonicaDe(dif < 3 ? 'C' : azarDe(CASAS))
      const de = dif < 4 ? base : azarDe(['mayor', 'menor'])
      // Que cante alguna de las que cambiaron: con otra salida, la del color puede no ser nueva.
      const cambia = modoDe(id).esc.map((s, k) => s !== modoDe(de).esc[k])
      let gs = fraseModo(id)
      while (!gs.some((x) => cambia[((x % 7) + 7) % 7])) gs = fraseModo(id)
      const sonidoDe = (x) => sonidoPaso(casaDo, de, x.slice(5), gs, dif)
      const nota = (x) => nombre(enCasa(casaDo, id, x), { octava: false })
      return {
        item,
        sonido: sonidoDe(item),
        notas: [],
        sonidoDe,
        mezcla: { frase: { notas: gs.map((x, i) => [...RITMO_MODO[i], x]), casa: true, color: g, largo: 48 } },
        explicacion: `Salió en **${de}** y pasó a **${nota(0)} ${modo.toLowerCase()}**: ${base} con **${nota(g)}**. La casa no se movió.`,
      }
    }
    if (n > 11) {
      const id = item.slice(5)
      const casaDo = tonicaDe(dif < 3 ? 'C' : azarDe(CASAS))
      const gs = fraseModo(id)
      const { base, g } = COLORES[id]
      // La misma frase en el modo que se eligió: así se compara el color.
      const sonidoDe = (x) => sonidoModo(casaDo, x.slice(5), gs, dif)
      const nota = (x) => nombre(enModo(casaDo, id, x), { octava: false })
      return {
        item,
        sonido: sonidoDe(item),
        notas: [],
        sonidoDe,
        mezcla: { frase: { notas: gs.map((x, i) => [...RITMO_MODO[i], x]), casa: true, color: g, largo: 48 } },
        explicacion: `**${nota(0)} ${COLORES[id].nombre.toLowerCase()}**: ${base} con **${nota(g)}**, que también va en el segundo acorde. ${PALABRA[id]}.`,
      }
    }
    if (n > 10) {
      const m = entero(0, 5)
      const donde = Number(item.slice(5))
      const son = casa(donde)
      const { gs, sueltas } = son
      // Al comparar una respuesta, la frase y solo esa nota: ¿ahí descansa?
      const sonidoDe = (id) => sonidoCasa(tonica, m, { ...son, sueltas: [sueltas[Number(id.slice(5))]] }, dif)
      const pc = tonica.replace(/\d+$/, '')
      return {
        item,
        sonido: sonidoCasa(tonica, m, son, dif),
        notas: [],
        sonidoDe,
        mezcla: { frase: { notas: gs.map((g, i) => [...RITMO_CASA[i], g]), casa: true } },
        explicacion: `La casa es **${nom(m)}**: la frase empieza ahí, vuelve y termina ahí. Es **${nombreModo(pc, m)}**, ${MODOS[m].apodo}.`,
      }
    }
    if (n > 9) {
      const son = voz()
      const sonidoDe = (id) => sonidoVoz(tonica, son[id].par, dif)
      const { par, v } = son[item]
      const [a, b] = par.map((l) => l[v])
      return {
        item,
        sonido: sonidoDe(item),
        notas: [],
        sonidoDe,
        mezcla: { hilos: { vs: par.map((l) => l.map((g) => enTono(tonica, g))), marca: true } },
        explicacion: `${DONDE_VOZ[item]}, **${nom(a)}** cambió por **${nom(b)}**. Las otras tres no se movieron.`,
      }
    }
    if (n > 8) {
      const { suyo, vuelve, entre } = hook(dif)
      const total = 4 + entre.length
      const debajo = Array.from({ length: total }, (_, c) => (c === total - 1 ? 'I' : dif < 2 ? 'I' : ['I', 'V', 'vi', 'IV'][c % 4]))
      const todo = (id) => [...suyo, ...entre.flatMap((l, c) => l.map(([p, d, g]) => [p + 16 * (2 + c), d, g])), ...vuelve[id].map(([p, d, g]) => [p + 16 * (total - 2), d, g])]
      const sonidoDe = (id) => sonidoMelodia(tonica, debajo, todo(id).map(([p, d, g]) => [p / 2 - (total - 1) * CASILLAS, d / 2, g]), dif)
      return { item, sonido: sonidoDe(item), notas: [], sonidoDe, mezcla: { motivo: { antes: suyo, ahora: vuelve[item] } }, explicacion: PORQUE_HOOK[item] }
    }
    if (n > 7) {
      const fines = final(dif)
      const antes = dif < 5 ? [] : ['I', azarDe(['IV', 'vi'])]
      const sonidoDe = (id) => sonidoMelodia(tonica, [...antes, 'I', fines[id].rn], fines[id].notas.map(([p, d, g]) => [p / 2 - CASILLAS, d / 2, g]), dif)
      const { notas, rn } = fines[item]
      return { item, sonido: sonidoDe(item), notas: [], sonidoDe, mezcla: { frase: { notas, casa: true } }, explicacion: PORQUE_FINAL[item](nom(notas.at(-1)[2]), rn) }
    }
    if (n > 6) {
      const { idea, cambio, pasos } = motivo(dif)
      const debajo = [...(dif < 5 ? [] : ['I']), 'I', ...(dif < 2 ? ['I', 'I'] : [azarDe(['IV', 'V', 'vi']), 'I'])]
      // La idea va dos compases antes del último; el cambio, en los dos que siguen.
      const sonidoDe = (id) => sonidoMelodia(tonica, debajo, [...idea.map(([p, d, g]) => [p / 2 - 2 * CASILLAS, d / 2, g]), ...cambio[id].map(([p, d, g]) => [p / 2 - CASILLAS, d / 2, g])], dif)
      return { item, sonido: sonidoDe(item), notas: [], sonidoDe, mezcla: { motivo: { antes: idea, ahora: cambio[item] } }, explicacion: PORQUE_CAMBIO[item](pasos) }
    }
    if (n > 4) {
      const { gs, porque, marcas } = dibujo(n)
      const debajo = debajoDe(dif)
      // La frase empieza un compás antes del último.
      const sonidoDe = (id) => sonidoMelodia(tonica, debajo, fraseDe(gs[id]).notas.map((z) => [z.p - CASILLAS, z.d, z.g]), dif)
      return { item, sonido: sonidoDe(item), notas: [], sonidoDe, mezcla: { linea: { gs: gs[item], marcas: marcas(item) } }, explicacion: porque(item) }
    }
    const { rn, notas, porque, resuelve } = pregunta(n, nom)
    const antes = antesDe(rn(item), dif)
    const suena = (id, l) => sonidoMelodia(tonica, [...antes, rn(id)], l, dif)
    const cifrado = `${enTono(tonica, ACORDES[rn(item)][0]).replace(/\d+$/, '').replace('#', '♯').replace('b', '♭')}${TIPO[rn(item)]}`
    return {
      item,
      sonido: suena(item, notas(item)),
      notas: [],
      sonidoDe: (id) => suena(id, (resuelve ?? notas)(id)),
      mezcla: { sobre: { acorde: ACORDES[rn(item)], notas: (resuelve ?? notas)(item) } },
      explicacion: porque(item, cifrado),
    }
  },
}
