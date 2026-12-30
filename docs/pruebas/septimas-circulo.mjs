// Prueba «Séptimas» en la barra de acordes del Círculo de quintas (#/circulo; segunda entrega de la A3.1) y sus novenas (segunda entrega de la A3.2), a 375 px en claro y oscuro:
//  - node (`datos`): la séptima de cada tríada en las tonalidades mayores y menores; lo de fuera, lo ya escrito y los bajos quedan igual;
//  - pantalla: sale con la A3.1, pone y quita sin parar el bucle, respeta lo elegido a mano, «Llevar a…» y «Contestar».
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/septimas-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const { Chord, Note, Scale } = await import('tonal')
const { acordesDeTonalidad, conNovena, mostrarCifrado, sonarCifrado, vestir } = await import('../../src/theory/progresion.js')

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
  const C = { tonica: 'C', menor: false }
  const Am = { tonica: 'A', menor: true }
  const v = (l, t) => l.map((x) => vestir(x, t)).join(' ')
  comprobar(r, 'Do mayor', v(acordesDeTonalidad(C), C) === 'Cmaj7 Dm7 Em7 Fmaj7 G7 Am7 Bm7b5', v(acordesDeTonalidad(C), C))
  comprobar(r, 'La menor, con su sensible', v([...acordesDeTonalidad(Am), 'E', 'G#dim'], Am) === 'Am7 Bm7b5 Cmaj7 Dm7 Em7 Fmaj7 G7 E7 G#dim7', v([...acordesDeTonalidad(Am), 'E', 'G#dim'], Am))
  const igual = ['', 'Bb', 'Fm', 'C7', 'Cmaj7', 'C/E', 'Gsus4', 'Caug', 'D']
  comprobar(r, 'lo demás queda igual', v(igual, C) === igual.join(' '), v(igual, C))
  const malas = []
  for (const tonica of ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'])
    for (const menor of [false, true]) {
      const t = { tonica: menor ? Note.transpose(tonica, '-3m') : tonica, menor }
      const escala = Scale.get(`${t.tonica} ${menor ? 'minor' : 'major'}`).notes.map(Note.chroma)
      for (const a of acordesDeTonalidad(t)) {
        const s = Chord.get(vestir(a, t))
        if (s.notes.length !== 4 || !s.notes.every((n) => escala.includes(Note.chroma(n)))) malas.push(`${t.tonica}: ${a} → ${s.symbol}`)
      }
    }
  comprobar(r, 'las 24 tonalidades: siete acordes de cuatro notas de su escala', !malas.length, malas.join(' | '))
  const n = (l, t) => l.map((x) => conNovena(x, t)).join(' ')
  comprobar(r, 'novenas en Do: iii y vii se quedan en su séptima', n(acordesDeTonalidad(C), C) === 'Cmaj9 Dm9 Em7 Fmaj9 G9 Am9 Bm7b5', n(acordesDeTonalidad(C), C))
  comprobar(r, 'novenas en La menor', n([...acordesDeTonalidad(Am), 'E', 'E7'], Am) === 'Am9 Bm7b5 Cmaj9 Dm9 Em7 Fmaj9 G9 E7 E7', n([...acordesDeTonalidad(Am), 'E', 'E7'], Am))
  comprobar(r, 'novenas: también lo que ya traía séptima; lo de fuera, igual', n(['Dm7', 'G7', 'Cmaj7', 'C7', 'Bb', 'C/E', ''], C) === 'Dm9 G9 Cmaj9 C7 Bb C/E ', n(['Dm7', 'G7', 'Cmaj7', 'C7', 'Bb', 'C/E', ''], C))
  const raras = []
  for (const tonica of ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'])
    for (const a of acordesDeTonalidad({ tonica, menor: false }).map((x) => conNovena(x, { tonica, menor: false })).filter((x) => /9$/.test(x))) {
      const m = sonarCifrado(a).notas.map(Note.midi)
      const nueve = (Note.chroma(Chord.get(a).tonic) + 2) % 12
      if (m.length !== 4 || m.at(-1) % 12 !== nueve || m.at(-1) !== Math.max(...m) || m.at(-1) < 72) raras.push(`${a}: ${m}`)
    }
  comprobar(r, 'la 9 suena arriba, sin la quinta', !raras.length, raras.join(' | '))
  comprobar(r, 'lo demás suena como antes', sonarCifrado('Cmaj7').notas.length === 4 && sonarCifrado('') === null && sonarCifrado('Cadd9').notas.length === 4)
  comprobar(r, 'se lee Bø7', mostrarCifrado('Bm7b5') === 'Bø7')
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/septimas-circulo-${n}-${tema}.png` })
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
  const boton = page.locator('[data-septimas]')
  const suena = () => page.locator('[data-barra-play]').getAttribute('aria-pressed')

  await entrar(['6.1', '6.2'])
  comprobar(r, 'sin la A3.1 no sale', (await boton.count()) === 0)
  await entrar(['7.1'])
  comprobar(r, 'con la A3.1 sale solo', (await boton.count()) === 1 && (await page.locator('[data-melodia]').count()) === 0)
  await entrar(['6.1', '6.2', '6.4', '7.1'])
  await boton.scrollIntoViewIfNeeded()
  await page.click('[data-compases="4"]')
  await boton.click()
  comprobar(r, 'vacía: trae una progresión, ya vestida, y suena', (await acordes()) === 'Cmaj7 G7 Am7 Fmaj7' && (await suena()) === 'true', await acordes())
  await espera(500)
  await page.locator('[data-barra-acordes]').scrollIntoViewIfNeeded()
  await foto('puestas')
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
  comprobar(r, 'sin scroll de lado', ancho <= 376, String(ancho))
  comprobar(r, 'los botones no se cortan', await page.$$eval('[data-septimas], [data-melodia], [data-tocar-encima]', (bs) => bs.length === 3 && bs.every((b) => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().height < 60)))
  await boton.click()
  comprobar(r, 'otro toque las quita, sin parar', (await acordes()) === 'C G Am F' && (await suena()) === 'true', await acordes())
  await page.locator('[data-plantilla="I ♭VII IV I"]').click()
  await boton.click()
  comprobar(r, 'el de fuera queda igual', (await acordes()) === 'Cmaj7 Bb Fmaj7 Cmaj7', await acordes())
  await page.locator('[data-plantilla="I V vi IV"]').click()

  // Uno a mano: se queda como lo pones.
  await page.locator('[data-compas="1"]').click()
  await espera(500)
  await page.locator('[role="dialog"]').locator('input').first().fill('C')
  await page.keyboard.press('Enter')
  await espera(300)
  await page.keyboard.press('Escape')
  await espera(500)
  comprobar(r, 'uno sin séptima, a mano', (await acordes()) === 'C G7 Am7 Fmaj7', await acordes())
  await foto('una-menos')

  // Otra tonalidad
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByRole('button', { name: /^Sol mayor/ }).first().click()
  await espera(500)
  comprobar(r, 'otra tonalidad: suenan igual hasta llevarlos', (await acordes()) === 'C G7 Am7 Fmaj7', await acordes())
  await page.locator('[data-llevar]').click()
  comprobar(r, '«Llevar a Sol mayor» las muda', (await acordes()) === 'G D7 Em7 Cmaj7', await acordes())
  await boton.click()
  comprobar(r, 'y al quitarlas quedan las tríadas', (await acordes()) === 'G D Em C', await acordes())

  // Con la A3.2, el mismo botón sigue a las novenas.
  await entrar(['6.1', '6.2', '7.1', '7.2'])
  await boton.scrollIntoViewIfNeeded()
  await page.click('[data-compases="4"]')
  await boton.click()
  comprobar(r, 'novenas: primero, séptimas', (await acordes()) === 'Cmaj7 G7 Am7 Fmaj7' && /Séptimas/.test(await boton.textContent()), await acordes())
  await page.locator('[data-compas="1"]').click()
  await espera(500)
  await page.locator('[role="dialog"]').locator('input').first().fill('C')
  await page.keyboard.press('Enter')
  await espera(300)
  await page.keyboard.press('Escape')
  await espera(500)
  await boton.click()
  comprobar(r, 'novenas: otro toque, sin parar, y lo elegido a mano se queda', (await acordes()) === 'C G9 Am9 Fmaj9' && (await suena()) === 'true' && /Novenas/.test(await boton.textContent()), await acordes())
  await espera(400)
  await foto('novenas')
  comprobar(r, 'novenas: los nombres se leen enteros', await page.$$eval('[data-compas] .truncate', (l) => l.length === 4 && l.every((x) => x.scrollWidth <= x.clientWidth)))
  comprobar(r, 'novenas: los botones no se cortan', await page.$$eval('[data-septimas], [data-melodia], [data-tocar-encima]', (bs) => bs.length === 3 && bs.every((b) => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().height < 60)))
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByRole('button', { name: /^Sol mayor/ }).first().click()
  await espera(500)
  await page.locator('[data-llevar]').click()
  comprobar(r, 'novenas: «Llevar a Sol mayor» las muda', (await acordes()) === 'G D9 Em9 Cmaj9', await acordes())
  await boton.click()
  comprobar(r, 'novenas: el tercer toque las quita', (await acordes()) === 'G D Em C' && (await suena()) === 'true', await acordes())
  comprobar(r, 'sin errores de página', !errores.length, errores.join(' | '))
  await browser.close()
}

const solo = process.env.SOLO?.split(',') ?? ['datos', 'claro', 'oscuro']
if (solo.includes('datos')) datos()
await Promise.all(solo.filter((x) => x !== 'datos').map((t) => pantallas(t).catch((e) => comprobar((resultados[t] ??= {}), 'llegó al final', false, String(e).slice(0, 400)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
