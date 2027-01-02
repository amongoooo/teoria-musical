// Prueba del bingo del año (#/bingo), su pestaña junto a Tu jarrón y su tarjeta de Inicio:
//  - node: 24 casillas que caben, 12 líneas distintas, lo que cuenta el jarrón, la melodía, copiar y pegar de ida y vuelta.
//  - Playwright a 375 px (claro y oscuro), con reducir movimiento y a 1280 px: cumplir, hacer línea, desmarcar, cambiar
//    una casilla, el jarrón que cuenta solo, copiar y pegar, años de antes, recargar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/bingo.mjs [carpeta-de-capturas]   (SOLO=datos,claro,oscuro,quieto,ancho)
import { createRequire } from 'node:module'
import { LARGO, LINEAS, TARJETA, eventosMelodia, ideasPara, leerTarjeta, limpiarTarjeta, lineasDe, sumar, tarjetaNueva, textoTarjeta, ver } from '../../src/theory/bingo.js'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const solo = process.env.SOLO?.split(',')
const va = (x) => !solo || solo.includes(x)
let fallos = 0
const comprobar = (donde, nombre, ok, detalle = '') => {
  console.log(`${donde} · ${nombre}: ${ok ? 'ok' : `FALLA ${detalle}`}`)
  if (!ok) fallos++
}

if (va('datos')) {
  const t = tarjetaNueva()
  const todas = [...TARJETA, ...ideasPara(t)]
  comprobar('node', '24 casillas y todas las ideas caben y son distintas', t.length === 24 && new Set(todas.map((x) => x.c)).size === todas.length && todas.every((x) => x.a && x.c.length <= LARGO.c && x.q.length <= LARGO.q))
  comprobar('node', 'limpiar no cambia una tarjeta buena', JSON.stringify(limpiarTarjeta(t)) === JSON.stringify(t))
  comprobar('node', 'una tarjeta rota no se usa', limpiarTarjeta(t.slice(1)) === null && limpiarTarjeta('x') === null && limpiarTarjeta([...t.slice(1), null]) === null)
  comprobar('node', '12 líneas distintas de 5', new Set(LINEAS.map((l) => [...l].sort().join())).size === 12 && LINEAS.every((l) => new Set(l).size === 5 && l.every((c) => c >= 0 && c < 25)))
  const beats = Array.from({ length: 30 }, (_, i) => ({ id: i, n: '', f: i < 4 ? '2026-12-31' : `2027-02-${String(i - 3).padStart(2, '0')}` }))
  comprobar('node', 'el jarrón cuenta solo los de ese año', ver(t, 2027, beats)[0].f === '2027-02-24' && ver(t, 2026, beats)[0].v === 4 && ver(t, 2026, beats)[0].f === null)
  comprobar('node', 'el centro es gratis', lineasDe(ver(t, 2027, [])).length === 0 && ver(t, 2027, []).filter((x) => x.f).length === 1)
  const llena = t.map((x) => (x.s ? x : sumar({ ...x, v: x.n - 1 }, 1, '2027-03-04')))
  comprobar('node', 'llena: 12 líneas, 25 notas y 5 acordes', lineasDe(ver(llena, 2027, beats)).length === 12 && eventosMelodia(ver(llena, 2027, beats)).length === 35)
  comprobar('node', 'vacía: suena el centro y el bajo', eventosMelodia(ver(t, 2027, [])).length === 6)
  const quita = sumar(llena[1], -1, 'x')
  comprobar('node', 'quitar uno la deja sin cumplir', quita.v === 2 && quita.f === null)
  const mixta = llena.map((x, i) => (i % 3 ? x : t[i]))
  mixta[5] = { a: 'ritmo', c: 'sin texto', q: '', n: 4, v: 2, f: null }
  const vuelta = leerTarjeta(`hola\n${textoTarjeta(mixta, 2028).replace(/\n/g, '\r\n')}\n`)
  comprobar('node', 'copiar y pegar da lo mismo', vuelta?.anio === 2028 && JSON.stringify(vuelta.celdas) === JSON.stringify(mixta))
  comprobar('node', 'una copia incompleta no entra', leerTarjeta(textoTarjeta(t, 2027).split('\n').slice(0, -1).join('\n')) === null && leerTarjeta('') === null)
}

