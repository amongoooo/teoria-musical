// Prueba la barra de acordes del explorador del círculo (#/circulo), en node y con Playwright a 375 px en claro y oscuro:
//  - node: cifrados escritos (F#07 = F♯°7, ø, minúsculas, barra), números romanos en mayor y menor (♭VII en oro,
//    ♯iv°7, la sensible sin ♯, inversiones 6 · 6/4 · 6/5…), plantillas en cada tonalidad y transportar.
//  - Pantalla: 4 · 8 · 16 compases, plantilla I–V–vi–IV → C G Am F y su línea; escribir F#07 en la hoja; nota + tipo;
//    los 7 de la tonalidad; ‹ › entre compases; Vaciar = silencio; cambiar a Sol mayor cambia los números y ofrece
//    «Llevar a Sol mayor»; La menor lee i VI III VII; Reproducir mueve el cabezal y prende nodos; el tempo.
//  - Piano libre (#/piano): «Acorde» abre la misma hoja (sin flechas), el acorde marca sus teclas y «Escuchar» las señala.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/barra-acordes.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module'
import { acordeDeRomano, llenarConPlantilla, mostrarCifrado, normalizarCifrado, romanoEn, transportar } from '../../src/theory/progresion.js'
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

// ——— 1) Teoría (node) ———
{
  const r = (resultados.teoria = {})
  const C = { tonica: 'C', menor: false }
  const Am = { tonica: 'A', menor: true }
  const rom = (x, t = C) => {
    const n = romanoEn(normalizarCifrado(x), t)
    return n ? n.romano + n.cifras : null
  }
  comprobar(r, 'F#07 = F♯°7', normalizarCifrado('F#07') === 'F#dim7' && mostrarCifrado('F#dim7') === 'F♯°7')
  comprobar(r, 'ø, °, minúsculas y ♭', normalizarCifrado('Bø') === 'Bm7b5' && normalizarCifrado('B°') === 'Bdim' && normalizarCifrado('am') === 'Am' && normalizarCifrado('B♭7') === 'Bb7')
  comprobar(r, 'lo que no se entiende = null', normalizarCifrado('hola') === null && normalizarCifrado('') === '')
  const enDo = ['C', 'Am', 'F', 'G7', 'Dm7', 'Cmaj7', 'Bdim', 'Bb', 'Ab', 'G#', 'F#07', 'E'].map((x) => rom(x)).join(' ')
  comprobar(r, 'romanos en Do', enDo === 'I vi IV V7 ii7 Imaj7 vii° ♭VII ♭VI ♯V ♯iv°7 III', enDo)
  comprobar(r, 'inversiones', ['C/E', 'G/D', 'G7/B', 'G7/D', 'G7/F'].map((x) => rom(x)).join(' ') === 'I6 V64 V765 V743 V742')
  const enLa = ['Am', 'F', 'C', 'G', 'E7', 'G#dim', 'Bdim', 'Dm'].map((x) => rom(x, Am)).join(' ')
  comprobar(r, 'romanos en La menor (sensible sin ♯)', enLa === 'i VI III VII V7 vii° ii° iv', enLa)
  comprobar(r, 'fuera de la tonalidad sin función', romanoEn('Bb', C).funcion === null && !romanoEn('Bb', C).dentro && romanoEn('G7', C).funcion === 'D')
  comprobar(r, 'acordeDeRomano', ['vi', 'V7', 'ii7', 'Imaj7', 'vii°', '♭VII'].map((x) => acordeDeRomano(x, C)).join(' ') === 'Am G7 Dm7 Cmaj7 Bdim Bb')
  comprobar(r, 'plantilla en Re', llenarConPlantilla('I V vi IV', 8, { tonica: 'D' }).join(' ') === 'D A Bm G D A Bm G')
  comprobar(r, 'plantilla menor en Mi', llenarConPlantilla('i VI III VII', 4, { tonica: 'E', menor: true }).join(' ') === 'Em C G D')
  comprobar(r, 'transportar Do → Sol', ['C', 'Am', 'Bb', 'F#dim7', 'G7/B'].map((x) => transportar(x, 'C', 'G')).join(' ') === 'G Em F C#dim7 D7/F#')
}

