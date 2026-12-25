// OSCILADORES JUNTOS (P3.2; propuesta aprobada: https://claude.ai/artifact/KbmZY6ACCKfJDVKmf6ghrm): las cuentas de varias capas
// a la vez, sin navegador. Las toca audio/ondas.js (cualquier `onda` puede ser { capas }) y las dibujan
// components/DibujoVoces.jsx y components/RecetasEncimadas.jsx.
//
// { capas: [{ forma, ancho, nivel, octava, semis, cents, voces, sep, lado }], crudo }
//  - voces: copias (unísono) · sep: cents entre la más grave y la más aguda · lado: 0 = al centro, 1 = abiertas a los lados
//  - tabla: { hojas, pos, mueve, va }: la capa es una wavetable (P3.7, theory/hojas.js) en vez de una forma; `va` = [de, a], lo que
//    la envolvente y el LFO le suman a su posición
//  - fm: { r, cant, mueve, va }: la capa es una pareja de FM (P3.8, theory/parejas.js); `va` = lo que su envolvente le suma a la cantidad
//  - nivel negativo = la onda volteada · crudo: sin igualar el volumen (solo para enseñar qué pasa al sumar dos iguales)
// Sin `crudo`, todo suena con la misma energía que una onda sola.
import { entre, parcialesEn } from './hojas.js'
import { energiaFm, lineasFm } from './parejas.js'
import { enCosenos, parcialesDe, rmsDe } from './ondas.js'

/** Los lugares de las voces (−1…1). No van parejos: si lo fueran, todas latirían juntas. */
const LUGARES = { 1: [0], 2: [-1, 1], 3: [-1, 0.08, 1], 5: [-1, -0.46, 0.05, 0.56, 1], 7: [-1, -0.64, -0.31, 0.04, 0.36, 0.69, 1] }
/** Dónde empieza cada voz (en vueltas): dos arrancan juntas; más, repartidas, para que no truene el ataque. */
const FASES = { 1: [0], 2: [0, 0], 3: [0, 0.3, 0.62], 5: [0, 0.37, 0.81, 0.15, 0.58], 7: [0, 0.41, 0.77, 0.12, 0.55, 0.9, 0.28] }
export const CUANTAS = [1, 2, 3, 5, 7]
/** Con menos cents que esto, las copias son una sola. */
const JUNTAS = 1

export const lugares = (voces = 1) => LUGARES[voces]
export const esUna = ({ voces = 1, sep = 0 }) => voces === 1 || sep < JUNTAS

/** Las voces de una capa: [{ cents, semis, nivel, lado, fase }]. Juntas, suena solo la primera (las demás, en 0). */
export function vocesDe(capa) {
  const { nivel = 1, octava = 0, semis = 0, cents = 0, voces = 1, sep = 0, lado = 0 } = capa
  const una = esUna(capa)
  return LUGARES[voces].map((l, i) => ({
    forma: capa.forma ?? 'sierra',
    ...(capa.tabla ? { tabla: capa.tabla } : {}),
    ...(capa.fm ? { fm: capa.fm } : {}),
    ancho: capa.ancho,
    semis: octava * 12 + semis,
    cents: cents + (una ? 0 : (l * sep) / 2),
    nivel: una ? (i ? 0 : nivel) : nivel / Math.sqrt(voces),
    // De un lado y del otro, alternadas: así ninguna orilla queda solo con las graves (dos: una y una).
    lado: una ? 0 : l * lado * (voces > 2 && i % 2 ? -1 : 1),
    fase: una ? 0 : FASES[voces][i],
  }))
}

/** Todas las voces de una onda con capas, ya con su nivel final. */
export function todasLasVoces(v) {
  const lista = v.capas.flatMap((c, capa) => vocesDe(c).map((x) => ({ ...x, capa })))
  if (v.crudo) return lista
  const suma = cambia(v) ? energiaMayor(v.capas) : energia(lista)
  // `tope` (Sintetizador, P3.4): bajarle a una onda se oye; sumar no pasa de lo que suena una sola.
  const e = v.tope ? Math.max(1, suma) : suma
  return lista.map((x) => ({ ...x, nivel: e < 1e-6 ? 0 : x.nivel / Math.sqrt(e) }))
}

