// Prueba la P2.6 «Dinámica fina» (propuesta aprobada: https://claude.ai/artifact/2n4R1ju2wxwcQRqBFHqVoT) y el nivel 6
// del modo Dinámica, a 375 px en claro y oscuro:
//  - node: código P2.6, catálogo, banco, 18 pasos y sus códigos (L16, S8, S9), código de tu camino; el PROCESADOR del
//    worklet con un registerProcessor falso (transitorio, puerta, de-esser y «lo que quita»); el nivel 6 del modo;
//  - audio (Tone.Offline, en el servidor de desarrollo): el worklet carga en el contexto de Tone.Offline y suena;
//  - los 18 pasos se ven, sin errores ni scroll de lado;
//  - L16: tocar el golpe lo hace sonar; S8: el Ataque en «Con golpe» se enciende;
//  - S9: el umbral arriba del golpe más suave = oro «Te comiste…»; entre el soplido y el golpe = listo;
//  - «Lo que quita»: la opción se elige y la zona se escucha; S4 del de-esser: 3 a 6 dB = listo;
//  - Entrenar: el nivel 6 de Dinámica con candado hasta la P2.6; abierto, sus cuatro respuestas.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/dinamica-fina.mjs [carpeta-de-capturas]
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
const PASOS = 18

// ——— Datos y DSP (node) ———
{
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.6', codigoLeccion('14.6') === 'P2.6', codigoLeccion('14.6'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: 14.6 de Producción, requiere la 14.4', CATALOGO['14.6']?.areas.join() === 'produccion' && CATALOGO['14.6'].requiere.join() === '14.4')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas de la 14.6', banco['14.6']?.length === 3)
  const leccion = getLeccion('14.6')
  comprobar(r, `lección: ${PASOS} pasos, el último un reto`, leccion.pasos.length === PASOS && leccion.pasos.at(-1).tipo === 'reto')
  const { codigoPaso } = await import('../../src/content/actividad.js')
  const codigos = leccion.pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos', codigos === 'L2 L16 S8 S8 O2 L2 L2 S9 S3 L2 S3 L2 S3 S4 O2 O8 L1 X1', codigos)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: 14.6 al final', ORDEN.at(-1) === '14.6' && VERSIONES.at(-1) === ORDEN.length)

  // El procesador, con un registerProcessor falso (44,1 kHz).
  const { definirProcesador } = await import('../../src/audio/dinamicaFina.js')
  const SR = 44100
  const Clase = definirProcesador(() => {}, class {}, SR)
  const correr = (modo, valores, entrada, quita = false) => {
    const p = new Clase({ processorOptions: { modo, valores, quita } })
    const salida = new Float32Array(entrada.length)
    for (let i = 0; i < entrada.length; i += 128) {
      const x = entrada.subarray(i, i + 128)
      const y = new Float32Array(x.length)
      p.process([[x]], [[y]])
      salida.set(y, i)
    }
    return salida
  }
  const rms = (a, desde, hasta) => {
    let s = 0
    for (let i = desde; i < hasta; i++) s += a[i] * a[i]
    return 20 * Math.log10(Math.sqrt(s / (hasta - desde)) + 1e-12)
  }
  // Un golpe: ruido que cae rápido (el golpe) y una cola larga y baja.
  let semilla = 1
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * 2 - 1
  const golpe = new Float32Array(SR * 0.5)
  for (let i = 0; i < golpe.length; i++) {
    const t = i / SR
    golpe[i] = azar() * (0.8 * Math.exp(-t / 0.01) + 0.08 * Math.exp(-t / 0.25))
  }
  const ataque = [0, Math.floor(SR * 0.01)]
  const cola = [Math.floor(SR * 0.1), Math.floor(SR * 0.4)]
  const masGolpe = correr('transitorio', { ataque: 100 }, golpe)
  comprobar(r, 'transitorio: Ataque +100 sube el golpe (+3 dB o más)', rms(masGolpe, ...ataque) - rms(golpe, ...ataque) > 3, (rms(masGolpe, ...ataque) - rms(golpe, ...ataque)).toFixed(1))
  const sinCola = correr('transitorio', { sustain: -100 }, golpe)
  comprobar(r, 'transitorio: Sustain −100 baja la cola (−6 dB o más)', rms(sinCola, ...cola) - rms(golpe, ...cola) < -6, (rms(sinCola, ...cola) - rms(golpe, ...cola)).toFixed(1))
  // Puerta: un golpe sobre un soplido a −40 dB.
  const conRuido = golpe.map((x) => x + azar() * 0.01)
  const cerrada = correr('puerta', { umbral: -30, release: 0.02 }, conRuido)
  comprobar(r, 'puerta: deja el golpe', Math.abs(rms(cerrada, ...ataque) - rms(conRuido, ...ataque)) < 1)
  const ruidoAl = [Math.floor(SR * 0.42), golpe.length]
  comprobar(r, 'puerta: silencio después (−20 dB o más)', rms(cerrada, ...ruidoAl) - rms(conRuido, ...ruidoAl) < -20, (rms(cerrada, ...ruidoAl) - rms(conRuido, ...ruidoAl)).toFixed(1))
  const quita = correr('puerta', { umbral: -30, release: 0.02 }, conRuido, true)
  comprobar(r, 'puerta: «lo que quita» = el ruido (sin el golpe)', rms(quita, ...ataque) < rms(conRuido, ...ataque) - 20 && Math.abs(rms(quita, ...ruidoAl) - rms(conRuido, ...ruidoAl)) < 1)
  // De-esser: un tono grave (vocal) más ruido agudo a ratos (eses).
  const vozFalsa = new Float32Array(SR)
  let antes = 0
  for (let i = 0; i < vozFalsa.length; i++) {
    const t = i / SR
    // Las eses: ruido derivado (casi todo agudo).
    const n = azar()
    vozFalsa[i] = 0.3 * Math.sin(2 * Math.PI * 220 * t) + (t > 0.5 ? 0.3 * (n - antes) : 0)
    antes = n
  }
  const sinEses = correr('deesser', { frecuencia: 6000, umbral: -30, ratio: 6 }, vozFalsa)
  const vocal = [Math.floor(SR * 0.1), Math.floor(SR * 0.45)]
  const eses = [Math.floor(SR * 0.6), SR]
  comprobar(r, 'de-esser: la vocal no cambia (±0,5 dB)', Math.abs(rms(sinEses, ...vocal) - rms(vozFalsa, ...vocal)) < 0.5)
  comprobar(r, 'de-esser: baja con las eses (−2 dB o más)', rms(sinEses, ...eses) - rms(vozFalsa, ...eses) < -2, (rms(sinEses, ...eses) - rms(vozFalsa, ...eses)).toFixed(1))
  const igual = correr('deesser', { frecuencia: 6000, umbral: 0 }, vozFalsa)
  comprobar(r, 'de-esser: con el umbral en 0, idéntico', igual.every((x, i) => Math.abs(x - vozFalsa[i]) < 1e-5))

  await import('../../src/theory/oido.js')
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('dinamica')
  comprobar(r, 'modo: 6 niveles, nivel 6 ← 14.6', m.niveles === 6 && m.requiereNivel[6] === '14.6')
  comprobar(r, 'modo: respuestas del nivel 6', m.opciones(6).map((o) => o.id).join() === 'masGolpe,menosGolpe,masCola,menosCola')
  const raros = []
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 8; k++) {
      const p = m.generar(6, { dificultad: d }, null, { items: {}, nuevos: [] })
      const e = p.sonido.efectos?.[0]
      const [clave, signo] = { masGolpe: ['ataque', 1], menosGolpe: ['ataque', -1], masCola: ['sustain', 1], menosCola: ['sustain', -1] }[p.item]
      if (e?.tipo !== 'transitorio' || Math.sign(e[clave]) !== signo || !(p.sonido.cambio > 2) || typeof e.salida !== 'number') raros.push(`${d}/${p.item}`)
    }
  comprobar(r, 'modo: el nivel 6 suena seco y luego con el transient shaper calibrado', raros.length === 0, raros.join(' '))
}

