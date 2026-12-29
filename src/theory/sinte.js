// EL SINTETIZADOR (#/sintetizador; se abre con la P3.4; propuesta aprobada: https://claude.ai/artifact/WrjTkn3GrXFWRQbd9CvZwR):
// un sonido = hasta tres ondas (P3.1, P3.2), un filtro (P3.3) y una envolvente (P3.4). Sin navegador. Crece con las lecciones que
// siguen: la envolvente del filtro (P3.5; `mueve`, theory/mueve.js), el LFO (P3.6; `lfo`, theory/lfo.js) y las wavetables (P3.7;
// theory/tabla.js; propuesta aprobada: https://claude.ai/artifact/XK2fZndUGUpEKwv4dDHFYt) y la FM (P3.8; theory/parejas.js;
// https://claude.ai/artifact/8GKRgtLKisXzKvhjtwG8ZD) y el toque (P3.9; theory/ocho.js; https://claude.ai/artifact/37WcT2QhGUFD1gUPwGvUbA)…
//
// Un sonido: { id, nombre, capas: [{ forma, octava, nivel, voces, sep, lado, tabla, pos, fm }] × 3 (nivel 0 = apagada; `lado` 0–1 = cuánto se abren sus voces; `tabla` = el nombre
// de una de TABLAS, o null = una onda con esa `forma`; `pos` 0–1; `fm` = { r, cant }, una pareja, o null), filtro: { tipo, corte, reso, sigue,
// pend }, env: { a, d, s, r }, mueve: { a, d, s, r, cant } (cant 0 = el filtro no se mueve),
// pasa: { a, d, s, r, cant } (la envolvente que pasa las hojas; cant −1…1 de la tabla),
// fm: { a, d, s, r, cant } (la que mueve la cantidad de todas las parejas; cant −1…1),
// toque: { semis, t, sucio, glide, dedo } (golpe, lo que tarda, suciedad, glide y cuánto obedece a la altura del dedo; en 0 no hacen nada. La cola es el decay de `env`),
// lfo: { forma, hz, filtro, altura, volumen, tabla, entra, aTempo, porNota } (las cuatro cantidades en 0 = no mueve nada), macro y espacio (P3.13; theory/macro.js), frase: 'melodia' | 'acordes' | 'motivo' (el tuyo, M3.3; sin él, la melodía), octava }
import { BPM_MOTIVO, COMPAS, VECES, puesta } from './motivo.js'
import { enTono } from './sobreAcorde.js'
import { CUANTAS } from './capas.js'
import { RANGO_ENV } from './envolvente.js'
import { RANGO_CORTE, TIPOS_FILTRO } from './filtro.js'
import { ENTRA_MAX, FORMAS_LFO, RANGO_HZ, prendido } from './lfo.js'
import { SECO, SIN_MACRO, TIEMPO_SINTE, limpiarEspacio, limpiarMacro } from './macro.js'
import { RANGO_CANT } from './mueve.js'
import { RANGO_808 } from './ocho.js'
import { FORMAS_ONDA, dibujoOnda, parcialesDe, rmsDe } from './ondas.js'
import { TABLAS, parcialesEn } from './hojas.js'
import { PROPORCIONES_SINTE, alturaFm, barrasFm, energiaFm } from './parejas.js'
import { alturaTabla } from './tabla.js'

export const APAGADA = 0.02
export const SEPARA_MAX = 60
export const OCTAVAS_CAPA = [-2, -1, 0, 1, 2]
/** La octava de la primera tecla (Do). */
export const OCTAVAS = [1, 5]
export const MAX_MIOS = 12
/** Las voces de una tabla o de una pareja: cada una lleva varios osciladores, y más ahogan a un celular. */
export const VOCES_POCAS = CUANTAS.filter((n) => n <= 3)
/** Dónde está cada forma en la tabla Básica: al pasar de «Una onda» a «Tabla», suena igual. */
export const POS_FORMA = Object.fromEntries(TABLAS.basica[1].map((f, i, l) => [f, i / (l.length - 1)]))

