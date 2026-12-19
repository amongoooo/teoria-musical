// node + Playwright de la Historia de la música (#/historia): datos válidos (padres que existen, presencia y regiones),
// tarjetita en Herramientas, el árbol con sus 99 géneros, las tres capas (tamaño = impacto, mancha = presencia, fondo =
// región), el linaje encendido y la ficha que no tapa el mapa, generaciones según el año de nacimiento (guardado),
// buscar un artista, regiones que se aíslan y nada más ancho que la pantalla. A 375 px en claro y oscuro y a 1280 px.
// Uso: npm run build && npx vite preview --port 4173, luego: node docs/pruebas/historia.mjs [carpeta de capturas]
import { createRequire } from 'node:module'
import { GENEROS, POR_ID, REGION, acomodar, generaciones, linaje, lomasDe } from '../../src/content/historia.js'

const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE ?? 'http://localhost:4173/teoria-musical/'
const CAPTURAS = process.argv[2] ?? null
let fallos = 0
const ok = (cond, texto) => {
  console.log(`${cond ? 'OK   ' : 'FALLA'} ${texto}`)
  if (!cond) fallos++
}

// --- node: los datos
ok(GENEROS.every((g) => g.p.every((p) => POR_ID[p])), 'cada «viene de» existe')
ok(GENEROS.every((g) => g.im >= 1 && g.im <= 10), 'impacto de 1 a 10')
ok(GENEROS.every((g) => g.pr.length >= 2 && g.pr.every(([a, v], i) => v >= 0 && v <= 10 && (i === 0 || a > g.pr[i - 1][0]))), 'presencia ordenada y de 0 a 10')
ok(GENEROS.every((g) => g.rg.length && g.rg.every(([r, w]) => REGION[r] && w >= 1 && w <= 3) && g.rg.some(([, w]) => w === 3)), 'regiones válidas y con un origen')
ok(GENEROS.every((g) => Math.abs(g.pr[0][0] - g.y) <= 2), 'la presencia empieza cuando nace el género')
const reg = linaje('reggaeton')
ok(['dancehall', 'reggae', 'ska', 'rnb', 'africa', 'urbano'].every((id) => reg.has(id)) && !reg.has('techno'), 'linaje del reggaetón: de África a lo urbano, sin el techno')
const L = acomodar(true)
ok(Object.keys(L.pos).length === GENEROS.length, `${GENEROS.length} géneros acomodados`)
const tu = generaciones(2003).find((g) => g.id === 'tu')
ok(tu.a === 2016 && lomasDe(tu).some((g) => g.id === 'urbano'), 'naciste en 2003: tu música incluye lo urbano')

