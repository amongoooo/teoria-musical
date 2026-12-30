// MODOS PARA CINE Y VIDEOJUEGOS (A4.5, propuesta aprobada: https://claude.ai/artifact/D4qHKDLXpFzsm81kh2G8De): la casa se queda en Do y el modo cambia en el siguiente compás.
// Lo usan «El mapa» (R26, paso `mundo`), «La escena» (R27, paso `escena`), los sonidos de la 8.5 y el nivel 13 de Melodía en Oído.
// «Más oscuro» = más notas bajas: es regla nuestra, para calificar algo que se puede contar. Nunca se califica qué emoción es cada modo.
import { ACORDES, COLORES, FILA, RITMO_MODO, notaDo } from './colorModos.js'
import { escala } from './escalas.js'
import { midi, notaDesdeMidi } from './notas.js'

const COMPAS = 16 // semicorcheas
export const BPM_MUNDO = 104

/** De claro a oscuro; el lugar en esta lista es lo oscuro que es. `ac`: la casa y su otro acorde. */
export const MODOS_CINE = [
  ['lidio', 'C', 'D'],
  ['mayor', 'C', 'F'],
  ['mixolidio', 'C', 'B♭'],
  ['dorico', 'Cm', 'F'],
  ['menor', 'Cm', 'A♭'],
  ['frigio', 'Cm', 'D♭'],
].map(([id, ...ac], i) => ({ id, ac, nombre: FILA[i].nombre, esc: FILA[i].esc }))
export const modoDe = (id) => MODOS_CINE.find((m) => m.id === id)
export const oscuro = (id) => MODOS_CINE.findIndex((m) => m.id === id)
export const esMayor = (id) => oscuro(id) < 3

/** El tema del héroe, en dos compases; toca las siete notas, así que cualquier modo se le nota: [semicorchea, cuánto dura, escalón]. */
export const HEROE = [[0, 3, 0], [3, 1, 0], [4, 4, 4], [8, 2, 5], [10, 2, 6], [12, 4, 4], [16, 3, 3], [19, 1, 2], [20, 4, 1], [24, 8, 0]]
/** Tu motivo de la M3.3 (un compás), dos veces. */
export const temaDeMotivo = (idea) => [0, COMPAS].flatMap((de) => idea.map(([p, d, e]) => [de + p, d, e]))

const baja = (n) => n.replace(/\d+$/, (x) => Number(x) - 1)
/**
 * Un compás, en semicorcheas: el bajo quieto en Do, el acorde (el otro, en la primera mitad del segundo compás), su arpegio y el tema.
 * `capa`: el enemigo, bombo y bajo encima de lo mismo. `golpe`: un acorde grande en el primer tiempo.
 */
export function compasMundo({ modo, tema = HEROE, capa = false, golpe = false }, c) {
  const { ac, esc } = modoDe(modo)
  const par = c % 2
  const suena = (p) => ACORDES[ac[par && p < 8 ? 1 : 0]]
  return [
    { nota: 'C2', p: 0, d: 15, velocity: 0.5 },
    ...(par ? [0, 8] : [0]).flatMap((p) => suena(p).map((n) => ({ nota: baja(n), p, d: par ? 7.5 : 15, velocity: 0.36 }))),
    ...[2, 6, 10, 14].map((p, i) => ({ nota: suena(p)[i % 3], p, d: 1.6, velocity: 0.26 })),
    ...[0, 4, 8, 12].map((p) => ({ nota: 'hat', p, d: 1, velocity: 0.3 })),
    ...tema.filter(([p]) => Math.floor(p / COMPAS) === par).map(([p, d, g]) => ({ nota: notaDo(esc, g), p: p % COMPAS, d, velocity: 0.8, inst: 'melodia' })),
    ...(capa ? [0, 4, 8, 12].map((p) => ({ nota: 'kick', p, d: 1, velocity: 0.8 })) : []),
    ...(capa ? [0, 2, 4, 6, 8, 10, 12, 14].map((p) => ({ nota: p === 6 || p === 14 ? 'C3' : 'C2', p, d: 1.3, velocity: 0.62 })) : []),
    ...(golpe ? ['C3', ...suena(8), 'C5'].map((nota) => ({ nota, p: 0, d: 12, velocity: 0.75 })) : []),
    ...(golpe ? [{ nota: 'kick', p: 0, d: 1, velocity: 0.95 }] : []),
  ]
}
/** Lo que empieza en el tiempo `k` (0–3) de un compás, en tiempos. */
const enTiempo = (l, k, bpm) => l.filter((z) => z.p >= 4 * k && z.p < 4 * k + 4).map(({ p, d, ...z }) => ({ ...z, t: (p - 4 * k) / 4, duracion: (d * 15 * 0.95) / bpm }))

