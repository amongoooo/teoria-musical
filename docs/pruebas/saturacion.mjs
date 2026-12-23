// Prueba la P2.9 «Saturación y distorsión» (propuesta aprobada: https://claude.ai/artifact/MAieeFGdeUt81c97faC1CB) y el nivel 7
// de la práctica Dinámica, a 375 px en claro y oscuro (las tres partes corren a la vez):
//  - node: código P2.9, catálogo, banco, 16 pasos y sus códigos (L18, S13), código de tu camino; las cuentas (armónicos
//    impares en cinta y clipper, pares en tubo; Mix 0 = igual; notas) y el nivel 7 (se abre con la 14.9);
//  - audio (Tone.Offline): el mismo volumen con y sin efecto, el Mix sin cancelarse, los armónicos de verdad, el clipper en
//    su umbral, los escalones de los bits y el 808 que aparece en el celular;
//  - los 16 pasos sin errores ni scroll de lado; Drive; la escalera; el mini piano; el clipper; S13 en oro y listo; S7;
//  - Entrenar: el nivel 7 cerrado sin la P2.9 y, abierto, enseña la curva en la respuesta.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/saturacion.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module'
import { renderColor } from './render-color.mjs'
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
const { armonicos, celular, color, curvaColor } = await import('../../src/theory/color.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.9', codigoLeccion('14.9') === 'P2.9', codigoLeccion('14.9'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 14.1 y 14.2', CATALOGO['14.9']?.requiere.join() === '14.1,14.2')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas', banco['14.9']?.length === 3)
  const mudas = Object.keys(CATALOGO).flatMap((id) => (getLeccion(id)?.pasos ?? []).flatMap((p, i) => (p.tipo === 'elegir' && p.rondas.some((x) => x.sonido) ? [`${id}/${i}`] : [])))
  comprobar(r, 'ninguna pregunta con `sonido` suelto', mudas.length === 0, mudas.join(' '))
  const { codigoPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const leccion = getLeccion('14.9')
  const codigos = leccion.pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 S3 L18 O2 L2 S4 S3 O2 L2 S13 S3 S7 L2 O2 L1 X1', codigos)
  comprobar(r, 'S13 no lleva bandera', !puedeFallar(leccion.pasos[9]))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 14.9', ORDEN.at(-1) === '14.9' && VERSIONES.at(-1) === ORDEN.length)

  const h = (forma) => armonicos(color({ forma, cantidad: 0.6 }))
  comprobar(r, 'cinta y clipper: solo impares', ['cinta', 'clipper'].every((f) => h(f)[1] < 1e-6 && h(f)[2] > 0.05 && h(f)[3] < 1e-6))
  comprobar(r, 'tubo: también pares', h('tubo')[1] > 0.02 && h('tubo')[2] > 0.02)
  comprobar(r, 'Mix 0 = lo mismo que entra', ['cinta', 'tubo', 'clipper', 'bits'].every((forma) => curvaColor(color({ forma, bits: 2, mezcla: 0 }), 0.37) === 0.37))
  comprobar(r, '4 bits: 8 escalones por lado', curvaColor(color({ forma: 'bits', bits: 4 }), 0.3) === 0.25)

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('dinamica')
  comprobar(r, 'Dinámica: 7 niveles, el 7 con la 14.9', m.niveles === 7 && m.requiereNivel[7] === '14.9')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 30; k++) {
      const p = m.generar(7, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const e = p.sonido.efectos?.[0]
      const bien = p.item === 'limpio' ? !e && !p.color : e?.tipo === 'color' && e.perfil === 'beat' && p.color
      if (!bien || p.compresor || !p.explicacion || /undefined|NaN/.test(p.explicacion)) raros.push(p.item)
    }
  comprobar(r, 'nivel 7: las cuatro respuestas, con su color', raros.length === 0 && salieron.size === 4, raros.join())
}

async function audio(parte) {
  const r = (resultados.audio ??= {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const medir = (o) => renderColor(page, BASE, o)
  const db = (x) => 20 * Math.log10(x)
  const rms = ({ datos }) => db(Math.sqrt(datos.reduce((s, x) => s + x * x, 0) / datos.length))
  if (parte === 1) {
    // El mismo volumen con y sin efecto (perfiles calibrados).
    for (const [fuente, vs] of [
      ['808', [{ forma: 'tubo', cantidad: 0.7 }, { forma: 'cinta', cantidad: 0.5, mezcla: 0.3 }]],
      ['beat', [{ forma: 'cinta', cantidad: 0.45 }, { forma: 'clipper', cantidad: 0.9 }, { forma: 'bits', bits: 3 }]],
      ['bateria', [{ forma: 'cinta', cantidad: 0.9, mezcla: 0.5 }]],
      ['acorde', [{ forma: 'clipper', cantidad: 0.7 }]],
    ]) {
      const seco = rms(await medir({ fuente }))
      for (const v of vs) {
        const con = rms(await medir({ fuente, efectos: [color({ ...v, perfil: fuente })] }))
        comprobar(r, `mismo volumen: ${fuente} ${JSON.stringify(v)}`, Math.abs(con - seco) < 1, `${(con - seco).toFixed(2)} dB`)
      }
    }
  } else {
    // Los armónicos de verdad de un tono de 100 Hz.
    const tono = { hz: 100, amplitud: 0.9 }
    const espectro = ({ sr, datos }, n) => {
      const N = Math.floor(sr / 100) * 50
      let re = 0
      let im = 0
      for (let i = 0; i < N; i++) {
        const w = (2 * Math.PI * 100 * n * i) / sr
        re += datos[i] * Math.cos(w)
        im += datos[i] * Math.sin(w)
      }
      return Math.hypot(re, im)
    }
    for (const forma of ['cinta', 'tubo']) {
      const v = color({ forma, cantidad: 0.6 })
      // Sin perfil la curva puede pasar de 0 dB: se baja antes del techo.
      const s = await medir({ tono, efectos: [v, { tipo: 'ganancia', ganancia: -12 }] })
      const h = armonicos(v)
      const dif = [2, 3, 5].filter((n) => h[n - 1] > 0.01).map((n) => db(espectro(s, n) / espectro(s, 1)) - db(h[n - 1]))
      comprobar(r, `${forma}: suenan los armónicos del dibujo`, dif.every((d) => Math.abs(d) < 1), dif.map((d) => d.toFixed(2)).join())
      if (forma === 'cinta') comprobar(r, 'cinta: el 2.º no suena', db(espectro(s, 2) / espectro(s, 1)) < -50)
    }
    const max = ({ datos }) => db(datos.reduce((m, x) => Math.max(m, Math.abs(x)), 0))
    const clip = max(await medir({ fuente: 'bateria', efectos: [color({ forma: 'clipper', umbral: -7 })] }))
    comprobar(r, 'clipper: los picos quedan en el umbral (−7 dB)', Math.abs(clip + 7) < 0.3, String(clip))
    const bits = await medir({ tono, efectos: [color({ forma: 'bits', bits: 3 })] })
    comprobar(r, '3 bits: solo escalones de ¼', bits.datos.every((x) => Math.abs(x * 4 - Math.round(x * 4)) < 1e-4))
    const pocas = await medir({ tono, efectos: [color({ forma: 'bits', bits: 16, muestreo: 4000 })] })
    const cambios = pocas.datos.slice(0, pocas.sr).reduce((n, x, i, a) => n + (i && x !== a[i - 1] ? 1 : 0), 0)
    comprobar(r, 'muestreo a 4 kHz: ~4000 cambios por segundo', Math.abs(cambios - 4000) < 120, String(cambios))
    // El 808 en el celular.
    const limpio = rms(await medir({ fuente: '808', efectos: [celular()] }))
    const saturado = rms(await medir({ fuente: '808', efectos: [color({ forma: 'tubo', cantidad: 0.7, perfil: '808' }), celular()] }))
    comprobar(r, 'en el celular el 808 saturado gana 6 dB o más', saturado > limpio + 6, `${limpio} ${saturado}`)
  }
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
  const preparar = async (progreso = { lecciones: {}, retos: {} }, opciones = {}, oido = null) => {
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
    await preparar({ lecciones: { '14.9': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.9/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const girar = async (id, tecla, veces = 1) => {
    await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const texto = (id) => page.locator(`[data-perilla="${id}"]`).textContent()
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)

  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
    await foto(`14.9-paso-${String(n).padStart(2, '0')}`)
  }

  // S3: Drive.
  await irAlPaso(1)
  await page.locator('[data-panel-play]').click()
  await girar('cantidad', 'End')
  comprobar(r, 'Drive: «Roto» se escucha', await oida('Roto'), await texto('cantidad'))
  comprobar(r, 'el dibujo agrega armónicos', Number(await page.locator('[data-dibujo-color] [data-armonico="3"]').getAttribute('data-alto')) > 0.5)
  await foto('14.9-roto')

  // L18: las barras.
  await irAlPaso(2)
  const tercero = page.locator('[data-escalera-armonicos] [data-armonico="3"]')
  await tercero.click()
  comprobar(r, 'escalera: tocar el 3.º lo enciende', (await tercero.getAttribute('aria-pressed')) === 'true')
  await foto('14.9-escalera')
  await page.locator('[data-tocar-tono="saturado"]').click()
  await espera(200)
  comprobar(r, 'escalera: «Saturado» suena y apaga el 3.º', (await page.locator('[data-tocar-tono="saturado"][aria-pressed="true"]').count()) === 1 && (await tercero.getAttribute('aria-pressed')) === 'false')
  await girar('cantidad', 'Home')
  comprobar(r, 'escalera: sin Drive el 7.º no está', await page.locator('[data-escalera-armonicos] [data-armonico="7"]').isDisabled())

  // O2 con mini piano.
  await irAlPaso(3)
  comprobar(r, '¿Qué nota?: se puede escuchar', (await page.getByRole('button', { name: /Sola y luego/ }).count()) === 1)
  await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: /^La$/ }).click()
  await boton().click()
  await espera(400)
  comprobar(r, '¿Qué nota?: La, con mini piano', /Correcto/.test(await info()) && (await page.locator('[data-mini-piano-respuesta]').count()) === 1, await info())
  await foto('14.9-nota-bien')

  // S4: el clipper hasta la zona.
  await irAlPaso(5)
  await page.locator('[data-panel-play]').click()
  await espera(3200)
  comprobar(r, 'clipper en 0: «Casi no recorta»', (await page.locator('[data-ajustar="fuerte"]').count()) === 1)
  await girar('umbral', 'ArrowDown', 6)
  const recortado = await page.waitForSelector('[data-ajustar="listo"]', { timeout: 9000 }).then(() => true, () => false)
  comprobar(r, 'clipper en −6: listo', recortado, await texto('umbral'))
  await foto('14.9-clipper')

  // Bits.
  await irAlPaso(6)
  await page.locator('[data-panel-play]').click()
  await girar('bits', 'Home')
  comprobar(r, 'bits: «Destrozado» se escucha', await oida('Destrozado'), await texto('bits'))
  await girar('muestreo', 'Home')
  comprobar(r, 'muestreo: «Radio rota» se escucha', await oida('Radio rota'), await texto('muestreo'))
  await foto('14.9-bits')

  // S13: de más = oro; en la zona y oído en las dos = listo.
  await irAlPaso(9)
  await page.locator('[data-panel-play]').click()
  await girar('cantidad', 'End')
  await espera(300)
  comprobar(r, 'celular: de más = «zumbido» en oro', /zumbido/.test(await info()), await info())
  await foto('14.9-celular-oro')
  await girar('cantidad', 'ArrowDown', 7)
  const oyo = (id) => page.waitForSelector(`[data-elegir-bocina="${id}"][data-oida]`, { timeout: 5000 }).then(() => true, () => false)
  comprobar(r, 'celular: oído en audífonos', await oyo('audifonos'), await texto('cantidad'))
  comprobar(r, 'celular: con una sola bocina no basta', await boton().isDisabled())
  await page.locator('[data-elegir-bocina="celular"]').click()
  const listo = await page.waitForSelector('[data-celular="listo"]', { timeout: 5000 }).then(() => true, () => false)
  comprobar(r, 'celular: oído en las dos = listo', listo && !(await boton().isDisabled()), await info())
  await espera(300)
  await foto('14.9-celular-listo')

  // S7: de más = oro; igual; luego el Mix.
  await irAlPaso(11)
  await page.locator('[data-ab="original"]').click()
  await page.locator('[data-ab="tuyo"]').click()
  await girar('cantidad', 'End')
  await boton().click()
  await espera(300)
  comprobar(r, 'iguala: «Te pasaste: el original está más limpio»', /más limpio/.test(await info()), await info())
  await girar('cantidad', 'ArrowDown', 30)
  await boton().click()
  await espera(300)
  comprobar(r, 'iguala: «Era 70 %»', /Igual! Era 70/.test(await info()), await info())
  await boton().click()
  await espera(400)
  comprobar(r, 'iguala: la segunda ronda gira el Mix', /100 %/.test(await texto('mezcla')))

  // Entrenar › Dinámica: nivel 7.
  const datosOido = { version: 1, dias: {}, mejorRacha: 0, modos: { dinamica: { v: 2, nivel: 7, nivelMax: 7, ventana: [], ajustes: {} } } }
  const previas = Object.fromEntries(['14.4', '14.5', '14.6'].map((id) => [id, { completada: true }]))
  await preparar({ lecciones: previas, retos: {} }, {}, datosOido)
  await page.goto(BASE + '#/oido/dinamica')
  await page.reload()
  await espera(900)
  comprobar(r, 'nivel 7 cerrado sin la P2.9: empieza en el 6', /Nv\s*6/.test(await page.locator('body').textContent()))
  await preparar({ lecciones: { ...previas, '14.9': { completada: true } }, retos: {} }, { admin: true }, datosOido)
  await page.goto(BASE + '#/oido/dinamica')
  await page.reload()
  await espera(900)
  await boton().click()
  let vistas = 0
  for (let k = 0; k < 4 && !vistas; k++) {
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    if (!buena) break
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, `nivel 7: acertar (${k + 1})`, /Correcto/.test(await info()), `${buena} ${await info()}`)
    // «Limpio» no tiene curva que enseñar: se pasa a la siguiente.
    if (buena === 'limpio') await boton().click()
    else vistas = await page.locator('[data-curva-respuesta] [data-dibujo-color]').count()
  }
  comprobar(r, 'nivel 7: la respuesta enseña la curva', vistas === 1)
  await foto('dinamica-nivel-7')

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos: () => datos(), audio1: () => audio(1), audio2: () => audio(2), claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
// SOLO=audio2 corre solo esas partes (separadas por comas).
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]()))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
