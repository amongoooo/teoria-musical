// Prueba la P3.3 «El filtro del sinte» (propuesta aprobada: https://claude.ai/artifact/D41kBjMhD1kK1tJdvhpLJw) y el nivel 5 de
// Timbre, a 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (L23, S21), código de tu camino y las cuentas de theory/filtro.js;
//  - audio (Tone.Offline): los armónicos que suenan = los que dibuja la curva (4 tipos, 12 y 24 dB, con pico y siguiendo a la
//    nota), misma energía con `igual`, el tope de la resonancia y el acorde que deja sitio;
//  - los 16 pasos sin errores ni scroll de lado; L23; S21 (zonas, atrapar, igualar, seguir, sitio, en oro, verde y rojo); Timbre.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/filtro.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1: 6 partes, claro1…oscuro3; en paralelo, de 3 en 3)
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
const F = await import('../../src/theory/filtro.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.3', codigoLeccion('13.3') === 'P3.3', codigoLeccion('13.3'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 13.1 y 14.2', CATALOGO['13.3']?.requiere.join() === '13.1,14.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.3']?.length === 3)
  const { codigoPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.3')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L23 S21 S7 S21 S21 O2 S7 L1 O2 S21 S21 S21 L5 L1 X1', codigos)
  comprobar(r, 'puntúan igualar, seguir y sitio; explorar y atrapar no', [2, 4, 5, 10].every((i) => !puedeFallar(pasos[i])) && [3, 7, 11, 12].every((i) => puedeFallar(pasos[i])))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 13.3', ORDEN.includes('13.3') && VERSIONES.at(-1) === ORDEN.length)
  const g = (filtro, f, hz) => F.enDb(F.respuesta(filtro, f, hz).ganancia)
  comprobar(r, 'pendiente: 12 y 24 dB por octava', Math.abs(g({ corte: 300 }, 1200) - g({ corte: 300 }, 2400) - 12) < 0.6 && Math.abs(g({ corte: 300, pend: 24 }, 1200) - g({ corte: 300, pend: 24 }, 2400) - 24) < 1.2)
  comprobar(r, 'resonancia al 100 %: unos 21 dB justo en el corte', Math.abs(g({ corte: 1000, reso: 1 }, 1000) - 20.8) < 0.2)
  comprobar(r, 'sigue al 100 %: los mismos armónicos en cada nota', Math.abs(g({ corte: 1000, sigue: 1 }, 660, 220) - g({ corte: 1000, sigue: 1 }, 2640, 880)) < 0.3)
  const cerrado = [1, 2, 3].map((k) => F.respuesta({ corte: 230, pend: 24 }, 220 * k, 220).ganancia / k)
  comprobar(r, 'cerrado, casi un seno: el 2.º armónico, menos del 10 %', cerrado[1] < cerrado[0] * 0.1 && cerrado[2] < cerrado[0] * 0.02, cerrado.map((x) => x.toFixed(3)).join())
  comprobar(r, 'armónicos: 330 es el 3 (Mi) de La2; en medio, ninguno', F.armonicoEn(332, 110) === 3 && F.notaArmonico(3, 110) === 'Mi' && F.armonicoEn(385, 110) === null && F.armonicoEn(110, 110) === null)
  comprobar(r, 'igualar: hacia dónde', F.fallaPunto({ corte: 5000, reso: 0 }, { corte: 500, reso: 0 }) === 'tapado' && F.fallaPunto({ corte: 300, reso: 0 }, { corte: 2600, reso: 0 }) === 'abierto' && F.fallaPunto({ corte: 1000, reso: 0.1 }, { corte: 1000, reso: 0.7 }) === 'pico' && F.fallaPunto({ corte: 1100, reso: 0.7 }, { corte: 1000, reso: 0.75 }) === null)
  comprobar(r, 'igualar: empiezan mal', [3, 7].every((i) => pasos[i].objetivo.rondas.every((x) => F.fallaPunto({ reso: x.reso, ...x.inicial }, x))))
  const [sigue, sitio] = [pasos[11].objetivo, pasos[12].objetivo]
  comprobar(r, 'seguir y sitio: empiezan mal, la solución pasa, con aviso', F.fallaSigue(0) === 'apaga' && F.fallaSigue(2) === 'grita' && !F.fallaSigue(1) && sigue.avisos.apaga && sigue.avisos.grita && F.fallaSitio(sitio.inicial) === 'tapa' && F.fallaSitio(100) === 'perdido' && !F.fallaSitio(sitio.solucion) && sitio.avisos.tapa && sitio.avisos.perdido)

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 5 niveles, el 5 con la 13.3', m.niveles === 5 && m.requiereNivel[5] === '13.3')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(5, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (!m.opciones(5).some((o) => o.id === p.item) || !p.onda.filtro?.igual || /undefined|NaN/.test(p.explicacion)) raros.push(d)
    }
  comprobar(r, 'Timbre 5: todas las respuestas salen, al mismo volumen', raros.length === 0 && salieron.size === 4, raros.join())
  comprobar(r, 'Timbre: lo nuevo del nivel 5', m.elementosNuevos(5).join() === 'libre,cerrado,pico,cuerpo')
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
  const { con } = await import('../../src/theory/capas.js')
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const rms = ({ sr, d }, a = 0.3, b = 1.3) => {
    const s = d.slice(Math.round(a * sr), Math.round(b * sr))
    return Math.sqrt(s.reduce((x, y) => x + y * y, 0) / s.length)
  }
  /** La fuerza de `hz` en 1 segundo. */
  const en = ({ sr, d }, hz) => {
    let [re, im] = [0, 0]
    const i0 = Math.round(0.3 * sr)
    for (let i = i0; i < i0 + sr; i++) {
      re += d[i] * Math.cos((2 * Math.PI * hz * i) / sr)
      im += d[i] * Math.sin((2 * Math.PI * hz * i) / sr)
    }
    return (2 * Math.hypot(re, im)) / sr
  }
  const nota = (onda, n = 'A3') => render(page, notaOnda(onda, { nota: n, duracion: 1.6 }), 1.9)
  const HZ = { A3: 220, A5: 880 }
  const sola = { A3: await nota('sierra'), A5: await nota('sierra', 'A5') }
  // Lo que suena, armónico por armónico, contra la curva.
  const lejos = {}
  for (const [k, filtro, n = 'A3'] of [
    ['bajos 12', { corte: 900 }],
    ['bajos 24', { corte: 900, pend: 24 }],
    ['con pico', { corte: 880, reso: 0.8 }],
    ['altos', { tipo: 'altos', corte: 1500, pend: 24 }],
    ['banda', { tipo: 'banda', corte: 1100, reso: 0.45 }],
    ['hueco', { tipo: 'hueco', corte: 1000 }],
    ['sigue a La5', { corte: 1000, sigue: 1 }, 'A5'],
    ['quieto en La5', { corte: 1000 }, 'A5'],
  ]) {
    const onda = { forma: 'sierra', filtro }
    const s = await nota(onda, n)
    const nivel = F.nivelSalida(onda, HZ[n])
    lejos[k] = Math.max(...[1, 2, 3, 4, 5, 6, 8].map((i) => {
      const pide = db(F.respuesta(filtro, i * HZ[n], HZ[n]).ganancia * nivel)
      return pide < -50 ? 0 : Math.abs(db(en(s, i * HZ[n])) - db(en(sola[n], i * HZ[n])) - pide)
    })).toFixed(2)
  }
  comprobar(r, `suena lo que se dibuja (dB de diferencia) ${JSON.stringify(lejos)}`, Object.values(lejos).every((x) => x < 0.8))
  const niveles = {}
  for (const [k, onda] of Object.entries({
    cerrado: F.filtrada({ corte: 360, pend: 24 }),
    pico: F.filtrada({ corte: 1100, reso: 0.9 }),
    altos: F.filtrada({ tipo: 'altos', corte: 1500, pend: 24 }),
    banda: F.filtrada({ tipo: 'banda', corte: 1100, reso: 0.55 }),
    libre: F.filtrada({ corte: 14000 }),
    'dos capas': { ...con({ octava: 1 }), filtro: { corte: 800, igual: true } },
  })) niveles[k] = +(db(rms(await nota(onda))) - db(rms(sola.A3))).toFixed(2)
  comprobar(r, `misma energía con «igual» ${JSON.stringify(niveles)}`, Object.values(niveles).every((x) => Math.abs(x) < 1))
  const silba = db(rms(await nota({ forma: 'sierra', filtro: { corte: 220, reso: 1 } }))) - db(rms(sola.A3))
  comprobar(r, 'la resonancia no pasa de su tope (+3 dB)', silba < 3.4, silba)
  const picos = []
  const { getModoOido } = await import('../../src/theory/oido.js')
  const suena5 = (dificultad) => getModoOido('timbre').generar(5, { dificultad }, null, { items: {}, nuevos: [] }).sonidoDe
  for (const s of [
    ...['pico', 'cuerpo', 'cuerpo', 'cuerpo'].flatMap((id) => [suena5(4)(id), suena5(5)(id)]),
    F.TAPADA,
    lineaOnda(F.filtrada({ tipo: 'altos', corte: 1200, igual: 0.6 })),
  ]) picos.push((await render(page, s, 2.8)).d.reduce((m, x) => Math.max(m, Math.abs(x)), 0))
  comprobar(r, 'sin pasarse del techo', picos.every((p) => p < 0.98), picos.map((p) => p.toFixed(2)).join())
  // «Hazle sitio»: en la zona de la melodía (sus fundamentales y armónicos), ¿cuánto pesa el acorde con cada corte?
  const energia = (onda, notas, corte, desde) => notas.reduce((s, hz) => {
    for (let k = 1; k * hz < 12000; k++) {
      const a = onda === 'cuadrada' && k % 2 === 0 ? 0 : 1 / k
      const x = corte ? F.respuesta(F.filtroSitio(corte), k * hz, hz).ganancia : 1
      if (k * hz >= desde) s += (a * x) ** 2
    }
    return s
  }, 0)
  const total = (o, l) => energia(o, l, null, 0)
  const LA_MENOR = [220, 261.6, 329.6, 440]
  // Niveles de TAPADA: acorde 1, melodía 0,4 (las dos con la misma energía a toda fuerza).
  const peso = (corte) => db(Math.sqrt(energia('sierra', LA_MENOR, corte, 600) / total('sierra', LA_MENOR))) - db(0.4 * Math.sqrt(energia('cuadrada', [659.3], null, 600) / total('cuadrada', [659.3])))
  const cuerpo = (corte) => db(Math.sqrt(energia('sierra', LA_MENOR, corte, 0) / total('sierra', LA_MENOR)))
  const p = [9000, F.SITIO[1], 500, F.SITIO[0], 120].map((c) => `${c}: ${peso(c).toFixed(1)} / ${cuerpo(c).toFixed(1)}`).join(' · ')
  comprobar(r, `sitio (acorde contra melodía sobre 600 Hz / lo que queda del acorde, dB) ${p}`, peso(9000) > 2 && peso(F.SITIO[1]) < -2 && peso(500) < peso(9000) - 6 && cuerpo(500) > -4 && cuerpo(120) < -12, p)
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
  const leccion = '13.3'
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
  /** Arrastra el punto a un corte (Hz) y, si se mueve también, a una resonancia (0–1). `pasos` = qué tan despacio. */
  const arrastrar = async (hz, reso = null, [min, max] = F.RANGO_CORTE, pasos = 6) => {
    const t = page.locator('[data-punto]')
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    const c = await t.boundingBox()
    const x = c.x + ((6 + (Math.log(hz / min) / Math.log(max / min)) * 288) / 300) * c.width
    const y = c.y + ((reso === null ? 80 : 118 - 96 * reso) / 172) * c.height
    await page.mouse.move(c.x + c.width / 2, y)
    await page.mouse.down()
    await page.mouse.move(x, y, { steps: pasos })
    await page.mouse.up()
  }
  const igualar = () => page.locator('[data-igualar]').getAttribute('data-igualar')
  const elegir = async (texto) => page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: texto }).click()

  if (parte === 1) {
  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
    await foto(`13.3-paso-${String(n).padStart(2, '0')}`)
  }
  await irAlPaso(0)
  comprobar(r, 'tres sonidos: tres filtros dibujados', (await page.locator('[data-dibujo-onda="filtro"]').count()) === 3)
  // L23.
  await irAlPaso(1)
  const antes = await page.locator('[data-armonico]').count()
  await page.locator('[data-abre="cerrado"]').click()
  await espera(400)
  comprobar(r, 'L23: al cerrar se van las barras, y suena', (await page.locator('[data-armonico]').count()) < antes / 3 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1)
  await foto('13.3-cerrado')
  // S21: el corte.
  await irAlPaso(2)
  await arrastrar(9000)
  comprobar(r, 'corte: arrastrar lo enciende; Brillante', await oida('Brillante'))
  await arrastrar(1000)
  comprobar(r, 'corte: Tibio', await oida('Tibio'))
  await arrastrar(200)
  comprobar(r, 'corte: Tapado, y listo', (await oida('Tapado')) && (await listo()), await page.locator('[data-corte]').textContent())
  await page.locator('[data-punto]').focus()
  const a = await page.locator('[data-corte]').textContent()
  await page.keyboard.press('ArrowRight')
  comprobar(r, 'corte: también con el teclado', a !== (await page.locator('[data-corte]').textContent()))
  await foto('13.3-corte')
  // S7: el corte.
  await irAlPaso(3)
  await oir('original')
  comprobar(r, 'igualar: del original no se ve el corte', (await page.locator('[data-corte]').textContent()) === '?' && !(await page.locator('[data-punto]').count()) && (await boton().isDisabled()))
  await foto('13.3-original')
  await oir('tuyo')
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'igualar: «más tapado» en oro', (await igualar()) === 'aviso-tapado' && /más tapado/.test(await info()), await info())
  await foto('13.3-igualar-oro')
  await arrastrar(500)
  await boton().click()
  await espera(300)
  comprobar(r, 'igualar: ¡Igual!', (await igualar()) === 'bien' && /Igual.*500 Hz/.test(await info()), await info())
  await foto('13.3-igualar-bien')
  await boton().click()
  await espera(400)
  await oir('original')
  await oir('tuyo')
  await listo()
  await boton().click()
  await espera(300)
  const dos = await igualar()
  await boton().click()
  await espera(300)
  comprobar(r, 'igualar, ronda 2: dos fallos = rojo en su sitio', dos === 'aviso-abierto' && (await igualar()) === 'rojo' && /2\.6 kHz/.test(await info()), await info())
  } else if (parte === 2) {
  // S21: la resonancia.
  await irAlPaso(4)
  await arrastrar(900, 0.05)
  comprobar(r, 'resonancia: Suave', await oida('Suave'))
  await arrastrar(900, 0.55)
  comprobar(r, 'resonancia: Con carácter', await oida('Con carácter'), await page.locator('[data-reso]').textContent())
  await arrastrar(900, 0.95)
  comprobar(r, 'resonancia: Silba, y listo', (await oida('Silba')) && (await listo()))
  await foto('13.3-resonancia')
  // S21: atrapar.
  await irAlPaso(5)
  for (const k of [2, 3, 4, 5]) {
    await arrastrar(k * 110, null, [90, 1000])
    await espera(700)
  }
  comprobar(r, 'canta: atrapa cuatro con su nota, en oro', (await page.locator('[data-atrapado]').allTextContents()).join() === 'La2,Mi3,La4,Do♯5' && (await page.locator('[data-oro]').count()) === 4 && (await listo()), (await page.locator('[data-atrapado]').allTextContents()).join())
  await foto('13.3-canta')
  // S7: las dos.
  await irAlPaso(7)
  await oir('original')
  await oir('tuyo')
  await arrastrar(1000, 0.1)
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'iguala las dos: falta pico', (await igualar()) === 'aviso-pico', await info())
  await arrastrar(1000, 0.75)
  await boton().click()
  await espera(300)
  comprobar(r, 'iguala las dos: ¡Igual!', (await igualar()) === 'bien' && /75 %/.test(await info()), await info())
  await foto('13.3-iguala-dos')
  // Los tipos: las tarjetas suenan.
  await irAlPaso(8)
  comprobar(r, 'tipos: cuatro, cada uno con su dibujo', (await page.locator('[data-curva] [data-filtro]').evaluateAll((l) => l.map((e) => e.dataset.filtro).join())) === 'bajos,altos,banda,hueco')
  await page.locator('[data-curva="Pasa-altos"]').click()
  await espera(300)
  comprobar(r, 'tipos: tocar una la hace sonar', (await page.locator('[data-curva="Pasa-altos"][data-suena]').count()) === 1)
  } else {
  // Preguntas: la respuesta trae el filtro.
  for (const [paso, buena] of [[6, 'Se abrió el corte'], [9, 'Pasa-altos']]) {
    await irAlPaso(paso)
    await elegir(buena)
    await boton().click()
    await espera(400)
    comprobar(r, `paso ${paso}: la respuesta enseña el filtro`, /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-onda="filtro"]').count()) === 1, await info())
    await foto(`13.3-respuesta-${paso}`)
  }
  // 12 o 24.
  await irAlPaso(10)
  await arrastrar(400)
  comprobar(r, 'pendiente: Cerrado a 12', await oida('Cerrado a 12'))
  await page.locator('[data-ab="24"]').click()
  comprobar(r, 'pendiente: Cerrado a 24, y listo', (await oida('Cerrado a 24')) && (await listo()))
  await foto('13.3-pendiente')
  // Que siga a la nota.
  const sigue = () => page.locator('[data-sigue]').getAttribute('data-sigue')
  const girar = async (tecla, veces) => {
    await page.locator('[data-perilla="sigue"] [role="slider"]').focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  await irAlPaso(11)
  await play()
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'sigue: quieto = se apaga, en oro', (await sigue()) === 'aviso-apaga', await info())
  await foto('13.3-sigue-oro')
  await girar('ArrowUp', 10)
  await boton().click()
  await espera(300)
  comprobar(r, 'sigue: 100 % = parejas', (await sigue()) === 'bien', await info())
  await foto('13.3-sigue-bien')
  await irAlPaso(11)
  await girar('ArrowUp', 20)
  await listo()
  await boton().click()
  await espera(300)
  const grita = await sigue()
  await boton().click()
  await espera(300)
  comprobar(r, 'sigue: de más = grita y luego rojo', grita === 'aviso-grita' && (await sigue()) === 'rojo', grita)
  // Hazle sitio.
  const sitio = () => page.locator('[data-sitio]').getAttribute('data-sitio')
  await irAlPaso(12)
  await play()
  await listo()
  await boton().click()
  await espera(300)
  comprobar(r, 'sitio: abierto = la tapa, en oro', (await sitio()) === 'aviso-tapa', await info())
  await arrastrar(500)
  await boton().click()
  await espera(300)
  comprobar(r, 'sitio: 500 Hz = bien', (await sitio()) === 'bien', await info())
  await foto('13.3-sitio-bien')
  await irAlPaso(12)
  await arrastrar(100)
  await listo()
  await boton().click()
  await espera(300)
  const perdido = await sitio()
  await boton().click()
  await espera(300)
  comprobar(r, 'sitio: de más = perdido y luego rojo', perdido === 'aviso-perdido' && (await sitio()) === 'rojo' && (await page.locator('[data-corte]').textContent()) === '500 Hz', perdido)

  // Entrenar › Timbre, nivel 5.
  await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 5, nivelMax: 5, ventana: [], ajustes: {} } } })
  await page.goto(BASE + '#/oido/timbre')
  await page.reload()
  await espera(900)
  await foto('timbre-5-arranque')
  await boton().click()
  const pista = page.locator('[data-opcion][data-pista]')
  await pista.waitFor({ timeout: 15000 }).catch(() => null)
  const buena = await pista.getAttribute('data-opcion').catch(() => null)
  await foto('timbre-5')
  await page.locator(`[data-opcion="${buena}"]`).click()
  await espera(500)
  comprobar(r, 'Timbre 5: acertar enseña el filtro', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-onda="filtro"]').count()) === 1, `${buena} ${await info()}`)
  await foto('timbre-5-respuesta')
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
