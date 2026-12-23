// Prueba la P2.5 «Compresión en la práctica» y el modo DINÁMICA de Oído (propuesta aprobada:
// https://claude.ai/artifact/KzGeMeVQ9heJj1Db4S7kUd), a 375 px en claro y oscuro:
//  - node: código P2.5, catálogo (requiere la P2.4), banco, 16 pasos, códigos, código de tu camino; el modo: 5 niveles,
//    ← 14.4, nivel 5 ← 14.5, rueda «Reducción», respuestas por nivel, sonidos (A/B con `alReves`, seco → comprimido), la
//    calibración cubre todo y la curva va en la respuesta;
//  - audio (Tone.Offline, en el servidor de desarrollo): el Mix del compresor con lo seco alineado (no se cancela);
//    lo comprimido del modo mide lo mismo que lo seco (±0,6 dB);
//  - los 16 pasos se ven, sin errores ni scroll de lado;
//  - paso 2: el compresor va SOLO en el canal de la caja; el ataque en la zona «Con pegada»;
//  - paso 9: iguala el Mix (S7) bien a la primera;
//  - Entrenar: Dinámica con candado hasta la P2.4; abierto, rueda «Reducción», A/B, la curva en la respuesta; el nivel 5
//    con candado hasta la P2.5.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/dinamica.mjs [carpeta-de-capturas]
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

// ——— Datos (node) ———
{
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.5', codigoLeccion('14.5') === 'P2.5', codigoLeccion('14.5'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: 14.5 de Producción, requiere la 14.4', CATALOGO['14.5']?.areas.join() === 'produccion' && CATALOGO['14.5'].requiere.join() === '14.4')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas de la 14.5', banco['14.5']?.length === 3)
  const leccion = getLeccion('14.5')
  comprobar(r, `lección: ${PASOS} pasos, el último un reto`, leccion.pasos.length === PASOS && leccion.pasos.at(-1).tipo === 'reto')
  const { codigoPaso } = await import('../../src/content/actividad.js')
  const codigos = leccion.pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos', codigos === 'L2 S3 S7 O2 L2 S4 L15 S3 S7 S4 O8 L15 O3 O2 L1 X1', codigos)
  const { ORDEN } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: 14.5 en su lugar (antes de la 14.6)', ORDEN.includes('14.5') && ORDEN.indexOf('14.5') === ORDEN.indexOf('14.6') - 1)

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('dinamica')
  comprobar(r, 'modo: 8 niveles (el 6 de la P2.6, el 7 de la P2.9, el 8 de la P2.10), ← 14.4, nivel 5 ← 14.5, rueda «Reducción»', m?.niveles === 8 && m.requiere === '14.4' && m.requiereNivel[5] === '14.5' && m.nombreDificultad === 'Reducción')
  const ids = [1, 2, 3, 4, 5].map((n) => m.opciones(n).map((o) => o.id).join(',')).join(' | ')
  comprobar(r, 'modo: respuestas por nivel', ids === 'a,b | poca,media,mucha | si,no | pegada,aplastado,bombea,pegamento | nada,fuerte,paralelo', ids)
  let raros = []
  for (let n = 1; n <= 5; n++)
    for (let d = 1; d <= 5; d++)
      for (let k = 0; k < 6; k++) {
        const p = m.generar(n, { dificultad: d }, null, { items: {}, nuevos: [] })
        const s = p.sonido
        const comp = s.efectos?.[0]
        if (!s.groove || !p.explicacion || !m.opciones(n).some((o) => o.id === p.item)) raros.push(`${n}/${d} sin sonido`)
        if (comp && (comp.salida === undefined || comp.umbral > 0)) raros.push(`${n}/${d} compresor raro`)
        if (n === 1 && !(s.cambio > 2 && Boolean(s.alReves) === (p.item === 'a'))) raros.push(`1/${d} A/B`)
        if (n === 3 && Boolean(comp) !== (p.item === 'si')) raros.push(`3/${d} sí/no`)
        if ((n === 2 || n === 4) && !(comp && s.cambio > 2)) raros.push(`${n}/${d} seco → comprimido`)
        if (n === 5 && Boolean(comp) !== (p.item !== 'nada')) raros.push(`5/${d} nada`)
        if (n === 5 && p.item === 'paralelo' && !(comp.mezcla > 0 && comp.mezcla < 1)) raros.push(`5/${d} paralelo sin Mix`)
        if (comp && !p.compresor) raros.push(`${n}/${d} sin curva`)
      }
  comprobar(r, 'modo: cada nivel y dificultad suena como debe', raros.length === 0, [...new Set(raros)].join(', '))
  const { ajustesPosibles, claveCalibracion } = await import('../../src/theory/oidoDinamica.js')
  const { CALIBRACION } = await import('../../src/theory/dinamicaCalibrada.js')
  const faltan = ajustesPosibles().filter((a) => CALIBRACION.salida[claveCalibracion(a.tipo, a.dif, a.fuente)] === undefined)
  comprobar(r, 'calibración: todos los compresores tienen su salida', faltan.length === 0, faltan.map((a) => claveCalibracion(a.tipo, a.dif, a.fuente)).join(' '))
  comprobar(r, 'calibración: picos de las fuentes bajo el techo', Object.values(CALIBRACION.pico).every((p) => p < -1), JSON.stringify(CALIBRACION.pico))
}

