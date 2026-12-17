// Práctica FRECUENCIAS de Oído (Producción 2, se abre con la P2.2; propuesta aprobada:
// https://claude.ai/artifact/724T3ChfD1KW6sncAhjj2P). Suena el sonido normal y luego con UNA banda subida (o cortada):
// ¿cuál fue? Las respuestas van en orden, de graves a agudos, como el eje de un EQ (`bandas: true` → OpcionesBandas en
// pages/Oido.jsx). Nivel = qué bandas entran; Dificultad = cuánto cambia (+12 … +3 dB). Se importa vía oido.js.
import { BANDA, BANDAS, BATERIA, BEAT, CAMBIO_RUIDO, RUIDO, compasDe, rangoBanda } from './frecuencias.js'
import { ajusteAbsoluto, elegirPesado } from './oido.js'

/** Dificultad = cuántos dB cambia la banda. */
const DB = [12, 9, 6, 4, 3]
const DIFICULTADES = DB.map((d) => `± ${d} dB`)

/** Color de una frecuencia: el de su banda con nombre. */
const colorDe = (hz) => (BANDAS.find((b) => hz >= b.desde && hz < b.hasta) ?? BANDAS.at(-1)).color
const textoK = (hz) => (hz >= 1000 ? `${hz / 1000} kHz` : `${hz} Hz`)

/** Una banda de la práctica: { id, label, detalle (Hz), color, centro, q }. */
const conNombre = (id) => {
  const b = BANDA[id]
  return { id, label: b.nombre, detalle: `${rangoBanda(b)} Hz`, color: b.color, centro: b.centro, q: 1.1 }
}
const porOctava = (hz) => ({ id: String(hz), label: textoK(hz), detalle: null, color: colorDe(hz), centro: hz, q: 1.4 })

const TRES = [
  { id: 'grave', label: 'Graves', detalle: 'abajo', color: BANDA.graves.color, centro: 150, q: 0.7 },
  { id: 'medio', label: 'Medios', detalle: 'en medio', color: BANDA.medios.color, centro: 1000, q: 0.7 },
  { id: 'agudo', label: 'Agudos', detalle: 'arriba', color: BANDA.presencia.color, centro: 5000, q: 0.7 },
]
const CON_NOMBRE = ['sub', 'graves', 'barro', 'presencia', 'aire'].map(conNombre)
const CON_DIRECCION = ['graves', 'barro', 'medios', 'presencia', 'aire'].map(conNombre)
const OCTAVAS = [125, 250, 500, 1000, 2000, 4000, 8000].map(porOctava)
const DIEZ = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000].map((hz) => ({ ...porOctava(hz), label: hz === 31.5 ? '31 Hz' : textoK(hz) }))

/**
 * Los 5 niveles: sus bandas, si se pregunta también la dirección (sube o baja) y qué suena (ruido rosa → batería → el
 * beat entero). `nuevos` = lo que hay que acertar 2 veces para aprobarlo.
 */
const NIVELES = [
  { nombre: 'Graves, medios o agudos', bandas: TRES, fuentes: ['ruido'] },
  { nombre: 'Cinco bandas con nombre', bandas: CON_NOMBRE, fuentes: ['ruido', 'bateria'] },
  { nombre: '¿Subió o bajó?', bandas: CON_DIRECCION, direccion: true, fuentes: ['bateria'] },
  { nombre: 'Siete bandas', bandas: OCTAVAS, fuentes: ['beat'] },
  { nombre: 'Diez bandas', bandas: DIEZ, fuentes: ['beat'], nuevos: ['31.5', '63', '16000'] },
]
const nivelDe = (nivel) => NIVELES[Math.max(1, Math.min(NIVELES.length, nivel)) - 1]

/** Los ids de respuesta de un nivel (con dirección: 'barro+' y 'barro-'). */
const idsDe = (n) => (n.direccion ? n.bandas.flatMap((b) => [`${b.id}+`, `${b.id}-`]) : n.bandas.map((b) => b.id))
const bandaDe = (n, id) => n.bandas.find((b) => b.id === id.replace(/[+-]$/, ''))

