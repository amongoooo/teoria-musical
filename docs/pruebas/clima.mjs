// Prueba la P5.4 «Sonido y emoción» (propuesta aprobada: https://claude.ai/artifact/JSgekVk5isu5rQ3DzjPptN) y el nivel 8 de Forma, a 375 px en claro y
// oscuro:
//  - node (`datos`): código, catálogo, banco; el plano y sus esquinas, los retos de S67 (se llega, no de cualquier forma), el nivel 8;
//  - `audio`: en vivo, cada cosa cambia lo que dice cambiar, el brillo no sube el volumen, techo y parar;
//  - los 14 pasos y el reto sin errores ni scroll de lado; S66 y S67 en todos sus usos, y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/clima.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const C = await import('../../src/theory/clima.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('10.4')
const PASOS = pasos.length

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P5.4', codigoLeccion('10.4') === 'P5.4', codigoLeccion('10.4'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['10.4']?.requiere.join() === '3.4,13.13')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['10.4']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'L5 S66 L2 O2 S66 S67 O8 L2 O6 L5 S67 S66 S67 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '3,4,5,6,8,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 10.4 en su lugar', ORDEN.indexOf('10.4') === 115 && VERSIONES.includes(116) && VERSIONES.at(-1) === ORDEN.length)

  // La melodía es la misma: en menor, solo bajan un semitono algunas notas; ninguna cambia de lugar.
  const notas = (a) => Array.from({ length: C.PASOS }, (_, p) => C.notasPaso(p, a).melodia)
  const [may, men] = [1, -1].map((modo) => notas({ ...C.NEUTRO, modo }))
  const bajan = may.map((m, i) => (m ? m.midis[0] - men[i].midis[0] : null))
  comprobar(r, 'en menor: las mismas notas, algunas un semitono abajo', bajan.every((x) => x === null || x === 0 || x === 1) && bajan.includes(1) && may.every((m, i) => m?.dura === men[i]?.dura), bajan.join())
  const suma = (l) => l.reduce((s, x) => s + (x?.dura ?? 0), 0)
  comprobar(r, 'la melodía llena los cuatro compases', suma(may) === C.PASOS, suma(may))

  // S66.
  for (const [i, e] of C.ESQUINAS.entries()) {
    const l = C.lugar(C.deXY([e.x, e.y]))
    comprobar(r, `esquina ${e.id}: se reconoce y su ajuste cae ahí`, C.esquinaDe([e.x * 0.8, e.y * 0.8]) === i && l[0] * e.x > 0.9 && l[1] * e.y > 0.9, l.join())
  }
  comprobar(r, 'en medio no hay esquina', C.esquinaDe([0.2, 0]) === -1)
  const quien = pasos[1].objetivo.dice
  comprobar(r, 'lo que dice cada esquina va con su esquina', /menor/.test(quien[0]) && /Rápida.*mayor/.test(quien[1]) && /Lenta.*menor/.test(quien[2]) && /Lenta.*mayor/.test(quien[3]))
  for (const { es } of pasos[4].objetivo.rondas) comprobar(r, `de oído ${es}: vale cerca, no lejos ni del otro lado`, !C.fallaClima([es[0] + 0.2, es[1] - 0.2], es) && C.fallaClima([0.15, 0], es) && C.fallaClima([-es[0], es[1]], es))

  // S67: de todos los ajustes posibles, cuántos valen.
  const todos = C.SEIS.reduce((l, s) => l.flatMap((a) => s.opciones.map((_, i) => ({ ...a, [s.id]: C.valorDe(s.id, i) }))), [{}])
  comprobar(r, 'los seis: 486 combinaciones', todos.length === 486, todos.length)
  for (const [id, x] of Object.entries(C.RETOS)) {
    const valen = todos.filter((a) => (!x.fijo || a[x.fijo] === x.desde[x.fijo]) && !C.fallaSeis(id, a))
    comprobar(r, `reto ${id}: empieza lejos, la respuesta vale y no vale cualquiera`, C.fallaSeis(id, x.desde) && !C.fallaSeis(id, { ...x.desde, ...x.sol }) && valen.length > 0 && valen.length < 120 && (!x.max || Object.keys(x.sol).length <= x.max), `${valen.length} valen`)
    comprobar(r, `reto ${id}: ${valen.length} formas; con un solo cambio no se llega`, valen.every((a) => C.movidas(a, x.desde).length > 1))
  }
  comprobar(r, 'nostalgia: solo tempo y modo', todos.filter((a) => !C.fallaSeis('nostalgia', a)).every((a) => C.movidas(a, C.RETOS.nostalgia.desde).includes('modo')))
  comprobar(r, 'lo guardado roto no truena', [null, 'x', 3, {}, { palabra: 4 }, { ajuste: { tempo: 9 } }].every((x) => C.limpiarEmocion(x) === null) && C.limpiarEmocion({ palabra: 'a'.repeat(90) }).palabra.length === C.LARGO_PALABRA)

  // Clasificar: cada cambio, a su caja, y todos distintos.
  comprobar(r, 'clasificar: tres y tres', pasos[6].rondas[0].fichas.map((f) => f.caja).sort().join() === 'energia,energia,energia,luz,luz,luz')

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('forma')
  comprobar(r, 'Forma 8: lo abre la P5.4', m.niveles === 9 && m.requiereNivel[8] === '10.4')
  let antes = 9
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const salieron = new Set()
    for (let k = 0; k < 80; k++) {
      const p = m.generar(8, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const [a, b] = p.sonido.clima
      const cambian = [...C.CLAVES, 'semis'].filter((q) => (a[q] ?? 0) !== (b[q] ?? 0)).map((q) => (q === 'semis' ? 'altura' : q))
      const distintos = new Set(m.opciones(8).map((o) => JSON.stringify(p.sonidoDe(o.id).clima)))
      const { que, antes: de, ahora: hacia } = p.mezcla.clima
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.mezcla)) || cambian.join() !== p.item.slice(7) || que !== cambian[0] || de === hacia || Math.abs(de) > 1 || Math.abs(hacia) > 1 || distintos.size !== 6) malos.push(p.item)
    }
    const [lento, rapido] = C.cambiaUna('tempo', dif).map(C.bpmDe)
    comprobar(r, `Forma 8, contraste ${dif} (${Math.round(lento)}–${Math.round(rapido)} BPM): cambia una sola cosa, cada vez menos`, !malos.length && salieron.size === 6 && rapido / lento < antes && rapido / lento > 1.05, `${malos.slice(0, 4)} ${salieron.size}`)
    antes = rapido / lento
  }
}

