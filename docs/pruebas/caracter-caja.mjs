// Prueba «Carácter» en la Caja de ritmos (P5.4, 2.ª entrega; propuesta: https://claude.ai/artifact/JSgekVk5isu5rQ3DzjPptN), a 375 px en claro y oscuro:
//  - node (`datos`): en medio no cambia nada, cada lado mueve lo suyo, nada se sale de su rango, «Regresar» deja todo igual;
//  - `audio`: los golpes de las cuatro esquinas, bajo el techo y audibles;
//  - pantalla: candado, mover, ver moverse las perillas, corregir a mano, guardar y regresar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/caracter-caja.mjs [carpeta-de-capturas]   (SOLO=datos,audio,claro,oscuro)
import { createRequire } from 'node:module'
import { renderGolpes } from './render-golpes-caja.mjs'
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
const Q = await import('../../src/theory/caracter.js')
const K = await import('../../src/theory/kit.js')
const { limpiarBus } = await import('../../src/theory/buses.js')
const ESQUINAS = [[-1, 1], [1, 1], [-1, -1], [1, -1]]
const LIMPIO = { golpes: null, bus: null }
const MOVIDO = { golpes: { kick: { golpe: 0.95, cola: 0.6, semis: 4 }, hat: { golpe: 0.05, cola: 0.02, semis: -4 } }, bus: { cuarto: { caja: 0.9 }, pegamento: 0.4, suciedad: 0.8 } }

function datos() {
  const r = (resultados.datos = {})
  const suyo = { patron: { kick: [0] }, bpm: 97, swing: 0.3, ...MOVIDO, caracter: null }
  const uno = Q.moverCaracter(suyo, [-0.8, 0.9])
  comprobar(r, 'no toca los pasos, el tempo ni el swing', uno.patron === suyo.patron && uno.bpm === 97 && uno.swing === 0.3)
  comprobar(r, 'mover mil veces parte siempre de lo de antes', JSON.stringify(Q.moverCaracter(Q.moverCaracter(uno, [1, -1]), [-0.8, 0.9])) === JSON.stringify(uno))
  comprobar(r, '«Regresar» deja todo igual', JSON.stringify(Q.regresar(uno)) === JSON.stringify(suyo))
  comprobar(r, 'en medio, como estaba', JSON.stringify(Q.moverCaracter(uno, [0.05, -0.05])) === JSON.stringify(suyo))
  for (const [nombre, antes] of Object.entries({ LIMPIO, MOVIDO })) {
    const malos = []
    for (let x = -1; x <= 1; x += 0.25) for (let y = -1; y <= 1; y += 0.25) {
      const { golpes, bus } = Q.conCaracter([x, y], antes)
      // Lo que se guarda tiene que sobrevivir a la revisión: nada fuera de rango.
      if (JSON.stringify(K.limpiarGolpes(golpes)) !== JSON.stringify(golpes) || JSON.stringify(limpiarBus(bus)) !== JSON.stringify(bus)) malos.push([x, y])
      if (antes === MOVIDO && bus.pegamento !== 0.4) malos.push('pegamento')
    }
    comprobar(r, `${nombre}: nada se sale de su rango`, !malos.length, JSON.stringify(malos.slice(0, 4)))
  }
  const en = (p) => {
    const { golpes, bus } = Q.conCaracter(p, LIMPIO)
    return { ...(golpes?.snare ?? K.GOLPES_CAJA.snare), suciedad: bus?.suciedad ?? 0, cuarto: bus?.cuarto.caja ?? 0, bombo: bus?.cuarto.bombo ?? 0 }
  }
  const [arriba, abajo, izq, der] = [[0, 1], [0, -1], [-1, 0], [1, 0]].map(en)
  comprobar(r, 'arriba: más golpe, menos cola y sucio; abajo: más cola y cuarto', arriba.golpe > abajo.golpe && arriba.cola < abajo.cola && arriba.suciedad > 0.2 && !abajo.suciedad && abajo.cuarto > 0.3 && !arriba.cuarto && !abajo.bombo, JSON.stringify([arriba, abajo]))
  comprobar(r, 'de lado: el tono; lo oscuro se ensucia más', izq.semis === -4 && der.semis === 4 && en([-1, 1]).suciedad > en([1, 1]).suciedad, JSON.stringify([izq, der]))
  comprobar(r, 'lo guardado roto no truena', [null, 3, {}, { pos: [1] }, { pos: [9, 0] }, { pos: [0, 0] }, { pos: ['a', 1] }].every((x) => Q.limpiarCaracter(x) === null) && JSON.stringify(Q.limpiarCaracter(uno.caracter)) === JSON.stringify(uno.caracter))
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const filas = Object.keys(K.GOLPES_CAJA)
  const [antes, ...m] = await Promise.all([null]).then(async () => {
    const casos = [filas.map((fila) => ({ fila, forma: K.GOLPES_CAJA[fila] })), ...ESQUINAS.map((p) => filas.map((fila) => ({ fila, forma: Q.conCaracter(p, LIMPIO).golpes[fila] })))]
    const l = await renderGolpes(page, BASE, casos.flat())
    return casos.map((_, i) => l.slice(i * filas.length, (i + 1) * filas.length))
  })
  const nombres = ['oscura y agitada', 'clara y agitada', 'oscura y quieta', 'clara y quieta']
  nombres.forEach((n, i) => comprobar(r, `${n}: bajo el techo y audible (${m[i].map((x) => x.rms.toFixed(0)).join()} dB)`, m[i].every((x, f) => x.pico < 1 && Math.abs(x.rms - antes[f].rms) < 9), m[i].map((x, f) => `${filas[f]} ${(x.rms - antes[f].rms).toFixed(1)} pico ${x.pico.toFixed(2)}/${antes[f].pico.toFixed(2)}`).join()))
  comprobar(r, 'agitada: cada golpe se corta antes que quieta', filas.every((_, f) => m[0][f].cae < m[2][f].cae && m[1][f].cae < m[3][f].cae), JSON.stringify([m[0], m[2]].map((l) => l.map((x) => x.cae))))
  await browser.close()
}