const capa = (forma, octava = 0, nivel = 1, voces = 1, sep = 12, lado = 0) => ({ forma, octava, nivel, voces, sep, lado, tabla: null, pos: 0, fm: null })
const deTabla = (tabla, pos = 0, octava = 0, nivel = 1, voces = 1, sep = 12, lado = 0) => ({ ...capa('seno', octava, nivel, voces, sep, lado), tabla, pos })
const pareja = (r, cant, octava = 0, nivel = 1) => ({ ...capa('seno', octava, nivel), fm: { r, cant } })
const tres = (lista) => [0, 1, 2].map((i) => lista[i] ?? capa('seno', 0, 0))
/** La envolvente del filtro de un sonido que aún no la usa: lista para un pluck, con la cantidad en cero. */
const QUIETA = [0.005, 0.35, 0, 0.3, 0]
/** Y la que pasa las hojas. */
const SIN_PASAR = [0.002, 0.5, 0, 0.3, 0]
/** Y la que mueve la cantidad de la FM. */
const SIN_BRILLO = [0.002, 0.6, 0, 0.3, 0]
/** Sin golpe, limpio, sin glide y sin dedo: [semitonos, lo que tarda en caer, suciedad, glide, dedo]. */
const SIN_TOQUE = [0, 0.06, 0, 0, 0]
export { TIEMPO_SINTE }
const SIN_LFO = { forma: 'seno', hz: 2 / TIEMPO_SINTE, filtro: 0, altura: 0, volumen: 0, tabla: 0, entra: 0, aTempo: true, porNota: true }
const partes = ([a, d, s, r, cant]) => ({ a, d, s, r, cant })
const crear = (id, nombre, capas, filtro, [a, d, s, r], frase, octava, mueve = QUIETA, lfo = {}, pasa = SIN_PASAR, fm = SIN_BRILLO, [semis, t, sucio, glide, dedo = 0] = SIN_TOQUE) => ({
  id,
  nombre,
  capas: tres(capas),
  filtro: { tipo: 'bajos', corte: 12000, reso: 0, sigue: 0, pend: 12, ...filtro },
  env: { a, d, s, r },
  mueve: partes(mueve),
  pasa: partes(pasa),
  fm: partes(fm),
  toque: { semis, t, sucio, glide, dedo },
  lfo: { ...SIN_LFO, ...lfo },
  macro: SIN_MACRO,
  espacio: SECO,
  frase,
  octava,
})

/** Un 808: un seno, su cola y su toque. */
const ocho = (id, nombre, cola, toque) => crear(id, nombre, [capa('seno')], {}, [0.002, cola, 0, 0.05], 'melodia', 2, QUIETA, {}, SIN_PASAR, SIN_BRILLO, toque)