async function parte(navegador, donde, { tema = 'claro', ancho = 375, alto = 780, quieto = false }) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, reducedMotion: quieto ? 'reduce' : 'no-preference', timezoneId: 'America/Mexico_City' })
  const page = await ctx.newPage()
  page.setDefaultTimeout(5000)
  await page.clock.install({ time: new Date('2027-06-10T12:00:00-06:00') })
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.addInitScript((t) => localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema: t })), tema)
  const es = (n, ok, d) => comprobar(donde, n, ok, d)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/bingo-${donde}-${n}.png` })
  const casilla = (i) => page.locator(`[data-casilla="${i}"]`)
  const cuenta = () => page.locator('[data-cuenta]').innerText()
  const ficha = () => page.locator('[data-ficha]').innerText()
  const sinHoja = () => page.waitForSelector('[role=dialog]', { state: 'detached' })
  const cumplir = async (i) => {
    await casilla(i).click()
    while (await page.locator('[data-cumplir]').count()) await page.click('[data-cumplir]')
  }

  await page.goto(BASE)
  es('Inicio', (await page.locator('[data-tarjeta-bingo]').innerText()).includes('0 de 24'))
  await page.click('[data-tarjeta-bingo]')
  await page.waitForTimeout(500)
  es('las 25 y ninguna se desborda', (await page.locator('[data-casilla]').count()) === 25 && !(await page.evaluate(() => [...document.querySelectorAll('[data-casilla] > span')].filter((s) => s.scrollWidth > s.clientWidth || s.scrollHeight > s.clientHeight).map((s) => s.innerText).join())))
  es('sin scroll de lado ni hacia abajo', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1), await page.evaluate(() => `${document.documentElement.scrollHeight} > ${innerHeight}`))
  await foto('vacia')

  // La diagonal 4 · 8 · centro · 16 · 20.
  for (const i of [4, 8, 16]) await cumplir(i)
  es('tres sin línea', (await cuenta()).trim() === '3 de 24', await cuenta())
  await casilla(20).click()
  await page.click('[data-cumplir]')
  es('bingo', (await cuenta()).includes('1 bingo') && (await page.locator('[data-raya]').count()) === (quieto ? 0 : 1), await cuenta())
  await page.waitForTimeout(300)
  await foto('linea')
  await page.waitForTimeout(1400)
  await foto('bingo')
  es('con su fecha', (await ficha()).includes('10 de junio'), await ficha())
  await page.click('[data-desmarcar]')
  es('desmarcar', (await cuenta()).trim() === '3 de 24' && (await page.locator('[data-cumplir]').count()) === 1)
  await page.click('[data-cumplir]')

  // Varias veces, con −1.
  await casilla(1).click()
  await page.click('[data-cumplir]')
  await page.click('[data-cumplir]')
  await page.click('[data-uno-menos]')
  es('1 de 3', (await ficha()).includes('1 de 3') && (await casilla(1).innerText()).includes('1/3'), await ficha())

  // La melodía se oye, enciende casillas y se para.
  await page.click('[data-melodia]')
  es('la melodía toca', (await page.getAttribute('[data-melodia]', 'aria-pressed')) === 'true')
  await page.waitForTimeout(300)
  await page.click('[data-melodia]')
  es('y se para', (await page.getAttribute('[data-melodia]', 'aria-pressed')) === 'false')

  // Cambiar una casilla: con texto propio y con una idea.
  await casilla(2).click()
  await page.click('[data-editar]')
  await page.waitForTimeout(450)
  await foto('cambiar')
  await page.fill('[data-corto]', '<b>Phonk</b>')
  await page.fill('[data-largo]', 'Haz dos | phonk')
  await page.click('[data-mas]')
  await page.click('[data-guardar]')
  await sinHoja()
  es('la tuya', (await casilla(2).innerText()).includes('<b>Phonk</b>') && (await ficha()).includes('0 de 2'), await ficha())
  await casilla(3).click()
  await page.click('[data-editar]')
  await page.locator('[data-idea="Sin 808"]').click()
  await sinHoja()
  es('una idea', (await casilla(3).innerText()).includes('Sin 808'))

  // Tu jarrón cuenta solo.
  await casilla(0).click()
  await page.click('[data-al-jarron]')
  await page.fill('[data-nombre-beat]', 'uno.flp')
  await page.click('[data-soltar]')
  await sinHoja()
  await page.waitForTimeout(400)
  await foto('jarron')
  es('el jarrón sin scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1))
  await page.click('[data-anio=bingo]')
  es('el jarrón suma', (await casilla(0).innerText()).includes('1/24'), await casilla(0).innerText())

  // La copia: pegar otra, deshacer.
  const guardado = () => page.evaluate(() => localStorage.getItem('teoria-musical:bingo:v1'))
  const antes = JSON.parse(await guardado()).tarjetas[2027]
  await page.click('[data-ver-lista]')
  await page.waitForTimeout(450)
  await foto('lista')
  await page.click('[data-pegar]')
  await page.fill('[data-texto-tarjeta]', 'Bingo 2027\nnada')
  es('avisa si está incompleta', (await page.locator('[data-incompleta]').count()) === 1 && (await page.locator('[data-poner]').isDisabled()))
  await page.fill('[data-texto-tarjeta]', textoTarjeta(tarjetaNueva(), 2027))
  await page.click('[data-poner]')
  await sinHoja()
  es('pegada', (await cuenta()).trim() === '0 de 24', await cuenta())
  await page.click('[data-deshacer]')
  es('deshacer la regresa igual', JSON.stringify(JSON.parse(await guardado()).tarjetas[2027]) === JSON.stringify(antes) && (await cuenta()).includes('1 bingo'))

  // En 2028 empieza otra y la de 2027 se queda.
  await page.clock.setSystemTime(new Date('2028-01-02T12:00:00-06:00'))
  await page.reload()
  es('la de 2028 empieza vacía', (await page.locator('h1').innerText()) === 'Bingo 2028' && (await cuenta()).trim() === '0 de 24')
  await page.locator('[data-anios] button').first().click()
  es('la de 2027 sigue ahí', (await cuenta()).includes('4 de 24') && (await casilla(0).innerText()).includes('1/24'), await cuenta())
  await page.goto(`${BASE}#/`)
  es('de vuelta en Inicio', (await page.locator('[data-tarjeta-bingo]').innerText()).includes('0 de 24'))
  es('sin errores', !errores.length, errores.join(' | '))
  await ctx.close()
}

const partes = { claro: {}, oscuro: { tema: 'oscuro' }, quieto: { quieto: true }, ancho: { ancho: 1280, alto: 800 } }
if (Object.keys(partes).some(va)) {
  const navegador = await chromium.launch()
  await Promise.all(Object.entries(partes).filter(([k]) => va(k)).map(([k, x]) => parte(navegador, k, x).catch((e) => comprobar(k, 'termina', false, e.message))))
  await navegador.close()
}
console.log(fallos ? `${fallos} FALLAS` : 'Todo bien')
process.exit(fallos ? 1 : 0)
