// BANDERAS y APUNTES (Aprender › Apuntes) a 375 px en claro y oscuro:
//  - la bandera de la etiqueta en una pregunta de la 3.4 (paso 12, «Escucha y elige» de 3 opciones): a mano se pone y
//    se quita; la pregunta siguiente empieza sin bandera; al fallar dos veces (rojo) se pone sola;
//  - se guarda como 'p12:r0' (a mano) y 'p12:r1' (fallo) en teoria-musical:banderas:v1;
//  - una explicación (paso de texto) no lleva bandera;
//  - Aprender › Apuntes: 4 pestañas que caben, área → módulo → lección, banderas contadas en el módulo y la lección,
//    la lección sin hacer en gris («Hazla primero»);
//  - los apuntes de la lección: lo que aprendiste, sus banderas (quitar una), las explicaciones plegadas que se abren;
//  - la prueba rápida: elegir mal deja la bandera de esa pregunta del banco ('bN').
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/apuntes.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
let fallos = 0
const comprobar = (nombre, ok, detalle = '') => {
  console.log(`${ok ? 'ok   ' : 'FALLA'} ${nombre}${ok ? '' : ` ${detalle}`}`)
  if (!ok) fallos++
}

for (const tema of ['claro', 'oscuro']) {
  console.log(`— ${tema}`)
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2, hasTouch: true })
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/apuntes-${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const banderas = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:banderas:v1') || '{"lecciones":{}}').lecciones)
  const preparar = async (lecciones, extra = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, lecciones, extra]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones, retos: {} }))
        for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, JSON.stringify(v))
      },
      [tema, lecciones, extra],
    )
  }
  const ir = async (hash) => {
    await page.goto(BASE + hash)
    await page.reload()
    await espera(700)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const opcion = (texto) => page.locator('main button[aria-pressed]:not([data-boton-bandera])', { hasText: texto }).first()
  const estadoBandera = () => page.locator('[data-boton-bandera]').getAttribute('data-boton-bandera')

  // 1 · La bandera en la lección.
  await preparar({ 3.4: { paso: 12 } })
  await ir('#/leccion/3.4/guiada')
  comprobar('pregunta: botón de bandera libre', (await estadoBandera()) === 'libre')
  await page.locator('[data-boton-bandera]').click()
  await espera(250)
  comprobar('a mano: se pone', (await estadoBandera()) === 'marcada')
  await foto('bandera-mano')
  await page.locator('[data-boton-bandera]').click()
  await espera(250)
  comprobar('a mano: se quita', (await estadoBandera()) === 'libre' && !(await banderas())['3.4'])
  await page.locator('[data-boton-bandera]').click() // la deja puesta en la pregunta 1 (aunque la acierte)
  await opcion('T S T T S T T').click()
  await boton().click()
  await espera(400)
  await boton().click() // Continuar
  await espera(500)
  comprobar('pregunta 2: empieza sin bandera', (await estadoBandera()) === 'libre')
  await opcion('Si menor').click()
  await boton().click()
  await espera(400)
  comprobar('1.er error (oro): sin bandera', (await estadoBandera()) === 'libre')
  await opcion('Re menor').click()
  await boton().click()
  await espera(600)
  comprobar('2.º error (rojo): la bandera se pone sola', (await estadoBandera()) === 'marcada')
  await foto('bandera-fallo')
  const b = (await banderas())['3.4'] ?? {}
  comprobar('guardadas: p12:r0 a mano y p12:r1 fallo', b['p12:r0']?.origen === 'mano' && b['p12:r1']?.origen === 'fallo', JSON.stringify(b))

  // Una explicación no lleva bandera.
  await preparar({ 3.4: { paso: 1 } })
  await ir('#/leccion/3.4/guiada')
  comprobar('explicación: sin bandera', (await page.locator('[data-boton-bandera]').count()) === 0)

  // 2 · Aprender › Apuntes.
  const conBanderas = {
    'teoria-musical:banderas:v1': {
      lecciones: {
        3.4: { 'p12:r0': { origen: 'mano', fecha: '2026-12-17', racha: 0 }, 'p12:r1': { origen: 'fallo', fecha: '2026-12-18', racha: 0 } },
      },
    },
  }
  await preparar({ 3.3: { completada: true } }, conBanderas)
  await ir('#/aprender/apuntes')
  const pestanas = await page.locator('[data-aprender]').evaluateAll((bs) => bs.map((b) => [b.textContent, b.scrollWidth <= b.clientWidth + 1]))
  comprobar('4 pestañas que caben', pestanas.length === 4 && pestanas.every(([, cabe]) => cabe), JSON.stringify(pestanas))
  comprobar('título Apuntes', /Apuntes/.test(await page.locator('[data-titulo-aprender]').textContent()))
  const areas = await page.locator('[data-area-apuntes]').evaluateAll((s) => s.map((x) => x.dataset.areaApuntes))
  comprobar('por área, en orden', areas.join(',') === 'ritmo,melodia,armonia,letras,produccion', areas.join(','))
  const m3 = page.locator('[data-modulo-apuntes="3"]')
  comprobar('módulo con sus 2 banderas', /2/.test(await m3.locator('[aria-label="2 con bandera"]').textContent().catch(() => '')))
  await foto('lista')
  await m3.locator('button').first().click()
  await espera(500)
  comprobar('3.3 hecha abre sus apuntes', (await page.locator('[data-leccion-apuntes="3.3"]').getAttribute('href')).endsWith('#/apuntes/3.3'))
  const l34 = page.locator('[data-leccion-apuntes="3.4"]')
  comprobar('3.4 sin hacer: gris, «Hazla primero», abre la lección', (await l34.getAttribute('data-hecha')) === 'no' && /Hazla primero/.test(await l34.textContent()) && (await l34.getAttribute('href')).endsWith('#/leccion/3.4'))
  await foto('modulo-abierto')

  // 3 · Los apuntes de la lección.
  await preparar({ 3.4: { completada: true } }, conBanderas)
  await ir('#/aprender/apuntes')
  await page.locator('[data-modulo-apuntes="3"] button').first().click()
  await espera(500)
  await page.locator('[data-leccion-apuntes="3.4"]').click()
  await espera(800)
  comprobar('abre #/apuntes/3.4', page.url().endsWith('#/apuntes/3.4'))
  const resumen = await page.locator('[data-lo-que-aprendiste] li').count()
  comprobar('lo que aprendiste (5)', resumen === 5, String(resumen))
  comprobar('2 banderas con su pregunta', (await page.locator('[data-bandera]').count()) === 2 && /relativa menor de/.test(await page.locator('[data-bandera="p12:r1"]').textContent()))
  comprobar('origen y fecha', /La fallaste · hoy/.test(await page.locator('[data-bandera="p12:r1"]').textContent()))
  const nExp = await page.locator('[data-explicacion]').count()
  comprobar('explicaciones plegadas', nExp >= 3 && (await page.locator('[data-explicacion="abierta"]').count()) === 0, String(nExp))
  await foto('apunte')
  await page.locator('[data-explicacion] button').nth(1).click()
  await espera(600)
  comprobar('una explicación se abre con su texto', (await page.locator('[data-explicacion="abierta"]').count()) === 1 && /tónica/i.test(await page.locator('[data-explicacion="abierta"]').textContent()))
  await foto('explicacion')
  await page.locator('[data-quitar-bandera="p12:r0"]').click()
  await espera(600)
  comprobar('quitar una bandera', (await page.locator('[data-bandera]').count()) === 1 && !(await banderas())['3.4']['p12:r0'])
  await page.locator('[aria-label="Volver a Apuntes"]').click()
  await espera(700)
  comprobar('‹ vuelve a Aprender › Apuntes', page.url().endsWith('#/aprender/apuntes'))

  // 4 · La prueba rápida deja bandera al elegir mal.
  await preparar({})
  await ir('#/prueba/modulo/3')
  const primera = await page.locator('main p').first().textContent()
  const leccionPrueba = { 'M2.1': '3.1', 'M2.2': '3.2', 'M2.3': '3.3', 'M2.4': '3.4', 'M2.5': '3.5', 'M2.6': '3.6', 'M2.7': '3.7' }[primera.match(/M2\.\d/)?.[0]]
  const ops = page.locator('main button[aria-pressed]:not([data-boton-bandera])')
  if ((await ops.count()) >= 2) {
    await ops.first().click()
    await boton().click()
    await espera(500)
    const mal = (await ops.first().getAttribute('data-estado')) === 'mal'
    const suyas = Object.keys((await banderas())[leccionPrueba] ?? {})
    comprobar(`prueba rápida: ${mal ? 'mal → bandera bN' : 'bien → sin bandera'}`, mal ? suyas.length === 1 && /^b\d$/.test(suyas[0]) : suyas.length === 0, JSON.stringify(suyas))
  } else {
    console.log('     (la primera pregunta de la prueba no es de opciones: sin comprobar)')
  }

  comprobar('sin errores de la página', errores.length === 0, errores.join(' | '))
  await browser.close()
}
console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
