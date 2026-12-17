// Playwright del CÓDIGO DE TU CAMINO (progress/codigoCamino.js, components/TuProgreso.jsx, pages/AbrirCamino.jsx) y del
// aviso «Instálala» de iPhone (components/AvisoInstalar.jsx). Dos «dispositivos» (contextos): A tiene lecciones, una meta
// medida de su entrenador y un reto de ruta; B escribe el código de A a mano (minúsculas, espacios) y queda con el mismo
// código. También: una letra mal (aviso en oro), el link entero, «ya tienes todo» y la lección que llega completada.
// 375 px, claro y oscuro.
// Uso: npx vite --port 5199   y   node docs/pruebas/camino.mjs [carpeta-de-capturas]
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

const hecha = { paso: 0, completada: true, aciertos: 8, total: 10, fecha: '2026-12-16' }
const PROGRESO_A = { lecciones: { '1.1': hecha, '1.2': hecha, '2.1': hecha, '2.2': { paso: 3 } }, retos: { 'ruta-ritmo': { hecho: true } } }
// Seguir: aprobado el nivel 1 con dificultad 1 → «Seguir · nivel 2» cumplida (se mide, no se guarda).
const RITMO_A = { version: 1, dias: {}, mejorRacha: 0, modos: { seguir: { v: 2, nivel: 2, nivelMax: 2, superado: { 1: 1 }, ventana: [] } } }

async function dispositivo(browser, { tema = 'claro', progreso, ritmo, ua } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 740 }, ...(ua ? { userAgent: ua } : {}) })
  await ctx.addInitScript(
    ({ tema, progreso, ritmo }) => {
      if (sessionStorage.getItem('sembrado')) return
      sessionStorage.setItem('sembrado', '1')
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      if (progreso) localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
      if (ritmo) localStorage.setItem('teoria-musical:ritmo:v1', JSON.stringify(ritmo))
    },
    { tema, progreso, ritmo },
  )
  const page = await ctx.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  return { ctx, page, errores }
}

const progreso = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:progreso:v1') || '{}'))
async function captura(page, nombre) {
  if (carpeta) await page.screenshot({ path: `${carpeta}/${nombre}.png` })
}
async function hasta(fn, ms = 6000) {
  const fin = Date.now() + ms
  while (Date.now() < fin) {
    if (await fn().catch(() => false)) return true
    await espera(120)
  }
  return false
}
async function codigoDe(page) {
  await page.goto(BASE + '#/configuracion')
  const el = page.locator('[data-codigo-camino]')
  await el.waitFor()
  await el.scrollIntoViewIfNeeded()
  return el.getAttribute('data-codigo-camino')
}

