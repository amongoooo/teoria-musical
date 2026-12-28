// Prueba la P5.2 «El arco emocional» (propuesta aprobada: https://claude.ai/artifact/4y1J5dGkvHUtUxpcENVrAD) y los niveles 5 y 6 de Forma, a 375 px en
// claro y oscuro:
//  - node: código, catálogo, banco; las cinco alturas (volumen, brillo, techo), el coro que no cambia, el silencio, las cuentas del arco y del salto;
//  - los 14 pasos y el reto sin errores ni scroll de lado; S62 y S63 en todos sus usos, y los dos niveles jugados.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/arco.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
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
const A = await import('../../src/theory/arco.js')
const S = await import('../../src/theory/partes.js')
const { SR, muestrasDe } = await import('../../src/theory/cortes.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('10.2')
const PASOS = pasos.length
const pico = (d) => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
const fuerza = (d) => Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length)

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P5.2', codigoLeccion('10.2') === 'P5.2', codigoLeccion('10.2'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['10.2']?.requiere.join() === '10.1,5.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['10.2']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'L5 S62 O2 L2 S62 L2 O8 S63 S63 L2 O6 S62 L5 S62 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '2,4,6,8,10,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 10.2 en su lugar', ORDEN.indexOf('10.2') === 113 && VERSIONES.includes(114) && VERSIONES.at(-1) === ORDEN.length)

  // Las cinco alturas, en cada parte: más arriba, más fuerte y más brillante.
  const db = (x) => 20 * Math.log10(x)
  const agudos = (d) => {
    let y = d
    for (let k = 0; k < 4; k++) {
      let grave = 0
      y = y.map((x) => x - (grave += 0.19 * (x - grave)))
    }
    return fuerza(y)
  }
  for (const id of 'IVRCPF') {
    const l = [1, 2, 3, 4, 5].map((alto) => S.parteDe({ id, alto }))
    const [f, a] = [l.map(fuerza), l.map(agudos)]
    comprobar(r, `${id}: cada altura, más fuerte y más brillante que la de abajo`, f.every((x, i) => !i || db(x / f[i - 1]) > 1.5) && a.every((x, i) => !i || db(x / a[i - 1]) > 1), `${f.map((x) => db(x).toFixed(1))} · ${a.map((x) => db(x).toFixed(1))}`)
    comprobar(r, `${id}: dos compases y su cola, bajo el techo`, l.every((d) => Math.abs(d.length / SR - 2 * S.COMPAS - S.COLA) < 0.001 && pico(d) < 0.95 && d.every(Number.isFinite)))
  }
  const base = S.parteDe({ id: 'V', alto: 'base' })
  for (const que of ['cosas', 'notas', 'agudo', 'brillo']) comprobar(r, `con qué sube: ${que}, al mismo volumen y distinto`, Math.abs(db(fuerza(S.parteDe({ id: 'V', alto: que })) / fuerza(base))) < 0.3 && fuerza(S.parteDe({ id: 'V', alto: que }).map((x, i) => x - base[i])) > 0.2 * fuerza(base))
  comprobar(r, 'con qué sube: más fuerte es lo mismo, 6 dB arriba', Math.abs(db(fuerza(S.parteDe({ id: 'V', alto: 'fuerte' })) / fuerza(base)) - 6) < 0.4)

  // El coro es la misma grabación venga de donde venga.
  const compas = Math.round(S.COMPAS * SR)
  const [lleno, vacio] = pasos[0].lados.map((l) => muestrasDe(l.sonido.bufer))
  const suelto = (d) => d.slice(2 * compas + SR, 4 * compas)
  comprobar(r, 'el mismo coro: idéntico en los dos', suelto(lleno).every((x, i) => Math.abs(x - suelto(vacio)[i]) < 1e-6))
  comprobar(r, 'el hueco es silencio', pico(vacio.slice(Math.round(1.76 * compas), 2 * compas)) < 1e-6 && pico(lleno.slice(Math.round(1.76 * compas), 2 * compas)) > 0.01)
  const sonidos = pasos.flatMap((p) => [...(p.rondas ?? []).flatMap((x) => [...(x.sonidos ?? []), ...(x.parejas ?? x.fichas ?? []).map((y) => y.sonido)]), ...(p.lados ?? []).map((l) => l.sonido), ...(p.fichas?.filas ?? []).map((f) => f.sonido)]).filter((s) => s.bufer).map((s) => muestrasDe(s.bufer))
  comprobar(r, `sonidos (${sonidos.length}): bajo el techo`, sonidos.length > 20 && sonidos.every((d) => 0.6 * pico(d) < 0.8 && pico(d) > 0.02 && d.every(Number.isFinite)))
  const f6 = Object.fromEntries('CTRNPF'.split('').map((p, i) => [p, fuerza(muestrasDe(pasos[6].rondas[0].fichas[i].sonido.bufer))]))
  comprobar(r, '¿pide o descansa?: el coro es lo más fuerte y el redoble lo más bajito', Math.max(...Object.values(f6)) === f6.C && Math.min(...Object.values(f6)) === f6.T, JSON.stringify(f6))

  // Las cuentas.
  const a = A.alturas
  comprobar(r, 'de oído: a un escalón vale si sube y baja igual', !A.noVan(a('24513514'), a('13513515')).length && A.noVan(a('33333333'), a('13513515')).length > 4 && A.noVan(a('13513511'), a('13513515')).join() === '7')
  const es = [...'VRCVRCPC']
  for (const [k, x] of pasos[11].objetivo.rondas.entries()) comprobar(r, `arreglar ${k}: empieza mal y la respuesta queda bien`, A.fallaCima(es, a(x.desde)) && !A.fallaCima(es, a(x.sol)))
  comprobar(r, 'arreglar: la cima sin salto no basta', A.fallaCima(es, a('23423445')).que === 'salto' && A.fallaCima(es, a('23523415')).cols.join() === '2')
  comprobar(r, 'arcos de oído: distintos y con su línea completa', pasos[4].objetivo.rondas.every((x) => x.altos.length === es.length))
  comprobar(r, 'salto: el silencio, exacto; lo lleno, a un escalón', !A.fallaSalto({ alto: 1, hueco: 2 }, { alto: 2, hueco: 2 }) && A.fallaSalto({ alto: 4, hueco: 2 }, { alto: 2, hueco: 2 }).que === 'alto' && A.fallaSalto({ alto: 2, hueco: 1 }, { alto: 2, hueco: 2 }).mas === false)
  comprobar(r, 'tu arco: una recta no pasa, y el final se cumple', /recta/.test(A.faltaTuyo(a('3333'), 'todo')) && A.faltaTuyo(a('1355'), null) && !A.faltaTuyo(a('1355'), 'todo') && A.faltaTuyo(a('1355'), 'calma') && !A.faltaTuyo(a('1352'), 'calma') && A.faltaTuyo(a('1355'), 'ganas') && !A.faltaTuyo(a('1235'), 'ganas'))
  comprobar(r, 'tu arco: uno guardado roto no truena', [null, {}, { altos: [1, 2] }, { altos: [1, 2, 9] }, { altos: 'x' }].every((x) => A.limpiarArco(x, 3) === null) && A.limpiarArco({ altos: [1, 2, 3], final: 'z' }, 3).final === null)

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('forma')
  for (const n of [5, 6])
    for (let dif = 1; dif <= 5; dif++) {
      const malos = []
      const salieron = new Set()
      for (let k = 0; k < 40; k++) {
        const p = m.generar(n, { dificultad: dif }, null, { items: {}, nuevos: [] })
        salieron.add(p.item)
        const distintos = new Set(m.opciones(n).map((o) => JSON.stringify(p.sonidoDe(o.id).bufer)))
        if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !p.mezcla.arco || distintos.size !== m.opciones(n).length) malos.push(p.item)
      }
      comprobar(r, `Forma ${n}, contraste ${dif}: salen todas y cada una suena distinto`, !malos.length && salieron.size === m.opciones(n).length, `${malos.slice(0, 4)} ${salieron.size}`)
    }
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
  const preparar = async (progreso, { opciones = {}, oido = null } = {}) => {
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
    await preparar({ lecciones: { '10.2': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/10.2/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 9000 }).then(() => true, () => false)
  const apretar = async () => {
    await listo()
    await boton().click()
    await espera(400)
  }
  const estado = (que) => page.locator(`[data-${que}]`).getAttribute(`data-${que}`)


  const suena = async () => (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true'
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`10.2-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2 || parte === 3) {
    /** Pasa el dedo por la línea: una altura por columna. */
    const dibujar = async (l) => {
      const c = await page.locator('[data-el-arco] svg').first().boundingBox()
      const p = (i) => [c.x + ((i + 0.5) * c.width) / l.length, c.y + c.height * (1 - (Number(l[i]) - 0.5) / 5)]
      await page.mouse.move(...p(0))
      await page.mouse.down()
      for (let i = 0; i < l.length; i++) await page.mouse.move(...p(i), { steps: 2 })
      await page.mouse.up()
      // Lo que rozó de paso entre dos columnas se corrige con un toque.
      for (let i = 0; i < l.length; i++) if ((await estado('el-arco'))[i] !== l[i]) await page.mouse.click(...p(i))
      await espera(200)
    }
    if (parte === 2) {
      await irAlPaso(1)
      comprobar(r, 'explorar: primero se dibuja', await boton().isDisabled())
      await dibujar('51234543')
      comprobar(r, 'explorar: el dedo dibuja y la canción empieza', (await estado('el-arco')) === '51234543' && (await suena()), await estado('el-arco'))
      await page.locator('[data-nombre="0"]').click()
      await espera(2000)
      await foto('10.2-explorar')
      await page.locator('[data-nombre="1"]').click()
      comprobar(r, 'explorar: listo al oír lo más alto y lo más bajo', (await listo()) && (await estado('arco-paso')) === 'listo')

      await irAlPaso(4)
      const [uno, dos] = pasos[4].objetivo.rondas
      await dibujar('33333311')
      comprobar(r, 'de oído: primero se oye la original', await boton().isDisabled())
      await page.locator('[data-panel-play]').click()
      await espera(1800)
      await apretar()
      comprobar(r, 'de oído: en oro las que no van', (await estado('arco-paso')) === 'aviso' && (await page.locator('[data-marca="oro"]').count()) > 2, await info())
      await foto('10.2-oido-oro')
      await dibujar(uno.altos.replace('1', '2'))
      await apretar()
      comprobar(r, 'de oído: a un escalón está bien', (await estado('arco-paso')) === 'bien', await info())
      await foto('10.2-oido-bien')
      await apretar()
      await dibujar('54321234')
      await page.locator('[data-panel-play]').click()
      await espera(1800)
      await apretar()
      await apretar()
      comprobar(r, 'de oído: al segundo error, su línea en rojo', (await estado('arco-paso')) === 'rojo' && (await page.locator('[data-buena]').getAttribute('data-buena')) === dos.altos, await info())
      await foto('10.2-oido-rojo')
    } else {
      await irAlPaso(11)
      comprobar(r, 'arreglar: primero se cambia algo', await boton().isDisabled())
      await dibujar('33433445')
      await apretar()
      comprobar(r, 'arreglar: es la cima, pero sin salto', (await estado('arco-paso')) === 'aviso' && /sin salto/.test(await info()), await info())
      await foto('10.2-arreglar-oro')
      await dibujar('33433425')
      await apretar()
      comprobar(r, 'arreglar: bien con otra línea', (await estado('arco-paso')) === 'bien', await info())
      await apretar()
      await dibujar('24523435')
      await apretar()
      await apretar()
      comprobar(r, 'arreglar: en rojo, una forma de hacerlo', (await estado('arco-paso')) === 'rojo' && (await estado('el-arco')) === '13413425', await info())
      await foto('10.2-arreglar-rojo')

      await irAlPaso(13)
      comprobar(r, 'tu arco: pide que se mueva', (await boton().isDisabled()) && /recta/.test(await info()), await info())
      await dibujar('12413251')
      await espera(200)
      comprobar(r, 'tu arco: pide cómo termina', (await boton().isDisabled()) && /termine/.test(await info()), await info())
      await page.getByRole('button', { name: 'En calma' }).click()
      comprobar(r, 'tu arco: listo', (await listo()) && (await estado('arco-paso')) === 'listo', await info())
      await foto('10.2-tu-arco')
      await page.reload()
      await espera(900)
      comprobar(r, 'tu arco: se queda guardado', (await estado('el-arco')) === '12413251' && (await estado('arco-paso')) === 'listo')
      await page.evaluate(() => localStorage.setItem('teoria-musical:forma:v1', JSON.stringify({ mapa: 'IVCVCVPCVCPCF'.split('').map((p) => [p, 1]) })))
      await page.reload()
      await espera(900)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, 'tu arco: con un mapa largo también cabe', ancho <= 376 && (await page.locator('[data-punto]').count()) === 13, `${ancho}`)
      await foto('10.2-tu-arco-largo')
    }
  } else if (parte === 4) {
    const jalar = async (dx, dy) => {
      await page.locator('[data-asa]').scrollIntoViewIfNeeded()
      const c = await page.locator('[data-asa]').boundingBox()
      const [x, y] = [c.x + c.width / 2, c.y + c.height / 2]
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y + dy, { steps: 6 })
      await page.mouse.up()
      await espera(200)
    }
    await irAlPaso(7)
    await page.locator('[data-panel-play]').click()
    await espera(6200)
    await jalar(0, 110)
    comprobar(r, 'el salto: bajar vacía lo de antes y vuelve a sonar', /^1-0$/.test(await estado('el-salto')) && (await suena()), await estado('el-salto'))
    await foto('10.2-salto')
    await espera(6200)
    await jalar(-40, 0)
    comprobar(r, 'el salto: a la izquierda deja silencio', /-2$/.test(await estado('el-salto')), await estado('el-salto'))
    await espera(5800)
    comprobar(r, 'el salto: listo al oír las tres maneras', (await listo()) && (await estado('salto')) === 'listo', await info())
    await foto('10.2-salto-listo')

    await irAlPaso(8)
    await page.locator('[data-panel-play]').click()
    await espera(4900)
    await page.locator('[data-asa]').focus()
    await page.keyboard.press('ArrowLeft')
    await apretar()
    comprobar(r, '¿cuánto esperó?: el silencio es más corto', (await estado('salto')) === 'aviso' && /corto/.test(await info()), await info())
    await foto('10.2-espero-oro')
    await page.locator('[data-asa]').focus()
    for (const t of ['ArrowLeft', 'ArrowDown']) await page.keyboard.press(t)
    await apretar()
    comprobar(r, '¿cuánto esperó?: bien a un escalón', (await estado('salto')) === 'bien', await info())
    await foto('10.2-espero-bien')

    await irAlPaso(9)
    await page.locator('[data-arco-suena] button').nth(1).click()
    await espera(1500)
    comprobar(r, 'cuatro arcos: suena', (await page.locator('[data-arco-suena] button').nth(1).getAttribute('aria-pressed')) === 'true')
    await foto('10.2-cuatro-arcos')
    await irAlPaso(10)
    for (let k = 0; k < 3; k++) {
      await page.locator('button[aria-label^="Escuchar el sonido"]').nth(k).click()
      await page.locator('button:has([data-arco]):not([disabled]):not([aria-label])').first().click()
      await espera(300)
    }
    comprobar(r, 'emparejar: con las tres puestas se comprueba', await listo())
    await foto('10.2-emparejar')
    for (const nivel of [5, 6]) {
      await preparar({ lecciones: { '10.1': { completada: true }, '10.2': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { forma: { v: 2, nivel, nivelMax: nivel, ventana: [], ajustes: {} } } } })
      await page.goto(BASE + '#/oido/forma')
      await page.reload()
      await espera(900)
      await boton().click()
      const pista = page.locator('[data-opcion][data-pista]')
      await pista.waitFor({ timeout: 40000 }).catch(() => null)
      const buena = await pista.getAttribute('data-opcion').catch(() => null)
      await foto(`forma-${nivel}`)
      await page.locator(`[data-opcion="${buena}"]`).click()
      await espera(500)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `Forma ${nivel}: acertar enseña su arco`, ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-arco]').count()) === 1, `${buena} ${ancho} ${await info()}`)
      await foto(`forma-${nivel}-respuesta`)
    }
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