/** Los sonidos con los que se empieza. */
export const SONIDOS = [
  crear('pluck', 'Pluck', [capa('sierra')], { corte: 3600, reso: 0.2, sigue: 0.5 }, [0.001, 0.32, 0, 0.25], 'melodia', 4),
  crear('bajo', 'Bajo', [capa('sierra'), capa('seno', -1, 0.8)], { corte: 520, reso: 0.15, pend: 24 }, [0.003, 0.5, 0.55, 0.06], 'melodia', 2),
  crear('organo', 'Órgano', [capa('seno'), capa('seno', 1, 0.7), capa('triangulo', 2, 0.35)], { corte: 9000 }, [0.005, 0.05, 1, 0.05], 'acordes', 3),
  crear('pad', 'Pad', [capa('sierra', 0, 1, 5, 24)], { corte: 1500, reso: 0.05 }, [0.9, 1, 0.8, 2], 'acordes', 3),
  crear('lead', 'Lead', [capa('sierra', 0, 1, 3, 16), capa('cuadrada', 0, 0.5)], { corte: 6500, reso: 0.15 }, [0.015, 0.4, 0.7, 0.25], 'melodia', 4),
  crear('wow', 'Wow', [capa('sierra')], { corte: 260, reso: 0.5, sigue: 0.5, pend: 24 }, [0.004, 0.5, 0.8, 0.12], 'melodia', 2, [0.09, 0.5, 0.08, 0.2, 4]),
  crear('amanecer', 'Amanecer', [capa('sierra', 0, 1, 2, 18)], { corte: 280, reso: 0.15, pend: 24 }, [0.25, 0.8, 0.9, 1.2], 'acordes', 3, [1.1, 1.5, 0.8, 1.5, 3.6]),
  crear('wobble', 'Wobble', [capa('sierra'), capa('cuadrada', -1, 0.6)], { corte: 180, reso: 0.4, pend: 24 }, [0.004, 0.4, 0.95, 0.1], 'melodia', 2, QUIETA, { filtro: 4.2 }),
  crear('canta', 'Canta', [capa('sierra', 0, 0.8), capa('cuadrada', 0, 0.3)], { corte: 2400, reso: 0.1, sigue: 0.5 }, [0.04, 0.4, 0.85, 0.3], 'melodia', 4, QUIETA, { hz: 5.4, altura: 0.35, entra: 0.7, aTempo: false }),
  crear('cristal', 'Cristal', [deTabla('escalera', 0.05)], {}, [0.002, 1.1, 0, 0.7], 'melodia', 4, QUIETA, {}, [0.002, 0.6, 0, 0.4, 0.85]),
  crear('habla', 'Habla', [deTabla('voz')], {}, [0.01, 0.4, 0.95, 0.12], 'melodia', 2, QUIETA, { hz: 1 / TIEMPO_SINTE, tabla: 0.5 }),
  crear('piano', 'Piano eléctrico', [pareja(1, 0.04), pareja(14, 0.01, 0, 0.4)], {}, [0.002, 2.2, 0, 0.35], 'acordes', 3, QUIETA, {}, SIN_PASAR, [0.002, 0.7, 0, 0.3, 0.17]),
  crear('campana', 'Campana', [pareja(3.5, 0.02), pareja(1.4, 0, 0, 0.35)], {}, [0.002, 3, 0, 2], 'melodia', 4, QUIETA, {}, SIN_PASAR, [0.002, 2.4, 0, 1.6, 0.4]),
  crear('metal', 'Metal', [pareja(1, 0.05)], {}, [0.06, 0.5, 0.85, 0.15], 'melodia', 3, QUIETA, {}, SIN_PASAR, [0.16, 0.7, 0.7, 0.15, 0.55]),
  crear('bajofm', 'Bajo FM', [pareja(2, 0.06), pareja(1, 0, 0, 0.5)], {}, [0.002, 0.9, 0.3, 0.08], 'melodia', 2, QUIETA, {}, SIN_PASAR, [0.002, 0.25, 0.1, 0.1, 0.5]),
  ocho('808limpio', '808 limpio', 1.6, [14, 0.05, 0.08, 0]),
  ocho('808golpe', '808 con golpe', 0.9, [32, 0.07, 0.35, 0]),
  ocho('808sucio', '808 sucio', 1.4, [26, 0.06, 0.72, 0.12]),
  crear('nube', 'Nube', [capa('sierra', 0, 1, 5, 22, 1), capa('sierra', 1, 0.25, 2, 16, 1)], { corte: 1300, reso: 0.05 }, [0.9, 1, 0.85, 2.2], 'acordes', 3),
  crear('coro', 'Coro', [deTabla('voz', 0.5, 0, 1, 2, 18, 0.9), capa('sierra', 0, 0.3, 2, 20, 0.6)], { corte: 2600 }, [0.5, 0.8, 0.9, 1.2], 'acordes', 3, QUIETA, { hz: 0.3, tabla: 0.3, aTempo: false, porNota: false }),
  crear('solista', 'Solista', [capa('sierra', 0, 1, 3, 14), capa('cuadrada', 0, 0.5)], { corte: 3400, reso: 0.15, sigue: 0.3 }, [0.015, 0.4, 0.8, 0.2], 'melodia', 4, QUIETA, {}, SIN_PASAR, SIN_BRILLO, [0, 0.06, 0, 0.12, 0.8]),
  crear('vacio', 'Vacío', [capa('sierra')], { corte: 12000 }, [0.005, 0.2, 1, 0.08], 'melodia', 3),
]
/** Los que ya mueven el filtro: salen con la P3.5. */
export const CON_MUEVE = SONIDOS.filter((s) => s.mueve.cant).map((s) => s.id)
/** Los que traen LFO: salen con la P3.6. */
export const CON_LFO = SONIDOS.filter((s) => prendido(s.lfo)).map((s) => s.id)
/** Los que llevan una tabla: salen con la P3.7. */
export const CON_TABLA = SONIDOS.filter((s) => s.capas.some((c) => c.tabla)).map((s) => s.id)
/** Los que llevan una pareja: salen con la P3.8. */
export const CON_FM = SONIDOS.filter((s) => s.capas.some((c) => c.fm)).map((s) => s.id)
/** Los que llevan toque: salen con la P3.9. */
export const CON_TOQUE = SONIDOS.filter(({ toque }) => toque.semis || toque.sucio || toque.glide).map((s) => s.id)
/** El pad ancho, el coro y el lead que canta: salen con la P3.10. */
export const CON_PAD = ['nube', 'coro', 'solista']
export const SONIDO = Object.fromEntries(SONIDOS.map((s) => [s.id, s]))