const navegador = await chromium.launch()
for (const [ancho, tema] of [
  [375, 'claro'],
  [375, 'oscuro'],
  [1280, 'claro'],
]) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 800 }, deviceScaleFactor: 1 })
  await ctx.addInitScript((t) => localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema: t })), tema)
  const p = await ctx.newPage()
  const errores = []
  p.on('pageerror', (e) => errores.push(e.message))
  const n = `${ancho} ${tema}`
  const foto = async (nombre) => CAPTURAS && (await p.waitForTimeout(500), await p.screenshot({ path: `${CAPTURAS}/${ancho}-${tema}-${nombre}.png` }))

  await p.goto(`${BASE}#/herramientas`)
  await p.locator('[data-tarjeta-historia]').click()
  await p.waitForSelector('[data-mapa-historia]')
  await p.waitForTimeout(700)
  ok((await p.locator('[data-genero]').count()) === GENEROS.length, `${n}: ${GENEROS.length} géneros en el árbol`)
  ok((await p.locator('[data-presencia]').count()) === GENEROS.length, `${n}: una mancha de presencia por género`)
  ok((await p.locator('[data-region-mancha]').count()) > GENEROS.length, `${n}: manchas de región en el fondo`)
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n}: nada más ancho que la pantalla`)
  const radio = (id) => p.locator(`[data-genero="${id}"] circle`).evaluate((c) => Number(c.getAttribute('r')))
  ok((await radio('hiphop')) > (await radio('citypop')) + 5, `${n}: el hip hop (impacto 10) es más grande que el city pop (3)`)
  await foto('1-arbol')

  // Tocar un género: linaje encendido y ficha.
  await p.locator('[data-genero="reggaeton"]').click()
  await p.waitForSelector('[data-panel-historia="reggaeton"]')
  await p.waitForTimeout(500)
  const op = (id) => p.locator(`[data-genero="${id}"]`).evaluate((g) => Number(getComputedStyle(g).opacity))
  ok((await op('dancehall')) === 1 && (await op('techno')) < 0.5, `${n}: se enciende su linaje y se apaga lo demás`)
  const panel = p.locator('[data-panel-historia]')
  ok(/Impacto en el mundo: 9 de 10/.test(await panel.innerText()), `${n}: la ficha dice su impacto`)
  ok(/Caribe[\s\S]*origen/.test(await panel.innerText()), `${n}: la ficha dice de dónde viene`)
  const caja = await p.locator('[data-genero="reggaeton"] circle').boundingBox()
  const cajaPanel = await panel.boundingBox()
  ok(caja && cajaPanel && (ancho >= 1024 ? caja.x + caja.width < cajaPanel.x : caja.y + caja.height < cajaPanel.y), `${n}: el punto elegido queda a la vista, fuera de la ficha`)
  await foto('2-reggaeton')
  await panel.locator('[data-ir="dancehall"]').click()
  await p.waitForSelector('[data-panel-historia="dancehall"]')
  ok(true, `${n}: «Viene de» salta al dancehall`)
  await p.locator('[aria-label="Cerrar la ficha"]').click()
  await p.waitForSelector('[data-panel-historia]', { state: 'detached' })

  // Capas.
  await p.locator('[data-capa="pr"]').click()
  ok((await p.locator('[data-presencia]').count()) === 0, `${n}: se apaga la capa de presencia`)
  await p.locator('[data-capa="pr"]').click()
  await p.locator('[data-capa="im"]').click()
  ok((await radio('hiphop')) === (await radio('citypop')), `${n}: sin impacto, todos del mismo tamaño`)
  await p.locator('[data-capa="im"]').click()
  await p.locator('[data-region="mexico"]').click()
  await p.waitForTimeout(400)
  ok((await op('mariachi')) === 1 && (await op('kpop')) < 0.5, `${n}: México aísla sus géneros`)
  await foto('3-mexico')
  await p.locator('[data-region="mexico"]').click()

  // Generaciones y año de nacimiento.
  await p.locator('[data-nacimiento]').fill('1990')
  await p.locator('[data-generacion="abu"]').click()
  await p.waitForTimeout(400)
  ok(/1947/.test(await p.locator('[data-generacion="abu"]').innerText()), `${n}: con 1990, los abuelos eran jóvenes desde 1947`)
  ok((await op('rockroll')) === 1 && (await op('trap')) < 0.5, `${n}: los abuelos escuchaban rock and roll, no trap`)
  await p.reload()
  await p.waitForSelector('[data-mapa-historia]')
  ok((await p.locator('[data-nacimiento]').inputValue()) === '1990', `${n}: recuerda el año de nacimiento`)

  // Buscar un artista.
  await p.locator('[data-buscar-historia]').fill('bad bunny')
  await p.locator('[data-resultado="urbano"]').first().click()
  await p.waitForSelector('[data-panel-historia="urbano"]')
  ok(true, `${n}: «Bad Bunny» lleva a Urbano latino`)
  ok(errores.length === 0, `${n}: sin errores (${errores.join(' | ')})`)
  await ctx.close()
}
await navegador.close()
console.log(fallos ? `\n${fallos} FALLAS` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
