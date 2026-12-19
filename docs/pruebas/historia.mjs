// node + Playwright de la Historia de la música (#/historia): datos válidos (padres que existen, presencia y regiones),
// tarjetita en Herramientas, el árbol con sus 99 géneros, las tres capas (tamaño = impacto, mancha = presencia, fondo =
// región), el linaje encendido y la ficha que no tapa el mapa, generaciones según el año de nacimiento (guardado),
// buscar un artista, regiones que se aíslan y nada más ancho que la pantalla. El mapa es el fondo de toda la pantalla, los
// filtros flotan siempre a la vista (también al mover el mapa) y hay zoom: botones, dos dedos y Ctrl + rueda.
// A 375 px en claro y oscuro y a 1280 px.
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
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 800 }, deviceScaleFactor: 1, hasTouch: ancho < 500 })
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

  // El mapa ocupa la pantalla y los filtros siguen a la vista al moverlo.
  const mapa = p.locator('[data-mapa-historia]')
  const cajaMapa = await mapa.boundingBox()
  ok(cajaMapa.width === ancho && cajaMapa.height === 800, `${n}: el mapa es el fondo de toda la pantalla`)
  await mapa.evaluate((w) => w.scrollTo(900, 1500))
  await p.waitForTimeout(200)
  const enPantalla = async (sel) => {
    const b = await p.locator(sel).boundingBox()
    return b && b.y >= 0 && b.y + b.height <= 800 && b.x >= 0 && b.x + b.width <= ancho
  }
  ok((await enPantalla('[data-menu="epoca"]')) && (await enPantalla('[data-menu="region"]')) && (await enPantalla('[data-buscar-historia]')), `${n}: los filtros siguen a la vista al mover el mapa`)
  const anios = (lado) =>
    p.locator(`[data-eje="${lado}"] span`).evaluateAll((ss, w) => ss.filter((e) => { const r = e.getBoundingClientRect(); return /^\d{4}$/.test(e.textContent) && r.left >= 0 && r.right <= w }).map((e) => e.textContent), ancho)
  ok((await anios('arriba')).length >= 1 && (await anios('abajo')).length >= 1, `${n}: los años siguen a la vista arriba y abajo (${(await anios('arriba')).join(' ')})`)
  const b1 = await p.locator('[data-eje="arriba"]').boundingBox()
  const b2 = await p.locator('[data-eje="abajo"]').boundingBox()
  ok(b1.y > 90 && b1.y < 140 && Math.abs(b2.y + b2.height - 800) < 1, `${n}: una tira debajo de los filtros y otra hasta abajo`)
  const etq = await p.locator('[data-mapa-historia] svg > g:last-child').getAttribute('transform')
  ok(/translate\(900/.test(etq), `${n}: los nombres de las familias se quedan a la izquierda`)

  // Zoom con los botones: se aleja y se acerca sin mover el centro.
  const anchoSvg = () => mapa.locator('svg').evaluate((s) => s.getBoundingClientRect().width)
  const a0 = await anchoSvg()
  await p.locator('[data-zoom="menos"]').click()
  await p.waitForTimeout(450)
  const a1 = await anchoSvg()
  ok(Math.abs(a1 / a0 - 1 / 1.4) < 0.02, `${n}: «Alejar» encoge el mapa (${Math.round(a0)} → ${Math.round(a1)} px)`)
  await p.locator('[data-zoom="mas"]').click()
  await p.waitForTimeout(450)
  ok(Math.abs((await anchoSvg()) - a0) < 2, `${n}: «Acercar» lo regresa`)
  if (ancho < 500) {
    // Dos dedos que se separan: acerca.
    const cdp = await ctx.newCDPSession(p)
    const toque = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 187 - d, y: 450, id: 1 }, { x: 187 + d, y: 450, id: 2 }] })
    await toque('touchStart', 40)
    for (const d of [50, 60, 70, 80]) await toque('touchMove', d)
    await toque('touchEnd', 80)
    await p.waitForTimeout(300)
    ok((await anchoSvg()) > a0 * 1.6, `${n}: dos dedos acercan el mapa`)
  } else {
    await p.mouse.move(640, 450)
    await p.keyboard.down('Control')
    await p.mouse.wheel(0, -100)
    await p.keyboard.up('Control')
    await p.waitForTimeout(300)
    ok((await anchoSvg()) > a0 * 1.5, `${n}: Ctrl + rueda acerca el mapa`)
  }
  await p.reload()
  await p.waitForSelector('[data-mapa-historia]')
  await p.waitForTimeout(500)

  // Tocar un género: linaje encendido y ficha.
  await p.locator('[data-genero="reggaeton"] circle').click()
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
  // Spotify: cada artista abre su búsqueda.
  const spotify = panel.locator('[data-spotify]')
  ok((await spotify.count()) >= 4 && /open\.spotify\.com\/search\/Daddy%20Yankee/.test(await panel.locator('[data-spotify="Daddy Yankee"]').getAttribute('href')), `${n}: botones de Spotify con los artistas`)
  ok((await panel.locator('[data-spotify]').first().getAttribute('target')) === '_blank', `${n}: Spotify abre aparte`)
  // Nombres: encima de las líneas y los que no son del linaje, casi apagados.
  const luz = (id) => p.locator(`[data-nombre="${id}"]`).evaluate((t) => Number(getComputedStyle(t).opacity))
  ok((await luz('reggaeton')) === 1 && (await luz('dancehall')) < 1 && (await luz('dancehall')) > (await luz('techno')) && (await luz('techno')) < 0.2, `${n}: el nombre elegido entero, el linaje a media luz y lo demás apagado`)
  ok(
    await p.evaluate(() => {
      const hijos = [...document.querySelector('[data-mapa-historia] svg').children]
      return hijos.indexOf(document.querySelector('[data-nombres]')) > hijos.findLastIndex((e) => e.tagName === 'path')
    }),
    `${n}: los nombres van encima de las líneas`,
  )
  await foto('2-reggaeton')
  await panel.locator('[data-ir="dancehall"]').click()
  await p.waitForSelector('[data-panel-historia="dancehall"]')
  ok(true, `${n}: «Viene de» salta al dancehall`)
  await p.locator('[aria-label="Cerrar la ficha"]').click()
  await p.waitForSelector('[data-panel-historia]', { state: 'detached' })

  // Capas (en su menú flotante).
  await p.locator('[data-menu="capas"]').click()
  await p.locator('[data-capa="pr"]').click()
  ok((await p.locator('[data-presencia]').count()) === 0, `${n}: se apaga la capa de presencia`)
  await p.locator('[data-capa="pr"]').click()
  await p.locator('[data-capa="im"]').click()
  ok((await radio('hiphop')) === (await radio('citypop')), `${n}: sin impacto, todos del mismo tamaño`)
  await p.locator('[data-capa="im"]').click()
  await p.locator('[data-menu="region"]').click()
  await p.locator('[data-region="mexico"]').click()
  await p.waitForTimeout(400)
  ok(/México/.test(await p.locator('[data-menu="region"]').innerText()), `${n}: el botón de Región dice México`)
  ok((await op('mariachi')) === 1 && (await op('kpop')) < 0.5, `${n}: México aísla sus géneros`)
  await foto('3-mexico')
  await p.locator('[data-menu="region"]').click()
  await p.locator('[data-region="mexico"]').click()

  // Generaciones y año de nacimiento.
  await p.locator('[data-menu="epoca"]').click()
  await p.locator('[data-nacimiento]').fill('1990')
  await p.locator('[data-generacion="abu"]').click()
  await p.waitForTimeout(400)
  ok(/Abuelos/.test(await p.locator('[data-menu="epoca"]').innerText()), `${n}: el botón de Época dice Abuelos`)
  await p.locator('[data-menu="epoca"]').click()
  ok(/1947/.test(await p.locator('[data-generacion="abu"]').innerText()), `${n}: con 1990, los abuelos eran jóvenes desde 1947`)
  await p.locator('[data-menu="epoca"]').click()
  ok((await op('rockroll')) === 1 && (await op('trap')) < 0.5, `${n}: los abuelos escuchaban rock and roll, no trap`)
  await p.reload()
  await p.waitForSelector('[data-mapa-historia]')
  await p.locator('[data-menu="epoca"]').click()
  ok((await p.locator('[data-nacimiento]').inputValue()) === '1990', `${n}: recuerda el año de nacimiento`)
  await p.locator('[data-menu="epoca"]').click()

  // Tu familia y tendencias (el libro de arriba).
  await p.locator('[data-boton-mas]').click()
  await p.waitForSelector('[data-panel-mas] [data-familia-historia]')
  ok(/Abuelos[\s\S]*1947/.test(await p.locator('[data-familia-historia]').innerText()), `${n}: «Tu familia» con los abuelos desde 1947`)
  await p.locator('[data-panel-mas] [data-ir]').first().click()
  await p.waitForSelector('[data-panel-historia]')
  await p.waitForSelector('[data-panel-mas]', { state: 'detached' })
  ok(true, `${n}: un género de «Tu familia» abre su ficha (y cierra «Tu familia»)`)
  await p.locator('[aria-label="Cerrar la ficha"]').click()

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
