// node + Playwright de la Historia de la música (#/historia): datos válidos (padres que existen y nacen antes, presencia,
// regiones, años de los artistas e inventos), tarjetita en Herramientas, el árbol con sus 171 géneros, las tres capas (tamaño = impacto, mancha = presencia, fondo =
// región), el linaje encendido y la ficha que no tapa el mapa, generaciones según el año de nacimiento (guardado),
// buscar un artista, regiones que se aíslan y nada más ancho que la pantalla. El mapa es el fondo de toda la pantalla, los
// filtros flotan siempre a la vista (también al mover el mapa) y hay zoom: botones, dos dedos y Ctrl + rueda.
// Del 2026-12-20: regiones de ida y vuelta (varias a la vez, se guardan, lo apagado en gris, «Ver todas»), inventos en sus
// carriles con su ficha y sus líneas a los géneros, y los artistas del género elegido sobre su línea (las filas de abajo
// bajan; dos etapas = dos barritas; tocar uno resalta su Spotify en la ficha).
// Canciones y samples (2026-12-20): datos válidos, notas sobre la línea del hip hop con la ficha que resalta la canción,
// la ficha del Amen break con sus líneas y la capa «Rombo = sample» con los 20 rombos. Entrega 2 (2026-12-21): los 171
// géneros con sus 3 canciones y el buscador que encuentra canciones («Libertango» → el tango, resaltada) y samples («amen»).
// Mi avance (#/historia/avance): marcar en la ficha, en el puntito y en «Lo que falta», el Árbol que cuenta solo, la línea
// que se arrastra (imán en 1970), «Al día», se guarda y «Ver en el mapa».
// A 375 px en claro y oscuro y a 1280 px.
// Uso: npm run build && npx vite preview --port 4173, luego: node docs/pruebas/historia.mjs [carpeta de capturas]
import { createRequire } from 'node:module'
import {
  CANCIONES,
  CARRILES,
  EPOCAS,
  SAMPLES,
  SAMPLES_DE,
  cancionesDe,
  llegadas,
  FAMILIAS,
  GENEROS,
  INVENTOS,
  INVENTOS_DE,
  POR_ID,
  DEL_ARBOL,
  REGION,
  acomodar,
  acomodoAvance,
  anioAvance,
  xAvance,
  artistasDe,
  generaciones,
  linaje,
  lomasDe,
  sinParentesis,
  textoTramos,
  tramosDe,
} from '../../src/content/historia.js'

const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE ?? 'http://localhost:4173/teoria-musical/'
const CAPTURAS = process.argv[2] ?? null
let fallos = 0
const ok = (cond, texto) => {
  console.log(`${cond ? 'OK   ' : 'FALLA'} ${texto}`)
  if (!cond) fallos++
}

