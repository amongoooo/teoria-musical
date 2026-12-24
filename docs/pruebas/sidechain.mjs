// Prueba la P2.10 «Sidechain» (propuesta aprobada: https://claude.ai/artifact/X1Hct5c2Zy3PXHwigZBdy2) y el nivel 8 de la
// práctica Dinámica, a 375 px en claro y oscuro (las partes corren a la vez):
//  - node: código P2.10, catálogo, banco, 16 pasos y sus códigos (L19, S14), código de tu camino, las cuentas y el nivel 8;
//  - audio (Tone.Offline): lo que suena = lo que se dibuja (también con golpes seguidos), el umbral baja lo que dice, el
//    bombo mudo sigue mandando, el clic del ataque en cero, el nivel 8 al mismo volumen, la reverb que se aparta de la voz;
//  - los 16 pasos sin errores ni scroll de lado; las zonas; L19; S14 en oro, listo, rojo y arrastrando; el fantasma; S7;
//  - Entrenar: el nivel 8 cerrado sin la P2.10 y, abierto, enseña cómo respira en la respuesta.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/sidechain.mjs [carpeta-de-capturas]   (SOLO=audio1,claro)
import { createRequire } from 'node:module'
import { renderLlave } from './render-llave.mjs'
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
const { FUENTES_LLAVE, curvaRespira, huecoS, sidechain } = await import('../../src/theory/sidechain.js')
await import('../../src/theory/oido.js') // primero: oidoDinamica.js se importa vía oido.js
const { AGACHA, respiraDe } = await import('../../src/theory/oidoDinamica.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.10', codigoLeccion('14.10') === 'P2.10', codigoLeccion('14.10'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 14.4', CATALOGO['14.10']?.requiere.join() === '14.4')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas', banco['14.10']?.length === 3)
  const { codigoPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const leccion = getLeccion('14.10')
  const codigos = leccion.pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L19 S3 O2 S14 O3 S3 S7 S14 L2 S14 L2 O2 O8 L1 X1', codigos)
  comprobar(r, 'ninguna pregunta con `sonido` suelto', !leccion.pasos.some((p) => p.tipo === 'elegir' && p.rondas.some((x) => x.sonido)))
  comprobar(r, 'S14: puntúa al soltar, no con el fantasma', puedeFallar(leccion.pasos[4]) && puedeFallar(leccion.pasos[8]) && !puedeFallar(leccion.pasos[10]))
  const { fallaRespira } = { fallaRespira: ({ baja, release }, m) => baja < m.baja[0] || baja > m.baja[1] || release < m.release[0] || release > m.release[1] }
  comprobar(r, 'S14: las soluciones cumplen su meta', [4, 8].every((i) => leccion.pasos[i].objetivo.rondas.every((x) => !fallaRespira(x.solucion, x.meta) && fallaRespira(leccion.pasos[i].efecto, x.meta))))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 14.10', ORDEN.includes('14.10') && VERSIONES.at(-1) === ORDEN.length)

  comprobar(r, 'hueco a 120 BPM = 500 ms', Math.abs(huecoS([0, 4, 8, 12], 120) - 0.5) < 1e-9)
  const c = curvaRespira({ baja: 12, release: 0.42 })
  comprobar(r, 'curva: llega a −12 y vuelve a 0', Math.abs(Math.min(...c.map((p) => p.db)) + 12) < 0.01 && Math.max(...c.map((p) => p.db)) === 0)
  comprobar(r, 'curva: con 1,2 s no alcanza a volver', curvaRespira({ baja: 12, release: 1.2 }).filter((p) => p.x > 0.02).every((p) => p.db < -2))
  comprobar(r, 'curva sin golpes: plana', curvaRespira({ baja: 12 }, { golpes: [] }).every((p) => p.db === 0))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('dinamica')
  comprobar(r, 'Dinámica: 8 niveles, el 8 con la 14.10', m.niveles === 8 && m.requiereNivel[8] === '14.10')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 30; k++) {
      const p = m.generar(8, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const e = p.sonido.efectos?.acordes?.[0]
      const bien = p.item === 'quieto' ? !e && !p.respira : e?.tipo === 'sidechain' && e.baja === AGACHA[d - 1] && p.respira
      if (!bien || !p.explicacion || /undefined|NaN/.test(p.explicacion)) raros.push(p.item)
    }
  comprobar(r, 'nivel 8: las cuatro respuestas, con su dibujo', raros.length === 0 && salieron.size === 4, raros.join())
}

const db = (x) => 20 * Math.log10(x + 1e-9)
const rms = (d) => db(Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length))

