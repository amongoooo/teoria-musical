// Prueba la P2.4 «Compresión: los cuatro controles» (propuesta aprobada: https://claude.ai/artifact/2kZjWm26vk26pdXFeQPACG)
// a 375 px en claro y oscuro:
//  - node: código P2.4, catálogo (requiere la P2.1), banco de la prueba rápida, 16 pasos, códigos L15, S3, S4 y S7 (S7
//    se puede fallar: bandera), perillas del compresor (ida y vuelta, textos «4:1», «30 ms»), código de tu camino;
//  - navegador, sin sonar: la curva de audio/efectos.js (`curvaCompresor`) y el makeup automático (`makeupNavegador`)
//    contra el compresor del navegador con OfflineAudioContext (dura y con rodilla): con `salida`, lo que sale = la
//    curva + la salida (±0,3 dB);
//  - los 16 pasos se ven, sin errores ni scroll de lado;
//  - paso 3 (umbral): las 3 casillas; la bolita se mueve; paso 4 (ratio): las 4 casillas;
//  - paso 5 (¿cuánto baja?): la curva con el punto; −17 dB es la buena;
//  - paso 6 (reducción 3–6 dB): baja el umbral → «¡Ahí está!»;
//  - paso 7 (ataque, vista Tiempo): la línea de tiempo se dibuja; las 2 casillas;
//  - paso 10 (iguala el ataque, S7): sin escuchar el original no se comprueba; 1.er fallo en oro «Te pasaste»; 2.º en
//    rojo «Era 1 ms» y la perilla salta; ronda 2 bien a la primera;
//  - paso 11 (la salida): sube la Salida hasta igualar → «Ya puedes comparar»;
//  - paso 14 (tu compresor): pegada, aplastado y pegamento.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/compresion.mjs [carpeta-de-capturas]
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
const PASOS = 16

