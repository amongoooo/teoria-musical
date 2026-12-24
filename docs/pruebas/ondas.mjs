// Prueba la P3.1 «Ondas y timbre» (propuesta aprobada: https://claude.ai/artifact/7SGCcR1hUhSCLAiAc7Y1sf) y la práctica Timbre, a
// 375 px en claro y oscuro:
//  - node: código P3.1, las 13 lecciones, catálogo, banco, los códigos de los pasos (L21, S18), código de tu camino, las
//    recetas, qué falla en una onda armada y el modo Timbre (3 niveles × 5 contextos);
//  - audio (Tone.Offline): los armónicos que suenan = los de la receta, todas con la misma energía, sin pasarse del techo;
//  - los 16 pasos sin errores ni scroll de lado; L21; S18 pintando (zonas, oro, bien y rojo); el ancho (S3 y S7); Timbre.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/ondas.mjs [carpeta-de-capturas]   (SOLO=audio,claro)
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
const { FORMAS_ONDA, brillo, cualOnda, fallaOnda, recetaDe, perillaAAncho, anchoAPerilla } = await import('../../src/theory/ondas.js')
const db = (x) => 20 * Math.log10(x + 1e-9)

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion, getModulo } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.1', codigoLeccion('13.1') === 'P3.1', codigoLeccion('13.1'))
  comprobar(r, 'Sound design: 13 lecciones', getModulo(13).lecciones.length === 13)
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 1.1 y 14.9', CATALOGO['13.1']?.requiere.join() === '1.1,14.9')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.1']?.length === 3)
  const { codigoPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.1')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L21 O2 L18 S18 L2 S18 O2 S3 S7 L2 L2 O8 L5 L1 X1', codigos)
  comprobar(r, 'puntúan S18 con meta y S7; explorar no', puedeFallar(pasos[6]) && puedeFallar(pasos[9]) && !puedeFallar(pasos[4]) && !puedeFallar(pasos[8]))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 13.1', ORDEN.includes('13.1') && VERSIONES.at(-1) === ORDEN.length)

  const receta = (forma) => recetaDe({ forma })
  comprobar(r, 'cada receta se reconoce', FORMAS_ONDA.every((f) => cualOnda(receta(f)) === f))
  const sinPares = receta('sierra').map((a, i) => (i % 2 ? 0 : a))
  comprobar(r, 'sierra sin pares = cuadrada', cualOnda(sinPares) === 'cuadrada' && fallaOnda(sinPares, 'cuadrada') === null)
  comprobar(r, 'la meta de cada ronda pasa', fallaOnda(receta('cuadrada'), 'cuadrada') === null && fallaOnda(receta('triangulo'), 'triangulo') === null)
  comprobar(r, 'lo que falla: pares, vacia, fuerte, seno, nota',
    [fallaOnda(receta('sierra'), 'cuadrada'), fallaOnda(receta('seno'), 'cuadrada'), fallaOnda(receta('cuadrada'), 'triangulo'), fallaOnda(receta('seno'), 'triangulo'), fallaOnda(Array(16).fill(0), 'cuadrada')].map((f) => f?.falla).join() === 'pares,vacia,fuerte,seno,nota')
  // Todo lo que una ronda puede decir tiene su aviso.
  const sinAviso = pasos[6].objetivo.rondas.flatMap((x) => (x.a === 'cuadrada' ? ['pares', 'vacia', 'chueca', 'nota'] : ['fuerte', 'seno', 'nota']).filter((f) => !x.avisos[f]))
  comprobar(r, 'cada falla tiene su aviso', sinAviso.length === 0, sinAviso.join())
  const zonas = pasos[4].objetivo.zonas
  comprobar(r, 'seno = redonda, sierra = brillante', brillo(receta('seno')) <= zonas[0].hasta && brillo(receta('sierra')) >= zonas[2].desde, `${brillo(receta('sierra'))}`)
  comprobar(r, 'ancho: ida y vuelta', [0.05, 0.1, 0.25, 0.5].every((x) => Math.abs(perillaAAncho(anchoAPerilla(x)) - x) < 1e-9))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 3 niveles, requiere 13.1', m.niveles === 3 && m.requiere === '13.1')
  const raros = []
  for (let n = 1; n <= 3; n++) {
    const salieron = new Set()
    for (let d = 1; d <= 5; d++)
      for (let k = 0; k < 40; k++) {
        const p = m.generar(n, { dificultad: d }, null, { items: {}, nuevos: [] })
        salieron.add(p.item)
        if (!m.opciones(n).some((o) => o.id === p.item) || !p.onda || !(p.sonido.notas?.length || p.sonido.groove?.length) || /undefined|NaN/.test(p.explicacion)) raros.push(`${n}/${d}`)
      }
    if (salieron.size !== m.opciones(n).length) raros.push(`nivel ${n}: ${[...salieron]}`)
  }
  comprobar(r, 'Timbre: todas las respuestas salen, con sonido y dibujo', raros.length === 0, raros.join())
  comprobar(r, 'Timbre: lo nuevo de cada nivel', [1, 2, 3].map((n) => m.elementosNuevos(n).length).join() === '2,2,2')
}

