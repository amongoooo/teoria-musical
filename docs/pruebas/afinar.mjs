// Prueba la P3.12 «Afinar, estirar y encimar» (propuesta aprobada: https://claude.ai/artifact/KMV7ZxgubkWJs3oYj3a63z) y el nivel 14 de
// Timbre, a 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos, código de tu camino, estirar (largo, nota y energía), capas y fallas;
//  - audio (en vivo): una tecla del sample suena y se calla al soltar; el bucle cambia de largo en la misma parte del compás;
//  - los 16 pasos sin errores ni scroll de lado; S41, S42, L29, P10 y el teclado, jugados.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/afinar.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const A = await import('../../src/theory/afinar.js')
const M = await import('../../src/theory/samples.js')
const { SR, muestrasDe } = await import('../../src/theory/cortes.js')

/** La nota (Hz) entre 80 y 500 Hz, por autocorrelación: el periodo más corto de los que empatan. */
function tono(d, i0, n = 8192) {
  const de = Math.round(SR / 500)
  const v = Array.from({ length: Math.round(SR / 80) - de }, (_, q) => {
    let [s, a, b] = [0, 1e-9, 1e-9]
    for (let i = i0; i < i0 + n; i += 2) {
      s += d[i] * d[i + q + de]
      a += d[i] ** 2
      b += d[i + q + de] ** 2
    }
    return s / Math.sqrt(a * b)
  })
  const mejor = Math.max(...v)
  return SR / (de + v.findIndex((x, q) => q && x > mejor - 0.03 && x >= v[q - 1] && x >= (v[q + 1] ?? 0)))
}
const rms = (d) => Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length)

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.12', codigoLeccion('13.12') === 'P3.12', codigoLeccion('13.12'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['13.12']?.requiere.join() === '3.1,13.11')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.12']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.12')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'S41 P10 S41 S37 S41 L29 O2 L2 S41 L2 S42 S42 S42 L5 L2 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan los que deben', pasos.map((p, i) => (puedeFallar(p) ? i : '')).filter((x) => x !== '').join() === '1,2,6,8,12')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 13.12 entra', ORDEN.includes('13.12') && VERSIONES.at(-1) === ORDEN.length)

  // Estirar.
  const d = M.disco('acordes')
  for (const k of [0.5, 0.75, 1.5, 2]) {
    const y = A.estirar(d, k)
    comprobar(r, `estirar ×${k}: largo exacto y misma energía`, y.length === Math.round(d.length * k) && Math.abs(rms(y) / rms(d) - 1) < 0.06, `${y.length} ${rms(y) / rms(d)}`)
  }
  const nota = M.disco('nota')
  const cents = (a, b) => Math.round(1200 * Math.log2(a / b))
  const [quieta, sube, cinta] = [A.cambiado(nota, 0, 60), A.cambiado(nota, 4, 90), A.cambiado(nota, -4, A.enCinta(-4))].map((y) => tono(y, 22050))
  comprobar(r, `la nota: estirada se queda, +4 sube, la cinta baja 4 (Hz) ${[quieta, sube, cinta].map(Math.round)}`, Math.abs(cents(quieta, 220)) < 15 && Math.abs(cents(sube, 220) - 400) < 20 && Math.abs(cents(cinta, 220) + 400) < 20)
  comprobar(r, 'en cinta no hace falta estirar nada', [-6, -2, 3, 12].every((s) => Math.abs(A.cuantoEstira(s, A.enCinta(s)) - 1) < 1e-9))
  const largo = (b) => muestrasDe(b).length / SR
  comprobar(r, 'sobre un beat, siempre dura el compás del beat', [80, 100].every((beat) => Math.abs(largo({ id: 'cambio', disco: 'acordes', semis: 3, bpm: 70, beat }) - 240 / beat) < 0.001))
  const junta = (id) => muestrasDe({ id: 'disco', disco: id }).reduce((a, x) => Math.max(a, Math.abs(x)), 0)
  const picos = ['voz', 'vozAlta', 'loop', 'frase0', 'frase1', 'frase2', 'notaRe', 'bajoSol'].map((id) => +junta(id).toFixed(2))
  comprobar(r, `ningún disco se pasa del techo ${picos}`, picos.every((x) => x > 0.5 && x <= 0.91))
  // La ardilla: la boca se mueve al subir el sample y se queda en la otra. Se mide el centro de la energía.
  const centro = (y) => {
    const cruces = y.reduce((s, x, i) => s + (i ? (x - y[i - 1]) ** 2 : 0), 0)
    return Math.round((Math.sqrt(cruces / y.reduce((s, x) => s + x * x, 0)) * SR) / (2 * Math.PI))
  }
  const [voz, ardilla, boca] = [M.disco('voz'), A.cambiado(M.disco('voz'), A.ARDILLA, 90), M.disco('vozAlta')].map(centro)
  comprobar(r, `la ardilla tiene otra boca (Hz) ${voz} ${ardilla} ${boca}`, ardilla > voz * 1.4 && boca < ardilla * 0.8)
  for (const [id, hz] of [['notaRe', 293.66], ['bajoSol', 98]]) {
    const f = tono(M.disco(id), 9000)
    const lejos = ((cents(f, hz) % 1200) + 1800) % 1200 - 600
    comprobar(r, `la nota de ${id}: ${Math.round(f)} Hz`, Math.abs(lejos) < 25, String(lejos))
  }

  // Capas.
  const cajas = (ms, voltea) => rms(muestrasDe({ id: 'capas', capas: [{ que: 'a' }, { que: 'b', ms, voltea }] }))
  const [hueca, borrada, llena] = [cajas(5.5, false), cajas(0, false), cajas(0, true)]
  comprobar(r, `lo que suena: huecas, borradas y sumadas ${[hueca, borrada, llena].map((x) => x.toFixed(3))}`, llena > 2.5 * hueca && llena > 5 * borrada)
  const zonas = [...Array(61)].map((_, i) => A.comoQuedan(i / 10, true))
  comprobar(r, 'correr: las tres zonas, y volver a sumar', zonas.join(' ').replace(/(\w+)( \1)+/g, '$1') === 'suman estorban borran estorban suman', zonas.join())
  comprobar(r, 'sumar: cada falla tiene aviso y solo hay una respuesta', [...Array(201)].every((_, i) => [true, false].every((voltea) => {
    const [ms, f] = [(i - 100) / 10, A.fallaCapas({ ms: (i - 100) / 10, voltea })]
    return f ? pasos[12].objetivo.avisos[f] : voltea && Math.abs(ms) <= 0.6
  })))

  // Los pasos.
  for (const n of [2, 8]) {
    const { meta, avisos, modo } = pasos[n].objetivo
    comprobar(r, `paso ${n}: empieza mal y todo aviso existe`, avisos[A.fallaEntrar({ semis: 0, bpm: 90 }, meta)] && ['lejos', 'nota', 'tempo', 'ambos'].every((f) => avisos[f]) && modo === 'cinta')
  }
  const en = (n, semis) => A.fallaEntrar({ semis, bpm: A.enCinta(semis) }, pasos[n].objetivo.meta)
  comprobar(r, 'cinta: a 80 entra en −2 y +10 es el camino largo; a 100 nunca entra', en(2, -2) === null && en(2, 10) === 'lejos' && [...Array(13)].every((_, i) => en(8, i - 6) !== null))
  for (const n of [0, 4]) comprobar(r, `paso ${n}: cada zona se puede encontrar`, pasos[n].objetivo.zonas.every((z) => [...Array(13)].some((_, i) => [...Array(60)].some((_, b) => A.DONDE[z.es]({ semis: i - 6, bpm: n ? 65 + b : A.enCinta(i - 6) })))))
  const { GENEROS } = await import('../../src/content/historia.js')
  comprobar(r, 'la cumbia rebajada está en la Historia', GENEROS.some((g) => g.id === pasos[13].historia.genero))

  // Timbre.
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: el 14 con la 13.12', m.niveles >= 14 && m.requiereNivel[14] === '13.12' && m.elementosNuevos(14).join() === A.CAMBIOS.join())
  const salieron = new Set()
  const raros = []
  const dbs = {}
  for (let dif = 1; dif <= 5; dif++) {
    for (let k = 0; k < 40; k++) {
      const p = m.generar(14, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const { semis, bpm, id } = p.onda.cambio
      const es = semis && Math.abs(bpm - 90) > 1 ? 'cinta' : semis ? 'soloNota' : Math.abs(bpm - 90) > 1 ? 'soloTempo' : 'intacto'
      if (id !== p.item || es !== p.item || /undefined|NaN/.test(p.explicacion)) raros.push(p.item)
    }
    const p = m.generar(14, { dificultad: dif }, null, { items: {}, nuevos: [] })
    const v = A.CAMBIOS.map((id) => muestrasDe(p.sonidoDe(id).bufer)).map((y) => 20 * Math.log10(rms(y.filter((x) => x))))
    dbs[dif] = +(Math.max(...v) - Math.min(...v)).toFixed(1)
  }
  comprobar(r, 'Timbre 14: todas las respuestas salen', !raros.length && salieron.size === 4, raros[0])
  comprobar(r, `nivel 14: el volumen no delata (dB) ${JSON.stringify(dbs)}`, Object.values(dbs).every((x) => x < 1.5))
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  await page.goto(BASE)
  const x = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    const { notaSample } = await import('/teoria-musical/src/audio/notaSample.js')
    const { bucleBufer } = await import('/teoria-musical/src/audio/bufer.js')
    await import('/teoria-musical/src/theory/afinar.js')
    await Tone.start()
    const a = Tone.getContext().createAnalyser()
    a.fftSize = 8192
    Tone.connect(Tone.getDestination(), a)
    const espera = (ms) => new Promise((y) => setTimeout(y, ms))
    const foto = () => {
      const d = new Float32Array(a.fftSize)
      a.getFloatTimeDomainData(d)
      return Math.sqrt(d.reduce((s, y) => s + y * y, 0) / d.length)
    }
    await espera(200)
    const v = notaSample('nota', 'A3', 'A4')
    await espera(350)
    const suena = foto()
    v.soltar()
    await espera(450)
    const nada = foto()
    const b = bucleBufer({ id: 'cambio', disco: 'acordes' })
    await espera(1300)
    const parte = () => b.segundo() / b.duracion
    const p1 = parte()
    const t1 = performance.now()
    b.cambiar({ id: 'cambio', disco: 'acordes', bpm: 60 }, true)
    await espera(300)
    const corre = parte() - p1
    const debe = (performance.now() - t1) / 1000 / 4
    b.parar()
    return { suena, nada, corre, debe }
  })
  comprobar(r, 'una tecla suena y al soltarla se calla', x.suena > 0.02 && x.nada < 1e-3, JSON.stringify(x))
  comprobar(r, 'el bucle cambia de largo en la misma parte del compás', Math.abs(x.corre - x.debe) < 0.03, JSON.stringify(x))
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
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
    await preparar({ lecciones: { '13.12': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.12/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 9000 }).then(() => true, () => false)
  const comprobarBoton = async () => {
    await listo()
    await boton().click()
    await espera(300)
  }
  const estado = (attr) => page.locator(`[data-${attr}]`).first().getAttribute(`data-${attr}`)
  const play = () => page.locator('[data-panel-play]').click()
  const ab = (x) => page.locator(`[data-ab="${x}"]`).click()
  /** Lleva el punto del mapa a un semitono y un tempo (los márgenes de MapaAfinar). */
  const mapa = async (semis, bpm, alto = 6) => {
    const e = page.locator('svg[data-mapa]')
    await e.evaluate((x) => x.scrollIntoView({ block: 'center' }))
    await espera(120)
    const b = await e.boundingBox()
    const x = 22 + ((Math.log2(bpm / 90) * 12 + alto) / (2 * alto)) * 256
    const y = 24 + ((alto - semis) / (2 * alto)) * 136
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + (x / 300) * b.width, b.y + (y / 184) * b.height, { steps: 6 })
    await page.mouse.up()
    await espera(200)
  }
  /** Corre la caja B `ms` milésimas; `ancho` = las que se ven. */
  const correr = async (ms, ancho) => {
    const e = page.locator('[data-capa-b]')
    await e.evaluate((x) => x.scrollIntoView({ block: 'center' }))
    await espera(120)
    const b = await e.boundingBox()
    const x = b.x + b.width / 2
    await page.mouse.move(x, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(x + (ms / ancho) * b.width, b.y + b.height / 2, { steps: 6 })
    await page.mouse.up()
    await espera(200)
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.12-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(0)
    await play()
    comprobar(r, 'cinta: como estaba', await oida('Como estaba'))
    await mapa(-4, 71)
    comprobar(r, 'cinta: baja y se frena', (await oida('Lento y grave')) && (await estado('mapa')) === '-4,71', await estado('mapa'))
    await foto('13.12-cinta')
    await mapa(5, 120)
    comprobar(r, 'cinta: sube y corre, listo', (await oida('Rápido y agudo')) && (await listo()))
    await irAlPaso(4)
    await play()
    await mapa(4, 90)
    comprobar(r, 'soltar: solo la nota', (await oida('Solo la nota')) && (await estado('mapa')) === '4,90', await estado('mapa'))
    await mapa(0, 72)
    comprobar(r, 'soltar: solo el tempo', await oida('Solo el tempo'), await estado('mapa'))
    await mapa(6, 66)
    comprobar(r, 'soltar: se rompe, listo', (await oida('Se rompe')) && (await listo()), await estado('mapa'))
    await foto('13.12-soltar')
    // Los granos.
    await irAlPaso(5)
    await ab('doble')
    await espera(700)
    await foto('13.12-granos')
    comprobar(r, 'granos: el doble repite cada uno', (await page.locator('[data-cuantos="16"]').count()) === 1 && (await estado('granos')) === '2')
    await ab('mitad')
    await espera(700)
    comprobar(r, 'granos: la mitad se salta uno sí y uno no', (await page.locator('[data-cuantos="4"]').count()) === 1)
  } else if (parte === 3) {
    // La nota del sample.
    await irAlPaso(1)
    await page.locator('[data-oir-sample]').click()
    const tecla = (n) => page.locator(`[data-note="${n}"]`).first()
    await tecla('C4').click()
    await comprobarBoton()
    const oro = await estado('nota-sample')
    await foto('13.12-nota-oro')
    await tecla('D4').click()
    await comprobarBoton()
    comprobar(r, 'nota: oro (más arriba) y luego Re', oro === 'aviso-arriba' && (await estado('nota-sample')) === 'bien', `${oro} ${await info()}`)
    await boton().click()
    await espera(500)
    await page.locator('[data-oir-sample]').click()
    for (const n of ['B3', 'A3']) {
      await tecla(n).click()
      await comprobarBoton()
    }
    comprobar(r, 'nota: al segundo error, la respuesta en rojo', (await estado('nota-sample')) === 'rojo' && /Es Sol/.test(await info()), await info())
    await foto('13.12-nota-rojo')
    // Llegar en cinta.
    await irAlPaso(2)
    await play()
    await espera(1700)
    await mapa(10, 160, 12)
    await comprobarBoton()
    const lejos = await estado('afinar')
    await foto('13.12-llegar-oro')
    await mapa(-2, 80, 12)
    await comprobarBoton()
    comprobar(r, 'llegar: +10 está lejos y −2 entra', lejos === 'aviso-lejos' && (await estado('afinar')) === 'bien', `${lejos} ${await estado('mapa')} ${await info()}`)
    await foto('13.12-llegar-bien')
    // Llegar estirando.
    await irAlPaso(8)
    await play()
    await espera(1700)
    await mapa(-2, 80)
    await comprobarBoton()
    const tempo = await estado('afinar')
    await ab('estirar')
    await mapa(-2, 100)
    await comprobarBoton()
    comprobar(r, 'beat: con cinta le falta el tempo; estirado entra', tempo === 'aviso-tempo' && (await estado('afinar')) === 'bien', `${tempo} ${await estado('mapa')} ${await info()}`)
    await foto('13.12-beat-bien')
    // El teclado.
    await irAlPaso(3)
    const sostener = async (n) => {
      const b = await page.locator(`[data-tecla="${n}"]`).boundingBox()
      await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.8)
      await page.mouse.down()
      await espera(750)
      await page.mouse.up()
    }
    await sostener('A3')
    comprobar(r, 'teclado: natural', await oida('Natural'))
    await ab('2')
    await sostener('C2')
    comprobar(r, 'teclado: monstruo', await oida('Monstruo'))
    await ab('5')
    await sostener('G5')
    comprobar(r, 'teclado: juguete, listo', (await oida('Juguete')) && (await listo()))
    await foto('13.12-teclado')
  } else {
    // Las capas.
    await irAlPaso(10)
    await play()
    comprobar(r, 'capas: las tres', await oida('Las tres'))
    const toca = (c) => page.locator(`[data-capa="${c}"]`).click()
    await toca('cuerpo')
    await toca('aire')
    comprobar(r, 'capas: el golpe', await oida('Golpe'))
    await foto('13.12-capas')
    await toca('golpe')
    await toca('cuerpo')
    comprobar(r, 'capas: el cuerpo', await oida('Cuerpo'))
    await toca('cuerpo')
    await toca('aire')
    comprobar(r, 'capas: el aire, listo', (await oida('Aire')) && (await listo()))
    // Correr.
    await irAlPaso(11)
    await play()
    comprobar(r, 'correr: se suman', await oida('Se suman'))
    await correr(1.6, 25)
    comprobar(r, 'correr: se estorban', await oida('Se estorban'), await estado('ms'))
    await correr(1, 25)
    comprobar(r, 'correr: se borran, listo', (await oida('Se borran')) && (await listo()), await estado('ms'))
    await foto('13.12-correr')
    // Sumar.
    await irAlPaso(12)
    await play()
    await espera(1700)
    await comprobarBoton()
    const oro = await estado('encimar')
    await foto('13.12-sumar-oro')
    await correr(-5.5, 50)
    await page.locator('[data-voltear]').click()
    await comprobarBoton()
    comprobar(r, 'sumar: oro y luego una sola caja', oro.startsWith('aviso-') && (await estado('encimar')) === 'bien', `${oro} ${await estado('ms')} ${await info()}`)
    await foto('13.12-sumar-bien')
    // A la Historia.
    await irAlPaso(13)
    await page.locator('[data-a-historia]').click()
    await espera(1200)
    comprobar(r, 'siente: abre la ficha de la cumbia rebajada', /historia/.test(page.url()) && (await page.getByText('Colonia Independencia', { exact: false }).count()) > 0)
    // Entrenar › Timbre, nivel 14.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 14, nivelMax: 14, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 14: acertar enseña su mapa', /Correcto/.test(await info()) && (await page.locator(`[data-curva-respuesta] [data-dibujo-cambio="${buena}"]`).count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-14-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 200)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
