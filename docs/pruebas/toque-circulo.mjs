// Prueba «Toque» en la barra de acordes del Círculo de quintas (A3.5, segunda entrega; https://claude.ai/artifact/AGD36y5bVqwMuT3JH2PwFX):
//  - node (`datos`): a 60, 90 y 160 BPM, los tres toques dicen las mismas notas del acorde, la batería no se mueve y un compás que espera llega a la mitad;
//  - a 375 px en claro y oscuro: cuándo sale, que pase por los tres sin parar ni cambiar acordes ni tempo, encima de las demás capas, y que suene.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/toque-circulo.mjs [carpeta-de-capturas]   (SOLO=datos,claro,oscuro)
import { createRequire } from 'node:module'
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
const T = await import('../../src/theory/toques.js')
const { sonarCifrado, suspender } = await import('../../src/theory/progresion.js')
const BATERIA = ['kick', 'snare', 'clap', 'hat']

async function datos() {
  const r = (resultados.datos = {})
  const compas = (q, c, bpm, antes) => [0, 1, 2, 3].flatMap((k) => T.toqueEnBarra(q, c, k, bpm, antes).map((e) => ({ ...e, en: 4 * (k + e.t) })))
  for (const id of T.GENEROS_TOQUE)
    for (const bpm of [60, 90, 160]) {
      const q = T.TOQUES[id]
      const c = sonarCifrado('Am7')
      const todo = compas(q, c, bpm)
      const mano = todo.filter((e) => !BATERIA.includes(e.nota))
      comprobar(r, `${id} a ${bpm}: las mismas notas en cada golpe`, mano.length === q.caen.length * c.notas.length + q.bajo.length && new Set(mano.map((e) => e.nota)).size === new Set([c.bajo, ...c.notas]).size)
      const ms = (e) => ((e.en % 1) * 15000) / bpm
      comprobar(r, `${id} a ${bpm}: la mano tarda lo suyo, no más`, mano.every((e) => ms(e) <= q.tarde + q.abre + 0.001) && todo.every((e) => e.t >= 0 && e.t < 1.25 && e.duracion > 0.05))
      comprobar(r, `${id} a ${bpm}: la batería no se mueve`, todo.filter((e) => ['kick', 'snare', 'clap'].includes(e.nota)).every((e) => Math.abs(e.en - Math.round(e.en)) < 1e-6))
      const sus = suspender(c, 'Am7', 'sus4')
      const llega = compas(q, c, bpm, sus)
      const fuera = c.notas.find((n) => !sus.notas.includes(n))
      const nueva = sus.notas.find((n) => !c.notas.includes(n))
      const golpe = (e) => Math.floor(e.en + 1e-6)
      comprobar(r, `${id} a ${bpm}: si espera, llega justo a la mitad`, Math.min(...llega.filter((e) => e.nota === fuera).map(golpe)) === 8 && llega.filter((e) => e.nota === nueva).every((e) => golpe(e) < 8 && e.en + (e.duracion * bpm) / 15 <= 8.01), JSON.stringify(llega.filter((e) => e.nota === fuera).map((e) => e.en)))
      comprobar(r, `${id} a ${bpm}: en un silencio sigue la batería`, compas(q, null, bpm).length === Object.values(q.patron).flat().length)
    }
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/toque-circulo-${n}-${tema}.png` })
  const entrar = async (ids) => {
    await page.goto(BASE)
    await page.evaluate(([tema, ids]) => {
      localStorage.clear()
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: Object.fromEntries(ids.map((x) => [x, { completada: true }])), retos: {} }))
    }, [tema, ids])
    await page.goto(BASE + '#/circulo')
    await page.reload()
    await page.waitForSelector('[data-barra-acordes]')
    await espera(500)
  }
  const acordes = () => page.$$eval('[data-barra-acordes] [data-compas]', (cs) => cs.map((c) => c.dataset.acorde ?? '').join(' ').trim())
  const tocando = () => page.locator('[data-barra-play]').getAttribute('aria-pressed')
  const toque = () => page.locator('[data-toque]')
  const ancho = () => page.evaluate(() => document.documentElement.scrollWidth)
  const suena = () =>
    page.evaluate(async () => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const a = Object.assign(Tone.getContext().rawContext.createAnalyser(), { fftSize: 32768 })
      Tone.connect(Tone.getDestination(), a)
      const d = new Float32Array(32768)
      let pico = 0
      for (let i = 0; i < 4; i++) {
        await new Promise((z) => setTimeout(z, 700))
        a.getFloatTimeDomainData(d)
        for (const x of d) pico = Math.max(pico, Math.abs(x))
      }
      return pico
    })

  await entrar(['7.1', '7.2', '7.3', '7.4'])
  comprobar(r, 'sin la A3.5 no sale', (await toque().count()) === 0)

  await entrar(['6.1', '6.2', '6.4', '7.1', '7.2', '7.3', '7.4', '7.5'])
  await page.click('[data-compases="4"]')
  comprobar(r, 'empieza sostenido', (await toque().getAttribute('data-toque')) === '0' && (await toque().textContent()) === 'Toque')
  await toque().click()
  await espera(300)
  comprobar(r, 'con la barra vacía, una plantilla, y suena', (await acordes()) === 'C G Am F' && (await tocando()) === 'true' && (await toque().textContent()) === 'Lo-fi', await acordes())
  const bpm = await page.locator('[data-bpm]').getAttribute('data-bpm')
  for (const nombre of ['Lo-fi', 'Neo-soul', 'R&B']) {
    comprobar(r, `${nombre}: se oye y no llega al techo`, (await toque().textContent()) === nombre && ((p) => p > 0.03 && p < 1)(await suena()), await toque().textContent())
    comprobar(r, `${nombre}: sin scroll de lado, y nada más cambia`, (await ancho()) <= 376 && (await acordes()) === 'C G Am F' && (await tocando()) === 'true' && (await page.locator('[data-bpm]').getAttribute('data-bpm')) === bpm)
    await toque().scrollIntoViewIfNeeded()
    await foto(nombre.replace('&', ''))
    await toque().click()
    await espera(200)
  }
  comprobar(r, 'y de vuelta a sostenido, sin parar', (await toque().getAttribute('data-toque')) === '0' && (await tocando()) === 'true')

  await toque().click()
  for (const capa of ['[data-septimas]', '[data-septimas]', '[data-voces]', '[data-melodia]']) await page.locator(capa).click()
  await espera(300)
  comprobar(r, 'encima de Novenas, Voces y Melodía', (await acordes()) === 'Cmaj9 G9 Am9 Fmaj9' && (await tocando()) === 'true' && (await toque().getAttribute('data-toque')) === '1' && ((p) => p > 0.03 && p < 1)(await suena()), await acordes())
  comprobar(r, 'con todo abierto, sin scroll de lado', (await ancho()) <= 376, String(await ancho()))
  comprobar(r, 'el cabezal sigue corriendo', await page.waitForSelector('[data-compas="3"][data-suena]', { timeout: 12000 }).then(() => true, () => false))
  await foto('capas')
  await page.locator('[data-tocar-encima]').click()
  await espera(500)
  comprobar(r, 'también con «Tocar encima»', (await tocando()) === 'true')
  await page.reload()
  await page.waitForSelector('[data-toque]')
  await toque().click()
  await page.locator('[data-vaciar-todo]').click()
  await espera(200)
  comprobar(r, '«Vaciar» lo quita', (await toque().getAttribute('data-toque')) === '0' && (await acordes()) === '')
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
