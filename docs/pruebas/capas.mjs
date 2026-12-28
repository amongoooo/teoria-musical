// Prueba la P5.3 «Arreglo por capas» (propuesta aprobada: https://claude.ai/artifact/9AVCXfP75TfhnqgKr1yWrF) y el nivel 7 de Forma, a 375 px en claro y
// oscuro:
//  - node (`datos`): código, catálogo, banco; las pistas (volumen, techo, costura), lo que crece suena igual de fuerte, las cuentas de S64 y S65;
//  - `audio`: en vivo, lo que está apagado no suena, cada parte entra a su hora y prender no corta;
//  - los 14 pasos y el reto sin errores ni scroll de lado; S64 y S65 en todos sus usos, y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/capas.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const A = await import('../../src/theory/arreglo.js')
const H = await import('../../src/theory/hueco.js')
const { muestrasDe } = await import('../../src/theory/cortes.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('10.3')
const PASOS = pasos.length
const pico = (d) => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
const fuerza = (d) => Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length)
const db = (x) => 20 * Math.log10(x)

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P5.3', codigoLeccion('10.3') === 'P5.3', codigoLeccion('10.3'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['10.3']?.requiere.join() === '10.1,12.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['10.3']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'L5 S64 L2 O8 S65 O2 T1 S64 S64 L2 O6 L5 S64 L2 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '3,4,5,7,8,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 10.3 en su lugar', ORDEN.indexOf('10.3') === 114 && VERSIONES.includes(115) && VERSIONES.at(-1) === ORDEN.length)

  // Las pistas: del mismo largo, bajo el techo, sin salto donde vuelven a empezar.
  const ids = [...new Set(['V', 'P', 'C'].flatMap((p) => A.FILAS.map((f) => A.pistaDe(f.id, p))))]
  const pistas = ids.map((id) => A.pista(id))
  comprobar(r, `pistas (${ids}): mismo largo y sin salto al repetir`, pistas.every((d) => d.length === pistas[0].length && Math.abs(d[0] - d.at(-1)) < 0.02 && d.every(Number.isFinite)))
  comprobar(r, 'el coro completo, bajo el techo', pico(muestrasDe(A.capas([['C', 4, A.TODOS]]).bufer)) < 0.95)
  const mitades = (d) => [d.slice(0, d.length / 2), d.slice(d.length / 2)].map(fuerza)
  for (const f of pasos[9].fichas.filas) {
    const [a, b] = mitades(muestrasDe(f.sonido.bufer))
    comprobar(r, `crecer (${f.nombre}): igual de fuerte`, Math.abs(db(b / a)) < 0.2, db(b / a).toFixed(2))
  }
  const sonidos = pasos.flatMap((p) => [...(Array.isArray(p.rondas) ? p.rondas : []).flatMap((x) => [...(x.sonidos ?? []), ...(x.parejas ?? x.fichas ?? []).map((y) => y.sonido)]), ...(p.lados ?? []).map((l) => l.sonido), ...(p.fichas?.filas ?? []).map((f) => f.sonido)]).filter((s) => s?.bufer).map((s) => muestrasDe(s.bufer))
  comprobar(r, `sonidos (${sonidos.length}): bajo el techo y se oyen`, sonidos.length > 25 && sonidos.every((d) => 0.6 * pico(d) < 0.8 && pico(d) > 0.02 && d.every(Number.isFinite)), sonidos.map((d) => pico(d).toFixed(2)).join())

  // S64.
  comprobar(r, 'prender y apagar: siempre en el mismo orden', A.cambiar(A.cambiar('db', 'm'), 'b') === 'md')
  for (const x of pasos[7].objetivo.rondas) comprobar(r, 'de oído: cada parte trae algo y las dadas no se preguntan', x.es.length === x.partes.length && x.es.every(Boolean) && x.dadas.length < x.es.length)
  for (const [k, x] of pasos[8].objetivo.rondas.entries()) comprobar(r, `arreglar ${k}: empieza mal y la respuesta queda bien`, A.fallaArreglo(x.pide, [...x.partes], x.desde) && !A.fallaArreglo(x.pide, [...x.partes], x.sol))
  const T = A.TODOS
  comprobar(r, 'arreglar: vale otra respuesta', !A.fallaArreglo('coro', [...'IVCVC'], ['h', 'mb', T, 'mhd', T]))
  comprobar(r, 'arreglar: sin melodía, sin piso o en silencio, no', ['abhd', 'mah', ''].every((q) => A.fallaArreglo('coro', [...'IVCVC'], ['h', q, T, 'mbd', T])?.cols.join() === '1'))
  comprobar(r, 'lo guardado roto no truena', [null, 'x', [1, 2], ['m']].every((x) => A.limpiarCapas(x, 2) === null) && A.limpiarCapas(['dzm', ''], 2).join('|') === 'md|')

  // S65: empieza estorbando y la salida que se enseña no estorba.
  const rh = pasos[4].objetivo.rondas
  for (const [k, { que, oct = 0, mov = 0, sol }] of rh.entries()) {
    const fin = { que, oct: 0, mov: 0, ...sol }
    comprobar(r, `el hueco ${k}: empieza estorbando y la salida es libre`, H.seEstorban({ que, oct, mov }) && !H.seEstorban(fin) && H.cabe(fin))
  }
  const [mal, bien] = pasos[0].lados.map((l) => muestrasDe(l.sonido.bufer))
  comprobar(r, 'las mismas notas: igual de fuertes', Math.abs(db(fuerza(mal) / fuerza(bien))) < 1, db(fuerza(mal) / fuerza(bien)).toFixed(2))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('forma')
  comprobar(r, 'Forma 7: lo abre la P5.3', m.niveles === 7 && m.requiereNivel[7] === '10.3')
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const salieron = new Set()
    for (let k = 0; k < 60; k++) {
      const p = m.generar(7, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const { quien, cambia } = p.mezcla.capas
      const distintos = new Set(m.opciones(7).map((o) => JSON.stringify(p.sonidoDe(o.id).bufer)))
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || A.cambiar(quien[0], cambia) !== quien[1] || `capa-${cambia}` !== p.item || distintos.size !== 6) malos.push(p.item)
    }
    comprobar(r, `Forma 7, contraste ${dif}: cambia uno solo y salen los seis`, !malos.length && salieron.size === 6, `${malos.slice(0, 4)} ${salieron.size}`)
  }
  // Lo que entra o se va se nota, aun lo más discreto: la diferencia entre las dos mitades no se pierde.
  const notas = A.FILAS.map(({ id }) => {
    const sin = A.TODOS.replace(id, '')
    const [a, b] = [sin, A.TODOS].map((q) => muestrasDe(A.capas([['C', 2, q]], { bajito: { id, v: 0.4 } }).bufer))
    return [id, db(fuerza(b.map((x, i) => x - a[i])) / fuerza(a))]
  })
  comprobar(r, 'Forma 7: lo más discreto sigue ahí', notas.every(([, x]) => x > -36), notas.map(([id, x]) => `${id} ${x.toFixed(0)}`).join())
}

