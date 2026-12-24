// Práctica DINÁMICA de Oído («¿Tiene compresión?»; Producción 2, se abre con la P2.4; propuesta aprobada:
// https://claude.ai/artifact/KzGeMeVQ9heJj1Db4S7kUd). Suena un loop con golpes fuertes y suaves, a veces comprimido:
// ¿cuál?, ¿cuánto?, ¿cómo? SIEMPRE AL MISMO VOLUMEN: la salida de cada compresor está calibrada de antemano
// (theory/dinamicaCalibrada.js, generado por scripts/calibrar-dinamica.mjs) para que lo comprimido mida lo mismo que lo
// seco; nunca se gana por «suena más fuerte».
//
// Nivel = qué se pregunta (las respuestas): 1 ¿Cuál, A o B? · 2 ¿Cuánta? · 3 ¿Tiene o no? (una sola vez) · 4 ¿Qué le
// hicieron? (Pegada, Aplastado, Bombea, Pegamento) · 5 ¿Nada, normal o en paralelo? (con candado hasta la P2.5) ·
// 6 ¿Golpe o cola? (un transient shaper: más o menos golpe, más o menos cola; con candado hasta la P2.6) ·
// 7 ¿Cómo lo rompieron? (limpio, saturado suave, recortado o pocos bits; con candado hasta la P2.9: su volumen lo iguala el
// propio efecto `color`, sin calibrar aquí) · 8 ¿Cómo respira? (unos acordes que se agachan con el bombo: con candado hasta la
// P2.10; el volumen se iguala con la cuenta de `salidaIgual` en theory/sidechain.js).
// Dificultad = Reducción: cuánto baja el compresor en los golpes fuertes (−12 … −2 dB), y el sonido pasa de la batería
// sola al beat con 808 y a todo con la melodía; en el nivel 6, cuánto mueve el transient shaper (100 … 30 %); en el 8, cuánto
// se agachan (−18 … −7 dB).
// Se importa vía oido.js.
import { CALIBRACION } from './dinamicaCalibrada.js'
import { color } from './color.js'
import { COMPAS_S, compresor, loopDinamica } from './dinamica.js'
import { ajusteAbsoluto, elegirPesado } from './oido.js'
import { BPM_HOUSE, loopLlave, salidaIgual, sidechain } from './sidechain.js'

/** Dificultad = cuánto baja el compresor en los golpes fuertes (dB). */
export const REDUCCION = [12, 9, 6, 4, 2]
const DIFICULTADES = REDUCCION.map((d) => `−${d} dB`)
/** Nivel 2 («¿Cuánta?»): poca, media y mucha, cada vez más juntas. */
export const CUANTA = [
  [2, 6, 14],
  [2, 5, 10],
  [2, 4, 8],
  [1.5, 3, 6],
  [1, 2.5, 5],
]

/** Nivel 6: cuánto mueve el transient shaper (%, con 12 dB al 100 %). */
export const PORCIENTO = [100, 75, 55, 40, 30]
const PROFUNDIDAD = 12
/** Los tipos del nivel 6 y qué perilla mueven (+ o −). */
const FINOS = { masGolpe: ['ataque', 1], menosGolpe: ['ataque', -1], masCola: ['sustain', 1], menosCola: ['sustain', -1] }

/** Nivel 7: cuánto rompe cada uno, de lo que se nota enseguida a lo que apenas se nota. */
const ROTOS = {
  saturado: (dif) => ({ forma: 'cinta', cantidad: [0.55, 0.5, 0.45, 0.4, 0.35][dif - 1] }),
  recortado: (dif) => ({ forma: 'clipper', cantidad: [1, 0.9, 0.8, 0.7, 0.6][dif - 1] }),
  pocosBits: (dif) => ({ forma: 'bits', bits: [3, 4, 5, 6, 7][dif - 1] }),
}

/** Nivel 8: cuánto se agachan los acordes (dB) y cuánto tardan en volver (s): hay 500 ms entre bombos. */
export const AGACHA = [18, 14, 11, 9, 7]
const RESPIRA = { rapido: 0.09, tiempo: 0.42, nunca: 1.1 }
/** Un compás del loop de house (s): la vuelta seca. */
const COMPAS_HOUSE = (4 * 60) / BPM_HOUSE

