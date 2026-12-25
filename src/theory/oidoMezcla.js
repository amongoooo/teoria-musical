// Práctica MEZCLA de Oído (Producción 4, se abre con la P4.1; propuesta aprobada: https://claude.ai/artifact/RVqWqnVci1yVYwmpNCeJi7).
// Un compás del beat en su sitio y otro con un solo sonido movido (theory/mezcla.js → `loopMezcla` con `despues`).
//
// Nivel = qué se pregunta: 1 ¿Quién cambió? (tres sonidos) · 2 ¿Quién, y hacia dónde? (los seis, se acercó o se alejó) ·
// 3 ¿De qué lado? · 4 ¿Qué tan al lado? (cinco lugares; los dos últimos, con la melodía)
// Dificultad = Cambio: cuántos dB se mueve; en los niveles de lados, qué tan lejos del centro.
// Se importa vía oido.js.
import { EN_ESCENA, RANGO_DB, enSitio, loopMezcla, textoLado } from './mezcla.js'
import { ajusteAbsoluto, elegirPesado } from './oido.js'

/** Dificultad = cuántos dB se acerca o se aleja. */
export const CAMBIO = [9, 6, 4.5, 3, 2]
/** … y qué tan lejos del centro queda (niveles 3 y 4). */
const LADO = [1, 0.75, 0.5, 0.35, 0.25]
const LADO_5 = [1, 0.85, 0.7, 0.55, 0.45]
const DIFICULTADES = CAMBIO.map((d) => `${String(d).replace('.', ',')} dB`)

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
]

const nivelDe = (nivel) => NIVELES[Math.max(1, Math.min(NIVELES.length, nivel)) - 1]
const quienMovio = (id, dir) => `${EN_ESCENA[id].el} se ${dir > 0 ? 'acerc' : 'alej'}${EN_ESCENA[id].son ? 'aron' : 'ó'}`
const NOMBRE = {
  ...Object.fromEntries(TODOS.flatMap((id) => [[id, EN_ESCENA[id].nombre], [`${id}+`, `${EN_ESCENA[id].nombre}: más cerca`], [`${id}-`, `${EN_ESCENA[id].nombre}: más lejos`]])),
  ...Object.fromEntries([...LUGARES, ...LUGARES_5].map((l) => [l.id, l.detalle ? `${l.label}, ${l.detalle}` : l.label])),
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

export const modoMezcla = {
  id: 'mezcla',
  titulo: 'Mezcla',
  acento: 'var(--color-produccion)',
  descripcion: '¿Quién se movió? ¿De qué lado?',
  info:
    'Suena un compás normal y luego otro con **un solo sonido movido**. Primero, quién cambió; luego hacia dónde, y al final **de qué ' +
    'lado** quedó la melodía. Subes al acertar **8 de las últimas 10**, con cada respuesta nueva bien **2 veces**. La dificultad lo ' +
    'mueve **menos**. Para los niveles 3 y 4, usa **audífonos**.',
  pregunta: '¿Quién cambió?',
  requiere: '15.1',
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
