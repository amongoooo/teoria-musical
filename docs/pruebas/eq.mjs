// Prueba la P2.2 «EQ: quitar lo que sobra» y la práctica Frecuencias (propuesta aprobada:
// https://claude.ai/artifact/724T3ChfD1KW6sncAhjj2P) a 375 px en claro y oscuro:
//  - node: código P2.2, catálogo (← 14.1), banco de 3, código S5, curva del filtro (respuestaFiltro), bandas, el modo
//    Frecuencias (5 niveles, opciones en orden, sonido con `cambio`, nombres);
//  - los 15 pasos se ven, sin errores ni scroll de lado;
//  - el mapa de bandas: tocar una banda la hace sonar y sale su papel;
//  - las curvas que suenan (tipos de filtro);
//  - «Gira la Q»: la curva se cierra y las casillas se llenan;
//  - «Encuentra el pitido» (S5): barrer hasta la resonancia → «Aquí: …» en oro; bajar la ganancia → «Cortado» en verde;
//  - Frecuencias: con candado hasta la P2.2 (Entrenar y panel de Oído), arranque con la rueda «Cambio», nivel 1 con
//    3 bandas en orden, responder bien (modo administrador = pista), nivel 3 con ▲ y ▼, sin teclado al responder.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/eq.mjs [carpeta-de-capturas]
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
const PASOS = 15

// ——— Datos (node) ———
const { aPerilla } = await import('../../src/audio/efectos.js')
{
  const r = (resultados.datos = {})
  const { codigoLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.2', codigoLeccion('14.2') === 'P2.2', codigoLeccion('14.2'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: 14.2 ← 14.1', CATALOGO['14.2']?.requiere.join() === '14.1')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas de la 14.2', banco['14.2']?.length === 3)
  const leccion = (await import('../../src/content/modulo-14/leccion-14-2.js')).default
  comprobar(r, `lección: ${PASOS} pasos, el último un reto`, leccion.pasos.length === PASOS && leccion.pasos.at(-1).tipo === 'reto')
  const { codigoPaso } = await import('../../src/content/actividad.js')
  const encontrar = leccion.pasos.find((p) => p.objetivo?.tipo === 'encontrar')
  comprobar(r, 'código S5 (barrer y cortar)', codigoPaso(encontrar) === 'S5')
  const { respuestaFiltro } = await import('../../src/audio/efectos.js')
  const db = (f, hz) => Math.round(respuestaFiltro(f, hz) * 10) / 10
  comprobar(r, 'curva: campana +9 en 1 kHz', db({ modo: 'peaking', frecuencia: 1000, q: 1, realce: 9 }, 1000) === 9)
  comprobar(r, 'curva: pasa-altos quita graves', db({ modo: 'highpass', frecuencia: 400 }, 50) < -40)
  comprobar(r, 'curva: estantería de agudos', Math.abs(db({ modo: 'highshelf', frecuencia: 3000, realce: 6 }, 15000) - 6) < 0.3)
  const { BANDAS } = await import('../../src/theory/frecuencias.js')
  comprobar(r, 'bandas: Sub … Aire', BANDAS.map((b) => b.nombre).join() === 'Sub,Graves,Barro,Medios,Presencia,Aire')
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('frecuencias')
  comprobar(r, 'modo: 5 niveles, ← 14.2, rueda «Cambio»', m?.niveles === 5 && m.requiere === '14.2' && m.nombreDificultad === 'Cambio')
  comprobar(r, 'modo: nivel 1 = graves, medios, agudos', m.opciones(1).map((o) => o.id).join() === 'grave,medio,agudo')
  comprobar(r, 'modo: nivel 3 con dirección', m.opciones(3).length === 10 && m.opciones(3)[0].dir === '+')
  comprobar(r, 'modo: nivel 5 = 10 bandas', m.opciones(5).length === 10)
  const p = m.generar(1, { dificultad: 3 }, null, { items: {}, nuevos: [] })
  const ef = p.sonido.efectos[0]
  comprobar(r, 'modo: el sonido cambia en la 2.ª vez (+6 dB)', p.sonido.ruido === 'rosa' && p.sonido.cambio > 1 && ef.modo === 'peaking' && ef.realce === 6, JSON.stringify(p.sonido))
  const p3 = m.generar(3, { dificultad: 1 }, null, { items: {}, nuevos: [] })
  comprobar(r, 'modo: nivel 3 sobre batería', !!p3.sonido.groove && Math.abs(p3.sonido.efectos[0].realce) === 12 && /(subió|bajó) 12 dB/.test(p3.explicacion), p3.explicacion)
  comprobar(r, 'modo: nombres', m.nombreItem('barro-') === 'Barro (bajó)' && m.nombreItem('presencia') === 'Presencia (2–6k Hz)', `${m.nombreItem('barro-')} · ${m.nombreItem('presencia')}`)
}