/** El sidechain de una respuesta del nivel 8, al mismo volumen que los acordes quietos; 'quieto' = null. */
export function respiraDe(tipo, dif) {
  if (!RESPIRA[tipo]) return null
  const v = { baja: AGACHA[dif - 1], release: RESPIRA[tipo] }
  return sidechain({ ...v, salida: salidaIgual(v) })
}

/** Qué suena según el nivel y la dificultad: batería sola → con 808 → todo. Los niveles 4 y 5 piden algo sostenido. */
export function fuenteDe(nivel, dif) {
  // Nivel 6: el beat con 808 (el 808 tiene una cola larga que se oye crecer o secarse).
  if (nivel >= 6) return 'beat'
  if (nivel >= 4) return dif <= 3 ? 'beat' : 'entero'
  return dif <= 2 ? 'bateria' : dif <= 4 ? 'beat' : 'entero'
}

/**
 * Los ajustes del compresor de cada respuesta. `reduccion` = cuánto baja (dB) en el golpe más fuerte; el umbral sale de
 * ahí y del pico de la fuente (calibrado): umbral = pico − reducción × ratio / (ratio − 1).
 */
const FORMAS = {
  normal: { ratio: 6, ataque: 0.003, release: 0.12, rodilla: 3 },
  pegada: { ratio: 8, ataque: 0.03, release: 0.1, rodilla: 0 },
  aplastado: { ratio: 8, ataque: 0.0005, release: 0.1, rodilla: 0 },
  bombea: { ratio: 10, ataque: 0.001, release: 0.035, rodilla: 0 },
  pegamento: { ratio: 2, ataque: 0.03, release: 0.3, rodilla: 12 },
  // Nivel 5: la misma compresión fuerte, sola o mezclada con lo seco.
  fuerte: { ratio: 10, ataque: 0.0005, release: 0.1, rodilla: 0 },
  paralelo: { ratio: 10, ataque: 0.0005, release: 0.1, rodilla: 0, mezcla: 0.45 },
}

/** Cuánto baja cada respuesta con esta dificultad. */
function reduccionDe(tipo, dif) {
  const r = REDUCCION[dif - 1]
  if (tipo === 'poca' || tipo === 'media' || tipo === 'mucha') return CUANTA[dif - 1][['poca', 'media', 'mucha'].indexOf(tipo)]
  if (tipo === 'pegamento') return Math.max(1, r / 3)
  if (tipo === 'fuerte' || tipo === 'paralelo') return r + 6
  return r
}

const formaDe = (tipo) => FORMAS[tipo] ?? FORMAS.normal

/**
 * Los ajustes del compresor { umbral, ratio, ataque, release, rodilla, salida, mezcla? } de un tipo, con esta dificultad y
 * esta fuente. `calibracion` = { pico, salida } (por defecto la generada); la salida iguala el volumen con lo seco.
 */
export function ajustesDinamica(tipo, dif, fuente, calibracion = CALIBRACION) {
  const forma = formaDe(tipo)
  const reduccion = reduccionDe(tipo, dif)
  const pico = calibracion.pico?.[fuente] ?? -5
  const umbral = Math.round(pico - (reduccion * forma.ratio) / (forma.ratio - 1))
  const salida = calibracion.salida?.[claveCalibracion(tipo, dif, fuente)] ?? 0
  return { ...forma, umbral: Math.max(-40, umbral), salida, reduccion }
}

/**
 * El efecto de un tipo (lista para la cadena), con su salida calibrada: un compresor o, en el nivel 6, el transient
 * shaper { tipo: 'transitorio', ataque | sustain, profundidad, salida }. 'nada' = null.
 */
export function efectoDinamica(tipo, dif, fuente, calibracion = CALIBRACION) {
  if (tipo === 'nada' || tipo === 'limpio') return null
  if (ROTOS[tipo]) return color({ ...ROTOS[tipo](dif), perfil: fuente })
  if (FINOS[tipo]) {
    const [clave, signo] = FINOS[tipo]
    const salida = calibracion.salida?.[claveCalibracion(tipo, dif, fuente)] ?? 0
    return { tipo: 'transitorio', ataque: 0, sustain: 0, [clave]: signo * PORCIENTO[dif - 1], profundidad: PROFUNDIDAD, salida }
  }
  const { reduccion, ...v } = ajustesDinamica(tipo, dif, fuente, calibracion)
  return compresor(v)
}