/** Para `useMotivo`: `ahora()` se lee al empezar cada compás, así que un cambio espera al siguiente. `alEntrar(que)` avisa lo que entró. */
export function fraseMundo({ bpm = BPM_MUNDO, tema = HEROE, ahora }) {
  let que = null
  const eventos = (_y, k) => {
    if (k % 4 === 0 || !que) que = { ...ahora() }
    return enTiempo(compasMundo({ ...que, tema }, Math.floor(k / 4)), k % 4, bpm)
  }
  return { bpm, compases: [0, 1], eventos, entro: () => que }
}

/**
 * Lo mismo como un sonido: `partes` = [[modo, cuántos compases, { capa, golpe }]].
 * `corte`: la semicorchea en que la segunda parte empieza de golpe, sin esperar al compás.
 */
export function suenaMundo(partes, { etiqueta = 'Escuchar', bpm = BPM_MUNDO, tema = HEROE, corte = null } = {}) {
  let c = 0
  const total = partes.reduce((s, [, n]) => s + n, 0)
  const groove = partes.flatMap(([modo, n, x = {}], i) => {
    const de = corte !== null && i ? corte : c * COMPAS
    const hasta = corte !== null ? (i ? total * COMPAS : corte) : Infinity
    // Al cortar, la segunda parte arranca su tema desde el principio, ahí donde cae.
    const primero = corte !== null && i ? 0 : c
    const l = Array.from({ length: corte !== null && i ? n + 1 : n }, (_, k) =>
      compasMundo({ modo, tema, capa: x.capa, golpe: x.golpe && !k }, primero + k).map(({ p, d, ...z }) => ({ ...z, inicio: de + k * COMPAS + p, duracion: d })),
    ).flat()
    c += n
    return l.filter((z) => z.inicio < hasta).map((z) => ({ ...z, duracion: Math.min(z.duracion, hasta - z.inicio) }))
  })
  return { etiqueta, bpm, compases: 1, tiempos: 4 * total, metro: 4, porTiempo: 4, groove }
}

// ——— El mapa: tres zonas y su modo ———

export const ZONAS = ['Pueblo', 'Bosque', 'Cueva']
/** null si cumple; si no, [zona, título, texto]. Vale cualquier reparto que cumpla. */
export const REGLAS = {
  oscurece: ([a, b, c]) =>
    oscuro(b) <= oscuro(a) ? [1, 'El bosque no oscurece.', 'Dale un modo **más oscuro** que el del pueblo.'] : oscuro(c) <= oscuro(b) ? [2, 'La cueva no oscurece.', 'Dale un modo **más oscuro** que el del bosque.'] : null,
  respira: (l) => {
    const i = l.findIndex(esMayor)
    if (i >= 0) return [i, `${ZONAS[i]} está en mayor.`, 'Las tres van en **menor**: dórico, menor o frigio.']
    return oscuro(l[2]) < Math.min(oscuro(l[0]), oscuro(l[1])) ? null : [2, 'La cueva no se aclara.', 'Tiene que ser la **más clara** de las tres.']
  },
  baja: ([a, b, c]) => {
    if (!esMayor(a)) return [0, 'Pueblo está en menor.', 'Le toca uno **mayor**: lidio, mayor o mixolidio.']
    if (esMayor(b)) return [1, 'Bosque está en mayor.', 'Le toca uno **menor**: dórico, menor o frigio.']
    if (oscuro(c) > oscuro(b)) return null
    return b === 'frigio' ? [1, 'El bosque ya es el más oscuro.', 'Déjale **lugar a la cueva**.'] : [2, 'La cueva no oscurece.', 'Dale un modo **más oscuro** que el del bosque.']
  },
}
export const NOMBRE_MAX = 12
export const MAPA_NUEVO = { modos: ['mayor', 'dorico', 'frigio'], nombres: [...ZONAS] }
/** Lo guardado (localStorage) → { modos, nombres }, o null si no sirve. */
export function limpiarMapa(x) {
  if (!Array.isArray(x?.modos) || x.modos.length !== 3 || !x.modos.every(modoDe)) return null
  return { modos: [...x.modos], nombres: ZONAS.map((z, i) => (typeof x.nombres?.[i] === 'string' && x.nombres[i].trim().slice(0, NOMBRE_MAX)) || z) }
}

// ——— La escena: que un compás empiece en el segundo exacto ———

