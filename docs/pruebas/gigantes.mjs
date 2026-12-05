// Playwright del Laboratorio de Gigantes (#/gigantes): tarjetita en Herramientas, apartados, ficha de canción con
// radar sobre su género, Música | Letra, Tus notas (solo en localStorage), enlaces, artista, géneros y Comparar.
// Uso: npm run build && npx vite preview --port 4173, luego: node docs/pruebas/gigantes.mjs [carpeta de capturas]
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE ?? 'http://localhost:4173/teoria-musical/'
const CAPTURAS = process.argv[2] ?? null
let fallos = 0
const ok = (cond, texto) => {
  console.log(`${cond ? 'OK   ' : 'FALLA'} ${texto}`)
  if (!cond) fallos++
}

const navegador = await chromium.launch()
for (const tema of ['claro', 'oscuro']) {
  const ctx = await navegador.newContext({ viewport: { width: 375, height: 800 }, deviceScaleFactor: 1 })
  await ctx.addInitScript((t) => localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema: t })), tema)
  const p = await ctx.newPage()
  const errores = []
  p.on('pageerror', (e) => errores.push(e.message))
  const foto = async (n) => {
    if (!CAPTURAS) return
    await p.waitForTimeout(1500)
    await p.screenshot({ path: `${CAPTURAS}/${tema}-${n}.png`, fullPage: true })
  }

  await p.goto(`${BASE}#/herramientas`)
  await p.locator('[data-tarjeta-gigantes]').click()
  await p.waitForSelector('[data-gigantes="canciones"]')
  await p.waitForTimeout(600)
  ok((await p.locator('[role=tablist][aria-label="Secciones"]').count()) === 0, `${tema}: sin barra de pestañas encima`)
  ok((await p.locator('[data-tarjeta-cancion]').count()) === 8, `${tema}: 8 canciones en la lista`)
  ok((await p.locator('[data-grupo-artista]').count()) === 5, `${tema}: agrupadas en 5 artistas`)
  const anchoSel = await p.locator('[aria-label="Laboratorio de Gigantes"][role=tablist]').evaluate((el) => el.scrollWidth <= el.clientWidth + 1)
  ok(anchoSel, `${tema}: el selector cabe a 375 px`)
  await foto('1-canciones')

  // Ficha de una canción.
  await p.locator('[data-tarjeta-cancion="frank-ocean--nights"]').click()
  await p.waitForSelector('[data-ficha-cancion="frank-ocean--nights"]')
  ok((await p.locator('[data-ficha-cancion] [data-radar] polygon[stroke-dasharray]').count()) === 1, `${tema}: radar con el género punteado`)
  ok((await p.locator('[data-mayor-diferencia]').count()) === 1, `${tema}: «la mayor diferencia está en…»`)
  await foto('2-ficha')
  await p.locator('[data-segmento="letra"]').click()
  ok((await p.locator('[data-parte="letra"] h3').count()) === 5, `${tema}: la letra con sus 5 apartados`)
  const genius = await p.locator('[data-enlace="genius"]').getAttribute('href')
  const spotify = await p.locator('[data-enlace="spotify"]').getAttribute('href')
  ok(genius.startsWith('https://genius.com/search?q=Frank%20Ocean%20Nights'), `${tema}: enlace a Genius`)
  ok(spotify.startsWith('https://open.spotify.com/search/'), `${tema}: enlace a Spotify`)

  // Tus notas.
  await p.locator('[data-notas] textarea').fill('Apunte de prueba')
  const guardado = await p.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:gigantes:v1')))
  ok(guardado?.notas?.['frank-ocean--nights'] === 'Apunte de prueba', `${tema}: la nota se guarda en localStorage`)
  await p.reload()
  ok((await p.locator('[data-notas] textarea').inputValue()) === 'Apunte de prueba', `${tema}: la nota sigue al recargar`)

  // Comparar con su género.
  await p.locator('[data-comparar-genero]').click()
  await p.waitForSelector('[data-gigantes="comparar"]')
  ok((await p.locator('[data-lado="B"]').innerText()).includes('R&B'), `${tema}: B = su género`)
  await foto('3-comparar')
  await p.locator('[data-lado="B"]').click()
  await p.locator('[data-elegir="c:mac-miller--small-worlds"]').click()
  await p.waitForTimeout(500)
  ok((await p.locator('[data-lado="B"]').innerText()).includes('Small Worlds'), `${tema}: elegir otra canción en B`)
  ok(p.url().includes('comparar/c:frank-ocean--nights/c:mac-miller--small-worlds'), `${tema}: la URL dice qué se compara`)
  await p.locator('[data-intercambiar]').click()
  ok((await p.locator('[data-lado="A"]').innerText()).includes('Small Worlds'), `${tema}: intercambiar A y B`)

  // Artista y géneros.
  await p.goto(`${BASE}#/gigantes/artista/nsqk`)
  await p.waitForSelector('[data-ficha-artista="nsqk"]')
  ok((await p.locator('[data-ficha-artista] li').filter({ hasText: 'Botánica (EP, 2020)' }).count()) === 1, `${tema}: discos sin cortar los paréntesis`)
  await foto('4-artista')
  await p.goto(`${BASE}#/gigantes/generos`)
  await p.waitForSelector('[data-gigantes="generos"]')
  ok((await p.locator('[data-tarjeta-genero]').count()) === 7, `${tema}: 7 perfiles de género`)
  await p.locator('[data-tarjeta-genero="reggaeton"]').click()
  await p.waitForSelector('[data-ficha-genero="reggaeton"]')
  ok((await p.locator('[data-tarjeta-cancion]').count()) === 3, `${tema}: el reggaetón con sus 3 canciones`)
  await foto('5-genero')

  // Desborde lateral en todas las vistas.
  for (const r of ['', '/artistas', '/comparar', '/generos', '/cancion/nsqk--misa', '/artista/frank-ocean', '/genero/altpop']) {
    await p.goto(`${BASE}#/gigantes${r}`)
    await p.waitForTimeout(400)
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth)
    ok(ancho <= 375, `${tema}: sin desborde en #/gigantes${r} (${ancho})`)
  }
  ok(errores.length === 0, `${tema}: sin errores (${errores.join(' | ')})`)
  await ctx.close()
}
await navegador.close()
console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
