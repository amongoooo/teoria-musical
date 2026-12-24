// Práctica ESPACIO de Oído («¿Qué espacio es?»; Producción 2, se abre con la P2.7; propuesta aprobada:
// https://claude.ai/artifact/Y6GieAvbQzLjcoffgxkA23). Un loop con reverb: ¿tiene?, ¿cuánto dura?, ¿qué lugar es?…
// Los lugares llevan siempre la misma energía y la mezcla no cambia el volumen (theory/espacios.js, audio/espacio.js): no se
// gana por «suena más fuerte».
//
// Nivel = qué se pregunta: 1 ¿Cuál tiene reverb, A o B? · 2 ¿Cuánto dura? · 3 ¿Qué espacio es? · 4 ¿Dónde está el hueco?
// (pre-delay) · 5 ¿Qué le hicieron a la cola? · 6 ¿Qué eco es? (delay; se abre con la P2.8) · 7 ¿Qué se
// mueve? (chorus, flanger o phaser; con la P2.11)
// Dificultad = Mezcla: cuánta reverb se oye (50 … 10 %).
// Se importa vía oido.js.
import { COMPAS_S } from './dinamica.js'
import { delay, loopEco } from './ecos.js'
import { LUGAR, espacio, loopEspacio } from './espacios.js'
import { loopModula, modula } from './modulacion.js'
import { ajusteAbsoluto, elegirPesado } from './oido.js'

/** Dificultad = cuánta reverb se oye. */
export const MEZCLA = [0.5, 0.35, 0.25, 0.15, 0.1]
const DIFICULTADES = MEZCLA.map((m) => `${Math.round(m * 100)} %`)

/** Los ajustes de la reverb de cada respuesta (`mezcla` la pone la dificultad). */
const FORMAS = {
  a: ['hall', { decay: 1.6, preDelay: 0 }],
  b: ['hall', { decay: 1.6, preDelay: 0 }],
  corta: ['plate', { decay: 0.4, preDelay: 0 }],
  media: ['plate', { decay: 1.4, preDelay: 0 }],
  larga: ['plate', { decay: 4.5, preDelay: 0 }],
  // Los cuatro duran parecido: se reconocen por cómo son, no por cuánto duran.
  sala: ['sala', { decay: 1.1, preDelay: 0 }],
  hall: ['hall', { decay: 1.8, preDelay: 0 }],
  plate: ['plate', { decay: 1.6, preDelay: 0 }],
  spring: ['spring', { decay: 1.8, preDelay: 0 }],
  pegada: ['plate', { decay: 0.7, preDelay: 0 }],
  frente: ['plate', { decay: 0.7, preDelay: 0.055 }],
  eco: ['plate', { decay: 0.7, preDelay: 0.17 }],
  entera: ['hall', { decay: 1.8, preDelay: 0, corteGraves: 20, corteAgudos: 18000 }],
  singraves: ['hall', { decay: 1.8, preDelay: 0, corteGraves: 700, corteAgudos: 18000 }],
  oscura: ['hall', { decay: 1.8, preDelay: 0, corteGraves: 20, corteAgudos: 1200 }],
}

/** Nivel 6 (P2.8): los ecos. El slapback es uno solo; los demás se repiten y van al tempo. */
const ECOS = {
  slapback: delay(0.11, { feedback: 0 }),
  corchea: delay('corchea'),
  puntillo: delay('puntillo'),
  negra: delay('negra'),
}

/** Nivel 7 (P2.11): lo que se mueve, exagerado (se distinguen por cómo barren, no por cuánto). */
const MUEVE = {
  chorus: modula('chorus', { velocidad: 1.1, profundidad: 0.75 }),
  flanger: modula('flanger', { velocidad: 0.25, profundidad: 1 }),
  phaser: modula('phaser', { velocidad: 0.5, profundidad: 1 }),
}