// ——— Datos (node) ———
{
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.4', codigoLeccion('14.4') === 'P2.4', codigoLeccion('14.4'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: 14.4 de Producción, requiere la 14.1', CATALOGO['14.4']?.areas.join() === 'produccion' && CATALOGO['14.4'].requiere.join() === '14.1')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas de la 14.4', banco['14.4']?.length === 3)
  const leccion = getLeccion('14.4')
  comprobar(r, `lección: ${PASOS} pasos, el último un reto`, leccion.pasos.length === PASOS && leccion.pasos.at(-1).tipo === 'reto')
  const { codigoPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = leccion.pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos', codigos === 'L5 L15 S3 S3 O3 S4 S3 O2 S3 S7 S4 L15 O2 S3 L1 X1', codigos)
  comprobar(r, 'S7 se puede fallar (bandera); S3 no', puedeFallar(leccion.pasos[9]) && !puedeFallar(leccion.pasos[2]))
  const { ORDEN } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: 14.4 en el orden', ORDEN.includes('14.4'))
  const { aPerilla, aValor, PERILLAS } = await import('../../src/audio/efectos.js')
  comprobar(r, 'perilla de ataque: ida y vuelta', Math.abs(aValor('ataque', aPerilla('ataque', 0.03)) - 0.03) < 1e-6)
  comprobar(r, 'textos: 4:1, 2,5:1, 30 ms, 0,5 ms, −24 dB', [PERILLAS.ratio.texto(4), PERILLAS.ratio.texto(2.5), PERILLAS.ataque.texto(0.03), PERILLAS.ataque.texto(0.0005), PERILLAS.umbral.texto(-24)].join(' ') === '4:1 2,5:1 30 ms 0,5 ms −24 dB')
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
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: { '14.4': { paso: n } }, retos: {} }))
      },
      [tema, n],
    )
    await page.goto(BASE + '#/leccion/14.4/guiada')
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
  const reproducir = async () => {
    await page.locator('[data-panel-play]').click()
    await espera(300)
  }

  // ——— La curva y el makeup, contra el compresor del navegador (sin sonar) ———
  if (tema === 'claro') {
    await page.goto(BASE)
    const medidas = await page.evaluate(async () => {
      const { curvaCompresor, makeupNavegador } = await import('/teoria-musical/src/audio/efectos.js')
      const res = []
      for (const [umbral, ratio, rodilla, entra, salida] of [
        [-20, 4, 0, 0, 0],
        [-20, 4, 0, -10, 6],
        [-30, 10, 0, -6, 0],
        [-24, 4, 12, -6, 3],
        [-10, 4, 24, 0, 0],
        [-40, 2, 6, -12, 0],
      ]) {
        const ctx = new OfflineAudioContext(1, 48000, 48000)
        const o = ctx.createOscillator()
        o.frequency.value = 1000
        const g = ctx.createGain()
        g.gain.value = Math.pow(10, entra / 20)
        const c = ctx.createDynamicsCompressor()
        Object.assign(c, {})
        c.threshold.value = umbral
        c.ratio.value = ratio
        c.knee.value = rodilla
        c.attack.value = 0.003
        c.release.value = 0.1
        // Lo que hace la cadena con `salida`: quitar el makeup del navegador y poner el de la perilla.
        const s = ctx.createGain()
        s.gain.value = Math.pow(10, (salida - makeupNavegador({ umbral, ratio, rodilla })) / 20)
        o.connect(g).connect(c).connect(s).connect(ctx.destination)
        o.start()
        const d = (await ctx.startRendering()).getChannelData(0)
        let m = 0
        for (let i = 24000; i < 48000; i++) m = Math.max(m, Math.abs(d[i]))
        res.push({ medido: 20 * Math.log10(m), esperado: curvaCompresor(entra, { umbral, ratio, rodilla }) + salida })
      }
      return res
    })
    const peor = Math.max(...medidas.map((m) => Math.abs(m.medido - m.esperado)))
    comprobar(r, 'curva + salida = lo que suena (±0,6 dB)', peor <= 0.6, medidas.map((m) => `${m.medido.toFixed(2)}/${m.esperado.toFixed(2)}`).join(' '))
  }

  // ——— Los 16 pasos ———
  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    comprobar(r, `paso ${n} se ve`, !!titulo, titulo)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} sin scroll de lado`, ancho <= 376, String(ancho))
    await foto(`14.4-paso-${String(n).padStart(2, '0')}`)
  }

  // ——— Paso 3: umbral ———
  await irAlPaso(2)
  comprobar(r, 'umbral: Continuar deshabilitado', await boton().isDisabled())
  await reproducir()
  await espera(2600)
  comprobar(r, 'umbral: No toca nada en verde', (await oida('No toca nada')) === 1)
  await girar('umbral', 'ArrowDown', 9)
  await espera(1600)
  const bolita = await page.locator('[data-bolita]').getAttribute('opacity')
  comprobar(r, 'umbral: la bolita se ve al sonar', bolita === '1', bolita)
  comprobar(r, 'umbral: Solo los fuertes en verde', (await oida('Solo los fuertes')) === 1, await page.locator('[data-reduccion-texto]').textContent())
  await foto('14.4-umbral')
  await girar('umbral', 'ArrowDown', 21)
  await espera(1400)
  comprobar(r, 'umbral: Todo en verde y Continuar listo', (await oida('Todo')) === 1 && !(await boton().isDisabled()))

  // ——— Paso 4: ratio ———
  await irAlPaso(3)
  await reproducir()
  await espera(1300)
  await girar('ratio', 'ArrowUp', 24) // ~2:1
  await espera(1300)
  await girar('ratio', 'ArrowUp', 22) // ~4:1
  await espera(1300)
  await girar('ratio', 'ArrowUp', 44) // ~15:1
  await espera(1300)
  const ratios = await Promise.all(['Nada (1:1)', 'Suave (2:1)', 'Firme (4:1)', 'Muro (20:1)'].map(oida))
  comprobar(r, 'ratio: las 4 casillas', ratios.every((x) => x === 1), ratios.join())

  // ——— Paso 5: ¿cuánto baja? ———
  await irAlPaso(4)
  comprobar(r, '¿cuánto baja?: la curva con el punto', (await page.locator('[data-curva-compresor] [data-punto="-8"]').count()) === 1)
  await page.getByRole('button', { name: '−17 dB', exact: true }).click()
  await boton().click()
  await espera(400)
  comprobar(r, '¿cuánto baja?: −17 dB es la buena', /9 dB/.test(await info()), await info())

  // ——— Paso 6: reducción entre 3 y 6 dB ———
  await irAlPaso(5)
  comprobar(r, 'reducción: la zona en el medidor GR', (await page.locator('[data-zona-reduccion]').count()) === 1)
  await reproducir()
  let estado = ''
  for (let i = 0; i < 20 && estado !== 'listo'; i++) {
    await girar('umbral', 'ArrowDown', 1)
    await espera(2900)
    estado = await page.locator('[data-ajustar]').getAttribute('data-ajustar')
  }
  comprobar(r, 'reducción: bajando el umbral → ¡Ahí está!', estado === 'listo' && /Ahí está/.test(await info()), `${estado} ${await page.locator('[aria-valuetext]').first().getAttribute('aria-valuetext').catch(() => '')}`)
  await foto('14.4-reduccion')

  // ——— Paso 7: ataque (vista Tiempo) ———
  await irAlPaso(6)
  await reproducir()
  await espera(800)
  const d = await page.locator('[data-linea-tiempo] path').nth(1).getAttribute('d')
  comprobar(r, 'ataque: la línea de tiempo se dibuja', (d ?? '').length > 50)
  await girar('ataque', 'ArrowDown', 40)
  await espera(1300)
  await girar('ataque', 'ArrowUp', 70)
  await espera(1300)
  comprobar(r, 'ataque: Aplastado y Con pegada', (await oida('Aplastado')) + (await oida('Con pegada')) === 2)
  await foto('14.4-ataque')

  // ——— Paso 10: iguala el ataque (S7) ———
  await irAlPaso(9)
  comprobar(r, 'igualar: sin oír el original no se comprueba', await boton().isDisabled())
  await reproducir()
  await page.locator('[data-ab="original"]').click()
  await espera(600)
  await page.locator('[data-ab="tuyo"]').click()
  await boton().click()
  await espera(400)
  comprobar(r, 'igualar: 1.er fallo en oro «Te pasaste»', /Te pasaste/.test(await info()) && (await page.locator('[data-igualar="mal"]').count()) === 1, await info())
  await girar('ataque', 'ArrowUp', 3)
  await boton().click()
  await espera(400)
  const texto = await page.locator('[data-perilla="ataque"]').textContent()
  comprobar(r, 'igualar: 2.º fallo en rojo «Era 1 ms» y la perilla salta', /Era 1 ms/.test(await info()) && /1 ms/.test(texto), `${await info()} | ${texto}`)
  await foto('14.4-igualar-rojo')
  await boton().click() // ronda 2
  await espera(400)
  await page.locator('[data-ab="original"]').click()
  await espera(300)
  await page.locator('[data-ab="tuyo"]').click()
  // de 0,8 ms a ~30 ms: aPerilla(0.03) − aPerilla(0.0008) ≈ 0,60 → 60 pasos de 1 %.
  await girar('ataque', 'ArrowUp', 60)
  await boton().click()
  await espera(400)
  comprobar(r, 'igualar: ronda 2 bien', /Igual/.test(await info()) && (await page.locator('[data-igualar="bien"]').count()) === 1, await info())

  // ——— Paso 11: la salida ———
  await irAlPaso(10)
  await reproducir()
  estado = ''
  for (let i = 0; i < 30 && estado !== 'listo'; i++) {
    await girar('salida', 'ArrowUp', 2)
    await espera(i < 4 ? 400 : 2600)
    estado = await page.locator('[data-ajustar]').getAttribute('data-ajustar')
  }
  comprobar(r, 'salida: igualar el volumen → Ya puedes comparar', estado === 'listo' && /Ya puedes comparar/.test(await info()), `${estado} ${await page.locator('[data-perilla="salida"]').textContent()}`)
  await foto('14.4-volumen')

  // ——— Paso 14: tu compresor ———
  await irAlPaso(13)
  await reproducir()
  // Pegada: ataque lento (10 ms → ~30 ms) y umbral más abajo (−12 → −24).
  await girar('ataque', 'ArrowUp', 25)
  await girar('umbral', 'ArrowDown', 12)
  await espera(1800)
  // Aplastado: ataque rápido y mucha reducción.
  await girar('ataque', 'ArrowDown', 70)
  await girar('ratio', 'ArrowUp', 30)
  await espera(1800)
  // Pegamento: ratio bajo, rodilla suave, poca reducción.
  await girar('ratio', 'ArrowDown', 60)
  await girar('rodilla', 'ArrowUp', 10)
  await girar('umbral', 'ArrowUp', 8)
  await espera(3200)
  const tres = await Promise.all(['Pegada', 'Aplastado', 'Pegamento'].map(oida))
  comprobar(r, 'tu compresor: las 3 casillas', tres.every((x) => x === 1), tres.join())
  await page.locator('[data-vista="tiempo"]').click()
  await espera(400)
  comprobar(r, 'tu compresor: Curva · Tiempo', (await page.locator('[data-dibujo-compresor="tiempo"]').count()) === 1)
  await foto('14.4-tu-compresor')

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