// --- Con wavetables y FM: lo que suena cambia con la posición y la cantidad ---
const cambia = (v) => Boolean(v.capas?.some((c) => c.tabla || c.fm))
/** Cuántas paradas de su viaje se miran. */
const PARADAS = 7
/** La onda parada en cada punto de su viaje: [onda] si no lleva tablas ni FM. `una`: sin las copias del unísono (no cambian el timbre). */
export function posturas(v, una = false) {
  if (!cambia(v)) return [v]
  const orillas = (que) => {
    const viajes = v.capas.map((c) => c[que]?.va ?? [0, 0])
    return [Math.min(...viajes.map((x) => x[0])), Math.max(...viajes.map((x) => x[1]))]
  }
  const [hojas, cantidad] = [orillas('tabla'), orillas('fm')]
  const quieta = [hojas, cantidad].every(([de, a]) => a - de < 0.01)
  const en = ([de, a], p) => de + (a - de) * p
  return Array.from({ length: quieta ? 1 : PARADAS }, (_, i) => (quieta ? 0 : i / (PARADAS - 1))).map((p) => ({
    ...v,
    capas: v.capas.map((c) => ({
      ...c,
      ...(una ? { voces: 1, sep: 0 } : {}),
      ...(c.tabla ? { tabla: { hojas: c.tabla.hojas, pos: entre(c.tabla.pos + (quieta ? 0 : en(hojas, p))) } } : {}),
      ...(c.fm ? { fm: { r: c.fm.r, cant: entre(c.fm.cant + (quieta ? 0 : en(cantidad, p))) } } : {}),
    })),
  }))
}
const mayores = new Map()
/** La energía donde más suena: el volumen se queda quieto aunque la tabla se mueva. */
function energiaMayor(capas) {
  const clave = JSON.stringify(capas)
  let e = mayores.get(clave)
  if (e === undefined) {
    e = Math.max(...posturas({ capas }).map((p) => energia(p.capas.flatMap(vocesDe))))
    if (mayores.size > 60) mayores.delete(mayores.keys().next().value)
    mayores.set(clave, e)
  }
  return e
}
/** Los armónicos de una voz, con RMS 1: { sen, cos } (el índice 0 es la nota). */
export function armonicosVoz(x, cuantos = 128) {
  if (x.tabla) {
    const { re, im } = parcialesEn(x.tabla, x.tabla.pos)
    return { sen: im.subarray(1, cuantos + 1), cos: re.subarray(1, cuantos + 1) }
  }
  const a = parcialesDe(x, cuantos)
  const r = rmsDe(a) || 1
  const lista = a.map((y) => y / r)
  const nada = lista.map(() => 0)
  return enCosenos(x) ? { sen: nada, cos: lista } : { sen: lista, cos: nada }
}

/** Las barras de una voz, con RMS 1: [[veces su nota, seno, coseno]…]. Las de la FM pueden caer en medio de los armónicos. */
export function barrasVoz(x) {
  if (x.fm) {
    const parejo = Math.SQRT2 / energiaFm(x.fm.r, x.fm.cant)
    return lineasFm(x.fm.r, x.fm.cant).map(([f, a]) => [f, a * parejo, 0])
  }
  const { sen, cos } = armonicosVoz(x)
  return Array.from(sen, (y, i) => [i + 1, y, cos[i]])
}