/** La clave de un ajuste en la tabla de calibración. */
export const claveCalibracion = (tipo, dif, fuente) => `${fuente}|${tipo}|${dif}`

/** Todos los ajustes que puede pedir el modo: [{ tipo, dif, fuente }] (para calibrarlos). */
export function ajustesPosibles() {
  const lista = []
  for (let dif = 1; dif <= 5; dif++) {
    // (El nivel 7 no: el efecto `color` iguala su volumen solo.)
    for (const nivel of [1, 2, 3, 4, 5, 6]) {
      const fuente = fuenteDe(nivel, dif)
      for (const tipo of TIPOS_NIVEL[nivel - 1]) if (tipo !== 'nada') lista.push({ tipo, dif, fuente })
    }
  }
  const vistos = new Set()
  return lista.filter((a) => {
    const k = claveCalibracion(a.tipo, a.dif, a.fuente)
    if (vistos.has(k)) return false
    vistos.add(k)
    return true
  })
}

/** Los tipos de compresión que suenan en cada nivel ('nada' = seco). */
const TIPOS_NIVEL = [['normal'], ['poca', 'media', 'mucha'], ['normal'], ['pegada', 'aplastado', 'bombea', 'pegamento'], ['fuerte', 'paralelo'], Object.keys(FINOS)]

/** Las respuestas de cada nivel. */
const NIVELES = [
  {
    nombre: '¿Cuál tiene compresión?',
    pregunta: '¿Cuál tiene compresión?',
    respuestas: [
      { id: 'a', label: 'A', detalle: 'la primera' },
      { id: 'b', label: 'B', detalle: 'la segunda' },
    ],
  },
  {
    nombre: '¿Cuánta?',
    pregunta: '¿Cuánta compresión?',
    respuestas: [
      { id: 'poca', label: 'Poca' },
      { id: 'media', label: 'Media' },
      { id: 'mucha', label: 'Mucha' },
    ],
  },
  {
    nombre: '¿Tiene o no?',
    pregunta: '¿Tiene compresión?',
    respuestas: [
      { id: 'si', label: 'Sí, comprimida' },
      { id: 'no', label: 'No, seca' },
    ],
  },
  {
    nombre: '¿Qué le hicieron?',
    pregunta: '¿Qué compresor es?',
    respuestas: [
      { id: 'pegada', label: 'Pegada', detalle: 'ataque lento' },
      { id: 'aplastado', label: 'Aplastado', detalle: 'ataque rápido' },
      { id: 'bombea', label: 'Bombea', detalle: 'release corto' },
      { id: 'pegamento', label: 'Pegamento', detalle: 'poca y suave' },
    ],
  },
  {
    nombre: '¿Nada, normal o en paralelo?',
    pregunta: '¿Cómo lo comprimieron?',
    respuestas: [
      { id: 'nada', label: 'Nada', detalle: 'seco' },
      { id: 'fuerte', label: 'Normal', detalle: 'solo comprimido' },
      { id: 'paralelo', label: 'En paralelo', detalle: 'seco + aplastado' },
    ],
  },
  {
    nombre: '¿Golpe o cola?',
    pregunta: '¿Qué le hicieron?',
    respuestas: [
      { id: 'masGolpe', label: 'Más golpe', detalle: 'el principio salta' },
      { id: 'menosGolpe', label: 'Menos golpe', detalle: 'más blando' },
      { id: 'masCola', label: 'Más cola', detalle: 'crece lo que queda' },
      { id: 'menosCola', label: 'Menos cola', detalle: 'más seco' },
    ],
  },
  {
    nombre: '¿Cómo lo rompieron?',
    pregunta: '¿Cómo lo rompieron?',
    respuestas: [
      { id: 'limpio', label: 'Limpio', detalle: 'nada' },
      { id: 'saturado', label: 'Saturado suave', detalle: 'más lleno' },
      { id: 'recortado', label: 'Recortado', detalle: 'raspa' },
      { id: 'pocosBits', label: 'Pocos bits', detalle: 'granuloso' },
    ],
  },
  {
    nombre: '¿Cómo respira?',
    pregunta: '¿Cómo vuelven los acordes?',
    respuestas: [
      { id: 'quieto', label: 'No se agachan', detalle: 'nada' },
      { id: 'rapido', label: 'Vuelven rápido', detalle: 'hipo' },
      { id: 'tiempo', label: 'Vuelven a tiempo', detalle: 'respira' },
      { id: 'nunca', label: 'No alcanzan', detalle: 'siguen abajo' },
    ],
  },
]
const nivelDe = (nivel) => NIVELES[Math.max(1, Math.min(NIVELES.length, nivel)) - 1]
const NOMBRE = Object.fromEntries(NIVELES.flatMap((n) => n.respuestas.map((r) => [r.id, r.label])))

