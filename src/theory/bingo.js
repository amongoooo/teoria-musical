// BINGO DEL AÑO (#/bingo; propuesta: https://claude.ai/artifact/VCxBqx2W8MFyckZ18ZGDVd, elegida la tarjeta «Terminar
// beats»: «prefiero lo de solo beats y no todo»). Cuentas puras: la tarjeta, las líneas, la melodía y la copia en texto.
// Una casilla = { a: área (o 'neutro'), c: lo que dice, q: qué es, n: cuántas veces, v: cuántas van, f: fecha en que se
// cumplió o null, s?: 'jarron' = se cuenta sola con Tu jarrón }. Se guardan 24; el centro (12) es gratis y no se guarda.

export const PRIMER_ANIO = 2027
export const CENTRO = 12
export const LARGO = { c: 18, q: 120, n: 99 }

const AREA = { P: 'produccion', M: 'melodia', R: 'ritmo', A: 'armonia', T: 'neutro' }
const LETRA = Object.fromEntries(Object.entries(AREA).map(([k, v]) => [v, k]))
export const NOMBRE_AREA = { produccion: 'Producción', melodia: 'Melodía', ritmo: 'Ritmo', armonia: 'Armonía', neutro: 'Compartir' }

const leer = (t) =>
  t
    .trim()
    .split('\n')
    .map((l) => {
      const [a, c, q, n, s] = l.trim().split('|')
      return { a: AREA[a], c, q, n: Number(n) || 1, ...(s && { s }) }
    })

/** La tarjeta con la que empieza cada año (24 casillas). */
export const TARJETA = leer(`
  P|24 beats|Termina 24 beats, dos por mes.|24|jarron
  P|3 rescates|Termina tres proyectos que dejaste a medias.|3
  R|Un jersey club|Haz un jersey club con su bombo de cinco golpes.
  P|7 días, 7 beats|Haz un beat diario durante una semana.|7
  A|Triste en mayor|Haz un beat que suene triste en una tonalidad mayor.
  P|Solo 5 pistas|Haz un beat completo con cinco pistas.
  P|Sample del celular|Graba un sonido de tu casa y haz un beat con él.
  M|Sin acordes|Haz un beat solo con bajo, batería y melodía.
  P|Tu 808|Diseña un 808 desde cero y úsalo en tres beats.|3
  R|Un house|Haz un house de más de cuatro minutos.
  P|Con referencia|Mezcla un beat al lado de una canción que admires.
  P|En el coche|Prueba una mezcla en el coche, los audífonos y el celular.|3
  A|Voces cortas|Haz un beat en el que los acordes casi no se muevan.
  P|10 presets|Guarda diez sonidos hechos por ti.|10
  T|Con cantante|Dale un beat a alguien que cante o rapee.
  P|De 3 minutos|Lleva un loop a una canción de tres minutos.
  P|Quita 3 capas|Toma un beat lleno, quítale tres capas y déjalo mejor.
  R|Un dembow|Haz un dembow dominicano a su tempo.
  P|Remix|Haz el remix de una canción de otra persona.
  P|Sin plugins|Haz un beat solo con lo que trae FL Studio.
  P|Transición|Haz una transición sin samples ya hechos.
  R|Otro compás|Haz un beat en 3/4 o en 6/8.
  P|Tu plantilla|Arma tu plantilla de FL y úsala en cinco beats.|5
  T|Beat tape|Junta ocho beats y ponles portada.|8`)

/** Más ideas para cambiar casillas: también solo de beats. */
const OTRAS = leer(`
  P|Beat en 1 hora|Haz un beat completo en una hora, con reloj.
  P|Rehaz uno viejo|Vuelve a hacer un beat de otro año y ponlos lado a lado.
  P|Sonidos tuyos|Haz un beat en el que tú diseñaste todos los sonidos.
  P|En una semana|Lleva un beat de cero a terminado en siete días.
  P|Beat publicado|Sube un beat tuyo para que cualquiera lo oiga.
  R|5 géneros nuevos|Haz un beat en cinco géneros que nunca has hecho.|5
  R|Sin cuantizar|Toca con los dedos la batería entera de un beat y déjala así.
  R|Sin 808|Haz un trap o un reggaetón que pegue sin 808.
  R|Un boom bap|Haz un boom bap con una batería que tú cortaste.
  M|Melodía primero|Empieza un beat por la melodía y ponle los acordes después.
  M|Hook pegado|Haz un beat con una melodía que alguien tararee al día siguiente.
  A|Otros acordes|Haz un beat sin usar I–V–vi–IV.
  A|Un prestado|Usa un acorde prestado en un beat.
  A|Solo 2 acordes|Haz que un beat entero se sostenga con dos acordes.
  T|Entre dos|Termina un beat con otra persona.
  T|Pide opinión|Pídele una crítica sincera de un beat a tres personas.|3`)

/** Las ideas que no están en la tarjeta. */
export const ideasPara = (celdas) => [...TARJETA, ...OTRAS].filter((x) => !celdas.some((c) => c.c === x.c))

const esFecha = (f) => /^\d{4}-\d{2}-\d{2}$/.test(f)
const limpio = (t, largo) => String(t ?? '').replace(/[\s|]+/g, ' ').trim().slice(0, largo)
const entero = (x, a, b) => Math.min(b, Math.max(a, Math.round(Number(x)) || a))