const browser = await chromium.launch()
try {
  // ---- A (claro): su código ----
  const A = await dispositivo(browser, { tema: 'claro', progreso: PROGRESO_A, ritmo: RITMO_A })
  const codigoA = await codigoDe(A.page)
  comprobar('A: código corto en grupos de 4', /^[0-9A-Z]{1,4}(-[0-9A-Z]{1,4})*$/.test(codigoA) && codigoA.replace(/-/g, '').length <= 19, codigoA)
  const cuenta = await A.page.locator('[data-cuenta-camino]').textContent()
  comprobar('A: 3 lecciones · 1 meta · 1 reto', cuenta === '3 lecciones · 1 meta · 1 reto', cuenta)
  await captura(A.page, 'camino-1-codigo-claro')
  await A.page.locator('[data-accion-progreso="qr"]').click()
  comprobar('A: QR del link', await hasta(() => A.page.locator('[aria-label="Código QR con el link de tu camino"]').isVisible()))

  // ---- B (oscuro): una letra mal → aviso en oro ----
  const B = await dispositivo(browser, { tema: 'oscuro' })
  const codigoB0 = await codigoDe(B.page)
  comprobar('B: sin nada, «Aún no hay nada que pasar» y sin código', codigoB0 === '' && (await B.page.getByText('Aún no hay nada que pasar').isVisible()), codigoB0)
  const plano = codigoA.replace(/-/g, '')
  const malo = plano.slice(0, 1) + (plano[1] === 'Z' ? 'Y' : 'Z') + plano.slice(2)
  await B.page.locator('#codigo-progreso').fill(malo)
  await B.page.getByRole('button', { name: 'Abrir', exact: true }).click()
  comprobar('B: letra mal → «Una letra no cuadra»', await hasta(() => B.page.getByText('Una letra no cuadra').isVisible()))
  await captura(B.page, 'camino-2-letra-mal-oscuro')

  // ---- B escribe el bueno en minúsculas y con espacios ----
  await B.page.locator('#codigo-progreso').fill(codigoA.toLowerCase().replace(/-/g, ' '))
  await B.page.getByRole('button', { name: 'Abrir', exact: true }).click()
  comprobar('B: va a #/camino/', await hasta(async () => B.page.url().includes('#/camino/' + codigoA)))
  await B.page.locator('[data-accion="abrir-camino"]').waitFor()
  const abre = await B.page.getByLabel('Abre aquí').textContent()
  comprobar('B: «Abre aquí» 3 · 1 · 1', /Lecciones3/.test(abre) && /Metas de rutas1/.test(abre) && /Retos1/.test(abre), abre)
  comprobar('B: fichas M1.1, M1.2, R1.1', (await B.page.getByLabel('Lecciones que se abren').textContent()).includes('M1.1'))
  await captura(B.page, 'camino-3-abre-oscuro')
  await B.page.locator('[data-accion="abrir-camino"]').click()
  comprobar('B: «Se abrió»', await hasta(() => B.page.getByLabel('Se abrió').isVisible()))
  await captura(B.page, 'camino-4-hecho-oscuro')
  const pB = await progreso(B.page)
  comprobar('B: lecciones completadas (otro dispositivo)', ['1.1', '1.2', '2.1'].every((id) => pB.lecciones[id]?.completada && pB.lecciones[id]?.otroDispositivo))
  comprobar('B: la lección a medias NO viaja', !pB.lecciones['2.2'])
  comprobar('B: meta y reto', pB.metas?.['seguir:2:1'] === true && pB.retos['ruta-ritmo']?.hecho === true, JSON.stringify(pB.metas))
  const codigoB = await codigoDe(B.page)
  comprobar('B: ahora tiene el mismo código que A', codigoB === codigoA, `${codigoB} ≠ ${codigoA}`)
  await captura(B.page, 'camino-5-codigo-oscuro')

  // ---- La ruta de ritmo en B: lo de A cuenta ----
  // Ruta de ritmo: 2.1 ✓, «Seguir · nivel 2» ✓ (la meta llegó guardada), 2.2 no → 2/10, igual que en A.
  const avanceRitmo = async (page) => {
    await page.goto(BASE + '#/aprender/rutas')
    await page.waitForSelector('[data-ruta-inicio="ritmo"]')
    return page.getAttribute('[data-ruta-inicio="ritmo"]', 'data-avance')
  }
  const enA = await avanceRitmo(A.page)
  const enB = await avanceRitmo(B.page)
  comprobar('ruta de ritmo: 2/10 en A y en B', enA === '2/10' && enB === '2/10', `A ${enA} · B ${enB}`)

  // ---- El link entero, otra vez: ya tiene todo ----
  await B.page.goto(BASE + '#/camino/' + codigoA)
  comprobar('B: «Aquí ya tienes todo»', await hasta(() => B.page.getByText('Aquí ya tienes todo').isVisible()))

  // ---- Link roto ----
  await B.page.goto(BASE + '#/camino/hola')
  comprobar('Link roto: aviso', await hasta(() => B.page.getByText('No se pudo leer este código').isVisible()))

  // ---- Aviso «Instálala» solo en iPhone sin instalar ----
  await A.page.goto(BASE + '#/')
  await espera(600)
  comprobar('Android/PC: sin aviso', (await A.page.locator('[data-aviso-instalar]').count()) === 0)
  const I = await dispositivo(browser, {
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  })
  await I.page.goto(BASE + '#/')
  comprobar('iPhone: aviso «Instálala»', await hasta(() => I.page.locator('[data-aviso-instalar]').isVisible()))
  await captura(I.page, 'camino-6-aviso-iphone-claro')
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