/** El efecto (lista) de un tipo; 'nada' = sin efectos. */
function efectosDe(tipo, dif, fuente) {
  const e = efectoDinamica(tipo, dif, fuente)
  return e ? [e] : null
}

/** Lo que pasa en cada respuesta, para la explicación. */
const POR_QUE = {
  normal: 'los fuertes bajan y los suaves no: más parejo',
  poca: 'apenas toca los golpes más fuertes',
  media: 'los fuertes bajan y lo suave sube en proporción',
  mucha: 'casi todo baja: ya no hay fuerte ni suave',
  pegada: 'el ataque lento deja pasar el principio del golpe y luego baja',
  aplastado: 'el ataque rapidísimo agarra el golpe desde el principio',
  bombea: 'el release tan corto hace que el 808 se hunda y vuelva en cada golpe',
  pegamento: 'ratio bajo y rodilla suave: baja poquito, casi no se nota, pero junta',
  fuerte: 'todo pasa por un compresor aplastado: parejo, pero sin golpe',
  paralelo: 'lo aplastado va mezclado por debajo de lo seco: el golpe sigue y el cuerpo crece',
  nada: 'no tenía compresor: los golpes fuertes y suaves quedaron tal cual',
  masGolpe: 'el transient shaper subió el principio de cada golpe, también el de los suaves',
  menosGolpe: 'el transient shaper bajó el principio de cada golpe: suena más blando y lejos',
  masCola: 'el transient shaper subió lo que queda después de cada golpe: la cola del 808 crece',
  menosCola: 'el transient shaper bajó la cola: el 808 y la batería suenan más secos',
  limpio: 'las dos veces sonó igual, sin nada',
  saturado: 'la curva se dobla suave: el 808 gana armónicos y todo se siente más lleno',
  recortado: 'corta en seco lo que se pasa: raspa en cada golpe',
  pocosBits: 'la onda se vuelve escalones: un ruido granuloso pegado al sonido',
  quieto: 'las dos veces sonó igual: nadie escucha al bombo',
  rapido: 'el release es muy corto: bajan y brincan de vuelta enseguida',
  tiempo: 'el release dura casi lo que hay entre bombos: llegan arriba justo antes del siguiente',
  nunca: 'el release es muy largo: llega otro bombo y todavía están abajo',
}

