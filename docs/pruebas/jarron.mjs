// Prueba «Tu jarrón» (#/jarron) y su tarjeta de Inicio:
//  - node: la arena (50 puñitos completos que no se salen y nunca se mueven, caminos que terminan donde deben) y la lista
//    (copiar y pegar de ida y vuelta, fechas de las dos formas, sin repetir, líneas malas).
//  - Playwright a 375 px (claro y oscuro), con reducir movimiento y a 1280 px: el + de Inicio, soltar, tocar la arena,
//    flechas, corregir, quitar y deshacer, pegar la lista, llenar el jarrón, la repisa y recargar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/jarron.mjs [carpeta-de-capturas]   (SOLO=datos,claro,oscuro,quieto,ancho)
import { createRequire } from 'node:module'
import { ALTO, ANCHO, GRANOS, POR_JARRON, caminosDe, dentro, mallaDe, punitoEn } from '../../src/theory/arena.js'
import { conBeat, conLista, hoy, leerLista, limpiarBeats, textoLista } from '../../src/progress/jarron.js'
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
  const llena = mallaDe(POR_JARRON)
  const cuenta = Array(POR_JARRON + 1).fill(0)
  llena.forEach((n) => cuenta[n]++)
  comprobar('node', 'los 50 puñitos están completos', cuenta.slice(1).every((n) => n === GRANOS), cuenta.join(' '))
  comprobar('node', 'nada fuera del jarrón ni en la boca', llena.every((n, i) => !n || (dentro(i % ANCHO, Math.floor(i / ANCHO)) && i >= ANCHO * 14)))
  const mal = []
  for (let n = 1; n <= POR_JARRON; n++) {
    const fin = new Set(caminosDe(n).map((c) => c.at(-1)[1] * ANCHO + c.at(-1)[0]))
    if (fin.size !== GRANOS || ![...fin].every((i) => llena[i] === n)) mal.push(n)
  }
  comprobar('node', 'cada grano cae donde se queda', !mal.length, mal.join(' '))
  comprobar('node', 'tocar fuera de la arena no elige', punitoEn(mallaDe(3), 50, 20) === 0 && punitoEn(mallaDe(3), 50, ALTO - 2) > 0)

  let b = []
  for (const x of [['b.flp', '2026-03-02'], ['a  b 2024-01-01.flp', '2026-01-09'], ['', '2026-03-02'], ['', '2026-03-02']]) b = conBeat(b, { n: x[0], f: x[1] })
  const ida = leerLista(textoLista(b), '2026-12-30')
  comprobar('node', 'copiar y pegar en un teléfono vacío da lo mismo', textoLista(conLista([], ida.beats).beats) === textoLista(b) && !ida.mal)
  comprobar('node', 'pegar lo que ya está no suma', conLista(b, ida.beats).nuevos === 0)
  const l = leerLista('14/03/2026 uno.flp\ndos.flp\t2026/3/5\n\nsin fecha.flp\n31/02/2026 no existe\n2027-05-01 futuro\n2026-01-02', '2026-12-30')
  comprobar('node', 'las dos formas de fecha y las líneas malas', JSON.stringify(l) === JSON.stringify({ beats: [{ n: 'uno.flp', f: '2026-03-14' }, { n: 'dos.flp', f: '2026-03-05' }, { n: '', f: '2026-01-02' }], mal: 3 }), JSON.stringify(l))
  comprobar('node', 'limpia lo que no sirve', limpiarBeats([null, { id: 1, f: 'x' }, { id: 2, f: '2026-02-30' }, { id: 3, n: 7, f: '2026-02-03' }, { id: 3, f: '2026-02-04' }]).length === 1 && limpiarBeats('x').length === 0)
}