// --- node: los datos
ok(GENEROS.length === 171, `171 géneros (${GENEROS.length})`)
ok(GENEROS.every((g) => g.p.every((p) => POR_ID[p])), 'cada «viene de» existe')
ok(GENEROS.every((g) => g.p.every((p) => POR_ID[p].y <= g.y)), 'cada padre nace antes que su hijo')
ok(FAMILIAS.length === 13 && GENEROS.filter((g) => g.f === 'urbano').length === 8, 'la familia Urbano latino con sus 8 géneros (13 familias)')
ok(GENEROS.every((g) => FAMILIAS.some((f) => f.id === g.f)), 'cada género va en una familia que existe')
ok(POR_ID.tumbados.p.includes('sierreno') && POR_ID.mexa.p.includes('sonidera') && POR_ID.rkt.p.includes('cumbiavillera') && !POR_ID.phonk.p.includes('funkcarioca'), 'linaje nuevo: sierreño → tumbados, sonidera → mexa, villera → RKT; el phonk ya no viene del funk')
ok(GENEROS.every((g) => g.s && g.g && g.d), 'cada género dice qué es, cómo suena y por qué gustó')
ok(new Set(GENEROS.map((g) => g.id)).size === GENEROS.length, 'ids de género sin repetir')
// Años de los artistas: cada nombre es de «Los que más influyeron» o «También aportaron», tramos en orden y dentro de 1600–hoy.
const malos = []
for (const [id, texto] of Object.entries(EPOCAS)) {
  if (!POR_ID[id]) malos.push(id)
  else
    for (const parte of texto.split('; ')) {
      const n = parte.slice(0, parte.lastIndexOf(': '))
      const t = tramosDe(id, n)
      const deGenero = [...POR_ID[id].a, ...POR_ID[id].x].some((a) => sinParentesis(a) === n)
      if (!deGenero || !t.every(([a, b], i) => a >= 1600 && b <= 2026 && a <= b && (i === 0 || a > t[i - 1][1]))) malos.push(`${id}: ${n}`)
    }
}
ok(malos.length === 0, `años de los artistas válidos ${malos.join(', ')}`)
ok(GENEROS.every((g) => artistasDe(g).length >= 1), 'cada género tiene al menos un artista con años')
ok(textoTramos(tramosDe('ska', 'The Skatalites')) === '1963–65 · 1983–hoy', 'los Skatalites: dos etapas (1963–65 · 1983–hoy)')
ok(INVENTOS.length === 61 && new Set(INVENTOS.map((t) => t.id)).size === 61, '61 inventos con id sin repetir')
ok(INVENTOS.every((t) => t.q && CARRILES.some((c) => c.id === t.c) && t.g.every((g) => POR_ID[g])), 'cada invento: qué cambió, su carril y géneros que existen')
ok(INVENTOS_DE.trap?.includes('tr-808') && INVENTOS_DE.surf?.includes('reverb-de-resorte'), 'la TR-808 hizo el trap y la reverb de resorte el surf')
const L0 = acomodar(true)
const Lska = acomodar(true, 'ska')
ok(Lska.artistas?.id === 'ska' && Lska.artistas.lista.length === 4, 'con el ska elegido, sus 4 artistas sobre su línea')
ok(Lska.artistas.lista.find((o) => o.n === 'The Skatalites').barras.length === 2, 'los Skatalites con dos barritas')
ok(
  Lska.pos.reggae.y > L0.pos.reggae.y && Lska.pos.ska.y > L0.pos.ska.y && Lska.pos.hiphop.y === L0.pos.hiphop.y && Lska.pos.salsa.y > L0.pos.salsa.y,
  'las filas del ska y las de abajo bajan; las de arriba se quedan',
)
ok(Lska.artistas.lista.every((o) => o.y < Lska.pos.ska.y - 10), 'los artistas van arriba de la línea del ska')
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

// Mi avance: el mapa compacto, la línea con imán en las décadas y las parejas con el Árbol de géneros.
ok(Object.values(DEL_ARBOL).every((id) => POR_ID[id]) && Object.keys(DEL_ARBOL).length === 17, '17 géneros del Árbol con pareja en la Historia')
ok(DEL_ARBOL.jersey === 'jersey', 'el Jersey club del Árbol tiene pareja')
const LA = acomodoAvance(351)
ok(LA.filas.reduce((s, f) => s + f.pts.length, 0) === GENEROS.length, 'Mi avance: los 171 géneros en sus filas')
ok(LA.filas.every((f) => f.pts.every((p, i) => f.pts.every((q, j) => i === j || p.c !== q.c || Math.abs(p.x - q.x) >= 10.9))), 'Mi avance: en un carril los puntitos no se enciman')
ok(anioAvance(xAvance(1969, 351), 351) === 1970 && anioAvance(xAvance(1965, 351), 351) === 1965 && anioAvance(xAvance(1850, 351), 351) === 1850, 'la línea: imán en las décadas, año por año fuera de él')

