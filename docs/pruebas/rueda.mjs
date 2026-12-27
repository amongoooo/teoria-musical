// Prueba la Rueda de acordes (#/rueda) y su tarjetita de Herramientas:
//  - node: en las 12 tonalidades, los 7 acordes de la ventana (mayor y relativa menor) son los de Tonal, bien escritos.
//  - Playwright a 375 px (claro y oscuro), con reducir movimiento y a 1280 px: girar con el dedo (1:1, con inercia y
//    cayendo en un tope), tocar uno de la ventana (suena), uno de fuera (el disco lo trae), el centro (la relativa),
//    flechas y rueda del mouse, dar la vuelta entera, frenar con el dedo, guardar y la tarjetita.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/rueda.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module'
import { Key, Note } from 'tonal'
import { CASILLAS, LUGARES, anguloDe, cifradoDe, kDe, lugarDe, notasDe, raizDe, tonalidadRueda } from '../../src/theory/rueda.js'
import { CIRCULO } from '../../src/theory/escalas.js'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
let fallos = 0
const comprobar = (donde, nombre, ok, detalle = '') => {
  console.log(`${donde} · ${nombre}: ${ok ? 'ok' : `FALLA ${detalle}`}`)
  if (!ok) fallos++
}

// ——— Teoría ———
const mal = []
CIRCULO.forEach((tonica, k) => {
  const dentro = CASILLAS.filter((c) => lugarDe(c, k))
  if (dentro.length !== 7) mal.push(`${tonica}: ${dentro.length} casillas`)
  const { triads, minorRelative } = Key.majorKey(tonica)
  const enMenor = Key.minorKey(minorRelative).natural
  const signos = (s) => s.replace('dim', '°').replace(/#/g, '♯').replace(/b/g, '♭')
  for (const c of dentro) {
    const l = lugarDe(c, k)
    if (cifradoDe(c, k) !== signos(triads[l.grado])) mal.push(`${tonica} ${l.mayor}: ${cifradoDe(c, k)}`)
    // En la relativa menor, el mismo acorde lleva el número de su grado en la menor natural (Tonal: 'bIII' → III).
    const j = enMenor.triads.findIndex((x) => signos(x) === cifradoDe(c, k))
    const n = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'][j]
    if (n !== l.menor) mal.push(`${minorRelative}m ${l.menor}: ${n}`)
    const cromas = [...new Set(notasDe(c, k).map(Note.chroma))].sort()
    const suyas = Key.majorKey(tonica).scale.map(Note.chroma)
    if (cromas.length !== 3 || !cromas.every((x) => suyas.includes(x)) || Note.chroma(notasDe(c, k)[0]) !== Note.chroma(raizDe(c, k))) mal.push(`${tonica} ${l.mayor}: notas`)
  }
  if (kDe(anguloDe(k, 700)) !== k || Math.abs(anguloDe(k, 700) - 700) > 180) mal.push(`${tonica}: ángulo`)
})
comprobar('node', '12 tonalidades × 7 acordes, sus números en mayor y menor y sus notas', !mal.length, mal.join(' | '))
comprobar('node', 'nombres', tonalidadRueda(6, true).nombre === 'Re♯ menor' && tonalidadRueda(7, true).nombre === 'Si♭ menor' && LUGARES.length === 7)

// ——— Pantalla ———
async function parte(navegador, donde, { tema = 'claro', ancho = 375, alto = 740, reducir = false }) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, reducedMotion: reducir ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.addInitScript((t) => localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema: t })), tema)
  const es = (n, ok, d) => comprobar(donde, n, ok, d)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/rueda-${donde}-${n}.png` })
  const tono = () => page.locator('[data-rueda]').getAttribute('data-rueda')
  const llega = async (n, quiere) => {
    await page.waitForSelector(`[data-rueda="${quiere}"]`, { timeout: 3000 }).catch(() => {})
    await espera(700)
    es(n, (await tono()) === quiere, await tono())
  }

  await page.goto(`${BASE}#/herramientas`)
  await page.locator('[data-tarjeta-rueda]').click()
  await page.waitForSelector('[data-rueda]')
  await espera(900)
  es('empieza en Do mayor', (await tono()) === 'Do mayor')
  es('sin scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1), await page.evaluate(() => `${document.documentElement.scrollHeight} > ${innerHeight}`))
  await foto('do')
  const b = await page.locator('[data-rueda]').boundingBox()
  const z = b.width / 424
  es('centrada', Math.abs(b.x + b.width / 2 - ancho / 2) < 1, b.x)
  const en = (r, g) => [b.x + b.width / 2 + z * r * Math.sin((g * Math.PI) / 180), b.y + b.height / 2 - z * r * Math.cos((g * Math.PI) / 180)]
  const arrastra = async (g0, g1, paso, pausa) => {
    await page.mouse.move(...en(150, g0))
    await page.mouse.down()
    for (let g = g0; paso > 0 ? g <= g1 : g >= g1; g += paso) await page.mouse.move(...en(150, g))
    if (pausa) await espera(pausa)
  }
  const giroDe = async () => Number((await page.locator('[data-disco]').getAttribute('transform')).match(/-?[\d.]+/)[0])

  await arrastra(70, 20, -2, 150)
  const medio = await giroDe()
  es('el disco sigue al dedo', Math.abs(medio + 50) < 5, medio)
  await foto('girando')
  await page.mouse.up()
  await llega('suelto cae en un tope (Re)', 'Re mayor')
  es('derecho en su tope', Math.abs((await giroDe()) % 30) < 0.01, await giroDe())

  await page.mouse.click(...en(100, 30))
  await espera(120)
  es('uno de la ventana suena', (await page.locator('[data-suena]').getAttribute('data-lugar')) === 'V' && (await tono()) === 'Re mayor')
  await espera(1200)
  es('y se apaga', (await page.locator('[data-suena]').count()) === 0)

  await page.mouse.click(...en(100, 120))
  await llega('uno de fuera viene (Fa♯)', 'Fa♯ mayor')
  es('bien escrito', (await page.locator('[data-lugar="vii°"] text').textContent()) === 'E♯°')
  await page.mouse.click(...en(5, 0))
  await llega('el centro pasa a la relativa', 'Re♯ menor')
  es('sus números cambian', (await page.locator('[data-numero="vi"]').textContent()) === 'i')
  await foto('menor')

  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await llega('dos flechas seguidas = dos pasos', 'Fa menor')
  await page.mouse.move(...en(150, 0))
  await page.mouse.wheel(0, 100)
  await llega('una muesca del mouse', 'Do menor')
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowLeft')
  await espera(1300)
  es('una vuelta entera regresa', (await tono()) === 'Do menor', await tono())

  // Un jalón rápido sigue girando solo; apoyar el dedo lo frena sin tocar nada.
  if (!reducir) {
    const antes = await giroDe()
    await arrastra(80, 20, -10)
    await page.mouse.up()
    await espera(60)
    await page.mouse.click(...en(100, 100))
    await espera(900)
    es('jalón rápido: avanza y cae en un tope', antes - (await giroDe()) >= 59 && Math.abs((await giroDe()) % 30) < 0.01, `${antes} → ${await giroDe()}`)
  }
  const queda = await tono()
  await page.goto(`${BASE}#/herramientas`)
  await page.waitForSelector('[data-tarjeta-rueda]')
  await espera(500)
  es('la tarjetita recuerda', (await page.locator('[data-tarjeta-rueda]').textContent()).includes(queda), queda)
  if (carpeta) await page.locator('[data-tarjeta-rueda]').screenshot({ path: `${carpeta}/rueda-${donde}-tarjeta.png` })
  await page.reload()
  await page.goto(`${BASE}#/rueda`)
  await page.waitForSelector('[data-rueda]')
  es('se guarda', (await tono()) === queda)
  es('sin errores', !errores.length, errores.join(' | '))
  await ctx.close()
}

const navegador = await chromium.launch()
await Promise.all([
  parte(navegador, 'claro', {}),
  parte(navegador, 'oscuro', { tema: 'oscuro' }),
  parte(navegador, 'quieto', { reducir: true }),
  parte(navegador, 'ancho', { ancho: 1280, alto: 800 }),
])
await navegador.close()
console.log(fallos ? `\n${fallos} FALLAS` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