/** La `onda` que toca audio/ondas.js. `tope`: bajarle a una onda se oye, y sumarle no pasa de una sola. */
export const ondaSinte = ({ capas: todas, filtro, env, mueve, pasa, lfo, fm: brillo, toque }) => {
  const va = [Math.min(0, pasa.cant) + Math.min(0, lfo.tabla), Math.max(0, pasa.cant) + Math.max(0, lfo.tabla)]
  const vaFm = [Math.min(0, brillo.cant), Math.max(0, brillo.cant)]
  const capas = todas.map(({ tabla, pos, fm, ...c }) => {
    if (tabla) return { ...c, tabla: { hojas: tabla, pos, mueve: pasa.cant ? pasa : null, va } }
    return fm ? { ...c, fm: { ...fm, mueve: brillo, va: vaFm } } : c
  })
  const suenan = capas.filter((c) => c.nivel >= APAGADA)
  return { capas: suenan.length ? suenan : [{ ...capas[0], nivel: 0 }], tope: true, filtro: mueve?.cant ? { ...filtro, mueve } : filtro, env, lfo, caida: { semis: toque.semis, t: toque.t }, sucio: toque.sucio, glide: toque.glide, dedo: toque.dedo }
}

/** ¿La onda `i` es una tabla y se oye? Y la primera que sí (o −1). */
export const esTabla = (c) => Boolean(c?.tabla) && c.nivel >= APAGADA
export const primeraTabla = (capas) => capas.findIndex(esTabla)
/** Y lo mismo con una pareja. */
export const esFm = (c) => Boolean(c?.fm) && c.nivel >= APAGADA
export const primeraFm = (capas) => capas.findIndex(esFm)
/** ¿El LFO mueve algo que se oye? */
export const conVueltas = ({ lfo, capas }) => prendido(lfo) || Boolean(lfo.tabla && capas.some(esTabla))