/** Lo que suena de verdad, en vivo, con cada ajuste. */
async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  await page.goto(BASE)
  await page.mouse.click(5, 5)
  const m = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    await Tone.start()
    const { tocarPaso, bucleClima, callarClima } = await import('/teoria-musical/src/audio/clima.js')
    const C = await import('/teoria-musical/src/theory/clima.js')
    const AC = Tone.getContext()
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    /** La frase de dos compases, fuera de línea: { pico, rms, centro (Hz) }. */
    const mide = async (a) => {
      const pasos = 16
      const oc = C.corchea(a)
      const b = await Tone.Offline(() => {
        for (let p = 0; p < pasos; p++) tocarPaso({ paso: p, ajuste: a }, 0.05 + p * oc)
      }, 0.05 + pasos * oc + 0.3, 1, 44100)
      callarClima()
      const d = b.getChannelData(0)
      let [pico, suma] = [0, 0]
      for (const x of d) {
        pico = Math.max(pico, Math.abs(x))
        suma += x * x
      }
      // Cuánto hay de agudo: la energía de lo que cambia de una muestra a otra.
      let alto = 0
      for (let i = 1; i < d.length; i++) alto += (d[i] - d[i - 1]) ** 2
      return { pico, rms: Math.sqrt(suma / d.length), brillo: Math.sqrt(alto / suma) }
    }
    const o = { cambios: {}, esquinas: {} }
    // De una en una: Tone.Offline cambia de contexto.
    for (const k of C.CLAVES) {
      const [a, b] = C.cambiaUna(k, 1)
      o.cambios[k] = [await mide(a), await mide(b)]
    }
    for (const e of C.ESQUINAS) o.esquinas[e.id] = await mide(C.deXY([e.x, e.y]))
    o.tope = await mide(C.ajuste(1, 1, 1, 1, 1, 1))
    o.largo = await mide(C.ajuste(1, 1, -1, 1, -1, 1))
    const lee = AC.createAnalyser()
    lee.fftSize = 16384
    Tone.connect(Tone.getDestination().output, lee)
    const nivel = () => {
      const x = new Float32Array(16384)
      lee.getFloatTimeDomainData(x)
      return Math.sqrt(x.reduce((s, y) => s + y * y, 0) / x.length)
    }
    let a = C.NEUTRO
    const pasos = []
    let paro = false
    const s = bucleClima({ ajustes: () => a, alCuadro: (dt, p) => p !== pasos.at(-1) && p !== null && pasos.push(p), alParar: () => (paro = true) })
    await espera(1500)
    o.vivo = nivel()
    a = C.ajuste(1, -1, 0, 0, 0, 0)
    await espera(1500)
    o.sigue = nivel()
    s.parar()
    await espera(700)
    o.callado = nivel()
    o.paro = paro
    o.pasos = pasos
    return o
  })
  const db = (x) => 20 * Math.log10(x)
  const de = (k, q) => db(m.cambios[k][1][q] / m.cambios[k][0][q])
  comprobar(r, 'fuerza: sube de verdad', de('fuerza', 'rms') > 4, de('fuerza', 'rms').toFixed(1))
  comprobar(r, 'brillo: se abre sin sonar mucho más fuerte', de('brillo', 'brillo') > 3 && Math.abs(de('brillo', 'rms')) < 1.5, `${de('brillo', 'brillo').toFixed(1)} · ${de('brillo', 'rms').toFixed(1)}`)
  comprobar(r, 'altura y modo: igual de fuertes', ['altura', 'modo'].every((k) => Math.abs(de(k, 'rms')) < 2.5), ['altura', 'modo'].map((k) => de(k, 'rms').toFixed(1)).join())
  const picos = [...Object.values(m.cambios).flat(), ...Object.values(m.esquinas), m.tope, m.largo].map((x) => x.pico)
  comprobar(r, 'bajo el techo', Math.max(...picos) < 0.95, picos.map((x) => x.toFixed(2)).join())
  comprobar(r, `esquinas audibles (${Object.entries(m.esquinas).map(([k, x]) => `${k} ${db(x.rms).toFixed(0)} dB`).join(', ')})`, Object.values(m.esquinas).every((x) => db(x.rms) > -34))
  const seguidos = m.pasos.every((p, i) => !i || p === (m.pasos[i - 1] + 1) % 32)
  comprobar(r, 'en vivo: suena, cambia sin cortarse y calla', m.vivo > 0.01 && m.sigue > 0.01 && m.callado < 1e-3 && m.paro && seguidos && m.pasos.length > 6, JSON.stringify([m.vivo, m.sigue, m.callado, m.paro, m.pasos]))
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
  const preparar = async (progreso, { opciones = {}, oido = null } = {}) => {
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
    await preparar({ lecciones: { '10.4': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/10.4/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 9000 }).then(() => true, () => false)
  const apretar = async () => {
    await listo()
    await boton().click()
    await espera(400)
  }
  const estado = (que) => page.locator(`[data-${que}]`).getAttribute(`data-${que}`)

  const suena = async () => (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true'
  /** Lleva el punto a [x, y] (−1 a 1) con el dedo. */
  const alPunto = async ([x, y]) => {
    const c = await page.locator('[data-clima]').boundingBox()
    const en = [c.x + 26 + ((c.width - 52) * (x + 1)) / 2, c.y + 26 + ((c.height - 52) * (1 - y)) / 2]
    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
    await page.mouse.down()
    await page.mouse.move(...en, { steps: 5 })
    await page.mouse.up()
    await espera(150)
  }
  const pon = (id, v) => page.locator(`[data-poner="${id}:${v}"]`).click()
  const [LLEGAR, MEZCLAR, PALABRA, TUYA] = [5, 10, 11, 12]
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`10.4-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(1)
    comprobar(r, 'explorar: primero las esquinas', await boton().isDisabled())
    for (const e of C.ESQUINAS) {
      await alPunto([e.x * 0.9, e.y * 0.9])
      await espera(1300)
    }
    comprobar(r, 'explorar: las cuatro con su ✓, sonando', (await page.locator('[data-vista]').count()) === 4 && (await listo()) && (await suena()), await info())
    await foto('10.4-explorar-listo')

    await irAlPaso(4)
    comprobar(r, 'de oído: primero se oye', await boton().isDisabled())
    await page.locator('[data-panel-play]').click()
    await espera(3200)
    await alPunto([0.6, -0.7])
    await apretar()
    comprobar(r, 'de oído: en oro, hacia dónde', (await estado('clima-paso')) === 'aviso' && /más oscura/.test(await info()), await info())
    await foto('10.4-oido-oro')
    await alPunto([-0.6, -0.6])
    await apretar()
    comprobar(r, 'de oído: bien', (await estado('clima-paso')) === 'bien', await info())
    await foto('10.4-oido-bien')
    await apretar()
    await page.locator('[data-panel-play]').click()
    await espera(3200)
    await alPunto([0.8, 0.8])
    await apretar()
    await apretar()
    comprobar(r, 'de oído: al segundo error, dónde estaba', (await estado('clima-paso')) === 'rojo' && (await page.locator('[data-respuesta]').count()) === 1, await info())
    await foto('10.4-oido-rojo')
  } else if (parte === 3) {
    await irAlPaso(LLEGAR)
    comprobar(r, 'los seis: primero se mueve algo', await boton().isDisabled())
    await pon('tempo', -1)
    await espera(300)
    comprobar(r, 'los seis: tocar uno lo hace sonar', await suena())
    await apretar()
    comprobar(r, 'los seis: en oro, qué falta', (await estado('seis-paso')) === 'aviso' && /clara/.test(await info()), await info())
    await foto('10.4-seis-oro')
    await pon('modo', -1)
    await apretar()
    comprobar(r, 'los seis: bien con dos', (await estado('seis-paso')) === 'bien' && (await estado('cambios')) === '2', await info())
    await foto('10.4-seis-bien')
    await apretar()
    comprobar(r, 'los seis: el tempo fijo no se toca', await page.locator('[data-poner="tempo:-1"]').isDisabled())
    await pon('altura', 0)
    await apretar()
    await apretar()
    comprobar(r, 'los seis: en rojo, una forma de llegar', (await estado('seis-paso')) === 'rojo' && (await page.locator('[data-poner="fuerza:-1"]').getAttribute('aria-pressed')) === 'true', await info())
    await foto('10.4-seis-rojo')
    await irAlPaso(MEZCLAR)
    for (const [id, v] of [['tempo', 1], ['toque', 1], ['altura', 1]]) await pon(id, v)
    await apretar()
    comprobar(r, 'los seis: tres cambios son demasiados', (await estado('seis-paso')) === 'aviso', await info())
    await pon('altura', 0)
    await apretar()
    comprobar(r, 'se baila y duele', (await estado('seis-paso')) === 'bien', await info())
    await apretar()
    for (const [id, v] of [['tempo', -1], ['toque', -1], ['modo', 1]]) await pon(id, v)
    await apretar()
    comprobar(r, 'tierna con fuerza', (await estado('seis-paso')) === 'bien', await info())
  } else if (parte === 4) {
    await irAlPaso(PALABRA)
    await page.locator('[data-palabra="suena:Triste"]').click()
    comprobar(r, 'palabras: hacen falta las dos', await boton().isDisabled())
    await page.locator('[data-palabra="siento:Tranquila"]').click()
    comprobar(r, 'palabras: cualquiera vale', (await listo()) && /No tienen que coincidir/.test(await info()), await info())
    await foto('10.4-palabras')

    await irAlPaso(TUYA)
    comprobar(r, 'tu emoción: pide tu palabra', await boton().isDisabled())
    await page.locator('[data-tu-palabra]').fill('Valentía')
    comprobar(r, 'tu emoción: y buscarla', await boton().isDisabled())
    await pon('fuerza', 1)
    comprobar(r, 'tu emoción: lista', (await listo()) && (await estado('seis-paso')) === 'listo', await info())
    await foto('10.4-tu-emocion')
    await page.reload()
    await espera(900)
    comprobar(r, 'tu emoción: se queda guardada', (await page.locator('[data-tu-palabra]').inputValue()) === 'Valentía' && (await page.locator('[data-poner="fuerza:1"]').getAttribute('aria-pressed')) === 'true')
    comprobar(r, 'tu emoción: no se lleva tu mapa ni al revés', await page.evaluate(async () => {
      const F = await import('/teoria-musical/src/progress/forma.js')
      const mapa = [['V', 1], ['C', 1]]
      F.guardarMapa(mapa)
      F.guardarCapas(mapa, ['mb', 'mbd'])
      F.guardarEmocion({ siento: 'Paz' })
      const e = F.leerEmocion()
      return e.palabra === 'Valentía' && e.siento === 'Paz' && F.leerCapas(mapa)?.join() === 'mb,mbd'
    }))

    await preparar({ lecciones: { '10.1': { completada: true }, '10.4': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { forma: { v: 2, nivel: 8, nivelMax: 8, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/forma')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('forma-8')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Forma 8: acertar enseña lo que cambió', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-cambio]').count()) === 1, `${buena} ${await info()}`)
    await foto('forma-8-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
