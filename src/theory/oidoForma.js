// Práctica FORMA de Oído (Producción 5, se abre con la P5.1; propuesta aprobada: https://claude.ai/artifact/4soQ8FKdcUq5dB8msMxhL9).
// Suena un pedazo de canción (theory/partes.js) y se pregunta por sus partes.
//
// Nivel = qué se pregunta: 1 ¿Volvió o es nueva? · 2 ¿Qué parte entró? · 3 ¿Cuánto duró? · 4 ¿Cuál es su mapa? · 5 ¿Qué arco es? · 6 ¿Cuál salta más? · 7 ¿Quién entró? · 8 ¿Qué le cambiaron? · 9 ¿Qué le falta?
// (el 5 y el 6, con la P5.2: https://claude.ai/artifact/4y1J5dGkvHUtUxpcENVrAD; el 7, con la P5.3: https://claude.ai/artifact/9AVCXfP75TfhnqgKr1yWrF;
// el 8, con la P5.4: https://claude.ai/artifact/JSgekVk5isu5rQ3DzjPptN; el 9, con la P5.5: https://claude.ai/artifact/TP8ZcXXjx9aMAKFAGncHzb).
// Dificultad = Contraste: qué tan parecidas suenan las partes (CONTRASTE de theory/partes.js). Al final, solo cambian la melodía y los acordes.
// En los arcos, qué tan lejos queda lo más lleno de lo más vacío (RANGOS, SALTOS). En el 7, cuántos acompañan y qué tan bajito suena el que cambia (DISCRETO). En el 8, de cuánto a cuánto va el cambio. En el 9, qué tanto se nota el problema (NOTA).
// Se importa vía oido.js.
import { ARCOS, NIVELES_ALTURA, PARTES_ARCO, alturas, conPartes, saltoDb } from './arco.js'
import { FILAS, capas } from './arreglo.js'
import { SEIS, cambiaUna, conClima, enRaya } from './clima.js'
import { NOMBRE } from './forma.js'
import { ajusteAbsoluto, elegirPesado } from './oido.js'
import { CONTRASTE, tramo } from './partes.js'
import { CAUSAS, arma, oir } from './proyecto.js'

const DIFICULTADES = ['Mucho', 'Bastante', 'Medio', 'Poco', 'Casi nada']
const azarDe = (l) => l[Math.floor(Math.random() * l.length)]

const VUELVE = [
  { id: 'volvio', label: 'Volvió' },
  { id: 'nueva', label: 'Es nueva' },
]
const ENTRO = ['V', 'R', 'C', 'P'].map((p) => ({ id: `parte-${p}`, label: NOMBRE[p] }))
const DURO = [2, 4, 8].map((n) => ({ id: `dura-${n}`, label: `${n}`, detalle: 'compases', enFila: true }))
/** Cada mapa, en pedazos de dos compases. */
const MAPAS = {
  coro: { label: 'Verso y coro', es: 'VCVCPC', explicacion: 'Verso y coro se turnan, y el **puente** sale una vez antes del último.' },
  aaba: { label: 'AABA', es: 'VVPV', cancion: 'B', explicacion: 'Casi todo es **la misma parte**; la de en medio solo está para extrañarla.' },
  rap: { label: 'Verso largo', es: 'VVVVCC', cancion: 'B', explicacion: 'Un verso que **dura el doble** que el coro, como en mucho rap.' },
  sube: { label: 'Subir y soltar', es: 'RCPRC', explicacion: 'Se va llenando, se calla y **suelta**. Dos veces.' },
}
const CUAL_MAPA = Object.entries(MAPAS).map(([id, { label, es }]) => ({ id: `mapa-${id}`, label, silueta: es }))

const CUAL_ARCO = Object.entries(ARCOS).map(([id, { nombre, altos }]) => ({ id: `arco-${id}`, label: nombre, arco: altos }))
/** De qué altura a cuál va el arco en cada Contraste. */
const RANGOS = [[1, 5], [1, 4], [2, 5], [2, 4], [3, 4]]
const enRango = (altos, [a, b]) => alturas(altos).map((x) => Math.round(a + ((x - 1) * (b - a)) / (NIVELES_ALTURA - 1)))
const SALTA = [
  { id: 'salta-1', label: 'El primero' },
  { id: 'salta-2', label: 'El segundo' },
]
/** La altura de antes de los dos coros en cada Contraste: la que salta más y la que salta menos. */
const SALTOS = [[1, 4], [1, 3], [2, 4], [2, 3], [3, 4]]

