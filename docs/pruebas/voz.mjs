// Prueba la P4.4 «La cadena de voz» (propuesta aprobada: https://claude.ai/artifact/8CQwA9aDruESRCuHjbFDPK) y el nivel 8 de Mezcla, a 375 px en
// claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos, código de tu camino, los 120 órdenes de la cadena, las sílabas y la práctica;
//  - audio (Tone.Offline): la voz delante del beat, volúmenes parecidos entre lo que se compara y la música que baja lo que dice;
//  - los 15 pasos y el reto sin errores ni scroll de lado; S50 y S51 en todos sus usos, S45 con voces y la práctica jugada.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/voz.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro5)
import { createRequire } from 'node:module'
import { renderKit } from './render-kit.mjs'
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
const V = await import('../../src/theory/voz.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('15.4')
const permutar = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => permutar(l.filter((_, k) => k !== i)).map((r) => [x, ...r])))

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P4.4', codigoLeccion('15.4') === 'P4.4', codigoLeccion('15.4'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['15.4']?.requiere.join() === '15.3,14.6,14.10,14.7')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['15.4']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'O5 S51 S51 S51 S50 S50 O1 O2 S6 S14 O8 S45 S50 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,1,2,5,6,7,9,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 15.4, después de la 15.3', ORDEN[ORDEN.indexOf('15.3') + 1] === '15.4' && VERSIONES.includes(ORDEN.indexOf('15.4') + 1) && VERSIONES.at(-1) === ORDEN.length)

  for (const [n, falla] of [[1, V.fallaVolumen], [2, V.fallaNota]]) {
    const { rondas } = pasos[n].objetivo
    comprobar(r, `paso ${n}: empieza mal en una de las que dice y la respuesta está bien`, rondas.every((x) => x.quien.includes(falla(x.desde)?.ids[0]) && !falla(x.sol)), rondas.map((x) => falla(x.desde)?.ids.join()).join(' | '))
  }
  const { rondas } = pasos[5].objetivo
  const cadena = (orden) => V.fallaCadena(V.muestrasToma(V.conCadena(orden)))?.id
  comprobar(r, 'paso 5: cada orden tiene su problema y la cadena buena, ninguno', rondas.every((x) => cadena(x.desde) === x.que) && !cadena(V.CADENA), rondas.map((x) => cadena(x.desde)).join())
  const antes = (o, a, b) => o.indexOf(a) < o.indexOf(b)
  const raros = permutar(V.CADENA).filter((o) => !cadena(o) !== (antes(o, 'corte', 'compresor') && antes(o, 'brillo', 'eses') && antes(o, 'compresor', 'cuarto')))
  comprobar(r, 'los 120 órdenes: la medida dice lo mismo que las reglas', !raros.length, raros.slice(0, 3).join(' | '))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('mezcla')
  comprobar(r, 'Mezcla: el nivel 8, con la 15.4', m.niveles >= 8 && m.requiereNivel[8] === '15.4')
  const malos = []
  const salieron = new Set()
  for (let dif = 1; dif <= 5; dif++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(8, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !m.opciones(8).some((o) => o.id === p.item) || !(p.mezcla.voz || p.mezcla.antes)) malos.push(`${dif} ${p.item}`)
    }
  comprobar(r, 'Mezcla: salen las cinco', !malos.length && salieron.size === 5, `${malos.slice(0, 4)} ${salieron.size}`)
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const medir = async (sonido, como = {}) => {
    const page = await browser.newPage()
    const x = await renderKit(page, BASE, [sonido, como])
    await page.close()
    return x
  }
  const solo = { ...V.loopVoz(V.TERMINADA), groove: V.loopVoz(V.TERMINADA).groove.filter((e) => e.inst !== 'toma') }
  const [voz, beat] = await Promise.all([medir(V.loopVoz(V.TERMINADA, { beat: false }), { bandas: true }), medir(solo, { bandas: true })])
  const [ve, be] = [voz, beat].map((x) => x.bandas[3])
  comprobar(r, `donde vive la letra, la voz va delante del beat (${ve.toFixed(0)} y ${be.toFixed(0)} dB)`, ve > be + 3 && ve < be + 16)
  const parejas = [[0, pasos[0].rondas[0].sonidos], [6, pasos[6].rondas[0].sonidos], [13, pasos[13].lados.map((l) => l.sonido)]]
  for (const [n, par] of parejas) {
    const [a, b] = await Promise.all(par.map((s) => medir(s)))
    comprobar(r, `paso ${n}: volúmenes parecidos (${a.rms.toFixed(1)} y ${b.rms.toFixed(1)} dB)`, Math.abs(a.rms - b.rms) < 2)
    comprobar(r, `paso ${n}: bajo el techo`, Math.max(a.pico, b.pico) < 1, `${a.pico} ${b.pico}`)
  }
  // Solo los acordes, con la voz de llave pero sin salir a ningún lado.
  const { efecto, objetivo } = pasos[9]
  const loop = V.loopVoz(V.TERMINADA, { mapa: { sale: { voz: [] } } })
  const con = (efectos) => ({ ...loop, groove: loop.groove.filter((e) => ['toma', 'onda'].includes(e.inst)), efectos })
  const canta = { ventanas: [[0.6, 1.8]], bandas: true }
  const { baja, release } = objetivo.rondas[0].solucion
  const [sin, bajo] = await Promise.all([medir(con(null), canta), medir(con({ musica: [{ ...efecto, baja, release }] }), canta)])
  const db = sin.bandas[2] - bajo.bandas[2]
  comprobar(r, `la música baja lo que dice la perilla (${db.toFixed(1)} de ${baja} dB)`, Math.abs(db - baja) < 0.7)
  const picos = await Promise.all(['tapa', 'raspan', 'lejos'].map((x) => medir(V.loopQueLePasa(x, 1))))
  comprobar(r, `la práctica no se pasa del techo (${picos.map((p) => p.pico.toFixed(2)).join(' ')})`, picos.every((p) => p.pico < 1))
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
    await preparar({ lecciones: { '15.4': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/15.4/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 9000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const apretar = async () => {
    await listo()
    await boton().click()
    await espera(350)
  }
  const estado = (que) => page.locator(`[data-${que}-paso]`).getAttribute(`data-${que}-paso`)
  const play = () => page.locator('[data-panel-play]').click()
  const orden = () => page.locator('[data-cadena]').getAttribute('data-cadena')
  /** Arrastra un efecto a otro lugar de la fila. */
  const poner = async (id, lugar) => {
    await page.locator('[data-cadena]').evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(350)
    const [c, p] = [await page.locator('[data-cadena]').boundingBox(), await page.locator(`[data-pieza="${id}"]`).boundingBox()]
    const [x, y] = [p.x + p.width / 2, p.y + p.height / 2]
    const hasta = c.x + (c.width * (lugar + 0.5)) / 5
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move((x + hasta) / 2, y)
    await page.mouse.move(hasta, y)
    await page.mouse.up()
    await espera(100)
  }
  const marcadas = (que, m) => page.locator(`[data-${que}][data-marca="${m}"]`).evaluateAll((l, q) => l.map((e) => e.dataset[q]).join(), que)
  /** Lleva unas sílabas a su valor con las flechas. */
  const silabas = async (lista, desde, sol) => {
    for (const k of lista) {
      await page.locator(`[data-silaba="${k}"]`).focus()
      const d = sol[k] - desde[k]
      for (let i = 0; i < Math.abs(d); i++) await page.keyboard.press(d > 0 ? 'ArrowUp' : 'ArrowDown')
    }
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`15.4-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    const [uno, dos] = pasos[1].objetivo.rondas
    await irAlPaso(1)
    comprobar(r, 'volumen: primero se escucha', await boton().isDisabled())
    const p = await page.locator('[data-silaba="7"]').boundingBox()
    await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2)
    await page.mouse.down()
    await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2 - 71)
    await page.mouse.up()
    const v = Number(await page.locator('[data-silaba="7"]').getAttribute('aria-valuenow'))
    comprobar(r, 'volumen: arrastrar hacia arriba sube', Math.abs(v) <= 1, String(v))
    await apretar()
    comprobar(r, 'volumen: en oro la que falta', (await estado('silabas')) === 'aviso' && (await marcadas('silaba', 'oro')) === '4', `${await marcadas('silaba', 'oro')} ${await info()}`)
    await foto('15.4-volumen-oro')
    await silabas([4], uno.desde, uno.sol)
    await apretar()
    comprobar(r, 'volumen: ¡pareja!', (await estado('silabas')) === 'bien' && (await marcadas('silaba', 'bien')) === '4,7', await info())
    await foto('15.4-volumen-bien')
    await apretar()
    await silabas([1], dos.desde, dos.sol)
    await apretar()
    await apretar()
    comprobar(r, 'volumen: al segundo error, en rojo y resuelto', (await estado('silabas')) === 'rojo' && (await marcadas('silaba', 'mal')) === '1,6,8' && (await page.locator('[data-silaba="6"]').getAttribute('aria-valuenow')) === '0', await info())
    const [nota] = pasos[2].objetivo.rondas
    await irAlPaso(2)
    await silabas([3], nota.desde, nota.sol)
    await apretar()
    comprobar(r, 'nota: en oro la que choca', (await marcadas('silaba', 'oro')) === '9', await info())
    await foto('15.4-nota-oro')
    await silabas([9], nota.desde, nota.sol)
    await apretar()
    comprobar(r, 'nota: ¡afinada!', (await estado('silabas')) === 'bien', await info())
    await foto('15.4-nota-bien')
    await irAlPaso(3)
    await play()
    comprobar(r, 'velocidad: casi igual', await oida('Casi igual'))
    await page.locator('[data-velocidad]').fill('60')
    comprobar(r, 'velocidad: afinada', await oida('Afinada'))
    await foto('15.4-velocidad')
    await page.locator('[data-velocidad]').fill('100')
    comprobar(r, 'velocidad: robot, listo', (await oida('Robot')) && (await listo()) && /Auto-Tune/.test(await info()), await info())
    await foto('15.4-robot')
  } else if (parte === 3) {
    await irAlPaso(4)
    for (const id of V.CADENA) {
      await page.locator(`[data-pieza="${id}"]`).click()
      await page.locator(`[data-pieza="${id}"][aria-label*="ya lo oíste"]`).waitFor({ timeout: 6000 }).catch(() => comprobar(r, `prender ${id}`, false))
    }
    comprobar(r, 'prender: los cinco, listo', await listo(), await info())
    await foto('15.4-prender')
    await irAlPaso(5)
    await poner('brillo', 4)
    comprobar(r, 'ordenar: arrastrar lo cambia de lugar', (await orden()) === 'compresor,corte,eses,cuarto,brillo', await orden())
    await apretar()
    comprobar(r, 'ordenar: sigue mal, en oro y sin decir quién', (await estado('cadena')) === 'aviso' && !(await marcadas('pieza', 'oro')) && (await page.locator('[data-zona-voz="oro"]').count()) > 0, `${await marcadas('pieza', 'oro')} ${await info()}`)
    await foto('15.4-ordenar-oro')
    await poner('brillo', 2)
    await poner('corte', 0)
    await apretar()
    comprobar(r, 'ordenar: ¡eso!', (await estado('cadena')) === 'bien', `${await orden()} ${await info()}`)
    await foto('15.4-ordenar-bien')
    await apretar()
    await poner('compresor', 0)
    await apretar()
    await poner('compresor', 1)
    await apretar()
    comprobar(r, 'ordenar: al segundo error, en rojo y en orden', (await estado('cadena')) === 'rojo' && (await orden()) === V.CADENA.join(), `${await orden()} ${await info()}`)
    await foto('15.4-ordenar-rojo')
  } else if (parte === 4) {
    await irAlPaso(12)
    comprobar(r, 'tu cadena: pide tres', await boton().isDisabled())
    for (const id of ['compresor', 'corte', 'cuarto']) await page.locator(`[data-pieza="${id}"]`).click()
    comprobar(r, 'tu cadena: avisa en oro y no detiene', (await listo()) && (await page.locator('[data-pieza][data-marca="oro"]').first().waitFor({ timeout: 4000 }).then(() => true, () => false)), await info())
    await foto('15.4-tuya-oro')
    await poner('corte', 0)
    await poner('cuarto', 4)
    await espera(700)
    comprobar(r, 'tu cadena: suena bien', /Esa es tu voz/.test(await info()) && !(await marcadas('pieza', 'oro')), `${await orden()} ${await info()}`)
    await foto('15.4-tuya')
    await irAlPaso(9)
    await play()
    await apretar()
    comprobar(r, 'respira: al empezar baja de más', /aviso/.test(await page.locator('[data-respira]').getAttribute('data-respira')), await info())
    await foto('15.4-respira-oro')
    for (const [id, x] of [['baja', 2], ['release', 0.3]]) {
      const slider = page.locator(`[data-perilla="${id}"]`).getByRole('slider')
      await slider.focus()
      for (let i = 0; i < 100 && Number(await slider.getAttribute('aria-valuenow')) > (id === 'baja' ? 30 : 40); i++) {
        await page.keyboard.press('ArrowDown')
        const texto = await page.locator(`[data-perilla="${id}"]`).textContent()
        const num = Number(texto.replace(/[^0-9.]/g, ''))
        if (num <= (id === 'baja' ? x : x * 1000)) break
      }
    }
    await apretar()
    comprobar(r, 'respira: casi ni se nota', (await page.locator('[data-respira]').getAttribute('data-respira')) === 'bien', await info())
    await foto('15.4-respira-bien')
    await irAlPaso(11)
    for (const [i, [id, [x, y]]] of [['voz', [0, 0.7]], ['dobleA', [-0.7, 0.42]], ['dobleB', [0.7, 0.42]], ['adlibs', [0.45, 0.25]]].entries()) {
      await espera(300)
      const svg = page.locator('[data-escenario]')
      await svg.evaluate((e) => e.scrollIntoView({ block: 'center' }))
      const c = await svg.boundingBox()
      const a = ([u, w]) => [c.x + ((170 + u * (92 + 46 * w)) / 340) * c.width, c.y + ((34 + 216 * w) / 318) * c.height]
      const de = a((await page.locator(`[data-sonido="${id}"]`).getAttribute('data-en')).split(',').map(Number))
      await page.mouse.move(...de)
      await page.mouse.down()
      await page.mouse.move(...a([x / 2, (y + 0.6) / 2]))
      await page.mouse.move(...a([x, y]))
      await page.mouse.up()
      if (i === 1) await foto('15.4-voces')
      if (i < 3) await apretar()
    }
    comprobar(r, 'voces: las cuatro en su lugar', (await listo()) && /coro/.test(await info()), await info())
    await foto('15.4-voces-listo')
  } else {
    await irAlPaso(8)
    await play()
    for (const [id, tecla, n] of [['frecuencia', 'ArrowUp', 34], ['realce', 'ArrowDown', 25]]) {
      const slider = page.locator(`[data-perilla="${id}"]`).getByRole('slider')
      await slider.focus()
      for (let i = 0; i < n; i++) {
        await page.keyboard.press(tecla)
        const num = Number((await page.locator(`[data-perilla="${id}"]`).textContent()).match(/[0-9.]+/)?.[0])
        if (id === 'realce' && num >= 5 && num < 20) break
      }
    }
    await foto('15.4-espacio-medio')
    comprobar(r, 'espacio: se entiende la letra', (await listo()) && /1 y 4/.test(await info()), `${await page.locator('[data-perilla]').allTextContents()} ${await info()}`)
    await foto('15.4-espacio')
    await irAlPaso(7)
    await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: 'brillo' }).click()
    await apretar()
    comprobar(r, '¿qué falta?: la respuesta trae su dibujo', (await page.locator('[data-curva-respuesta] [data-onda-chica]').count()) === 1, await info())
    await foto('15.4-falta-bien')
    await irAlPaso(10)
    for (const f of pasos[10].rondas[0].fichas) {
      await page.locator(`[data-ficha="${f.nombre}"]`).click()
      await page.locator(`[data-caja="${f.caja}"]`).click()
    }
    await foto('15.4-clasificar')
    await apretar()
    comprobar(r, 'clasificar', /otra grabación/.test(await info()), await info())
    await foto('15.4-clasificar-bien')
    await irAlPaso(13)
    await page.locator('[data-boton-sonido-ver]').last().scrollIntoViewIfNeeded()
    await foto('15.4-siente')
    await preparar({ lecciones: { '15.1': { completada: true }, '15.4': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { mezcla: { v: 2, nivel: 8, nivelMax: 8, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/mezcla')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('mezcla-8')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Mezcla 8: acertar enseña qué pasó', ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] svg').count()) >= 1, `${buena} ${ancho} ${await info()}`)
    await foto('mezcla-8-respuesta')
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
