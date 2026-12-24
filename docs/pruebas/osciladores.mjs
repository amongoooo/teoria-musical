// Prueba la P3.2 «Osciladores juntos» (propuesta aprobada: https://claude.ai/artifact/KbmZY6ACCKfJDVKmf6ghrm) y el nivel 4 de
// Timbre, a 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (L22, S19, S20), código de tu camino y las cuentas de theory/capas.js;
//  - audio (Tone.Offline): misma energía en todas, dos iguales = +6 dB y su contraria = silencio, el latido que suena = el que
//    dice la pantalla, los lados y el techo;
//  - los 16 pasos sin errores ni scroll de lado; L22; S19 (zonas; bajo en oro, verde y rojo); S20 (zonas, afinar, igualar); Timbre.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/osciladores.mjs [carpeta-de-capturas]   (SOLO=audio,claro)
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
const db = (x) => 20 * Math.log10(x + 1e-9)
const { con, encimadas, fallaBajo, fallaSep, fuerza, latidos, queSuena, todasLasVoces, unisono, vocesDe, ZONAS_CAPAS } = await import('../../src/theory/capas.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.2', codigoLeccion('13.2') === 'P3.2', codigoLeccion('13.2'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 13.1', CATALOGO['13.2']?.requiere.join() === '13.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.2']?.length === 3)
  const { codigoPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.2')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L2 L22 S19 O2 L2 S20 S20 O2 S20 S7 L2 S19 L5 L1 X1', codigos)
  comprobar(r, 'puntúan afinar, igualar y el bajo; explorar no', [3, 6, 9].every((i) => !puedeFallar(pasos[i])) && [7, 10, 12].every((i) => puedeFallar(pasos[i])))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 13.2', ORDEN.includes('13.2') && VERSIONES.at(-1) === ORDEN.length)
  comprobar(r, 'latidos: 12 cents en La3 ≈ 1,5; cada octava, el doble', Math.abs(latidos(220, 12) - 1.525) < 0.01 && Math.abs(latidos(440, 12) / latidos(220, 12) - 2) < 1e-9)
  comprobar(r, 'octava: 4 de 8 caen juntas; quinta: 2, y 3 en medio', encimadas(12).filter((b) => b.de === 'las dos').length === 4 && encimadas(7).filter((b) => b.de === 'las dos').length === 2 && encimadas(7).filter((b) => b.de === 2).length === 3)
  comprobar(r, 'juntas = una sola voz', vocesDe({ voces: 7, sep: 0 }).filter((v) => v.nivel).length === 1 && todasLasVoces(unisono(7, 20)).every((v) => v.nivel > 0))
  comprobar(r, 'fuerza: juntas 1, contrarias 0', fuerza([0, 0]) === 1 && fuerza([0, 0.5]) < 1e-9)
  comprobar(r, 'bajo: late, solo, bien', [[7, 3], [1, 1], [7, 1], [3, 1]].map(([a, b]) => fallaBajo([{ voces: a }, { voces: b }])).join() === 'late,solo,,')
  const { solucion, avisos, capas } = pasos[12].objetivo
  comprobar(r, 'bajo: empieza mal, la solución pasa, cada falla tiene aviso', fallaBajo(capas) && !fallaBajo(solucion.map((voces) => ({ voces }))) && avisos.late && avisos.solo)
  comprobar(r, 'igualar: hacia dónde', fallaSep(80, 20) === 'junto' && fallaSep(12, 60) === 'separado' && fallaSep(24, 20) === null && pasos[10].objetivo.rondas.every((x) => fallaSep(x.inicial, x.valor)))
  comprobar(r, 'afinar: empieza chueca y cabe', pasos[7].objetivo.rondas.every((x) => Math.abs(x.de) > 3 && x.rango[0] < -3 && x.rango[1] > 3 && x.de > x.rango[0] && x.de < x.rango[1]))
  const c = pasos[3].objetivo
  comprobar(r, 'capas: al empezar no cumple ninguna', c.zonas.every((z) => !ZONAS_CAPAS[z.suena](queSuena(c.capas))))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 4 niveles, el 4 con la 13.2', m.niveles === 4 && m.requiereNivel[4] === '13.2')
  const raros = []
  for (let n = 1; n <= 4; n++) {
    const salieron = new Set()
    for (let d = 1; d <= 5; d++)
      for (let k = 0; k < 40; k++) {
        const p = m.generar(n, { dificultad: d }, null, { items: {}, nuevos: [] })
        salieron.add(p.item)
        if (!m.opciones(n).some((o) => o.id === p.item) || !p.onda || /undefined|NaN/.test(p.explicacion)) raros.push(`${n}/${d}`)
      }
    if (salieron.size !== m.opciones(n).length) raros.push(`nivel ${n}: ${[...salieron]}`)
  }
  comprobar(r, 'Timbre: todas las respuestas salen', raros.length === 0, raros.join())
  comprobar(r, 'Timbre: lo nuevo del nivel 4', m.elementosNuevos(4).join() === 'nada,octava,otra,unisono')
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
      }, segundos, 2)
      return { sr: buf.sampleRate, d: Array.from(buf.getChannelData(0)), der: Array.from(buf.getChannelData(1)) }
    },
    { sonido, segundos },
  )
}