const ENTRO_QUIEN = FILAS.map((f) => ({ id: `capa-${f.id}`, label: f.nombre }))
/** En cada Contraste: cuántos más suenan y a qué volumen va el que entra o se va. */
const DISCRETO = [[2, 1], [2, 0.85], [3, 0.7], [4, 0.55], [5, 0.4]]
const POR_QUE_CAPA = {
  k: 'La **respuesta** solo suena en los huecos de la melodía.',
  m: 'La **melodía** es la que se canta.',
  a: 'Los **acordes** rellenan en medio: sin ellos se oye hueco.',
  b: 'El **bajo** sostiene abajo: con él hay piso.',
  h: 'Los **hats** son lo más agudo y lo más seguido.',
  d: 'La **batería** es el bombo y la caja.',
}
const CUAL_CAMBIO = SEIS.map((s) => ({ id: `cambio-${s.id}`, label: s.nombre }))
/** Por qué, según si subió o bajó. */
const POR_QUE_CAMBIO = {
  tempo: ['El **pulso** entero se aceleró.', 'El **pulso** entero se hizo más lento.'],
  modo: ['Pasó de **menor a mayor**: la melodía se aclaró.', 'Pasó de **mayor a menor**: la melodía se oscureció.'],
  altura: ['Toda la frase **subió**, también el bajo.', 'Toda la frase **bajó**, también el bajo.'],
  brillo: ['Se **abrió**. La batería pega igual: no es más fuerte.', 'Se **tapó**. La batería pega igual: no es más suave.'],
  toque: ['Las notas se hicieron **cortas**; el pulso es el mismo.', 'Las notas se hicieron **largas**; el pulso es el mismo.'],
  fuerza: ['Todo suena **más fuerte**, también la batería.', 'Todo suena **más suave**, también la batería.'],
}
const QUE_FALTA = CAUSAS.map((c) => ({ id: `falta-${c.id}`, label: c.nombre }))
/** Lo que falla en cada Contraste: compases de más antes del coro, el coro que apenas crece (al final le entran los hats), a qué volumen estorba la otra melodía y dónde se corta el final. */
const NOTA = [
  { tarda: 'V8', crece: 'L2K2', estorba: 1.2, corte: 0.55 },
  { tarda: 'V7', crece: 'L2K2', estorba: 1, corte: 0.62 },
  { tarda: 'V6', crece: 'L2K2', estorba: 0.8, corte: 0.75 },
  { tarda: 'V6', crece: 'W2K2', estorba: 0.62, corte: 0.88 },
  { tarda: 'V5', crece: 'W2K2', estorba: 0.48, corte: 1 },
]
/** Para cada causa: la canción, dónde se nota (en oro) y por qué. */
const FALTA = {
  tarda: ({ tarda }) => ({ c: arma(`I1${tarda}C2F2`), marca: [1], porque: 'El verso dura de más: **el coro llega tarde**.' }),
  crece: ({ crece }) => ({ c: arma(`I1${crece}${crece}F2`), marca: [2, 4], porque: 'El verso ya venía lleno, así que el coro **casi no sube**.' }),
  estorba: () => ({ c: arma('I1V2C2X2C2F2'), marca: [3], porque: 'En el segundo verso, otra melodía **habla encima** de la que canta.' }),
  termina: ({ corte }) => ({ c: arma('I1V2C2W2C2', corte), marca: [4], porque: 'Se acaba en pleno coro: le falta **su último acorde**.' }),
}
/** `n` sonidos al azar, sin `menos`, en el orden de siempre. */
const otros = (n, menos) => {
  const quedan = FILAS.map((f) => f.id).filter((id) => id !== menos)
  while (quedan.length > n) quedan.splice(Math.floor(Math.random() * quedan.length), 1)
  return quedan
}

