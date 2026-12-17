// Prueba la P2.1 «Cómo funciona un efecto» y el Panel de efecto (plan aprobado: https://claude.ai/artifact/QjZjc3snSWkmUaxRknYbgE)
// a 375 px en claro y oscuro:
//  - node: Producción 1–5 = módulos 12, 14 (Efectos, 11 lecciones), 13, 15 y 10; código P2.1; catálogo sin prerrequisitos;
//    banco de la prueba rápida; códigos S3 y S4; perillas de audio/efectos.js (ida y vuelta, dB ↔ ganancia);
//  - los 13 pasos se ven, sin errores ni scroll de lado;
//  - paso 3 (filtro): Reproducir, girar la perilla a lo oscuro y a lo brillante, y «Sin efecto» → las 3 casillas en verde;
//    la curva sigue a la perilla;
//  - paso 4 (la trampa del volumen): «Son el mismo» → bien;
//  - paso 6 (deja espacio): empieza en rojo con «Clip»; bajar el volumen hasta la zona → «¡Con espacio!»;
//  - paso 7 (seco y mojado): la cola se dibuja con la mezcla; Seco, Un poco y Todo mojado → Continuar;
//  - paso 10 (insert o envío): EQ … De-esser al insert y Reverb, Delay al envío → todo verde.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/efectos.mjs [carpeta-de-capturas]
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
const PASOS = 13

