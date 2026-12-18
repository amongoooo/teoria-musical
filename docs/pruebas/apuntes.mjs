// BANDERAS y APUNTES (Aprender › Apuntes) a 375 px en claro y oscuro:
//  - la bandera de la etiqueta en una pregunta de la 3.4 (paso 12, «Escucha y elige» de 3 opciones): a mano se pone y
//    se quita; la pregunta siguiente empieza sin bandera; al fallar dos veces (rojo) se pone sola;
//  - se guarda como 'p12:r0' (a mano) y 'p12:r1' (fallo) en teoria-musical:banderas:v1;
//  - una explicación (paso de texto) no lleva bandera;
//  - Aprender › Apuntes: 4 pestañas que caben, área → módulo → lección, banderas contadas en el módulo y la lección,
//    la lección sin hacer en gris («Hazla primero»);
//  - los apuntes de la lección: lo que aprendiste, sus banderas (quitar una), las explicaciones plegadas que se abren;
//  - la prueba rápida: elegir mal deja la bandera de esa pregunta del banco ('bN');
//  - REPASO (entrega 2): «Repasar lo marcado · N» en Aprender › Apuntes y «Repasar» en la lección; cada bandera sale
//    con una PREGUNTA HERMANA (nunca la marcada ni la última que salió); bien a la primera con racha 1 → la bandera
//    baja; rojo → racha 0 y se guarda `ultima`; final con «x de y», filas, XP y «Repasar otra vez».
//  - (node) preguntaHermana: un paso de una sola ronda pide una del banco; una del banco, otra del banco.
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

