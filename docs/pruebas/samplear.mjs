// Prueba la P3.11 «Samplear y cortar» (propuesta aprobada: https://claude.ai/artifact/Mnigg69wY4WnQHTxFwfwn4) y el nivel 13 de Timbre, a
// 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (S38, S39, S40), código de tu camino, golpes, cortes, loops y fallas;
//  - audio (en vivo): un pedazo tocado con el dedo sale con su fundido y el que sigue lo calla; el bucle sigue donde iba al cambiar de largo;
//  - los 16 pasos sin errores ni scroll de lado; S38, S39 y S40 jugados.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/samplear.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const M = await import('../../src/theory/samples.js')
const { SR, muestrasDe } = await import('../../src/theory/cortes.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.11', codigoLeccion('13.11') === 'P3.11', codigoLeccion('13.11'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['13.11']?.requiere.join() === '12.1,13.4')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.11']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.11')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'S38 S38 L2 O2 S38 S38 S39 S39 L2 S40 S40 S40 L5 L1 L2 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L[125]$/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan los que deben', pasos.map((p, i) => (puedeFallar(p) ? i : '')).filter((x) => x !== '').join() === '3,4,7,10')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 13.11 entra', ORDEN.includes('13.11') && VERSIONES.at(-1) === ORDEN.length)

  // Encontrar los golpes.
  for (const id of ['bateria', 'acordes']) {
    const g = M.golpesDe(M.disco(id)).filter((x) => x.fuerza > -30)
    const lejos = M.GOLPES[id].map((t) => Math.min(...g.map((x) => Math.abs(x.t - t))))
    comprobar(r, `${id}: encuentra sus 8 golpes (ms) ${lejos.map((x) => Math.round(x * 1000))}`, Math.max(...lejos) < 0.025)
  }
  const quedan = [...Array(13)].map((_, k) => M.quedaronCortes(M.cortesDe(M.disco('bateria'), k / 12), M.GOLPES.bateria))
  comprobar(r, 'la sensibilidad pasa por las tres zonas, en orden', quedan.join(' ').replace(/(\w+)( \1)+/g, '$1') === 'juntos uno demas', quedan.join())
  const picos = ['bateria', 'acordes', 'cancion', 'caja', 'nota', 'stabGrave', 'stabAcorde', 'stabAgudo'].map((id) => +M.disco(id).reduce((a, x) => Math.max(a, Math.abs(x)), 0).toFixed(2))
  comprobar(r, `ningún disco se pasa del techo ${picos}`, picos.every((x) => x > 0.5 && x <= 0.91))

  // Los sonidos.
  const largo = (b) => muestrasDe(b).length / SR
  comprobar(r, 'el loop original en su orden dura un compás', Math.abs(largo({ id: 'orden', disco: 'acordes', cortes: M.GOLPES.acordes, orden: M.ordenOriginal(M.GOLPES.acordes, M.COMPAS) }) - M.COMPAS) < 0.001)
  const salto = (b, de = 0) => muestrasDe(b).reduce((m, x, i, d) => (i > de * SR ? Math.max(m, Math.abs(x - d[i - 1])) : m), 0)
  const clic = (sale) => salto({ id: 'corte', ...M.corteCon('truena', 'stabGrave'), ...(sale && { sale }), pasos: [0], pulso: false }, 0.2)
  comprobar(r, `el clic está y el fundido lo quita ${clic(0).toFixed(3)} ${clic(0.012).toFixed(3)}`, clic(0) > 6 * clic(0.012))
  const vuelta = { cortes: M.CUARTOS, orden: M.enPasos([0, 3, 0, 1]) }
  comprobar(r, 'qué pedazo suena y dónde', M.dondeOrden(vuelta, M.PASO * 4 + 0.1, M.COMPAS).pedazo === 3 && Math.abs(M.dondeOrden(vuelta, M.PASO * 4 + 0.1, M.COMPAS).t - M.CUARTOS[3] - 0.1) < 1e-6)
  const al = [...Array(200)].map(() => M.revolver(8))
  comprobar(r, 'revolver: siempre algo en cada tiempo y nunca un pedazo que no hay', al.every((o) => [0, 4, 8, 12].every((p) => o[p] !== null) && o.every((x) => x === null || (x >= 0 && x < 8))))

  // Los pasos.
  const { a, avisos } = pasos[4].objetivo
  comprobar(r, 'vuelta: empieza corta, un compás pasa y cada falla tiene aviso', M.fallaVuelta(a) === 'corto' && M.fallaVuelta(M.COMPAS) === null && avisos.corto && avisos[M.fallaVuelta(3.2)])
  const iman = [-0.03, 0.02].map((x) => M.alGolpe(M.disco('dosCompases'), M.COMPAS + x, 0.035))
  comprobar(r, 'vuelta: el imán deja el compás bien', iman.every((x) => M.fallaVuelta(x) === null), String(iman))
  const { faltan, sobra } = pasos[7].objetivo
  const mal = M.fallaCortes([...M.GOLPES.bateria.filter((_, i) => !faltan.includes(i)), ...sobra], M.GOLPES.bateria)
  comprobar(r, 'poner: empieza con dos que faltan y uno que sobra', mal.faltan.length === 2 && mal.sobran.length === 1)
  comprobar(r, 'escribir: empieza mal y cada orden usa pedazos que hay', pasos[10].objetivo.rondas.every(({ meta }) => M.ordenMal([0, 1, 2, 3], meta).length > 0 && meta[0] === 0))
  comprobar(r, 'inicio: las tres zonas existen', M.queInicio(0.03, M.GOLPE_CAJA) === 'tarde' && M.queInicio(M.GOLPE_CAJA, M.GOLPE_CAJA) === 'justo' && M.queInicio(M.GOLPE_CAJA + 0.05, M.GOLPE_CAJA) === 'mocho')

  // Timbre.
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: el 13 con la 13.11', m.niveles >= 13 && m.requiereNivel[13] === '13.11' && m.elementosNuevos(13).join() === M.FALLAS_CORTE.join())
  const salieron = new Set()
  const raros = []
  const dbs = {}
  for (let d = 1; d <= 5; d++) {
    for (let k = 0; k < 40; k++) {
      const p = m.generar(13, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (!m.opciones(13).some((x) => x.id === p.item) || /undefined|NaN/.test(p.explicacion) || p.onda.corte.falla !== p.item) raros.push(p.item)
    }
    const p = m.generar(13, { dificultad: d }, null, { items: {}, nuevos: [] })
    const v = M.FALLAS_CORTE.map((id) => muestrasDe(p.sonidoDe(id).bufer)).map((y) => 10 * Math.log10(y.reduce((s, x) => s + x * x, 0) / y.length))
    dbs[d] = +(Math.max(...v) - Math.min(...v)).toFixed(1)
  }
  comprobar(r, 'Timbre 13: todas las respuestas salen', !raros.length && salieron.size === 4, raros[0])
  comprobar(r, `nivel 13: el volumen no delata (dB) ${JSON.stringify(dbs)}`, Object.values(dbs).every((x) => x < 1.5))
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  await page.goto(BASE)
  const x = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    const { tocarPedazo, callarPedazos } = await import('/teoria-musical/src/audio/pedazos.js')
    const { bucleBufer } = await import('/teoria-musical/src/audio/bufer.js')
    await Tone.start()
    const a = Tone.getContext().createAnalyser()
    a.fftSize = 8192
    Tone.connect(Tone.getDestination(), a)
    const espera = (ms) => new Promise((y) => setTimeout(y, ms))
    const foto = () => {
      const d = new Float32Array(a.fftSize)
      a.getFloatTimeDomainData(d)
      return { rms: Math.sqrt(d.reduce((s, y) => s + y * y, 0) / d.length), pico: d.reduce((m, y) => Math.max(m, Math.abs(y)), 0) }
    }
    await espera(200)
    const antes = foto()
    tocarPedazo('nota', 0.2, 2.4)
    await espera(400)
    const uno = foto()
    tocarPedazo('nota', 0.2, 2.4)
    tocarPedazo('nota', 0.2, 2.4)
    await espera(400)
    const dos = foto()
    callarPedazos()
    await espera(400)
    const nada = foto()
    // El bucle: al cambiar a uno más largo sigue donde iba; a uno más corto que su lugar, empieza.
    const b = bucleBufer({ id: 'vuelta', disco: 'dosCompases', a: 2 })
    await espera(1300)
    const s1 = b.segundo()
    const t1 = performance.now()
    b.cambiar({ id: 'vuelta', disco: 'dosCompases', a: 3 })
    await espera(300)
    const s2 = b.segundo() - s1 - (performance.now() - t1) / 1000
    b.cambiar({ id: 'vuelta', disco: 'dosCompases', a: 1.2 })
    await espera(200)
    const s3 = b.segundo()
    b.parar()
    return { antes, uno, dos, nada, s1, s2, s3, duracion: b.duracion }
  })
  comprobar(r, `un pedazo suena, y dos seguidos no se enciman ${x.uno.rms.toFixed(3)} ${x.dos.rms.toFixed(3)}`, x.uno.rms > 0.03 && Math.abs(x.dos.rms / x.uno.rms - 1) < 0.15 && x.dos.pico < 0.9)
  comprobar(r, 'al callar, silencio', x.antes.rms < 1e-4 && x.nada.rms < 1e-4, `${x.antes.rms} ${x.nada.rms}`)
  comprobar(r, 'el bucle cambia de largo sin perder el lugar', Math.abs(x.s2) < 0.06 && x.s3 < 0.4 && Math.abs(x.duracion - 1.2) < 0.01, JSON.stringify([x.s1, x.s2, x.s3, x.duracion]))
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const preparar = async (progreso, opciones = {}, oido = null) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
      },
      [tema, progreso, opciones, oido],
    )
  }
  const irAlPaso = async (n) => {
    await preparar({ lecciones: { '13.11': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.11/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 9000 }).then(() => true, () => false)
  const comprobarBoton = async () => {
    await listo()
    await boton().click()
    await espera(300)
  }
  const estado = (attr) => page.locator(`[data-${attr}]`).first().getAttribute(`data-${attr}`)
  const play = () => page.locator('[data-panel-play]').click()
  const ab = (x) => page.locator(`[data-ab="${x}"]`).click()
  /** El punto de la pantalla de un segundo de la onda (márgenes de 8 en un dibujo de 300). */
  const onda = async (t, [v0, v1]) => {
    const e = page.locator('svg[data-onda-sample]').first()
    await e.evaluate((x) => x.scrollIntoView({ block: 'center' }))
    await espera(150)
    const b = await e.boundingBox()
    return [b.x + ((8 + ((t - v0) / (v1 - v0)) * 284) / 300) * b.width, b.y + b.height * 0.6]
  }
  const tocarOnda = async (t, v) => {
    const [x, y] = await onda(t, v)
    await page.mouse.click(x, y)
    await espera(80)
  }
  const llevar = async (de, a, v) => {
    const [x, y] = await onda(de, v)
    const [x2] = await onda(a, v)
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x2, y, { steps: 8 })
    await page.mouse.up()
    await espera(150)
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.11-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    // S38: tocar la grabación.
    await irAlPaso(0)
    const todo = [0, M.PARTES_CANCION[3]]
    for (const [i, nombre] of ['Puro ruido', 'Los acordes', 'Entra la batería'].entries()) {
      await tocarOnda(M.PARTES_CANCION[i] + 0.4, todo)
      if (i === 1) await foto('13.11-tocar')
      comprobar(r, `tocar: ${nombre}`, await oida(nombre))
    }
    comprobar(r, 'tocar: listo', await listo())
    // S38: el inicio.
    await irAlPaso(1)
    const v = [0, M.duraDisco('caja')]
    await play()
    comprobar(r, 'inicio: llega tarde', await oida('Llega tarde'))
    await llevar(0.03, M.GOLPE_CAJA + 0.003, v)
    comprobar(r, 'inicio: justo, con imán', (await oida('Justo')) && (await estado('region')).startsWith(M.GOLPE_CAJA.toFixed(3)), await estado('region'))
    await llevar(M.GOLPE_CAJA, M.GOLPE_CAJA + 0.05, v)
    comprobar(r, 'inicio: sin golpe, listo', (await oida('Sin golpe')) && (await listo()))
    await foto('13.11-inicio')
    // S38: la vuelta.
    await irAlPaso(4)
    await play()
    await espera(1700)
    await comprobarBoton()
    const corto = await estado('vuelta')
    await foto('13.11-vuelta-oro')
    await llevar(2.2, M.COMPAS + 0.02, [0, 4])
    await comprobarBoton()
    comprobar(r, 'vuelta: oro y luego un compás justo', corto === 'aviso-corto' && (await estado('vuelta')) === 'bien', `${corto} ${await estado('region')} ${await info()}`)
    // S38: sostener.
    await irAlPaso(5)
    await play()
    comprobar(r, 'sostener: se nota la vuelta', await oida('Se nota la vuelta'))
    await llevar(M.CENTRO[1], M.CENTRO[1] - 0.25, [0, 1.6])
    comprobar(r, 'sostener: lisa, listo', (await oida('Lisa')) && (await listo()))
    await foto('13.11-sostener')
  } else if (parte === 3) {
    // S39: explorar.
    await irAlPaso(6)
    await play()
    comprobar(r, 'cortes: dos golpes juntos', await oida('Dos juntos'))
    const s = page.locator('[data-sensibilidad]')
    await s.fill('6')
    comprobar(r, 'cortes: uno por golpe', (await oida('Uno por golpe')) && (await estado('queda')) === 'uno')
    await foto('13.11-cortes')
    await s.fill('12')
    comprobar(r, 'cortes: de más, listo', (await oida('De más')) && (await listo()))
    // S39: poner.
    await irAlPaso(7)
    const todo = [0, M.COMPAS]
    await play()
    await espera(1700)
    await comprobarBoton()
    const falta = await estado('poner-cortes')
    await foto('13.11-poner-oro')
    await tocarOnda(M.GOLPES.bateria[3] + 0.01, todo)
    await tocarOnda(M.GOLPES.bateria[6] - 0.01, todo)
    await tocarOnda(0.86, todo)
    comprobar(r, 'poner: quedan 8 cortes', (await estado('cortes')).split(',').length === 8, await estado('cortes'))
    await comprobarBoton()
    comprobar(r, 'poner: oro y luego bien', falta === 'aviso-faltan' && (await estado('poner-cortes')) === 'bien', `${falta} ${await estado('cortes')} ${await info()}`)
    await foto('13.11-poner-bien')
    // Mover un corte: se queda entre sus vecinos.
    await irAlPaso(7)
    await llevar(0.86, 1.1, todo)
    comprobar(r, 'poner: arrastrar mueve el corte', /1\.(09|10|11)/.test(await estado('cortes')), await estado('cortes'))
  } else {
    // S40: callar.
    await irAlPaso(9)
    await play()
    comprobar(r, 'callar: encimados', await page.locator('[data-ab="encima"] [data-oida]').waitFor({ timeout: 8000 }).then(() => true, () => false))
    await ab('callan')
    comprobar(r, 'callar: se callan, listo', (await page.locator('[data-ab="callan"] [data-oida]').waitFor({ timeout: 8000 }).then(() => true, () => false)) && (await listo()))
    await foto('13.11-callar')
    // S40: escribir.
    await irAlPaso(10)
    await play()
    await espera(3000)
    await comprobarBoton()
    comprobar(r, 'escribir: tres en oro', (await estado('orden-paso')) === 'aviso-3' && (await page.locator('[data-cuarto][data-mal]').count()) === 3, `${await estado('orden-paso')} ${await info()}`)
    await foto('13.11-escribir-oro')
    const poner = async (meta) => {
      for (const [j, x] of meta.entries()) while (j && Number(await page.locator(`[data-cuarto="${j}"]`).getAttribute('data-pedazo')) !== x) await page.locator(`[data-cuarto="${j}"]`).click()
    }
    await poner([0, 3, 0, 1])
    await ab('tuyo')
    await espera(400)
    await comprobarBoton()
    comprobar(r, 'escribir: ¡eso es!', (await estado('orden-paso')) === 'bien', await info())
    await boton().click()
    await espera(3200)
    await comprobarBoton()
    await comprobarBoton()
    comprobar(r, 'escribir: segunda ronda, al segundo error la respuesta en rojo', (await estado('orden-paso')) === 'rojo' && (await page.locator('[data-cuarto]').evaluateAll((l) => l.map((x) => x.dataset.pedazo).join(''))) === '0132')
    // S40: libre.
    await irAlPaso(11)
    await play()
    await page.locator('[data-paso-orden="6"]').click()
    await page.locator('[data-pad="4"]').click()
    comprobar(r, 'libre: paso y pad', (await page.locator('[data-paso-orden="6"]').getAttribute('data-pedazo')) === '4')
    await page.locator('[data-revolver]').click()
    comprobar(r, 'libre: revuelto y escuchado, listo', await listo())
    await foto('13.11-libre')
    // Entrenar › Timbre, nivel 13.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 13, nivelMax: 13, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 13: acertar enseña su corte', /Correcto/.test(await info()) && (await page.locator(`[data-curva-respuesta] [data-dibujo-corte="${buena}"]`).count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-13-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 200)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