/** Una casilla buena, o null. Lo cumplido siempre tiene fecha, y lo que tiene fecha está cumplido. */
export function limpiarCelda(x) {
  const c = limpio(x?.c, LARGO.c)
  if (!c) return null
  const n = entero(x.n, 1, LARGO.n)
  const f = esFecha(x.f) ? x.f : null
  const auto = x.s === 'jarron'
  return { a: NOMBRE_AREA[x.a] ? x.a : 'produccion', c, q: limpio(x.q, LARGO.q), n, v: auto ? 0 : f ? n : entero(x.v, 0, n - 1), f: auto ? null : f, ...(auto && { s: 'jarron' }) }
}
export const nueva = (x) => limpiarCelda({ ...x, v: 0, f: null })
export const tarjetaNueva = () => TARJETA.map(nueva)
export function limpiarTarjeta(l) {
  if (!Array.isArray(l) || l.length !== 24) return null
  const r = l.map(limpiarCelda)
  return r.every(Boolean) ? r : null
}

/** Las 25 casillas que se ven: con el centro y con lo que cuenta Tu jarrón (los beats de ese año). */
export function ver(celdas, anio, beats) {
  const suyos = beats.filter((b) => b.f.startsWith(`${anio}-`))
  const l = celdas.map((x) => (x.s === 'jarron' ? { ...x, v: Math.min(x.n, suyos.length), f: suyos[x.n - 1]?.f ?? null } : x))
  return [...l.slice(0, CENTRO), { a: 'neutro', c: String(anio), q: 'El centro es gratis: ya empezaste.', n: 1, v: 1, f: `${anio}-01-01`, libre: true }, ...l.slice(CENTRO)]
}
/** El lugar en lo guardado de la casilla i (0–24) que se ve. */
export const lugar = (i) => (i > CENTRO ? i - 1 : i)

/** Uno más (o uno menos) en una casilla; al llegar a `n` queda cumplida con la fecha de hoy. */
export const sumar = (x, d, hoy) => {
  const v = Math.min(x.n, Math.max(0, x.v + d))
  return { ...x, v, f: v >= x.n ? (x.f ?? hoy) : null }
}

const CINCO = [0, 1, 2, 3, 4]
/** Las 12 líneas: 5 filas, 5 columnas y 2 diagonales. */
export const LINEAS = [...CINCO.map((r) => CINCO.map((k) => r * 5 + k)), ...CINCO.map((c) => CINCO.map((k) => k * 5 + c)), CINCO.map((k) => k * 6), CINCO.map((k) => (k + 1) * 4)]
/** Qué líneas (su número) están completas. */
export const lineasDe = (vistas) => LINEAS.map((l, i) => (l.every((c) => vistas[c].f) ? i : -1)).filter((i) => i >= 0)
export const textoBingos = (n) => (n === 1 ? '1 bingo' : `${n} bingos`)

// ——— La melodía: una nota por casilla y un compás por fila; una fila completa suma su acorde ———
const MELODIA = 'E4 G4 A4 G4 E4 C5 A4 G4 A4 E4 A4 C5 D5 C5 A4 B4 D5 E5 D5 B4 E5 D5 C5 G4 C5'.split(' ')
const CAE = [0, 1, 1.5, 2, 3]
const FILAS = [
  ['C2', ['C3', 'E3', 'G3']],
  ['A1', ['A2', 'C3', 'E3']],
  ['F2', ['F2', 'A2', 'C3']],
  ['G2', ['G2', 'B2', 'D3']],
  ['C2', ['C3', 'E3', 'G3']],
]
const NEGRA = 0.52

/** Eventos para `programar`: los de la melodía llevan `i` (su casilla), para encenderla. */
export function eventosMelodia(vistas) {
  return FILAS.flatMap(([bajo, acorde], r) => {
    const t = r * 4 * NEGRA
    const notas = CINCO.map((k) => r * 5 + k)
    return [
      { t, nota: bajo, duracion: 3.6 * NEGRA, velocidad: 0.45 },
      ...(notas.every((i) => vistas[i].f) ? [{ t, nota: acorde, duracion: 3.7 * NEGRA, velocidad: 0.35 }] : []),
      ...notas.filter((i) => vistas[i].f).map((i) => ({ t: t + CAE[i % 5] * NEGRA, nota: MELODIA[i], duracion: 0.8, velocidad: 0.85, i })),
    ]
  })
}
/** Al cumplir la casilla i: su nota y, si hizo línea, las cinco de esa línea. */
export const eventosPremio = (i, linea) => [
  { t: 0, nota: MELODIA[i], duracion: 0.8, velocidad: 0.85, i },
  ...(linea === undefined ? [] : LINEAS[linea].map((c, k) => ({ t: 0.5 + k * 0.14, nota: MELODIA[c], duracion: 0.9, velocidad: 0.85, i: c }))),
]

// ——— La copia en texto: «Bingo 2027» y una línea por casilla ———
export const textoTarjeta = (celdas, anio) =>
  [`Bingo ${anio}`, ...celdas.map((x) => [x.c, x.q, LETRA[x.a], x.s === 'jarron' ? `${x.n} de Tu jarrón` : `${x.v}/${x.n}`, ...(x.f && !x.s ? [x.f] : [])].join(' | '))].join('\n')

/** Lee una copia pegada: { anio, celdas } o null si no está completa. */
export function leerTarjeta(texto) {
  const l = texto.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)
  const k = l.findIndex((x) => /^Bingo \d{4}$/.test(x))
  if (k < 0 || l.length !== k + 25) return null
  const celdas = limpiarTarjeta(
    l.slice(k + 1).map((x) => {
      const [c, q, a, van = '', f] = x.split('|').map((y) => y.trim())
      const auto = van.match(/^(\d+) de Tu jarrón$/)
      const cuenta = van.match(/^(\d+)\/(\d+)$/)
      if (!auto && !cuenta) return null
      return { c, q, a: AREA[a], ...(auto ? { n: auto[1], s: 'jarron' } : { v: cuenta[1], n: cuenta[2], f }) }
    }),
  )
  return celdas && { anio: Number(l[k].slice(6)), celdas }
}
