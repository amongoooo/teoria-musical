// EL SINTETIZADOR (#/sintetizador; se abre con la P3.4; propuesta aprobada: https://claude.ai/artifact/WrjTkn3GrXFWRQbd9CvZwR):
// un sonido = hasta tres ondas (P3.1, P3.2), un filtro (P3.3) y una envolvente (P3.4). Sin navegador. Crece con las lecciones que
// siguen: la envolvente del filtro (P3.5), el LFO (P3.6)…
//
// Un sonido: { id, nombre, capas: [{ forma, octava, nivel, voces, sep }] × 3 (nivel 0 = apagada), filtro: { tipo, corte, reso, sigue,
// pend }, env: { a, d, s, r }, frase: 'melodia' | 'acordes', octava }
import { CUANTAS } from './capas.js'
import { RANGO_ENV } from './envolvente.js'
import { RANGO_CORTE, TIPOS_FILTRO } from './filtro.js'
import { FORMAS_ONDA, dibujoOnda, parcialesDe, rmsDe } from './ondas.js'

export const APAGADA = 0.02
export const SEPARA_MAX = 60
export const OCTAVAS_CAPA = [-2, -1, 0, 1, 2]
/** La octava de la primera tecla (Do). */
export const OCTAVAS = [1, 5]
export const MAX_MIOS = 12

const capa = (forma, octava = 0, nivel = 1, voces = 1, sep = 12) => ({ forma, octava, nivel, voces, sep })
const tres = (lista) => [0, 1, 2].map((i) => lista[i] ?? capa('seno', 0, 0))
const crear = (id, nombre, capas, filtro, [a, d, s, r], frase, octava) => ({
  id,
  nombre,
  capas: tres(capas),
  filtro: { tipo: 'bajos', corte: 12000, reso: 0, sigue: 0, pend: 12, ...filtro },
  env: { a, d, s, r },
  frase,
  octava,
})

/** Los sonidos con los que se empieza. */
export const SONIDOS = [
  crear('pluck', 'Pluck', [capa('sierra')], { corte: 3600, reso: 0.2, sigue: 0.5 }, [0.001, 0.32, 0, 0.25], 'melodia', 4),
  crear('bajo', 'Bajo', [capa('sierra'), capa('seno', -1, 0.8)], { corte: 520, reso: 0.15, pend: 24 }, [0.003, 0.5, 0.55, 0.06], 'melodia', 2),
  crear('organo', 'Órgano', [capa('seno'), capa('seno', 1, 0.7), capa('triangulo', 2, 0.35)], { corte: 9000 }, [0.005, 0.05, 1, 0.05], 'acordes', 3),
  crear('pad', 'Pad', [capa('sierra', 0, 1, 5, 24)], { corte: 1500, reso: 0.05 }, [0.9, 1, 0.8, 2], 'acordes', 3),
  crear('lead', 'Lead', [capa('sierra', 0, 1, 3, 16), capa('cuadrada', 0, 0.5)], { corte: 6500, reso: 0.15 }, [0.015, 0.4, 0.7, 0.25], 'melodia', 4),
  crear('vacio', 'Vacío', [capa('sierra')], { corte: 12000 }, [0.005, 0.2, 1, 0.08], 'melodia', 3),
]
export const SONIDO = Object.fromEntries(SONIDOS.map((s) => [s.id, s]))

/** La `onda` que toca audio/ondas.js. `tope`: bajarle a una onda se oye, y sumarle no pasa de una sola. */
export const ondaSinte = ({ capas, filtro, env }) => {
  const suenan = capas.filter((c) => c.nivel >= APAGADA)
  return { capas: suenan.length ? suenan : [{ ...capas[0], nivel: 0 }], tope: true, filtro, env }
}

