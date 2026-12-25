// Prueba la P3.8 «FM: campanas y pianos» (propuesta aprobada: https://claude.ai/artifact/8GKRgtLKisXzKvhjtwG8ZD) y el nivel 10 de Timbre, a
// 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (L28, S31, S32, S23), código de tu camino y las cuentas de theory/fm.js;
//  - audio (Tone.Offline): las barras que suenan = las que se dibujan (quieta, en movimiento y al cambiar con el dedo), el mismo volumen
//    con cualquier proporción y cantidad, el techo, y que los cuatro de Timbre 10 no se distingan por el volumen;
//  - los 16 pasos sin errores ni scroll de lado; L28, S31 (zonas, oro, verde, rojo), S23 y S32 (oro, verde, rojo).
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/fm.mjs [carpeta-de-capturas]   (SOLO=datos,audio1,audio2  SOLO=claro1…oscuro3)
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
const F = await import('../../src/theory/fm.js')
const IDS = ['llena', 'hueca', 'metal', 'vidrio']

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.8', codigoLeccion('13.8') === 'P3.8', codigoLeccion('13.8'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 13.6', CATALOGO['13.8']?.requiere.join() === '13.6')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.8']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.8')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L28 L2 S31 O2 S31 O2 S31 S23 O2 S23 L2 S32 S32 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L[125]$/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'S23 dice qué se mueve', etiquetaPaso(pasos[7], 7).ejercicio === 'El camino de la cantidad')
  comprobar(r, 'puntúan arreglar, adivinar y las preguntas; explorar no', [0, 2, 4, 7, 11].every((i) => !puedeFallar(pasos[i])) && [3, 5, 6, 8, 9, 12].every((i) => puedeFallar(pasos[i])))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 13.8 al final', ORDEN.at(-1) === '13.8' && VERSIONES.at(-1) === ORDEN.length)
  // Las barras contra la onda dibujada, sin Bessel: su transformada.
  const N = 4096
  const directo = (prop, cant, f) => {
    let [x, y] = [0, 0]
    for (let i = 0; i < N; i++) {
      const v = F.alturaFm(prop, cant, (10 * i) / N)
      x += v * Math.cos((2 * Math.PI * f * 10 * i) / N)
      y += v * Math.sin((2 * Math.PI * f * 10 * i) / N)
    }
    return (2 * Math.hypot(x, y)) / N
  }
  const peor = Math.max(...F.PROPORCIONES.concat(14).flatMap((p) => [0, 0.3, 1].flatMap((c) => F.barrasFm(p, c).map(([f, a]) => Math.abs(a - directo(p, c, f))))))
  comprobar(r, 'las barras son las de la onda dibujada', peor < 0.002, peor)
  comprobar(r, 'enteras sin barras en medio; partidas con ellas', F.PROPORCIONES.every((p) => F.barrasFm(p, 0.4).some(([f, a]) => a > 0.05 && !Number.isInteger(f)) === !F.entera(p)))
  const ej = (i, x) => F.FALLAS_FM[pasos[i].objetivo.falla](x)
  for (const [i, de] of [[6, pasos[6].objetivo.punto], [9, pasos[9].objetivo.env]]) {
    const o = pasos[i].objetivo
    comprobar(r, `arreglar ${o.falla}: empieza mal y la solución pasa`, o.avisos[ej(i, de)] && ej(i, { ...de, ...o.solucion }) === null)
  }
  comprobar(r, 'arreglar: cada falla tiene su aviso', ['organo', 'opaca', 'ruido'].every((k) => pasos[6].objetivo.avisos[k]) && ['queda', 'lento', 'corta'].every((k) => pasos[9].objetivo.avisos[k]))
  const dentro = (z, e) => ['a', 'd', 's'].every((k) => !z[k] || (e[k] >= z[k][0] && e[k] <= z[k][1]))
  comprobar(r, 'explorar no empieza dentro de una zona', !pasos[7].objetivo.zonas.some((z) => dentro(z, pasos[7].objetivo.env)) && !pasos[4].objetivo.zonas.some((z) => z.r === pasos[4].objetivo.punto.r) && !pasos[2].objetivo.zonas.some((z) => pasos[2].objetivo.punto.cant >= z.cant[0] && pasos[2].objetivo.punto.cant <= z.cant[1]))
  comprobar(r, 'fallaReceta', F.fallaReceta({ cuerpo: 1, golpe: 7 }, { cuerpo: 1, golpe: 14 }) === 'golpe' && F.fallaReceta({ cuerpo: 2, golpe: 7 }, { cuerpo: 1, golpe: 14 }) === 'dos' && F.fallaReceta({ cuerpo: 2, golpe: 14 }, { cuerpo: 1, golpe: 14 }) === 'cuerpo' && F.fallaReceta({ cuerpo: 1, golpe: 14 }, { cuerpo: 1, golpe: 14 }) === null)
  comprobar(r, 'el vibrato llega justo a la nota', F.rapidezDe(1) === F.VIBRATO.hz && Math.round(F.rapidezDe(0)) === 5)
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 10 niveles, el 10 con la 13.8', m.niveles === 10 && m.requiereNivel[10] === '13.8')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(10, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (!m.opciones(10).some((x) => x.id === p.item) || /undefined|NaN/.test(p.explicacion) || !JSON.stringify(p.sonido).includes('"fm"')) raros.push(`${d}:${p.item}:${p.explicacion}`)
    }
  comprobar(r, 'Timbre 10: todas las respuestas salen', raros.length === 0 && salieron.size === 4, raros[0])
  comprobar(r, 'Timbre: lo nuevo del nivel 10', m.elementosNuevos(10).join() === IDS.join())
}

