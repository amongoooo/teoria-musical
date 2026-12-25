// Prueba la P3.7 «Wavetables» (propuesta aprobada: https://claude.ai/artifact/XK2fZndUGUpEKwv4dDHFYt) y el nivel 9 de Timbre, a 375 px en
// claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (L27, S28, S29, S30), código de tu camino y las cuentas de theory/tabla.js;
//  - audio (Tone.Offline): los armónicos que suenan = los que se dibujan (quieta, con envolvente y con LFO), el mismo volumen en toda la
//    tabla, sin chasquidos, el techo, y que los cuatro de Timbre 9 no se distingan por el volumen;
//  - los 16 pasos sin errores ni scroll de lado; L27, S28 (zonas, oro, verde), S29 (oro, verde, rojo) y S30 (oro, verde, libre).
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/tabla.mjs [carpeta-de-capturas]   (SOLO=datos,audio1,audio2  SOLO=claro1…oscuro3)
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
const T = await import('../../src/theory/tabla.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.7', codigoLeccion('13.7') === 'P3.7', codigoLeccion('13.7'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 13.6', CATALOGO['13.7']?.requiere.join() === '13.6')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.7']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.7')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L27 O2 O2 L27 S28 O2 S28 S28 L27 S29 S30 S30 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L[125]$/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan arreglar, las vocales y ordenar; hojear, explorar y armar no', [1, 4, 5, 9, 12].every((i) => !puedeFallar(pasos[i])) && [7, 8, 10, 11].every((i) => puedeFallar(pasos[i])))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 13.7 al final', ORDEN.at(-1) === '13.7' && VERSIONES.at(-1) === ORDEN.length)
  const todas = Object.keys(T.TABLAS)
  comprobar(r, 'los pesos: una hoja exacta suena sola', todas.every((h) => T.hojasDe(h).every((_, i, l) => T.pesos({ hojas: h }, i / (l.length - 1)).every((w, j) => Math.abs(w - (i === j)) < 1e-6))))
  const energia = (h, p) => { const w = T.pesos({ hojas: h }, p); const l = T.hojasDe(h).map(T.parcialesHoja); let e = 0; for (let k = 1; k <= T.PARCIALES_HOJA; k++) for (const c of ['re', 'im']) e += l.reduce((s, x, j) => s + w[j] * x[c][k], 0) ** 2 / 2; return Math.sqrt(e) }
  const es = todas.flatMap((h) => Array.from({ length: 23 }, (_, i) => energia(h, i / 22)))
  comprobar(r, 'el mismo volumen en toda la tabla', es.every((e) => Math.abs(e - 1) < 1e-3), `${Math.min(...es)} ${Math.max(...es)}`)
  comprobar(r, 'a saltos: a la mitad de una hoja no hay mezcla', T.pesos({ hojas: 'basica', saltos: true }, 0.1).filter((w) => w > 0.001).length === 1)
  comprobar(r, 'el viaje llega a donde dice', JSON.stringify(T.viajeDe(T.conViaje('basica', { de: 1, a: 0, t: 0.4 }))) === '[1,0]' && T.posEn(T.conViaje('basica', { de: 1, a: 0, t: 0.4 }), 0.002) > 0.97 && T.posEn(T.conViaje('basica', { de: 1, a: 0, t: 0.4 }), 0.6) < 0.02)
  for (const i of [7, 8]) {
    const o = pasos[i].objetivo
    const f = T.FALLAS_VIAJE[o.falla]
    comprobar(r, `arreglar ${o.falla}: empieza mal y la solución pasa`, o.avisos[f(o.viaje)] && f({ ...o.viaje, ...o.solucion }) === null)
  }
  comprobar(r, 'arreglar: cada falla tiene su aviso', ['quieto', 'reves', 'opaco', 'brillante', 'lento'].every((k) => pasos[7].objetivo.avisos[k]) && ['todo', 'quieto', 'rapido'].every((k) => pasos[8].objetivo.avisos[k]))
  const o = pasos[11].objetivo
  comprobar(r, 'ordenar: las mismas hojas, cada vez más brillantes', [...o.hojas].sort().join() === [...o.meta].sort().join() && o.meta.map((h) => { const { re, im } = T.parcialesHoja(h); let [a, b] = [0, 0]; re.forEach((x, k) => { const e = x * x + im[k] ** 2; a += e * k; b += e }); return a / b }).every((x, i, l) => !i || x > l[i - 1]))
  const claves = (x) => Object.keys(x).sort().join()
  comprobar(r, 'siempre las mismas claves (se cambian por dentro)', claves(T.conViaje('voz', { de: 0, a: 1 })) === claves(T.conVaiven('voz', { de: 0, a: 1, hz: 1 })) && claves(T.ondaVocal(null)) === claves(T.ondaVocal('A', 'O')))
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 9 niveles, el 9 con la 13.7', m.niveles === 9 && m.requiereNivel[9] === '13.7')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(9, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (!m.opciones(9).some((x) => x.id === p.item) || /undefined|NaN/.test(p.explicacion) || !JSON.stringify(p.sonido).includes('tabla')) raros.push(`${d}:${p.item}:${p.explicacion}`)
    }
  comprobar(r, 'Timbre 9: todas las respuestas salen', raros.length === 0 && salieron.size === 4, raros[0])
  comprobar(r, 'Timbre: lo nuevo del nivel 9', m.elementosNuevos(9).join() === 'aCuadrada,aSierra,aPulso,aVoz')
}