async function pantalla(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const abrir = async (lecciones, caja) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, lecciones, caja]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones, retos: {} }))
        localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(caja))
      },
      [tema, lecciones, caja],
    )
    await page.goto(BASE + '#/caja')
    await page.reload()
    await espera(700)
  }
  const guardado = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:caja:v1')))
  const PATRON = { patron: { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, bpm: 90, swing: 0 }
  const hecha = { completada: true }
  const vista = (v) => page.locator(`[data-ab="${v}"]`)
  const perilla = (id) => page.locator(`[data-perilla="${id}"]`).getAttribute('data-valor')
  const alPunto = async ([x, y]) => {
    const c = await page.locator('[data-clima]').boundingBox()
    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
    await page.mouse.down()
    await page.mouse.move(c.x + 26 + ((c.width - 52) * (x + 1)) / 2, c.y + 26 + ((c.height - 52) * (1 - y)) / 2, { steps: 6 })
    await page.mouse.up()
    await espera(250)
  }

  await abrir({ '12.1': hecha, '15.3': hecha }, PATRON)
  await vista('golpes').click()
  await espera(300)
  comprobar(r, 'sin la P5.4 no sale', (await page.locator('[data-clima]').count()) === 0 && (await page.locator('[data-perilla="cuarto"]').count()) === 0)
  await abrir({ '12.1': hecha, '15.3': hecha, '10.4': hecha }, { ...PATRON, golpes: { kick: { golpe: 0.7, cola: 0.3, semis: 0 } } })
  const antes = await guardado()
  await vista('golpes').click()
  await espera(300)
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
  comprobar(r, 'con la P5.4 sale, sin scroll de lado', (await page.locator('[data-clima="0.00,0.00"]').count()) === 1 && ancho <= 376, String(ancho))
  await foto('caracter')
  await alPunto([-0.9, 0.9])
  const oscura = await guardado()
  comprobar(r, 'mover suena y mueve sus perillas', (await page.locator('[data-rack="sonando"]').count()) === 1 && oscura.golpes.snare.semis === -4 && Number(await perilla('suciedad')) > 30, JSON.stringify(oscura.golpes))
  comprobar(r, 'los pasos y el tempo no cambian', JSON.stringify(oscura.patron) === JSON.stringify(antes.patron) && oscura.bpm === antes.bpm)
  await foto('caracter-agitada')
  await alPunto([0.8, -0.9])
  await page.locator('[data-golpe="snare"]').focus()
  comprobar(r, 'quieta: el cuarto se abre y la suciedad se va', Number(await perilla('cuarto')) > 20 && Number(await perilla('suciedad')) === 0, `${await perilla('cuarto')} ${await perilla('suciedad')}`)
  await foto('caracter-quieta')
  await page.locator('[data-perilla="suciedad"]').getByRole('slider').focus()
  await page.keyboard.press('ArrowUp')
  await espera(150)
  comprobar(r, 'se corrige a mano y el punto se queda', (await guardado()).bus.suciedad > 0 && (await guardado()).caracter.pos[0] > 0.5)
  await page.reload()
  await espera(700)
  await vista('golpes').click()
  await espera(300)
  comprobar(r, 'al volver sigue ahí', (await page.locator('[data-golpes-inicio]').textContent()) === 'Regresar' && (await guardado()).bus.suciedad > 0)
  await page.locator('[data-golpes-inicio]').click()
  await espera(150)
  comprobar(r, '«Regresar» deja todo como estaba', JSON.stringify(await guardado()) === JSON.stringify(antes) && (await page.locator('[data-golpes-inicio]').textContent()) === 'Como estaban', JSON.stringify(await guardado()))
  await page.locator('[data-clima]').focus()
  await page.keyboard.press('ArrowUp')
  await espera(150)
  comprobar(r, 'con el teclado también', (await guardado()).caracter?.pos.join() === '0,0.15', JSON.stringify((await guardado()).caracter))
  await page.locator('[data-inicio="house"]').click()
  await espera(150)
  comprobar(r, 'otro ritmo empieza limpio', (await guardado()).caracter === null && (await guardado()).golpes === null)
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, claro: () => pantalla('claro'), oscuro: () => pantalla('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map(async (p) => partes[p]()).map((x, i) => x.catch((e) => comprobar((resultados[solo[i]] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
