// Prueba «Voces» en la barra de acordes del Círculo de quintas (#/circulo; segunda entrega de la A3.4), a 375 px en claro y oscuro:
//  - node (`datos`): sin mover nada, las notas de siempre; todos los tipos de acorde caben; «Llevar a…» no cambia los hilos; con «Espera» solo se mueve la tercera;
//  - pantalla: sale con la A3.4, subir y bajar suena, es una capa, silencios, 8 compases, «Séptimas», «Llevar a…» y «Contestar».
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/voces-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const { Note } = await import('tonal')
const { acordesDeTonalidad, conNovena, normalizarCifrado, puedeEsperar, sonarCifrado, suspender, transportar, vestir } = await import('../../src/theory/progresion.js')
const { acordeDe, lugarDe, mudarVoces, sonarVoces } = await import('../../src/theory/vocesCirculo.js')
const { hilo, lugares, voces } = await import('../../src/theory/voces.js')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const resultados = {}
let fallos = 0
const comprobar = (r, nombre, ok, detalle = '') => {
  r[nombre] = ok ? 'ok' : `FALLA ${detalle}`
  if (!ok) fallos++
}
const TONICAS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']
const cromas = (l) => [...new Set(l.map(Note.chroma))].sort((a, b) => a - b).join()

function datos() {
  const r = (resultados.datos = {})
  const tipos = ['', 'm', 'dim', 'aug', '7', 'maj7', 'm7', 'm7b5', 'dim7', '6', 'm6', 'sus4', 'sus2', 'add9', '9', 'maj9', 'm9', '11', '13', '5', '7#9', '7sus4', '/E', 'm/G']
  const malos = []
  for (const k of TONICAS)
    for (const tipo of tipos) {
      const norm = normalizarCifrado(k + tipo)
      if (!norm) continue
      const ac = acordeDe(norm)
      const [siempre, ahora] = [sonarCifrado(norm), sonarVoces(norm)]
      const l = lugares(ac)
      if (l.length < (tipo === '5' ? 1 : 2) || ahora.bajo !== siempre.bajo || Note.midi(ac.bajo) !== Note.midi(siempre.bajo) || cromas(ahora.notas) !== cromas(siempre.notas)) malos.push(`${norm} ${l.length} ${ahora.bajo}/${siempre.bajo} ${ahora.notas}`)
      if (!l.every((m) => cromas(sonarVoces(norm, m).notas) === cromas(siempre.notas))) malos.push(`${norm}: pierde una nota`)
      if (!ahora.notas.every((n) => Note.midi(n) >= 55 && Note.midi(n) <= 77)) malos.push(`${norm}: se sale ${ahora.notas}`)
    }
  comprobar(r, 'las 12 raíces y 24 tipos: mismas notas, mismo bajo y al menos dos lugares', !malos.length, malos.slice(0, 5).join(' | '))
  comprobar(r, 'sin mover, desde Do4 como siempre', ['C', 'G', 'Am7', 'Fmaj7'].every((x) => sonarVoces(x).notas[0] === sonarCifrado(x).notas[0]))
  comprobar(r, 'silencio', sonarVoces('') === null && acordeDe('') === null)

  const mudan = []
  const claseHilos = (l, pos) => l.slice(1).map((b, i) => { const [x, y] = [l[i], b].map((a, k) => voces(acordeDe(a), lugarDe(acordeDe(a), pos[i + k]))); return [...new Set(x.map((n, v) => `${escalon(n, l[i])}${hilo(n, y[v])}`))].sort().join() }).join('|')
  const escalon = (n, a) => (Note.chroma(n) - Note.chroma(acordeDe(a).bajo) + 12) % 12
  const loop = ['C', 'Am', 'F', 'G']
  for (const viste of [(x) => x, vestir, conNovena])
    for (const a of TONICAS) {
      const l = loop.map((x) => viste(x, { tonica: 'C', menor: false }))
      const pos = { 1: 60, 2: 60, 3: 62 }
      const mudados = l.map((x) => transportar(x, 'C', a))
      const nuevas = mudarVoces(l, pos, 'C', a)
      if (claseHilos(l, pos) !== claseHilos(mudados, nuevas)) mudan.push(`${a} ${mudados}: ${JSON.stringify(nuevas)}`)
    }
  comprobar(r, '«Llevar a…»: los hilos no cambian', !mudan.length, `${mudan.length} ${mudan.slice(0, 3).join(' | ')}`)
  comprobar(r, 'sin nada movido, nada que mudar', Object.keys(mudarVoces(loop, {}, 'C', 'G')).length === 0)

  const mal = []
  for (const tonica of TONICAS)
    for (const x of acordesDeTonalidad({ tonica, menor: false }).flatMap((a) => [a, vestir(a, { tonica, menor: false })]).filter(puedeEsperar))
      for (const m of lugares(acordeDe(x)))
        for (const e of ['sus4', 'sus2']) {
          const c = sonarVoces(x, m)
          const s = suspender(c, x, e)
          const d = c.notas.map((n, i) => Note.midi(s.notas[i]) - Note.midi(n)).filter(Boolean)
          if (!d.length || new Set(d).size !== 1 || Math.abs(d[0]) > 2) mal.push(`${x} ${m} ${e}`)
        }
  comprobar(r, 'con «Espera», en cualquier posición, solo se mueve la tercera', !mal.length, mal.slice(0, 4).join(' | '))
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/voces-circulo-${n}-${tema}.png` })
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
  const pos = () => page.locator('[data-voces-circulo]').getAttribute('data-voces-circulo')
  const hilos = () => page.$$eval('[data-hilos] [data-hilo]', (l) => l.map((x) => x.dataset.hilo[0]).join(''))
  const mueve = async (c, d) => {
    await page.locator(`[data-mueve="${c},${d}"]`).click()
    await espera(120)
  }
  const tocando = () => page.locator('[data-barra-play]').getAttribute('aria-pressed')

  await entrar(['7.1', '7.2', '7.3'])
  comprobar(r, 'sin la A3.4 no sale', (await page.locator('[data-voces]').count()) === 0)

  await entrar(['6.1', '6.2', '6.4', '7.1', '7.2', '7.3', '7.4'])
  await page.click('[data-compases="4"]')
  await page.locator('[data-voces]').click()
  await espera(300)
  comprobar(r, 'con la barra vacía, una plantilla', (await acordes()) === 'C G Am F' && (await pos()) === '60,62,60,60', `${await acordes()} ${await pos()}`)
  comprobar(r, 'abrir no la hace sonar', (await tocando()) === 'false')
  await page.locator('[data-barra-acordes]').scrollIntoViewIfNeeded()
  await foto('abierto')
  await mueve(1, -1)
  comprobar(r, 'bajar un acorde lo hace sonar', (await pos()) === '60,59,60,60' && (await tocando()) === 'true', await pos())
  comprobar(r, 'se enciende el que suena', await page.waitForSelector('[data-carril="1"][data-va]', { timeout: 7000 }).then(() => true, () => false))
  comprobar(r, 'sus notas con su octava, y su bajo', /Si3/.test(await page.locator('[data-hilos] svg').textContent()) && /Bajo Sol2/.test(await page.locator('[data-hilos]').textContent()), await page.locator('[data-hilos]').textContent())
  const caja = await page.locator('[data-carril="3"]').boundingBox()
  await page.mouse.move(caja.x + 30, caja.y + 100)
  await page.mouse.down()
  await page.mouse.move(caja.x + 30, caja.y + 60, { steps: 5 })
  await page.mouse.up()
  await espera(150)
  comprobar(r, 'también con el dedo', (await pos()) === '60,59,60,65', await pos())
  const triada = await pos()

  await page.locator('[data-septimas]').click()
  await espera(200)
  comprobar(r, 'con «Séptimas», cada uno se queda en su lugar', (await acordes()) === 'Cmaj7 G7 Am7 Fmaj7' && (await pos()) === triada, `${await acordes()} ${await pos()}`)
  await page.locator('[data-septimas]').click()
  await espera(200)
  comprobar(r, 'con «Novenas»', /^\d+,\d+,\d+,\d+$/.test(await pos()) && (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376, await pos())
  await foto('novenas')
  await page.locator('[data-septimas]').click()
  await espera(200)
  comprobar(r, 'y al quitarlas, como estaban', (await pos()) === triada && (await acordes()) === 'C G Am F', await pos())

  await page.locator('[data-voces]').click()
  await espera(200)
  comprobar(r, 'al cerrar, los acordes siguen igual', (await acordes()) === 'C G Am F' && (await page.locator('[data-voces-circulo]').count()) === 0 && (await tocando()) === 'true')
  await page.locator('[data-voces]').click()
  await espera(200)
  comprobar(r, 'al volver, donde los dejaste', (await pos()) === triada, await pos())

  const antes = await hilos()
  const clases = (h) => [...new Set(h)].sort().join('')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByRole('button', { name: /^Re mayor/ }).first().click()
  await espera(400)
  await page.locator('[data-llevar]').click()
  await espera(300)
  comprobar(r, '«Llevar a Re mayor» muda todo y los hilos no cambian', (await acordes()) === 'D A Bm G' && clases(await hilos()) === clases(antes), `${await acordes()} ${await pos()} ${await hilos()} ${antes}`)

  await page.locator('[data-melodia]').click()
  await espera(300)
  await page.locator('[data-melodia-circulo]').scrollIntoViewIfNeeded()
  const mudadas = await pos()
  const l = await page.locator('[data-melodia-circulo] svg').first().boundingBox()
  await page.mouse.move(l.x + l.width * 0.3, l.y + l.height * 0.4)
  await page.mouse.down()
  await page.mouse.move(l.x + l.width * 0.8, l.y + l.height * 0.6, { steps: 8 })
  await page.mouse.up()
  await page.locator('[data-contestar]').click()
  await espera(400)
  comprobar(r, '«Contestar» repite también sus voces', (await pos()).startsWith(`${mudadas},${mudadas.split(',').slice(0, 2).join()}`), await pos())
  await page.locator('[data-voces-circulo] [data-vista="1"]').click()
  await espera(150)
  comprobar(r, 'ocho compases: los otros cuatro, con sus orillas', (await page.locator('[data-hilos] svg').getAttribute('aria-label')).startsWith('D:') && (await hilos()).length === 20, await hilos())
  await page.locator('[data-contestar="deshacer"]').click()
  await espera(300)
  comprobar(r, 'y «Deshacer» regresa', (await pos()) === mudadas, await pos())

  await page.locator('[data-vaciar-todo]').click()
  await espera(200)
  await page.locator('[data-compas="2"]').click()
  await espera(450)
  await page.locator('[data-escribir]').fill('F#7')
  await page.keyboard.press('Enter')
  await espera(200)
  await page.keyboard.press('Escape')
  await espera(450)
  comprobar(r, 'un acorde entre silencios', /^-,\d+,-,-$/.test(await pos()) && (await page.locator('[data-mueve]').count()) === 2 && (await hilos()) === '', `${await pos()} ${await hilos()}`)
  await foto('silencios')
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map(async (p) => { try { await partes[p]() } catch (e) { comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)) } }))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
