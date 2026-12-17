// Playwright de la NUBE del progreso (progress/nube.js, components/SincronizarNube.jsx, pages/ConectarNube.jsx) y del aviso
// «Instálala» de iPhone. Una nube FALSA en memoria (page.route con la misma lógica que las funciones de docs/NUBE.md) y dos
// «dispositivos» (contextos): sincronizar, conectar con el link, combinar, cambios que suben solos, conflicto, sin
// internet, desconectar, link roto, pegar las 8 palabras. 375 px, claro y oscuro.
// Uso: VITE_NUBE_URL=https://nube-prueba.supabase.co VITE_NUBE_CLAVE=sb_publishable_prueba npx vite --port 5199
//      y   node docs/pruebas/nube.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const resultados = {}
let fallos = 0
const comprobar = (nombre, ok, detalle = '') => {
  resultados[nombre] = ok ? 'ok' : `FALLA ${detalle}`
  if (!ok) fallos++
}

// ---- La nube falsa ----
const filas = new Map() // codigo → { datos, actualizado }
const llamadas = []
let sinRed = false
let conflictos = 0 // cuántos guardados devuelven null (otro dispositivo guardó en medio)
let reloj = 0
const ahora = () => `2026-12-17 10:00:${String(++reloj).padStart(2, '0')}.123456+00`
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' }

async function nube(route) {
  const req = route.request()
  if (sinRed) return route.abort('internetdisconnected')
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS })
  const nombre = req.url().split('/rpc/')[1]
  const b = JSON.parse(req.postData() || '{}')
  llamadas.push({ nombre, apikey: req.headers().apikey })
  const json = (x) => route.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(x) })
  if (nombre === 'leer_progreso') {
    const f = filas.get(b.c)
    return json(f ? [{ datos: f.datos, actualizado: f.actualizado }] : [])
  }
  if (nombre === 'guardar_progreso') {
    if (!/^[a-z]+(-[a-z]+){7}$/.test(b.c)) return route.fulfill({ status: 400, headers: CORS, body: '{}' })
    const f = filas.get(b.c)
    if (conflictos > 0 && f) {
      conflictos--
      f.actualizado = ahora() // otro dispositivo guardó justo antes
      return json(null)
    }
    if (b.antes == null ? f : !f || f.actualizado !== b.antes) return json(null)
    const t = ahora()
    filas.set(b.c, { datos: b.d, actualizado: t })
    return json(t)
  }
  return route.fulfill({ status: 404, headers: CORS, body: '{}' })
}

const leccion = (id) => ({ paso: 0, completada: true, aciertos: 8, total: 10, fecha: '2026-12-16' })

async function dispositivo(browser, { tema = 'claro', progreso, ua } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 740 }, ...(ua ? { userAgent: ua } : {}) })
  await ctx.route('https://nube-prueba.supabase.co/**', nube)
  await ctx.addInitScript(
    ({ tema, progreso }) => {
      if (sessionStorage.getItem('sembrado')) return
      sessionStorage.setItem('sembrado', '1')
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      if (progreso) localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
    },
    { tema, progreso },
  )
  const page = await ctx.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  return { ctx, page, errores }
}

// Avanza una lección como lo haría la app (la memoria del progreso se refresca con el evento \`storage\`).
const avanzar = (page, id, valor) =>
  page.evaluate(
    ({ id, valor }) => {
      const k = 'teoria-musical:progreso:v1'
      const p = JSON.parse(localStorage.getItem(k))
      p.lecciones[id] = valor
      localStorage.setItem(k, JSON.stringify(p))
      window.dispatchEvent(new StorageEvent('storage', { key: k }))
    },
    { id, valor },
  )
const lecciones = (page) => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('teoria-musical:progreso:v1') || '{}').lecciones || {}).sort())
const estado = (page) => page.locator('[data-nube-estado]').getAttribute('data-nube-estado')
async function captura(page, nombre) {
  if (carpeta) await page.screenshot({ path: `${carpeta}/${nombre}.png`, fullPage: false })
}
async function hasta(fn, ms = 10000) {
  const fin = Date.now() + ms
  while (Date.now() < fin) {
    if (await fn()) return true
    await espera(150)
  }
  return false
}

