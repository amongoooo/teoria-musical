// Prueba «Escenas» en la barra de acordes del Círculo (#/circulo; segunda entrega de la A4.5), en node y a 375 px en claro y oscuro:
//  - node: qué cuenta como escena, volver a una en otra tonalidad y en qué compás entra;
//  - no sale sin la A4.5; la 2 empieza como copia, cada una con lo suyo, entra en el siguiente compás con otro número de compases y con «Final», y «Llevar a…» y «Vaciar» solo tocan la que se ve.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/escenas-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
import { alVolver, entraEn, tieneAlgo } from '../../src/theory/escenasCirculo.js'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const resultados = {}
let fallos = 0
const comprobar = (r, nombre, ok, detalle = '') => {
  r[nombre] = ok ? 'ok' : `FALLA ${detalle}`
  if (!ok) fallos++
}

function datos() {
  const r = (resultados.datos = {})
  const [C, Am, G] = [['C', 'C'], ['Am', 'C'], ['G', 'G']].map(([id, mayor]) => ({ id, mayor }))
  const e = (x) => ({ acordes: ['C', '', '', ''], n: 4, melodia: [null], modal: null, origen: null, de: C, ...x })
  comprobar(r, 'qué cuenta', tieneAlgo(e()) && !tieneAlgo(null) && !tieneAlgo(e({ acordes: ['', '', '', '', 'C'] })) && tieneAlgo(e({ acordes: [''], melodia: [3] })))
  comprobar(r, 'en la misma tonalidad, igual', alVolver(e(), C).origen === null && !('de' in alVolver(e(), C)))
  comprobar(r, 'en otra, se acuerda de dónde viene', alVolver(e(), G).origen === C && alVolver(e({ origen: Am }), G).origen === Am)
  comprobar(r, 'con las mismas notas, no hace falta', alVolver(e(), Am).origen === null && alVolver(e({ de: G, origen: C }), C).origen === null)
  comprobar(r, 'un modo se queda en su casa', alVolver(e({ modal: { modo: 'dorico' } }), G).origen === null)
  comprobar(r, 'en qué compás entra', entraEn(2, 4) === 2 && entraEn(5, 4) === 1)
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/escenas-circulo-${n}-${tema}.png` })
  const entrar = async (ids, ruta = 'circulo', tonalidad = 'C') => {
    await page.goto(BASE)
    await page.evaluate(([tema, ids, tonalidad]) => {
      localStorage.clear()
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      localStorage.setItem('teoria-musical:circulo:v1', JSON.stringify({ tonalidad }))
      localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: Object.fromEntries(ids.map((x) => [x, { completada: true }])), retos: {} }))
    }, [tema, ids, tonalidad])
    await page.goto(BASE + '#/' + ruta)
    await page.reload()
    await page.waitForSelector(ruta === 'circulo' ? '[data-barra-acordes]' : '[data-piano-libre]')
    await espera(400)
  }
  const acordes = () => page.$$eval('[data-compas]', (l) => l.map((e) => e.dataset.acorde ?? '-').slice(0, 4).join(' '))
  const toca = async (s) => (await page.locator(s).click(), await espera(400))
  const nodo = async (n) => (await page.locator(`[data-nodo="${n}"]`).dispatchEvent('pointerdown'), await espera(600))
  const estado = (d) => page.getAttribute(`[data-${d}]`, `data-${d}`)
  const suena = async () => (await page.getAttribute('[data-barra-play]', 'aria-pressed')) === 'true'
  const calla = async () => ((await suena()) && (await toca('[data-barra-play]')))

  await entrar(['3.5', '8.2', '8.4'])
  comprobar(r, 'sin la A4.5 no sale', (await page.locator('[data-escenas]').count()) === 0)

  await entrar(['3.5', '6.1', '6.2', '7.1', '7.2', '7.3', '7.4', '7.5', '8.2', '8.3', '8.4', '8.5'])
  await page.locator('[role=tab]', { hasText: /^4$/ }).click()
  await toca('[data-plantilla="I V vi IV"]')
  comprobar(r, 'al empezar, solo la 1', (await estado('escenas')) === '1' && (await page.textContent('[data-escena="2"]')) === '2' && (await page.textContent('[data-escena="1"]')).includes('mayor'), await page.textContent('[data-escena="1"]'))
  await toca('[data-escena="2"]')
  comprobar(r, 'la 2 empieza como copia, y suena', (await estado('escenas')) === '2' && (await acordes()) === 'C G Am F' && (await suena()))
  await toca('[data-vaiven=dorico]')
  comprobar(r, 'la 2 pasa a su modo', (await acordes()) === 'Cm F Cm F' && (await page.textContent('[data-escena="2"]')).includes('dórico') && (await page.textContent('[data-escena="1"]')).includes('mayor'), await acordes())
  // A 90 BPM, un compás dura 2,67 s: se pide al empezar uno y entra en el que sigue
  const compas = () => page.locator('[data-compas][data-suena]').getAttribute('data-compas').catch(() => null)
  const otro = async () => {
    const a = await compas()
    await page.waitForFunction((x) => { const q = document.querySelector('[data-compas][data-suena]')?.dataset.compas; return q && q !== x }, a, { timeout: 6000 })
    return Number(await compas())
  }
  const antes = await otro()
  await page.locator('[data-escena="1"]').click()
  await espera(300)
  comprobar(r, 'mientras suena, espera', (await estado('escenas')) === '2' && (await page.locator('[data-escena="1"][data-pide]').count()) === 1 && (await acordes()) === 'Cm F Cm F')
  await page.locator('[data-escenas]').scrollIntoViewIfNeeded()
  await foto('pide')
  const despues = await otro()
  comprobar(r, 'entra en el siguiente compás, donde iba', (await estado('escenas')) === '1' && (await acordes()) === 'C G Am F' && despues === (antes % 4) + 1 && (await page.locator('[data-pide]').count()) === 0, `${antes} ${despues} ${await acordes()}`)
  // Arrepentirse, y callar antes de que entre
  await page.locator('[data-escena="2"]').click()
  await page.locator('[data-escena="1"]').click()
  await espera(150)
  comprobar(r, 'tocar la que suena lo cancela', (await page.locator('[data-pide]').count()) === 0)
  await otro()
  await page.locator('[data-escena="2"]').click()
  await toca('[data-barra-play]')
  comprobar(r, 'si se calla, queda puesta la que pediste', (await estado('escenas')) === '2' && !(await suena()))
  // La 3: con otro largo, melodía y final; el tempo y el toque son de todas
  await toca('[data-escena="3"]')
  await calla()
  await toca('[data-plantilla="I vi IV V"]')
  await page.locator('[role=tab]', { hasText: /^8$/ }).click()
  await toca('[data-final]')
  await calla()
  for (let k = 0; k < 14; k++) await page.locator('button[aria-label="Más rápido"]').click()
  await toca('[data-toque]')
  await calla()
  comprobar(r, 'la 3, con lo suyo', (await page.locator('[data-compas]').count()) === 8 && (await estado('final')) === '1')
  await toca('[data-escena="1"]')
  await page.waitForFunction(() => document.querySelectorAll('[data-compas]').length === 4, null, { timeout: 2000 }).catch(() => null)
  comprobar(r, 'la 1 no cambió; tempo y toque sí', (await page.locator('[data-compas]').count()) === 4 && (await estado('final')) === '0' && (await estado('toque')) === '1' && (await estado('bpm')) === '160' && (await acordes()) === 'C G Am F', JSON.stringify([await page.locator('[data-compas]').count(), await estado('final'), await estado('toque'), await estado('bpm'), await acordes()]))
  await otro()
  await page.locator('[data-escena="3"]').click()
  await page.waitForFunction(() => document.querySelector('[data-escenas]').dataset.escenas === '3', null, { timeout: 4000 })
  await page.waitForFunction(() => document.querySelector('[data-barra-play]').getAttribute('aria-pressed') === 'false', null, { timeout: 14000 }).catch(() => null)
  comprobar(r, 'con «Final», llega a la casa y para', !(await suena()) && (await estado('escenas')) === '3')
  await foto('tres')
  // Otra tonalidad: cada una se lleva aparte
  await nodo('G')
  await toca('[data-llevar]')
  await toca('[data-escena="1"]')
  await calla()
  comprobar(r, 'la 1 se quedó en Do y se ofrece llevarla', (await acordes()) === 'C G Am F' && (await page.textContent('[data-llevar]')).includes('Sol'), await acordes())
  await toca('[data-vaciar-todo]')
  comprobar(r, 'vaciar solo toca la que se ve', (await acordes()) === '- - - -' && (await estado('toque')) === '1', await acordes())
  await toca('[data-escena="3"]')
  await calla()
  comprobar(r, 'tocar otra con la 1 vacía', (await page.locator('[data-compas]').count()) === 8 && (await page.getAttribute('[data-compas="1"]', 'data-acorde')) === 'G')
  const alto = await page.locator('[data-escena="2"]').evaluate((b) => b.offsetHeight)
  comprobar(r, 'botones grandes', alto >= 44, String(alto))
  comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)
  comprobar(r, 'sin errores', !errores.length, errores.join(' | '))
  await browser.close()
}

const solo = process.env.SOLO?.split(',') ?? ['datos', 'claro', 'oscuro']
if (solo.includes('datos')) datos()
await Promise.all(['claro', 'oscuro'].filter((x) => solo.includes(x)).map((x) => pantallas(x).catch((e) => { resultados[x].error = String(e).slice(0, 300); fallos++ })))
for (const [k, r] of Object.entries(resultados)) {
  const malas = Object.entries(r).filter(([, v]) => v !== 'ok')
  console.log(`${k}: ${Object.keys(r).length - malas.length}/${Object.keys(r).length}`, malas.length ? malas : 'todo bien')
}
process.exit(fallos ? 1 : 0)
