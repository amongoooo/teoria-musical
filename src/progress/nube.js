// SINCRONIZAR EL PROGRESO EN LA NUBE (pedido del usuario, 2026-12-17: «tengo la app en teléfono y computadora y luego
// pierdo mi progreso»; propuesta aprobada, opción A: https://claude.ai/artifact/H6T2RnBtTx45GZyC2zYzY1).
//
// Cada persona tiene un CÓDIGO SECRETO de 8 palabras (luna-piano-tigre-…): es la llave de su progreso en la nube (Supabase,
// docs/NUBE.md). Sin cuenta ni correo. Lo que se guarda es el mismo paquete de «Tu progreso» (sincronizar.js →
// crearCodigo: lecciones, retos, oído, ritmo, vocabulario, XP y géneros; NUNCA el cuaderno de letras ni las notas de
// Gigantes) y al bajarlo se COMBINA (importar), nunca se reemplaza.
//
// Cuándo: al abrir la app, al volver a ella, al recuperar internet, cada 90 s mientras se ve y unos segundos después de
// cada cambio (se vigilan las claves de localStorage de SINCRONIZADAS). Sin internet todo sigue igual y sube al volver.
// Dos dispositivos a la vez: la nube solo acepta guardar sobre la versión que se leyó (`antes`); si otro guardó en
// medio, se vuelve a leer, combinar y guardar.
//
// localStorage `teoria-musical:nube:v1` = { codigo, remoto (la versión de la nube ya combinada), ultima (ms) }.
import { useSyncExternalStore } from 'react'
import { NUBE } from './nubeConfig.js'
import { crearCodigo, importar, leerCodigo } from './sincronizar.js'

const CLAVE = 'teoria-musical:nube:v1'

/** Las claves de localStorage que viajan: un cambio en ellas programa una subida. */
export const SINCRONIZADAS = new Set([
  'teoria-musical:progreso:v1',
  'teoria-musical:oido:v1',
  'teoria-musical:ritmo:v1',
  'teoria-musical:letras-vocab:v1',
  'teoria-musical:xp:v1',
  'teoria-musical:generos:v1',
])

/** 256 palabras (sin tildes ni ñ, para que vayan bien en un link): 8 al azar = 64 bits. */
export const PALABRAS = [
  'acorde', 'bajo', 'beat', 'bombo', 'caja', 'canto', 'coro', 'disco', 'eco', 'flauta', 'piano', 'ritmo', 'rima',
  'sinte', 'tambor', 'tono', 'verso', 'voz', 'arpa', 'banda', 'blues', 'bolero', 'cumbia', 'funk', 'gaita', 'jazz',
  'mambo', 'metal', 'opera', 'pop', 'punk', 'rock', 'salsa', 'samba', 'soul', 'son', 'tango', 'trap', 'vals', 'agua',
  'aire', 'alba', 'arena', 'arbol', 'ave', 'bahia', 'bosque', 'brisa', 'cielo', 'cima', 'cometa', 'coral', 'delta',
  'duna', 'estrella', 'fuego', 'flor', 'hoja', 'isla', 'lago', 'lava', 'luna', 'lluvia', 'mar', 'monte', 'nieve',
  'nube', 'ola', 'oasis', 'palma', 'pino', 'playa', 'polvo', 'rayo', 'rio', 'roca', 'rocio', 'selva', 'sol', 'sombra',
  'tierra', 'trueno', 'valle', 'viento', 'volcan', 'abeja', 'aguila', 'alce', 'ardilla', 'ballena', 'buho', 'burro',
  'cabra', 'canguro', 'caracol', 'cebra', 'ciervo', 'cisne', 'conejo', 'delfin', 'foca', 'gacela', 'gallo', 'gato',
  'gorila', 'grillo', 'halcon', 'hormiga', 'iguana', 'jaguar', 'jirafa', 'koala', 'leon', 'lince', 'lobo', 'loro',
  'mapache', 'mono', 'morsa', 'mosca', 'nutria', 'oso', 'oveja', 'panda', 'pato', 'perro', 'puma', 'rana', 'raton',
  'tigre', 'topo', 'toro', 'tortuga', 'trucha', 'vaca', 'zorro', 'ajo', 'arroz', 'cafe', 'canela', 'cereza', 'coco',
  'fresa', 'kiwi', 'limon', 'mango', 'mani', 'melon', 'miel', 'nuez', 'pan', 'papa', 'pera', 'pina', 'queso', 'sal',
  'sandia', 'taco', 'tomate', 'trigo', 'uva', 'vainilla', 'ancla', 'barco', 'bota', 'brujula', 'cable', 'camara',
  'campana', 'carta', 'casco', 'cinta', 'cuerda', 'faro', 'globo', 'llave', 'lampara', 'libro', 'mapa', 'mesa',
  'moneda', 'nave', 'papel', 'peine', 'pluma', 'puente', 'radio', 'reloj', 'silla', 'taza', 'tren', 'vela', 'ventana',
  'azul', 'blanco', 'gris', 'rojo', 'rosa', 'verde', 'negro', 'oro', 'plata', 'cobre', 'jade', 'ambar', 'arco',
  'circo', 'dado', 'domino', 'eje', 'fiesta', 'gema', 'hada', 'iman', 'joya', 'kilo', 'lazo', 'magia', 'mago', 'nido',
  'norte', 'sur', 'este', 'oeste', 'onda', 'perla', 'pista', 'plaza', 'prisma', 'pulso', 'radar', 'robot', 'ruta',
  'signo', 'tinta', 'titan', 'trazo', 'turbo', 'vapor', 'zafiro', 'zona', 'menta', 'ostra', 'quena', 'maraca',
  'timbal', 'bongo', 'conga', 'guiro', 'charango', 'marimba', 'ukelele', 'violin', 'tuba', 'oboe', 'cactus',
]
const N_PALABRAS = 8
const ESPERA_CAMBIO = 6000
const CADA = 90000