/** Las frases, en semicorcheas y para la octava 3: [nota, inicio, duración]. */
const FRASES = {
  melodia: { bpm: 72, notas: [['A3', 0, 1.4], ['C4', 2, 0.9], ['E4', 3, 1.8], ['D4', 6, 1.4], ['C4', 8, 0.9], ['E4', 9, 1.8], ['G4', 12, 1.4], ['E4', 14, 1.4]] },
  acordes: { bpm: 36, notas: [[['A3', 'C4', 'E4'], 0, 3.2], [['A3', 'C4', 'F4'], 4, 3.2], [['G3', 'C4', 'E4'], 8, 3.2], [['G3', 'B3', 'D4'], 12, 3.2]] },
}
/** Con el LFO, notas largas: que alcance a dar varias vueltas. */
const LARGA = { bpm: 72, tiempos: 8, notas: [['A3', 0, 7.4], ['C4', 8, 7.4], ['G3', 16, 7.4], ['E3', 24, 7.4]] }
/** Con golpe, notas que dejan sonar la cola. */
const GOLPES = { bpm: 72, notas: [['A3', 0, 5.6], ['A3', 6, 3.6], ['C4', 10, 5.6]] }
/** Con glide suena una nota a la vez: el cuarto dato, a dónde se desliza y cuándo. De los acordes queda su fundamental. */
const LIGADAS = {
  melodia: { bpm: 72, notas: [['A3', 0, 5.6, [['C4', 3]]], ['E4', 6, 1.6], ['D4', 8, 5.6, [['E4', 10], ['A3', 12]]], ['G3', 14, 1.6]] },
  acordes: { bpm: 36, notas: [['A3', 0, 7.2, [['F3', 4]]], ['C4', 8, 7.2, [['G3', 12]]]] },
}
/** Con otro sonido de fondo (P3.10), las dos frases duran lo mismo y van sobre Lam · Fa · Do · Sol. */
const JUNTAS = {
  melodia: { bpm: 72, tiempos: 8, notas: [['A3', 0, 1.4], ['C4', 2, 0.9], ['E4', 3, 3.6], ['C4', 8, 0.9], ['F4', 9, 1.8], ['E4', 12, 1.4], ['C4', 14, 1.4], ['E4', 16, 1.4], ['G4', 18, 0.9], ['E4', 19, 3.6], ['D4', 24, 0.9], ['B3', 25, 1.8], ['D4', 28, 3]] },
  larga: { bpm: 72, tiempos: 8, notas: [['A3', 0, 7.4], ['C4', 8, 7.4], ['E4', 16, 7.4], ['D4', 24, 7.4]] },
  golpes: { bpm: 72, tiempos: 8, notas: [['A3', 0, 5.6], ['F3', 8, 5.6], ['C4', 16, 5.6], ['G3', 24, 5.6]] },
  ligada: { bpm: 72, tiempos: 8, notas: [['A3', 0, 6.6, [['C4', 2], ['E4', 4]]], ['F4', 8, 6.6, [['E4', 12]]], ['C4', 15, 0.8], ['E4', 16, 6.6, [['G4', 18]]], ['D4', 24, 7, [['B3', 28]]]] },
}
/** Los acordes duran lo mismo escritos al doble de tempo. */
const alDoble = ({ bpm, notas }) => ({ bpm: bpm * 2, tiempos: 8, notas: notas.map(([n, i, d, liga]) => [n, i * 2, d * 2, ...(liga ? [liga.map(([m, k]) => [m, k * 2])] : [])]) })
const ACORDES_JUNTOS = [alDoble(FRASES.acordes), alDoble(LIGADAS.acordes)]
/** La que le toca a un sonido: cambia al prender su glide, su golpe o su LFO. `juntos`: cuando otro lo acompaña. */
export const queFrase = (s, juntos = false, tuyo = null) => (s.frase === 'motivo' && tuyo ? tuyo[s.toque.glide ? 'ligada' : 'suelta'] : juntos ? queJunta(s) : s.toque.glide ? LIGADAS[s.frase === 'acordes' ? 'acordes' : 'melodia'] : s.frase === 'acordes' ? FRASES.acordes : conVueltas(s) ? LARGA : s.toque.semis ? GOLPES : FRASES.melodia)
/** Tu motivo de la M3.3 ({ idea, veces }) como frase: cuatro compases, sobre los mismos acordes. Con glide, cada compás es una sola nota que se desliza. */
export function fraseMotivo({ idea, veces }) {
  const todos = (veces ?? VECES).map((v, c) => puesta(idea, v).map(([p, d, e]) => [enTono('C3', e), c * COMPAS + p, d * 0.92]))
  const una = (l) => [l[0][0], l[0][1], l.at(-1)[1] + l.at(-1)[2] - l[0][1], ...(l.length > 1 ? [l.slice(1).map(([n, p]) => [n, p])] : [])]
  const frase = (notas) => ({ bpm: BPM_MOTIVO, tiempos: 4 * todos.length, notas })
  return { suelta: frase(todos.flat()), ligada: frase(todos.map(una)) }
}
/** Un acorde por compás, para acompañarlo. */
const ACORDES_MOTIVO = Object.fromEntries([['suelta', FRASES.acordes], ['ligada', LIGADAS.acordes]].map(([id, { notas }]) => [id, { bpm: BPM_MOTIVO, notas: notas.map(([n, i, d, liga]) => [n, i * 4, d * 4, ...(liga ? [liga.map(([m, k]) => [m, k * 4])] : [])]) }]))
const queJunta = (s) => (s.frase === 'acordes' ? ACORDES_JUNTOS[s.toque.glide ? 1 : 0] : s.toque.glide ? JUNTAS.ligada : conVueltas(s) ? JUNTAS.larga : s.toque.semis ? JUNTAS.golpes : JUNTAS.melodia)
const subir = (nota, n) => nota.replace(/-?\d+$/, (o) => Number(o) + n)
/** Las notas de un sonido, en su octava. */
function notasDe({ octava }, { bpm, notas }, onda, velocity = 0.6) {
  const paso = 60 / bpm / 4
  const sube = (n) => subir(n, octava - 3)
  return notas.map(([nota, inicio, duracion, liga]) => ({ nota: Array.isArray(nota) ? nota.map(sube) : sube(nota), inicio, duracion, velocity, inst: 'onda', onda, ...(liga ? { liga: liga.map(([n, k]) => [sube(n), (k - inicio) * paso]) } : {}) }))
}
/** La frase de un sonido. `fondo` (P3.10) = otro sonido que lo acompaña: si uno toca la melodía, el otro los acordes. `tuyo` = la de `fraseMotivo`, si toca tu motivo. */
export function fraseSinte(s, onda, fondo = null, tuyo = null) {
  const { bpm, notas, tiempos = 4 } = queFrase(s, Boolean(fondo), tuyo)
  const conTuyo = s.frase === 'motivo' && tuyo
  const detras = fondo && { ...fondo, frase: s.frase === 'acordes' ? 'melodia' : 'acordes' }
  return {
    groove: [...notasDe(s, { bpm, notas }, onda), ...(detras ? notasDe(detras, conTuyo ? ACORDES_MOTIVO[detras.toque.glide ? 'ligada' : 'suelta'] : queFrase(detras, true), { ...ondaSinte(detras), canal: 'acordes' }, 0.42).map((e) => ({ ...e, fondo: true })) : [])],
    tiempos,
    porTiempo: 4,
    bpm,
    onda,
  }
}

