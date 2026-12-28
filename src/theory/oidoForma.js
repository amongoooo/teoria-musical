// Práctica FORMA de Oído (Producción 5, se abre con la P5.1; propuesta aprobada: https://claude.ai/artifact/4soQ8FKdcUq5dB8msMxhL9).
// Suena un pedazo de canción (theory/partes.js) y se pregunta por sus partes.
//
// Nivel = qué se pregunta: 1 ¿Volvió o es nueva? · 2 ¿Qué parte entró? · 3 ¿Cuánto duró? · 4 ¿Cuál es su mapa?
// Dificultad = Contraste: qué tan parecidas suenan las partes (CONTRASTE de theory/partes.js). Al final, solo cambian la melodía y los acordes.
// Se importa vía oido.js.
import { NOMBRE } from './forma.js'
import { ajusteAbsoluto, elegirPesado } from './oido.js'
import { CONTRASTE, tramo } from './partes.js'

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

const NIVELES = [
  { nombre: '¿La última volvió o es nueva?', respuestas: VUELVE },
  { nombre: '¿Qué parte entró?', respuestas: ENTRO },
  { nombre: '¿Cuánto duró la de en medio?', respuestas: DURO },
  { nombre: '¿Cuál es su mapa?', respuestas: CUAL_MAPA },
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

/** Lo que suena: { item → mapa en compases } y su porqué. Los contextos se escogen una vez, para que comparar respuestas sea justo. */
function pregunta(nivel) {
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
    'Suena un pedazo de canción. Primero, si la última parte **ya la habías oído**; luego **cuál entró**, **cuántos compases** duró y, al final, ' +
    '**qué mapa** tiene toda la canción. La rueda **Contraste** hace que las partes se parezcan más: al final solo cambian la melodía y los acordes.',
  pregunta: '¿Volvió o es nueva?',
  requiere: '10.1',
  sinTeclado: true,
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Contraste',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES.map((_, i) => i < d), etiquetas: DIFICULTADES }),
  puntosNivel: (nivel) => ({ encendidos: NIVELES.map((_, i) => i < nivel), etiquetas: NIVELES.map((n) => n.nombre) }),
  niveles: NIVELES.length,
  nuevosEnNivel: (nivel) => [NIVELES[nivel - 1]?.nombre].filter(Boolean),
  elementosNuevos: (nivel) => (NIVELES[nivel - 1]?.respuestas ?? []).map((r) => r.id),
  preguntaNivel: (nivel) => nivelDe(nivel).nombre,
  nombreItem: (id) => ITEM[id] ?? id,
  opciones: (nivel) => nivelDe(nivel).respuestas.map((r) => ({ ...r })),
  generar(nivel, ajustes = {}, anterior, contexto = {}) {
    const n = Math.max(1, Math.min(NIVELES.length, nivel))
    const dif = Math.min(CONTRASTE.length, ajusteAbsoluto(ajustes, 'dificultad'))
    const item = elegirPesado(nivelDe(n).respuestas.map((r) => r.id), contexto)
    const { mapaDe, porque } = pregunta(n)
    const sonidoDe = (id) => {
      const { mapa, ...resto } = mapaDe(id)
      return tramo(mapa, { ...resto, dif })
    }
    return { item, sonido: sonidoDe(item), notas: [], sonidoDe, mezcla: { silueta: mapaDe(item).mapa }, explicacion: porque(item) }
  },
}
