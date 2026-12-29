// Prueba la M3.2 «Contorno: saltos y pasos» (propuesta aprobada: https://claude.ai/artifact/C72S7AShNt27b1Uzb4Rauu) y los niveles 5 y 6 de «Melodía»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco; las formas, cada ronda de R5 (empieza mal y su respuesta vale), lo guardado, los dos niveles;
//  - `audio`: en vivo, el bucle suena, lo que se dibuja entra enseguida, y calla;
//  - los 14 pasos y el reto sin errores ni scroll de lado; R5 en sus cuatro usos, R6 en los dos y un nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/contorno.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const C = await import('../../src/theory/contorno.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('6.2')
const PASOS = pasos.length

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código M3.2', codigoLeccion('6.2') === 'M3.2', codigoLeccion('6.2'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['6.2']?.requiere.join() === '6.1,3.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['6.2']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'L5 R5 L2 O6 R5 R6 L2 R6 R5 O2 R5 R5 L5 R5 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '3,4,7,8,9,10,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 6.2 en su lugar', ORDEN.indexOf('6.2') === 118 && VERSIONES.includes(119) && VERSIONES.at(-1) === ORDEN.length)

  // Las líneas de la lección
  const orden = (l) => [...l].sort().join()
  const [una, otra] = pasos[0].lados.map((x) => x.linea.gs)
  comprobar(r, 'las mismas ocho notas, en otro orden', una.length === 8 && orden(una) === orden(otra) && una.join() !== otra.join())
  comprobar(r, 'la cima al final es la otra al revés', [...pasos[12].lados[0].linea.gs].reverse().join() === pasos[12].lados[1].linea.gs.join())
  comprobar(r, 'cada forma es la que dice', Object.entries(C.FORMAS).every(([id, f]) => C.claseDe(f.linea) === id))
  comprobar(r, 'Emparejar: cada frase es de su forma', pasos[3].rondas[0].parejas.every((p) => C.FORMAS[C.claseDe(p.linea)].nombre === p.nombre))
  comprobar(r, 'el temblor del dedo no cambia la forma', C.claseDe([1, 2, 1, 3, 4, 3, 5, 6]) === 'sube' && C.claseDe([4, 4, 5, 4, 4, 4, 5, 4]) === 'plana')
  comprobar(r, 'por pasos no trae saltos; con un salto, uno', /· 0 saltos/.test(C.cuenta(pasos[6].lineas[0].linea)) && /· 1 salto$/.test(C.cuenta(pasos[6].lineas[1].linea)), C.cuenta(pasos[6].lineas[1].linea))
  comprobar(r, 'el elástico: de una nota a más, sin pasos en «Puro salto»', Object.values(C.ELASTICO).every((l) => l.map(C.abarca).every((x, i, t) => (i ? x > t[i - 1] : x === 1)) && l[2].join() !== l[1].join() && C.tramos(l[3]).every((d) => Math.abs(d) !== 1) && C.tramos(l[1]).every((d) => Math.abs(d) < 2)))
  for (const i of [8, 10, 11])
    for (const [k, x] of pasos[i].objetivo.rondas.entries()) {
      const f = C.fallaLinea(x, x.desde)
      // Los avisos que puede dar cada ronda, con una línea que caiga en cada falla.
      const pruebas = [x.desde, ...x.desde.flatMap((_, j) => Array.from({ length: 10 }, (_, g) => x.desde.map((y, z) => (z === j ? g : y))))]
      const mudos = pruebas.map((l) => C.fallaLinea(x, l)).filter((y) => y && !(typeof x.avisos[y.que] === 'string' || x.avisos[y.que]?.[y.p?.[0]]))
      comprobar(r, `paso ${i}, ronda ${k}: empieza mal, su respuesta vale y todo aviso existe`, f && !C.fallaLinea(x, x.sol) && !mudos.length && [...x.desde, ...x.sol].every((g) => g >= 0 && g < 10) && (!x.letra || x.letra.length === 8), JSON.stringify([f, C.fallaLinea(x, x.sol), mudos[0]]))
    }
  const [o1, o2] = pasos[4].objetivo.rondas.map((x) => x.linea)
  comprobar(r, 'de oído: vale otra línea con la misma forma; la plana no', !C.noVan([0, 2, 3, 4, 9, 3, 1, 0], o1).length && C.noVan(o1.map(() => 0), o1).length === 7 && C.noVan([6, 4, 2, 1, 2, 3, 5, 4], o2).join() === '3')
  comprobar(r, 'con el dedo rápido, las de en medio van en recta', JSON.stringify(C.entreDedos([0, 0], [4, 8])) === '[[1,2],[2,4],[3,6],[4,8]]' && JSON.stringify(C.entreDedos(null, [3, 2])) === '[[3,2]]' && JSON.stringify(C.entreDedos([3, 2], [3, 5])) === '[[3,5]]')
  const todo = (f) => Array.from({ length: f.total / 2 }, (_, k) => C.eventosTiempo(f, k)).flatMap((l, k) => l.map((e) => [k + e.t, e]))
  const f = C.fraseDe(o1)
  const ev = todo(f)
  comprobar(r, 'el bucle trae cada nota y cada acorde una vez, en su lugar', ev.filter(([, e]) => e.inst).map(([t]) => 2 * t).join() === f.notas.map((z) => z.p).join() && ev.filter(([, e]) => !e.inst).length === 3)

  // Lo guardado: la línea y la de la M3.1 no se pisan.
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/melodia.js')
  comprobar(r, 'sin nada guardado', G.leerLinea() === null && G.leerMelodia() === null)
  G.guardarMelodia({ acordes: ['Am'], notas: [{ p: 0, d: 8, g: 3 }] })
  G.guardarLinea({ acordes: ['C'], notas: [{ p: 0, d: 8, g: 9 }] })
  comprobar(r, 'la línea y la melodía de la M3.1 se guardan aparte', G.leerMelodia().acordes[0] === 'Am' && G.leerLinea().notas[0].g === 9)
  G.guardarMelodia({ acordes: ['F'], notas: [{ p: 0, d: 8, g: 2 }] })
  comprobar(r, 'y volver a la M3.1 no borra la línea', G.leerLinea()?.acordes[0] === 'C' && G.leerMelodia().acordes[0] === 'F')
  delete globalThis.localStorage

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: niveles 5 y 6, los abre la M3.2', m.niveles >= 6 && m.requiereNivel[5] === '6.2' && m.requiereNivel[6] === '6.2')
  const { midi } = await import('../../src/theory/notas.js')
  for (const nivel of [5, 6])
    for (let dif = 1; dif <= 5; dif++) {
      const malos = []
      const salieron = new Set()
      for (let k = 0; k < 300; k++) {
        const p = m.generar(nivel, { dificultad: dif }, null, { items: {}, nuevos: [] })
        salieron.add(p.item)
        const { gs, marcas } = p.mezcla.linea
        const canta = p.sonido.groove.filter((e) => e.inst)
        const alturas = canta.map((e) => midi(e.nota))
        const compases = p.sonido.groove.filter((e) => Array.isArray(e.nota)).length
        const [cima, ...mas] = C.cimas(alturas)
        const es = nivel === 5 ? `forma-${C.claseDe(gs)}` : mas.length ? 'dos cimas' : `cima-${{ 0: 0, 1: 0, 3: 1, 4: 1, 6: 2, 7: 2 }[cima]}`
        const igual = C.tramos(gs).every((d, i) => Math.sign(d) === Math.sign(alturas[i + 1] - alturas[i]))
        if (es !== p.item || !igual || canta.length !== 8 || canta[0].inicio !== 8 * (compases - 2) || (nivel === 6 && marcas.join() !== String(cima)) || Math.min(...alturas) < 57 || Math.max(...alturas) > 82 || /undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido))) malos.push(`${es}≠${p.item} ${gs}`)
      }
      comprobar(r, `Melodía ${nivel}, compañía ${dif}: lo que suena es lo que dice la respuesta`, !malos.length && salieron.size === m.opciones(nivel).length, `${malos.length} ${malos[0]}`)
    }
}