// ——— Audio (Tone.Offline en el servidor de desarrollo; una página por render) ———
{
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const render = async (fn, args) => {
    await page.goto(BASE)
    return page.evaluate(fn, args)
  }
  // El Mix: con un compresor que no comprime, 50 % seco + 50 % «comprimido» = lo mismo que entra. Sin alinear lo seco,
  // un tono de 1083 Hz (6,5 ciclos en 6 ms) se cancelaría.
  const mix = await render(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    const { ponerCadena } = await import('/teoria-musical/src/audio/efectos.js')
    const buf = await Tone.Offline(() => {
      ponerCadena([{ tipo: 'compresor', umbral: 0, ratio: 1, ataque: 0.003, release: 0.1, rodilla: 0, salida: 0, mezcla: 0.5 }]).conEfecto(true)
      new Tone.Oscillator(1083.33, 'sine').toDestination().start(0)
    }, 0.5)
    const d = buf.getChannelData(0)
    let s = 0
    for (let i = 12000; i < d.length; i++) s += d[i] * d[i]
    return 20 * Math.log10(Math.sqrt(s / (d.length - 12000)) / Math.SQRT1_2)
  })
  comprobar(r, 'Mix 50 %: lo seco alineado, no se cancela (±0,5 dB)', Math.abs(mix) < 0.5, `${mix.toFixed(2)} dB`)

  const nivel = async (fuente, efectos) =>
    render(
      async ({ fuente, efectos }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
        const { ponerCadena } = await import('/teoria-musical/src/audio/efectos.js')
        const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
        const { loopDinamica, COMPAS_S } = await import('/teoria-musical/src/theory/dinamica.js')
        const buf = await Tone.Offline(() => {
          if (efectos) ponerCadena(efectos).conEfecto(true)
          const lead = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 3, spread: 16 }, envelope: { attack: 0.012, decay: 0.2, sustain: 0.65, release: 0.18 } }).connect(new Tone.Filter(5000, 'lowpass').toDestination())
          lead.volume.value = -17
          for (const e of eventosSonido(loopDinamica(fuente, { vueltas: 2 }))) {
            const t = 0.05 + e.t
            if (e.inst === '808') nota808(e.nota, t, e.duracion, e.velocidad, e)
            else if (e.inst === 'melodia') lead.triggerAttackRelease(e.nota, e.duracion, t, e.velocidad)
            else golpe(e.nota, t, e.velocidad)
          }
        }, 0.05 + 2 * COMPAS_S + 0.3)
        const d = buf.getChannelData(0)
        let s = 0
        let n = 0
        for (let i = Math.floor((0.05 + COMPAS_S) * buf.sampleRate); i < d.length; i++, n++) s += d[i] * d[i]
        return 20 * Math.log10(Math.sqrt(s / n))
      },
      { fuente, efectos },
    )
  await import('../../src/theory/oido.js')
  const { ajustesDinamica } = await import('../../src/theory/oidoDinamica.js')
  const { compresor } = await import('../../src/theory/dinamica.js')
  const secos = {}
  for (const [tipo, dif, fuente] of [
    ['normal', 1, 'bateria'],
    ['mucha', 2, 'bateria'],
    ['paralelo', 2, 'beat'],
    ['bombea', 4, 'entero'],
  ]) {
    secos[fuente] ??= await nivel(fuente, null)
    const { reduccion, ...v } = ajustesDinamica(tipo, dif, fuente)
    const con = await nivel(fuente, [compresor(v)])
    comprobar(r, `mismo volumen: ${fuente}|${tipo}|${dif} (±0,6 dB)`, Math.abs(con - secos[fuente]) <= 0.6, `${con.toFixed(2)} contra ${secos[fuente].toFixed(2)}`)
  }
  await browser.close()
}