// Canciones y samples
const malCanciones = []
for (const id of Object.keys(CANCIONES)) {
  if (!POR_ID[id] || cancionesDe(id).length !== 3) malCanciones.push(id)
  for (const c of cancionesDe(id)) if (!c.a || !c.t || !(c.y >= POR_ID[id]?.y && c.y <= 2026)) malCanciones.push(`${id}: ${c.t}`)
}
ok(malCanciones.length === 0, `canciones válidas: 3 por género, en su línea (no antes de que nazca) ${malCanciones.join(', ')}`)
ok(GENEROS.every((g) => cancionesDe(g.id).length === 3), `los ${GENEROS.length} géneros tienen sus 3 canciones (entrega 2) ${GENEROS.filter((g) => cancionesDe(g.id).length !== 3).map((g) => g.id).join(', ')}`)
ok(SAMPLES.length === 25 && new Set(SAMPLES.map((s) => s.id)).size === 25, '25 samples con id sin repetir')
const malSamples = SAMPLES.flatMap((s) => [
  ...(POR_ID[s.de] && s.y >= POR_ID[s.de].y && s.q && s.o.includes(' — ') ? [] : [s.id]),
  ...llegadas(s)
    .filter(([g, a]) => !POR_ID[g] || g === s.de || a < POR_ID[g].y || a < s.y || a > 2026)
    .map(([g]) => `${s.id}>${g}`),
])
ok(malSamples.length === 0, `cada sample nace en su género y llega a otros cuando ya existen ${malSamples.join(', ')}`)
ok(SAMPLES_DE.jungle?.includes('amen') && SAMPLES_DE.reggaeton?.includes('dembow') && SAMPLES_DE.funk?.includes('amen'), 'el Amen break va del funk al jungle y el Dem Bow al reggaetón')
ok(['dembow', 'pounder', 'coolie'].every((x) => SAMPLES_DE.reggaeton?.includes(x)) && ['coolie', 'freakon', 'hierencore'].every((x) => SAMPLES_DE.urbano?.includes(x)) && SAMPLES_DE.moombahton?.includes('moombah'), 'los sonidos que hicieron el reggaetón (Dem Bow, Pounder, Coolie Dance) y los samples del urbano y del moombahton')
const Lhh = acomodar(true, 'hiphop')
ok(Lhh.artistas.canciones.length === 3 && Lhh.artistas.canciones.every((c) => c.yy < Lhh.pos.hiphop.y - 8 && c.yy > Lhh.artistas.lista.at(-1).y), 'las canciones del hip hop van entre sus artistas y su línea')
ok(Lhh.samples.find((s) => s.id === 'amen').yy === Lhh.pos.funk.y, 'el rombo del Amen break va en la línea del funk')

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
  ok((await p.locator('[data-invento]').count()) === INVENTOS.length && (await p.locator('[data-carril]').count()) === CARRILES.length, `${n}: ${INVENTOS.length} inventos en ${CARRILES.length} carriles`)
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
  const anios = await p.locator('[data-eje="abajo"] [data-anio]').evaluateAll((ss, w) => ss.filter((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= w }).map((e) => e.textContent), ancho)
  ok(anios.length >= 1, `${n}: los años siguen a la vista abajo (${anios.join(' ')})`)
  ok((await p.locator('[data-eje="arriba"]').count()) === 0, `${n}: ya no hay tira de años arriba`)
  const b2 = await p.locator('[data-eje="abajo"]').boundingBox()
  ok(Math.abs(b2.y + b2.height - 800) < 1, `${n}: la tira de años va hasta abajo`)
  // La muesca de cada año cae justo bajo su línea y el número queda centrado en ella.
  const alineados = await p.evaluate(() => {
    const lineas = [...document.querySelectorAll('[data-mapa-historia] svg > line')].map((l) => l.getBoundingClientRect())
    return [...document.querySelectorAll('[data-muesca]')]
      .map((m) => {
        const r = m.getBoundingClientRect()
        const t = document.querySelector(`[data-anio="${m.dataset.muesca}"]`)?.getBoundingClientRect()
        if (r.left < 30 || r.right > innerWidth - 30 || !t) return null
        const x = (r.left + r.right) / 2
        const linea = lineas.some((l) => Math.abs((l.left + l.right) / 2 - x) < 1)
        return linea && Math.abs((t.left + t.right) / 2 - x) < 1.5
      })
      .filter((v) => v !== null)
  })
  ok(alineados.length >= 1 && alineados.every(Boolean), `${n}: muesca bajo la línea de cada año y el número centrado (${alineados.length})`)
  const grupo = await p.locator('[data-zoom-historia]').boundingBox()
  ok(grupo.y < 220, `${n}: el zoom y plegar van arriba con los demás botones`)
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

  // Plegar: una familia se vuelve una línea con solo sus puntos; tocarla la abre; el botón pliega o despliega todas.
  const ysDe = (fam) =>
    p.evaluate((ids) => ids.map((id) => Number(document.querySelector(`[data-genero="${id}"] circle`).getAttribute('cy'))), GENEROS.filter((g) => g.f === fam).map((g) => g.id))
  const nombreLuz = (id) => p.locator(`[data-nombre="${id}"]`).evaluate((t) => getComputedStyle(t).opacity)
  await p.locator('[data-mapa-historia]').evaluate((w) => w.scrollTo(0, 0))
  await p.waitForTimeout(150)
  ok(new Set(await ysDe('pop')).size > 1, `${n}: el pop abierto tiene varias filas`)
  await p.locator('[data-etiqueta="pop"]').click()
  await p.waitForTimeout(500)
  ok(new Set(await ysDe('pop')).size === 1 && (await p.locator('[data-etiqueta="pop"]').getAttribute('aria-expanded')) === 'false', `${n}: al tocar «Pop» sus géneros quedan en una línea`)
  ok(Number(await nombreLuz('tinpan')) === 0 && Number(await nombreLuz('blues')) > 0.5, `${n}: la fila plegada no lleva nombres (las demás sí)`)
  await foto('8-pop-plegado')
  await p.locator('[data-abrir-fila="pop"]').click({ position: { x: 600, y: 40 } })
  await p.waitForTimeout(500)
  ok(new Set(await ysDe('pop')).size > 1, `${n}: tocar la línea plegada la abre`)
  await p.locator('[data-plegar-todo="plegar"]').click()
  await p.waitForTimeout(500)
  ok((await p.locator('[data-etiqueta][data-plegada]').count()) === FAMILIAS.length + 1 && (await p.locator('[data-carril][data-plegada]').count()) === CARRILES.length, `${n}: «Plegar todas» pliega las ${FAMILIAS.length} familias y los inventos`)
  const altoPlegado = await p.locator('[data-mapa-historia] svg').evaluate((s) => s.viewBox.baseVal.height)
  ok(altoPlegado < 1200, `${n}: todo plegado, el mapa es corto (${Math.round(altoPlegado)} px)`)
  await foto('9-todo-plegado')
  await p.reload()
  await p.waitForSelector('[data-mapa-historia]')
  await p.waitForTimeout(500)
  ok((await p.locator('[data-plegar-todo="desplegar"]').count()) === 1, `${n}: lo plegado se guarda`)
  // Buscar un género abre su fila.
  await p.locator('[data-buscar-historia]').fill('Reggae')
  await p.locator('[data-resultado="reggae"]').first().click()
  await p.waitForTimeout(700)
  ok((await p.locator('[data-etiqueta="caribe"]').getAttribute('aria-expanded')) === 'true' && (await p.locator('[data-etiqueta="pop"]').getAttribute('aria-expanded')) === 'false', `${n}: buscar un género abre solo su fila`)
  await p.locator('[aria-label="Cerrar la ficha"]').click()
  await p.waitForTimeout(400)
  await p.locator('[data-plegar-todo="plegar"]').click()
  await p.locator('[data-plegar-todo="desplegar"]').click()
  await p.waitForTimeout(500)
  ok((await p.locator('[data-etiqueta][data-plegada]').count()) === 0, `${n}: «Desplegar todas» las vuelve a abrir`)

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
  // Regiones: botones de ida y vuelta, varias a la vez; el menú se queda abierto y se guardan.
  await p.locator('[data-menu="region"]').click()
  await p.locator('[data-region="mexico"]').click()
  await p.waitForTimeout(400)
  ok(/México/.test(await p.locator('[data-menu="region"]').innerText()), `${n}: el botón de Región dice México`)
  ok((await op('mariachi')) === 1 && (await op('kpop')) < 0.5, `${n}: México aísla sus géneros`)
  await p.locator('[data-region="caribe"]').click()
  await p.waitForTimeout(400)
  ok((await p.locator('[data-menu-abierto="region"]').count()) === 1, `${n}: el menú de Región sigue abierto`)
  ok(/2 regiones/.test(await p.locator('[data-menu="region"]').innerText()), `${n}: el botón dice «2 regiones»`)
  ok((await op('mariachi')) === 1 && (await op('reggae')) === 1 && (await op('kpop')) < 0.5, `${n}: México y el Caribe prendidos a la vez`)
  ok((await p.locator('[data-region="asia"]').getAttribute('aria-pressed')) === 'false' && (await p.locator('[data-region="caribe"]').getAttribute('aria-pressed')) === 'true', `${n}: lo prendido marcado`)
  ok(
    (await p.locator('[data-region-mancha="asia"][data-gris]').count()) > 0 && (await p.locator('[data-region-mancha="mexico"][data-gris]').count()) === 0,
    `${n}: en el mapa, las regiones apagadas en gris y las prendidas en color`,
  )
  await foto('3-regiones')
  await p.reload()
  await p.waitForSelector('[data-mapa-historia]')
  ok(/2 regiones/.test(await p.locator('[data-menu="region"]').innerText()), `${n}: las regiones se quedan al volver a entrar`)
  await p.locator('[data-menu="region"]').click()
  await p.locator('[data-region="mexico"]').click()
  ok(/Caribe/.test(await p.locator('[data-menu="region"]').innerText()), `${n}: apagar México deja solo el Caribe`)
  await p.locator('[data-region-todas]').click()
  await p.waitForTimeout(300)
  ok(/Región/.test(await p.locator('[data-menu="region"]').innerText()) && (await p.locator('[data-region-mancha][data-gris]').count()) === 0, `${n}: «Ver todas» vuelve a todo en color`)
  await p.locator('[data-menu="region"]').click()

  // Artistas en su época: al abrir el ska, sus filas bajan y sus artistas salen arriba de su línea.
  const cy = (id) => p.locator(`[data-genero="${id}"] circle`).evaluate((c) => Number(c.getAttribute('cy')))
  const yDub = await cy('dub')
  const yHip = await cy('hiphop')
  await p.locator('[data-buscar-historia]').fill('ska')
  await p.locator('[data-resultado="ska"]').first().click()
  await p.waitForSelector('[data-panel-historia="ska"]')
  await p.waitForTimeout(800)
  ok((await cy('dub')) > yDub + 40 && (await cy('hiphop')) === yHip, `${n}: las filas del ska bajan y las de arriba se quedan`)
  ok((await p.locator('[data-artistas="ska"] [data-artista]').count()) === 4, `${n}: 4 artistas del ska sobre su línea`)
  ok((await p.locator('[data-artista="The Skatalites"] rect[rx]').count()) === 2, `${n}: los Skatalites con dos barritas`)
  ok(await p.locator('[data-artista="Prince Buster"]').isVisible(), `${n}: los artistas se ven`)
  await foto('4-ska')
  await p.locator('[data-artista="The Skatalites"]').click()
  await p.waitForTimeout(900)
  const resaltado = p.locator('[data-panel-historia] [data-resaltado]')
  ok((await resaltado.getAttribute('data-spotify')) === 'The Skatalites', `${n}: tocar a los Skatalites resalta su Spotify en la ficha`)
  ok(/1963–65 · 1983–hoy/.test(await resaltado.innerText()), `${n}: la ficha dice sus dos etapas`)
  const r = await resaltado.boundingBox()
  ok(r && r.y >= 0 && r.y + r.height <= 800, `${n}: la ficha baja hasta él`)
  await foto('5-skatalites')
  await p.locator('[aria-label="Cerrar la ficha"]').click()
  await p.waitForSelector('[data-panel-historia]', { state: 'detached' })
  await p.waitForTimeout(800)
  ok((await p.locator('[data-artistas]').count()) === 0 && (await cy('dub')) === yDub, `${n}: al cerrar, las filas vuelven`)

  // Canciones y samples: el hip hop con sus notas y sus samples; tocar una canción la resalta en la ficha.
  await p.locator('[data-buscar-historia]').fill('hip hop')
  await p.locator('[data-resultado="hiphop"]').first().click()
  await p.waitForSelector('[data-panel-historia="hiphop"]')
  await p.waitForTimeout(800)
  ok((await p.locator('[data-artistas="hiphop"] [data-cancion]').count()) === 3, `${n}: 3 canciones del hip hop sobre su línea`)
  ok((await p.locator('[data-arco-sample]').count()) === 10 && (await p.locator('[data-sample="amen"]').count()) === 1, `${n}: sus 10 viajes de samples (el Amen break llega desde el funk)`)
  ok((await p.locator('[data-sample="funkydrummer"] [data-nombre-sample]').getAttribute('opacity')) === '0', `${n}: los nombres de los rombos no se enciman`)
  await foto('5b-hiphop')
  await p.locator('[data-cancion="The Message"]').click()
  await p.waitForTimeout(900)
  const cancion = p.locator('[data-panel-historia] [data-resaltado]')
  ok((await cancion.locator('[data-spotify]').getAttribute('data-spotify')) === 'Grandmaster Flash and the Furious Five The Message', `${n}: tocar «The Message» resalta su Spotify en la ficha`)
  const who = cancion.locator('[data-whosampled]')
  ok(/whosampled\.com\/search\/\?q=Grandmaster%20Flash/.test(await who.getAttribute('href')) && (await who.getAttribute('target')) === '_blank', `${n}: «¿Qué samplea?» abre su búsqueda en WhoSampled`)
  const bw = await who.boundingBox()
  ok(bw.height >= 44 && bw.x + bw.width <= ancho, `${n}: «¿Qué samplea?» de 44 px y dentro de la pantalla`)
  ok((await p.locator('[data-canciones-ficha] li').count()) === 3 && (await p.locator('[data-samples-ficha] [data-ir-sample]').count()) === 9, `${n}: la ficha trae sus 3 canciones y sus 9 samples`)
  await p.locator('[data-ir-sample="amen"]').click()
  await p.waitForSelector('[data-panel-sample="amen"]')
  await p.waitForTimeout(900)
  const fichaS = p.locator('[data-panel-sample="amen"]')
  ok(/The Winstons/.test(await fichaS.innerText()) && (await fichaS.locator('[data-viajo-a] [data-ir]').count()) === 3, `${n}: la ficha del Amen break: la original y sus 3 géneros`)
  ok((await p.locator('[data-arco-sample]').count()) === 3 && (await op('jungle')) === 1 && (await op('techno')) < 0.5, `${n}: el Amen break enciende el jungle con su línea`)
  await foto('5c-amen')
  ok((await fichaS.locator('[data-whosampled]').count()) === 1, `${n}: la original del sample también trae «¿Qué samplea?»`)
  // «Tócalo en la Caja de ritmos»: el break recreado, sonando, y la flechita ‹ vuelve a su ficha.
  await fichaS.locator('[data-tocalo="amen"]').click()
  await p.waitForSelector('[data-tarjeta-break="amen"]')
  await p.waitForTimeout(700)
  const pasos = async (f) => p.locator(`[data-fila="${f}"] [data-on]`).evaluateAll((l) => l.map((e) => Number(e.dataset.paso)))
  ok(JSON.stringify(await pasos('kick')) === '[0,2,10,11]' && JSON.stringify(await pasos('snare')) === '[4,7,9,12,15]', `${n}: la Caja abre el Amen break (bombo y caja)`)
  ok((await p.locator('[data-bpm]').getAttribute('data-bpm')) === '136', `${n}: a su tempo (136 BPM)`)
  ok((await p.locator('[data-break="amen"][aria-pressed="true"]').count()) === 1 && (await p.locator('[data-break]').count()) === 6, `${n}: los 6 breaks en «Breaks de la Historia»`)
  await foto('5d-caja-amen')
  await p.locator('[data-break="dembow"]').click()
  ok(JSON.stringify(await pasos('snare')) === '[3,6,11,14]' && (await p.locator('[data-tarjeta-break="dembow"]').count()) === 1, `${n}: el Dem Bow con la caja en el tresillo`)
  await p.locator('[data-volver-historia]').click()
  await p.waitForSelector('[data-panel-sample="amen"]')
  ok(true, `${n}: la flechita vuelve a la ficha del sample`)
  await p.waitForTimeout(900)
  await fichaS.locator('[data-ir="jungle"]').click()
  await p.waitForSelector('[data-panel-historia="jungle"]')
  await p.waitForSelector('[data-panel-sample]', { state: 'detached' })
  ok(true, `${n}: de la ficha del sample se salta a un género`)
  await p.locator('[data-panel-historia] [aria-label="Cerrar la ficha"]').click()
  await p.waitForSelector('[data-panel-historia]', { state: 'detached' })
  ok((await p.locator('[data-sample]').count()) === 0, `${n}: sin nada elegido y con la capa apagada, no hay rombos de samples`)
  await p.locator('[data-menu="capas"]').click()
  await p.locator('[data-capa="sm"]').click()
  ok((await p.locator('[data-sample]').count()) === 25 && (await p.locator('[data-capas-apagadas]').count()) === 0, `${n}: la capa «Rombo = sample» muestra los 25 (y no cuenta como capa apagada)`)
  await p.locator('[data-capa="sm"]').click()
  await p.locator('[data-menu="capas"]').click()

  // Inventos: su ficha, sus ejemplos con Spotify y sus géneros unidos con una línea.
  await p.locator('[data-invento="tr-808"]').click()
  await p.waitForSelector('[data-panel-invento="tr-808"]')
  await p.waitForTimeout(500)
  const pInv = p.locator('[data-panel-invento]')
  ok(/fracasó en ventas/.test(await pInv.innerText()), `${n}: la ficha del invento dice qué cambió`)
  ok(/open\.spotify\.com\/search\/Marvin%20Gaye%20Sexual%20Healing/.test(await pInv.locator('[data-spotify]').first().getAttribute('href')), `${n}: sus ejemplos abren Spotify`)
  ok((await p.locator('[data-union]').count()) === 5 && (await op('trap')) === 1 && (await op('salsa')) < 0.5, `${n}: la TR-808 se une a sus 5 géneros y apaga los demás`)
  await foto('6-tr808')
  await pInv.locator('[data-ir="trap"]').click()
  await p.waitForSelector('[data-panel-historia="trap"]')
  await p.waitForSelector('[data-panel-invento]', { state: 'detached' })
  ok(true, `${n}: un género del invento abre su ficha (y cierra la del invento)`)
  await p.locator('[data-panel-historia] [data-ir-invento="auto-tune"]').click()
  await p.waitForSelector('[data-panel-invento="auto-tune"]')
  await p.waitForSelector('[data-panel-historia]', { state: 'detached' })
  ok(true, `${n}: «Las máquinas de su sonido» del trap abre el Auto-Tune`)
  await p.locator('[aria-label="Cerrar la ficha"]').click()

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
  await p.locator('[aria-label="Cerrar la ficha"]').click()

  // Buscar una canción (abre su género y la resalta) y un sample (abre su ficha).
  await p.locator('[data-buscar-historia]').fill('libertango')
  await p.locator('[data-resultado-tipo="cancion"][data-resultado="tango"]').click()
  await p.waitForSelector('[data-panel-historia="tango"]')
  await p.waitForTimeout(1000)
  ok((await p.locator('[data-panel-historia] [data-resaltado] [data-spotify]').getAttribute('data-spotify')) === 'Astor Piazzolla Libertango', `${n}: buscar «Libertango» abre el tango y la resalta en la ficha`)
  await foto('7b-buscar-cancion')
  await p.locator('[aria-label="Cerrar la ficha"]').click()
  await p.locator('[data-buscar-historia]').fill('amen')
  ok((await p.locator('[data-resultado-sample="amen"]').count()) === 1, `${n}: «amen» encuentra el sample`)
  await p.locator('[data-resultado-sample="amen"]').click()
  await p.waitForSelector('[data-panel-sample="amen"]')
  ok(true, `${n}: tocar el sample abre su ficha`)
  await p.locator('[data-buscar-historia]').fill('winstons')
  ok((await p.locator('[data-resultado-sample="amen"]').count()) === 1, `${n}: también lo encuentra por la canción original`)
  await p.locator('[data-buscar-historia]').fill('')
  await p.locator('[data-panel-sample] [aria-label="Cerrar la ficha"]').click()
  await p.waitForSelector('[data-panel-sample]', { state: 'detached' })

  // MI AVANCE: el trap dominado en el Árbol cuenta solo; el ska se marca en su ficha.
  await p.evaluate(() => {
    localStorage.setItem('teoria-musical:generos:v1', JSON.stringify({ pruebas: { trap: 7 } }))
    const h = JSON.parse(localStorage.getItem('teoria-musical:historia:v1') || '{}')
    delete h.estudiados
    delete h.hasta
    localStorage.setItem('teoria-musical:historia:v1', JSON.stringify(h))
  })
  await p.reload()
  await p.waitForSelector('[data-mapa-historia]')
  ok((await p.locator('[data-avance-total]').innerText()) === '1', `${n}: el trap dominado en el Árbol cuenta solo (✓ 1)`)
  await p.locator('[data-buscar-historia]').fill('trap')
  await p.locator('[data-resultado="trap"]').first().click()
  await p.waitForSelector('[data-panel-historia="trap"] [data-del-arbol="trap"]')
  ok(true, `${n}: en la ficha del trap, «Lo dominaste en el Árbol de géneros»`)
  await p.locator('[data-buscar-historia]').fill('ska')
  await p.locator('[data-resultado="ska"]').first().click()
  await p.waitForSelector('[data-panel-historia="ska"]')
  await p.locator('[data-estudie="ska"]').click()
  ok((await p.locator('[data-estudie="ska"]').getAttribute('aria-pressed')) === 'true' && (await p.locator('[data-avance-total]').innerText()) === '2', `${n}: «Lo estudié» en la ficha del ska (✓ 2)`)
  await foto('8-lo-estudie')
  await p.locator('[aria-label="Cerrar la ficha"]').click()

  await p.locator('[data-boton-avance]').click()
  await p.waitForSelector('[data-mapa-avance]')
  await p.waitForTimeout(600)
  ok(p.url().endsWith('#/historia/avance'), `${n}: el botón ✓ abre #/historia/avance`)
  ok((await p.locator('[data-mapa-avance] [data-punto]').count()) === GENEROS.length, `${n}: Mi avance con sus ${GENEROS.length} puntitos`)
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n}: Mi avance sin moverse de lado`)
  ok((await p.locator('[data-hasta]').innerText()) === '1900', `${n}: la línea empieza en 1900`)
  const estado = (id) => p.locator(`[data-mapa-avance] [data-punto="${id}"]`).getAttribute('data-estado')
  // Arrastrar la píldora hasta 1970.
  const eje = await p.locator('[data-eje-avance]').boundingBox()
  await p.mouse.move(eje.x + xAvance(1900, eje.width), eje.y + 27)
  await p.mouse.down()
  await p.mouse.move(eje.x + xAvance(1969.4, eje.width), eje.y + 27, { steps: 10 })
  await p.mouse.up()
  await p.waitForTimeout(500)
  const hasta1970 = GENEROS.filter((g) => g.y <= 1970).length
  ok((await p.locator('[data-hasta]').innerText()) === '1970', `${n}: la línea se arrastra y se pega a 1970`)
  ok(
    (await p.locator('[data-cuenta-avance]').innerText()).replace(/\s+/g, ' ') === `1 de ${hasta1970} géneros`,
    `${n}: «1 de ${hasta1970} géneros» hasta 1970`,
  )
  ok((await estado('ska')) === 'hecho' && (await estado('rock60')) === 'falta' && (await estado('hiphop')) === 'luego' && (await estado('trap')) === 'hecho', `${n}: verde lo estudiado, oro lo que falta antes, gris después`)
  ok(/\+\s*1\s*después/.test(await p.locator('[data-despues]').innerText()), `${n}: «+1 después» (el trap)`)
  ok(/Te faltan\s*\d+/.test(await p.locator('[data-faltan]').innerText()), `${n}: «Te faltan» en oro`)
  // Tocar un puntito: el globito con «Lo estudié».
  await p.locator('[data-mapa-avance] [data-punto="rockroll"]').click()
  await p.waitForSelector('[data-globo-avance="rockroll"]')
  await foto('9-avance-globo')
  await p.locator('[data-globo-avance] [data-estudie="rockroll"]').click()
  await p.waitForTimeout(300)
  ok((await estado('rockroll')) === 'hecho', `${n}: tocar el puntito y «Lo estudié» lo pone verde`)
  // «Te faltan…»: la lista con su círculo.
  await p.locator('body').press('Escape')
  await p.locator('[data-faltan]').click()
  await p.waitForSelector('[data-lista-falta] [data-falta-item="bolero"]')
  await p.locator('[data-falta-item="bolero"]').click()
  ok((await p.locator('[data-falta-item="bolero"]').getAttribute('aria-pressed')) === 'true', `${n}: en «Lo que falta» se marca de un toque (y se queda en la lista)`)
  await foto('10-avance-lista')
  await p.keyboard.press('Escape')
  await p.waitForSelector('[data-lista-falta]', { state: 'detached' })
  ok((await estado('bolero')) === 'hecho', `${n}: el bolero ya sale verde`)
  // Con la línea en 1600 (solo la música clásica europea, la española, la indígena y África) y estudiándolas: «Al día».
  await p.locator('[data-eje-avance]').focus()
  await p.keyboard.press('Home')
  const de1600 = GENEROS.filter((g) => g.y <= 1600).map((g) => g.id)
  for (const id of de1600) {
    await p.locator(`[data-mapa-avance] [data-punto="${id}"]`).click()
    await p.locator(`[data-globo-avance="${id}"] [data-estudie]`).click()
    await p.keyboard.press('Escape')
    await p.waitForSelector('[data-globo-avance]', { state: 'detached' })
  }
  await p.keyboard.press('Escape')
  await p.waitForSelector('[data-al-dia]')
  ok(true, `${n}: con todo estudiado antes de la línea, «Al día» en verde`)
  await p.locator('[data-eje-avance]').focus()
  await p.keyboard.press('End')
  await p.waitForTimeout(200)
  await p.reload()
  await p.waitForSelector('[data-mapa-avance]')
  ok((await p.locator('[data-hasta]').innerText()) === '2026' && (await estado('bolero')) === 'hecho', `${n}: la línea y lo estudiado se guardan`)
  await foto('11-avance')
  // «Ver en el mapa» abre su ficha; la ‹ vuelve al mapa.
  await p.locator('[data-mapa-avance] [data-punto="bolero"]').click()
  await p.locator('[data-ver-mapa]').click()
  await p.waitForSelector('[data-panel-historia="bolero"]')
  ok(true, `${n}: «Ver en el mapa» abre la ficha del bolero`)
  await p.locator('[data-boton-avance]').click()
  await p.waitForSelector('[data-mapa-avance]')
  await p.locator('[aria-label="Volver al mapa"]').click()
  await p.waitForSelector('[data-mapa-historia]')
  ok(true, `${n}: la ‹ de Mi avance vuelve al mapa`)
  ok(errores.length === 0, `${n}: sin errores (${errores.join(' | ')})`)
  await ctx.close()
}
await navegador.close()
console.log(fallos ? `\n${fallos} FALLAS` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