/** Las frases, en semicorcheas y para la octava 3: [nota, inicio, duración]. */
const FRASES = {
  melodia: { bpm: 72, notas: [['A3', 0, 1.4], ['C4', 2, 0.9], ['E4', 3, 1.8], ['D4', 6, 1.4], ['C4', 8, 0.9], ['E4', 9, 1.8], ['G4', 12, 1.4], ['E4', 14, 1.4]] },
  acordes: { bpm: 36, notas: [[['A3', 'C4', 'E4'], 0, 3.2], [['A3', 'C4', 'F4'], 4, 3.2], [['G3', 'C4', 'E4'], 8, 3.2], [['G3', 'B3', 'D4'], 12, 3.2]] },
}
const subir = (nota, n) => nota.replace(/-?\d+$/, (o) => Number(o) + n)
/** La frase de un sonido, en su octava. */
export function fraseSinte({ frase, octava }, onda) {
  const { bpm, notas } = FRASES[frase]
  const sube = (n) => subir(n, octava - 3)
  return {
    groove: notas.map(([nota, inicio, duracion]) => ({ nota: Array.isArray(nota) ? nota.map(sube) : sube(nota), inicio, duracion, velocity: 0.6, inst: 'onda', onda })),
    tiempos: 4,
    porTiempo: 4,
    bpm,
    onda,
  }
}

// --- Dibujos ---
const prendidas = (capas) => capas.filter((c) => c.nivel >= APAGADA)
/** La onda sumada: `n` + 1 alturas (−1…1) de `vueltas` vueltas de la nota. */
export function sumaOndas(capas, vueltas = 3, n = 360) {
  const listas = prendidas(capas).map((c) => dibujoOnda({ forma: c.forma }, vueltas * 2 ** c.octava, n).map((y) => y * c.nivel))
  const y = Array.from({ length: n + 1 }, (_, i) => listas.reduce((s, l) => s + l[i], 0))
  const pico = Math.max(1, ...y.map(Math.abs))
  return y.map((x) => x / pico)
}
/** Los armónicos de la suma para dibujar el filtro: { hz: la nota más grave, barras }. */
export function armonicosSuma(capas, hz = 220) {
  const lista = prendidas(capas)
  const abajo = Math.min(...(lista.length ? lista : [{ octava: 0 }]).map((c) => c.octava))
  const barras = Array(120).fill(0)
  for (const c of lista) {
    const a = parcialesDe({ forma: c.forma }, 120)
    const r = rmsDe(a)
    const salto = 2 ** (c.octava - abajo)
    a.forEach((x, i) => {
      if ((i + 1) * salto <= 120) barras[(i + 1) * salto - 1] += (Math.abs(x) / r) * c.nivel
    })
  }
  return { hz: hz * 2 ** abajo, barras }
}

// --- Guardar ---
const entre = (x, a, b, si) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : si)
const deLista = (x, lista, si) => (lista.includes(x) ? x : si)
/** Un sonido leído del dispositivo, siempre completo y dentro de sus rangos (o null). */
export function limpiarSonido(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.capas)) return null
  const v = SONIDO.vacio
  return {
    id: String(s.id ?? 'vacio'),
    nombre: String(s.nombre ?? 'Mi sonido').slice(0, 20),
    capas: tres(s.capas.slice(0, 3).map((c) => ({
      forma: deLista(c?.forma, FORMAS_ONDA, 'sierra'),
      octava: deLista(c?.octava, OCTAVAS_CAPA, 0),
      nivel: entre(c?.nivel, 0, 1, 0),
      voces: deLista(c?.voces, CUANTAS, 1),
      sep: entre(c?.sep, 0, SEPARA_MAX, 12),
    }))),
    filtro: {
      tipo: deLista(s.filtro?.tipo, Object.keys(TIPOS_FILTRO), 'bajos'),
      corte: entre(s.filtro?.corte, ...RANGO_CORTE, v.filtro.corte),
      reso: entre(s.filtro?.reso, 0, 1, 0),
      sigue: entre(s.filtro?.sigue, 0, 1, 0),
      pend: deLista(s.filtro?.pend, [12, 24], 12),
    },
    env: { a: entre(s.env?.a, ...RANGO_ENV.a, v.env.a), d: entre(s.env?.d, ...RANGO_ENV.d, v.env.d), s: entre(s.env?.s, 0, 1, 1), r: entre(s.env?.r, ...RANGO_ENV.r, v.env.r) },
    frase: deLista(s.frase, Object.keys(FRASES), 'melodia'),
    octava: Math.round(entre(s.octava, ...OCTAVAS, 3)),
  }
}