// ——— Datos (node) ———
{
  const r = (resultados.datos = {})
  const { MODULOS_POR_AREA, codigoLeccion, nombreModulo, getModulo } = await import('../../src/content/index.js')
  const prod = MODULOS_POR_AREA.filter((m) => m.area === 'produccion').map((m) => `${nombreModulo(m)}=${m.numero}`).join(' ')
  comprobar(r, 'Producción 1–5 = 12, 14, 13, 15 y 10', prod === 'Producción 1=12 Producción 2=14 Producción 3=13 Producción 4=15 Producción 5=10', prod)
  const efectos = getModulo(14)
  comprobar(r, 'Producción 2 = Efectos, 11 lecciones', efectos?.titulo === 'Efectos' && efectos.lecciones.length === 11, `${efectos?.titulo} ${efectos?.lecciones.length}`)
  comprobar(r, 'Mezcla y máster = módulo 15, 8 lecciones', getModulo(15)?.lecciones.length === 8)
  comprobar(r, 'código P2.1', codigoLeccion('14.1') === 'P2.1', codigoLeccion('14.1'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: 14.1 de Producción, sin prerrequisitos', CATALOGO['14.1']?.areas.join() === 'produccion' && CATALOGO['14.1'].requiere.length === 0)
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas de la 14.1', banco['14.1']?.length === 3)
  const { RUTAS_PROXIMAS } = await import('../../src/content/rutas.js')
  comprobar(r, 'rutas próximas: Efectos y mezcla, Sound design', RUTAS_PROXIMAS.map((x) => x.nombre).join() === 'Efectos y mezcla,Sound design')
  const leccion = (await import('../../src/content/modulo-14/leccion-14-1.js')).default
  comprobar(r, `lección: ${PASOS} pasos, el último un reto`, leccion.pasos.length === PASOS && leccion.pasos.at(-1).tipo === 'reto')
  const { codigoPaso } = await import('../../src/content/actividad.js')
  comprobar(r, 'códigos S3 (explorar) y S4 (ajustar)', codigoPaso(leccion.pasos[2]) === 'S3' && codigoPaso(leccion.pasos[5]) === 'S4')
  const { aPerilla, aValor, dbAGanancia, gananciaADb } = await import('../../src/audio/efectos.js')
  const ida = Math.round(aValor('frecuencia', aPerilla('frecuencia', 1000)))
  comprobar(r, 'perilla de frecuencia: ida y vuelta', ida === 1000, String(ida))
  comprobar(r, 'perilla de mezcla y fader', aPerilla('mezcla', 0.25) === 0.25 && aValor('fader', aPerilla('fader', -6)) === -6)
  comprobar(r, 'dB ↔ ganancia', Math.abs(dbAGanancia(-6) - 0.501) < 0.001 && Math.round(gananciaADb(2)) === 6)
}

for (const tema of ['claro', 'oscuro']) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: carpeta ? 2 : 1, hasTouch: true })
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))

  const irAlPaso = async (n) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, n]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: { '14.1': { paso: n } }, retos: {} }))
      },
      [tema, n],
    )
    await page.goto(BASE + '#/leccion/14.1/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent().catch(() => '')
  const perilla = (id) => page.locator(`[data-perilla="${id}"] [role="slider"]`)
  const girar = async (id, tecla, veces) => {
    await perilla(id).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).count()

  // ——— Los 13 pasos ———
  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1, h2').first().textContent()
    comprobar(r, `paso ${n} se ve`, !!titulo, titulo)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} sin scroll de lado`, ancho <= 376, String(ancho))
    await foto(`14.1-paso-${String(n).padStart(2, '0')}`)
  }

  // ——— Paso 3: el filtro ———
  await irAlPaso(2)
  comprobar(r, 'filtro: Continuar deshabilitado', await boton().isDisabled())
  await page.locator('[data-panel-play]').click()
  await espera(300)
  comprobar(r, 'filtro: suena', (await page.locator('[data-panel-efecto="filtro"][data-sonando]').count()) === 1)
  const antes = Number(await page.locator('[data-curva-filtro]').getAttribute('data-curva-filtro'))
  await girar('frecuencia', 'ArrowDown', 30)
  const despues = Number(await page.locator('[data-curva-filtro]').getAttribute('data-curva-filtro'))
  comprobar(r, 'filtro: la curva sigue a la perilla', antes === 2000 && despues <= 500, `${antes} → ${despues}`)
  await espera(1300)
  comprobar(r, 'filtro: Oscuro en verde', (await oida('Oscuro')) === 1)
  await girar('frecuencia', 'ArrowUp', 62)
  await espera(1300)
  comprobar(r, 'filtro: Brillante en verde', (await oida('Brillante')) === 1)
  await page.locator('[data-ab="sin"]').click()
  await espera(1300)
  comprobar(r, 'filtro: Sin efecto en verde', (await oida('Sin efecto')) === 1)
  comprobar(r, 'filtro: Continuar listo', !(await boton().isDisabled()) && /primer filtro/.test(await info()), await info())
  await foto('14.1-filtro')

  // ——— Paso 4: la trampa del volumen ———
  await irAlPaso(3)
  await page.getByText('Son el mismo', { exact: false }).click()
  await boton().click()
  await espera(400)
  comprobar(r, 'trampa: «Son el mismo» es la buena', (await page.locator('[data-estado="bien"]').count()) >= 1, await info())

  // ——— Paso 6: deja espacio ———
  await irAlPaso(5)
  await page.locator('[data-panel-play]').click()
  await espera(1500)
  comprobar(r, 'fader: empieza en rojo con Clip', (await page.locator('[data-medidor][data-clip="si"]').count()) === 1 && (await page.locator('[data-ajustar="fuerte"]').count()) === 1)
  await foto('14.1-fader-rojo')
  await girar('fader', 'ArrowDown', 12) // de +9 a −3 dB
  await espera(3200)
  const estado = await page.locator('[data-ajustar]').getAttribute('data-ajustar')
  comprobar(r, 'fader: en la zona → ¡Con espacio!', estado === 'listo' && /Con espacio/.test(await info()), `${estado} ${await page.locator('[data-pico-texto]').textContent()}`)
  await foto('14.1-fader-listo')

  // ——— Paso 7: seco y mojado ———
  await irAlPaso(6)
  await page.locator('[data-panel-play]').click()
  await espera(300)
  await girar('mezcla', 'ArrowDown', 50)
  comprobar(r, 'reverb: la cola se dibuja con la mezcla', (await page.locator('[data-cola-reverb]').getAttribute('data-cola-reverb')) === '0')
  await espera(1300)
  await girar('mezcla', 'ArrowUp', 25)
  await espera(1300)
  await girar('mezcla', 'ArrowUp', 70)
  await espera(1300)
  comprobar(r, 'reverb: las 3 casillas en verde', (await oida('Seco')) + (await oida('Un poco')) + (await oida('Mojado')) === 3)
  comprobar(r, 'reverb: Continuar listo', !(await boton().isDisabled()))

  // ——— Paso 10: insert o envío ———
  await irAlPaso(9)
  const destino = { EQ: 'insert', Compresor: 'insert', 'De-esser': 'insert', Saturación: 'insert', Reverb: 'envio', Delay: 'envio' }
  for (const [ficha, caja] of Object.entries(destino)) {
    await page.locator(`[data-ficha="${ficha}"]`).click()
    await page.locator(`[data-caja="${caja}"]`).click()
  }
  await boton().click()
  await espera(500)
  comprobar(r, 'insert o envío: todo verde', (await page.locator('[data-ficha][data-estado="bien"]').count()) === 6, await info())
  await foto('14.1-insert-envio')

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