// ——— Audio: el worklet en Tone.Offline ———
{
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.goto(BASE)
  const medida = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    const { ponerCadena } = await import('/teoria-musical/src/audio/efectos.js')
    const { cargarDinamicaFina } = await import('/teoria-musical/src/audio/dinamicaFina.js')
    const render = (efectos) =>
      Tone.Offline(async () => {
        await cargarDinamicaFina()
        if (efectos) ponerCadena(efectos).conEfecto(true)
        new Tone.Oscillator(440, 'sine').toDestination().start(0)
      }, 0.5)
    const nivel = (buf) => {
      const d = buf.getChannelData(0)
      let s = 0
      // Desde 0,3 s: la puerta empieza abierta y se cierra con su release.
      for (let i = 13000; i < d.length; i++) s += d[i] * d[i]
      return 20 * Math.log10(Math.sqrt(s / (d.length - 13000)))
    }
    return { seco: nivel(await render(null)), puerta: nivel(await render([{ tipo: 'puerta', umbral: 0, rango: -80 }])) }
  })
  comprobar(r, 'worklet en Tone.Offline: una puerta con el umbral en 0 cierra un tono de −3 dB', medida.puerta < medida.seco - 30, JSON.stringify(medida))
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
    await preparar({ lecciones: { '14.6': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.6/guiada')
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

  // ——— Los 18 pasos ———
  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    comprobar(r, `paso ${n} se ve`, !!titulo, titulo)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} sin scroll de lado`, ancho <= 376, String(ancho))
    await foto(`14.6-paso-${String(n).padStart(2, '0')}`)
  }

  // ——— L16: el golpe suena solo ———
  await irAlPaso(1)
  await page.locator('[data-tocar-parte="golpe"]').click()
  await espera(200)
  comprobar(r, 'L16: tocar «El golpe» lo hace sonar', (await page.locator('[data-tocar-parte="golpe"][aria-pressed="true"]').count()) === 1)

  // ——— S8: más golpe ———
  await irAlPaso(2)
  await page.locator('[data-panel-play]').click()
  await espera(600)
  comprobar(r, 'S8: el dibujo del golpe se ve', (await page.locator('[data-dibujo-fina="transitorio"] [data-franja-golpe]').count()) === 1)
  await girar('ataque', 'ArrowUp', 10) // 0 → +50 %
  await espera(1500)
  comprobar(r, 'S8: «Con golpe» en verde', (await oida('Con golpe')) === 1, await page.locator('[data-perilla="ataque"]').textContent())
  const lectura = await page.locator('[data-lectura="transitorio"] [data-lectura-texto]').textContent()
  comprobar(r, 'S8: la lectura del golpe sube', /^\+/.test(lectura), lectura)
  await foto('14.6-mas-golpe')

  // ——— S9: cierra la puerta ———
  await irAlPaso(7)
  await page.locator('[data-panel-play]').click()
  await espera(400)
  const linea = page.locator('[data-arrastra-umbral]')
  comprobar(r, 'S9: marcas del soplido y del golpe más suave', (await page.locator('[data-marca="gris"]').count()) === 1 && (await page.locator('[data-marca="verde"]').count()) === 1)
  await linea.focus()
  for (let i = 0; i < 50; i++) await page.keyboard.press('ArrowUp') // −70 → −20
  await espera(400)
  comprobar(r, 'S9: arriba del golpe → «Te comiste los golpes fantasma»', /Te comiste/.test(await info()) && (await page.locator('[data-puerta="comiendo"]').count()) === 1, await info())
  await foto('14.6-puerta-comiendo')
  for (let i = 0; i < 13; i++) await page.keyboard.press('ArrowDown') // −33
  await espera(2600)
  comprobar(r, 'S9: entre el soplido y el golpe → listo', (await page.locator('[data-puerta="listo"]').count()) === 1, await info())
  comprobar(r, 'S9: la luz de la puerta', (await page.locator('[data-luz-puerta]').count()) === 1)
  await foto('14.6-puerta-lista')

  // ——— Lo que quita ———
  await irAlPaso(10)
  await page.locator('[data-panel-play]').click()
  await espera(300)
  await page.locator('[data-ab="quita"]').click()
  await perilla('umbral').focus()
  for (let i = 0; i < 17; i++) await page.keyboard.press('ArrowUp') // −50 → −33
  await espera(1500)
  comprobar(r, 'lo que quita: «Solo soplido» se escucha', (await oida('Solo soplido')) === 1)
  comprobar(r, 'lo que quita: la opción elegida', (await page.locator('[data-ab="quita"][aria-checked="true"]').count()) === 1)
  await foto('14.6-quita')

  // ——— S4 con el de-esser ———
  await irAlPaso(13)
  await page.locator('[data-panel-play]').click()
  await espera(500)
  await perilla('umbral').focus()
  // Medido: umbral −12 dB = ~4 dB de reducción en las eses. De 0 a −12 y a escuchar una ventana entera.
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowDown')
  let listo = false
  for (let i = 0; i < 6 && !listo; i++) {
    await espera(3500)
    const estado = await page.locator('[data-ajustar]').getAttribute('data-ajustar')
    listo = estado === 'listo'
    if (estado === 'fuerte') await page.keyboard.press('ArrowUp')
    if (estado === 'bajo') await page.keyboard.press('ArrowDown')
  }
  comprobar(r, 'de-esser: 3 a 6 dB = listo', listo, `${await page.locator('[data-perilla="umbral"]').textContent()} ${await info()}`)
  await foto('14.6-deesser')

  // ——— Entrenar: el nivel 6 ———
  await preparar({ lecciones: { '14.4': { completada: true }, '14.5': { completada: true } }, retos: {} })
  await page.evaluate(() => {
    const k = 'teoria-musical:oido:v1'
    const e = JSON.parse(localStorage.getItem(k) || '{"version":1,"dias":{},"mejorRacha":0,"modos":{}}')
    e.modos.dinamica = { v: 2, nivel: 6, nivelMax: 6, ventana: [], ajustes: {} }
    localStorage.setItem(k, JSON.stringify(e))
  })
  await page.goto(BASE + '#/oido/dinamica')
  await page.reload()
  await page.locator('text=Configurar').first().click()
  await page.waitForSelector('[data-rueda="nivel"]')
  await espera(700)
  const max = await page.getAttribute('[data-rueda="nivel"]', 'aria-valuemax')
  comprobar(r, 'nivel 6 con candado hasta la P2.6 (máximo elegible: 5)', max === '5', String(max))
  await preparar({ lecciones: { '14.4': { completada: true }, '14.5': { completada: true }, '14.6': { completada: true } }, retos: {} }, { admin: true })
  await page.evaluate(() => {
    const k = 'teoria-musical:oido:v1'
    const e = { version: 1, dias: {}, mejorRacha: 0, modos: { dinamica: { v: 2, nivel: 6, nivelMax: 6, ventana: [], ajustes: {} } } }
    localStorage.setItem(k, JSON.stringify(e))
  })
  await page.goto(BASE + '#/oido/dinamica')
  await page.reload()
  await espera(900)
  await boton().click()
  await page.waitForSelector('[data-opcion]')
  const ids = await page.locator('[data-opcion]').evaluateAll((es) => es.map((e) => e.dataset.opcion).join())
  comprobar(r, 'nivel 6: Más golpe, Menos golpe, Más cola, Menos cola', ids === 'masGolpe,menosGolpe,masCola,menosCola', ids)
  await page.waitForSelector('[data-opcion][data-pista]', { timeout: 15000 }).catch(() => null)
  const buena = await page.locator('[data-opcion][data-pista]').getAttribute('data-opcion').catch(() => null)
  if (buena) await page.locator(`[data-opcion="${buena}"]`).click()
  await espera(800)
  comprobar(r, 'nivel 6: responder bien explica el transient shaper', /transient shaper/.test(await info()), await info())
  await foto('14.6-dinamica-6')

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
