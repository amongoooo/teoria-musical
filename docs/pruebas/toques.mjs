// Prueba la A3.5 «Lo-fi, neo-soul y R&B» (propuesta aprobada: https://claude.ai/artifact/AGD36y5bVqwMuT3JH2PwFX) y el nivel 6 de «Funciones»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los acordes de Do y Sol contra Tonal, la regla del roce, cada ronda de R17 y R18 (empieza mal y su respuesta vale), los toques, lo guardado y el nivel 6;
//  - `audio`: los cuatro toques suenan igual de fuerte (Chromium en vivo);
//  - los 16 pasos y el reto sin errores ni scroll de lado; el rack con acordes, R17 y R18 en sus usos y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/toques.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro5)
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
const R = await import('../../src/theory/rearmoniza.js')
const T = await import('../../src/theory/toques.js')
const { Chord, Note } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('7.5')
const PASOS = pasos.length
const [GENEROS, OIDO, ROCE, FAMILIA, MANO, ARREGLA, TUYO, TUYA] = [1, 5, 6, 7, 10, 11, 13, 14]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A3.5', codigoLeccion('7.5') === 'A3.5', codigoLeccion('7.5'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['7.5']?.requiere.join() === '7.2,5.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['7.5']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', /^O5 L11 L2 O2 L2 R17 R17 R17 O1 L2 R18 R18 L5 R17 R18 X1$/.test(codigos), codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,5,6,7,8,10,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('7.5') === 126 && VERSIONES.at(-1) === ORDEN.length)

  // Los acordes, contra Tonal
  const clases = (l) => [...new Set(l.map(Note.chroma))].sort((a, b) => a - b).join()
  for (const t of ['C', 'G'])
    for (const g of R.GRADOS)
      for (const nueve of [false, true]) {
        const cifra = R.cifra(t, g, nueve).replace('♯', '#').replace('9♭5', '7♭5').replace('♭5', 'b5')
        const { notas, bajo } = R.acordeDe(t, g, nueve)
        // En iii y vii° la 9.ª de la escala es ♭9: no se usa en la lección, solo en el loop libre.
        const quiere = nueve && ![2, 6].includes(g) ? Chord.get(cifra).notes : Chord.get(R.cifra(t, g).replace('♯', '#').replace('♭5', 'b5')).notes
        const son = nueve && [2, 6].includes(g) ? null : clases([bajo, ...notas])
        if (son) comprobar(r, `${t} ${cifra}: sus notas`, son === clases(quiere), `${son} ${quiere}`)
      }
  // El roce: medio tono arriba de una nota del acorde, por sonido
  let distintos = 0
  for (const t of ['C', 'G'])
    for (const g of R.GRADOS)
      for (let d = 28; d < 42; d++) {
        const { notas, bajo } = R.acordeDe(t, g)
        const pega = [bajo, ...notas].some((n) => (R.alturaMel(t, d) - Note.midi(n) + 120) % 12 === 1)
        const suya = R.papel(g, d) <= 7
        if (R.roza(g, d) !== (pega && !suya)) distintos++
        if (Note.chroma(Note.fromMidi(R.alturaMel(t, d))) !== [0, 2, 4, 5, 7, 9, 11].map((x) => (x + (t === 'G' ? 7 : 0)) % 12)[d % 7]) distintos++
      }
  comprobar(r, 'el roce es el de la A3.2', distintos === 0, String(distintos))

  const combina = [0, 1, 2, 3].reduce((l) => l.flatMap((x) => R.GRADOS.map((g) => [...x, g])), [[]])
  for (const i of [OIDO, ROCE, FAMILIA])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) {
      const f = R.fallaRearmoniza(y, y.desde)
      const asi = y.es ?? y.asi
      comprobar(r, `acordes, paso ${i}, ronda ${k}: empieza mal y su respuesta vale`, f && !R.fallaRearmoniza(y, asi) && (y.fijos ?? []).every((c) => asi[c] === y.desde[c]), JSON.stringify(f))
      comprobar(r, `acordes, paso ${i}, ronda ${k}: la respuesta no roza`, asi.every((g, c) => !R.roza(g, y.mel[c])))
      const valen = combina.filter((ac) => (y.fijos ?? []).every((c) => ac[c] === y.desde[c]) && !R.fallaRearmoniza(y, ac)).length
      comprobar(r, `acordes, paso ${i}, ronda ${k}: cuántas valen`, y.es ? valen === 1 : valen > 1, String(valen))
      const nf = f.en.length
      comprobar(r, `acordes, paso ${i}, ronda ${k}: dos o tres por cambiar`, nf === (i === FAMILIA ? 3 : 2), String(nf))
    }
  for (const i of [MANO, ARREGLA])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) comprobar(r, `mano, paso ${i}, ronda ${k}: empieza mal y su respuesta vale`, T.fallaMano(y, y.desde) && !T.fallaMano(y, y.es ?? y.asi))
  const m = (tarde, abre) => T.fallaMano({}, { tarde, abre })?.que
  comprobar(r, 'mano: qué falla', m(120, 0) === 'error' && m(80, 100) === 'choca' && m(0, 0) === 'maquina' && !m(20, 0) && !m(80, 60))

  // Los toques: dos formas de decir lo mismo, y nada antes de su golpe ni después del siguiente
  const acordes = [1, 4, 0, 5].map((g) => R.acordeDe('C', g, true))
  for (const id of Object.keys(T.TOQUES)) {
    const f = T.fraseToque({ toque: T.TOQUES[id], acordes, mel: ['E5', 'D5', 'B4', 'C5'] })
    const vivo = Array.from({ length: 16 }, (_, k) => f.eventos(f, k).map((e) => `${e.nota} ${(4 * (k + e.t)).toFixed(3)}`)).flat().sort().join()
    const suelto = T.suenaToque({ toque: T.TOQUES[id], acordes, mel: ['E5', 'D5', 'B4', 'C5'] }).groove.map((e) => `${e.nota} ${e.inicio.toFixed(3)}`).sort().join()
    comprobar(r, `toque ${id}: el bucle y el sonido son iguales`, vivo === suelto)
    const eventos = Array.from({ length: 16 }, (_, k) => f.eventos(f, k)).flat()
    comprobar(r, `toque ${id}: todo dura y cae a tiempo`, eventos.every((e) => e.t >= 0 && e.t < 1.3 && e.duracion > 0.05 && e.velocity > 0))
    const bat = eventos.filter((e) => ['kick', 'snare', 'clap'].includes(e.nota))
    comprobar(r, `toque ${id}: la batería no se mueve`, bat.length > 0 && bat.every((e) => Number.isInteger(+(e.t * 4).toFixed(6))))
  }

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerRearmonia() === null && G.leerToque() === null)
  G.guardarSeptimas({ loop: 'sol', altos: [10, 12, 11, 12] })
  G.guardarRearmonia({ loop: 'pop', ac: [0, 1, 2, 3] })
  G.guardarToque({ genero: 'soul', tarde: 60, abre: 20 })
  comprobar(r, 'se guardan sin pisarse', G.leerSeptimas().loop === 'sol' && G.leerRearmonia().ac.join() === '0,1,2,3' && JSON.stringify(G.leerToque()) === '{"genero":"soul","tarde":60,"abre":20}')
  comprobar(r, 'lo dañado no pasa', [null, {}, { loop: 'toString', ac: [0, 0, 0, 0] }, { loop: 'do', ac: [7, 0, 0, 0] }, { loop: 'do', ac: null }].every((y) => !R.limpiarRearmonia(y)) && [null, {}, { genero: 'llano', tarde: 0, abre: 0 }, { genero: 'lofi', tarde: 30, abre: 0 }, { genero: 'lofi', tarde: 140, abre: 0 }].every((y) => !T.limpiarToque(y)))
  delete globalThis.localStorage
  const { LOOPS } = await import('../../src/theory/septimas.js')
  for (const [id, { grados, mel }] of Object.entries(R.LIBRES)) {
    const t = R.tonicaDe(id)
    comprobar(r, `libre ${id}: es el loop de Armonía 3 y nada roza`, grados.every((g, c) => Note.pitchClass(LOOPS[id].acordes[c][0]) === R.cifra(t, g).replace('♯', '#').replace(/m?(maj)?7.*/, '') && !R.roza(g, mel[c])))
  }

  // El nivel 6 de Funciones
  const { getModoOido } = await import('../../src/theory/oido.js')
  const fu = getModoOido('funciones')
  comprobar(r, 'Funciones: nivel 6, lo abre la A3.5', fu.niveles === 6 && fu.requiereNivel[6] === '7.5' && fu.elementosNuevos(6).length === 4)
  for (let dif = 1; dif <= 5; dif++) {
    const vistos = new Set()
    const malos = []
    let a = null
    let nueves = 0
    for (let k = 0; k < 400; k++) {
      a = fu.generar(6, { dificultad: dif }, a, { items: {}, nuevos: fu.elementosNuevos(6) })
      vistos.add(a.elemento)
      const notas = a.sonido.notas.at(-1).map(Note.midi)
      const cifra = a.explicacion.split(' ')[0].replace('♯', '#').replace(/♭/g, 'b')
      nueves += /9$/.test(cifra)
      const quiere = Chord.get(cifra).notes
      if (new Set(notas).size !== notas.length || Math.min(...notas) < 38 || Math.max(...notas) > 90) malos.push(`${cifra} ${notas}`)
      // Suena lo que dice (sin inversión, la fundamental va en el bajo).
      if (clases(a.sonido.notas.at(-1)) !== clases(quiere)) malos.push(`${cifra} ${a.sonido.notas.at(-1)}`)
      if (dif < 4 && Note.chroma(a.sonido.notas.at(-1)[0]) !== Note.chroma(quiere[0])) malos.push(`bajo ${cifra}`)
    }
    comprobar(r, `Funciones 6, tonalidad ${dif}: suena lo que dice, con séptimas y novenas`, vistos.size === 7 && nueves > 10 && !malos.length, `${vistos.size} ${nueves} ${malos[0]}`)
  }
  comprobar(r, 'Funciones 1–5: siguen con tríadas', [1, 2, 3, 4, 5].every((n) => Array.from({ length: 80 }, () => fu.generar(n, { dificultad: 5 }, null, {})).every((p) => p.sonido.notas.at(-1).length === 4 && !/[79]/.test(p.explicacion.split(' ')[0]))))
}

