// Prueba «Tocar encima» en el Círculo de quintas (#/circulo; segunda entrega de la M3.1), en node y a 375 px en claro y oscuro:
//  - node: qué notas son de un acorde (con ♭, con bajo aparte, silencio) y qué teclas se prenden;
//  - audio en vivo: sostener, soltar al instante, dos dedos sobre el acorde sin cortarlo;
//  - no sale sin la M3.1; con ella, abre con la barra vacía y suena; las teclas prendidas siguen al acorde; dentro = celeste, fuera = oro;
//    soltar no corta el bucle; barra y teclado a la vista; cerrar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/tocar-encima.mjs [carpeta-de-capturas]   (SOLO=audio | claro | oscuro)
import { createRequire } from 'node:module'
import { enAcorde, notasDeCifrado } from '../../src/theory/progresion.js'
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

{
  const r = (resultados.datos = {})
  const de = (a) => ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].filter((x) => enAcorde(a, x + '5')).join(' ')
  comprobar(r, 'C, B♭ y F♯°7', de('C') === 'C E G' && de('Bb') === 'D F A#' && de('F#dim7') === 'C D# F# A', [de('C'), de('Bb'), de('F#dim7')].join(' | '))
  comprobar(r, 'el bajo aparte también es del acorde', de('C/D') === 'C D E G' && Boolean(notasDeCifrado('C/D')), de('C/D'))
  comprobar(r, 'en silencio nada está fuera', enAcorde('', 'F4'))
}

// ——— Audio en vivo: el sinte del teclado sobre los acordes del bucle ———
if (!process.env.SOLO || process.env.SOLO.includes('audio')) {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  await page.goto(BASE)
  await page.mouse.click(5, 5)
  const m = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    await Tone.start()
    const { bucleCompases, vozMelodia } = await import('/teoria-musical/src/audio/engine.js')
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    const lee = Tone.getContext().createAnalyser()
    lee.fftSize = 4096
    Tone.connect(Tone.getDestination().output, lee)
    const mide = () => {
      const t = new Float32Array(lee.fftSize)
      lee.getFloatTimeDomainData(t)
      return { pico: Math.max(...t.map(Math.abs)), rms: Math.sqrt(t.reduce((s, y) => s + y * y, 0) / t.length) }
    }
    const o = {}
    vozMelodia.on('E5')
    await espera(1200)
    o.sostenida = mide()
    vozMelodia.off('E5')
    await espera(900)
    o.soltada = mide()
    for (const n of ['C5', 'D5', 'E5', 'C5']) {
      vozMelodia.on(n)
      vozMelodia.off(n)
    }
    await espera(1200)
    o.instantanea = mide()
    const b = bucleCompases(() => [{ nota: ['C3', 'C4', 'E4', 'G4'], t: 0, duracion: 2.5, velocity: 0.35 }], { bpm: 90 })
    await espera(900)
    vozMelodia.on('E4')
    vozMelodia.on('G4')
    await espera(300)
    o.juntos = mide()
    vozMelodia.off('E4')
    vozMelodia.off('G4')
    await espera(500)
    o.acorde = mide()
    b.parar()
    return o
  })
  comprobar(r, 'suena mientras se sostiene y calla al soltar', m.sostenida.rms > 0.003 && m.soltada.rms < 1e-3, JSON.stringify(m))
  comprobar(r, 'soltar en el mismo instante no deja notas colgadas', m.instantanea.rms < 1e-3, String(m.instantanea.rms))
  comprobar(r, 'un dedo se oye sobre el acorde (a menos de 8 dB) y todo queda bajo el techo', m.juntos.pico < 0.95 && m.sostenida.rms > m.acorde.rms * 0.4, JSON.stringify(m))
  comprobar(r, 'soltar las mismas notas no corta el acorde', m.acorde.rms > 1e-3, String(m.acorde.rms))
  await browser.close()
}