/** El sonido: la fuente dos veces, la segunda con la banda cambiada (`cambio` = dónde empieza la segunda). */
function sonidoCambio(fuente, banda, db) {
  const efectos = [{ tipo: 'filtro', modo: 'peaking', frecuencia: banda.centro, q: banda.q, realce: db }]
  if (fuente === 'ruido') return { ...RUIDO, efectos, cambio: CAMBIO_RUIDO }
  const f = fuente === 'bateria' ? BATERIA : BEAT
  return { ...f, compases: 2, efectos, cambio: compasDe(f) }
}

export const modoFrecuencias = {
  id: 'frecuencias',
  titulo: 'Frecuencias',
  acento: 'var(--color-produccion)',
  descripcion: 'Suena normal y luego con una banda cambiada: ¿cuál fue?',
  info:
    'Suena un sonido **dos veces**: normal y luego con **una banda** de frecuencias subida. ¿Cuál fue? Las respuestas ' +
    'van de graves a agudos, como en un EQ. Empiezas con graves, medios o agudos sobre ruido rosa; luego entran las ' +
    'bandas con nombre, si **subió o bajó**, y las bandas por octavas sobre un beat. Subes al acertar **8 de las ' +
    'últimas 10**, con cada banda nueva bien **2 veces**. La dificultad hace el cambio más pequeño. Mejor con audífonos.',
  pregunta: '¿Qué banda cambió?',
  requiere: '14.2',
  bandas: true,
  sinTeclado: true,
  dificultad: true,
  claveDificultad: 'dificultad',
  nombreDificultad: 'Cambio',
  puntosDificultad: (d) => ({ encendidos: DIFICULTADES.map((_, i) => i < d), etiquetas: DIFICULTADES }),
  // Puntitos del Nivel: los cinco niveles (los de abajo, encendidos).
  puntosNivel: (nivel) => ({ encendidos: NIVELES.map((_, i) => i < nivel), etiquetas: NIVELES.map((n) => n.nombre) }),
  niveles: NIVELES.length,
  nuevosEnNivel: (nivel) => [NIVELES[nivel - 1]?.nombre].filter(Boolean),
  elementosNuevos: (nivel) => {
    const n = NIVELES[nivel - 1]
    return n ? (n.nuevos ?? idsDe(n)) : []
  },
  nombreItem: (id) => {
    for (const n of NIVELES) {
      const b = bandaDe(n, id)
      if (b && (n.direccion ? /[+-]$/.test(id) : !/[+-]$/.test(id))) {
        const dir = id.endsWith('+') ? ' (subió)' : id.endsWith('-') ? ' (bajó)' : ''
        return `${b.label}${b.detalle?.includes('Hz') && !n.direccion ? ` (${b.detalle})` : ''}${dir}`
      }
    }
    return id
  },
  opciones: (nivel) => {
    const n = nivelDe(nivel)
    return idsDe(n).map((id) => {
      const b = bandaDe(n, id)
      return { id, label: b.label, detalle: b.detalle, color: b.color, banda: b.id, ...(n.direccion ? { dir: id.at(-1) } : {}) }
    })
  },
  generar(nivel, ajustes = {}, anterior, contexto = {}) {
    const n = nivelDe(nivel)
    const db = DB[ajusteAbsoluto(ajustes, 'dificultad') - 1]
    const item = elegirPesado(idsDe(n), { ...contexto, anterior: anterior?.item })
    const fuente = n.fuentes[Math.floor(Math.random() * n.fuentes.length)]
    const cambioDe = (id) => (id.endsWith('-') ? -db : db)
    const banda = bandaDe(n, item)
    const verbo = cambioDe(item) > 0 ? `subió ${db} dB` : `bajó ${db} dB`
    const donde = banda.detalle && !/^(abajo|arriba|en medio)$/.test(banda.detalle) ? ` (${banda.detalle})` : ''
    return {
      item,
      sonido: sonidoCambio(fuente, banda, cambioDe(item)),
      notas: [],
      sonidoDe: (id) => sonidoCambio(fuente, bandaDe(n, id), cambioDe(id)),
      explicacion: `**${banda.label}**${donde} ${verbo}.`,
    }
  },
}