// node: las preguntas hermanas (sin navegador).
globalThis.localStorage = { getItem: () => null, setItem: () => {} }
const { preguntaHermana } = await import('../../src/content/apuntes.js')
for (let i = 0; i < 20; i++) {
  const r = preguntaHermana('3.4', 'p12:r0', { ultima: 'p12:r1' }).clave
  if (r === 'p12:r0' || r === 'p12:r1' || !/^p12:r[2-4]$/.test(r)) comprobar('hermana: otra ronda, ni la marcada ni la última', false, r)
}
comprobar('hermana de un paso de una sola ronda: del banco', /^b\d$/.test(preguntaHermana('3.4', 'p0:r0').clave))
comprobar('hermana de una del banco: otra del banco', ['b0', 'b2'].includes(preguntaHermana('3.4', 'b1').clave))
comprobar('hermana: la misma solo si no hay otra', preguntaHermana('3.4', 'p12:r0', { ultima: 'p12:r1' }).misma === false)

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

  // 5 · Repasar lo marcado (preguntas hermanas).
  const paraRepaso = {
    'teoria-musical:banderas:v1': {
      lecciones: {
        3.4: {
          'p12:r0': { origen: 'fallo', fecha: '2026-12-16', racha: 1, ultima: 'p12:r3' },
          'p12:r1': { origen: 'mano', fecha: '2026-12-17', racha: 0 },
        },
      },
    },
  }
  // La respuesta correcta de una pregunta (ronda de la lección o del banco), leída del contenido en el navegador.
  const respuesta = (clave) =>
    page.evaluate(
      async ([base, clave]) => {
        const limpiar = (t) => t.replace(/\*/g, '')
        const b = /^b(\d+)$/.exec(clave)
        if (b) {
          const { PREGUNTAS } = await import(`${base}src/content/pruebas/index.js`)
          const r = PREGUNTAS['3.4'][Number(b[1])]
          return { bien: limpiar(r.opciones[r.correcta]), mal: r.opciones.filter((_, i) => i !== r.correcta).map(limpiar) }
        }
        const [, p, n] = /^p(\d+):r(\d+)$/.exec(clave)
        const { getLeccion } = await import(`${base}src/content/index.js`)
        const r = getLeccion('3.4').pasos[Number(p)].rondas[Number(n)]
        return { bien: limpiar(r.opciones[r.correcta]), mal: r.opciones.filter((_, i) => i !== r.correcta).map(limpiar) }
      },
      [BASE, clave],
    )
  const hermana = async () => (await page.locator('[data-hermana]').getAttribute('data-hermana')).split(':').slice(1).join(':')
  await preparar({ 3.4: { completada: true } }, paraRepaso)
  await ir('#/aprender/apuntes')
  const repasarTodo = page.locator('[data-boton-repasar="todo"]')
  comprobar('«Repasar lo marcado · 2» en Apuntes', /Repasar lo marcado/.test(await repasarTodo.textContent()) && /2$/.test((await repasarTodo.textContent()).trim()))
  await foto('repasar-boton')
  await ir('#/apuntes/3.4')
  comprobar('«Repasar» en los apuntes de la lección', (await page.locator('[data-boton-repasar="3.4"]').getAttribute('href')).endsWith('#/repasar/3.4'))
  await ir('#/aprender/apuntes')
  await repasarTodo.click()
  await espera(900)
  comprobar('abre #/repasar', page.url().endsWith('#/repasar'))
  comprobar('2 preguntas (2 segmentos)', (await page.locator('[data-segmento]').count()) === 2)
  comprobar('cabecera «Repaso» con bandera', (await page.locator('[data-cabecera-repaso-apuntes]').count()) === 1)
  comprobar('1.ª: de la bandera más vieja', (await page.locator('[data-de-bandera]').getAttribute('data-de-bandera')) === 'p12:r0')
  const h1 = await hermana()
  comprobar('1.ª hermana: ni la marcada ni la última', h1 !== 'p12:r0' && h1 !== 'p12:r3', h1)
  comprobar('racha de la bandera: 1 de 2', (await page.locator('[data-racha-bandera]').getAttribute('data-racha-bandera')) === '1')
  await foto('repaso-pregunta')
  await opcion((await respuesta(h1)).bien).click()
  await boton().click()
  await espera(700)
  comprobar('bien con racha 1 → la bandera baja', (await page.locator('[data-racha-bandera]').getAttribute('data-racha-bandera')) === 'bajo' && !(await banderas())['3.4']?.['p12:r0'])
  await foto('repaso-bajo')
  await boton().click() // Continuar
  await espera(700)
  comprobar('2.ª: de la otra bandera', (await page.locator('[data-de-bandera]').getAttribute('data-de-bandera')) === 'p12:r1')
  const h2 = await hermana()
  comprobar('2.ª hermana: no la marcada', h2 !== 'p12:r1', h2)
  const r2 = await respuesta(h2)
  await opcion(r2.mal[0]).click()
  await boton().click()
  await espera(400)
  if (r2.mal.length > 1) {
    await opcion(r2.mal[1]).click()
    await boton().click()
    await espera(600)
  }
  const b2 = (await banderas())['3.4']?.['p12:r1']
  comprobar('rojo → sigue con bandera, racha 0 y guarda la que salió', b2 && b2.racha === 0 && b2.ultima === h2, JSON.stringify(b2))
  await boton().click() // Continuar → final
  await espera(900)
  comprobar('final del repaso', (await page.locator('[data-final-repaso]').count()) === 1 && /1 de 2/.test(await page.locator('[data-resultado-repaso-apuntes]').textContent()))
  const filas = await page.locator('[data-fila-repaso]').evaluateAll((f) => f.map((x) => x.dataset.filaRepaso))
  comprobar('filas: bajó y sigue', filas.join(',') === 'bajo,mal', filas.join(','))
  comprobar('XP del repaso', /3/.test((await page.locator('[data-final-repaso]').textContent()) ?? ''))
  await foto('repaso-final')
  await page.locator('[data-repasar-otra-vez]').click()
  await espera(900)
  comprobar('otra vez: 1 pregunta, otra hermana', (await page.locator('[data-segmento]').count()) === 1 && (await hermana()) !== h2 && (await hermana()) !== 'p12:r1', await hermana())
  await page.locator('[aria-label="Salir del repaso"]').click()
  await espera(700)
  comprobar('✕ vuelve a Apuntes', page.url().endsWith('#/aprender/apuntes'))
  await ir('#/repasar/1.1')
  comprobar('sin banderas: «Nada que repasar»', (await page.locator('[data-sin-banderas]').count()) === 1)

  comprobar('sin errores de la página', errores.length === 0, errores.join(' | '))
  await browser.close()
}
console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