export const modoDinamica = {
  id: 'dinamica',
  titulo: 'Dinámica',
  acento: 'var(--color-produccion)',
  descripcion: '¿Tiene compresión? ¿Cuánta? ¿De qué tipo?',
  info:
    'Suena una batería tocada a mano, con golpes **fuertes y suaves**. A veces pasa por un **compresor**: ¿cuál? ' +
    'Siempre suenan **al mismo volumen**, así que no se gana por «suena más fuerte»: escucha la **diferencia entre lo ' +
    'fuerte y lo suave**. Luego: cuánta compresión, si tiene o no (una sola vez), qué le hicieron (pegada, aplastado, ' +
    'bombea, pegamento), con la P2.5 la compresión en paralelo y, con la P2.6, el **golpe y la cola** (un transient ' +
    'shaper) y, con la P2.9, **cómo lo rompieron** y, con la P2.10, **cómo respira** un sidechain. Subes al acertar **8 de las últimas 10**, con cada ' +
    'respuesta nueva bien **2 veces**. La dificultad hace la compresión más sutil. Mejor con audífonos.',
  pregunta: '¿Tiene compresión?',
  requiere: '14.4',
  // El nivel 5 (compresión en paralelo) es de la P2.5; el 6 (golpe o cola), de la P2.6; el 7 (cómo lo rompieron), de la P2.9;
  // el 8 (cómo respira), de la P2.10.
  requiereNivel: { 5: '14.5', 6: '14.6', 7: '14.9', 8: '14.10' },
  sinTeclado: true,
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Reducción',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES.map((_, i) => i < d), etiquetas: DIFICULTADES }),
  puntosNivel: (nivel) => ({ encendidos: NIVELES.map((_, i) => i < nivel), etiquetas: NIVELES.map((n) => n.nombre) }),
  niveles: NIVELES.length,
  nuevosEnNivel: (nivel) => [NIVELES[nivel - 1]?.nombre].filter(Boolean),
  elementosNuevos: (nivel) => (NIVELES[nivel - 1]?.respuestas ?? []).map((r) => r.id),
  preguntaNivel: (nivel) => nivelDe(nivel).pregunta,
  nombreItem: (id) => NOMBRE[id] ?? id,
  opciones: (nivel) => nivelDe(nivel).respuestas.map((r) => ({ ...r })),
  generar(nivel, ajustes = {}, anterior, contexto = {}) {
    const n = Math.max(1, Math.min(NIVELES.length, nivel))
    const dif = ajusteAbsoluto(ajustes, 'dificultad')
    const fuente = fuenteDe(n, dif)
    const ids = nivelDe(n).respuestas.map((r) => r.id)
    const item = elegirPesado(ids, contexto)
    if (n === 8) {
      const de = (id) => {
        const e = respiraDe(id, dif)
        return loopLlave('house', e ? { efectos: { acordes: [e] }, cambio: COMPAS_HOUSE } : {})
      }
      const v = respiraDe(item, dif)
      const cuanto = v ? ` (−${v.baja} dB, ${Math.round(v.release * 1000)} ms)` : ''
      return { item, sonido: de(item), notas: [], sonidoDe: de, respira: v, explicacion: `**${NOMBRE[item]}**: ${POR_QUE[item]}${cuanto}.` }
    }
    // Una vuelta de un compás.
    const una = (tipo, etiqueta) => loopDinamica(fuente, { etiqueta, ...(efectosDe(tipo, dif, fuente) ? { efectos: efectosDe(tipo, dif, fuente) } : {}) })
    // Dos vueltas: la primera seca y la segunda con `tipo` (o al revés con `alReves`).
    const dos = (tipo, alReves = false) => {
      const efectos = efectosDe(tipo, dif, fuente)
      return loopDinamica(fuente, { vueltas: 2, ...(efectos ? { efectos, cambio: COMPAS_S, ...(alReves ? { alReves: true } : {}) } : {}) })
    }
    let tipo
    let sonido
    let sonidoDe
    if (n === 1) {
      tipo = 'normal'
      sonido = dos('normal', item === 'a')
      sonidoDe = (id) => una(id === item ? 'normal' : 'nada')
    } else if (n === 3) {
      tipo = item === 'si' ? 'normal' : 'nada'
      sonido = loopDinamica(fuente, { vueltas: 2, ...(item === 'si' ? { efectos: efectosDe('normal', dif, fuente) } : {}) })
      sonidoDe = (id) => loopDinamica(fuente, { vueltas: 2, ...(id === 'si' ? { efectos: efectosDe('normal', dif, fuente) } : {}) })
    } else {
      // Niveles 2, 4 y 5: primero seco (la referencia) y luego lo que se pregunta.
      tipo = item
      sonido = dos(item)
      sonidoDe = (id) => dos(id)
    }
    const fino = Boolean(FINOS[tipo])
    const roto = tipo === 'limpio' || Boolean(ROTOS[tipo])
    const v = tipo === 'nada' || fino || roto ? null : ajustesDinamica(tipo, dif, fuente)
    const quien = n === 1 ? `La **${item.toUpperCase()}** tenía el compresor: ` : n === 3 ? (item === 'si' ? '**Sí** tenía compresor: ' : '**No**: ') : `**${NOMBRE[item]}**: `
    const cuanto = v ? ` (−${String(v.reduccion).replace('.', ',')} dB)` : fino ? ` (${FINOS[tipo][1] > 0 ? '+' : '−'}${PORCIENTO[dif - 1]} %)` : ''
    return {
      item,
      sonido,
      notas: [],
      sonidoDe,
      // La curva del compresor que sonó, en la tarjeta de la respuesta.
      // Nivel 7: la curva que lo rompió.
      color: ROTOS[tipo] ? efectoDinamica(tipo, dif, fuente) : null,
      compresor: v ? { umbral: v.umbral, ratio: v.ratio, rodilla: v.rodilla } : null,
      explicacion: `${quien}${POR_QUE[tipo]}${cuanto}.`,
    }
  },
}
