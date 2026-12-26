// Prueba la P4.1 «Balance y paneo» (propuesta aprobada: https://claude.ai/artifact/RVqWqnVci1yVYwmpNCeJi7) y la práctica Mezcla de Oído, a
// 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos, código de tu camino, `falla` y la práctica;
//  - audio (Tone.Offline): el balance del beat, el volumen y el lado que suenan = los que se dibujan, sin mezcla todo igual que antes;
//  - los 16 pasos sin errores ni scroll de lado; S45 en sus cinco usos, y la práctica jugada; el escenario en la Caja de ritmos.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/mezcla.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro5)
import { createRequire } from 'node:module'
import { renderMezcla } from './render-mezcla.mjs'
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
const M = await import('../../src/theory/mezcla.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('15.1')

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P4.1', codigoLeccion('15.1') === 'P4.1', codigoLeccion('15.1'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['15.1']?.requiere.join() === '14.1,14.3')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['15.1']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'O5 S45 O2 S45 S45 S4 S45 O8 S45 S45 L2 O2 S45 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan los que deben', pasos.map((p, i) => (puedeFallar(p) ? i : '')).filter((x) => x !== '').join() === '0,2,4,7,8,9,11')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 15.1 está', ORDEN.includes('15.1') && VERSIONES.at(-1) === ORDEN.length)

  // Las cuentas.
  comprobar(r, 'todos en su sitio: nada falla, y a su volumen', !M.falla(M.enSitio(), { abrir: true }) && M.SEIS.every((id) => M.fuera(M.enSitio(), id) === 0))
  comprobar(r, 'lo que hay que arreglar empieza mal', [4, 9].every((n) => pasos[n].objetivo.rondas.every((x) => M.falla(x.desde, x))))
  const { orden, entra } = pasos[3].objetivo
  comprobar(r, 'de uno en uno: cada quien entra mal y en su sitio queda', orden.every((id, i) => {
    const antes = M.enSitio({}, orden.slice(0, i))
    return M.falla({ ...antes, [id]: entra[id] }, { entrando: true })?.ids[0] === id && !M.falla(M.enSitio({}, orden.slice(0, i + 1)), { entrando: true })
  }))
  comprobar(r, 'dónde lo oíste: empieza lejos y la meta entra', pasos[8].objetivo.rondas.every((x) => M.lejosDe(x.desde[x.mueve], x.meta) && !M.lejosDe(x.meta, x.meta)))
  comprobar(r, 'ladeada: hacia donde pesa', M.ladeada(M.enSitio({ acordes: [-0.7, 0.45] })) === -1 && M.ladeada(M.enSitio({ hats: [0.75, 0.42] })) === 1)
  const [l, b] = [M.aCanales({ hats: [-1, 0.42] }), M.aCanales({ hats: [-1, 0.42] }, { bocina: true })]
  comprobar(r, 'en una bocina: al centro y 3 dB menos lo que estaba a un lado', l.hats.lado === -1 && b.hats.lado === 0 && Math.abs(l.hats.db - b.hats.db - 3.01) < 0.02 && l.bombo.db === -90)

  // La Caja de ritmos.
  const { voz, ...c } = M.canalesCaja(M.MEZCLA_CAJA) // La voz (P4.4) calla mientras no se haya grabado.
  comprobar(r, 'Caja: sin mover nada, todo a su volumen y en medio', Object.values(c).every((x) => x.db === 0 && x.lado === 0) && Object.keys(c).length === 4 && voz.db === -90)
  comprobar(r, 'Caja: solo lo que suena, con las filas de un canal juntas', JSON.stringify(M.golpesCaja({ kick: [0], clap: [4], snare: [12], hat: [2], tipo: {} }, ['hat'])) === '{"bombo":[0],"caja":[4,12]}')
  comprobar(r, 'Caja: una mezcla rota se arregla', M.limpiarMezcla(undefined) === null && JSON.stringify(M.limpiarMezcla({ hats: [-1, 0.5], caja: [9, 'x'] })) === JSON.stringify({ ...M.MEZCLA_CAJA, hats: [-1, 0.5] }))

  // La práctica.
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('mezcla')
  comprobar(r, 'Mezcla: 4 niveles con la 15.1 (los demás, con las que siguen)', m.niveles >= 4 && m.requiere === '15.1')
  const raros = []
  const salieron = [0, 0, 0, 0].map(() => new Set())
  for (let n = 1; n <= 4; n++)
    for (let dif = 1; dif <= 5; dif++)
      for (let k = 0; k < 30; k++) {
        const p = m.generar(n, { dificultad: dif }, null, { items: {}, nuevos: [] })
        salieron[n - 1].add(p.item)
        const { antes, ahora } = p.mezcla
        const cambio = M.SEIS.filter((id) => String(antes[id]) !== String(ahora[id]))
        const bien = n === 1 ? cambio.join() === p.item : n === 2 ? cambio.join() === p.item.slice(0, -1) && Math.sign(ahora[cambio[0]][1] - antes[cambio[0]][1]) === (p.item.endsWith('+') ? 1 : -1) : cambio.every((id) => id === 'melodia')
        if (!bien || !p.sonido.mezclaDespues || /undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !m.opciones(n).some((o) => o.id === p.item)) raros.push(`${n} ${p.item}`)
      }
  comprobar(r, 'Mezcla: salen todas y solo se mueve uno', !raros.length && salieron.map((s) => s.size).join() === '3,12,3,5', `${raros.slice(0, 4)} ${salieron.map((s) => s.size)}`)
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const medir = (o) => renderMezcla(page, BASE, o)
  // El beat, cada sonido en su sitio.
  const solo = {}
  for (const id of M.SEIS) solo[id] = (await medir({ cual: [id] })).lados[0]
  const f = Object.fromEntries(M.SEIS.map((id) => [id, solo[id].fuerte]))
  comprobar(r, `balance (dB) ${M.SEIS.map((id) => `${id} ${f[id].toFixed(1)}`).join(' · ')}`, f.melodia > f.acordes + 2 && f.bombo > f.caja && f.hats < f.melodia - 6 && f.hats > f.melodia - 15)
  const todo = await medir({})
  const puesta = await medir({ mezcla: M.aCanales(M.enSitio()) })
  comprobar(r, `la mezcla no se pasa del techo (${todo.pico.toFixed(2)} sin ella, ${puesta.pico.toFixed(2)} con ella)`, todo.pico < 1 && puesta.pico < 0.75)
  // Lo que suena = lo que se dibuja.
  const una = async (en) => (await medir({ cual: ['hats'], mezcla: M.aCanales(M.enSitio({ hats: en })) })).lados.map((x) => x.rms)
  const y0 = M.EN_ESCENA.hats.sitio[1]
  const [centro, cerca, izq, medio] = [await una([0, y0]), await una([0, y0 + 0.2]), await una([-1, y0]), await una([0.5, y0])]
  comprobar(r, `en el centro: igual que sin mezcla, menos los 5 dB de aire (${(centro[0] - solo.hats.rms).toFixed(2)})`, Math.abs(centro[0] - solo.hats.rms + 5) < 0.2 && Math.abs(centro[0] - centro[1]) < 0.05)
  comprobar(r, `acercarlo 0,2 sube 6 dB (${(cerca[0] - centro[0]).toFixed(2)})`, Math.abs(cerca[0] - centro[0] - 6) < 0.2)
  comprobar(r, 'del todo a la izquierda: solo en un oído, 3 dB más ahí', izq[1] < -90 && Math.abs(izq[0] - centro[0] - 3) < 0.2, izq.join())
  comprobar(r, 'a medias a la derecha: más de un lado que del otro', medio[1] - medio[0] > 6 && medio[1] - medio[0] < 9, medio.join())
  // El cambio a la mitad.
  const cambia = { mezcla: M.aCanales(M.enSitio({ hats: [0, y0] })), despues: M.aCanales(M.enSitio({ hats: [1, y0] })), cual: ['hats'] }
  const [a, b] = [await medir({ ...cambia, hasta: 1.9 }), await medir({ ...cambia, desde: 2.2 })]
  comprobar(r, 'la otra mezcla entra a su hora', Math.abs(a.lados[0].rms - a.lados[1].rms) < 0.1 && b.lados[0].rms < b.lados[1].rms - 40, JSON.stringify([a.lados, b.lados]))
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
    await preparar({ lecciones: { '15.1': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/15.1/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const apretar = async () => {
    await listo()
    await boton().click()
    await espera(350)
  }
  const escena = () => page.locator('[data-escena]').getAttribute('data-escena')
  const play = () => page.locator('[data-panel-play]').click()
  const en = async (id) => (await page.locator(`[data-sonido="${id}"]`).getAttribute('data-en')).split(',').map(Number)
  /** Arrastra un sonido hasta [x, y] del escenario. */
  const llevar = async (id, [x, y]) => {
    const svg = page.locator('[data-escenario]')
    await svg.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    const c = await svg.boundingBox()
    const a = ([u, v]) => [c.x + ((170 + u * (92 + 46 * v)) / 340) * c.width, c.y + ((34 + 216 * v) / 318) * c.height]
    const [de, hasta] = [a(await en(id)), a([x, y])]
    await page.mouse.move(...de)
    await page.mouse.down()
    await page.mouse.move((de[0] + hasta[0]) / 2, (de[1] + hasta[1]) / 2)
    await page.mouse.move(...hasta)
    await page.mouse.up()
    await espera(60)
  }
  const marcados = (m) => page.locator(`[data-sonido][data-marca="${m}"]`).evaluateAll((l) => l.map((e) => e.dataset.sonido).join())
  const sitio = (id) => M.EN_ESCENA[id].sitio

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`15.1-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(1)
    await llevar('melodia', [0, 0.85])
    const [x, y] = await en('melodia')
    comprobar(r, 'arrastrar: queda donde lo sueltas y enciende el beat', x === 0 && Math.abs(y - 0.85) < 0.03 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, `${x} ${y}`)
    comprobar(r, 'explorar: enfrente', await oida('Melodía enfrente'))
    await llevar('melodia', [0.1, 0.1])
    comprobar(r, 'explorar: al fondo', await oida('Melodía al fondo'))
    await page.locator('[data-sonido="hats"]').focus()
    for (let i = 0; i < 15; i++) await page.keyboard.press('ArrowDown')
    comprobar(r, 'explorar: con las flechas, y listo', (await oida('Hats encima')) && (await listo()) && /volumen/.test(await info()), await info())
    await foto('15.1-explorar')
    await irAlPaso(3)
    comprobar(r, 'construir: empieza solo el bombo y no deja seguir', (await page.locator('[data-sonido]').count()) === 1 && (await boton().isDisabled()))
    for (const [i, id] of pasos[3].objetivo.orden.entries()) {
      comprobar(r, `construir: entra ${id}, en oro`, (await marcados('oro')) === id && (await page.locator('[data-entraron]').getAttribute('data-entraron')) === String(i + 1), await marcados('oro'))
      if (i === 3) await foto('15.1-construir')
      await llevar(id, sitio(id))
      if (i < 5) await apretar()
    }
    comprobar(r, 'construir: los seis, listo', (await listo()) && /de cero/.test(await info()), await info())
    await foto('15.1-construido')
    await irAlPaso(5)
    await play()
    await espera(1600)
    await foto('15.1-master')
    comprobar(r, 'máster: empieza en rojo', await boton().isDisabled())
    const fader = page.getByRole('slider').first()
    await fader.focus()
    // −8 dB: el medidor tarda una vuelta del loop en soltar los picos de antes.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('ArrowDown')
      await espera(40)
    }
    await listo()
    comprobar(r, 'máster: bajarlos todos llega a la zona', !(await boton().isDisabled()), await info())
  } else if (parte === 3) {
    await irAlPaso(4)
    await llevar('melodia', [0, 0.72])
    await apretar()
    comprobar(r, 'arreglar: primero, en oro lo que estorba', (await escena()) === 'aviso' && (await marcados('oro')) === 'acordes', `${await escena()} ${await marcados('oro')} ${await info()}`)
    await foto('15.1-arreglar-oro')
    await llevar('acordes', [0.8, 0.5])
    await apretar()
    comprobar(r, 'arreglar: ¡ahí está!, sin ser la única respuesta', (await escena()) === 'bien', await info())
    await foto('15.1-arreglar-bien')
    await page.locator('[data-ab="antes"]').click()
    comprobar(r, 'arreglar: «Antes» enseña cómo estaba', (await en('melodia'))[1] === 0.15)
    await apretar()
    await play()
    await apretar()
    await apretar()
    comprobar(r, 'arreglar: al segundo error, una forma en rojo', (await escena()) === 'rojo' && (await marcados('mal')).length > 0 && (await en('hats')).join() === sitio('hats').join(), `${await escena()} ${await marcados('mal')}`)
    await foto('15.1-arreglar-rojo')
    // Con audífonos: ¿dónde lo oíste?
    await irAlPaso(8)
    comprobar(r, 'dónde: no se dice dónde está ni deja comprobar sin oír', (await page.locator('[data-sonido="melodia"]').getAttribute('aria-valuetext')) === 'Búscalo de oído' && (await boton().isDisabled()))
    await play()
    await espera(2400)
    await foto('15.1-donde')
    await llevar('melodia', [0.7, 0.6])
    comprobar(r, 'dónde: arrastrar pasa a «El tuyo»', (await page.locator('[data-ab="tuyo"]').getAttribute('aria-pressed')) === 'true')
    await llevar('caja', [0.9, 0.2])
    comprobar(r, 'dónde: los demás no se mueven', (await en('caja')).join() === sitio('caja').join())
    await apretar()
    comprobar(r, 'dónde: en oro, hacia dónde falta', (await escena()) === 'aviso' && /izquierda/.test(await info()) && !/cerca de ti|al fondo/.test(await info()), await info())
    await foto('15.1-donde-oro')
    await llevar('melodia', [-0.7, 0.62])
    await apretar()
    comprobar(r, 'dónde: ¡ahí mismo!', (await escena()) === 'bien', await info())
    await foto('15.1-donde-bien')
    await apretar()
    comprobar(r, 'dónde: la siguiente empieza sin contestar', (await page.locator('[data-ronda]').getAttribute('data-ronda')) === '1' && (await boton().isDisabled()))
  } else if (parte === 5) {
    const abrirCaja = async (progreso, caja = null) => {
      await preparar({ lecciones: progreso, retos: {} })
      if (caja) await page.evaluate((x) => localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(x)), caja)
      await page.goto(BASE + '#/caja')
      await page.reload()
      await espera(700)
    }
    const guardada = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:caja:v1')).mezcla)
    const hechas = { '12.1': { completada: true } }
    await abrirCaja(hechas)
    comprobar(r, 'Caja: sin la P4.1 no sale', (await page.locator('[data-ab="mezcla"]').count()) === 0)
    await abrirCaja({ ...hechas, '15.1': { completada: true } }, { patron: { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, bpm: 90, swing: 0 })
    comprobar(r, 'Caja: lo guardado antes no trae mezcla', (await guardada()) === null)
    await page.locator('[data-rack-play]').click()
    await page.locator('[data-ab="mezcla"]').click()
    await espera(300)
    const estan = await page.locator('[data-escenario] [data-sonido]').evaluateAll((l) => l.map((e) => e.dataset.sonido).join())
    comprobar(r, 'Caja: cambia los pasos por el escenario sin parar', estan === 'bombo,caja,hats' && (await page.locator('[data-rack="sonando"]').count()) === 1 && !(await page.locator('[data-paso]').first().isVisible()), estan)
    await foto('caja-escenario')
    await llevar('hats', [-0.7, 0.5])
    comprobar(r, 'Caja: mover un sonido se guarda y sigue sonando', (await guardada())?.hats[0] === -0.7 && (await page.locator('[data-rack="sonando"]').count()) === 1, JSON.stringify(await guardada()))
    await foto('caja-movida')
    await page.reload()
    await espera(700)
    await page.locator('[data-ab="mezcla"]').click()
    comprobar(r, 'Caja: al volver sigue ahí', (await en('hats'))[0] === -0.7)
    await page.locator('[data-mezcla-inicio]').click()
    comprobar(r, 'Caja: «Como estaba»', (await guardada()) === null && (await en('hats'))[0] === 0)
    await llevar('caja', [0.4, 0.5])
    await page.locator('[data-inicio="house"]').click()
    comprobar(r, 'Caja: otro ritmo empieza sin mezcla', (await guardada()) === null)
    await page.locator('[data-ab="pasos"]').click()
    comprobar(r, 'Caja: los pasos vuelven', await page.locator('[data-paso]').first().isVisible())
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Caja: sin scroll de lado', ancho <= 376, String(ancho))
  } else {
    // Sin audífonos.
    await irAlPaso(6)
    await page.locator('[data-igual]').click()
    comprobar(r, 'sin audífonos: deja seguir', (await listo()) && /bocina/.test(await info()), await info())
    await foto('15.1-sin-audifonos')
    await apretar()
    await espera(500)
    for (const f of pasos[7].rondas[0].fichas) {
      await page.locator(`[data-ficha="${f.nombre}"]`).click()
      await page.locator(`[data-caja="${f.caja}"]`).click()
    }
    await apretar()
    comprobar(r, 'centro o lados: bien', /ley/.test(await info()), await info())
    await foto('15.1-clasificar')
    await apretar()
    await espera(500)
    comprobar(r, 'sin audífonos: la de lados se salta sin contar', (await escena()) === 'sin-audifonos' && !(await boton().isDisabled()))
    await foto('15.1-se-salta')
    await page.locator('[data-ya-tengo]').click()
    await espera(200)
    comprobar(r, 'sin audífonos: «Ya los traigo» la trae', (await escena()) === 'jugando')
    await irAlPaso(12)
    for (const id of M.SEIS) await llevar(id, id === 'hats' ? [-0.75, 0.95] : sitio(id))
    comprobar(r, 'tu mezcla: avisa en oro y no detiene', (await marcados('oro')) === 'hats' && !(await boton().isDisabled()), `${await marcados('oro')} ${await info()}`)
    await llevar('hats', sitio('hats'))
    comprobar(r, 'tu mezcla: suena a ti', /Suena a ti/.test(await info()), await info())
    await foto('15.1-tuya')
    // Entrenar.
    await page.goto(BASE + '#/entrenar')
    await espera(700)
    const oidoTab = page.getByText('Mezcla', { exact: true }).first()
    await oidoTab.scrollIntoViewIfNeeded()
    await espera(1500)
    await foto('entrenar-mezcla')
    for (const nivel of [1, 2, 3, 4]) {
      await preparar({ lecciones: { '15.1': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { mezcla: { v: 2, nivel, nivelMax: nivel, ventana: [], ajustes: {} } } } })
      await page.goto(BASE + '#/oido/mezcla')
      await page.reload()
      await espera(900)
      await boton().click()
      const pista = page.locator('[data-opcion][data-pista]')
      await pista.waitFor({ timeout: 15000 }).catch(() => null)
      const buena = await pista.getAttribute('data-opcion').catch(() => null)
      await foto(`mezcla-${nivel}`)
      await page.locator(`[data-opcion="${buena}"]`).click()
      await espera(500)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `Mezcla ${nivel}: acertar enseña qué se movió`, ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-escenario-chico]').count()) === 1, `${buena} ${ancho} ${await info()}`)
      await foto(`mezcla-${nivel}-respuesta`)
    }
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