const POR_QUE = {
  nada: 'el acorde se queda quieto de principio a fin',
  chorus: 'suena a varios a la vez, sin barrido',
  flanger: 'barre metálico, como un avión: muchos huecos juntos',
  phaser: 'barre redondo: solo tres huecos que pasean',
  slapback: 'un solo rebote a 110 ms, pegado al sonido',
  corchea: 'un eco cada 2 pasos: dos por tiempo, parejito',
  puntillo: 'un eco cada 3 pasos: cae entre los tiempos y empuja',
  negra: 'un eco cada 4 pasos: contesta justo en el siguiente tiempo',
  corta: 'se apaga en 0,4 s, mucho antes del siguiente golpe',
  media: 'se apaga en 1,4 s, justo cuando llega la siguiente caja',
  larga: 'dura 4,5 s: las colas se enciman y dejan niebla',
  sala: 'rebotes cercanos y una cola corta',
  hall: 'la cola crece despacio, grande y oscura',
  plate: 'contesta de inmediato, densa y brillante',
  spring: 'el «boing» del resorte que va y viene',
  pegada: 'la cola empieza junto con la nota: suena dentro del cuarto',
  frente: '55 ms de hueco: primero la nota limpia y luego el lugar',
  eco: '170 ms de hueco: la cola se despega y suena a eco',
  entera: 'la cola lleva graves y agudos',
  singraves: 'la cola ya no lleva graves: el bombo y el 808 quedan firmes',
  oscura: 'la cola ya no lleva agudos: suena lejos y tapada',
}

const NIVELES = [
  {
    nombre: '¿Cuál tiene reverb?',
    fuentes: ['caja', 'melodia', 'bateria'],
    respuestas: [
      { id: 'a', label: 'A', detalle: 'la primera' },
      { id: 'b', label: 'B', detalle: 'la segunda' },
    ],
  },
  {
    nombre: '¿Cuánto dura la cola?',
    fuentes: ['caja'],
    respuestas: [
      { id: 'corta', label: 'Corta' },
      { id: 'media', label: 'Media' },
      { id: 'larga', label: 'Larga' },
    ],
  },
  {
    nombre: '¿Qué espacio es?',
    fuentes: ['caja', 'melodia'],
    respuestas: [
      { id: 'sala', label: 'Sala', detalle: 'cercana' },
      { id: 'hall', label: 'Hall', detalle: 'enorme' },
      { id: 'plate', label: 'Plate', detalle: 'brillante' },
      { id: 'spring', label: 'Spring', detalle: '«boing»' },
    ],
  },
  {
    nombre: '¿Dónde está el hueco?',
    fuentes: ['melodia'],
    respuestas: [
      { id: 'pegada', label: 'Pegada', detalle: 'sin hueco' },
      { id: 'frente', label: 'Al frente', detalle: 'un huequito' },
      { id: 'eco', label: 'Se oye como eco', detalle: 'mucho hueco' },
    ],
  },
  {
    nombre: '¿Qué le hicieron a la cola?',
    fuentes: ['beat'],
    respuestas: [
      { id: 'entera', label: 'Nada', detalle: 'entera' },
      { id: 'singraves', label: 'Sin graves', detalle: 'limpia abajo' },
      { id: 'oscura', label: 'Oscura', detalle: 'sin agudos' },
    ],
  },
  {
    nombre: '¿Qué eco es?',
    fuentes: ['pulso', 'melodia'],
    respuestas: [
      { id: 'slapback', label: 'Slapback', detalle: 'uno, pegado' },
      { id: 'corchea', label: 'Corchea', detalle: 'cada 2 pasos' },
      { id: 'puntillo', label: 'Con puntillo', detalle: 'cada 3 pasos' },
      { id: 'negra', label: 'Negra', detalle: 'cada 4 pasos' },
    ],
  },
  {
    nombre: '¿Qué se mueve?',
    fuentes: ['pad'],
    respuestas: [
      { id: 'nada', label: 'Nada', detalle: 'quieto' },
      { id: 'chorus', label: 'Chorus', detalle: 'varios a la vez' },
      { id: 'flanger', label: 'Flanger', detalle: 'un avión' },
      { id: 'phaser', label: 'Phaser', detalle: 'huecos que pasean' },
    ],
  },
]
/**
 * Nivel 5: los graves de la cola suben el volumen del beat entero. Estos dB (medidos con Tone.Offline, por dificultad)
 * dejan las tres respuestas igual de fuertes que el beat seco (±0,3 dB).
 */
const CON_GRAVES = [-4.3, -3.4, -2.5, -1.6, -1.1]
const IGUALAR = { entera: CON_GRAVES, oscura: CON_GRAVES, singraves: [2.8, 0.9, 0.3, 0, 0] }

const nivelDe = (nivel) => NIVELES[Math.max(1, Math.min(NIVELES.length, nivel)) - 1]
const NOMBRE = Object.fromEntries(NIVELES.flatMap((n) => n.respuestas.map((r) => [r.id, r.label])))

/** El efecto de una respuesta con esta dificultad. */
export const efectoEspacio = (item, dif) => {
  const [lugar, v] = FORMAS[item]
  return espacio(lugar, { corteGraves: 150, ...v, mezcla: MEZCLA[dif - 1] })
}