async function audio() {
  const r = (resultados.audio = {})
  const { notaOnda, lineaOnda } = await import('../../src/theory/ondas.js')
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const rms = (sr, d, a = 0.3, b = 3.3) => {
    const s = d.slice(Math.round(a * sr), Math.round(b * sr))
    return Math.sqrt(s.reduce((x, y) => x + y * y, 0) / s.length)
  }
  const nota = (onda, extra = {}) => render(page, notaOnda(onda, { nota: 'A3', duracion: 3.6, ...extra }), 3.8)
  const total = ({ sr, d, der }) => Math.sqrt((rms(sr, d) ** 2 + rms(sr, der) ** 2) / 2)
  const una = total(await nota('sierra'))
  const niveles = {}
  for (const [k, v] of Object.entries({
    'una capa': { capas: [{ forma: 'sierra' }] },
    'iguales sin crudo': con({}),
    'octava arriba': con({ octava: 1 }),
    'octava abajo': con({ octava: -1 }),
    quinta: con({ semis: 7 }),
    'seno abajo': { capas: [{ forma: 'sierra' }, { forma: 'seno', octava: -1 }] },
    'dos a 16': unisono(2, 16),
    'siete a 34': unisono(7, 34),
    'siete a los lados': unisono(7, 24, { lado: 1 }),
  })) niveles[k] = +(db(total(await nota(v))) - db(una)).toFixed(2)
  comprobar(r, `misma energía (±1 dB) ${JSON.stringify(niveles)}`, Object.values(niveles).every((x) => Math.abs(x) < 1))
  const crudas = []
  for (const l of [[0.7], [0.7, 0.7], [0.7, -0.7]]) crudas.push(db(total(await nota({ capas: l.map((nivel) => ({ forma: 'sierra', nivel })), crudo: true }))))
  comprobar(r, 'dos iguales = +6 dB; volteada = silencio', Math.abs(crudas[1] - crudas[0] - 6.02) < 0.1 && crudas[2] < -80, crudas.map((x) => x.toFixed(1)).join())
  // El latido: la fuerza de la fundamental, cuadro por cuadro, contra la que dice theory/capas.js.
  const envolvente = ({ sr, d }, hz) => {
    const n = Math.round((sr * 10) / hz)
    return Array.from({ length: Math.floor((3 * sr) / n) }, (_, k) => {
      let [re, im] = [0, 0]
      const i0 = Math.round(0.3 * sr) + k * n
      for (let i = 0; i < n; i++) {
        re += d[i0 + i] * Math.cos((2 * Math.PI * hz * (i0 + i)) / sr)
        im += d[i0 + i] * Math.sin((2 * Math.PI * hz * (i0 + i)) / sr)
      }
      return Math.hypot(re, im)
    })
  }
  const minimos = (e) => {
    const tope = Math.max(...e)
    return e.filter((x, i) => i && i < e.length - 1 && x < e[i - 1] && x <= e[i + 1] && x < tope * 0.4).length
  }
  const la3 = envolvente(await nota(unisono(2, 16)), 220)
  const la4 = envolvente(await nota(unisono(2, 16), { nota: 'A4' }), 440)
  comprobar(r, 'late lo que dice (16 cents: 2 por segundo en La3, 4 en La4)', Math.abs(minimos(la3) - 3 * latidos(220, 16)) < 1.3 && Math.abs(minimos(la4) - 3 * latidos(440, 16)) < 1.3, `${minimos(la3)} ${minimos(la4)}`)
  comprobar(r, 'se borra de verdad en el valle', Math.min(...la3) < Math.max(...la3) * 0.12)
  const lados = await nota(unisono(7, 24, { lado: 1 }))
  const centro = await nota(unisono(7, 24))
  const dif = (x) => rms(x.sr, x.d.map((y, i) => y - x.der[i])) / rms(x.sr, x.d)
  const [dos, m] = [await nota(unisono(2, 16, { lado: 1 })), db(total(await nota(unisono(2, 16, { lado: 0.5 })))) - db(una)]
  comprobar(r, 'dos voces: una a cada lado, y a medio camino igual de fuertes', Math.abs(db(rms(dos.sr, dos.d)) - db(rms(dos.sr, dos.der))) < 0.5 && Math.abs(m) < 1, `${m}`)
  comprobar(r, 'al centro = igual en los dos oídos; a los lados, no, y parejo', dif(centro) < 1e-4 && dif(lados) > 0.4 && Math.abs(db(rms(lados.sr, lados.d)) - db(rms(lados.sr, lados.der))) < 1.5, `${dif(centro)} ${dif(lados)}`)
  const picos = []
  for (const s of [lineaOnda(unisono(7, 34), { beat: true }), notaOnda(unisono(7, 34), { nota: ['A3', 'C4', 'E4'] }), notaOnda(con({ octava: 1 }))]) picos.push((await render(page, s, 2.8)).d.reduce((m, x) => Math.max(m, Math.abs(x)), 0))
  comprobar(r, 'sin pasarse del techo', picos.every((p) => p < 0.98), picos.map((p) => p.toFixed(2)).join())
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
  const leccion = '13.2'
  const irAlPaso = async (n) => {
    await preparar({ lecciones: { [leccion]: { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/' + leccion + '/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const play = () => page.locator('[data-panel-play]').click()
  const oir = async (id) => {
    await page.locator(`[data-ab="${id}"]`).click()
    await espera(800)
  }
  /** Arrastra la tira de una fracción a otra (0–1 de su ancho útil). */
  const jalar = async (a, b) => {
    const t = page.locator('[data-tira]')
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(60)
    const c = await t.boundingBox()
    const x = (f) => c.x + ((22 + f * 256) / 300) * c.width
    await page.mouse.move(x(a), c.y + c.height * 0.4)
    await page.mouse.down()
    await page.mouse.move(x(b), c.y + c.height * 0.4, { steps: 6 })
    await page.mouse.up()
  }
  const cents = async () => parseInt(await page.locator('[data-cents]').textContent())

  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
    await foto(`13.2-paso-${String(n).padStart(2, '0')}`)
  }
  await irAlPaso(1)
  comprobar(r, 'dos iguales: se dibuja la suma', (await page.locator('[data-dibujo-onda="suma"]').count()) === 3)
  // L22.
  await irAlPaso(2)
  await page.locator('[data-suma="octava"]').click()
  await espera(500)
  comprobar(r, 'L22: la octava, 4 en oro, y suena', (await page.locator('[data-barra="las dos"]').count()) === 4 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1)
  await foto('13.2-octava')
  await page.locator('[data-suma="quinta"]').click()
  await espera(500)
  comprobar(r, 'L22: la quinta, 3 en medio', (await page.locator('[data-barra="2"]').count()) === 3)
  await foto('13.2-quinta')
  // S19 explorar.
  await irAlPaso(3)
  const volumen = async (k, tecla, veces) => {
    await page.locator(`[data-perilla="volumen-${k}"] [role="slider"]`).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  await volumen(2, 'ArrowUp', 14)
  comprobar(r, 'S19: el seno abajo = Con piso', await oida('Con piso'))
  await volumen(3, 'ArrowUp', 12)
  comprobar(r, 'S19: los tres = Lleno', await oida('Lleno'))
  await foto('13.2-capas')
  await volumen(2, 'ArrowDown', 14)
  comprobar(r, 'S19: sin el de abajo = Con brillo, y listo', (await oida('Con brillo')) && (await listo()))
  await page.locator('[data-capa="3"] [data-opcion-capa="cuadrada"]').click()
  comprobar(r, 'S19: cambia la onda', (await page.locator('[data-capa="3"] [data-opcion-capa="cuadrada"]').getAttribute('aria-pressed')) === 'true')
  // S20 explorar.
  await irAlPaso(6)
  await play()
  comprobar(r, 'S20: juntas = Quieta', await oida('Quieta'))
  await jalar(0.5, 0.6)
  comprobar(r, 'S20: 20 cents = Ancha', (await cents()) === 20 && (await oida('Ancha')), await cents())
  const d1 = await page.locator('[data-latido] path').getAttribute('d')
  await espera(200)
  comprobar(r, 'S20: el dibujo late mientras suena', d1 !== (await page.locator('[data-latido] path').getAttribute('d')))
  await foto('13.2-latido')
  await jalar(0.6, 0.95)
  comprobar(r, 'S20: 90 cents = Desafinada, y listo', (await cents()) === 90 && (await oida('Desafinada')) && (await listo()))
  // S20 afinar.
  await irAlPaso(7)
  const afinar = () => page.locator('[data-afinar]').getAttribute('data-afinar')
  comprobar(r, 'afinar: sin oírla no se comprueba, y no se ven números', (await boton().isDisabled()) && !/cent/.test(await page.locator('[data-afinar]').textContent()) && !(await page.locator('[data-fija], [data-latido]').count()))
  await play()
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'afinar: «Todavía late» en oro', (await afinar()) === 'aviso' && /Todavía late/.test(await info()), await info())
  await foto('13.2-afinar-oro')
  await jalar(50 / 60, 22 / 60)
  await boton().click()
  await espera(300)
  comprobar(r, 'afinar: junta = bien, y ya se ve la otra', (await afinar()) === 'bien' && (await page.locator('[data-fija]').count()) === 1, await info())
  await foto('13.2-afinar-bien')
  await boton().click()
  await espera(500)
  await play().catch(() => null)
  if (await boton().isDisabled()) await listo()
  if (await boton().isDisabled()) {
    await play()
    await listo()
  }
  await boton().click()
  await espera(250)
  await boton().click()
  await espera(300)
  comprobar(r, 'afinar, ronda 2: dos fallos = rojo', (await afinar()) === 'rojo' && /deja de latir/.test(await info()), await info())
  // S20 con voces.
  await irAlPaso(9)
  await play()
  comprobar(r, 'unísono: 1 = Una', await oida('Una'))
  await page.locator('[data-cuantas="3"]').click()
  comprobar(r, 'unísono: 3 = Gruesa', await oida('Gruesa'))
  await page.locator('[data-cuantas="7"]').click()
  comprobar(r, 'unísono: 7 = Pared, y listo', (await oida('Pared')) && (await listo()))
  await foto('13.2-pared')
  // S7.
  await irAlPaso(10)
  await oir('original')
  comprobar(r, 'S7: del original no se ve la separación', (await page.locator('[data-cents]').textContent()) === '?' && (await boton().isDisabled()))
  await oir('tuyo')
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'S7: «más junto»', /más junto/.test(await info()), await info())
  await jalar(0.9, 0.61)
  await boton().click()
  await espera(300)
  comprobar(r, 'S7: ¡Igual!', /Igual.*20/.test(await info()), `${await cents()} ${await info()}`)
  await foto('13.2-igualar')
  await boton().click()
  await espera(400)
  await oir('original')
  await oir('tuyo')
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'S7: «más separado»', /más separado/.test(await info()), await info())
  await boton().click()
  await espera(300)
  comprobar(r, 'S7: dos fallos = rojo en 60', /Era 60/.test(await info()) && (await page.locator('[data-igualar="rojo"]').count()) === 1, await info())
  // El bajo.
  const bajo = () => page.locator('[data-arreglar]').getAttribute('data-arreglar')
  await irAlPaso(12)
  await play()
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'bajo: el grave late = oro', (await bajo()) === 'aviso-late', await info())
  await foto('13.2-bajo-oro')
  await page.locator('[data-capa="2"] [data-opcion-capa="1"]').click()
  await boton().click()
  await espera(300)
  comprobar(r, 'bajo: una abajo = bien', (await bajo()) === 'bien', await info())
  await foto('13.2-bajo-bien')
  await irAlPaso(12)
  await page.locator('[data-capa="2"] [data-opcion-capa="1"]').click()
  await page.locator('[data-capa="1"] [data-opcion-capa="1"]').click()
  await listo()
  await boton().click()
  await espera(300)
  const uno = await bajo()
  await boton().click()
  await espera(300)
  comprobar(r, 'bajo: todo en una = oro y luego rojo con la buena', uno === 'aviso-solo' && (await bajo()) === 'rojo' && (await page.locator('[data-capa="1"] [data-opcion-capa="7"]').getAttribute('aria-pressed')) === 'true', uno)
  // ¿Qué le sumaron?: la respuesta trae las voces.
  await irAlPaso(4)
  await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: 'Una octava arriba' }).click()
  await boton().click()
  await espera(400)
  comprobar(r, '¿Qué le sumaron?: la respuesta enseña las capas', (await page.locator('[data-curva-respuesta] [data-dibujo-onda="capas"]').count()) === 1)
  await foto('13.2-que-sumaron')

  // Entrenar › Timbre, nivel 4.
  await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 4, nivelMax: 4, ventana: [], ajustes: {} } } })
  await page.goto(BASE + '#/oido/timbre')
  await page.reload()
  await espera(900)
  await foto('timbre-4-arranque')
  await boton().click()
  const pista = page.locator('[data-opcion][data-pista]')
  await pista.waitFor({ timeout: 15000 }).catch(() => null)
  const buena = await pista.getAttribute('data-opcion').catch(() => null)
  await foto('timbre-4')
  await page.locator(`[data-opcion="${buena}"]`).click()
  await espera(500)
  comprobar(r, 'Timbre 4: acertar enseña las voces', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-onda="capas"]').count()) === 1, `${buena} ${await info()}`)
  await foto('timbre-4-respuesta')
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]()))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