export const DURA = 12
export const [BPM_MIN, BPM_MAX] = [70, 140]
/** Margen para que cuente como justo, en segundos. Es regla nuestra. */
export const MARGEN = 0.15
export const segundosCompas = (bpm) => 240 / bpm
export const aTempo = (b) => Math.max(BPM_MIN, Math.min(BPM_MAX, Math.round(b)))
/** Hasta qué compás se puede poner el cambio (contando desde 0, y nunca en el primero). */
export const ultimoCompas = (bpm) => Math.min(6, Math.ceil(DURA / segundosCompas(bpm) - 0.01) - 1)
/** Cuánto antes (−) o después (+) del momento cae el cambio, en segundos. */
export const desfase = ({ bpm, en }, t) => en * segundosCompas(bpm) - t
/** null si cae justo y el tempo cumple; si no, qué pasó. `min` y `max`: el tempo que pide la ronda. */
export function fallaEscena({ bpm, en }, { t, min = 0, max = Infinity }) {
  const d = desfase({ bpm, en }, t)
  const justo = Math.abs(d) <= MARGEN + 1e-9
  const tempo = bpm < min ? 'lento' : bpm > max ? 'rapido' : null
  return justo && !tempo ? null : { justo, d, tempo }
}
export const enSegundos = (d) => `${String(Math.round(Math.abs(d) * 10) / 10).replace('.', ',')} s`

/** Para `useMotivo`: la escena entera, con el cambio en el compás `en`. */
export const fraseEscena = ({ bpm, en, va, viene, tema = HEROE }) => ({
  bpm,
  compases: Array.from({ length: Math.ceil(DURA / segundosCompas(bpm)) + 1 }, (_, i) => i),
  eventos: (_y, k) => {
    const c = Math.floor(k / 4)
    return enTiempo(compasMundo({ modo: c < en ? va : viene, tema, capa: c >= en, golpe: c === en }, c), k % 4, bpm)
  },
})

// ——— El nivel 13 de Melodía: ¿A qué modo pasó? ———

export const BPM_PASO = 108
/** Como en la 8.2: el escalón del otro acorde de cada modo, ahora también en la mayor (IV) y la menor (♭VI). */
const TIPO = { mayor: ['major', 3], menor: ['minor', 5], ...Object.fromEntries(Object.entries(COLORES).map(([id, c]) => [id, [c.tonal, c.otro]])) }
/** El escalón `g` de un modo en cualquier casa: enCasa('D4', 'menor', 7) → 'D5'. */
export function enCasa(tonica, id, g) {
  const e = escala(tonica, TIPO[id][0])
  return e[((g % 7) + 7) % 7].replace(/-?\d+$/, (o) => Number(o) + Math.floor(g / 7))
}
/**
 * La misma frase (`gs`, de `fraseModo`) dos veces: dos compases en `de` (mayor o menor) y luego entera en `id`, sin mover la casa.
 * Compañía: los acordes, con bajo, en otra casa, con batería, y la nota del color más corta.
 */
export function sonidoPaso(tonica, de, id, gs, dif) {
  const tercia = (modo, raiz) => [0, 2, 4].map((k) => {
    let m = midi(enCasa(tonica, modo, raiz + k))
    while (m > 60) m -= 12
    return notaDesdeMidi(m)
  })
  let abajo = midi(tonica) - 12
  while (abajo > 47) abajo -= 12
  const compases = [[de, 0], [de, 1], [id, 0], [id, 1], [id, 0]]
  const canta = (modo, desde, l) => l.map((g, i) => ({ nota: enCasa(tonica, modo, g), inicio: desde + RITMO_MODO[i][0], duracion: i === 6 && dif > 4 ? 4 : RITMO_MODO[i][1], velocity: 0.8, inst: 'melodia' }))
  return {
    bpm: BPM_PASO,
    compases: 1,
    tiempos: 4 * compases.length,
    porTiempo: 4,
    groove: compases
      .flatMap(([modo, otro], c) => [
        { nota: tercia(modo, otro ? TIPO[modo][1] : 0), inicio: 16 * c, duracion: 15, velocity: 0.42 },
        ...(dif > 1 ? [[0, 9], [10, 5]].map(([p, d]) => ({ nota: notaDesdeMidi(abajo), inicio: 16 * c + p, duracion: d, velocity: 0.55 })) : []),
        ...(dif > 3 ? [['kick', 0], ['hat', 4], ['kick', 8], ['hat', 12]].map(([nota, p]) => ({ nota, inicio: 16 * c + p, duracion: 1, velocity: 0.35 })) : []),
      ])
      .concat(canta(de, 0, gs.slice(0, 7)), canta(id, 32, gs)),
  }
}