for (const tema of ['claro', 'oscuro']) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: carpeta ? 2 : 1, hasTouch: true })
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))

  const preparar = async (progreso = { lecciones: {}, retos: {} }, opciones = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
      },
      [tema, progreso, opciones],
    )
  }
  const irAlPaso = async (n) => {
    await preparar({ lecciones: { '14.5': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.5/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent().catch(() => '')
  const perilla = (id) => page.locator(`[data-perilla="${id}"] [role="slider"]`)
  const girar = async (id, tecla, veces) => {
    await perilla(id).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).count()

  // ——— Los 16 pasos ———
  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    comprobar(r, `paso ${n} se ve`, !!titulo, titulo)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} sin scroll de lado`, ancho <= 376, String(ancho))
    await foto(`14.5-paso-${String(n).padStart(2, '0')}`)
  }

  // ——— Paso 2: la caja con pegada, en su canal ———
  await irAlPaso(1)
  await page.locator('[data-panel-play]').click()
  await espera(500)
  const donde = await page.evaluate(async () => {
    const { cadenaActual } = await import('/teoria-musical/src/audio/efectos.js')
    return { caja: Boolean(cadenaActual('caja')), general: Boolean(cadenaActual('')) }
  })
  comprobar(r, 'caja: el compresor solo en el canal de la caja', donde.caja && !donde.general, JSON.stringify(donde))
  // De 0,5 ms a ~20 ms: aPerilla(0.02) ≈ 0,62 → 62 pasos de 1 %.
  await girar('ataque', 'ArrowUp', 62)
  await espera(1500)
  comprobar(r, 'caja: «Con pegada» en verde', (await oida('Con pegada')) === 1, await page.locator('[data-perilla="ataque"]').textContent())
  await foto('14.5-caja')

  // ——— Paso 9: iguala el Mix ———
  await irAlPaso(8)
  await page.locator('[data-panel-play]').click()
  await espera(300)
  await page.locator('[data-ab="original"]').click()
  await espera(500)
  await page.locator('[data-ab="tuyo"]').click()
  await girar('mezcla', 'ArrowDown', 75) // de 100 % a 25 %
  await boton().click()
  await espera(400)
  comprobar(r, 'mix: igualado a la primera', /Igual/.test(await info()) && (await page.locator('[data-igualar="bien"]').count()) === 1, await info())
  await foto('14.5-mix')

  // ——— Entrenar › Oído: Dinámica ———
  await preparar()
  await page.goto(BASE + '#/practicar')
  await page.reload()
  await espera(900)
  comprobar(r, 'entrenar: Dinámica con candado', (await page.locator('[data-modo-practica="dinamica"][data-bloqueado]').count()) === 1)
  await page.goto(BASE + '#/oido')
  await espera(900)
  const bloq = page.locator('[data-ejercicio="dinamica"][data-bloqueado]')
  comprobar(r, 'oído: Dinámica con candado «Termina la P2.4»', (await bloq.count()) === 1 && /Termina la P2\.4/.test(await bloq.textContent()))
  await preparar({ lecciones: { '14.4': { completada: true } }, retos: {} }, { admin: true })
  await page.goto(BASE + '#/practicar')
  await page.reload()
  await espera(900)
  comprobar(r, 'entrenar: Dinámica abierto', (await page.locator('[data-modo-practica="dinamica"]:not([data-bloqueado])').count()) === 1)
  await foto('14.5-entrenar')
  await page.goto(BASE + '#/oido/dinamica')
  await espera(1000)
  await page.locator('text=Configurar').first().click()
  await espera(600)
  comprobar(r, 'arranque: rueda «Reducción»', (await page.locator('#dificultad').textContent()) === 'Reducción')
  await boton().click()
  await page.waitForSelector('[data-opcion]')
  const ids = await page.locator('[data-opcion]').evaluateAll((es) => es.map((e) => e.dataset.opcion).join())
  comprobar(r, 'nivel 1: A y B', ids === 'a,b', ids)
  comprobar(r, 'nivel 1: la pregunta', /¿Cuál tiene compresión\?/.test(await page.locator('h1').first().textContent()))
  await page.waitForSelector('[data-opcion][data-pista]', { timeout: 15000 }).catch(() => null)
  const buena = await page.locator('[data-opcion][data-pista]').getAttribute('data-opcion').catch(() => null)
  comprobar(r, 'pista del administrador', !!buena)
  await foto('14.5-dinamica')
  if (buena) await page.locator(`[data-opcion="${buena}"]`).click()
  await espera(800)
  comprobar(r, 'responder: bien, explica y enseña la curva', /tenía el compresor/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-curva-compresor]').count()) === 1, await info())
  await foto('14.5-dinamica-bien')

  // El nivel 5, con candado hasta la P2.5 (sin modo administrador), aunque ya se hubiera alcanzado.
  await preparar({ lecciones: { '14.4': { completada: true } }, retos: {} })
  await page.evaluate(() => {
    const k = 'teoria-musical:oido:v1'
    const e = JSON.parse(localStorage.getItem(k) || '{"version":1,"dias":{},"mejorRacha":0,"modos":{}}')
    e.modos.dinamica = { v: 2, nivel: 5, nivelMax: 5, ventana: [], ajustes: {} }
    localStorage.setItem(k, JSON.stringify(e))
  })
  await page.goto(BASE + '#/oido/dinamica')
  await page.reload()
  await page.locator('text=Configurar').first().click()
  await page.waitForSelector('[data-rueda="nivel"]')
  await espera(700)
  const max = await page.getAttribute('[data-rueda="nivel"]', 'aria-valuemax')
  comprobar(r, 'nivel 5 con candado hasta la P2.5 (máximo elegible: 4)', max === '4', String(max))
  await foto('14.5-dinamica-niveles')

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