// La URL y la clave pública pueden venir de variables de Vite (pruebas: VITE_NUBE_URL, VITE_NUBE_CLAVE).
const URL_NUBE = (import.meta.env?.VITE_NUBE_URL || NUBE.url || '').replace(/\/+$/, '')
const CLAVE_NUBE = import.meta.env?.VITE_NUBE_CLAVE || NUBE.clave || ''

/** ¿Hay nube configurada? Sin ella la app no enseña «Sincronizar». */
export const nubeDisponible = () => Boolean(URL_NUBE && CLAVE_NUBE)

// ---------------------------------------------------------------------------
// El código
// ---------------------------------------------------------------------------

const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** Un código nuevo: 8 palabras al azar unidas con guion. */
export function codigoNuevo() {
  const bytes = crypto.getRandomValues(new Uint8Array(N_PALABRAS))
  return Array.from(bytes, (b) => PALABRAS[b]).join('-')
}

/** Acepta el código (con espacios, guiones, mayúsculas o tildes) o el link entero. Devuelve el código limpio o ''. */
export function limpiarCodigoNube(texto) {
  const t = String(texto ?? '').trim()
  const enLink = t.match(/#\/nube\/([^\s/?#]+)/)
  const palabras = sinTildes(enLink ? decodeURIComponent(enLink[1]) : t)
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
  if (palabras.length !== N_PALABRAS || !palabras.every((p) => PALABRAS.includes(p))) return ''
  return palabras.join('-')
}

/** El link que conecta otro dispositivo (#/nube/CÓDIGO). */
export function linkNube(codigo) {
  const { origin, pathname } = window.location
  return `${origin}${pathname}#/nube/${codigo}`
}

// ---------------------------------------------------------------------------
// Estado (lo guardado + la fase, que solo vive en memoria)
// ---------------------------------------------------------------------------

function leerGuardado() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
    if (d && typeof d === 'object' && limpiarCodigoNube(d.codigo) === d.codigo) {
      return { codigo: d.codigo, remoto: typeof d.remoto === 'string' ? d.remoto : null, ultima: Number.isFinite(d.ultima) ? d.ultima : null }
    }
  } catch {
    // Sin localStorage o dañado: sin nube.
  }
  return { codigo: null, remoto: null, ultima: null }
}

// fase: quieto | sincronizando | listo | sin-red | error
let estado = { ...leerGuardado(), fase: 'quieto' }
const oyentes = new Set()

function poner(cambios, { guardar = false } = {}) {
  estado = { ...estado, ...cambios }
  if (guardar) {
    try {
      if (estado.codigo) localStorage.setItem(CLAVE, JSON.stringify({ codigo: estado.codigo, remoto: estado.remoto, ultima: estado.ultima }))
      else localStorage.removeItem(CLAVE)
    } catch {
      // Sin localStorage: solo en memoria.
    }
  }
  oyentes.forEach((fn) => fn())
}

const suscribir = (fn) => {
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}
const leer = () => estado

/** { codigo, ultima, fase } para la pantalla. */
export const useNube = () => useSyncExternalStore(suscribir, leer, leer)
export const estadoNube = () => estado

// ---------------------------------------------------------------------------
// La nube (dos funciones de Supabase: docs/NUBE.md)
// ---------------------------------------------------------------------------

async function rpc(nombre, cuerpo, { keepalive = false } = {}) {
  const cabeceras = { 'Content-Type': 'application/json', apikey: CLAVE_NUBE }
  // Las claves viejas (anon) son un JWT y van también como Bearer; las nuevas (sb_publishable_…) solo en apikey.
  if (CLAVE_NUBE.startsWith('eyJ')) cabeceras.Authorization = `Bearer ${CLAVE_NUBE}`
  const r = await fetch(`${URL_NUBE}/rest/v1/rpc/${nombre}`, {
    method: 'POST',
    headers: cabeceras,
    body: JSON.stringify(cuerpo),
    cache: 'no-store',
    keepalive,
  })
  if (!r.ok) throw Object.assign(new Error('nube'), { status: r.status })
  return r.json()
}

