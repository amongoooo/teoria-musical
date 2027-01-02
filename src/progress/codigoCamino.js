// CÓDIGO DE TU CAMINO (pedido del usuario, 2026-12-17: «no me importa todo el progreso, solo desbloquear el camino de
// los módulos o rutas»). Un código corto (≈ 19 caracteres como mucho, se escribe a mano) con lo que abre los caminos en
// otro dispositivo: las LECCIONES terminadas, las METAS de las rutas y del curso (nivel de un entrenador, palabras del
// vocabulario, letras en el cuaderno) y los RETOS que son parada de una ruta o del curso. Sin servidor: se escribe (o se
// escanea) en el otro dispositivo y se SUMA (progress/progreso.js → abrirCamino); nunca quita nada.
//
// Forma: 5 bits de versión (con la versión 31 en adelante, 5 más: ver `bitsVersion`) + un bit por cosa de ORDEN, sin los ceros del final, en base 32 de Crockford (sin I, L, O ni U: se confunden) y un carácter de control (Luhn mod 32: avisa si una
// letra está mal o dos están cambiadas de lugar). Se escribe en grupos de 4: «K7QF-2MZP-9XH».
//
// ⚠️ ORDEN SOLO CRECE AL FINAL (un código viejo debe seguir abriendo lo mismo). Al añadir una lección, una meta o un
// reto de ruta: súmalo AL FINAL y agrega a VERSIONES el largo nuevo.
// `node src/progress/codigoCamino.test.mjs` revisa que no falte ninguno.

/**
 * Lo que abre caminos, en UNA lista y en el orden del Curso completo (así quien va empezando tiene un código corto):
 * lecciones por su id ('1.1', 'L1'), metas como 'meta:' + claveMeta ('meta:seguir:2:1') y retos de ruta o del curso
 * como 'reto:' + id. SOLO SE AÑADE AL FINAL.
 */
export const ORDEN = [
  '1.1', '2.1', 'L1', '1.2', 'meta:seguir:2:1', '1.3', '2.2', 'meta:vocab:noche:10', '1.4', 'meta:eco:3:1',
  'meta:letra:1', '3.1', '2.3', 'L2', '3.2', 'meta:seguir:5:2', 'L3', 'meta:intervalos:4:1', '3.3',
  'meta:vocab:calle:10', '3.4', '2.4', '3.5', '2.5', 'L4', '4.1', 'meta:acordes:2:1', '4.2', 'L5', 'reto:ruta-ritmo',
  '4.3', '4.4', 'meta:acordes:3', 'reto:ruta-letras', '4.5', 'reto:ruta-acordes', 'reto:curso-cancion', '5.1',
  'meta:intervalos:5:1', 'meta:seguir:7:2', 'meta:funciones:3:1', 'meta:vocab:amor:10', '5.2', 'meta:eco:6:2',
  'meta:acordes:5:1', 'meta:intervalos:6:2', '5.3', 'meta:vocab:dinero:10', '5.4', 'meta:funciones:4:2',
  'meta:absoluto:4:1', 'reto:curso-loop', '5.5', 'meta:intervalos:7:2', 'meta:seguir:8:2', 'meta:acordes:6:1',
  'meta:vocab:noche:20', '5.6', 'meta:eco:7:2', 'meta:absoluto:5:1', '5.7', 'meta:funciones:5:2',
  'meta:vocab:amor:20', 'meta:seguir:9:2', 'reto:ruta-progresiones', 'meta:letra:2', 'reto:curso-cancion-completa',
  'meta:absoluto:2:1', '3.6', 'reto:ruta-melodia', '12.1', '12.2', 'meta:eco:5:2', 'reto:ruta-beats-generos', '12.3',
  '12.4', 'reto:ruta-beats-trap', 'reto:ruta-beats-loop', 'reto:ruta-beats-completo', '3.7', '14.1', '14.2',
  '14.3', '14.4', '14.5', '14.6', '14.7', '14.8', '14.9', '14.10', '14.11',
  '13.1', '13.2', '13.3', '13.4', '13.5', '13.6', '13.7', '13.8', '13.9', '13.10',
  '13.11', '13.12', '13.13', '15.1', '15.2', '15.3', '15.4', '15.5', '15.6', '15.7',
  '15.8', '10.1', '10.2', '10.3', '10.4', '10.5', '6.1', '6.2', '6.3', '6.4', '6.5', '7.1', '7.2', '7.3', '7.4', '7.5', '8.1', '8.2', '8.3', '8.4', '8.5', '9.1', '9.2', '9.3', '9.4',
]

/** Cuántos de ORDEN entraban en cada versión del código (la versión es su posición). Solo se añaden al final. */
export const VERSIONES = [82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136]

const ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const N = 32
const BITS_VERSION = 5
/** Este valor en los 5 bits no es una versión: dice «súmale 31 y sigue leyendo otros 5». Así caben todas y los códigos de antes no cambian. */
const SIGUE = 31

const enBits = (x) => [4, 3, 2, 1, 0].map((b) => (x >> b) & 1)
function bitsVersion(v) {
  return v < SIGUE ? enBits(v) : [...enBits(SIGUE), ...bitsVersion(v - SIGUE)]
}
/** { v, desde }: la versión y dónde acaban sus bits (v = null si el código se acaba antes). */
function leerVersion(bits, desde = 0, suma = 0) {
  if (bits.length < desde + BITS_VERSION) return { v: null, desde }
  const x = bits.slice(desde, desde + BITS_VERSION).reduce((a, b) => a * 2 + b, 0)
  return x === SIGUE ? leerVersion(bits, desde + BITS_VERSION, suma + SIGUE) : { v: suma + x, desde: desde + BITS_VERSION }
}

/** Carácter de control de Luhn mod 32 para una lista de valores 0–31. */
function control(valores) {
  let factor = 2
  let suma = 0
  for (let i = valores.length - 1; i >= 0; i--) {
    let x = factor * valores[i]
    factor = factor === 2 ? 1 : 2
    x = Math.floor(x / N) + (x % N)
    suma += x
  }
  return (N - (suma % N)) % N
}

/**
 * El código de lo hecho. `hecho`: { lecciones, metas, retos } como Set (o listas) de ids y claves.
 * Devuelve el código en grupos de 4 («K7QF-2MZP-9XH»).
 */
export function crearCodigoCamino(hecho) {
  const v = VERSIONES.length - 1
  const si = new Set([
    ...(hecho.lecciones ?? []),
    ...[...(hecho.metas ?? [])].map((k) => `meta:${k}`),
    ...[...(hecho.retos ?? [])].map((k) => `reto:${k}`),
  ])
  const bits = bitsVersion(v)
  const minimo = bits.length
  for (const k of ORDEN.slice(0, VERSIONES[v])) bits.push(si.has(k) ? 1 : 0)
  // Sin los ceros del final (al leer se rellenan): quien empieza tiene un código corto.
  while (bits.length > minimo && bits[bits.length - 1] === 0) bits.pop()
  while (bits.length % 5) bits.push(0)
  const valores = []
  for (let i = 0; i < bits.length; i += 5) valores.push(bits.slice(i, i + 5).reduce((a, b) => a * 2 + b, 0))
  valores.push(control(valores))
  return agrupar(valores.map((x) => ALFABETO[x]).join(''))
}

const agrupar = (t) => t.match(/.{1,4}/g).join('-')

/** Acepta el código como sea (minúsculas, espacios, O por 0, I o L por 1) o el link entero (#/camino/…). '' si no. */
export function limpiarCodigoCamino(texto) {
  const t = String(texto ?? '').trim()
  const enLink = t.match(/#\/camino\/([^\s?#]+)/)
  const limpio = (enLink ? enLink[1] : t)
    .toUpperCase()
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1')
    .replace(/[\s-]+/g, '')
  return /^[0-9A-HJKMNP-TV-Z]{2,}$/.test(limpio) ? agrupar(limpio) : ''
}

/**
 * Lee un código. Devuelve { lecciones, metas, retos } (listas) o lanza un error:
 * 'formato' (no es un código), 'revisa' (una letra mal: el control no cuadra) o 'version' (de una app más nueva).
 */
export function leerCodigoCamino(texto) {
  const limpio = limpiarCodigoCamino(texto).replace(/-/g, '')
  if (!limpio) throw new Error('formato')
  const valores = [...limpio].map((c) => ALFABETO.indexOf(c))
  const datos = valores.slice(0, -1)
  if (control(datos) !== valores[valores.length - 1]) throw new Error('revisa')
  const bits = datos.flatMap(enBits)
  const { v, desde } = leerVersion(bits)
  const n = VERSIONES[v]
  if (!n) throw new Error('version')
  const lecciones = []
  const metas = []
  const retos = []
  ORDEN.slice(0, n).forEach((k, i) => {
    if (bits[desde + i] !== 1) return
    if (k.startsWith('meta:')) metas.push(k.slice(5))
    else if (k.startsWith('reto:')) retos.push(k.slice(5))
    else lecciones.push(k)
  })
  const i = desde + n
  // Lo que sobra al final solo puede ser relleno.
  if (bits.slice(i).some((b) => b === 1)) throw new Error('revisa')
  return { lecciones, metas, retos }
}

/** El link que abre el código en otro dispositivo. */
export function linkCodigoCamino(codigo) {
  const { origin, pathname } = window.location
  return `${origin}${pathname}#/camino/${codigo}`
}