// --- Dibujos ---
/** Una sierra de una tabla llega a ±1,7. */
const ALTO_TABLA = 1.75
const prendidas = (capas) => capas.filter((c) => c.nivel >= APAGADA)
/** La onda sumada: `n` + 1 alturas (−1…1) de `vueltas` vueltas de la nota. */
export function sumaOndas(capas, vueltas = 3, n = 360) {
  const una = (c, v) => (c.fm ? Array.from({ length: n + 1 }, (_, i) => alturaFm(c.fm.r, c.fm.cant, (i / n) * v)) : c.tabla ? Array.from({ length: n + 1 }, (_, i) => alturaTabla({ hojas: c.tabla }, c.pos, (i / n) * v) / ALTO_TABLA) : dibujoOnda({ forma: c.forma }, v, n))
  const listas = prendidas(capas).map((c) => una(c, vueltas * 2 ** c.octava).map((y) => y * c.nivel))
  const y = Array.from({ length: n + 1 }, (_, i) => listas.reduce((s, l) => s + l[i], 0))
  const pico = Math.max(1, ...y.map(Math.abs))
  return y.map((x) => x / pico)
}
/** Los armónicos de la suma para dibujar el filtro: { hz: la nota más grave, barras }; con FM, también `sueltas` = [[veces hz, amplitud]…]. */
export function armonicosSuma(capas, hz = 220) {
  const lista = prendidas(capas)
  const abajo = Math.min(...(lista.length ? lista : [{ octava: 0 }]).map((c) => c.octava))
  const barras = Array(120).fill(0)
  const sueltas = new Map()
  for (const c of lista) {
    if (c.fm) {
      // Pueden caer en medio de los armónicos: van aparte.
      const parejo = c.nivel / energiaFm(c.fm.r, c.fm.cant)
      for (const [f, a] of barrasFm(c.fm.r, c.fm.cant)) {
        const en = f * 2 ** (c.octava - abajo)
        sueltas.set(en, (sueltas.get(en) ?? 0) + a * parejo)
      }
      continue
    }
    const { re, im } = c.tabla ? parcialesEn({ hojas: c.tabla }, c.pos) : {}
    const a = c.tabla ? Array.from({ length: 120 }, (_, i) => Math.hypot(re[i + 1], im[i + 1])) : parcialesDe({ forma: c.forma }, 120)
    const r = c.tabla ? 1 : rmsDe(a)
    const salto = 2 ** (c.octava - abajo)
    a.forEach((x, i) => {
      if ((i + 1) * salto <= 120) barras[(i + 1) * salto - 1] += (Math.abs(x) / r) * c.nivel
    })
  }
  if (!sueltas.size) return { hz: hz * 2 ** abajo, barras }
  barras.forEach((a, i) => a && sueltas.set(i + 1, (sueltas.get(i + 1) ?? 0) + a))
  return { hz: hz * 2 ** abajo, barras, sueltas: [...sueltas].sort((p, q) => p[0] - q[0]) }
}