// ---------------------------------------------------------------------------
// Sincronizar
// ---------------------------------------------------------------------------

let enCurso = null
let otraVez = false
let sucio = false
let importando = false
let reloj = null

/**
 * Baja lo de la nube, lo combina con lo de aquí y sube el resultado. Devuelve true si quedó sincronizado. Si ya hay una
 * en curso, se repite al terminar.
 */
export function sincronizar() {
  if (!nubeDisponible() || !estado.codigo) return Promise.resolve(false)
  if (enCurso) {
    otraVez = true
    return enCurso
  }
  clearTimeout(reloj)
  const codigo = estado.codigo
  enCurso = (async () => {
    poner({ fase: 'sincronizando' })
    try {
      for (let intento = 0; intento < 4; intento++) {
        sucio = false
        const [fila] = await rpc('leer_progreso', { c: codigo })
        if (estado.codigo !== codigo) return false
        // Lo de la nube, solo si es una versión que aún no se combinó aquí.
        if (fila?.datos && fila.actualizado !== estado.remoto) {
          const datos = await leerCodigo(fila.datos)
          importando = true
          try {
            importar(datos)
          } finally {
            importando = false
          }
        }
        const local = await crearCodigo()
        if (fila && fila.datos === local) {
          poner({ remoto: fila.actualizado, ultima: Date.now(), fase: 'listo' }, { guardar: true })
          return true
        }
        const version = await rpc('guardar_progreso', { c: codigo, d: local, antes: fila?.actualizado ?? null }, { keepalive: local.length < 60000 })
        if (version) {
          poner({ remoto: version, ultima: Date.now(), fase: 'listo' }, { guardar: true })
          return true
        }
        // Otro dispositivo guardó en medio: se vuelve a leer y combinar.
      }
      throw new Error('conflicto')
    } catch (e) {
      const sinRed = (typeof navigator !== 'undefined' && navigator.onLine === false) || e instanceof TypeError
      poner({ fase: sinRed ? 'sin-red' : 'error' })
      sucio = true
      return false
    } finally {
      enCurso = null
      if (otraVez || sucio) {
        otraVez = false
        // Lo que cambió mientras subía (o lo que no se pudo subir) se intenta otra vez.
        programar(estado.fase === 'listo' ? 1500 : 30000)
      }
    }
  })()
  return enCurso
}

function programar(ms) {
  clearTimeout(reloj)
  reloj = setTimeout(sincronizar, ms)
}

/** Algo del progreso cambió aquí: subirlo en unos segundos. */
function cambio() {
  if (!estado.codigo || importando) return
  sucio = true
  if (!enCurso) programar(ESPERA_CAMBIO)
}

/** Empieza a sincronizar con este código (nuevo o de otro dispositivo): combina los dos progresos. */
export function conectar(codigo) {
  const limpio = limpiarCodigoNube(codigo)
  if (!limpio) return Promise.resolve(false)
  poner({ codigo: limpio, remoto: null, ultima: null, fase: 'quieto' }, { guardar: true })
  return sincronizar()
}

/** Primera vez: un código nuevo con el progreso de este dispositivo. */
export const sincronizarNuevo = () => conectar(codigoNuevo())

/** Este dispositivo deja de sincronizar (su progreso se queda aquí y en la nube). */
export function desconectar() {
  clearTimeout(reloj)
  poner({ codigo: null, remoto: null, ultima: null, fase: 'quieto' }, { guardar: true })
}

// ---------------------------------------------------------------------------
// Arranque (main.jsx)
// ---------------------------------------------------------------------------

let iniciada = false

/** Vigila los cambios del progreso y sincroniza al abrir, al volver y al recuperar internet. */
export function iniciarNube() {
  if (iniciada || !nubeDisponible() || typeof window === 'undefined') return
  iniciada = true
  // Cada escritura en una clave del progreso programa una subida (sin tocar los módulos que guardan).
  try {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      original.call(this, k, v)
      if (SINCRONIZADAS.has(k) && this === window.localStorage) cambio()
    }
  } catch {
    // Sin Storage: no hay nada que vigilar.
  }
  document.addEventListener('visibilitychange', () => {
    if (!estado.codigo) return
    if (document.visibilityState === 'visible') {
      if (!estado.ultima || Date.now() - estado.ultima > 15000) sincronizar()
    } else if (sucio) {
      sincronizar() // al salir: lo último que cambió
    }
  })
  window.addEventListener('online', () => estado.codigo && sincronizar())
  setInterval(() => {
    if (estado.codigo && document.visibilityState === 'visible' && !enCurso) sincronizar()
  }, CADA)
  if (estado.codigo) sincronizar()
}