/** Suena un sonido con Tone.Offline en la página: { sr, d }. */
async function render(page, sonido, segundos = 1.6) {
  await page.goto(`${BASE}?${Math.random()}`)
  return page.evaluate(
    async ({ sonido, segundos }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe } = await import('/teoria-musical/src/audio/bateria.js')
      const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
      const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
      const buf = await Tone.Offline(() => {
        for (const e of eventosSonido(sonido)) {
          if (e.inst === 'onda') notaOndaEn(e.nota, 0.05 + e.t, e.duracion, e.velocidad, e.onda)
          else golpe(e.nota, 0.05 + e.t, e.velocidad)
        }
      }, segundos, 1)
      return { sr: buf.sampleRate, d: Array.from(buf.getChannelData(0)) }
    },
    { sonido, segundos },
  )
}

async function audio() {
  const r = (resultados.audio = {})
  const { notaOnda, lineaOnda, dosOndas } = await import('../../src/theory/ondas.js')
  const browser = await chromium.launch()
  const page = await browser.newPage()
  /** Amplitud del armónico k de 220 Hz en 1 s justo. */
  const parcial = ({ sr, d }, k) => {
    const [i0, N] = [Math.round(0.3 * sr), sr]
    let [re, im] = [0, 0]
    for (let i = 0; i < N; i++) {
      re += d[i0 + i] * Math.cos((2 * Math.PI * 220 * k * i) / sr)
      im += d[i0 + i] * Math.sin((2 * Math.PI * 220 * k * i) / sr)
    }
    return (2 * Math.hypot(re, im)) / N
  }
  const rms = ({ sr, d }) => {
    const s = d.slice(Math.round(0.3 * sr), Math.round(1.3 * sr))
    return Math.sqrt(s.reduce((x, y) => x + y * y, 0) / s.length)
  }
  const niveles = {}
  for (const v of [{ forma: 'seno' }, { forma: 'triangulo' }, { forma: 'cuadrada' }, { forma: 'sierra' }, { forma: 'pulso', ancho: 0.1 }, { forma: 'pulso', ancho: 0.25 }, { barras: [1, 0.2, 0.7, ...Array(13).fill(0.1)] }]) {
    const nombre = v.barras ? 'barras' : `${v.forma}${v.ancho ? ` ${v.ancho}` : ''}`
    const x = await render(page, notaOnda(v, { nota: 'A3', duracion: 1.4 }))
    niveles[nombre] = rms(x)
    const receta = recetaDe(v)
    const a = Array.from({ length: 12 }, (_, i) => parcial(x, i + 1))
    const tope = Math.max(...a)
    const peor = Math.max(...a.map((y, i) => Math.abs(y / tope - receta[i])))
    comprobar(r, `${nombre}: suenan los armónicos de su receta`, peor < 0.02, peor.toFixed(3))
  }
  const lista = Object.values(niveles).map(db)
  comprobar(r, 'todas con la misma energía (±0,5 dB)', Math.max(...lista) - Math.min(...lista) < 0.5, JSON.stringify(niveles))
  for (const f of ['blanco', 'rosa']) comprobar(r, `ruido ${f}: suena, y no más que las ondas`, rms(await render(page, notaOnda(f))) < niveles.seno && rms(await render(page, notaOnda(f))) > niveles.seno * 0.3)
  const picos = []
  for (const s of [lineaOnda('sierra', { beat: true }), lineaOnda({ forma: 'pulso', ancho: 0.12 }, { beat: true }), notaOnda('sierra', { nota: ['A3', 'C4', 'E4'] })]) picos.push((await render(page, s, 2.8)).d.reduce((m, x) => Math.max(m, Math.abs(x)), 0))
  comprobar(r, 'sin pasarse del techo', picos.every((p) => p < 0.98), picos.map((p) => p.toFixed(2)).join())
  const dos = await render(page, dosOndas([['A3', 'seno'], ['A3', 'sierra']]), 2.6)
  const medio = (a, b) => Math.max(...dos.d.slice(a * dos.sr, b * dos.sr).map(Math.abs))
  comprobar(r, 'dos seguidas: las dos suenan', medio(0.2, 0.9) > 0.1 && medio(1.5, 2.1) > 0.1)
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
    await preparar({ lecciones: { '13.1': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.1/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const play = () => page.locator('[data-panel-play]').click()
  const estado = () => page.locator('[data-armar]').getAttribute('data-armar')
  /** Pinta barras: [[barra (1–16), alto (0–1)], …] en un trazo. */
  const pintar = async (puntos) => {
    await page.locator('[data-barras]').evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(60)
    const c = await page.locator('[data-barras]').boundingBox()
    const en = ([k, h]) => [c.x + ((4 + (k - 0.5) * 18.25) / 300) * c.width, c.y + ((126 - h * 118) / 150) * c.height]
    await page.mouse.move(...en(puntos[0]))
    await page.mouse.down()
    for (const p of puntos.slice(1)) await page.mouse.move(...en(p), { steps: 5 })
    await page.mouse.up()
  }
  const girar = async (tecla, cumple) => {
    await page.locator('[data-perilla="ancho"] [role="slider"]').focus()
    for (let i = 0; i < 60; i++) {
      if (cumple(Number((await page.locator('[data-perilla="ancho"]').textContent()).match(/\d+/)[0]))) return
      await page.keyboard.press(tecla)
    }
  }

  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
    await foto(`13.1-paso-${String(n).padStart(2, '0')}`)
  }
  // Un botón suena y enseña su onda.
  await irAlPaso(5)
  comprobar(r, 'recetas: cuatro ondas con sus barras', (await page.locator('[data-boton-sonido-ver] [data-receta]').count()) === 4)
  await page.locator('[data-boton-sonido-ver] button').first().click()
  await espera(300)
  comprobar(r, 'recetas: suena', (await page.locator('[data-boton-sonido-ver] [data-sonando]').count()) === 1)
  // L21.
  await irAlPaso(1)
  const trazo = () => page.locator('[data-dibujo-onda] [data-trazo]').getAttribute('d')
  const antes = await trazo()
  await page.locator('[data-nota="A3"]').click()
  await espera(250)
  const aguda = await trazo()
  comprobar(r, 'L21: otra nota = otro dibujo, y suena sola', aguda !== antes && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1)
  await page.locator('[data-forma="sierra"]').click()
  await espera(250)
  comprobar(r, 'L21: otra forma, la misma nota', (await page.locator('[data-nota-o-forma]').getAttribute('data-nota-o-forma')) === 'A3-sierra' && (await trazo()) !== aguda)
  await foto('13.1-nota-o-forma')
  await play()
  comprobar(r, 'L21: Parar', (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 0)
  // Pasar de paso calla el tono.
  await play()
  await boton().click()
  await espera(500)
  comprobar(r, 'al pasar de paso, se calla', (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 0)
  // S18 explorar.
  await irAlPaso(4)
  await play()
  comprobar(r, 'S18: la nota sola = Redonda', await oida('Redonda'))
  await pintar([[2, 0.7], [4, 0.3]])
  comprobar(r, 'S18: pocas barras = Con cuerpo', await oida('Con cuerpo'), await page.locator('[data-barras]').getAttribute('data-barras'))
  await pintar([[2, 0.9], [16, 0.7]])
  comprobar(r, 'S18: todas = Brillante, y listo', (await oida('Brillante')) && (await listo()))
  await foto('13.1-arma')
  // S18 con meta: oro, bien.
  await irAlPaso(6)
  comprobar(r, 'S18 meta: sin oírla no se comprueba', await boton().isDisabled())
  await page.locator('[data-oir-meta]').click()
  await espera(300)
  comprobar(r, 'S18 meta: «La meta» suena', (await page.locator('[data-oir-meta][aria-pressed="true"]').count()) === 1)
  await play()
  await listo()
  for (const k of [2, 4, 6]) await pintar([[k, 0.4], [k + 2, 0]])
  const b = (await page.locator('[data-barras]').getAttribute('data-barras')).split(',').map(Number)
  comprobar(r, 'S18 meta: cada trazo mueve una sola barra', b[1] === 0 && b[2] > 50 && b[3] === 0 && b[4] > 40, b.join())
  await boton().click()
  await espera(300)
  comprobar(r, 'S18 meta: quedan pares = oro', /pares/.test(await info()) && (await estado()) === 'aviso-pares', await info())
  await foto('13.1-meta-oro')
  for (const k of [8, 10, 12, 14, 16]) await pintar([[k, 0]])
  await boton().click()
  await espera(300)
  comprobar(r, 'S18 meta: sin pares = cuadrada', (await estado()) === 'bien' && /cuadrada/.test(await info()), await info())
  await foto('13.1-meta-bien')
  await boton().click()
  await espera(500)
  comprobar(r, 'ronda 2: empieza en cuadrada', (await page.locator('[data-armar]').getAttribute('data-ronda')) === '1' && (await page.locator('[data-que-suena]').textContent()).includes('Cuadrada'))
  await play()
  await listo()
  await boton().click()
  await espera(250)
  comprobar(r, 'ronda 2: igual de fuertes = oro', /siguen fuertes/.test(await info()), await info())
  await pintar([[2, 0.36], [6, 0.18], [16, 0.03]])
  const t = (await page.locator('[data-barras]').getAttribute('data-barras')).split(',').map(Number)
  comprobar(r, 'ronda 2: las pares no se pintan', t.every((x, i) => i % 2 === 0 || x === 0), t.join())
  await boton().click()
  await espera(300)
  comprobar(r, 'ronda 2: de un trazo = triángulo', (await estado()) === 'bien', `${await info()} ${t.join()}`)
  // Dos fallos = rojo.
  await irAlPaso(6)
  await play()
  await listo()
  await boton().click()
  await espera(250)
  await boton().click()
  await espera(300)
  comprobar(r, 'S18 meta: dos fallos = rojo con la receta buena', (await estado()) === 'rojo' && (await page.locator('[data-que-suena]').textContent()).includes('Cuadrada'))
  await foto('13.1-meta-rojo')
  // ¿Qué onda es?: la respuesta trae su dibujo.
  await irAlPaso(7)
  await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: 'Sierra' }).click()
  await boton().click()
  await espera(400)
  comprobar(r, '¿Qué onda es?: la respuesta enseña la onda y su receta', (await page.locator('[data-curva-respuesta] [data-dibujo-onda="sierra"] [data-receta]').count()) === 1)
  await foto('13.1-que-onda')
  // El ancho.
  await irAlPaso(8)
  await play()
  comprobar(r, 'ancho: 50 % = Hueca', await oida('Hueca'))
  await girar('ArrowDown', (x) => x <= 25)
  comprobar(r, 'ancho: 25 % = Nasal', await oida('Nasal'))
  await girar('ArrowDown', (x) => x <= 9)
  comprobar(r, 'ancho: 10 % = Finita, y listo', (await oida('Finita')) && (await listo()))
  await foto('13.1-ancho')
  await irAlPaso(9)
  await page.locator('[data-ab="original"]').click()
  await espera(800)
  comprobar(r, 'S7: hay que oír los dos', await boton().isDisabled())
  await page.locator('[data-ab="tuyo"]').click()
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'S7: «el original es más delgado»', /más delgado/.test(await info()), await info())
  await girar('ArrowDown', (x) => x <= 25)
  await boton().click()
  await espera(300)
  comprobar(r, 'S7: ¡Igual!', /Igual.*25/.test(await info()), await info())
  await boton().click()
  await espera(400)
  await page.locator('[data-ab="original"]').click()
  await espera(800)
  await page.locator('[data-ab="tuyo"]').click()
  await listo()
  await girar('ArrowDown', (x) => x <= 5)
  await boton().click()
  await espera(300)
  comprobar(r, 'S7: «te pasaste: más hueco»', /más hueco/.test(await info()), await info())
  await boton().click()
  await espera(300)
  comprobar(r, 'S7: dos fallos = rojo en 10 %', /Era 10/.test(await info()) && (await page.locator('[data-igualar="rojo"]').count()) === 1, await info())

  // Entrenar › Timbre.
  await preparar({ lecciones: {}, retos: {} })
  await page.goto(BASE + '#/entrenar')
  await page.reload()
  await espera(700)
  comprobar(r, 'Entrenar: Timbre sale, cerrado sin la P3.1', /Timbre/.test(await page.locator('body').textContent()) && /P3\.1/.test(await page.locator('body').textContent()))
  await foto('entrenar')
  await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 3, nivelMax: 3, ventana: [], ajustes: {} } } })
  await page.goto(BASE + '#/oido/timbre')
  await page.reload()
  await espera(900)
  await foto('timbre-arranque')
  await boton().click()
  const pista = page.locator('[data-opcion][data-pista]')
  await pista.waitFor({ timeout: 15000 }).catch(() => null)
  const buena = await pista.getAttribute('data-opcion').catch(() => null)
  await page.locator(`[data-opcion="${buena}"]`).click()
  await espera(500)
  comprobar(r, 'Timbre: acertar enseña la onda', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-onda]').count()) === 1, `${buena} ${await info()}`)
  await foto('timbre-respuesta')
  await page.goto(BASE + '#/modulo/13')
  await espera(900)
  await foto('modulo-13')
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]()))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