/** El delay de una respuesta del nivel 6 con esta dificultad. */
export const efectoEco = (item, dif) => ({ ...ECOS[item], mezcla: MEZCLA[dif - 1] })

/** Lo que se mueve en una respuesta del nivel 7 (null = nada). */
export const efectoModula = (item, dif) => (MUEVE[item] ? { ...MUEVE[item], mezcla: MEZCLA[dif - 1] } : null)

/** La cadena de una respuesta: la reverb y, en el nivel 5, la ganancia que iguala el volumen. */
export const cadenaEspacio = (item, dif) => {
  const db = IGUALAR[item]?.[dif - 1]
  return [efectoEspacio(item, dif), ...(db ? [{ tipo: 'ganancia', ganancia: db }] : [])]
}

export const modoEspacio = {
  id: 'espacio',
  titulo: 'Espacio',
  acento: 'var(--color-produccion)',
  descripcion: '¿Tiene reverb? ¿Cuánto dura? ¿Qué lugar es?',
  info:
    'Suena una caja, una melodía o un beat con **reverb**. Escucha lo que queda **después** de cada golpe. Primero, cuál la ' +
    'tiene; luego cuánto dura la cola, qué **espacio** es (sala, hall, plate o spring), dónde está el **pre-delay** y qué le ' +
    'quitaron a la cola. Con la P2.8, qué **eco** suena, y con la P2.11, **qué se mueve**. Subes al acertar **8 de las últimas 10**, con cada respuesta nueva bien **2 veces**. La dificultad ' +
    'pone **menos efecto**. Mejor con audífonos.',
  pregunta: '¿Qué espacio es?',
  requiere: '14.7',
  // El nivel 6 (los ecos) es de la P2.8; el 7 (lo que se mueve), de la P2.11.
  requiereNivel: { 6: '14.8', 7: '14.11' },
  sinTeclado: true,
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Mezcla',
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
    const { respuestas, fuentes } = nivelDe(n)
    const item = elegirPesado(respuestas.map((r) => r.id), contexto)
    const fuente = fuentes[Math.floor(Math.random() * fuentes.length)]
    if (n === 6) {
      // Solo la caja (o la melodía) pasa por el delay: el pulso se queda seco.
      const canal = fuente === 'pulso' ? 'caja' : 'melodia'
      const sonidoDe = (id) => loopEco(fuente, { efectos: { [canal]: [efectoEco(id, dif)] } })
      return { item, sonido: sonidoDe(item), notas: [], sonidoDe, ecos: efectoEco(item, dif), explicacion: `**${NOMBRE[item]}**: ${POR_QUE[item]}.` }
    }
    if (n === 7) {
      const sonidoDe = (id) => loopModula('pad', { efecto: efectoModula(id, dif) })
      return { item, sonido: sonidoDe(item), notas: [], sonidoDe, modula: efectoModula(item, dif), explicacion: `**${NOMBRE[item]}**: ${POR_QUE[item]}.` }
    }
    const efecto = efectoEspacio(item, dif)
    let sonido
    let sonidoDe
    if (n === 1) {
      // Una vuelta con reverb y otra sin.
      sonido = loopEspacio(fuente, { efectos: [efecto], cambio: COMPAS_S, ...(item === 'a' ? { alReves: true } : {}) })
      sonidoDe = (id) => loopEspacio(fuente, { vueltas: 1, ...(id === item ? { efectos: [efecto] } : {}) })
    } else {
      // Con el hueco y con la cola del beat, primero seco (la referencia).
      const seco = n >= 4
      sonidoDe = (id) => loopEspacio(fuente, { vueltas: n === 5 ? 3 : 2, efectos: cadenaEspacio(id, dif), ...(seco ? { cambio: COMPAS_S } : {}) })
      sonido = sonidoDe(item)
    }
    return {
      item,
      sonido,
      notas: [],
      sonidoDe,
      // La reverb que sonó, dibujada en la tarjeta de la respuesta.
      espacio: { lugar: efecto.lugar, decay: efecto.decay, preDelay: efecto.preDelay },
      explicacion:
        n === 1
          ? `La **${item.toUpperCase()}** tenía reverb: después de cada golpe queda una cola (${LUGAR.hall.nombre.toLowerCase()}, ${DIFICULTADES[dif - 1]}).`
          : `**${NOMBRE[item]}**: ${POR_QUE[item]}.`,
    }
  },
}
