// Prueba «Modos» en el Círculo de quintas (A4.1, segunda entrega; https://claude.ai/artifact/Lc8jzBJ2pMXVYaDhUooJkW):
//  - node (`datos`): `mayorDe` deshace a `casillaDe` en las 12 mayores y los 7 modos, y lo que suena son sus notas;
//  - a 375 px en claro y oscuro: cuándo sale, tocar una de las 7, cambiar de tonalidad sin perder el modo, el teclado, la escala entera, apagar y volver.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/modos-circulo.mjs [carpeta-de-capturas]   (SOLO=datos,claro,oscuro)
import { createRequire } from 'node:module'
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

async function datos() {
  const r = (resultados.datos = {})
  const { MODOS, casillaDe, mayorDe, modoEn, suenaModo } = await import('../../src/theory/modos.js')
  const { CIRCULO, notasTonalidad } = await import('../../src/theory/escalas.js')
  const { Note } = await import('tonal')
  for (const m of CIRCULO) {
    comprobar(r, `${m}: ida y vuelta`, MODOS.every((_, i) => mayorDe(casillaDe(m, i), i) === m && modoEn(m, casillaDe(m, i)) === i))
    const suyas = notasTonalidad(m, false).map(Note.chroma)
    comprobar(r, `${m}: solo suenan sus notas, de Do2 a Sol5`, MODOS.every((_, i) => suenaModo(m, i).groove.flatMap((e) => e.nota).every((n) => suyas.includes(Note.chroma(n)) && Note.midi(n) >= 32 && Note.midi(n) <= 79)))
  }
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/modos-circulo-${n}-${tema}.png`, fullPage: true })
  const abrir = async () => {
    await page.goto(BASE + '#/circulo')
    await page.reload()
    await page.waitForSelector('[data-barra-acordes]')
    await espera(500)
  }
  const entrar = async (ids, tonalidad = 'C') => {
    await page.goto(BASE)
    await page.evaluate(([tema, ids, tonalidad]) => {
      localStorage.clear()
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      localStorage.setItem('teoria-musical:circulo:v1', JSON.stringify({ tonalidad }))
      localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: Object.fromEntries(ids.map((x) => [x, { completada: true }])), retos: {} }))
    }, [tema, ids, tonalidad])
    await abrir()
  }
  const modos = () => page.locator('[data-modos]')
  const centro = () => page.locator('[data-centro-modo]').textContent()
  const nodo = async (n) => (await page.locator(`[data-nodo="${n}"]`).dispatchEvent('pointerdown'), await espera(650))
  const estado = (n) => page.getAttribute(`[data-nodo="${n}"]`, 'data-estado')
  const tonica = () => page.$$eval('[data-tecla][data-estado="tonica"]', (l) => l.map((e) => e.dataset.tecla).join())
  const vecinas = () => page.$$eval('[data-vecina]', (l) => l.map((e) => e.getAttribute('aria-label')).join(' | '))
  const vecina = async (i) => (await page.locator('[data-vecina]').nth(i).click(), await espera(650))
  const ancho = () => page.evaluate(() => document.documentElement.scrollWidth)

  await entrar(['3.5'])
  comprobar(r, 'sin la A4.1 no sale', (await modos().count()) === 0 && (await page.locator('[data-nodo="Am"]').count()) === 1)

  await entrar(['3.5', '8.1'])
  comprobar(r, 'empieza apagado y todo como antes', (await modos().getAttribute('aria-checked')) === 'false' && (await page.locator('[data-centro]').textContent()).includes('Do mayor') && (await vecinas()) === 'subdominante: Fa mayor | relativa: La menor | dominante: Sol mayor', await vecinas())
  await modos().click()
  await espera(600)
  comprobar(r, 'al prender, la casa es Do', (await centro()).startsWith('Do jónico') && (await estado('C')) === 'elegida' && (await page.locator('[data-nodo="Am"]').count()) === 0, await centro())
  await nodo('D')
  comprobar(r, 'tocar Re: Re dórico', (await centro()) === 'Re dóriconotas de Do mayor' && (await estado('D')) === 'elegida' && (await estado('C')) === 'mayor' && (await tonica()) === '2', `${await centro()} ${await tonica()}`)
  comprobar(r, 'las tarjetas dicen el modo', (await vecinas()) === 'subdominante: Sol dórico | su mayor: Do mayor | dominante: La dórico', await vecinas())
  comprobar(r, 'sin scroll de lado', (await ancho()) <= 376, String(await ancho()))
  await foto('dorico')

  const t = await page.evaluate(async () => {
    const vistas = []
    const mirar = new MutationObserver(() => document.querySelectorAll('[data-tecla][data-estado="suena"]').forEach((e) => vistas.at(-1) !== e.dataset.tecla && vistas.push(e.dataset.tecla)))
    mirar.observe(document.querySelector('[data-teclado-tonalidad]'), { subtree: true, attributes: true })
    ;[...document.querySelectorAll('button')].find((b) => b.textContent === 'Escuchar Re dórico')?.click()
    await new Promise((z) => setTimeout(z, 5800))
    return vistas
  })
  comprobar(r, 'Escuchar toca la escala entera', new Set(t).size === 7 && t[0] === '2' && t.length >= 14, t.join(' '))

  await vecina(2)
  comprobar(r, 'a la dominante: La dórico, con Fa♯', (await centro()).startsWith('La dórico') && (await tonica()) === '9' && (await page.locator('[data-ficha]').count()) === 1, await centro())
  await vecina(0)
  await vecina(0)
  comprobar(r, 'dos veces a la subdominante: Sol dórico', (await centro()) === 'Sol dóriconotas de Fa mayor', await centro())
  await nodo('F#')
  comprobar(r, 'tocar una apagada se lleva el modo', (await centro()) === 'Fa♯ dóriconotas de Mi mayor' && (await estado('F#')) === 'elegida', await centro())
  await abrir()
  comprobar(r, 'al volver, igual', (await centro()).startsWith('Fa♯ dórico'), await centro())
  await vecina(1)
  comprobar(r, 'su mayor: Mi jónico', (await centro()).startsWith('Mi jónico') && (await vecinas()).includes('su menor: Do♯ eólico'), await vecinas())
  await modos().click()
  await espera(500)
  comprobar(r, 'apagado: Mi mayor de siempre', (await page.locator('[data-centro]').textContent()).includes('Mi mayor') && (await page.locator('[data-nodo="Am"]').count()) === 1 && (await tonica()) === '4')

  await entrar(['3.5', '8.1'], 'Cm')
  await modos().click()
  await espera(500)
  comprobar(r, 'desde Do menor: Do eólico', (await centro()) === 'Do eóliconotas de Mi♭ mayor', await centro())
  await nodo('Bb')
  comprobar(r, 'el nombre más largo cabe', (await centro()).startsWith('Si♭ mixolidio') && (await page.evaluate(() => {
    const c = document.querySelector('[data-centro-modo]').getBoundingClientRect()
    return [...document.querySelectorAll('[data-nodo]')].every((n) => { const b = n.getBoundingClientRect(); return b.right < c.left || b.left > c.right || b.bottom < c.top || b.top > c.bottom })
  })) && (await ancho()) <= 376)
  await foto('largo')
  await modos().click()
  await espera(500)
  comprobar(r, 'al apagar vuelve a Do menor', (await page.locator('[data-centro]').textContent()).includes('Do menor'))
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((k) => partes[k]()))
for (const [k, r] of Object.entries(resultados)) {
  const v = Object.entries(r)
  console.log(`${k}: ${v.filter(([, x]) => x === 'ok').length} de ${v.length} bien`)
  v.filter(([, x]) => x !== 'ok').forEach(([n, x]) => console.log(`  ${n}: ${x}`))
}
console.log(fallos ? `\n${fallos} fallos` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