/** En vivo: dos partes, la primera en silencio. */
async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  await page.goto(BASE)
  await page.mouse.click(5, 5)
  const m = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    await Tone.start()
    const { tocarCapas } = await import('/teoria-musical/src/audio/capas.js')
    const { VUELTA } = await import('/teoria-musical/src/theory/arreglo.js')
    const lee = Tone.getContext().createAnalyser()
    lee.fftSize = 16384
    Tone.connect(Tone.getDestination().output, lee)
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    const nivel = () => {
      const x = new Float32Array(16384)
      lee.getFloatTimeDomainData(x)
      return Math.sqrt(x.reduce((s, y) => s + y * y, 0) / x.length)
    }
    const quien = ['', 'ab']
    let paro = 0
    const inicio = performance.now()
    const t = () => (performance.now() - inicio) / 1000
    const s = tocarCapas({ partes: ['V', 'C'], quien: (c) => quien[c], alParar: () => (paro = t()) })
    const o = { VUELTA }
    await espera(1500)
    o.callada = nivel()
    quien[0] = 'ab'
    s.escribir()
    await espera(700)
    o.prendida = nivel()
    quien[0] = ''
    s.escribir()
    await espera(700)
    o.apagada = nivel()
    await espera((VUELTA - 0.3 - t()) * 1000)
    o.antes = nivel()
    await espera((VUELTA + 0.8 - t()) * 1000)
    o.entro = nivel()
    await espera((2 * VUELTA + 0.8 - t()) * 1000)
    o.paro = paro
    o.despues = nivel()
    return o
  })
  comprobar(r, 'lo apagado no suena y lo prendido sí, sin parar', m.callada < 1e-4 && m.prendida > 0.01 && m.apagada < 1e-3, JSON.stringify(m))
  comprobar(r, 'la parte que sigue entra a su hora', m.antes < 1e-3 && m.entro > 0.01, JSON.stringify(m))
  comprobar(r, 'acaba sola', Math.abs(m.paro - 2 * m.VUELTA) < 0.5 && m.despues < 1e-3, JSON.stringify(m))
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
    await preparar({ lecciones: { '10.3': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/10.3/guiada')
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
  const quien = () => estado('las-capas')
  /** Deja la cuadrícula como `meta` (['a', 'mbd', …]), casilla por casilla. */
  const poner = async (meta) => {
    const hay = (await quien()).split('-')
    for (let c = 0; c < meta.length; c++) for (const f of A.FILAS) if (hay[c].includes(f.id) !== meta[c].includes(f.id)) await page.locator(`[data-casilla="${c}${f.id}"]`).click()
    await espera(150)
  }
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`10.3-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(1)
    comprobar(r, 'explorar: primero se oye', await boton().isDisabled())
    for (const f of A.FILAS) {
      await page.locator(`[data-solo="${f.id}"]`).click()
      await espera(1300)
    }
    comprobar(r, 'explorar: los seis oídos solos, con su ✓', (await page.locator('[data-solo][data-oida]').count()) === 6 && (await boton().isDisabled()), await info())
    await foto('10.3-explorar')
    await page.locator('[data-todos]').click()
    comprobar(r, 'explorar: listo al oírlos juntos', (await listo()) && (await estado('capas-paso')) === 'listo' && (await quien()) === A.TODOS)
    await foto('10.3-explorar-listo')

    await irAlPaso(7)
    const [uno, dos] = pasos[7].objetivo.rondas
    await poner(['ah', 'mbd', A.TODOS, 'mbd'])
    comprobar(r, 'de oído: primero se oye el original', await boton().isDisabled())
    comprobar(r, 'de oído: las dadas no se mueven', await page.locator('[data-casilla="0a"]').isDisabled())
    await page.locator('[data-panel-play]').click()
    await espera(3400)
    await page.locator('[data-casilla="3h"]').click()
    comprobar(r, 'de oído: escribir no corta el original', await suena())
    await apretar()
    comprobar(r, 'de oído: en oro solo la parte que no va', (await estado('capas-paso')) === 'aviso' && (await page.locator('[data-marca="oro"]').count()) === 1 && (await page.locator('[data-parte="3"]').getAttribute('data-marca')) === 'oro', await info())
    await foto('10.3-oido-oro')
    await poner(uno.es)
    await apretar()
    comprobar(r, 'de oído: bien', (await estado('capas-paso')) === 'bien', await info())
    await foto('10.3-oido-bien')
    await apretar()
    await page.locator('[data-parte="1"]').click()
    await poner(['mh', 'bd', A.TODOS, 'mk'])
    await espera(3400)
    await apretar()
    await apretar()
    comprobar(r, 'de oído: al segundo error, cómo era', (await estado('capas-paso')) === 'rojo' && (await quien()) === dos.es.join('-'), await info())
    await foto('10.3-oido-rojo')
  } else if (parte === 3) {
    await irAlPaso(8)
    comprobar(r, 'arreglar: primero se cambia algo', await boton().isDisabled())
    await page.locator('[data-casilla="1a"]').click()
    await espera(300)
    comprobar(r, 'arreglar: tocar una casilla toca esa parte', await suena())
    await apretar()
    comprobar(r, 'arreglar: con uno menos no despega', (await estado('capas-paso')) === 'aviso' && /despega/.test(await info()), await info())
    await foto('10.3-arreglar-oro')
    await poner(['a', 'mbd', A.TODOS, 'mhd', A.TODOS])
    await apretar()
    comprobar(r, 'arreglar: bien a tu manera', (await estado('capas-paso')) === 'bien', await info())
    await apretar()
    await page.locator('[data-casilla="0k"]').click()
    await apretar()
    await apretar()
    comprobar(r, 'arreglar: en rojo, una forma de hacerlo', (await estado('capas-paso')) === 'rojo' && (await quien()) === pasos[8].objetivo.rondas[1].sol.join('-'), await info())
    await foto('10.3-arreglar-rojo')

    await irAlPaso(12)
    comprobar(r, 'tu arreglo: pide cambiar algo', await boton().isDisabled())
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'tu arreglo: ocho partes, sin scroll de la página', ancho <= 376, `${ancho}`)
    await page.locator('[data-casilla="1h"]').click()
    comprobar(r, 'tu arreglo: listo', (await listo()) && (await estado('capas-paso')) === 'listo')
    const antes = await quien()
    await foto('10.3-tu-arreglo')
    await page.reload()
    await espera(900)
    comprobar(r, 'tu arreglo: se queda guardado', (await quien()) === antes && (await estado('capas-paso')) === 'listo')
    await page.locator('[data-casilla="0a"]').click()
    comprobar(r, 'tu arreglo: una parte en silencio avisa', (await boton().isDisabled()) && /silencio/.test(await info()), await info())
    await page.locator('[data-parte="7"]').scrollIntoViewIfNeeded()
    await page.locator('[data-parte="7"]').click()
    await espera(400)
    await foto('10.3-tu-arreglo-final')
    comprobar(r, 'tu arreglo: guarda el mapa y no borra el arco', await page.evaluate(async () => {
      const F = await import('/teoria-musical/src/progress/forma.js')
      const mapa = [['V', 1], ['C', 1]]
      F.guardarMapa(mapa)
      F.guardarCapas(mapa, ['mb', 'mbd'])
      F.guardarArco(mapa, { altos: [1, 5], final: null })
      const si = F.leerCapas(mapa)?.join() === 'mb,mbd'
      F.guardarCapas(mapa, ['m', 'mbd'])
      const no = F.leerArco(mapa)?.altos.join() === '1,5'
      F.guardarMapa(mapa)
      return si && no && F.leerCapas(mapa) === null
    }))
  } else if (parte === 4) {
    const jalar = async (dx, dy) => {
      const c = await page.locator('[data-aire]').boundingBox()
      const [x, y] = [c.x + c.width / 2, c.y + c.height / 2]
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y + dy, { steps: 6 })
      await page.mouse.up()
      await espera(250)
    }
    await irAlPaso(4)
    comprobar(r, 'el hueco: primero se mueve', await boton().isDisabled())
    await foto('10.3-hueco')
    const paso = (await page.locator('[data-aire]').boundingBox()).width / 32
    await jalar(paso * 3, 0)
    comprobar(r, 'el hueco: el dedo la mueve de paso en paso y suena', (await estado('el-hueco')) === '0:6' && (await suena()), await estado('el-hueco'))
    await apretar()
    comprobar(r, 'el hueco: en oro lo que se encima', (await estado('hueco')) === 'aviso' && /enciman/.test(await info()), await info())
    await foto('10.3-hueco-oro')
    await jalar(0, -(12 * 240) / 58)
    comprobar(r, 'el hueco: hacia arriba, una octava', (await estado('el-hueco')) === '1:6', await estado('el-hueco'))
    await apretar()
    comprobar(r, 'el hueco: otra octava también vale', (await estado('hueco')) === 'bien', await info())
    await foto('10.3-hueco-bien')
    await apretar()
    comprobar(r, 'el hueco: sin cambiar de octava, solo dos botones', (await page.getByRole('button', { name: /Más (grave|agudo)/ }).count()) === 0 && (await page.getByRole('button', { name: 'Después' }).count()) === 1)
    await page.getByRole('button', { name: 'Después' }).click()
    await apretar()
    await apretar()
    comprobar(r, 'el hueco: al segundo error, una salida', (await estado('hueco')) === 'rojo' && (await estado('el-hueco')) === '0:12', await info())
    await foto('10.3-hueco-rojo')
    await apretar()
    await page.getByRole('button', { name: 'Más agudo' }).click()
    await apretar()
    comprobar(r, 'el hueco: los acordes en medio', (await estado('hueco')) === 'bien', await info())
    await foto('10.3-hueco-acordes')

    await preparar({ lecciones: { '10.1': { completada: true }, '10.3': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { forma: { v: 2, nivel: 7, nivelMax: 7, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/forma')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('forma-7')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Forma 7: acertar enseña sus capas', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-capas]').count()) === 1, `${buena} ${await info()}`)
    await foto('forma-7-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