const NIVELES = [
  { nombre: '¿La última volvió o es nueva?', respuestas: VUELVE },
  { nombre: '¿Qué parte entró?', respuestas: ENTRO },
  { nombre: '¿Cuánto duró la de en medio?', respuestas: DURO },
  { nombre: '¿Cuál es su mapa?', respuestas: CUAL_MAPA },
  { nombre: '¿Qué arco es?', respuestas: CUAL_ARCO },
  { nombre: '¿Qué coro salta más?', respuestas: SALTA },
  { nombre: '¿Quién entró o se fue?', respuestas: ENTRO_QUIEN },
  { nombre: '¿Qué le cambiaron?', respuestas: CUAL_CAMBIO },
  { nombre: '¿Qué le falta?', respuestas: QUE_FALTA },
]
const nivelDe = (nivel) => NIVELES[Math.max(1, Math.min(NIVELES.length, nivel)) - 1]
const ITEM = Object.fromEntries(NIVELES.flatMap((n) => n.respuestas).map((r) => [r.id, r.detalle ? `${r.label} ${r.detalle}` : r.label]))

/** De dónde viene cada parte: casi nunca entra porque sí. */
const VIENE = { V: ['C', 'I'], R: ['V'], C: ['V', 'R'], P: ['C'] }
const POR_QUE = {
  V: 'El **verso** baja, canta con pocas notas y deja lugar a la letra.',
  R: 'El **precoro** se va llenando y se calla justo antes del coro.',
  C: 'El **coro** es lo más abierto, y su melodía es la que se queda.',
  P: 'El **puente** cambia los acordes y sostiene notas largas: descansa.',
}

/** Lo que suena: { item → mapa en compases } y su porqué. Los contextos se escogen una vez, para que comparar respuestas sea justo. `arcoDe` = la línea de la respuesta. */
function pregunta(nivel, dif) {
  if (nivel === 1) {
    const [a, b] = azarDe([['V', 'C'], ['C', 'V']])
    const otra = azarDe(['P', 'R'])
    return {
      mapaDe: (id) => ({ mapa: [[a, 2], [b, 2], [id === 'volvio' ? a : otra, 4]] }),
      porque: (id) =>
        id === 'nueva' ? `Ni la primera ni la segunda: entró **el ${NOMBRE[otra].toLowerCase()}**.` : a === 'V' ? 'Volvió **el verso**: misma melodía, con otra letra.' : 'Volvió **el coro**, igualito.',
    }
  }
  if (nivel === 2) {
    const antes = Object.fromEntries(Object.entries(VIENE).map(([p, l]) => [p, azarDe(l)]))
    return { mapaDe: (id) => ({ mapa: [[antes[id.slice(6)], 2], [id.slice(6), 4]] }), porque: (id) => POR_QUE[id.slice(6)] }
  }
  if (nivel === 3) {
    const [afuera, dentro] = azarDe([['C', 'V'], ['V', 'C']])
    return {
      mapaDe: (id) => ({ mapa: [[afuera, 2], [dentro, Number(id.slice(5))], [afuera, 1]] }),
      porque: (id) => `Fueron **${id.slice(5)} compases** de ${NOMBRE[dentro].toLowerCase()}: ${id.slice(5) * 4} tiempos.`,
    }
  }
  if (nivel === 5) {
    const arcoDe = (id) => enRango(ARCOS[id.slice(5)].altos, RANGOS[dif - 1])
    return { arcoDe, mapaDe: (id) => ({ mapa: conPartes(PARTES_ARCO, arcoDe(id), 1) }), porque: (id) => ARCOS[id.slice(5)].texto }
  }
  if (nivel === 6) {
    const [mucho, poco] = SALTOS[dif - 1]
    const arcoDe = (id) => (id === 'salta-1' ? [mucho, NIVELES_ALTURA, poco, NIVELES_ALTURA] : [poco, NIVELES_ALTURA, mucho, NIVELES_ALTURA])
    const db = (a) => `${Math.round(saltoDb(a))} dB`
    return {
      arcoDe,
      mapaDe: (id) => ({ mapa: conPartes([...'RCRC'], arcoDe(id), 2) }),
      porque: (id) => `El coro es **el mismo**. Antes ${id === 'salta-1' ? 'del primero' : 'del segundo'} hay menos: ahí sube **${db(mucho)}**; en el otro, ${db(poco)}.`,
    }
  }
  if (nivel === 7) {
    const [cuantos, v] = DISCRETO[dif - 1]
    const entra = Math.random() < 0.5
    const parte = azarDe(['V', 'C'])
    const con = Object.fromEntries(FILAS.map((f) => [f.id, otros(cuantos, f.id)]))
    const quienDe = (id) => {
      const cambia = id.slice(5)
      const sin = con[cambia].join('')
      const todos = FILAS.map((f) => f.id).filter((x) => x === cambia || sin.includes(x)).join('')
      return { quien: entra ? [sin, todos] : [todos, sin], cambia }
    }
    return {
      capasDe: quienDe,
      suena: (id) => {
        const { quien, cambia } = quienDe(id)
        return capas(quien.map((q) => [parte, 2, q]), { bajito: { id: cambia, v } })
      },
      porque: (id) => `${entra ? 'Entró' : 'Se fue'}. ${POR_QUE_CAPA[id.slice(5)]}`,
    }
  }
  if (nivel === 8) {
    const otra = { sube: Math.random() < 0.5, modo: azarDe([1, -1]) }
    const versiones = (id) => cambiaUna(id.slice(7), dif, otra)
    return {
      mezclaDe: (id) => ({ clima: enRaya(id.slice(7), versiones(id)) }),
      suena: (id) => conClima(versiones(id)),
      porque: (id) => POR_QUE_CAMBIO[id.slice(7)][otra.sube ? 0 : 1],
    }
  }
  if (nivel === 9) {
    const nota = NOTA[dif - 1]
    const una = (id) => FALTA[id.slice(6)](nota)
    return {
      mezclaDe: (id) => ({ cancion: { cancion: una(id).c, marca: una(id).marca } }),
      suena: (id) => oir(una(id).c, id === 'falta-estorba' ? { sube: { x: nota.estorba } } : {}),
      porque: (id) => una(id).porque,
    }
  }
  return {
    mapaDe: (id) => {
      const { es, cancion } = MAPAS[id.slice(5)]
      return { mapa: [...es].map((p) => [p, 2]), cancion, igual: id === 'mapa-aaba' }
    },
    porque: (id) => MAPAS[id.slice(5)].explicacion,
  }
}