async function audio(parte) {
  const r = (resultados[`audio${parte}`] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  /** Suena con Tone.Offline: { sr, d }. */
  const render = async (sonido, segundos = 3) => {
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
        }, segundos, 2)
        return { sr: buf.sampleRate, d: Array.from(buf.getChannelData(0)) }
      },
      { sonido, segundos },
    )
  }
  const rms = ({ sr, d }, de, a) => {
    const s = d.slice(Math.round((0.05 + de) * sr), Math.round((0.05 + a) * sr))
    return Math.sqrt(s.reduce((x, y) => x + y * y, 0) / s.length)
  }
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  /** Los primeros 16 armónicos de lo que suena alrededor de `t` (ventana de Hann), con la energía repartida en 1. */
  const espectro = ({ sr, d }, t, hz, largo) => {
    const n = Math.round(largo * sr)
    const i0 = Math.round((0.05 + t) * sr) - (n >> 1)
    const a = Array.from({ length: 16 }, (_, k) => {
      let [x, y] = [0, 0]
      for (let i = 0; i < n; i++) {
        const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)
        const f = (2 * Math.PI * hz * (k + 1) * i) / sr
        x += d[i0 + i] * w * Math.cos(f)
        y += d[i0 + i] * w * Math.sin(f)
      }
      return Math.hypot(x, y)
    })
    const e = Math.hypot(...a)
    return a.map((x) => x / e)
  }
  const quiere = (tabla, p) => { const a = T.recetaEn(tabla, p); const e = Math.hypot(...a); return a.map((x) => x / e) }
  const lejos = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]))
  const nota = (onda, dura = 1.6) => ({ notas: ['A2'], modo: 'acorde', duracion: dura, onda })
  if (parte === 1) {
    const peor = {}
    const niveles = {}
    for (const h of Object.keys(T.TABLAS)) {
      const l = []
      for (const p of [0, 0.18, 0.5, 0.77, 1]) {
        const s = await render(nota(T.conTabla(h, p), 0.8), 1)
        peor[h] = Math.max(peor[h] ?? 0, +lejos(espectro(s, 0.5, 110, 0.2), quiere({ hojas: h }, p)).toFixed(3))
        l.push(20 * Math.log10(rms(s, 0.4, 0.7)))
      }
      niveles[h] = +(Math.max(...l) - Math.min(...l)).toFixed(2)
    }
    comprobar(r, `quieta: suenan los armónicos que se dibujan ${JSON.stringify(peor)}`, Object.values(peor).every((x) => x < 0.05))
    comprobar(r, `quieta: mismo volumen (dB de diferencia) ${JSON.stringify(niveles)}`, Object.values(niveles).every((x) => x < 0.5))
    // En movimiento: ventanas de 60 ms.
    const mueve = {}
    for (const [k, onda] of [
      ['envolvente', T.conViaje('basica', { de: 1, a: 0, t: 1.4 })],
      ['de ida', T.conViaje('voz', { de: 0, a: 1, t: 1.2 })],
      ['LFO', T.conVaiven('pulso', { de: 0.1, a: 0.9, hz: 0.9 })],
    ]) {
      const s = await render(nota(onda), 2)
      mueve[k] = +Math.max(...[0.15, 0.3, 0.5, 0.8, 1.1, 1.4].map((t) => lejos(espectro(s, t, 110, 0.06), quiere(onda.tabla, T.posEn(onda, t))))).toFixed(3)
    }
    comprobar(r, `en movimiento: suena la hoja que se dibuja ${JSON.stringify(mueve)}`, Object.values(mueve).every((x) => x < 0.12))
    // Timbre 9.
    const vol = {}
    const p = m.generar(9, { dificultad: 1 }, null, { items: {}, nuevos: [] })
    for (const id of ['aCuadrada', 'aSierra', 'aPulso', 'aVoz']) vol[id] = +(20 * Math.log10(rms(await render(p.sonidoDe(id), 2), 0.2, 1.4))).toFixed(1)
    comprobar(r, `Timbre 9: mismo volumen (dB) ${JSON.stringify(vol)}`, Math.max(...Object.values(vol)) - Math.min(...Object.values(vol)) < 1)
  } else {
    const { getLeccion } = await import('../../src/content/index.js')
    const { pasos } = getLeccion('13.7')
    const lista = {
      una: pasos[0].sonidos, preguntas: [2, 3, 6].flatMap((i) => pasos[i].rondas.flatMap((x) => x.sonidos)), siente: pasos[13].lados.map((x) => x.sonido),
      saltos: [T.loopTabla('quieta', T.conTabla('escalera', 0, { saltos: true, l: { forma: 'triangulo', hz: 0.25, tabla: 1 } }))],
      explorar: [T.loopTabla('notas', T.conViaje('basica', { de: 0, a: 1, t: 0.9 }))],
      pluck: [pasos[7].objetivo.viaje, pasos[7].objetivo.solucion].map((v) => T.loopTabla('pluck', T.conViaje('basica', { ...pasos[7].objetivo.viaje, ...v }, T.volDe('pluck')))),
      pad: [pasos[8].objetivo.viaje, pasos[8].objetivo.solucion].map((v) => T.loopTabla('pad', T.conVaiven('pulso', v, T.volDe('pad')))),
      habla: pasos[10].objetivo.rondas.map((x) => T.loopHabla(T.ondasHabla(x.meta))),
      hojas: [pasos[11].objetivo.hojas, ['p6', 'I', 'h6']].map((h) => T.loopTabla('quieta', T.ondaRecorre(h))),
      timbre: [1, 4, 5].flatMap((d) => { const p = m.generar(9, { dificultad: d }, null, { items: {}, nuevos: [] }); return ['aCuadrada', 'aSierra', 'aPulso', 'aVoz'].map((id) => p.sonidoDe(id)) }),
    }
    const picos = {}
    for (const [k, l] of Object.entries(lista)) for (const s of l) picos[k] = Math.max(picos[k] ?? 0, +(await render(s, 4)).d.reduce((a, x) => Math.max(a, Math.abs(x)), 0).toFixed(2))
    comprobar(r, `sin pasarse del techo ${JSON.stringify(picos)}`, Object.values(picos).every((p) => p < 0.98 && p > 0.1))
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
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
    await preparar({ lecciones: { '13.7': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.7/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const comprobarBoton = async () => {
    await listo()
    await boton().click()
    await espera(300)
  }
  const oir = async (id) => {
    await page.locator(`[data-ab="${id}"]`).click()
    await espera(1300)
  }
  /** Lleva un punto del viaje (o la posición) a `p` con el dedo. */
  const llevar = async (selector, p) => {
    const e = page.locator(selector).first()
    await e.evaluate((x) => x.scrollIntoView({ block: 'center' }))
    await espera(120)
    for (let i = 0; i < 6; i++) {
      const ahora = +(await e.getAttribute('aria-valuenow')) / 100
      if (Math.abs(ahora - p) < 0.015) return
      const alto = (await page.locator('[data-dibujo-onda="tabla"] svg').first().boundingBox()).width * (88 / 300)
      const b = await e.boundingBox()
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x, y + (ahora - p) * alto, { steps: 6 })
      await page.mouse.up()
      await espera(60)
    }
  }
  const estado = (attr) => page.locator(`[data-${attr}]`).getAttribute(`data-${attr}`)
  const perilla = async (id, tecla, veces) => {
    await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const play = () => page.locator('[data-panel-play]').click()

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.7-paso-${String(n).padStart(2, '0')}`)
    }
    // El dibujo como opción y como respuesta.
    await irAlPaso(2)
    comprobar(r, 'O2: tres dibujos de tabla', (await page.locator('[data-onda-tabla]').count()) === 3)
  } else if (parte === 2) {
    // L27: hojear.
    await irAlPaso(1)
    await play()
    for (const [n, p] of [['Seno', 0.02], ['Cuadrada', 0.67], ['Sierra', 1]]) {
      await llevar('svg[aria-label="Posición en la tabla"]', p)
      comprobar(r, `hojear: ${n}`, await oida(n), await page.locator('[data-lugar]').textContent())
      if (n === 'Cuadrada') await foto('13.7-cuadrada')
    }
    comprobar(r, 'hojear: listo', (await listo()) && /WT Pos/.test(await info()))
    // L27: a saltos y suave.
    await irAlPaso(4)
    const trazo = () => page.locator('[data-trazo][data-pos]').first().getAttribute('data-pos')
    await play()
    await espera(900)
    const antes = await trazo()
    await espera(500)
    comprobar(r, 'saltos: el dibujo recorre la tabla solo', (await trazo()) !== antes)
    await espera(2200)
    await page.locator('[data-ab="suave"]').click()
    comprobar(r, 'saltos: con los dos, listo', (await listo()) && /escalones/.test(await info()))
    // S28: explorar.
    await irAlPaso(5)
    await play()
    for (const [n, de, a] of [['Despierta', 0.05, 0.95], ['Se apaga', 0.95, 0.05], ['Apenas se mueve', 0.2, 0.32]]) {
      await llevar('[data-punta="de"]', de)
      await llevar('[data-punta="a"]', a)
      comprobar(r, `explorar: ${n}`, await oida(n), await page.locator('[data-viaje]').getAttribute('data-viaje'))
      if (n === 'Despierta') await foto('13.7-despierta')
    }
    comprobar(r, 'explorar: listo', await listo())
    // L27: las vocales.
    await irAlPaso(9)
    await play()
    for (const [i, v] of ['U', 'O', 'A', 'E', 'I'].entries()) {
      await llevar('svg[aria-label="Posición en la tabla"]', i / 4)
      comprobar(r, `vocales: ${v}`, await oida(v))
    }
    await foto('13.7-vocales')
  } else {
    // S28: el pluck.
    await irAlPaso(7)
    await play()
    await espera(1700)
    await comprobarBoton()
    const quieto = await estado('arreglar')
    await llevar('[data-punta="a"]', 0.05)
    await comprobarBoton()
    const segundo = await estado('arreglar')
    comprobar(r, 'pluck: quieto en oro; al segundo, la respuesta en rojo con lo suyo detrás', quieto === 'aviso-quieto' && segundo === 'rojo' && (await page.locator('[data-viaje]').getAttribute('data-viaje')) === '1.000,0.000', `${quieto} ${segundo} ${await info()}`)
    await foto('13.7-pluck-rojo')
    await irAlPaso(7)
    await play()
    await llevar('[data-punta="a"]', 0.05)
    await perilla('tarda', 'ArrowLeft', 35)
    await espera(1300)
    await comprobarBoton()
    comprobar(r, 'pluck: ¡suena a cuerda!', (await estado('arreglar')) === 'bien', await info())
    // S28: el pad.
    await irAlPaso(8)
    await play()
    await espera(1700)
    await comprobarBoton()
    const todo = await estado('arreglar')
    await llevar('[data-punta="a"]', 0.3)
    await perilla('hz', 'ArrowLeft', 45)
    await comprobarBoton()
    comprobar(r, 'pad: oro y luego respira', todo === 'aviso-todo' && (await estado('arreglar')) === 'bien', `${todo} ${await info()}`)
    await foto('13.7-pad-bien')
    // S29.
    await irAlPaso(10)
    const escribir = async (l) => {
      for (const [i, v] of l.entries()) {
        await page.locator(`[data-casilla="${i}"]`).click()
        await page.locator(`[data-letra="${v}"]`).click()
      }
    }
    await play()
    await espera(1500)
    comprobar(r, 'habla: se enciende el tiempo que suena', (await page.locator('[data-suena]').count()) === 1)
    comprobar(r, 'habla: vacío no se comprueba', await boton().isDisabled())
    await espera(2200)
    await escribir(['U', 'A', 'E', 'A'])
    await comprobarBoton()
    comprobar(r, 'habla: marca en oro la que no es', (await page.locator('[data-mal="oro"]').count()) === 1 && /Una no es/.test(await info()), await info())
    await foto('13.7-habla-oro')
    await escribir(['U', 'A', 'I', 'A'])
    await page.locator('[data-ab="tuyo"]').click()
    await espera(500)
    await comprobarBoton()
    comprobar(r, 'habla: ¡eso dice!', (await estado('habla')) === 'bien', await info())
    await boton().click()
    await espera(3900)
    comprobar(r, 'habla: segunda ronda, casillas vacías', (await page.locator('[data-ronda="1"]').count()) === 1 && (await page.locator('[data-casilla][data-vocal=""]').count()) === 4)
    await escribir(['A', 'A', 'A', 'A'])
    await comprobarBoton()
    await boton().click()
    await espera(400)
    const lista = await page.locator('[data-casilla]').evaluateAll((l) => l.map((e) => e.dataset.vocal).join())
    comprobar(r, 'habla: al segundo error, la respuesta en rojo', (await estado('habla')) === 'rojo' && lista === 'O,I,A,E', lista)
    await foto('13.7-habla-rojo')
    // S30: ordenar.
    await irAlPaso(11)
    const cambiar = async (a, b) => {
      for (const h of [a, b]) await page.locator(`[data-hoja="${h}"]`).click()
    }
    await play()
    await espera(1900)
    await cambiar('cuadrada', 'seno')
    await comprobarBoton()
    comprobar(r, 'ordenar: en oro las que no van ahí', (await page.locator('[data-hoja][data-mal]').count()) === 3 && /3 no van/.test(await info()), await info())
    await foto('13.7-ordenar-oro')
    await cambiar('cuadrada', 'triangulo')
    await cambiar('cuadrada', 'p6')
    await comprobarBoton()
    comprobar(r, 'ordenar: se abre poco a poco', (await estado('hojas')) === 'bien', `${await estado('orden')} ${await info()}`)
    await foto('13.7-ordenar-bien')
    // S30: armar.
    await irAlPaso(12)
    for (const h of ['A', 'seno', 'h6']) await page.locator(`[data-hoja="${h}"]`).click()
    comprobar(r, 'armar: en el orden en que las tocas, y listo al oírla', (await listo()) && (await estado('orden')) === 'A,seno,h6', await estado('orden'))
    await foto('13.7-armar')

    // Entrenar › Timbre, nivel 9.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 9, nivelMax: 9, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('timbre-9')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 9: acertar enseña el viaje', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-onda-tabla]').count()) === 2, `${buena} ${await info()}`)
    await foto('timbre-9-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio1: () => audio(1), audio2: () => audio(2), ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 200)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