async function parte(navegador, donde, { tema = 'claro', ancho = 375, alto = 740, quieto = false }) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, reducedMotion: quieto ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  page.setDefaultTimeout(5000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.addInitScript((t) => localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema: t })), tema)
  const es = (n, ok, d) => comprobar(donde, n, ok, d)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/jarron-${donde}-${n}.png` })
  const ficha = () => page.locator('[data-ficha]').innerText()
  const quedan = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:jarron:v1'))?.beats.length)
  const sinHoja = () => page.waitForSelector('[role=dialog]', { state: 'detached' })
  const grande = page.locator('[data-pagina-jarron] [data-jarron]').first()
  const posado = () => page.waitForFunction(() => !document.querySelector('[data-cayendo]'))

  await page.goto(BASE)
  await page.locator('[data-nuevo-beat]').click()
  await page.fill('[data-nombre-beat]', 'mi <b>beat</b>.flp')
  await page.waitForTimeout(500)
  await foto('hoja')
  await page.click('[data-soltar]')
  await sinHoja()
  if (!quieto) es('cae', (await page.locator('[data-cayendo]').count()) === 1)
  await posado()
  es('el primero', (await ficha()).includes('mi <b>beat</b>.flp') && (await quedan()) === 1, await ficha())
  es('el + no vuelve a abrir al recargar', page.url().endsWith('#/jarron'), page.url())
  es('sin scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1), await page.evaluate(() => `${document.documentElement.scrollHeight} > ${innerHeight}`))

  // Quitar y deshacer.
  await page.click('[data-editar]')
  await page.click('[data-quitar]')
  await sinHoja()
  es('quitar', (await quedan()) === 0 && (await ficha()).includes('Quitado'))
  await page.click('[data-deshacer]')
  es('deshacer', (await quedan()) === 1 && (await ficha()).startsWith('1'), await ficha())

  // Pegar 48 de antes y una línea mala.
  const a = Number(hoy().slice(0, 4)) - 1
  const viejos = Array.from({ length: 48 }, (_, k) => `${a}-${String(1 + Math.floor(k / 4)).padStart(2, '0')}-${String(3 + (k % 4) * 7).padStart(2, '0')} beat ${k + 1}.flp`)
  await page.click('[data-ver-lista]')
  await page.click('[data-pegar-lista]')
  await page.fill('[data-texto-lista]', [...viejos, 'sin fecha'].join('\n'))
  es('avisa de la línea sin fecha', (await page.locator('[data-lineas-mal="1"]').count()) === 1)
  await page.waitForTimeout(400)
  await foto('pegar')
  await page.click('[data-echar-lista]')
  await sinHoja()
  es('48 nuevos', (await quedan()) === 49 && (await ficha()).includes('48 beats nuevos'), await ficha())
  await foto('pegados')

  // Tocar la arena, flechas y corregir.
  const caja = await grande.boundingBox()
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height * 0.94)
  const abajo = await page.locator('[data-nombre]').innerText()
  es('la arena de abajo es de los primeros', Number(abajo.match(/\d+/)?.[0]) <= 4, abajo)
  await foto('elegido')
  await page.click('[data-flecha=luego]')
  es('el de después', (await page.locator('[data-nombre]').innerText()) === `beat ${Number(abajo.match(/\d+/)[0]) + 1}.flp`)
  await page.click('[data-editar]')
  await page.fill('[data-nombre-beat]', 'corregido.flp')
  await page.fill('[data-fecha-beat]', `${a}-12-31`)
  await page.click('[data-soltar]')
  await sinHoja()
  es('corregir', (await ficha()).includes('corregido.flp') && (await ficha()).includes(`31 de diciembre de ${a}`), await ficha())
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height * 0.17)
  es('tocar donde no hay arena vuelve al total', (await ficha()).startsWith('49'), await ficha())

  // El 50 lo llena y se tapa; el 51 empieza otro.
  const suelta = async (n) => {
    await page.click('[data-termine]')
    await page.fill('[data-nombre-beat]', n)
    await page.click('[data-soltar]')
    await sinHoja()
    await posado()
  }
  await suelta('el 50.flp')
  es('lleno y tapado', (await grande.getAttribute('data-jarron')) === '50' && (await grande.getAttribute('data-tapado')) !== null)
  await page.waitForTimeout(500)
  await foto('lleno')
  await suelta('el 51.flp')
  es('empieza otro', (await grande.getAttribute('data-jarron')) === '1' && (await page.locator('[data-repisa] [data-jarron]').count()) === 2)
  await page.waitForTimeout(400)
  await foto('repisa')
  es('con la repisa tampoco hay scroll', await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), await page.evaluate(() => `${document.documentElement.scrollHeight} > ${innerHeight}`))
  await page.locator('[data-repisa] button').first().click()
  es('la repisa', (await grande.getAttribute('data-jarron')) === '50')
  await page.click('[data-ver-lista]')
  await page.waitForTimeout(400)
  await foto('lista')
  await page.locator('[data-beat]').first().click()
  await sinHoja()
  es('de la lista al jarrón', (await ficha()).includes('el 51.flp') && (await grande.getAttribute('data-jarron')) === '1', await ficha())

  await page.goto(BASE)
  await page.reload()
  es('Inicio lo recuerda', (await page.locator('[data-tarjeta-jarron]').innerText()).includes('51 beats'))
  await page.waitForTimeout(700)
  await foto('inicio')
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