export const modoForma = {
  id: 'forma',
  titulo: 'Forma',
  acento: 'var(--color-produccion)',
  descripcion: '¿Volvió o es nueva? ¿Qué parte es?',
  info:
    'Suena un pedazo de canción. Primero, si la última parte **ya la habías oído**; luego **cuál entró**, **cuántos compases** duró y ' +
    '**qué mapa** tiene toda la canción. Con la P5.2, además, **cómo va su energía** y **qué coro salta más**; con la P5.3, **quién entró o se fue**; con la P5.4, **qué le cambiaron** a una melodía; con la P5.5, **qué le falta** a una canción. La rueda **Contraste** hace que las partes se parezcan más: al final solo cambian la melodía y los acordes, y el sonido que entra o el cambio son muy discretos.',
  pregunta: '¿Volvió o es nueva?',
  requiere: '10.1',
  sinTeclado: true,
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Contraste',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES.map((_, i) => i < d), etiquetas: DIFICULTADES }),
  puntosNivel: (nivel) => ({ encendidos: NIVELES.map((_, i) => i < nivel), etiquetas: NIVELES.map((n) => n.nombre) }),
  niveles: NIVELES.length,
  requiereNivel: { 5: '10.2', 6: '10.2', 7: '10.3', 8: '10.4', 9: '10.5' },
  nuevosEnNivel: (nivel) => [NIVELES[nivel - 1]?.nombre].filter(Boolean),
  elementosNuevos: (nivel) => (NIVELES[nivel - 1]?.respuestas ?? []).map((r) => r.id),
  preguntaNivel: (nivel) => nivelDe(nivel).nombre,
  nombreItem: (id) => ITEM[id] ?? id,
  opciones: (nivel) => nivelDe(nivel).respuestas.map((r) => ({ ...r })),
  generar(nivel, ajustes = {}, anterior, contexto = {}) {
    const n = Math.max(1, Math.min(NIVELES.length, nivel))
    const dif = Math.min(CONTRASTE.length, ajusteAbsoluto(ajustes, 'dificultad'))
    const item = elegirPesado(nivelDe(n).respuestas.map((r) => r.id), contexto)
    const { mapaDe, porque, arcoDe, capasDe, mezclaDe, suena } = pregunta(n, dif)
    const sonidoDe = (id) => {
      if (suena) return suena(id)
      const { mapa, ...resto } = mapaDe(id)
      return tramo(mapa, { ...resto, dif })
    }
    return { item, sonido: sonidoDe(item), notas: [], sonidoDe, mezcla: mezclaDe ? mezclaDe(item) : capasDe ? { capas: capasDe(item) } : arcoDe ? { arco: arcoDe(item) } : { silueta: mapaDe(item).mapa }, explicacion: porque(item) }
  },
}
