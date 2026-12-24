// Prueba la P2.11 «Modulación y efectos creativos» (propuesta aprobada: https://claude.ai/artifact/QdWBKiWMLwvRaJuSkPf3Vq) y el
// nivel 7 de la práctica Espacio, a 375 px en claro y oscuro:
//  - node: código P2.11, catálogo, banco, los 17 pasos y sus códigos (L20, S15, S16, S17), código de tu camino, las cuentas,
//    los sonidos calculados (al revés, stutter, la subida que se abre, sin pasarse del techo) y el nivel 7;
//  - audio (Tone.Offline): lo que suena = lo que se dibuja (los huecos del flanger y del phaser), al mismo volumen que lo
//    seco, el trémolo a su velocidad, el autopan de lado a lado, el grave quieto con `graves`;
//  - los 17 pasos sin errores ni scroll de lado; L20; S15 arrastrando; S16 en oro, bien y rojo; S17 arrastrando; S7;
//  - Entrenar: el nivel 7 cerrado sin la P2.11 y, abierto, enseña lo que se mueve en la respuesta.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/modulacion.mjs [carpeta-de-capturas]   (SOLO=audio,claro)
import { createRequire } from 'node:module'
import { renderModula } from './render-modula.mjs'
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
const PASOS = 17
const { FORMAS, ajustesModula, formaCopia, modula, respuestaModula } = await import('../../src/theory/modulacion.js')
const { SR, SUBIDA, fallaSubida, fallaTransicion, muestrasDe, voltear } = await import('../../src/theory/cortes.js')
await import('../../src/theory/oido.js')
const { MEZCLA, efectoModula } = await import('../../src/theory/oidoEspacio.js')
const db = (x) => 20 * Math.log10(x + 1e-9)
const rms = (d) => Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length)

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.11', codigoLeccion('14.11') === 'P2.11', codigoLeccion('14.11'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 14.2 y 14.8', CATALOGO['14.11']?.requiere.join() === '14.2,14.8')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas', banco['14.11']?.length === 3)
  const { codigoPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('14.11')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L20 O2 S15 S3 S3 O2 S7 L2 S16 O8 L2 L2 S17 O2 L1 X1', codigos)
  comprobar(r, 'S16 y S17 puntúan; S15 no', puedeFallar(pasos[9]) && puedeFallar(pasos[13]) && !puedeFallar(pasos[3]))
  comprobar(r, 'ninguna pregunta con `sonido` suelto', !pasos.some((p) => p.tipo === 'elegir' && p.rondas.some((x) => x.sonido)))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 14.11', ORDEN.includes('14.11') && VERSIONES.at(-1) === ORDEN.length)

  comprobar(r, 'copia: 3 ms flanger, 18 chorus, 80 eco', [3, 18, 80].map(formaCopia).join() === 'flanger,chorus,eco')
  comprobar(r, 'las formas dan números', Object.keys(FORMAS).every((f) => Object.values(ajustesModula(modula(f))).every((x) => typeof x === 'string' || Number.isFinite(x))))
  comprobar(r, 'subida: la solución pasa', fallaSubida(SUBIDA) === null)
  const falla = [Array(16).fill(0.35), Array(16).fill(1), [0, 0.1, 0.3, 0.6, 0.9, ...Array(11).fill(1)], SUBIDA.map((h) => h * 0.6)].map(fallaSubida)
  comprobar(r, 'subida: plana, abierta, pronto, corta', falla.join() === 'plana,abierta,pronto,corta', falla.join())
  comprobar(r, 'transición: tarde, hueco, sin corte, bien', [[2, 4], [-1, 4], [0, 0], [0, 2]].map(([fin, stutter]) => fallaTransicion({ fin, stutter })).join() === 'tarde,hueco,sincorte,')

  const platillo = muestrasDe({ id: 'espejo', que: 'platillo' })
  comprobar(r, 'al revés: espejo exacto', voltear(platillo).every((x, i) => x === platillo[i]))
  const st = muestrasDe({ id: 'transicion', stutter: 4 })
  const L = SR / 8
  const k = Math.round(1.5 * SR) + 1000
  comprobar(r, 'stutter ×4: los cuatro pedacitos, iguales', [1, 2, 3].every((n) => Math.abs(st[k] - st[k + n * Math.floor(L)]) < 1e-6))
  const agudos = (d, a, z) => {
    let s = 0
    for (let i = Math.floor(a * SR); i < z * SR; i++) s += (d[i] - d[i - 1]) ** 2
    return db(Math.sqrt(s))
  }
  const ab = muestrasDe({ id: 'transicion', subida: 2, beat: 1, curva: SUBIDA })
  comprobar(r, 'subida: más brillo al final que al principio', agudos(ab, 3.7, 3.95) > agudos(ab, 0.2, 0.45) + 10, `${agudos(ab, 0.2, 0.45)} ${agudos(ab, 3.7, 3.95)}`)
  const picos = [{}, { stutter: 8, reves: 0 }, { chorus: true }, { subida: 2, curva: SUBIDA }, { curva: Array(16).fill(1) }].map((o) => muestrasDe({ id: 'transicion', ...o }).reduce((m, x) => Math.max(m, Math.abs(x)), 0))
  comprobar(r, 'sin pasarse del techo (×0,6)', picos.every((p) => p * 0.6 < 0.95), picos.map((x) => x.toFixed(2)).join())

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('espacio')
  comprobar(r, 'Espacio: 7 niveles, el 7 con la 14.11', m.niveles === 7 && m.requiereNivel[7] === '14.11')
  const salieron = new Set()
  const raros = []
  for (let d = 1; d <= 5; d++)
    for (let n = 0; n < 30; n++) {
      const p = m.generar(7, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const e = p.sonido.efectos?.acordes?.[0]
      if (!(p.item === 'nada' ? !e && !p.modula : e?.forma === p.item && e.mezcla === MEZCLA[d - 1] && p.modula) || /undefined|NaN/.test(p.explicacion)) raros.push(p.item)
    }
  comprobar(r, 'nivel 7: las cuatro respuestas, con su dibujo', raros.length === 0 && salieron.size === 4, raros.join())
}

/** Potencia de una frecuencia (Goertzel, promediando ventanas de 4096 con Hann). */
function potencia(d, sr, hz) {
  const N = 4096
  let suma = 0
  let n = 0
  for (let a = 0; a + N <= d.length; a += N / 2, n++) {
    let [re, im] = [0, 0]
    for (let i = 0; i < N; i++) {
      const x = d[a + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N))
      re += x * Math.cos((2 * Math.PI * hz * i) / sr)
      im += x * Math.sin((2 * Math.PI * hz * i) / sr)
    }
    suma += re * re + im * im
  }
  return suma / n
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const medir = (o) => renderModula(page, BASE, o)
  // Los huecos: con el LFO quieto (profundidad 0), ruido blanco con y sin efecto contra la curva del dibujo.
  const seco = await medir({ ruido: true, segundos: 6 })
  for (const e of [modula('flanger', { profundidad: 0, ms: 1.5 }), modula('phaser', { profundidad: 0 }), modula('phaser', { profundidad: 0, mezcla: 0.25 })]) {
    const con = await medir({ ruido: true, segundos: 6, efecto: e })
    const a = ajustesModula(e)
    let peor = 0
    for (const hz of [200, 333, 500, 700, 900, 1300, 2000, 2600, 3300, 5000]) {
      const dibujado = respuestaModula(a, 0, hz)
      if (dibujado < -12) continue // el fondo de un hueco es más angosto que la medida
      peor = Math.max(peor, Math.abs(10 * Math.log10(potencia(con.izq, con.sr, hz) / potencia(seco.izq, seco.sr, hz)) - dibujado))
    }
    comprobar(r, `suena como se dibuja: ${e.forma} (Mix ${a.seco.toFixed(2)})`, peor < 1.5, `${peor.toFixed(2)} dB`)
  }
  const pad = await medir({})
  const nivel = (x) => db(Math.sqrt((rms(x.izq) ** 2 + rms(x.der) ** 2) / 2))
  for (const forma of ['chorus', 'flanger', 'phaser'])
    for (const d of [1, 4]) {
      const x = await medir({ efecto: efectoModula(forma, d) })
      comprobar(r, `nivel 7, ${forma} (dif. ${d}): mismo volumen`, Math.abs(nivel(x) - nivel(pad)) < 1.5, `${(nivel(x) - nivel(pad)).toFixed(2)} dB`)
    }
  for (const forma of ['tremolo', 'vibrato', 'lado']) {
    const x = await medir({ efecto: modula(forma) })
    comprobar(r, `${forma}: mismo volumen`, Math.abs(nivel(x) - nivel(pad)) < 1.5, `${(nivel(x) - nivel(pad)).toFixed(2)} dB`)
  }
  // El trémolo a 4 Hz: el volumen sube y baja cada 250 ms.
  const t = await medir({ efecto: modula('tremolo', { velocidad: 4, profundidad: 1 }) })
  const tramos = (d, sr, s) => Array.from({ length: Math.floor(d.length / (s * sr)) }, (_, i) => rms(d.slice(Math.floor(i * s * sr), Math.floor((i + 1) * s * sr))))
  const env = tramos(t.izq, t.sr, 0.0125)
  const corr = (k) => env.slice(k).reduce((s, x, i) => s + (x - 0) * env[i], 0) / (env.length - k)
  comprobar(r, 'trémolo: vuelve cada 250 ms y se calla a la mitad', corr(20) > corr(10) * 1.5, `${corr(20)} ${corr(10)}`)
  const l = await medir({ efecto: modula('lado', { velocidad: 0.5, profundidad: 1 }) })
  const [I, D] = [tramos(l.izq, l.sr, 0.1), tramos(l.der, l.sr, 0.1)]
  const dif = I.map((x, i) => db(x) - db(D[i]))
  comprobar(r, 'autopan: llega a los dos lados', Math.max(...dif) > 15 && Math.min(...dif) < -15, `${Math.max(...dif)} ${Math.min(...dif)}`)
  // El 808: con chorus entero el grave se tambalea; con `graves`, no.
  const grave = ({ izq, sr }) => {
    let [a, b] = [0, 0]
    const k = 1 - Math.exp((-2 * Math.PI * 90) / sr)
    return tramos(izq.map((x) => ((a += k * (x - a)), (b += k * (a - b)))), sr, 0.05)
  }
  const [limpio, todo, medios] = [await medir({ fuente: 'bajo', segundos: 2 }), await medir({ fuente: 'bajo', segundos: 2, efecto: modula('chorus', { velocidad: 1, profundidad: 1 }) }), await medir({ fuente: 'bajo', segundos: 2, efecto: modula('chorus', { velocidad: 1, profundidad: 1, graves: 250 }) })].map(grave)
  const tambaleo = (x) => Math.max(...x.map((v, i) => (limpio[i] > 0.02 ? Math.abs(db(v) - db(limpio[i])) : 0)))
  comprobar(r, 'el grave, quieto: con el corte se mueve mucho menos', tambaleo(medios) < 1.5 && tambaleo(todo) > 3, `${tambaleo(medios).toFixed(1)} ${tambaleo(todo).toFixed(1)}`)
  await browser.close()
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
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
    await preparar({ lecciones: { '14.11': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.11/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const texto = (id) => page.locator(`[data-perilla="${id}"]`).textContent()
  const girarHasta = async (id, tecla, cumple) => {
    await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
    for (let i = 0; i < 110; i++) {
      if (cumple(Number((await texto(id)).match(/[\d.,]+/)?.[0].replace(',', '.')))) return
      await page.keyboard.press(tecla)
    }
  }
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const arrastrar = async (sel, puntos) => {
    await page.locator(sel).scrollIntoViewIfNeeded()
    const c = await page.locator(sel).boundingBox()
    const en = ([x, y]) => [c.x + x * c.width, c.y + y * c.height]
    await page.mouse.move(...en(puntos[0]))
    await page.mouse.down()
    for (const p of puntos.slice(1)) await page.mouse.move(...en(p), { steps: 6 })
    await page.mouse.up()
  }

  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
    await foto(`14.11-paso-${String(n).padStart(2, '0')}`)
  }
  // L20.
  await irAlPaso(1)
  await page.locator('[data-mueve="vibrato"]').click()
  await espera(700)
  comprobar(r, 'L20: tocar «Tono» lo hace sonar', (await page.locator('[data-mano-sola="vibrato"][data-sonando]').count()) === 1 && /Vibrato/.test(await page.locator('[data-nombre-mano]').textContent()))
  const cy = () => page.locator('[data-onda-lfo] circle').last().getAttribute('cy')
  const alturas = new Set()
  for (let i = 0; i < 6; i++) {
    alturas.add(await cy())
    await espera(70)
  }
  comprobar(r, 'L20: el punto se mueve con el LFO', alturas.size > 2, [...alturas].join())
  await foto('14.11-mano')
  await page.locator('[data-panel-play]').click()
  comprobar(r, 'L20: Parar', (await page.locator('[data-mano-sola][data-sonando]').count()) === 0)
  // S15: arrastrar la copia.
  await irAlPaso(3)
  await page.locator('[data-panel-play]').click()
  comprobar(r, 'S15: empieza en eco', await oida('Eco'))
  await arrastrar('[data-dibujo-modula]', [[0.8, 0.3], [0.52, 0.3]])
  comprobar(r, 'S15: más cerca = chorus', await oida('Chorus'), await texto('ms'))
  await foto('14.11-copia-chorus')
  await arrastrar('[data-dibujo-modula]', [[0.52, 0.3], [0.2, 0.3]])
  comprobar(r, 'S15: pegada = flanger y listo', (await oida('Flanger')) && (await listo()), await texto('ms'))
  await foto('14.11-copia-flanger')
  // S3 del chorus.
  await irAlPaso(4)
  await page.locator('[data-panel-play]').click()
  await girarHasta('profundidad', 'ArrowUp', (x) => x >= 10)
  comprobar(r, 'chorus: casi quieto', await oida('Casi quieto'))
  await girarHasta('profundidad', 'ArrowUp', (x) => x >= 45)
  comprobar(r, 'chorus: ancho', await oida('Ancho'))
  await girarHasta('profundidad', 'ArrowUp', (x) => x >= 95)
  comprobar(r, 'chorus: mareado', await oida('Mareado'))
  // ¿Cuál es?: la respuesta trae su dibujo.
  await irAlPaso(6)
  await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: 'Flanger' }).click()
  await boton().click()
  await espera(400)
  comprobar(r, '¿Cuál es?: la respuesta enseña los huecos', (await page.locator('[data-curva-respuesta] [data-dibujo-modula="flanger"]').count()) === 1, await info())
  await foto('14.11-cual')
  // S7.
  await irAlPaso(7)
  await page.locator('[data-ab="original"]').click()
  await page.locator('[data-ab="tuyo"]').click()
  await boton().click()
  await espera(300)
  comprobar(r, 'iguala: «el original va más lento»', /más lento/.test(await info()), await info())
  await girarHasta('velocidad', 'ArrowDown', (x) => x <= 1)
  await boton().click()
  await espera(300)
  comprobar(r, 'iguala: «Era 1 Hz»', /Era 1/.test(await info()), await info())
  await boton().click()
  await espera(400)
  comprobar(r, 'iguala: la segunda ronda gira la Profundidad', /10 %/.test(await texto('profundidad')), await texto('profundidad'))
  // S16: muy pronto = oro; una subida = bien.
  await irAlPaso(9)
  comprobar(r, 'S16: sin oírlo no se comprueba', await boton().isDisabled())
  await page.locator('[data-panel-play]').click()
  await listo()
  await arrastrar('[data-lienzo-subida]', [[0.03, 0.92], [0.15, 0.9], [0.25, 0.18], [0.64, 0.16]])
  await boton().click()
  await espera(300)
  comprobar(r, 'S16: se abrió pronto = oro', /muy pronto/.test(await info()), await info())
  await foto('14.11-subida-oro')
  await arrastrar('[data-lienzo-subida]', [[0.03, 0.92], [0.35, 0.75], [0.52, 0.5], [0.645, 0.16]])
  await espera(300)
  await boton().click()
  await espera(300)
  comprobar(r, 'S16: una subida = bien', /subida/.test(await info()) && (await page.locator('[data-subida="bien"]').count()) === 1, await info())
  await foto('14.11-subida-bien')
  await irAlPaso(9)
  await page.locator('[data-panel-play]').click()
  await listo()
  await boton().click()
  await espera(250)
  await boton().click()
  await espera(300)
  comprobar(r, 'S16: dos fallos = rojo con la curva buena', (await page.locator('[data-subida="rojo"] [data-otra-curva]').count()) === 1)
  await foto('14.11-subida-rojo')
  // S17.
  await irAlPaso(13)
  await page.locator('[data-panel-play]').click()
  await listo()
  await boton().click()
  await espera(250)
  comprobar(r, 'S17: tarde = oro', /después del beat/.test(await info()), await info())
  await foto('14.11-transicion-oro')
  const p = await page.locator('[data-platillo]').boundingBox()
  const paso = (await page.locator('[data-transicion] svg').last().boundingBox()).width
  await page.mouse.move(p.x + 40, p.y + 30)
  await page.mouse.down()
  await page.mouse.move(p.x + 40 - (paso / 300) * 9 * 4, p.y + 30, { steps: 8 })
  await page.mouse.up()
  comprobar(r, 'S17: el platillo se arrastra al 1', (await page.locator('[data-transicion]').getAttribute('data-fin')) === '0', await page.locator('[data-transicion]').getAttribute('data-fin'))
  await page.locator('[data-corte="4"]').click()
  await boton().click()
  await espera(300)
  comprobar(r, 'S17: en el 1 y con corte = bien', /Cayó en el 1/.test(await info()), await info())
  await foto('14.11-transicion-bien')
  // Un sonido al revés, con su contorno.
  await irAlPaso(12)
  await page.locator('[data-boton-sonido-ver] button').first().click()
  await espera(400)
  comprobar(r, 'al revés: suena y se ve su contorno', (await page.locator('[data-boton-sonido-ver] [data-sonando]').count()) === 1 && (await page.locator('[data-contorno]').count()) === 3)

  // Entrenar › Espacio: nivel 7.
  const datosOido = { version: 1, dias: {}, mejorRacha: 0, modos: { espacio: { v: 2, nivel: 7, nivelMax: 7, ventana: [], ajustes: {} } } }
  const previas = Object.fromEntries(['14.7', '14.8'].map((id) => [id, { completada: true }]))
  await preparar({ lecciones: previas, retos: {} }, {}, datosOido)
  await page.goto(BASE + '#/oido/espacio')
  await page.reload()
  await espera(900)
  comprobar(r, 'nivel 7 cerrado sin la P2.11: empieza en el 6', /Nv\s*6/.test(await page.locator('body').textContent()))
  await preparar({ lecciones: { ...previas, '14.11': { completada: true } }, retos: {} }, { admin: true }, datosOido)
  await page.goto(BASE + '#/oido/espacio')
  await page.reload()
  await espera(900)
  await boton().click()
  let vistas = 0
  for (let k = 0; k < 5 && !vistas; k++) {
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    if (!buena) break
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, `nivel 7: acertar (${k + 1})`, /Correcto/.test(await info()), `${buena} ${await info()}`)
    if (buena === 'nada') await boton().click()
    else vistas = await page.locator('[data-curva-respuesta] [data-dibujo-modula]').count()
  }
  comprobar(r, 'nivel 7: la respuesta enseña lo que se mueve', vistas === 1)
  await foto('espacio-nivel-7')
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]()))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
