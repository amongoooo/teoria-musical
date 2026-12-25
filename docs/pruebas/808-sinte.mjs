// Prueba la P3.9 «Diseña tu 808» (propuesta aprobada: https://claude.ai/artifact/37WcT2QhGUFD1gUPwGvUbA) y el nivel 11 de Timbre, a
// 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (S33, S34), código de tu camino, las cuentas de theory/ocho.js y las fallas;
//  - audio (Tone.Offline): la onda que suena = la curva que se dibuja, el mismo volumen al ensuciar, la altura que cae y se desliza, el
//    arranque al azar que truena, y el techo;
//  - los 16 pasos sin errores ni scroll de lado; S33 (piezas, puntos, oro, verde, rojo), S34 y S7.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/808-sinte.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro3)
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
const O = await import('../../src/theory/ocho.js')
const IDS = ['completo', 'sinGolpe', 'sinCola', 'sinSucio']

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.9', codigoLeccion('13.9') === 'P3.9', codigoLeccion('13.9'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['13.9']?.requiere.join() === '12.4,14.9,13.5')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.9']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.9')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'S33 O2 S33 L2 L2 S33 S33 L2 O2 S33 S34 S34 S7 L5 L2 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L[125]$/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan los que deben', pasos.map((p, i) => (puedeFallar(p) ? i : '')).filter((x) => x !== '').join() === '1,5,8,9,11,12')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 13.9 entra', ORDEN.includes('13.9') && VERSIONES.at(-1) === ORDEN.length)
  for (const i of [5, 9]) {
    const o = pasos[i].objetivo
    const falla = O.FALLAS_808[o.falla]
    comprobar(r, `arreglar ${o.falla}: empieza mal y la solución pasa`, o.avisos[falla(o.sonido)] && falla({ ...o.sonido, ...o.solucion }) === null, `${falla(o.sonido)} ${falla({ ...o.sonido, ...o.solucion })}`)
  }
  const tapa = pasos[9].objetivo
  comprobar(r, 'arreglar: cada falla tiene su aviso', O.FALLAS_808.tapa({ ...tapa.sonido, sucio: 0.2 }) === 'limpio' && O.FALLAS_808.tapa({ ...tapa.sonido, cola: 0.2 }) === 'bombo' && ['limpio', 'larga', 'bombo'].every((k) => tapa.avisos[k]))
  const zona = (z, s) => ['semis', 't', 'cola', 'sucio'].every((k) => !z[k] || (s[k] >= z[k][0] && s[k] <= z[k][1]))
  comprobar(r, 'explorar no empieza dentro de una zona', [2, 6].every((i) => !pasos[i].objetivo.zonas.some((z) => zona(z, pasos[i].objetivo.sonido))))
  comprobar(r, 'igualar: empieza lejos', pasos[12].objetivo.rondas.every((x) => O.fallaIgualar808(x.inicial, x.sonido) && !O.fallaIgualar808(x.sonido, x.sonido)))
  const energia = (c) => Math.sqrt(O.trazo808({ semis: 0, t: 0.05, cola: 1.5, sucio: c }, 3, 6000).reduce((s, [x, y], i, l) => s + (i ? (O.iguala(c) * y) ** 2 * (x - l[i - 1][0]) : 0), 0))
  comprobar(r, 'la energía no cambia al ensuciar', [0.35, 0.7, 1].every((c) => Math.abs(energia(c) / energia(0) - 1) < 0.08), [0, 0.35, 0.7, 1].map(energia).join())
  const u = O.ondasUnidas([0, 1, 1])
  comprobar(r, 'uniones: la segunda trae a las que siguen', u.map((x) => (x.muda ? 'm' : x.desliza.notas.length)).join() === '0,2,m,m' && O.unionesMal([0, 0, 1], [0, 1, 1]).join() === '1')
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 11 niveles, el 11 con la 13.9', m.niveles === 11 && m.requiereNivel[11] === '13.9')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(11, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (!m.opciones(11).some((x) => x.id === p.item) || /undefined|NaN/.test(p.explicacion) || !JSON.stringify(p.sonido).includes('"sucio"')) raros.push(`${d}:${p.item}:${p.explicacion}`)
    }
  comprobar(r, 'Timbre 11: todas las respuestas salen', raros.length === 0 && salieron.size === 4, raros[0])
  comprobar(r, 'Timbre: lo nuevo del nivel 11', m.elementosNuevos(11).join() === IDS.join())
  const p14 = JSON.stringify(getLeccion('12.4'))
  comprobar(r, 'P1.4: Max poly en lugar de Cut itself', !/cut itself/i.test(p14) && p14.match(/Max poly/g).length === 2)
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const render = async (sonido, segundos = 2.2) => {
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
  const trozo = ({ sr, d }, de, a) => d.slice(Math.round((0.05 + de) * sr), Math.round((0.05 + a) * sr))
  const rms = (s, de, a) => Math.sqrt(trozo(s, de, a).reduce((x, y, _, l) => x + (y * y) / l.length, 0))
  const db = (x) => 20 * Math.log10(x)
  /** La altura (Hz) alrededor de `t`: cinco vueltas. */
  const hz = ({ sr, d }, t, n = 5) => {
    const c = []
    for (let i = Math.round((0.05 + t) * sr); c.length <= n && i < d.length; i++) if (d[i] <= 0 && d[i + 1] > 0) c.push(i + d[i] / (d[i] - d[i + 1]))
    return (n * sr) / (c[n] - c[0])
  }
  // Los tres primeros armónicos impares de lo que suena contra los de la curva, en varios momentos.
  const arms = (f, n) => [1, 3, 5, 7].map((k) => {
    let [x, y] = [0, 0]
    for (let i = 0; i < n; i++) {
      x += f(i) * Math.cos((2 * Math.PI * k * i) / n)
      y += f(i) * Math.sin((2 * Math.PI * k * i) / n)
    }
    return Math.hypot(x, y)
  })
  const volumen = {}
  const peor = {}
  for (const c of [0, 0.35, 0.72, 1]) {
    const o = { semis: 0, t: 0.05, cola: 1.6, sucio: c }
    const s = await render(O.nota808Sola(O.con808(o)))
    volumen[c] = +db(rms(s, 0, 1.6)).toFixed(2)
    if (!c) continue
    peor[c] = 0
    for (const t of [0.1, 0.5, 0.9]) {
      const n = 480 // una vuelta de 110 Hz, remuestreada
      const vol = (x) => Math.exp((-5 * x) / o.cola)
      const suena = arms((i) => {
        const p = (0.05 + t + i / n / 110) * s.sr
        return s.d[Math.floor(p)] + (s.d[Math.floor(p) + 1] - s.d[Math.floor(p)]) * (p % 1)
      }, n)
      const dibujo = arms((i) => O.ensucia(c, vol(t + i / n / 110) * Math.sin((2 * Math.PI * i) / n)), n)
      peor[c] = Math.max(peor[c], ...[1, 2, 3].map((k) => Math.abs(suena[k] / suena[0] - dibujo[k] / dibujo[0])))
    }
    peor[c] = +peor[c].toFixed(3)
  }
  comprobar(r, `mismo volumen al ensuciar (dB) ${JSON.stringify(volumen)}`, Math.max(...Object.values(volumen)) - Math.min(...Object.values(volumen)) < 1)
  comprobar(r, `la onda que suena es la que se dibuja ${JSON.stringify(peor)}`, Object.values(peor).every((x) => x < 0.03))
  const unidas = (u, seg) => ({ ...O.loopUnidas(O.ondasUnidas(u, seg)), groove: O.loopUnidas(O.ondasUnidas(u, seg)).groove.filter((e) => e.inst) })
  const P = 60 / O.BPM_UNIR / 4
  const s = await render(unidas([1, 1, 0], 0.14), 2.6)
  const alturas = [0.5, 6 * P + 0.07, 6 * P + 0.16, 10 * P + 0.16, 13 * P + 0.2].map((t) => +hz(s, t).toFixed(1))
  comprobar(r, `se desliza y llega ${alturas}`, [110, null, 130.8, 110, 82.4].every((x, i) => (x ? Math.abs(alturas[i] / x - 1) < 0.01 : alturas[i] > 113 && alturas[i] < 129)))
  // Lo ligado no vuelve a golpear: justo después de la unión no hay nota más aguda.
  const sep = await render(unidas([0, 1, 0], 0.14), 2.6)
  comprobar(r, 'separada golpea, ligada no', hz(sep, 6 * P + 0.004, 2) > 200 && hz(s, 6 * P + 0.004, 2) < 130, `${hz(sep, 6 * P + 0.004, 2)} ${hz(s, 6 * P + 0.004, 2)}`)
  const { getLeccion } = await import('../../src/content/index.js')
  const { pasos } = getLeccion('13.9')
  // Lo que truena: el brinco más grande entre dos muestras al empezar cada golpe.
  const brinco = async (x) => {
    const y = await render(x, 2.4)
    return [0, 1, 2, 3].map((i) => {
      const l = trozo(y, (i * 60) / 110 - 0.002, (i * 60) / 110 + 0.006)
      return +Math.max(...l.slice(2).map((v, k) => Math.abs(v - 2 * l[k + 1] + l[k]))).toFixed(5)
    })
  }
  const [igual, azar] = [await brinco(pasos[3].sonidos[0]), await brinco(pasos[3].sonidos[1])]
  comprobar(r, `al azar unos truenan más ${igual} · ${azar}`, Math.max(...azar) > 2.5 * Math.max(...igual) && Math.min(...azar) < 2 * Math.max(...igual))
  const lista = {
    beats: [0, 2, 6, 9].map((i) => O.loop808(pasos[i].objetivo.frase, O.con808(pasos[i].objetivo.sonido))),
    roto: [O.loop808('trap', O.con808({ semis: 48, t: 0.07, cola: 3, sucio: 1 })), O.loop808('trap', O.con808({ semis: 48, t: 0.07, cola: 3, sucio: 0 }))],
    siente: pasos[13].lados.map((x) => x.sonido),
  }
  const picos = {}
  for (const [k, l] of Object.entries(lista)) for (const x of l) picos[k] = Math.max(picos[k] ?? 0, +(await render(x, 3.6)).d.reduce((a, y) => Math.max(a, Math.abs(y)), 0).toFixed(2))
  comprobar(r, `sin pasarse del techo ${JSON.stringify(picos)}`, Object.values(picos).every((p) => p < 0.98 && p > 0.1))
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
    await preparar({ lecciones: { '13.9': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.9/guiada')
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
  const ocho = async () => (await page.locator('[data-808]').first().getAttribute('data-808')).split(',').map(Number)
  /** Arrastra un punto (dx, dy) unidades del dibujo (300 de ancho). */
  const arrastrar = async (cual, dx, dy = 0) => {
    const e = page.locator(`[data-punto-808="${cual}"] circle`)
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
  const estado = (attr) => page.locator(`[data-${attr}]`).first().getAttribute(`data-${attr}`)
  const play = () => page.locator('[data-panel-play]').click()
  const ab = (x) => page.locator(`[data-ab="${x}"]`).click()

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.9-paso-${String(n).padStart(2, '0')}`)
    }
    await irAlPaso(8)
    comprobar(r, 'O2: tres dibujos del 808', (await page.locator('[data-808]').count()) === 3)
  } else if (parte === 2) {
    // S33: las piezas.
    await irAlPaso(0)
    await play()
    const pieza = (k) => page.locator(`[data-pieza="${k}"]`).click()
    let antes = null
    for (const [k, n] of [['golpe', 'Sin golpe'], ['cola', 'Sin cola'], ['sucio', 'Sin suciedad']]) {
      if (antes) await pieza(antes)
      await pieza(k)
      comprobar(r, `piezas: ${n}`, await oida(n), String(await ocho()))
      if (k === 'cola') await foto('13.9-sin-cola')
      antes = k
    }
    comprobar(r, 'piezas: listo', await listo())
    // S33: con bombo o sin bombo.
    await irAlPaso(2)
    await arrastrar('golpe', 0, -16)
    comprobar(r, 'bombo: con bombo, poco', await oida('Con bombo, poco'), String(await ocho()))
    await ab('sin-bombo')
    await arrastrar('golpe', 0, 50)
    comprobar(r, 'bombo: sin bombo, mucho', (await oida('Sin bombo, mucho')) && (await listo()), String(await ocho()))
    await foto('13.9-sin-bombo')
    // S33: suciedad y bocina.
    await irAlPaso(6)
    for (const [n, dy] of [['Limpio', -20], ['Tibio', 45], ['Roto', 60]]) {
      await arrastrar('sucio', 0, dy)
      if (n === 'Tibio') await ab('celular')
      comprobar(r, `suciedad: ${n}`, await oida(n), String(await ocho()))
    }
    comprobar(r, 'suciedad: listo, en celular', (await listo()) && /armónicos/.test(await info()))
    await foto('13.9-roto')
    // S34: ligado o separado.
    await irAlPaso(10)
    await play()
    comprobar(r, 'uniones: separadas', await oida('Separadas'))
    await page.locator('[data-union="0"]').click()
    await page.locator('[data-union="1"]').click()
    comprobar(r, 'uniones: normal', (await oida('Normal')) && (await page.locator('[data-uniones]').getAttribute('data-uniones')) === '110')
    await foto('13.9-ligadas')
    await ab('chicle')
    comprobar(r, 'uniones: chicle', await oida('Chicle'))
    await ab('casi-nada')
    comprobar(r, 'uniones: casi nada, listo', (await oida('Casi nada')) && (await listo()))
  } else {
    // S33: la cola que no alcanza.
    await irAlPaso(5)
    await play()
    await comprobarBoton()
    const corta = await estado('arreglar')
    await foto('13.9-hueco-oro')
    await arrastrar('cola', 110)
    await comprobarBoton()
    comprobar(r, 'hueco: oro y luego bien', corta === 'aviso-corta' && (await estado('arreglar')) === 'bien', `${corta} ${await ocho()} ${await info()}`)
    // S33: más sucio, más largo.
    await irAlPaso(9)
    await play()
    await arrastrar('sucio', 0, -50)
    await comprobarBoton()
    const limpio = await estado('arreglar')
    await arrastrar('sucio', 0, 50)
    await comprobarBoton()
    comprobar(r, 'tapa: limpiarlo no vale; al segundo, la respuesta en rojo', limpio === 'aviso-limpio' && (await estado('arreglar')) === 'rojo' && (await ocho())[2] === 0.8, `${limpio} ${await ocho()}`)
    await foto('13.9-tapa-rojo')
    // S34: escribir.
    await irAlPaso(11)
    await play()
    await comprobarBoton()
    comprobar(r, 'escribir: dos en oro', (await estado('uniones-paso')) === 'aviso-2' && (await page.locator('[data-union][data-mal]').count()) === 2, await info())
    await foto('13.9-uniones-oro')
    await page.locator('[data-union="1"]').click()
    await page.locator('[data-union="2"]').click()
    await ab('tuyo')
    await espera(500)
    await comprobarBoton()
    comprobar(r, 'escribir: ¡eso es!', (await estado('uniones-paso')) === 'bien', await info())
    await foto('13.9-uniones-bien')
    await boton().click()
    await espera(300)
    comprobar(r, 'escribir: segunda ronda, separadas', (await estado('ronda')) === '1' && (await estado('uniones')) === '000' && (await boton().isDisabled()))
    await comprobarBoton()
    await comprobarBoton()
    comprobar(r, 'escribir: al segundo error, la respuesta en rojo', (await estado('uniones-paso')) === 'rojo' && (await estado('uniones')) === '101')
    // S7: iguala.
    await irAlPaso(12)
    await play()
    await espera(1500)
    await ab('tuyo')
    await espera(1500)
    await comprobarBoton()
    const cola = await estado('igualar')
    await foto('13.9-igualar-oro')
    await arrastrar('cola', -75)
    await arrastrar('golpe', 0, 30)
    await comprobarBoton()
    comprobar(r, 'igualar: oro y luego igual', cola === 'aviso-colaMas' && (await estado('igualar')) === 'bien', `${cola} ${await ocho()} ${await info()}`)
    await foto('13.9-igualar-bien')

    // Entrenar › Timbre, nivel 11.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 11, nivelMax: 11, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('timbre-11')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 11: acertar enseña su onda', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-808]').count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-11-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 200)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