async function audio(parte) {
  const r = (resultados[`audio${parte}`] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  /** Suena con Tone.Offline: { sr, d }. `cambia`: la onda a la que se mueve en cuanto empieza (como con el dedo). */
  const render = async (sonido, segundos = 3, cambia = null) => {
    await page.goto(`${BASE}?${Math.random()}`)
    return page.evaluate(
      async ({ sonido, segundos, cambia }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { golpe } = await import('/teoria-musical/src/audio/bateria.js')
        const { ajustarOndas, notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
        const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
        const buf = await Tone.Offline(() => {
          for (const e of eventosSonido(sonido)) {
            if (e.inst === 'onda') notaOndaEn(e.nota, 0.05 + e.t, e.duracion, e.velocidad, e.onda)
            else golpe(e.nota, 0.05 + e.t, e.velocidad)
          }
          if (cambia) ajustarOndas(cambia)
        }, segundos, 2)
        return { sr: buf.sampleRate, d: Array.from(buf.getChannelData(0)) }
      },
      { sonido, segundos, cambia },
    )
  }
  const rms = ({ sr, d }, de, a) => {
    const s = d.slice(Math.round((0.05 + de) * sr), Math.round((0.05 + a) * sr))
    return Math.sqrt(s.reduce((x, y) => x + y * y, 0) / s.length)
  }
  const db = (x) => 20 * Math.log10(x)
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  /** Qué tan lejos quedan las barras que suenan alrededor de `t` de las que se dibujan (ventana de Hann; las dos con energía 1). */
  const lejos = ({ sr, d }, t, hz, largo, r, cant) => {
    const barras = F.barrasFm(r, cant).filter(([f, a]) => f * hz < 16000 && f > 0.15 && a > 0.004)
    const n = Math.round(largo * sr)
    const i0 = Math.round((0.05 + t) * sr) - (n >> 1)
    const suena = barras.map(([f]) => {
      let [x, y] = [0, 0]
      for (let i = 0; i < n; i++) {
        const w = d[i0 + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n))
        const g = (2 * Math.PI * hz * f * i) / sr
        x += w * Math.cos(g)
        y += w * Math.sin(g)
      }
      return Math.hypot(x, y)
    })
    const [e, q] = [Math.hypot(...suena), Math.hypot(...barras.map(([, a]) => a))]
    return Math.hypot(...barras.map(([, a], i) => suena[i] / e - a / q))
  }
  const nota = (onda, dura = 1.6) => ({ notas: ['A2'], modo: 'acorde', duracion: dura, onda })
  if (parte === 1) {
    const peor = {}
    const niveles = []
    for (const p of [1, 1.4, 2, 3.5, 7, 14]) {
      for (const c of [0, 0.3, 0.8]) {
        const s = await render(nota(F.conFm(p, c), 1), 1.2)
        peor[p] = Math.max(peor[p] ?? 0, +lejos(s, 0.55, 110, 0.4, p, Math.min(c, F.cantTope(p, 110))).toFixed(3))
        niveles.push(db(rms(s, 0.3, 0.8)))
      }
    }
    comprobar(r, `quieta: suenan las barras que se dibujan ${JSON.stringify(peor)}`, Object.values(peor).every((x) => x < 0.05))
    const ancho = +(Math.max(...niveles) - Math.min(...niveles)).toFixed(2)
    comprobar(r, `quieta: mismo volumen (${ancho} dB de diferencia)`, ancho < 0.5)
    const seno = db(rms(await render(nota({ forma: 'seno' }, 1), 1.2), 0.3, 0.8))
    comprobar(r, 'tan fuerte como un seno', Math.abs(seno - niveles[0]) < 0.6, `${seno} ${niveles[0]}`)
    // En movimiento: ventanas de 100 ms, donde la cantidad casi no cambia.
    const mueve = {}
    for (const [k, p, onda, tiempos] of [
      ['cae', 1, F.conCaidaFm(1, { de: 0.7, a: 0.02, t: 3 }), [0.3, 0.6, 1, 1.4]],
      ['campana', 3.5, F.conCaidaFm(3.5, { de: 0.5, a: 0.03, t: 2.5 }), [0.3, 0.6, 1, 1.4]],
    ]) {
      const s = await render(nota(onda), 2)
      mueve[k] = +Math.max(...tiempos.map((t) => lejos(s, t, 110, 0.1, p, F.cantEn(onda.fm, onda.fm.parejas[0], t)))).toFixed(3)
      const v = tiempos.map((t) => db(rms(s, t - 0.05, t + 0.05)))
      comprobar(r, `${k}: el volumen no cambia con el brillo`, Math.max(...v) - Math.min(...v) < 1.2, v.map((x) => x.toFixed(1)).join())
    }
    comprobar(r, `en movimiento: suena la cantidad que se dibuja ${JSON.stringify(mueve)}`, Object.values(mueve).every((x) => x < 0.12))
    // Con el dedo: de ×2 a otra proporción y otra cantidad, sin volver a tocar.
    const cambia = {}
    for (const [p, c] of [[1, 0.5], [3.5, 0.4], [7, 0.3]]) cambia[p] = +lejos(await render(nota(F.conFm(2, 0.1), 1), 1.2, F.conFm(p, c)), 0.55, 110, 0.4, p, c).toFixed(3)
    comprobar(r, `con el dedo: la proporción nueva suena como se dibuja ${JSON.stringify(cambia)}`, Object.values(cambia).every((x) => x < 0.05))
    const vol = {}
    const p = m.generar(10, { dificultad: 1 }, null, { items: {}, nuevos: [] })
    for (const id of IDS) vol[id] = +db(rms(await render(p.sonidoDe(id), 1.5), 0.2, 0.8)).toFixed(1)
    comprobar(r, `Timbre 10: mismo volumen (dB) ${JSON.stringify(vol)}`, Math.max(...Object.values(vol)) - Math.min(...Object.values(vol)) < 1)
  } else {
    const { getLeccion } = await import('../../src/content/index.js')
    const { pasos } = getLeccion('13.8')
    const piano = (n) => F.loopFm('piano', F.conReceta(F.PIANO_FM, n))
    const lista = {
      una: pasos[1].sonidos, preguntas: [3, 5, 8].flatMap((i) => pasos[i].rondas.flatMap((x) => x.sonidos)), siente: pasos[13].lados.map((x) => x.sonido),
      fuerza: pasos[10].sonidos,
      campana: [pasos[6].objetivo.punto, pasos[6].objetivo.solucion].map((x) => F.loopFm('campana', F.ondaCampana(x))),
      martillo: [{}, pasos[9].objetivo.solucion].map((x) => F.loopFm('piano', F.conFm(1, 0.04, { mueve: { ...pasos[9].objetivo.env, ...x }, vol: pasos[9].objetivo.fm.vol }))),
      piano: [piano(), piano({ nCuerpo: 0 }), piano({ nGolpe: 0 })],
      receta: pasos[12].objetivo.rondas.map((x) => F.loopFm('receta', F.conReceta(x.meta))),
      timbre: [1, 4, 5].flatMap((d) => { const p = m.generar(10, { dificultad: d }, null, { items: {}, nuevos: [] }); return IDS.map((id) => p.sonidoDe(id)) }),
    }
    const picos = {}
    for (const [k, l] of Object.entries(lista)) for (const s of l) picos[k] = Math.max(picos[k] ?? 0, +(await render(s, 4)).d.reduce((a, x) => Math.max(a, Math.abs(x)), 0).toFixed(2))
    comprobar(r, `sin pasarse del techo ${JSON.stringify(picos)}`, Object.values(picos).every((p) => p < 0.98 && p > 0.1))
    const fuerza = []
    for (const s of lista.fuerza) fuerza.push(+db(rms(await render(s, 2), 0.05, 0.5)).toFixed(1))
    comprobar(r, `más fuerte, más volumen ${fuerza}`, fuerza[0] < fuerza[1] - 1 && fuerza[1] < fuerza[2] - 1)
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
    await preparar({ lecciones: { '13.8': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.8/guiada')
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
  /** Arrastra con el dedo de donde está el punto a (dx, dy), en unidades del dibujo (300 de ancho). */
  const arrastrar = async (selector, dx, dy = 0) => {
    const e = page.locator(selector).first()
    await e.evaluate((x) => x.scrollIntoView({ block: 'center' }))
    await espera(120)
    const escala = (await page.locator('[data-dibujo-onda]').first().boundingBox()).width / 300
    const b = await e.boundingBox()
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx * escala, y - dy * escala, { steps: 6 })
    await page.mouse.up()
    await espera(60)
  }
  const PUNTO = '[data-punto-fm]'
  const puntoFm = async () => (await page.locator('[data-fm]').first().getAttribute('data-fm')).split(',').map(Number)
  const estado = (attr) => page.locator(`[data-${attr}]`).getAttribute(`data-${attr}`)
  const play = () => page.locator('[data-panel-play]').click()

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.8-paso-${String(n).padStart(2, '0')}`)
    }
    // El dibujo como opción y como respuesta.
    await irAlPaso(3)
    comprobar(r, 'O2: tres dibujos de FM', (await page.locator('[data-fm]').count()) === 3)
  } else if (parte === 2) {
    // L28.
    await irAlPaso(0)
    const barra = await page.locator('[data-barra-rapidez]').boundingBox()
    const en = (p) => barra.x + 22 + p * (barra.width - 44)
    const y = barra.y + barra.height / 2
    let antes = 0
    for (const [n, p] of [['Una sirena', 0.1], ['Un zumbido', 0.5], ['Algo áspero', 0.85], ['Un timbre nuevo', 1]]) {
      await page.mouse.move(en(antes), y)
      await page.mouse.down()
      await page.mouse.move(en(p), y, { steps: 5 })
      await page.mouse.up()
      antes = p
      comprobar(r, `vibrato: ${n}`, await oida(n), await page.locator('[data-rapidez]').textContent())
      if (n === 'Un zumbido') await foto('13.8-zumbido')
    }
    comprobar(r, 'vibrato: listo, a 220', (await listo()) && /otro timbre/.test(await info()) && (await page.locator('[data-rapidez]').textContent()) === '220')
    // S31: cantidad.
    await irAlPaso(2)
    for (const [n, dy] of [['Redonda', -30], ['Con brillo', 28], ['Áspera', 60]]) {
      await arrastrar(PUNTO, 0, dy)
      comprobar(r, `cantidad: ${n}`, await oida(n), String(await puntoFm()))
      if (n === 'Con brillo') await foto('13.8-brillo')
    }
    comprobar(r, 'cantidad: listo, sin cambiar la proporción', (await listo()) && (await puntoFm())[0] === 1)
    // S31: proporción (cada lugar, 34.9 unidades).
    await irAlPaso(4)
    for (const [n, dx] of [['×1', -174], ['×2', 70], ['×3.5', 70]]) {
      await arrastrar(PUNTO, dx)
      comprobar(r, `proporción: ${n}`, await oida(n), String(await puntoFm()))
    }
    comprobar(r, 'proporción: ×3.5 tiene barras de oro', (await page.locator('[data-enmedio]').count()) > 3)
    await foto('13.8-metal')
    comprobar(r, 'proporción: listo', await listo())
    // S23: el martillo.
    await irAlPaso(7)
    await play()
    const env = () => page.locator('[data-env]').first().getAttribute('data-env')
    await arrastrar('[data-punto-env="a"]', -80)
    await arrastrar('[data-punto-env="d"]', -14, -80)
    comprobar(r, 'martillo: Cuerda', await oida('Cuerda'), await env())
    await foto('13.8-cuerda')
    await arrastrar('[data-punto-env="d"]', 60)
    comprobar(r, 'martillo: Campana', await oida('Campana'), await env())
    await arrastrar('[data-punto-env="a"]', 60)
    await arrastrar('[data-punto-env="d"]', 0, 70)
    comprobar(r, 'martillo: Trompeta', await oida('Trompeta'), await env())
    await foto('13.8-trompeta')
    comprobar(r, 'martillo: listo', await listo())
    // S32: por partes.
    await irAlPaso(11)
    await play()
    comprobar(r, 'partes: juntas', await oida('Juntos'))
    await page.locator('[data-parte-fm="golpe"]').click()
    comprobar(r, 'partes: solo cuerpo', await oida('Cuerpo'))
    await foto('13.8-solo-cuerpo')
    await page.locator('[data-parte-fm="golpe"]').click()
    await page.locator('[data-parte-fm="cuerpo"]').click()
    comprobar(r, 'partes: solo golpe, listo', (await oida('Golpe')) && (await listo()))
  } else {
    // S31: la campana.
    await irAlPaso(6)
    await play()
    await espera(1700)
    await comprobarBoton()
    const organo = await estado('arreglar')
    await foto('13.8-campana-oro')
    await comprobarBoton()
    comprobar(r, 'campana: órgano en oro; al segundo, la respuesta en rojo', organo === 'aviso-organo' && (await estado('arreglar')) === 'rojo' && String(await puntoFm()) === '3.5,0.45', `${organo} ${await info()}`)
    await foto('13.8-campana-rojo')
    await irAlPaso(6)
    await play()
    await arrastrar(PUNTO, 70, 30)
    await espera(1500)
    await comprobarBoton()
    comprobar(r, 'campana: ¡ahora sí!', (await estado('arreglar')) === 'bien', `${await puntoFm()} ${await info()}`)
    // S23: el piano sin martillo.
    await irAlPaso(9)
    await play()
    await espera(1700)
    await comprobarBoton()
    const queda = await estado('arreglar')
    await foto('13.8-piano-oro')
    await arrastrar('[data-punto-env="d"]', -16, -90)
    await comprobarBoton()
    comprobar(r, 'piano: oro y luego hay martillo', queda === 'aviso-queda' && (await estado('arreglar')) === 'bien', `${queda} ${await page.locator('[data-env]').first().getAttribute('data-env')} ${await info()}`)
    await foto('13.8-piano-bien')
    // S32: la receta.
    await irAlPaso(12)
    const elegir = (...l) => l.reduce((p, x) => p.then(() => page.locator(`[data-receta="${x}"]`).click()), Promise.resolve())
    await play()
    await elegir('cuerpo-1', 'golpe-7')
    await espera(2000)
    await comprobarBoton()
    comprobar(r, 'receta: el golpe en oro', (await estado('receta-paso')) === 'aviso-golpe' && (await page.locator('[data-mal]').getAttribute('data-receta')) === 'golpe-7', await info())
    await foto('13.8-receta-oro')
    await elegir('golpe-14')
    await page.locator('[data-ab="tuyo"]').click()
    await espera(500)
    await comprobarBoton()
    comprobar(r, 'receta: ¡un piano eléctrico!', (await estado('receta-paso')) === 'bien' && /piano eléctrico/.test(await info()), await info())
    await boton().click()
    await espera(2300)
    comprobar(r, 'receta: segunda ronda, vacía', (await page.locator('[data-ronda="1"]').count()) === 1 && (await page.locator('[data-receta][aria-pressed="true"]').count()) === 0 && (await boton().isDisabled()))
    await elegir('cuerpo-1', 'golpe-7')
    await comprobarBoton()
    await boton().click()
    await espera(400)
    const lista = await page.locator('[data-receta][aria-pressed="true"]').evaluateAll((l) => l.map((e) => e.dataset.receta).join())
    comprobar(r, 'receta: al segundo error, la respuesta en rojo', (await estado('receta-paso')) === 'rojo' && lista === 'cuerpo-3.5,golpe-0', lista)
    await foto('13.8-receta-rojo')

    // Entrenar › Timbre, nivel 10.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 10, nivelMax: 10, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('timbre-10')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 10: acertar enseña sus barras', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-barras]').count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-10-respuesta')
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