const browser = await chromium.launch()
try {
  // ---- Dispositivo A (claro): empieza a sincronizar ----
  const A = await dispositivo(browser, { tema: 'claro', progreso: { lecciones: { '1.1': leccion() }, retos: {} } })
  await A.page.goto(BASE + '#/configuracion')
  const empezar = A.page.locator('[data-nube-accion="empezar"]')
  await empezar.scrollIntoViewIfNeeded()
  comprobar('A: sale «Sincronizar este dispositivo»', await empezar.isVisible())
  await captura(A.page, 'nube-1-sin-conectar-claro')
  await empezar.click()
  comprobar('A: sincronizado', await hasta(async () => (await estado(A.page).catch(() => null)) === 'listo'))
  comprobar('A: subió una fila', filas.size === 1)
  comprobar('A: manda la clave pública', llamadas.every((l) => l.apikey === 'sb_publishable_prueba'))
  await A.page.locator('[data-nube-accion="otro"]').click()
  const codigo = await A.page.locator('[data-nube-codigo]').getAttribute('data-nube-codigo')
  comprobar('A: código de 8 palabras', /^[a-z]+(-[a-z]+){7}$/.test(codigo ?? ''), codigo)
  comprobar('A: QR del link', await A.page.locator('[data-nube="conectado"] svg, [data-nube="conectado"] canvas').first().isVisible())
  await A.page.locator('[data-nube-codigo]').scrollIntoViewIfNeeded()
  await captura(A.page, 'nube-2-conectado-claro')

  // ---- Dispositivo B (oscuro): abre el link ----
  const B = await dispositivo(browser, { tema: 'oscuro', progreso: { lecciones: { '1.2': leccion() }, retos: {} } })
  await B.page.goto(BASE + '#/nube/' + codigo)
  await B.page.locator('[data-nube-accion="conectar"]').waitFor()
  await captura(B.page, 'nube-3-conectar-oscuro')
  await B.page.locator('[data-nube-accion="conectar"]').click()
  comprobar('B: «Ahora tienes»', await hasta(() => B.page.getByText('Ahora tienes').isVisible()))
  await captura(B.page, 'nube-4-hecho-oscuro')
  comprobar('B: tiene 1.1 y 1.2', JSON.stringify(await lecciones(B.page)) === '["1.1","1.2"]', JSON.stringify(await lecciones(B.page)))

  // ---- A recibe lo de B al volver a abrir ----
  await A.page.reload()
  comprobar('A: recibe 1.2 al abrir', await hasta(async () => (await lecciones(A.page)).includes('1.2')))

  // ---- Un cambio en A sube solo ----
  const antes = filas.get(codigo).actualizado
  await avanzar(A.page, '1.3', { paso: 2 })
  comprobar('A: el cambio sube solo', await hasta(() => filas.get(codigo).actualizado !== antes, 12000))
  await B.page.reload()
  comprobar('B: recibe 1.3', await hasta(async () => (await lecciones(B.page)).includes('1.3')))

  // ---- Conflicto: otro guardó en medio → vuelve a leer y guarda ----
  conflictos = 1
  const n = llamadas.filter((l) => l.nombre === 'guardar_progreso').length
  await avanzar(B.page, '1.4', { paso: 1 })
  comprobar('B: tras el conflicto guarda', await hasta(() => filas.get(codigo).datos && llamadas.filter((l) => l.nombre === 'guardar_progreso').length >= n + 2, 12000))
  await A.page.reload()
  comprobar('A: recibe 1.4', await hasta(async () => (await lecciones(A.page)).includes('1.4')))

  // ---- Sin internet ----
  await A.page.goto(BASE + '#/configuracion')
  await A.page.locator('[data-nube="conectado"]').scrollIntoViewIfNeeded()
  sinRed = true
  await avanzar(A.page, '1.5', { paso: 1 })
  comprobar('A: sin internet, aviso en oro', await hasta(async () => (await estado(A.page).catch(() => null)) === 'sin-red', 12000))
  await captura(A.page, 'nube-5-sin-red-claro')
  sinRed = false
  await A.page.evaluate(() => window.dispatchEvent(new Event('online')))
  comprobar('A: al volver internet, sube', await hasta(async () => (await estado(A.page).catch(() => null)) === 'listo'))
  await B.page.reload()
  comprobar('B: recibe 1.5', await hasta(async () => (await lecciones(B.page)).includes('1.5')))

  // ---- Desconectar ----
  await A.page.getByText('Dejar de sincronizar aquí').click()
  await A.page.locator('[data-nube-accion="desconectar"]').click()
  comprobar('A: desconectado', await A.page.locator('[data-nube="sin-conectar"]').isVisible())
  comprobar('A: conserva su progreso', (await lecciones(A.page)).includes('1.5'))

  // ---- Pegar las 8 palabras (con espacios y mayúsculas) ----
  await A.page.locator('#codigo-nube').fill(codigo.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('  '))
  await A.page.getByRole('button', { name: 'Conectar', exact: true }).click()
  comprobar('A: pegar lleva a #/nube/', await hasta(async () => A.page.url().includes('#/nube/' + codigo)))

  // ---- Link roto ----
  await B.page.goto(BASE + '#/nube/luna-piano')
  comprobar('Link roto: aviso', await hasta(() => B.page.getByText('Este link no sirve').isVisible()))

  // ---- Configuración en oscuro (conectado) ----
  await B.page.goto(BASE + '#/configuracion')
  await B.page.locator('[data-nube="conectado"]').scrollIntoViewIfNeeded()
  await hasta(async () => (await estado(B.page).catch(() => null)) === 'listo')
  await captura(B.page, 'nube-6-conectado-oscuro')

  // ---- Aviso «Instálala» solo en iPhone sin instalar ----
  await A.page.goto(BASE + '#/')
  comprobar('Android/PC: sin aviso', (await A.page.locator('[data-aviso-instalar]').count()) === 0)
  const I = await dispositivo(browser, {
    tema: 'claro',
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  })
  await I.page.goto(BASE + '#/')
  comprobar('iPhone: aviso «Instálala»', await hasta(() => I.page.locator('[data-aviso-instalar]').isVisible()))
  await captura(I.page, 'nube-7-aviso-iphone-claro')
  await I.page.getByRole('button', { name: 'Cerrar aviso' }).click()
  await espera(500)
  await I.page.reload()
  await espera(800)
  comprobar('iPhone: cerrado no vuelve', (await I.page.locator('[data-aviso-instalar]').count()) === 0)

  for (const [i, d] of [A, B, I].entries()) comprobar(`sin errores de página (${'ABI'[i]})`, d.errores.length === 0, d.errores.join(' | '))
} finally {
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `${fallos} FALLAS` : 'Todo bien')
process.exit(fallos ? 1 : 0)
