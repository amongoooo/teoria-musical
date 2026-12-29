// Prueba la P5.5 «Proyecto final» (propuesta aprobada: https://claude.ai/artifact/TP8ZcXXjx9aMAKFAGncHzb) y el nivel 9 de Forma, a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco; las canciones y lo que les pasa, S68 (qué vale y qué no), S69, el orden de los arreglos, el nivel 9;
//  - `audio`: en vivo, la canción empieza donde se pide, cambia en su parte y se corta donde debe;
//  - los pasos y el proyecto sin errores ni scroll de lado; S68 y S69 en todos sus usos, las cinco sesiones y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/proyecto.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const C = await import('../../src/theory/proyecto.js')
const { SR, muestrasDe } = await import('../../src/theory/cortes.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('10.5')
const [HOJA, NOTAS, ORDEN_PASO, TUYA, RETO] = [2, 5, 6, 11, 13]
const rondas = pasos[NOTAS].objetivo.rondas

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P5.5', codigoLeccion('10.5') === 'P5.5', codigoLeccion('10.5'))
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['10.5']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', /^L5 O8 S69 L1 L2 S68 S50 O\d O\d O8 L5 S69 L\d X1$/.test(codigos), codigos)
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '1,5,6,7,8,9', puntuan)
  comprobar(r, 'ordenar se llama En orden', etiquetaPaso(pasos[ORDEN_PASO], 6).ejercicio === 'En orden')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 10.5 en su lugar', ORDEN.indexOf('10.5') === 116 && VERSIONES.at(-1) === ORDEN.length)

  // S68: la respuesta vale en cada ronda; sin ella, cada error dice lo suyo.
  for (const [i, x] of rondas.entries()) {
    const sol = C.notasDe(x)
    comprobar(r, `notas ${i + 1}: la respuesta vale`, !C.fallaNotas(x, sol))
    comprobar(r, `notas ${i + 1}: una causa que no es, en oro`, /no fue eso/.test(C.fallaNotas(x, sol.map((n, j) => (j ? n : { ...n, causa: x.fallas.some((f) => f.causa === 'estorba') ? 'termina' : 'estorba' }))).texto))
    comprobar(r, `notas ${i + 1}: el momento que no es, en oro`, /otro momento/.test(C.fallaNotas(x, sol.map((n, j) => (j ? n : { ...n, s: 1 }))).texto))
    comprobar(r, `notas ${i + 1}: la sana no tiene lo mismo`, x.sana.partes.map((p) => p[1]).join() !== x.cancion.partes.map((p) => p[1]).join())
  }
  const dos = rondas[2]
  comprobar(r, 'dos notas iguales: falta otra cosa', /Falta otra/.test(C.fallaNotas(dos, [{ s: 10, causa: 'crece' }, { s: 19, causa: 'crece' }]).texto))
  comprobar(r, 'vale en cualquiera de los dos coros, y en desorden', !C.fallaNotas(dos, [{ s: C.duraCancion(dos.cancion), causa: 'termina' }, { s: 19, causa: 'crece' }]))
  comprobar(r, 'el coro de la arreglada llega a los nueve segundos', Math.round(C.tramoDe(C.SANA, 2)[0]) === 9)

  // El orden: solo uno de los 24 está bien, y cada otro trae su pista.
  const perm = (l) => (l.length ? l.flatMap((x) => perm(l.filter((y) => y !== x)).map((z) => [x, ...z])) : [[]])
  const bien = perm(Object.keys(C.ARREGLOS)).filter((o) => !C.fallaArreglos(o))
  comprobar(r, 'orden: solo uno está bien', bien.length === 1 && bien[0].join() === 'forma,quien,mezcla,master', bien.join(' | '))

  // Lo que suena: sin picos, y cada problema de verdad está ahí.
  const nivel = (c, i, opciones) => {
    const d = muestrasDe(C.oir(c, opciones).bufer)
    const [a, b] = C.tramoDe(c, i).map((s) => Math.floor(s * SR))
    let e = 0
    for (let j = a; j < b; j++) e += d[j] ** 2
    return 10 * Math.log10(e / (b - a))
  }
  const pico = (s) => muestrasDe(s.bufer).reduce((m, x) => Math.max(m, Math.abs(x)), 0)
  const sonidos = pasos.flatMap((p) => [...(p.lados ?? []).map((l) => l.sonido), ...(p.fichas?.filas ?? []).map((f) => f.sonido), ...(p.rondas ?? []).flatMap((x) => x.sonidos ?? [])]).filter(Boolean)
  comprobar(r, `los ${sonidos.length} sonidos, sin tronar`, sonidos.length === 12 && sonidos.every((s) => pico(s) < 1.2), sonidos.map((s) => pico(s).toFixed(2)).join())
  const sube = (c, v) => nivel(c, v + 1) - nivel(c, v)
  comprobar(r, 'el coro que no crece queda igual que su verso', Math.abs(sube(dos.cancion, 1)) < 0.4 && C.arma('LKVC').partes[1][1].length === 5, sube(dos.cancion, 1))
  const [ayer, hoy] = pasos[7].rondas[0].sonidos.map((s) => muestrasDe(s.bufer)).map((d) => Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length))
  comprobar(r, 'ayer y hoy, igual de fuertes', Math.abs(20 * Math.log10(ayer / hoy)) < 0.1)
  const cola = (c) => {
    const d = muestrasDe(C.oir(c).bufer)
    const a = Math.floor((C.duraCancion(c) - 0.3) * SR)
    return d.slice(a, a + 4410).reduce((m, x) => Math.max(m, Math.abs(x)), 0)
  }
  comprobar(r, 'la que termina se apaga; la que no, se corta en pleno coro', cola(C.SANA) < 0.02 && cola(dos.cancion) > 0.1, `${cola(C.SANA)} ${cola(dos.cancion)}`)

  // S69: las 16 hojas.
  const hojas = Array.from({ length: 16 }, (_, k) => ({ forma: k & 1, verso: (k >> 1) & 1, voz: (k >> 2) & 1, fin: (k >> 3) & 1 }))
  comprobar(r, 'las 16 hojas suenan distinto y duran lo mismo', new Set(hojas.map((h) => JSON.stringify(C.cancionDe(h)))).size === 16 && new Set(hojas.map((h) => C.duraCancion(C.cancionDe(h)))).size === 1)
  comprobar(r, 'la hoja dice cuándo llega', /9 segundos/.test(C.diceHoja(hojas[0])) && /13 segundos.*se fueron/.test(C.diceHoja(hojas[15])), C.diceHoja(hojas[15]))
  const F = await import('../../src/theory/forma.js')
  comprobar(r, 'el mapa de partida ya llega a dos minutos', !F.fallaMapa('tuya', pasos[TUYA].objetivo.desde))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('forma')
  comprobar(r, 'Forma 9: lo abre la P5.5', m.niveles === 9 && m.requiereNivel[9] === '10.5')
  for (let dif = 1; dif <= 5; dif++) {
    const salieron = new Set()
    let mal = 0
    for (let k = 0; k < 60; k++) {
      const p = m.generar(9, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const { cancion, marca } = p.mezcla.cancion
      const sonidosDe = new Set(m.opciones(9).map((o) => JSON.stringify(p.sonidoDe(o.id))))
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.mezcla)) || sonidosDe.size !== 4 || marca.some((i) => !cancion.partes[i]) || C.duraCancion(cancion) > 32) mal++
    }
    comprobar(r, `Forma 9, contraste ${dif}: las cuatro, distintas y cortas`, !mal && salieron.size === 4, mal)
  }
}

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
    const { tocarCancion } = await import('/teoria-musical/src/audio/cancion.js')
    const P = await import('/teoria-musical/src/theory/proyecto.js')
    const lee = Tone.getContext().createAnalyser()
    lee.fftSize = 16384
    Tone.connect(Tone.getDestination().output, lee)
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    const nivel = () => {
      const x = new Float32Array(16384)
      lee.getFloatTimeDomainData(x)
      return Math.sqrt(x.reduce((s, y) => s + y * y, 0) / x.length)
    }
    P.SANA.partes.flatMap(P.pistasDe).forEach(P.pistaCancion)
    const o = {}
    let fin = null
    // Del verso al coro.
    const s = tocarCancion(P.SANA, { desde: P.tramoDe(P.SANA, 2)[0] - 1.2, alParar: (x, acabo) => (fin = [x, acabo]) })
    await espera(900)
    o.antes = s.segundo()
    o.verso = nivel()
    await espera(1500)
    o.despues = s.segundo()
    s.parar()
    o.pausa = fin
    await espera(700)
    o.callado = nivel()
    // Hasta el final, cortada.
    fin = null
    const c = P.arma('VC', 0.62)
    tocarCancion(c, { desde: P.duraCancion(c) - 1, alParar: (x, acabo) => (fin = [x, acabo]) })
    await espera(2100)
    o.final = nivel()
    o.acabo = fin
    o.dura = P.duraCancion(c)
    return o
  })
  comprobar(r, 'empieza donde se pide y avanza a su paso', Math.abs(m.antes - 8.5) < 0.4 && Math.abs(m.despues - m.antes - 1.5) < 0.3, JSON.stringify(m))
  comprobar(r, 'suena; en pausa calla y guarda el lugar', m.verso > 0.005 && m.callado < 1e-3 && Math.abs(m.pausa[0] - m.despues) < 0.1 && !m.pausa[1], JSON.stringify(m))
  comprobar(r, 'al cortarse, calla y avisa que acabó', m.final < 1e-3 && m.acabo?.[1] && m.acabo[0] === m.dura, JSON.stringify(m))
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
  const preparar = async (progreso, { opciones = {}, oido = null, forma = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido, forma]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
        if (forma) localStorage.setItem('teoria-musical:forma:v1', JSON.stringify(forma))
      },
      [tema, progreso, opciones, oido, forma],
    )
  }
  const irAlPaso = async (n, resto) => {
    await preparar({ lecciones: { '10.5': { paso: n } }, retos: {} }, resto)
    await page.goto(BASE + '#/leccion/10.5/guiada')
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
  const estado = (que) => page.locator(`[data-${que}]`).first().getAttribute(`data-${que}`)
  const suena = async () => (await page.locator('[data-panel-play]').first().getAttribute('aria-pressed')) === 'true'
  /** Pone la línea en el segundo s de una canción que dura `dura`. */
  const alSegundo = async (s, dura) => {
    const c = await page.locator('[data-cinta]').boundingBox()
    await page.mouse.click(c.x + (c.width * s) / dura, c.y + c.height / 2)
    await espera(80)
  }
  const nota = async (s, dura, causa) => {
    await alSegundo(s, dura)
    await page.locator('[data-aqui]').click()
    if (causa) await page.locator(`[data-causa="${causa}"]`).click()
  }
  const D = rondas.map((x) => C.duraCancion(x.cancion))
  if (parte === 1) {
    for (let n = 0; n < pasos.length; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`10.5-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(NOTAS)
    comprobar(r, 'notas: primero se marca', (await boton().isDisabled()) && (await page.locator('[data-causa="crece"]').isDisabled()))
    await page.locator('[data-panel-play]').click()
    await espera(1500)
    await page.locator('[data-aqui]').click()
    const s1 = await page.locator('[data-nota="0"]').getAttribute('aria-label')
    comprobar(r, 'notas: «Aquí» marca lo que suena, sin parar', (await suena()) && /en 0:0[12]/.test(s1), s1)
    await page.locator('[data-panel-play]').click()
    comprobar(r, 'notas: falta decir qué pasó', await boton().isDisabled())
    await page.locator('[data-causa="tarda"]').click()
    await foto('10.5-notas-una')
    await apretar()
    comprobar(r, 'notas: en oro, otro momento', (await estado('notas-paso')) === 'aviso' && /otro momento/.test(await info()), await info())
    await foto('10.5-notas-oro')
    await nota(16, D[0])
    await apretar()
    comprobar(r, 'notas: bien, y aparecen las partes', (await estado('notas-paso')) === 'bien' && (await page.locator('[data-cinta]').textContent()).includes('Verso'), await info())
    await foto('10.5-notas-bien')
    await page.locator('[data-ab="arreglada"]').click()
    await espera(400)
    comprobar(r, 'notas: la arreglada suena, con sus partes', (await suena()) && (await estado('cinta')) === 'IVCVCPCF')
    await apretar()
    await nota(3, D[1], 'crece')
    await apretar()
    await apretar()
    comprobar(r, 'notas: al segundo error, dónde y qué', (await estado('notas-paso')) === 'rojo' && /0:16.*estorba/.test(await page.locator('[data-nota="0"]').getAttribute('aria-label')), await info())
    await foto('10.5-notas-rojo')
    await apretar()
    await nota(D[2] - 0.2, D[2], 'termina')
    comprobar(r, 'notas: con dos, avisa que hay otra', await boton().isDisabled())
    await foto('10.5-notas-dos')
    await nota(19, D[2], 'crece')
    await apretar()
    comprobar(r, 'notas: las dos, en desorden', (await estado('notas-paso')) === 'bien', await info())
    await foto('10.5-notas-dos-bien')
  } else if (parte === 3) {
    await irAlPaso(HOJA)
    comprobar(r, 'hoja: primero se mueve algo', await boton().isDisabled())
    await page.locator('[data-ab="forma-1"]').click()
    await espera(500)
    comprobar(r, 'hoja: suena y dice cuándo llega el coro', (await suena()) && /13 segundos/.test(await page.locator('[data-dice]').textContent()) && (await estado('cinta')) === 'IVVCVPCF')
    for (const id of ['verso-1', 'voz-1', 'fin-1']) await page.locator(`[data-ab="${id}"]`).click()
    await espera(300)
    comprobar(r, 'hoja: el final suena desde el último coro', Number(await page.locator('[data-cinta]').getAttribute('aria-valuenow')) >= 26)
    comprobar(r, 'hoja: con las cuatro, lista', await listo())
    await foto('10.5-hoja-lista')
    await page.locator('[data-otra-frase]').click()
    comprobar(r, 'hoja: otra frase', /luz prendida/.test(await page.locator('[data-frase]').textContent()))

    await irAlPaso(ORDEN_PASO)
    const cajas = async () => page.locator('[data-pieza]').evaluateAll((l) => l.map((x) => ({ id: x.dataset.pieza, ...x.getBoundingClientRect().toJSON() })))
    const llevar = async (id, j) => {
      const l = await cajas()
      const p = l.find((x) => x.id === id)
      const x0 = Math.min(...l.map((x) => x.x))
      await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2)
      await page.mouse.down()
      await page.mouse.move(x0 + p.width * (j + 0.5), p.y + p.height / 2, { steps: 6 })
      await page.mouse.up()
      await espera(350)
    }
    await llevar('forma', 0)
    await apretar()
    comprobar(r, 'orden: en oro, su pista', (await estado('lanzar')) === 'aviso' && /mezcla ya terminada/.test(await info()), await info())
    await foto('10.5-orden-oro')
    await llevar('master', 3)
    await llevar('quien', 1)
    await apretar()
    comprobar(r, 'orden: bien', (await estado('lanzar')) === 'bien', await info())

    await irAlPaso(RETO)
    for (const i of [0, 1, 2, 3]) await page.locator(`[data-sesion="${i}"]`).click()
    const reto = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:progreso:v1')).retos['10.5'])
    comprobar(r, 'proyecto: cuatro de cinco, todavía no', (await estado('sesiones')) === '4' && !(await reto()).hecho)
    await foto('10.5-proyecto')
    await page.locator('[data-sesion="4"]').click()
    comprobar(r, 'proyecto: con las cinco, hecho', (await reto()).hecho === true)
    await page.locator('[data-sesion="2"]').click()
    await page.reload()
    await espera(700)
    comprobar(r, 'proyecto: se guarda, y desmarcar una lo reabre', (await estado('sesiones')) === '4' && !(await reto()).hecho && (await page.locator('[data-sesion="2"]').getAttribute('aria-pressed')) === 'false')
  } else if (parte === 4) {
    await irAlPaso(TUYA)
    comprobar(r, 'tu hoja: pide tu frase', await boton().isDisabled())
    await page.locator('[data-tu-frase]').fill('Bailo para no llamarte')
    comprobar(r, 'tu hoja: y tu mapa', (await boton().isDisabled()) && (await page.locator('[data-lista="true"]').count()) === 0)
    await foto('10.5-tu-hoja-vacia')
    await page.locator('[data-pieza-hoja="mapa"]').click()
    await espera(700)
    await foto('10.5-tu-hoja-mapa')
    await page.locator('[data-editor] [data-listo]').click()
    await espera(600)
    comprobar(r, 'tu hoja: el mapa se hace ahí mismo', (await page.locator('[data-pieza-hoja="mapa"]').getAttribute('data-lista')) === 'true' && (await listo()), await info())
    for (const id of ['arco', 'capas', 'emocion']) {
      await page.locator(`[data-pieza-hoja="${id}"]`).click()
      await espera(700)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `tu hoja: ${id} se abre y cabe`, ancho <= 376 && (await page.locator(`[data-editor="${id}"]`).count()) === 1)
      await foto(`10.5-tu-hoja-${id}`)
      if (id === 'emocion') await page.locator('[data-tu-palabra]').fill('Aguante')
      if (id === 'capas') await page.locator('[data-casilla="1h"]').click()
      await page.locator('[data-editor] [data-listo]').click()
      await espera(600)
    }
    await page.reload()
    await espera(900)
    comprobar(r, 'tu hoja: se guarda', (await page.locator('[data-tu-frase]').inputValue()) === 'Bailo para no llamarte' && /Aguante/.test(await page.locator('[data-pieza-hoja="emocion"]').textContent()) && (await page.locator('[data-pieza-hoja="capas"]').getAttribute('data-lista')) === 'true')
    await foto('10.5-tu-hoja')
    await page.locator('[data-panel-play]').first().click()
    await espera(1200)
    comprobar(r, 'tu hoja: suena', (await suena()) && Number(await page.locator('[data-cinta]').getAttribute('aria-valuenow')) >= 0)
    comprobar(r, 'tu hoja: cambiar el mapa no se lleva tu frase', await page.evaluate(async () => {
      const F = await import('/teoria-musical/src/progress/forma.js')
      F.guardarMapa([['V', 1], ['C', 1]])
      return F.leerFrase() === 'Bailo para no llamarte' && F.leerEmocion()?.palabra === 'Aguante'
    }))

    await preparar({ lecciones: { '10.1': { completada: true }, '10.5': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { forma: { v: 2, nivel: 9, nivelMax: 9, ventana: [] } } } })
    await page.goto(BASE + '#/oido/forma')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('forma-9')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Forma 9: acertar enseña la canción', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-cancion-chica]').count()) === 1, `${buena} ${await info()}`)
    await foto('forma-9-respuesta')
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