// --- Guardar ---
const entre = (x, a, b, si) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : si)
const deLista = (x, lista, si) => (lista.includes(x) ? x : si)
/** Una onda es una tabla o una pareja, nunca las dos. */
const esPareja = (c) => Boolean(c?.fm && typeof c.fm === 'object') && !(c.tabla in TABLAS)
/** Un sonido leído del dispositivo, siempre completo y dentro de sus rangos (o null). */
export function limpiarSonido(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.capas)) return null
  const v = SONIDO.vacio
  const tiempos = (e, si) => ({ a: entre(e?.a, ...RANGO_ENV.a, si.a), d: entre(e?.d, ...RANGO_ENV.d, si.d), s: entre(e?.s, 0, 1, si.s), r: entre(e?.r, ...RANGO_ENV.r, si.r) })
  return {
    id: String(s.id ?? 'vacio'),
    nombre: String(s.nombre ?? 'Mi sonido').slice(0, 20),
    capas: tres(s.capas.slice(0, 3).map((c) => ({
      forma: deLista(c?.forma, FORMAS_ONDA, 'sierra'),
      octava: deLista(c?.octava, OCTAVAS_CAPA, 0),
      nivel: entre(c?.nivel, 0, 1, 0),
      voces: c?.tabla in TABLAS || esPareja(c) ? Math.min(3, deLista(c.voces, CUANTAS, 1)) : deLista(c?.voces, CUANTAS, 1),
      sep: entre(c?.sep, 0, SEPARA_MAX, 12),
      // Ni las de antes de la P3.10 esta: todas al centro.
      lado: entre(c?.lado, 0, 1, 0),
      // Los guardados antes de la P3.7 no la traen: son una onda, como siempre.
      tabla: deLista(c?.tabla, Object.keys(TABLAS), null),
      pos: entre(c?.pos, 0, 1, 0),
      // Ni los de antes de la P3.8 esta.
      fm: esPareja(c) ? { r: deLista(c.fm.r, PROPORCIONES_SINTE, 1), cant: entre(c.fm.cant, 0, 1, 0) } : null,
    }))),
    filtro: {
      tipo: deLista(s.filtro?.tipo, Object.keys(TIPOS_FILTRO), 'bajos'),
      corte: entre(s.filtro?.corte, ...RANGO_CORTE, v.filtro.corte),
      reso: entre(s.filtro?.reso, 0, 1, 0),
      sigue: entre(s.filtro?.sigue, 0, 1, 0),
      pend: deLista(s.filtro?.pend, [12, 24], 12),
    },
    env: tiempos(s.env, v.env),
    // Los guardados antes de la P3.5 no la traen: el filtro se queda quieto y suenan igual.
    mueve: { ...tiempos(s.mueve, v.mueve), cant: entre(s.mueve?.cant, -RANGO_CANT, RANGO_CANT, 0) },
    pasa: { ...tiempos(s.pasa, v.pasa), cant: entre(s.pasa?.cant, -1, 1, 0) },
    fm: { ...tiempos(s.fm, v.fm), cant: entre(s.fm?.cant, -1, 1, 0) },
    // Ni antes de la P3.9 este: sin golpe, limpio y sin glide.
    toque: {
      semis: entre(s.toque?.semis, ...RANGO_808.semis, 0),
      t: entre(s.toque?.t, ...RANGO_808.t, v.toque.t),
      sucio: entre(s.toque?.sucio, ...RANGO_808.sucio, 0),
      glide: entre(s.toque?.glide, ...RANGO_808.glide, 0),
      dedo: entre(s.toque?.dedo, 0, 1, 0),
    },
    // Ni antes de la P3.6 esta: con las cantidades en 0, tampoco cambian.
    lfo: {
      forma: deLista(s.lfo?.forma, FORMAS_LFO, 'seno'),
      hz: entre(s.lfo?.hz, ...RANGO_HZ, SIN_LFO.hz),
      filtro: entre(s.lfo?.filtro, -RANGO_CANT, RANGO_CANT, 0),
      altura: entre(s.lfo?.altura, 0, 12, 0),
      volumen: entre(s.lfo?.volumen, 0, 1, 0),
      tabla: entre(s.lfo?.tabla, -1, 1, 0),
      entra: entre(s.lfo?.entra, 0, ENTRA_MAX, 0),
      aTempo: s.lfo?.aTempo !== false,
      porNota: s.lfo?.porNota !== false,
    },
    // Ni antes de la P3.13 estas: seco y sin macro.
    macro: limpiarMacro(s.macro),
    espacio: limpiarEspacio(s.espacio),
    frase: deLista(s.frase, [...Object.keys(FRASES), 'motivo'], 'melodia'),
    octava: Math.round(entre(s.octava, ...OCTAVAS, 3)),
  }
}