/** Los cuatro toques, completos: su volumen medio no se separa más de 3 dB, y ninguno llega al techo. */
async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const niveles = await Promise.all(
    Object.keys(T.TOQUES).map(async (id) => {
      const page = await browser.newPage()
      await page.goto(BASE)
      return page.evaluate(async (id) => {
        const [T, R, S] = await Promise.all(['theory/toques.js', 'theory/rearmoniza.js', 'audio/sonido.js'].map((x) => import(`/teoria-musical/src/${x}`)))
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        await Tone.start()
        const a = Object.assign(Tone.getContext().rawContext.createAnalyser(), { fftSize: 32768 })
        Tone.connect(Tone.getDestination(), a)
        const d = new Float32Array(32768)
        let [e, n, pico] = [0, 0, 0]
        S.reproducir(T.suenaToque({ toque: T.TOQUES[id], acordes: [1, 4, 0, 5].map((g) => R.acordeDe('C', g, true)), mel: ['E5', 'D5', 'B4', 'C5'] }))
        await new Promise((z) => setTimeout(z, 900))
        for (let i = 0; i < 9; i++) {
          await new Promise((z) => setTimeout(z, 700))
          a.getFloatTimeDomainData(d)
          for (const x of d) [e, n, pico] = [e + x * x, n + 1, Math.max(pico, Math.abs(x))]
        }
        return [id, 10 * Math.log10(e / n), pico]
      }, id)
    }),
  )
  await browser.close()
  const db = niveles.map((x) => x[1])
  comprobar(r, 'los cuatro toques suenan parejos', Math.max(...db) - Math.min(...db) < 3, JSON.stringify(niveles))
  comprobar(r, 'ninguno llega al techo', niveles.every((x) => x[2] > 0.05 && x[2] < 1), JSON.stringify(niveles))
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
  const preparar = async (progreso, { opciones = {}, oido = null, armonia = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido, armonia]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
        if (armonia) localStorage.setItem('teoria-musical:armonia:v1', JSON.stringify(armonia))
      },
      [tema, progreso, opciones, oido, armonia],
    )
  }
  const irAlPaso = async (n, mas) => {
    await preparar({ lecciones: { '7.5': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/7.5/guiada')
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
  const mueve = async (c, d, veces = 1) => {
    for (let k = 0; k < veces; k++) await page.locator(`[data-mueve="${c},${d}"]`).click()
    await espera(150)
  }
  const jala = async (x, y, dx, dy) => {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 6 })
    await page.mouse.up()
    await espera(200)
  }
  const DIBUJO = '[data-otro-acorde], [data-la-mano]'
  const tapa = () => page.evaluate((d) => document.querySelector(d).getBoundingClientRect().bottom - (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top, DIBUJO)
  const deOro = () => page.locator('[data-pinta="oro"]').count()
  if (parte === 1 || parte === 5) {
    for (let n = parte === 1 ? 0 : 8; n < (parte === 1 ? 8 : PASOS); n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      if (await page.locator(DIBUJO).count()) comprobar(r, `paso ${n}: el dibujo se ve sin bajar`, (await tapa()) <= 0, String(await tapa()))
      await foto(`7.5-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(OIDO)
    comprobar(r, 'de oído: empieza sin poder comprobar', await boton().isDisabled())
    await page.locator('[data-ab="antes"]').click()
    comprobar(r, 'de oído: el original va tapado', (await estado('otro-acorde')) === '?' && (await page.locator('[data-papel]').count()) === 0)
    comprobar(r, 'de oído: se enciende el que suena', await page.waitForSelector('[data-carril="1"][data-va]', { timeout: 8000 }).then(() => true, () => false))
    await foto('7.5-oido-tapado')
    await page.locator('[data-ab="ahora"]').click()
    const c0 = await page.locator('[data-carril="0"]').boundingBox()
    await jala(c0.x + c0.width / 2, c0.y + c0.height - 14, 0, -50)
    comprobar(r, 'de oído: el fijo no se mueve', (await estado('otro-acorde')) === '0,5,3,4' && (await page.locator('[data-mueve="0,1"]').isDisabled()))
    const c1 = await page.locator('[data-carril="1"]').boundingBox()
    await jala(c1.x + c1.width / 2, c1.y + 40, 0, (3 * c1.height) / 7)
    comprobar(r, 'de oído: el dedo lo baja tres', (await estado('otro-acorde')) === '0,2,3,4', await estado('otro-acorde'))
    await apretar()
    comprobar(r, 'de oído: falta uno, en oro', /Uno todavía no/.test(await info()) && (await deOro()) === 1, await info())
    comprobar(r, 'de oído: la tarjeta no tapa el dibujo', (await tapa()) <= 6, String(await tapa()))
    await foto('7.5-oido-oro')
    await mueve(2, -1, 2)
    await apretar()
    comprobar(r, 'de oído: bien', (await estado('otro-paso')) === 'bien', await info())
    await foto('7.5-oido-bien')
    await apretar()
    for (const d of [1, -1]) {
      await mueve(1, d)
      await apretar()
    }
    comprobar(r, 'de oído: al segundo error, eran estos', (await estado('otro-paso')) === 'rojo' && (await estado('otro-acorde')) === '5,1,2,4' && (await page.locator('[data-pinta="mal"]').count()) === 2, await info())
    await foto('7.5-oido-rojo')

    await irAlPaso(ROCE)
    await mueve(0, 1)
    await mueve(0, -1)
    await apretar()
    comprobar(r, 'roce: los dos, en oro', /2 rozan/.test(await info()) && (await deOro()) === 2, await info())
    await foto('7.5-roce-oro')
    await mueve(1, -1)
    await mueve(2, 1)
    await apretar()
    comprobar(r, 'roce: vale cualquiera que quepa', (await estado('otro-paso')) === 'bien', `${await estado('otro-acorde')} ${await info()}`)

    await irAlPaso(FAMILIA)
    await mueve(0, 1)
    await apretar()
    comprobar(r, 'familia: cambió la letra', /otro trabajo/.test(await info()) && (await deOro()) === 1, await info())
    await foto('7.5-familia-oro')
    await mueve(0, 1)
    await mueve(1, -1, 5)
    await mueve(2, -1, 2)
    await apretar()
    comprobar(r, 'familia: bien', (await estado('otro-paso')) === 'bien', `${await estado('otro-acorde')} ${await info()}`)
    await foto('7.5-familia-bien')
  } else if (parte === 3) {
    await irAlPaso(MANO)
    const caja = await page.locator('[data-la-mano] svg').boundingBox()
    const ms = (n) => (n * 0.98 * caja.width) / 343
    await jala(caja.x + 90, caja.y + caja.height - 25, ms(40), 0)
    comprobar(r, 'mano: abajo mueve cuánto tarda', (await estado('la-mano')) === '40,0', await estado('la-mano'))
    comprobar(r, 'mano: al soltar, suena', (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1)
    await apretar()
    comprobar(r, 'mano: más tarde', /Más tarde/.test(await info()) && (await deOro()) === 1, await info())
    comprobar(r, 'mano: la tarjeta no tapa el dibujo', (await tapa()) <= 6, String(await tapa()))
    await foto('7.5-mano-oro')
    await page.locator('[data-ab="antes"]').click()
    comprobar(r, 'mano: el original va tapado', (await estado('la-mano')) === '?' && !/80/.test(await page.locator('[data-la-mano]').textContent()))
    await foto('7.5-mano-tapada')
    await page.locator('[data-ab="ahora"]').click()
    await page.locator('[data-asa="tarde"]').focus()
    await page.keyboard.press('ArrowRight')
    await apretar()
    comprobar(r, 'mano: vale a un paso', (await estado('mano-paso')) === 'bien', `${await estado('la-mano')} ${await info()}`)
    await foto('7.5-mano-bien')
    await apretar()
    await jala(caja.x + 120, caja.y + 50, ms(60), 0)
    comprobar(r, 'mano: arriba las separa', (await estado('la-mano')) === '0,60', await estado('la-mano'))
    await apretar()
    comprobar(r, 'mano: más separadas', /Más separadas/.test(await info()), await info())
    await jala(caja.x + 160, caja.y + 50, ms(-60), 0)
    await apretar()
    comprobar(r, 'mano: al segundo error, cómo era', (await estado('mano-paso')) === 'rojo' && (await estado('la-mano')) === '20,100', await info())
    await foto('7.5-mano-roja')

    await irAlPaso(ARREGLA)
    await jala(caja.x + 200, caja.y + caja.height - 25, ms(-60), 0)
    await apretar()
    comprobar(r, 'arreglar: la última choca', /casi choca/.test(await info()), `${await estado('la-mano')} ${await info()}`)
    await foto('7.5-arregla-oro')
    await jala(caja.x + 250, caja.y + 50, ms(-60), 0)
    await apretar()
    comprobar(r, 'arreglar: a propósito', (await estado('mano-paso')) === 'bien', `${await estado('la-mano')} ${await info()}`)
  } else if (parte === 4) {
    await irAlPaso(GENEROS)
    for (const id of ['soul', 'rnb', 'lofi']) {
      await page.locator(`[data-genero="${id}"]`).click()
      comprobar(r, `rack: ${id} suena un compás`, await page.waitForSelector(`[data-genero="${id}"][data-oido]`, { timeout: 9000 }).then(() => true, () => false))
      await foto(`7.5-rack-${id}`)
    }
    comprobar(r, 'rack: con los tres, listo', await listo())

    await irAlPaso(TUYO, { armonia: { septimas: { loop: 'sol', altos: [12, 10, 11, 10] } } })
    comprobar(r, 'el tuyo: empieza con el loop de Armonía 3', /Gmaj9 · Em9 · Cmaj9 · D9/.test(await page.locator('[data-era]').textContent()) && (await boton().isDisabled()), await page.locator('[data-era]').textContent())
    await page.locator('[data-ab="rnb"]').click()
    await mueve(1, -1)
    comprobar(r, 'el tuyo: con cambiar uno, listo', await listo())
    comprobar(r, 'el tuyo: la tarjeta no tapa el dibujo', (await tapa()) <= 6, String(await tapa()))
    await foto('7.5-tuyo')
    await page.reload()
    await espera(900)
    comprobar(r, 'el tuyo: se queda', (await estado('otro-acorde')) === '0,4,3,4' && (await listo()), await estado('otro-acorde'))
    await page.goto(BASE)
    await page.evaluate((n) => localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: { '7.5': { paso: n } }, retos: {} })), TUYA)
    await page.goto(BASE + '#/leccion/7.5/guiada')
    await page.reload()
    await espera(900)
    comprobar(r, 'tu mano: con los acordes que elegiste', /Gmaj9/.test(await page.locator('[data-la-mano]').textContent()), await page.locator('[data-la-mano]').textContent())
    await page.locator('[data-ab="soul"]').click()
    comprobar(r, 'tu mano: el género trae la suya', (await estado('la-mano')) === '40,80' && (await boton().isDisabled()), await estado('la-mano'))
    await page.locator('[data-asa="abre"]').focus()
    await page.keyboard.press('ArrowLeft')
    comprobar(r, 'tu mano: lista', await listo())
    comprobar(r, 'tu mano: la tarjeta no tapa el dibujo', (await tapa()) <= 6, String(await tapa()))
    await foto('7.5-tu-mano')
    await page.reload()
    await espera(900)
    comprobar(r, 'tu mano: se queda', (await estado('la-mano')) === '40,60' && (await listo()), await estado('la-mano'))

    await preparar({ lecciones: { '7.5': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { funciones: { v: 2, nivel: 6, nivelMax: 6, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/funciones')
    await page.reload()
    await espera(900)
    await foto('funciones-6-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 30000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Funciones 6: tres respuestas', (await page.locator('[data-opcion]').count()) === 3 && 'TSD'.includes(buena), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Funciones 6: acertar, con su acorde', /Correcto/.test(await info()) && /[79]/.test(await info()), `${buena} ${await info()}`)
    await foto('funciones-6-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