for (const tema of ['claro', 'oscuro'].filter((x) => !process.env.SOLO || process.env.SOLO.includes(x))) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: carpeta ? 2 : 1, hasTouch: true })
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/encima-${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const entrar = async (lecciones) => {
    await page.goto(BASE + '#/herramientas')
    await page.evaluate(([tema, lecciones]) => {
      localStorage.clear()
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones, retos: {} }))
    }, [tema, lecciones])
    await page.goto(BASE + '#/circulo')
    await page.reload()
    await page.waitForSelector('[data-barra-acordes]')
    await espera(500)
  }
  await entrar({})
  comprobar(r, 'sin la M3.1 no sale', (await page.locator('[data-tocar-encima]').count()) === 0)
  await entrar({ 6.1: { completada: true } })
  await page.locator('[data-tocar-encima]').scrollIntoViewIfNeeded()
  await foto('boton')
  await page.click('[data-tocar-encima]')
  const acorde = (a) => page.waitForFunction((x) => document.querySelector('[data-encima]')?.dataset.encima === x, a, { timeout: 12000 })
  const prendidas = () => page.$$eval('[data-encima] [data-suave]', (t) => t.map((x) => x.dataset.note).sort().join(' '))
  await acorde('C')
  comprobar(r, 'con la barra vacía pone I–V–vi–IV y suena', (await page.$$eval('[data-compas]', (c) => c.slice(0, 4).map((x) => x.dataset.acorde).join(' '))) === 'C G Am F')
  comprobar(r, 'C prende Do Mi Sol en dos octavas', (await prendidas()) === 'C4 C5 E4 E5 G4 G5', await prendidas())
  comprobar(r, 'dice el que sigue', (await page.textContent('[data-encima-sigue]')) === 'G')
  await espera(700)
  const cajas = await page.evaluate(() => {
    const y = (s) => document.querySelector(s).getBoundingClientRect()
    return { barra: y('[data-compas="1"]').top, fin: y('[data-compas="8"]').bottom, panel: y('[data-encima]').top, abajo: y('[data-encima]').bottom, ancho: document.documentElement.scrollWidth }
  })
  comprobar(r, 'los compases y el teclado, a la vista', cajas.barra >= 0 && cajas.fin <= cajas.panel && cajas.abajo <= 741 && cajas.ancho <= 375, JSON.stringify(cajas))

  // Se presiona sobre la parte de abajo de una blanca y se mira su estado mientras sigue el dedo.
  const presiona = async (nota) => {
    const b = await page.locator(`[data-encima] [data-note="${nota}"]`).boundingBox()
    await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.85)
    await page.mouse.down()
    await espera(120)
    return page.locator(`[data-encima] [data-note="${nota}"]`).evaluate((e) => (e.dataset.fuera ? 'oro' : 'dentro'))
  }
  await acorde('G')
  comprobar(r, 'al cambiar el acorde cambian las teclas', (await prendidas()) === 'B4 B5 D4 D5 G4 G5', await prendidas())
  comprobar(r, 'Re sobre G: dentro', (await presiona('D5')) === 'dentro')
  await foto('dentro')
  await acorde('Am')
  comprobar(r, 'la misma Re, sostenida hasta Am: en oro', (await page.locator('[data-encima] [data-note="D5"][data-fuera]').count()) === 1)
  await foto('oro')
  await page.mouse.up()
  await espera(150)
  comprobar(r, 'al soltar se apaga', (await page.locator('[data-encima] [data-fuera]').count()) === 0)
  comprobar(r, 'soltar no para el bucle', (await page.getAttribute('[data-encima-play]', 'aria-pressed')) === 'true')
  await acorde('F')
  await page.click('[data-encima-play]')
  await espera(300)
  comprobar(r, 'parado: sin acorde, nada prendido ni en oro', (await prendidas()) === '' && (await presiona('B4')) === 'dentro')
  await page.mouse.up()
  await page.click('[data-encima-play]')
  await acorde('C')
  await page.click('[data-encima-cerrar]')
  await espera(700)
  comprobar(r, 'cerrar baja el teclado y la progresión sigue', (await page.locator('[data-encima]').count()) === 0 && (await page.getAttribute('[data-barra-play]', 'aria-pressed')) === 'true')
  comprobar(r, 'el botón vuelve', (await page.locator('[data-tocar-encima]').count()) === 1)
  comprobar(r, 'sin errores en la consola', !errores.length, errores.join(' | '))
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `${fallos} FALLAS` : 'Todo bien')
process.exit(fallos ? 1 : 0)