async function audio(parte) {
  const r = (resultados.audio ??= {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const medir = (o) => renderLlave(page, BASE, o)
  /** La ganancia medida contra la del dibujo, en 48 tramos (sin el del golpe, donde cambia muy deprisa): el peor (dB). */
  const contraDibujo = async (v, { fuente = 'house', canal = 'acordes', golpes = [0, 4, 8, 12], bpm = 120, groove = null, seco = null } = {}) => {
    seco ??= await medir({ fuente, groove, solo: [canal] })
    const con = await medir({ fuente, groove, solo: [canal], efectos: { [canal]: [sidechain(v)] } })
    const c = curvaRespira(v, { golpes, bpm, n: 960 })
    const N = 48
    const L = seco.datos.length
    let peor = 0
    for (let i = 0; i < N; i++) {
      if (golpes.includes(i / 3)) continue
      const de = ({ datos }) => rms(datos.slice(Math.floor((i / N) * L), Math.floor(((i + 1) / N) * L)))
      const pts = c.filter((p) => p.x >= i / N && p.x < (i + 1) / N)
      const dibujado = 10 * Math.log10(pts.reduce((s, p) => s + 10 ** (p.db / 10), 0) / pts.length)
      peor = Math.max(peor, Math.abs(de(con) - de(seco) - dibujado))
    }
    return peor
  }
  if (parte === 1) {
    const seco = await medir({ solo: ['acordes'] })
    for (const v of [{ baja: 14, release: 0.4 }, { baja: 14, release: 1.1 }, { umbral: -20, ratio: 4, release: 0.3, ataque: 0.04 }]) {
      const peor = await contraDibujo(v, { seco })
      comprobar(r, `suena como se dibuja, con el bombo mudo: ${JSON.stringify(v)}`, peor < 0.6, `${peor.toFixed(2)} dB`)
    }
    const golpes = [0, 1, 2, 3, 8, 10, 12, 14]
    const groove = [...FUENTES_LLAVE.house.groove.filter((e) => e.nota !== 'kick'), ...golpes.map((p) => ({ nota: 'kick', inicio: p, velocity: 0.8 }))]
    const seguidos = await contraDibujo({ baja: 12, release: 0.2 }, { golpes, groove })
    comprobar(r, 'con bombos seguidos también', seguidos < 1, `${seguidos.toFixed(2)} dB`)
    const trap = await contraDibujo({ baja: 7, release: 0.12 }, { fuente: 'trap', canal: '808', golpes: [0, 6, 10], bpm: 140 })
    comprobar(r, 'el 808 con el bombo', trap < 0.8, `${trap.toFixed(2)} dB`)
  } else if (parte === 2) {
    // Nivel 8: al mismo volumen.
    const seco = rms((await medir({ solo: ['acordes'] })).datos)
    for (const [tipo, d] of [['rapido', 1], ['tiempo', 1], ['nunca', 1], ['tiempo', 4]]) {
      const con = rms((await medir({ solo: ['acordes'], efectos: { acordes: [respiraDe(tipo, d)] } })).datos)
      comprobar(r, `nivel 8, ${tipo} (dif. ${d}): mismo volumen`, Math.abs(con - seco) < 1.5, `${(con - seco).toFixed(2)} dB`)
    }
    const picos = (await medir({ efectos: { acordes: [respiraDe('nunca', 1)] } })).datos.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
    comprobar(r, 'nivel 8: sin pasarse del techo', picos < 1, picos.toFixed(2))
  } else {
    // El clic del ataque en cero: agudos (> 1,5 kHz) en el golpe, con el bajo solo.
    const agudos = async (ataque) => {
      const { sr, datos: d } = await medir({ fuente: 'sub', solo: ['808'], efectos: { 808: [sidechain({ baja: 14, ataque, release: 0.4 })] } })
      const a = Math.exp((-2 * Math.PI * 1500) / sr)
      let [y1, x1, y2] = [0, 0, 0]
      const h = d.map((x) => {
        const u = a * (y1 + x - x1)
        x1 = x
        const v = a * (y2 + u - y1)
        y1 = u
        y2 = v
        return v
      })
      return db(Math.max(...h.slice(Math.round(0.499 * sr), Math.round(0.506 * sr)).map(Math.abs)))
    }
    const [clic, limpio] = [await agudos(0.0005), await agudos(0.005)]
    comprobar(r, 'ataque en cero: clic 12 dB más fuerte que con 5 ms', clic > limpio + 12, `${clic.toFixed(1)} ${limpio.toFixed(1)}`)
    // La reverb que se aparta: más baja mientras canta, igual en el hueco.
    const { espacio } = await import('../../src/theory/espacios.js')
    const bus = (despues) => ({ efecto: espacio('hall', { decay: 3 }), envios: { voz: 0.8 }, ...(despues ? { despues } : {}) })
    const seca = (await medir({ fuente: 'voz', vueltas: 1 })).datos
    const cola = async (b) => (await medir({ fuente: 'voz', vueltas: 1, bus: b })).datos.map((x, i) => x - seca[i])
    const [normal, aparta] = [await cola(bus()), await cola(bus([sidechain({ canal: 'voz', sigue: true, umbral: -32, ratio: 4, ataque: 0.02, release: 0.35 })]))]
    const tramo = (d, a, z) => rms(d.slice(Math.floor(a * d.length), Math.floor(z * d.length)))
    const canta = tramo(aparta, 0.27, 0.31) - tramo(normal, 0.27, 0.31)
    const hueco = tramo(aparta, 0.47, 0.5) - tramo(normal, 0.47, 0.5)
    comprobar(r, 'la reverb baja 6 dB o más mientras canta', canta < -6, canta.toFixed(1))
    comprobar(r, 'y vuelve en el hueco', Math.abs(hueco) < 1.5, hueco.toFixed(1))
  }
  await browser.close()
}

async function pantallas(tema, mitad) {
  const r = (resultados[tema] ??= {})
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
    await preparar({ lecciones: { '14.10': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.10/guiada')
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
  /** Gira hasta que la perilla diga algo que cumpla (o se acabe el recorrido). */
  const girarHasta = async (id, tecla, cumple) => {
    await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
    for (let i = 0; i < 110; i++) {
      if (cumple(Number((await texto(id)).match(/[\d.,]+/)?.[0].replace(',', '.')))) return
      await page.keyboard.press(tecla)
    }
  }
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const estado = () => page.locator('[data-respira]').getAttribute('data-respira')
  const suena = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 6000 }).then(() => true, () => false)

  if (mitad === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`14.10-paso-${String(n).padStart(2, '0')}`)
    }
    // L19: el bombo mudo y el cable que late.
    await irAlPaso(1)
    await page.locator('[data-tocar-llave="compresor"]').click()
    await espera(900)
    comprobar(r, 'L19: «Acordes agachados» suena', (await page.locator('[data-tocar-llave="compresor"][aria-pressed="true"]').count()) === 1)
    await foto('14.10-llave')
    // S3: el umbral pasa por las tres zonas.
    await irAlPaso(2)
    await page.locator('[data-panel-play]').click()
    await girarHasta('umbral', 'ArrowDown', (x) => x >= 7)
    comprobar(r, 'umbral −7: «Ni se nota»', await oida('Ni se nota'), await texto('umbral'))
    await girarHasta('umbral', 'ArrowDown', (x) => x >= 12)
    comprobar(r, 'umbral −12: «Se siente»', await oida('Se siente'), await texto('umbral'))
    await girarHasta('umbral', 'ArrowDown', (x) => x >= 22)
    comprobar(r, 'umbral −22: «Bombea»', await oida('Bombea'), await texto('umbral'))
    await foto('14.10-umbral')
    // S3: el ataque, con «Solo el bajo».
    await irAlPaso(6)
    await page.locator('[data-panel-play]').click()
    comprobar(r, 'ataque: «Hace clic» solo cuenta con el bajo solo', !(await girar('ataque', 'Home').then(() => page.locator('[data-zona-efecto="Hace clic"][data-oida]').waitFor({ timeout: 1800 }).then(() => true, () => false))))
    await page.locator('[data-ab="solo"]').click()
    comprobar(r, 'ataque en cero: «Hace clic»', await oida('Hace clic'), await texto('ataque'))
    await girarHasta('ataque', 'ArrowUp', (x) => x >= 5)
    comprobar(r, 'ataque 5 ms: «Limpio»', await oida('Limpio'), await texto('ataque'))
    await girar('ataque', 'End')
    comprobar(r, 'ataque lento: «Llega tarde»', await oida('Llega tarde'), await texto('ataque'))
    await foto('14.10-ataque')
  } else {
    // S14: primero de más de lento = oro; arrastrando el punto = bien.
    await irAlPaso(4)
    comprobar(r, 'S14: sin oírlo no se comprueba', await boton().isDisabled())
    await page.locator('[data-panel-play]').click()
    comprobar(r, 'S14: sonando se puede comprobar', await suena())
    await girarHasta('baja', 'ArrowUp', (x) => x >= 12)
    await boton().click()
    await espera(300)
    comprobar(r, 'S14: lento = oro «No alcanzan a volver»', (await estado()) === 'aviso-lento' && /No alcanzan/.test(await info()), await info())
    await foto('14.10-respira-oro')
    await page.locator('[data-dibujo-respira]').scrollIntoViewIfNeeded()
    const p = await page.locator('[data-punto-respira]').boundingBox()
    const dib = await page.locator('[data-dibujo-respira]').boundingBox()
    await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2)
    await page.mouse.down()
    // La mitad del regreso a 0,21 s de un compás de 2 s (12 px de margen de 300).
    await page.mouse.move(dib.x + dib.width * ((12 + (0.215 / 2) * 276) / 300), p.y + p.height / 2, { steps: 6 })
    await page.mouse.up()
    const ms = Number((await texto('release')).match(/\d+/)?.[0])
    comprobar(r, 'S14: arrastrar el punto mueve el release', ms >= 380 && ms <= 460, String(ms))
    await boton().click()
    await espera(300)
    comprobar(r, 'S14: a tiempo = bien', (await estado()) === 'bien' && /Respira/.test(await info()), await info())
    await foto('14.10-respira-bien')
    // S14 con el 808: dos fallos = rojo con la solución.
    await irAlPaso(8)
    await page.locator('[data-panel-play]').click()
    await suena()
    await boton().click()
    await espera(250)
    comprobar(r, '808: sin bajar = oro «sigue encima»', /sigue encima/.test(await info()), await info())
    await girar('baja', 'End')
    await boton().click()
    await espera(400)
    comprobar(r, '808: segundo fallo = rojo y la curva buena', (await estado()) === 'rojo' && /120 ms/.test(await texto('release')) && (await page.locator('[data-otra-curva]').count()) === 1, await texto('release'))
    await foto('14.10-808-rojo')
    // S7: baja y release.
    await irAlPaso(7)
    await page.locator('[data-ab="original"]').click()
    await page.locator('[data-ab="tuyo"]').click()
    await girar('baja', 'End')
    await boton().click()
    await espera(300)
    comprobar(r, 'iguala: «el original se hunde menos»', /hunde menos/.test(await info()), await info())
    await girarHasta('baja', 'ArrowDown', (x) => x <= 14)
    await boton().click()
    await espera(300)
    comprobar(r, 'iguala: «Era −14 dB»', /Igual! Era .14 dB/.test(await info()), await info())
    await boton().click()
    await espera(400)
    comprobar(r, 'iguala: la segunda ronda gira el Release', /700 ms/.test(await texto('release')), await texto('release'))
    await foto('14.10-iguala')
    // El bombo fantasma.
    await irAlPaso(10)
    await page.locator('[data-panel-play]').click()
    await page.locator('[data-paso-llave="7"]').click()
    await page.locator('[data-paso-llave="13"]').click()
    comprobar(r, 'fantasma: con el bombo sonando no basta', await boton().isDisabled())
    await page.locator('[data-bombo="mudo"]').click()
    comprobar(r, 'fantasma: mudo y con otra llave = listo', (await suena()) && (await estado()) === 'listo' && /fantasma/.test(await info()), await info())
    await foto('14.10-fantasma')

    // Entrenar › Dinámica: nivel 8.
    const datosOido = { version: 1, dias: {}, mejorRacha: 0, modos: { dinamica: { v: 2, nivel: 8, nivelMax: 8, ventana: [], ajustes: {} } } }
    const previas = Object.fromEntries(['14.4', '14.5', '14.6', '14.9'].map((id) => [id, { completada: true }]))
    await preparar({ lecciones: previas, retos: {} }, {}, datosOido)
    await page.goto(BASE + '#/oido/dinamica')
    await page.reload()
    await espera(900)
    comprobar(r, 'nivel 8 cerrado sin la P2.10: empieza en el 7', /Nv\s*7/.test(await page.locator('body').textContent()))
    await preparar({ lecciones: { ...previas, '14.10': { completada: true } }, retos: {} }, { admin: true }, datosOido)
    await page.goto(BASE + '#/oido/dinamica')
    await page.reload()
    await espera(900)
    await foto('dinamica-arranque-8')
    await boton().click()
    let vistas = 0
    for (let k = 0; k < 4 && !vistas; k++) {
      const pista = page.locator('[data-opcion][data-pista]')
      await pista.waitFor({ timeout: 15000 }).catch(() => null)
      const buena = await pista.getAttribute('data-opcion').catch(() => null)
      if (!buena) break
      await page.locator(`[data-opcion="${buena}"]`).click()
      await espera(500)
      comprobar(r, `nivel 8: acertar (${k + 1})`, /Correcto/.test(await info()), `${buena} ${await info()}`)
      // «No se agachan» no tiene nada que dibujar: se pasa a la siguiente.
      if (buena === 'quieto') await boton().click()
      else vistas = await page.locator('[data-curva-respuesta] [data-dibujo-respira]').count()
    }
    comprobar(r, 'nivel 8: la respuesta enseña cómo respira', vistas === 1)
    await foto('dinamica-nivel-8')
  }
  comprobar(r, `sin errores de página (${mitad})`, errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = {
  datos: () => datos(),
  audio1: () => audio(1),
  audio2: () => audio(2),
  audio3: () => audio(3),
  claro1: () => pantallas('claro', 1),
  claro2: () => pantallas('claro', 2),
  oscuro1: () => pantallas('oscuro', 1),
  oscuro2: () => pantallas('oscuro', 2),
}
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]()))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