for (const tema of process.env.SOLO?.split(',') ?? ['claro', 'oscuro']) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: carpeta ? 2 : 1, hasTouch: true })
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e) + (process.env.PILA ? e.stack : '')))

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
    await preparar({ lecciones: { '14.2': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.2/guiada')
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

  // ——— Los pasos ———
  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1, h2').first().textContent()
    comprobar(r, `paso ${n} se ve`, !!titulo, titulo)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} sin scroll de lado`, ancho <= 376, String(ancho))
    await foto(`14.2-paso-${String(n).padStart(2, '0')}`)
  }

  // ——— Paso 2: el mapa de bandas ———
  await irAlPaso(1)
  comprobar(r, 'mapa: 6 bandas', (await page.locator('[data-mapa-bandas] [data-banda]').count()) === 6)
  await page.locator('[data-banda="barro"]').click()
  await espera(300)
  comprobar(r, 'mapa: la banda suena y sale su papel', (await page.locator('[data-banda="barro"][data-suena]').count()) === 1 && /turbio/.test(await page.locator('[data-rol-banda]').textContent()))
  await foto('14.2-mapa')

  // ——— Paso 4: las curvas que suenan ———
  await irAlPaso(3)
  comprobar(r, 'curvas: 4 tipos y «Sin EQ»', (await page.locator('[data-curva]').count()) === 4 && (await page.locator('[data-curva-sin]').count()) === 1)
  await page.locator('[data-curva="Campana"]').click()
  await espera(300)
  comprobar(r, 'curvas: la campana suena', (await page.locator('[data-curva="Campana"][data-suena]').count()) === 1)
  const modos = await page.locator('[data-curvas-filtro] [data-modo]').evaluateAll((es) => es.map((e) => e.dataset.modo).join())
  comprobar(r, 'curvas: pasa-altos, pasa-bajos, campana, estantería', modos === 'highpass,lowpass,peaking,highshelf', modos)

  // ——— Paso 8: gira la Q ———
  await irAlPaso(7)
  await page.locator('[data-panel-play]').click()
  await espera(200)
  await girar('q', 'ArrowDown', 25)
  await espera(1300)
  await girar('q', 'ArrowUp', 90)
  await espera(1300)
  comprobar(r, 'Q: Ancha y Angosta en verde', (await page.locator('[data-zona-efecto][data-oida]').count()) === 2)
  comprobar(r, 'Q: Continuar listo', !(await boton().isDisabled()))
  await foto('14.2-q')

  // ——— Paso 10: encuentra el pitido ———
  await irAlPaso(9)
  const meta = Number(await page.locator('[data-encontrar]').getAttribute('data-resonancia'))
  comprobar(r, 'pitido: escondido en 1 k, 1,6 k o 2,5 kHz', [1000, 1600, 2500].includes(meta), String(meta))
  comprobar(r, 'pitido: Continuar deshabilitado', await boton().isDisabled())
  await page.locator('[data-panel-play]').click()
  await espera(300)
  const pasos = Math.round((aPerilla('frecuencia', meta) - aPerilla('frecuencia', 250)) / 0.01)
  await girar('frecuencia', 'ArrowUp', pasos)
  await espera(1200)
  comprobar(r, 'pitido: encontrado en oro', (await page.locator('[data-encontrar="encontrado"] [data-chip-encontrar="si"]').count()) === 1)
  await foto('14.2-encontrado')
  await girar('realce', 'ArrowDown', 18) // de +10 a −8 dB
  await espera(1200)
  comprobar(r, 'pitido: cortado en verde', (await page.locator('[data-chip-cortar="si"]').count()) === 1 && /Limpio/.test(await info()), await info())
  comprobar(r, 'pitido: la curva baja', /−8 dB|-8 dB/.test(await page.locator('[data-curva-filtro]').getAttribute('aria-label')))
  await foto('14.2-cortado')

  // ——— Frecuencias: candado, arranque y preguntas ———
  await preparar()
  await page.goto(BASE + '#/practicar')
  await page.reload()
  await espera(900)
  comprobar(r, 'entrenar: Frecuencias con candado', (await page.locator('[data-modo-practica="frecuencias"][data-bloqueado]').count()) === 1)
  await page.goto(BASE + '#/oido')
  await espera(900)
  const bloq = page.locator('[data-ejercicio="frecuencias"][data-bloqueado]')
  comprobar(r, 'oído: Frecuencias con candado', (await bloq.count()) === 1 && /Termina la P2\.2/.test(await bloq.textContent()))
  await preparar({ lecciones: { '14.2': { completada: true } }, retos: {} }, { admin: true })
  await page.goto(BASE + '#/practicar')
  await page.reload()
  await espera(900)
  comprobar(r, 'entrenar: Frecuencias abierto', (await page.locator('[data-modo-practica="frecuencias"]:not([data-bloqueado])').count()) === 1)
  await foto('14.2-entrenar')
  await page.goto(BASE + '#/oido/frecuencias')
  await espera(1000)
  await page.locator('text=Configurar').first().click()
  await espera(600)
  comprobar(r, 'arranque: rueda «Cambio»', (await page.locator('#dificultad').textContent()) === 'Cambio')
  await boton().click()
  await page.waitForSelector('[data-opciones-bandas]')
  const ids = await page.locator('[data-opcion]').evaluateAll((es) => es.map((e) => e.dataset.opcion).join())
  comprobar(r, 'nivel 1: graves, medios, agudos en orden', ids === 'grave,medio,agudo', ids)
  await page.waitForSelector('[data-opcion][data-pista]', { timeout: 6000 }).catch(() => null)
  const buena = await page.locator('[data-opcion][data-pista]').getAttribute('data-opcion').catch(() => null)
  comprobar(r, 'pista del administrador', !!buena)
  await foto('14.2-frecuencias')
  if (buena) await page.locator(`[data-opcion="${buena}"]`).click()
  await espera(700)
  comprobar(r, 'responder: bien y explica la banda', /subió/.test(await info()), await info())
  comprobar(r, 'sin teclado al responder', (await page.locator('main [data-piano], main .piano').count()) === 0)
  await foto('14.2-frecuencias-bien')

  // Nivel 3: ¿subió o bajó?
  await page.evaluate(() => {
    const k = 'teoria-musical:oido:v1'
    const e = JSON.parse(localStorage.getItem(k) || '{"version":1,"dias":{},"mejorRacha":0,"modos":{}}')
    e.modos.frecuencias = { ...(e.modos.frecuencias || {}), v: 2, nivel: 3, nivelMax: 3 }
    localStorage.setItem(k, JSON.stringify(e))
  })
  await page.goto(BASE + '#/oido')
  await page.goto(BASE + '#/oido/frecuencias')
  await page.reload()
  await espera(1000)
  await boton().click()
  await page.waitForSelector('[data-opciones-bandas]')
  const filas = await page.locator('[data-opciones-bandas]').getAttribute('data-opciones-bandas')
  const dir = await page.locator('[data-opcion]').evaluateAll((es) => es.map((e) => e.dataset.opcion).slice(0, 4).join())
  comprobar(r, 'nivel 3: 5 bandas con ▲ y ▼', filas === '5' && dir === 'graves+,graves-,barro+,barro-', `${filas} ${dir}`)
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
  comprobar(r, 'nivel 3 sin scroll de lado', ancho <= 376, String(ancho))
  await foto('14.2-frecuencias-nivel3')

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