/** La energía de la suma (1 = una onda sola). Los armónicos que caen en la misma frecuencia se suman; los demás, aparte. */
function energia(lista) {
  const suma = new Map()
  for (const x of lista) {
    if (!x.nivel) continue
    const razon = 2 ** ((x.semis + x.cents / 100) / 12)
    for (const [f, sen, cos] of barrasVoz(x)) {
      if (!sen && !cos) continue
      const clave = Math.round(f * razon * 1e6)
      const antes = suma.get(clave) ?? [0, 0]
      antes[0] += sen * x.nivel
      antes[1] += cos * x.nivel
      suma.set(clave, antes)
    }
  }
  let e = 0
  for (const [s, c] of suma.values()) e += (s * s + c * c) / 2
  return e
}

/** Cuántas veces por segundo late una capa en `hz` (entre sus dos orillas). */
export const latidos = (hz, sep) => hz * (2 ** (sep / 2400) - 2 ** (-sep / 2400))

/** Las vueltas de más o de menos por segundo de cada voz de una capa, y dónde empiezan: para dibujar el latido. */
export const desvios = (capa, hz) => (esUna(capa) ? [{ hz: 0, fase: 0 }] : vocesDe(capa).map((v) => ({ hz: hz * (2 ** (v.cents / 1200) - 1), fase: v.fase })))

/** La fuerza de la nota base (0–1) con las voces en esas fases (vueltas). */
export function fuerza(fases) {
  let [re, im] = [0, 0]
  for (const f of fases) {
    re += Math.cos(2 * Math.PI * f)
    im += Math.sin(2 * Math.PI * f)
  }
  return Math.hypot(re, im) / fases.length
}

/** Las barras de dos sierras encimadas, hasta el armónico `hasta`: [{ en, de: 1 | 2 | 'las dos' }]. */
export function encimadas(semis, hasta = 8) {
  const razon = semis === 7 ? 1.5 : 2 ** (semis / 12) // la 5.ª del teclado cae a menos de 2 cents de aquí
  const una = Array.from({ length: hasta }, (_, i) => i + 1)
  const otra = una.map((k) => k * razon).filter((x) => x <= hasta)
  return [
    ...una.map((k) => ({ en: k, alto: 1 / k, de: otra.includes(k) ? 'las dos' : 1 })),
    ...otra.filter((x) => !una.includes(x)).map((x) => ({ en: x, alto: razon / x, de: 2 })),
  ]
}

/** Qué se oye en unas capas (S19): { piso, brillo }. */
export function queSuena(capas) {
  const suenan = capas.filter((c) => (c.nivel ?? 1) >= 0.25)
  const base = suenan.some((c) => !c.octava)
  return { piso: base && suenan.some((c) => c.octava < 0), brillo: base && suenan.some((c) => c.octava > 0) }
}
export const ZONAS_CAPAS = {
  piso: (q) => q.piso && !q.brillo,
  brillo: (q) => q.brillo && !q.piso,
  lleno: (q) => q.piso && q.brillo,
}

/** Qué le falla al bajo de «El grave, quieto» (S19): 'late' (el grave tiene copias) | 'solo' (arriba ya no) | null. */
export function fallaBajo([arriba, abajo]) {
  if (abajo.voces > 1) return 'late'
  return arriba.voces === 1 ? 'solo' : null
}

/** Hacia dónde falla una separación (S7): 'junto' | 'separado' = cómo es el original; null = igual (a 1,5 veces o menos). */
export function fallaSep(tuyo, original) {
  const d = Math.log(Math.max(tuyo, 1) / original)
  return Math.abs(d) <= Math.log(1.5) ? null : d > 0 ? 'junto' : 'separado'
}
/** Lo que vale como afinado (cents). */
export const AFINADO = 3

// --- Ondas para las lecciones y el modo Timbre ---
/** Una sierra (u otra) sola con otra capa encima. */
export const con = (capa, forma = 'sierra') => ({ capas: [{ forma }, { forma, ...capa }] })
/** La misma onda en `voces` copias. */
export const unisono = (voces, sep, extra = {}) => ({ capas: [{ forma: 'sierra', voces, sep, ...extra }] })