/** En vivo: lo que sale por las bocinas mientras el bucle gira. */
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
    const { bucleCompases } = await import('/teoria-musical/src/audio/engine.js')
    const C = await import('/teoria-musical/src/theory/contorno.js')
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    const lee = Tone.getContext().createAnalyser()
    lee.fftSize = 16384
    lee.smoothingTimeConstant = 0
    Tone.connect(Tone.getDestination().output, lee)
    const hz = Tone.getContext().sampleRate / lee.fftSize
    const mide = () => {
      const t = new Float32Array(lee.fftSize)
      lee.getFloatTimeDomainData(t)
      const f = new Float32Array(lee.frequencyBinCount)
      lee.getFloatFrequencyData(f)
      const en = (x) => Math.max(...f.slice(Math.round(x / hz) - 3, Math.round(x / hz) + 4))
      return { pico: Math.max(...t.map(Math.abs)), rms: Math.sqrt(t.reduce((s, y) => s + y * y, 0) / t.length), fa: en(698.46), re: en(1174.66) }
    }
    let gs = Array(8).fill(3)
    const o = {}
    const b = bucleCompases((k) => C.eventosTiempo(C.fraseDe(gs), k), { bpm: 92, tiempos: 1 })
    await espera(1700)
    o.fa = mide()
    gs = Array(8).fill(8)
    await espera(1500) // menos de un compás: entra enseguida
    o.re = mide()
    b.parar()
    await espera(4500)
    o.callado = mide()
    return o
  })
  comprobar(r, 'suena bajo el techo', m.fa.rms > 0.005 && m.fa.pico < 0.95, JSON.stringify(m.fa))
  comprobar(r, 'lo que se dibuja se oye antes de un compás', m.fa.fa > m.re.fa + 8 && m.re.re > m.fa.re + 8, `${m.fa.fa} ${m.re.fa} · ${m.fa.re} ${m.re.re}`)
  comprobar(r, 'al parar, calla', m.callado.rms < 1e-3, String(m.callado.rms))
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
  const preparar = async (progreso, { opciones = {}, oido = null, melodia = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido, melodia]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
        if (melodia) localStorage.setItem('teoria-musical:melodia:v1', JSON.stringify(melodia))
      },
      [tema, progreso, opciones, oido, melodia],
    )
  }
  const irAlPaso = async (n, mas) => {
    await preparar({ lecciones: { '6.2': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/6.2/guiada')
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
  const dibujo = () => page.locator('[data-la-linea]').getAttribute('data-la-linea')
  const play = () => page.locator('[data-panel-play]').click()
  /** Pasa el dedo por esas alturas, sin levantarlo; `desde` = la primera nota. */
  const traza = async (gs, desde = 0) => {
    const c = await page.locator('[data-area-linea]').boundingBox()
    const n = await page.locator('[data-area-linea] [data-punto]').count()
    const X = (i) => c.x + ((34 + ((i + 0.5) * 302) / n) * c.width) / 340
    const Y = (g) => c.y + ((218 - 13 - (g * 192) / 9) * c.height) / 218
    for (const [k, g] of gs.entries()) {
      await page.mouse.move(X(desde + k), Y(g))
      if (!k) await page.mouse.down()
    }
    await page.mouse.up()
    await espera(200)
  }
  /** El dibujo entero y sus controles, a la vista sobre la barra de abajo. */
  const cabe = () =>
    page.evaluate(() => {
      const barra = document.querySelector('[data-boton-accion]').getBoundingClientRect().top
      return { dibujo: document.querySelector('[data-la-linea]').getBoundingClientRect().bottom, barra }
    })
  const [EXPLORA, EMPAREJA, OIDO, ESTICA, IGUALA, SALTA, CIMA, PALABRA, TUYA] = [1, 3, 4, 5, 7, 8, 10, 11, 13]
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      if (await page.locator('[data-la-linea]').count()) {
        const c = await cabe()
        comprobar(r, `paso ${n}: el dibujo no queda bajo el botón`, c.dibujo <= c.barra, JSON.stringify(c))
      }
      await foto(`6.2-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(EXPLORA)
    comprobar(r, 'explorar: primero, dibujar', await boton().isDisabled())
    await traza([0, 1, 2, 3, 4, 5, 6, 8])
    comprobar(r, 'explorar: el dedo dibuja y empieza a sonar', (await dibujo()) === '0,1,2,3,4,5,6,8' && (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true', await dibujo())
    await page.waitForSelector('[data-zona-efecto="Sube"][data-oida]')
    await foto('6.2-explorar')
    await traza([8, 6, 5, 4, 3, 2, 1, 0])
    await page.waitForSelector('[data-zona-efecto="Baja"][data-oida]')
    await traza([0, 2, 4, 6, 6, 4, 2, 0])
    await page.waitForSelector('[data-linea-paso="listo"]')
    comprobar(r, 'explorar: con las tres, listo', /Tres formas/.test(await info()), await info())
    // De un extremo al otro de un jalón: las de en medio siguen la recta.
    const c = await page.locator('[data-area-linea]').boundingBox()
    await page.mouse.move(c.x + c.width * 0.15, c.y + c.height - 14)
    await page.mouse.down()
    await page.mouse.move(c.x + c.width * 0.95, c.y + 14)
    await page.mouse.up()
    await espera(200)
    const d = (await dibujo()).split(',').map(Number)
    comprobar(r, 'explorar: un jalón rápido no deja huecos', d.every((g, i) => !i || g > d[i - 1]), String(d))
    await page.locator('[data-punto="0"]').focus()
    await page.keyboard.press('ArrowUp')
    comprobar(r, 'con el teclado también', Number((await dibujo()).split(',')[0]) === d[0] + 1)

    await irAlPaso(OIDO)
    comprobar(r, 'de oído: primero, oírla', await boton().isDisabled())
    await traza([9, 1, 3, 4, 4, 5, 3, 1])
    comprobar(r, 'de oído: la primera ya está puesta', (await dibujo()).startsWith('0,'), await dibujo())
    await play()
    await apretar()
    comprobar(r, 'de oído: en oro, los tramos que no van', (await estado('linea-paso')) === 'aviso' && (await page.locator('[data-tramo="oro"]').count()) === 2 && /otro lado/.test(await info()), await info())
    await foto('6.2-oido-oro')
    await traza([6, 4, 3], 4)
    await traza([1], 7)
    await page.locator('[data-ab="tuya"]').click()
    await apretar()
    comprobar(r, 'de oído: otras notas con la misma forma valen', (await estado('linea-paso')) === 'bien', `${await dibujo()} ${await info()}`)
    await foto('6.2-oido-bien')
    await apretar()
    await play()
    await traza([7], 3)
    await apretar()
    await apretar()
    comprobar(r, 'de oído: al segundo error, la original en rojo', (await estado('linea-paso')) === 'rojo' && (await dibujo()) === '6,4,2,1,1,3,5,4', await dibujo())
    await foto('6.2-oido-rojo')

    await irAlPaso(EMPAREJA)
    comprobar(r, 'Emparejar: cuatro dibujos', (await page.locator('[data-linea-chica]').count()) === 4)
  } else if (parte === 3) {
    await irAlPaso(ESTICA)
    for (const k of [2, 3]) {
      await page.getByRole('button', { name: 'Estirar' }).click()
      await espera(2600)
      comprobar(r, `elástico: tamaño ${k}`, (await estado('elastico')) === String(k))
    }
    const c = await page.locator('[data-elastico]').boundingBox()
    await page.mouse.move(c.x + 180, c.y + 60)
    await page.mouse.down()
    await page.mouse.move(c.x + 180, c.y + 60 + 48 * 3, { steps: 6 })
    await page.mouse.up()
    comprobar(r, 'elástico: arrastrar encoge', (await estado('elastico')) === '0')
    await espera(2600)
    await page.getByRole('button', { name: 'Estirar' }).click()
    const ok = await page.waitForSelector('[data-elastico-paso="listo"]').then(() => true, () => false)
    comprobar(r, 'elástico: con los cuatro, listo', ok && /cuatro/.test(await info()), await info())
    await foto('6.2-elastico')

    await irAlPaso(IGUALA)
    await play()
    await page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled)
    await page.getByRole('button', { name: 'Estirar' }).click()
    comprobar(r, 'igualar: al estirar se oye la tuya', (await page.locator('[data-ab="tuya"]').getAttribute('aria-pressed')) === 'true')
    await apretar()
    comprobar(r, 'igualar: dice hacia dónde', (await estado('elastico-paso')) === 'aviso' && /más/.test(await info()), await info())
    await page.getByRole('button', { name: 'Estirar' }).click()
    await apretar()
    comprobar(r, 'igualar: bien', (await estado('elastico-paso')) === 'bien', await info())
    await foto('6.2-igualar-bien')
    await apretar()
    await play()
    await apretar()
    await apretar()
    comprobar(r, 'igualar: al segundo error, la respuesta', (await estado('elastico-paso')) === 'rojo' && (await estado('elastico')) === '1' && /Por pasos/.test(await info()), await info())

    await irAlPaso(SALTA)
    await traza([7], 2)
    await apretar()
    comprobar(r, 'salta: ya saltó, falta el regreso', /de regreso/.test(await info()) && (await page.locator('[data-tramo="oro"]').count()) > 0, await info())
    await foto('6.2-salta-oro')
    await traza([6, 5, 4, 3, 2], 3)
    await apretar()
    comprobar(r, 'salta: bien', (await estado('linea-paso')) === 'bien', await info())
    await apretar()
    await traza([9, 8, 7, 6, 5, 5], 2)
    await apretar()
    comprobar(r, 'salta: hacia arriba no es hacia abajo', /hacia abajo|sube a la vecina/.test(await info()), await info())
  } else if (parte === 4) {
    await irAlPaso(CIMA)
    await traza([4], 7)
    await apretar()
    comprobar(r, 'cima: las dos en oro', (await page.locator('[data-punto][data-oro]').count()) === 2, await info())
    await foto('6.2-cima-oro')
    await traza([4], 5)
    await apretar()
    comprobar(r, 'cima: bien', (await estado('linea-paso')) === 'bien', await info())
    await irAlPaso(PALABRA)
    await traza([8], 2)
    await apretar()
    comprobar(r, 'palabra: ahí se oye «nuncá»', /nuncá/.test(await info()), await info())
    await foto('6.2-palabra-oro')
    await apretar()
    comprobar(r, 'palabra: al segundo error, una salida', (await estado('linea-paso')) === 'rojo' && /salida/.test(await info()), await info())
    await apretar()
    await traza([8], 3)
    await apretar()
    comprobar(r, 'palabra: «mañana» en la ña', (await estado('linea-paso')) === 'bien', await info())
    await foto('6.2-palabra-bien')

    const previa = { acordes: ['Am', 'F'], notas: [[0, 3, 2], [3, 1, 3], [4, 4, 4], [8, 8, 5]].map(([p, d, g]) => ({ p, d, g })) }
    await irAlPaso(TUYA, { melodia: previa })
    comprobar(r, 'la tuya: parte de la de la M3.1', (await dibujo()) === '2,3,4,5' && (await boton().isDisabled()))
    await traza([7], 1)
    comprobar(r, 'la tuya: con dibujar basta', await listo())
    await page.reload()
    await espera(900)
    comprobar(r, 'la tuya: se guarda, y la de la M3.1 sigue ahí', (await dibujo()) === '2,7,4,5' && (await page.evaluate(() => JSON.parse(localStorage['teoria-musical:melodia:v1']).notas[1].g)) === 3, await dibujo())
    await page.getByRole('button', { name: 'Empezar de cero' }).click()
    await traza([0, 2, 4, 5, 7, 8, 7, 5, 4, 2, 1, 0])
    comprobar(r, 'la tuya: nueva, de doce notas', (await dibujo()) === '0,2,4,5,7,8,7,5,4,2,1,0', await dibujo())
    await foto('6.2-la-tuya')

    for (const nivel of [5, 6]) {
      await preparar({ lecciones: { '6.1': { completada: true }, '6.2': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel, nivelMax: nivel, ventana: [], ajustes: {} } } } })
      await page.goto(BASE + '#/oido/melodia')
      await page.reload()
      await espera(900)
      await boton().click()
      const pista = page.locator('[data-opcion][data-pista]')
      await pista.waitFor({ timeout: 40000 }).catch(() => null)
      await foto(`melodia-${nivel}`)
      const buena = await pista.getAttribute('data-opcion').catch(() => null)
      await page.locator(`[data-opcion="${buena}"]`).click()
      await espera(500)
      comprobar(r, `Melodía ${nivel}: acertar enseña su dibujo`, /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-linea-chica]').count()) === 1 && new RegExp(nivel === 5 ? 'forma-' : 'cima-').test(buena), `${buena} ${await info()}`)
      await foto(`melodia-${nivel}-respuesta`)
    }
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