// ——— 2) Pantalla ———
for (const tema of ['claro', 'oscuro']) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2, hasTouch: true })
  const foto = (n, completa = false) => carpeta && page.screenshot({ path: `${carpeta}/barra-${n}-${tema}.png`, fullPage: completa })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  await page.goto(BASE + '#/herramientas')
  await page.evaluate((tema) => {
    localStorage.clear()
    localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
  }, tema)
  await page.goto(BASE + '#/circulo')
  await page.reload()
  await espera(800)

  const casillas = () => page.$$eval('[data-barra-acordes] [data-compas]', (cs) => cs.map((c) => c.dataset.acorde ?? ''))
  const linea = () => page.$$eval('[data-progresion] [data-romano]', (rs) => rs.map((x) => x.dataset.romano).join(' '))

  const barra = page.locator('[data-barra-acordes]')
  await barra.scrollIntoViewIfNeeded()
  comprobar(r, '8 compases vacíos al entrar', (await casillas()).length === 8 && (await casillas()).every((x) => !x))
  await page.click('[data-compases="4"]')
  // Las que sobran se van con un resorte: se espera a que salgan.
  await page.waitForFunction(() => document.querySelectorAll('[data-barra-acordes] [data-compas]').length === 4, null, { timeout: 3000 }).catch(() => {})
  comprobar(r, '4 compases', (await casillas()).length === 4, String((await casillas()).length))
  await page.click('[data-compases="16"]')
  await espera(300)
  comprobar(r, '16 compases', (await casillas()).length === 16)
  await page.click('[data-compases="8"]')
  await espera(300)

  // Plantilla.
  await page.click('[data-plantilla="I V vi IV"]')
  await espera(400)
  comprobar(r, 'plantilla I–V–vi–IV → C G Am F ×2', (await casillas()).join(' ') === 'C G Am F C G Am F', (await casillas()).join(' '))
  comprobar(r, 'línea I V vi IV', (await linea()) === 'I V vi IV I V vi IV', await linea())
  comprobar(r, 'función en cada casilla', (await page.$$eval('[data-barra-acordes] [data-funcion]', (fs) => fs.map((f) => f.dataset.funcion).slice(0, 4).join(''))) === 'TDTS')
  await barra.scrollIntoViewIfNeeded()
  await foto('plantilla')

  // Escribir F#07 en el compás 5.
  await page.click('[data-compas="5"]')
  await espera(500)
  comprobar(r, 'hoja abierta en el compás 5', (await page.textContent('[data-hoja-acorde]')).includes('Compás 5 de 8'))
  await page.fill('[data-escribir]', 'F#07')
  await espera(300)
  comprobar(r, 'F#07 en la casilla', (await casillas())[4] === 'F#dim7')
  comprobar(r, 'la hoja dice ♯iv°7 con bombilla', (await page.getAttribute('[data-hoja-acorde] [data-romano]', 'data-romano')) === '♯iv°7')
  await page.fill('[data-escribir]', 'F#0x')
  await espera(200)
  comprobar(r, 'lo que no se entiende: aviso en oro', (await page.locator('[data-no-entiendo]').count()) === 1 && (await casillas())[4] === 'F#dim7')
  await foto('hoja-escribir')

  // ›, nota + tipo.
  await page.click('[aria-label="Compás siguiente"]')
  await espera(300)
  comprobar(r, '› pasa al compás 6', (await page.textContent('[data-hoja-acorde]')).includes('Compás 6 de 8'))
  await page.click('[data-raiz="Bb"]')
  await page.click('[data-tipo="maj7"]')
  await espera(300)
  comprobar(r, 'nota Si♭ + maj7 = Bbmaj7', (await casillas())[5] === 'Bbmaj7', (await casillas())[5])
  await page.click('[data-diatonico="Dm"]')
  await espera(200)
  comprobar(r, 'los 7 de Do: Dm', (await casillas())[5] === 'Dm')
  await page.click('[data-vaciar]')
  await espera(200)
  comprobar(r, 'Vaciar = silencio', (await casillas())[5] === '' && (await page.textContent('[data-hoja-acorde]')).includes('Silencio'))
  await page.click('[data-listo]')
  await espera(500)
  comprobar(r, 'línea con el ♯iv°7 en oro', (await linea()) === 'I V vi IV ♯iv°7 vi IV', await linea())
  await barra.scrollIntoViewIfNeeded()
  await foto('fuera')

  // Otra tonalidad: los números cambian y sale «Llevar a…».
  await page.locator('[data-nodo="G"]').scrollIntoViewIfNeeded()
  await page.click('[data-nodo="G"]')
  await espera(500)
  comprobar(r, 'en Sol: IV I ii ♭VII', (await linea()).startsWith('IV I ii ♭VII'), await linea())
  comprobar(r, 'sale «Llevar a Sol mayor»', (await page.locator('[data-llevar]').textContent())?.includes('Sol mayor'))
  await page.click('[data-llevar]')
  await espera(400)
  comprobar(r, 'llevados a Sol', (await casillas()).slice(0, 4).join(' ') === 'G D Em C' && (await linea()).startsWith('I V vi IV'), (await casillas()).join(' '))
  comprobar(r, 'el botón se va', (await page.locator('[data-llevar]').count()) === 0)
  await page.click('[data-nodo="Em"]')
  await espera(400)
  comprobar(r, 'relativa: sin «Llevar a…» y en menor', (await page.locator('[data-llevar]').count()) === 0 && (await linea()).startsWith('III VII i VI'), await linea())
  comprobar(r, 'plantillas menores', (await page.locator('[data-plantilla="i VI III VII"]').count()) === 1)

  // Reproducir: el cabezal avanza y prende nodos; tempo.
  await page.click('[data-plantilla="i VI III VII"]')
  await page.click('[data-compases="4"]')
  for (let i = 0; i < 8; i++) await page.click('[aria-label="Más rápido"]')
  comprobar(r, 'tempo 130', (await page.getAttribute('[data-bpm]', 'data-bpm')) === '130')
  await page.click('[data-barra-play]')
  const vistos = new Set()
  let prendidos = 0
  for (let k = 0; k < 40; k++) {
    await espera(100)
    const s = await page.$$eval('[data-barra-acordes] [data-suena]', (cs) => cs.map((c) => c.dataset.compas))
    s.forEach((x) => vistos.add(x))
    prendidos = Math.max(prendidos, (await page.$$('[data-nodo][data-suena]')).length)
  }
  comprobar(r, 'el cabezal recorre los compases', vistos.size >= 3, [...vistos].join(','))
  comprobar(r, 'los nodos del acorde se prenden', prendidos >= 3, String(prendidos))
  await barra.scrollIntoViewIfNeeded()
  await foto('sonando')
  await page.click('[data-barra-play]')
  await espera(300)
  comprobar(r, 'Parar', (await page.$$('[data-barra-acordes] [data-suena]')).length === 0)
  await page.click('[data-vaciar-todo]')
  await espera(300)
  comprobar(r, 'Vaciar todo', (await casillas()).every((x) => !x) && (await page.locator('[data-progresion]').count()) === 0)

  // Piano libre: escribir un acorde y escucharlo.
  await page.goto(BASE + '#/piano')
  await espera(700)
  comprobar(r, 'piano: sin acorde al entrar', (await page.getAttribute('[data-acorde-libre]', 'data-acorde-libre')) === '')
  await page.click('[data-escuchar-acorde]')
  await espera(500)
  comprobar(r, 'piano: Escuchar sin acorde abre la hoja', (await page.locator('[data-hoja-acorde]').count()) === 1)
  comprobar(r, 'piano: la hoja sin flechas ni compás', (await page.locator('[aria-label="Compás siguiente"]').count()) === 0 && (await page.textContent('[data-hoja-acorde]')).includes('Sin acorde'))
  await page.fill('[data-escribir]', 'Cmaj7')
  await espera(300)
  await page.click('[data-listo]')
  await espera(500)
  const marcadas = await page.$$eval('[data-marcada]', (ts) => ts.map((t) => t.dataset.note).join(' '))
  comprobar(r, 'piano: Cmaj7 marca Do Mi Sol Si', marcadas === 'C4 E4 G4 B4', marcadas)
  await foto('piano')
  await page.click('[data-meter-acorde]')
  await espera(500)
  // La hoja usa la última tonalidad del círculo (Mi menor, con ♯): ahí Si♭ se escribe La♯.
  await page.click('[data-raiz="A#"]')
  await page.click('[data-tipo="7"]')
  await espera(200)
  await page.click('[data-listo]')
  await espera(500)
  comprobar(r, 'piano: nota + tipo = A#7', (await page.getAttribute('[data-acorde-libre]', 'data-acorde-libre')) === 'A#7')
  comprobar(r, 'piano: Escuchar no falla', (await page.locator('[data-escuchar-acorde]').click().then(() => true)))
  comprobar(r, 'sin errores en la consola', !errores.length, errores.join(' | '))
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `${fallos} FALLAS` : 'Todo bien')
process.exit(fallos ? 1 : 0)
