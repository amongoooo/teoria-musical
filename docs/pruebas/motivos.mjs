// Prueba la M3.3 «Motivos y variación» (propuesta aprobada: https://claude.ai/artifact/WwTMY7YQMPg8XWfkeD8oMC) y el nivel 7 de «Melodía»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco; los cambios de una idea, cada ronda de R7 y R8 (empieza mal y su respuesta vale), lo guardado, el nivel 7;
//  - `audio`: en vivo, lo que se cambia entra enseguida, bajo el techo, y calla;
//  - los 14 pasos y el reto sin errores ni scroll de lado; R7 en sus cuatro usos, R8, la idea del Piano roll y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/motivos.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const M = await import('../../src/theory/motivo.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('6.3')
const PASOS = pasos.length
const [HALLA, EXPLORA, OIDO, ACORDE, COPIA, ESCRIBE, TUYA] = [2, 4, 7, 8, 9, 11, 12]
const texto = (veces) => veces.map((v) => `${v.f}:${v.p}`).join()

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código M3.3', codigoLeccion('6.3') === 'M3.3', codigoLeccion('6.3'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['6.3']?.requiere.join() === '6.1,6.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['6.3']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 L2 R8 L2 R7 L2 O2 R7 R7 R7 L5 R1 R7 L2 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,2,6,7,8,9', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 6.3 en su lugar', ORDEN.indexOf('6.3') === 119 && VERSIONES.includes(120) && VERSIONES.at(-1) === ORDEN.length)

  // Los cambios
  const alturas = (l) => l.map((z) => z[2]).join()
  const ritmo = (l) => l.map((z) => z.slice(0, 2)).join('|')
  const I = M.IDEA
  comprobar(r, 'mover, voltear y otro final no tocan el ritmo', [M.mover(I, 3), M.voltear(I), M.otroFinal(I)].every((l) => ritmo(l) === ritmo(I)))
  comprobar(r, 'voltear dos veces es la misma', alturas(M.voltear(M.voltear(I))) === alturas(I) && alturas(M.voltear(I)) === '5,3,2,3')
  comprobar(r, 'otro final solo cambia la última; más corta es el principio', alturas(M.otroFinal(I)) === '5,7,8,9' && JSON.stringify(M.acortar(I)) === '[[0,3,5],[3,5,7]]')
  comprobar(r, 'estirar: el doble de todo', M.estirar(I).every(([p, d], i) => p === 2 * I[i][0] && d === 2 * I[i][1]))
  // Toda idea que se puede escribir cabe en el dibujo, en sus cuatro formas.
  const malas = []
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) for (let c = 0; c < 8; c++) {
    const idea = [[0, 2, a], [4, 2, b], [8, 4, c]]
    for (const f of Object.keys(M.FORMAS)) if (!M.cabe(idea, { f, p: 0 })) malas.push(`${f} ${a}${b}${c}`)
  }
  comprobar(r, 'cualquier idea cabe en sus cuatro formas', !malas.length, `${malas.length} ${malas[0]}`)

  // Las rondas
  for (const i of [ACORDE, COPIA])
    for (const [k, x] of pasos[i].objetivo.rondas.entries()) {
      comprobar(r, `paso ${i}, ronda ${k}: empieza mal, su respuesta vale y el primer compás no cambia`, M.fallaVeces(x, x.desde) && !M.fallaVeces(x, x.sol) && x.sol[0].f === 'igual' && x.sol[0].p === 0 && [...x.desde, ...x.sol].every((v) => M.cabe(I, v)), JSON.stringify([M.fallaVeces(x, x.desde), M.fallaVeces(x, x.sol)]))
    }
  const [r1, r2] = pasos[ACORDE].objetivo.rondas
  comprobar(r, 'cambió el acorde: una y luego dos sin descansar', M.fallaVeces(r1, r1.desde).c.join() === '3' && M.fallaVeces(r2, r2.desde).c.join() === '1,3')
  const [c1, c2] = pasos[COPIA].objetivo.rondas
  comprobar(r, 'ni copia ni desconocida: cada una por lo suyo', M.fallaVeces(c1, c1.desde).que === 'copia' && M.fallaVeces(c2, c2.desde).que === 'perdida')
  // Vale más de una respuesta.
  const todas = Object.keys(M.FORMAS).flatMap((f) => [-3, -2, -1, 0, 1, 2, 3].map((p) => ({ f, p })))
  let valen = 0
  for (const a of todas) for (const b of todas) if (!M.fallaVeces(c2, [c2.desde[0], a, b, c2.sol[3]])) valen++
  comprobar(r, 'vale más de una respuesta', valen > 20, String(valen))
  for (const [k, x] of pasos[OIDO].objetivo.rondas.entries())
    comprobar(r, `de oído, ronda ${k}: mismas alturas, otra forma, y cada compás descansa`, x.es.every((v, c) => v.p === x.desde[c].p) && M.otraForma(x.desde, x.es).length === 2 && !M.fallaVeces({ pide: 'descansa' }, x.es))
  for (const [k, x] of pasos[HALLA].objetivo.rondas.entries()) {
    const suyo = x.compases.flatMap((l, c) => (c && ritmo(l) === ritmo(x.compases[0]) ? [c] : []))
    comprobar(r, `Encuéntralo, ronda ${k}: vuelve donde dice y en ningún otro lado`, suyo.join() === x.es.join() && x.compases.length === 8, suyo.join())
  }
  comprobar(r, 'marcas: dice cuántas faltan y sobran', M.fallaMarcas([2, 4, 7], [2, 4, 7]) === null && JSON.stringify(M.fallaMarcas([1, 2], [2, 4, 7])) === '{"falta":2,"sobra":1}')

  // Lo que suena
  const { midi } = await import('../../src/theory/notas.js')
  const quinta = pasos[1].motivos[1]
  const s = M.suena(quinta).groove.map((e) => midi(e.nota)).join()
  comprobar(r, 'la Quinta: Sol Sol Sol Mi♭, Fa Fa Fa Re', s === [67, 67, 67, 63, 65, 65, 65, 62].join(), s)
  const f = { compases: pasos[OIDO].objetivo.rondas[0].es.map((v) => M.puesta(I, v)), acordes: M.ACORDES_MOTIVO, bateria: true }
  const bucle = Array.from({ length: 16 }, (_, k) => M.eventosTiempo(f, k).map((e) => `${4 * (k + e.t)} ${[e.nota].flat()}`)).flat().sort().join('|')
  comprobar(r, 'el bucle trae lo mismo que el sonido, una vez cada cosa', bucle === M.suena(f).groove.map((e) => `${e.inicio} ${[e.nota].flat()}`).sort().join('|'))

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/melodia.js')
  const roll = [{ nota: 'E4', inicio: 2, duracion: 4 }, { nota: 'C4', inicio: 0, duracion: 3 }, { nota: 'C4', inicio: 2, duracion: 1 }, { nota: 'G4', inicio: 4, duracion: 4 }]
  const idea = M.deRoll(roll)
  comprobar(r, 'del Piano roll: en orden, una nota a la vez', JSON.stringify(idea) === '[[0,4,0],[4,4,2],[8,8,4]]', JSON.stringify(idea))
  comprobar(r, 'y de regreso', JSON.stringify(M.deRoll(M.aRoll(idea))) === JSON.stringify(idea))
  G.guardarLinea({ acordes: ['C'], notas: [{ p: 0, d: 8, g: 9 }] })
  G.guardarMotivo({ idea })
  comprobar(r, 'se guarda la idea sola, y la línea sigue ahí', G.leerMotivo().veces === null && G.leerLinea()?.notas[0].g === 9)
  const veces = M.versiones([['igual', 0], ['volteada', 1], ['final', 2], ['corta', -1]])
  G.guardarMotivo({ idea, veces })
  comprobar(r, 'las cuatro veces vuelven', texto(G.leerMotivo().veces) === texto(veces))
  comprobar(r, 'lo dañado no pasa', [null, {}, { idea: [[0, 4, 0]] }, { idea: [[0, 4, 0], [2, 4, 1], [8, 4, 2]] }, { idea: [[0, 4, 9], [4, 4, 1], [8, 4, 2]] }].every((x) => M.limpiarMotivo(x) === null) && M.limpiarMotivo({ idea, veces: [{ f: 'x', p: 0 }] }).veces === null)
  delete globalThis.localStorage

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: nivel 7, lo abre la M3.3', m.niveles >= 7 && m.requiereNivel[7] === '6.3')
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const salieron = new Set()
    for (let k = 0; k < 400; k++) {
      const p = m.generar(7, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const { antes, ahora } = p.mezcla.motivo
      const pasa = [antes, ahora].map((l) => l.map((z) => z[2]))
      const igualRitmo = ritmo(antes) === ritmo(ahora)
      const d = pasa[1].map((g, i) => g - pasa[0][i])
      // Qué cambio es, visto desde fuera: tiene que ser uno solo.
      const es = [
        igualRitmo && d[0] !== 0 && d.every((x) => x === d[0]) && 'cambio-mueve',
        igualRitmo && d[0] === 0 && pasa[1].every((g, i) => g === 2 * pasa[0][0] - pasa[0][i]) && 'cambio-voltea',
        igualRitmo && d.slice(0, 3).every((x) => x === 0) && d[3] !== 0 && 'cambio-final',
        ahora.length === 2 && 'cambio-corta',
        ahora.at(-1)[0] >= 16 && 'cambio-estira',
      ].filter(Boolean)
      const canta = p.sonido.groove.filter((e) => e.inst)
      const compases = p.sonido.groove.filter((e) => Array.isArray(e.nota)).length
      const suenan = canta.map((e) => midi(e.nota))
      const bien = canta.length === antes.length + ahora.length && canta[0].inicio === 8 * (compases - 3) && Math.max(...canta.map((e) => e.inicio + e.duracion)) <= 8 * compases
      if (es.join() !== p.item || !bien || Math.min(...suenan) < 57 || Math.max(...suenan) > 82 || (p.item === 'cambio-mueve' && Math.abs(d[0]) !== Math.max(1, 5 - dif)) || /undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido))) malos.push(`${es}≠${p.item} ${JSON.stringify([antes, ahora])}`)
    }
    comprobar(r, `Melodía 7, compañía ${dif}: lo que suena es lo que dice la respuesta, y nada más`, !malos.length && salieron.size === 5, `${malos.length} ${malos[0]}`)
  }
}

/** En vivo: lo que sale por las bocinas mientras el bucle gira. */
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
    const { bucleCompases } = await import('/teoria-musical/src/audio/engine.js')
    const M = await import('/teoria-musical/src/theory/motivo.js')
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    const lee = Tone.getContext().createAnalyser()
    lee.fftSize = 16384
    lee.smoothingTimeConstant = 0
    Tone.connect(Tone.getDestination().output, lee)
    const hz = Tone.getContext().sampleRate / lee.fftSize
    const mide = () => {
      const t = new Float32Array(lee.fftSize)
      lee.getFloatTimeDomainData(t)
      const f = new Float32Array(lee.frequencyBinCount)
      lee.getFloatFrequencyData(f)
      const en = (x) => Math.max(...f.slice(Math.round(x / hz) - 3, Math.round(x / hz) + 4))
      return { pico: Math.max(...t.map(Math.abs)), rms: Math.sqrt(t.reduce((s, y) => s + y * y, 0) / t.length), re: en(587.33), si: en(987.77) }
    }
    const nota = (e) => [[0, 4, e], [4, 4, e], [8, 4, e], [12, 4, e]]
    let frase = { compases: Array(4).fill(nota(8)), acordes: M.ACORDES_MOTIVO, bateria: true }
    const o = {}
    const b = bucleCompases((k) => M.eventosTiempo(frase, k), { bpm: M.BPM_MOTIVO, tiempos: 1 })
    await espera(1700)
    o.antes = mide()
    frase = { ...frase, compases: Array(4).fill(nota(13)) }
    await espera(1500) // menos de un compás
    o.luego = mide()
    b.parar()
    await espera(4500)
    o.callado = mide()
    return o
  })
  comprobar(r, 'suena bajo el techo', m.antes.rms > 0.005 && Math.max(m.antes.pico, m.luego.pico) < 0.95, JSON.stringify(m.antes))
  comprobar(r, 'lo que se cambia se oye antes de un compás', m.antes.re > m.luego.re + 8 && m.luego.si > m.antes.si + 8, JSON.stringify(m))
  comprobar(r, 'al parar, calla', m.callado.rms < 1e-3, String(m.callado.rms))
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
  const preparar = async (progreso, { opciones = {}, oido = null, melodia = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido, melodia]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
        if (melodia) localStorage.setItem('teoria-musical:melodia:v1', JSON.stringify(melodia))
      },
      [tema, progreso, opciones, oido, melodia],
    )
  }
  const irAlPaso = async (n, mas) => {
    await preparar({ lecciones: { '6.3': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/6.3/guiada')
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
  const dibujo = () => estado('veces')
  const play = () => page.locator('[data-panel-play]').click()
  const forma = (c, f) => page.locator(`[data-compas="${c}"]`).click().then(() => page.locator(`[data-forma="${f}"]`).click())
  /** Arrastra un compás `n` escalones. */
  const arrastra = async (c, n) => {
    const caja = await page.locator(`[data-compas="${c}"] [data-lienzo]`).boundingBox()
    const [x, y] = [caja.x + caja.width / 2, caja.y + caja.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y - (n * caja.height) / 17, { steps: 4 })
    await page.mouse.up()
    await espera(200)
  }
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      if (await page.locator('[data-veces]').count()) {
        const c = await page.evaluate(() => {
          const abajo = (q) => document.querySelector(q)?.getBoundingClientRect().bottom ?? 0
          return { dibujo: abajo('[data-veces]'), formas: abajo('[data-forma]'), barra: (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top }
        })
        comprobar(r, `paso ${n}: el dibujo y las formas se ven sin bajar`, Math.max(c.dibujo, c.formas) <= c.barra, JSON.stringify(c))
      }
      await foto(`6.3-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(EXPLORA)
    comprobar(r, 'explorar: primero, cambiar algo', await boton().isDisabled())
    await arrastra(1, 2)
    comprobar(r, 'explorar: arrastrar la mueve y la hace sonar', (await dibujo()) === 'igual:0,igual:2,igual:0,igual:0' && (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true', await dibujo())
    await page.waitForSelector('[data-zona-efecto="La moví"][data-oida]')
    await page.waitForFunction(() => document.querySelector('[data-panel-play]').getAttribute('aria-pressed') === 'false')
    comprobar(r, 'explorar: suena solo ese compás y para', true)
    for (const [f, zona] of [['volteada', 'La volteé'], ['final', 'Otro final'], ['corta', 'Más corta']]) {
      await forma(2, f)
      await page.waitForSelector(`[data-zona-efecto="${zona}"][data-oida]`)
    }
    comprobar(r, 'explorar: con los cuatro, listo', (await estado('veces-paso')) === 'listo' && /Cuatro maneras/.test(await info()), await info())
    await foto('6.3-explorar')
    await arrastra(1, 30)
    const p = Number((await dibujo()).split(',')[1].split(':')[1])
    comprobar(r, 'no se sale del dibujo', p <= 5, String(p))
    await arrastra(0, 3)
    comprobar(r, 'el primero no se mueve', (await dibujo()).startsWith('igual:0'))
    await page.locator('[data-compas="3"]').focus()
    await page.keyboard.press('ArrowDown')
    comprobar(r, 'con el teclado también', (await dibujo()).endsWith('igual:-1'), await dibujo())

    await irAlPaso(OIDO)
    comprobar(r, 'de oído: primero, oírla', await boton().isDisabled())
    await play()
    await forma(1, 'volteada')
    comprobar(r, 'de oído: con el original sonando, elegir no lo corta', (await page.locator('[data-ab="original"]').getAttribute('aria-pressed')) === 'true' && (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true')
    await page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 15000 })
    await apretar()
    comprobar(r, 'de oído: en oro, el que falta', (await estado('veces-paso')) === 'aviso' && (await page.locator('[data-compas][data-oro]').count()) === 1 && /Falta un/.test(await info()), await info())
    await foto('6.3-oido-oro')
    await forma(3, 'corta')
    await apretar()
    comprobar(r, 'de oído: bien', (await estado('veces-paso')) === 'bien', `${await dibujo()} ${await info()}`)
    await foto('6.3-oido-bien')
    await apretar()
    await play()
    await page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 15000 })
    await apretar()
    await apretar()
    comprobar(r, 'de oído: al segundo error, la original', (await estado('veces-paso')) === 'rojo' && (await dibujo()) === texto(pasos[OIDO].objetivo.rondas[1].es), await dibujo())
    await foto('6.3-oido-rojo')
  } else if (parte === 3) {
    await irAlPaso(HALLA)
    comprobar(r, 'Encuéntralo: primero, oír', await boton().isDisabled())
    await play()
    const marca = async (l) => {
      for (const c of l) await page.locator(`[data-caja="${c}"]`).click()
    }
    await marca([1, 2])
    await apretar()
    comprobar(r, 'Encuéntralo: cuenta las que faltan y sobran', /Te faltan 2\. Sobra una/.test(await info()), await info())
    await foto('6.3-encuentra-oro')
    await marca([1, 4, 7])
    await apretar()
    comprobar(r, 'Encuéntralo: bien, y salen los dibujos', (await estado('encuentra-paso')) === 'bien' && (await page.locator('[data-estado="bien"]').count()) === 3, await info())
    await foto('6.3-encuentra-bien')
    await apretar()
    await marca([1, 2])
    await apretar()
    await apretar()
    comprobar(r, 'Encuéntralo: al segundo error, dónde era', (await page.locator('[data-estado="falto"]').count()) === 2 && (await page.locator('[data-estado="sobro"]').count()) === 1, await info())
    await foto('6.3-encuentra-rojo')

    await irAlPaso(ACORDE)
    await arrastra(1, 1)
    await apretar()
    comprobar(r, 'cambió el acorde: en oro, los que no descansan', (await page.locator('[data-compas][data-oro]').count()) === 2 && /no es de su acorde/.test(await info()), await info())
    await foto('6.3-acorde-oro')
    await page.locator('[data-compas="1"]').click()
    await page.getByRole('button', { name: 'Bajar' }).click()
    await arrastra(3, 1)
    await apretar()
    comprobar(r, 'cambió el acorde: vale otra salida', (await estado('veces-paso')) === 'bien', await dibujo())
    await foto('6.3-acorde-bien')

    await irAlPaso(COPIA)
    await arrastra(1, 2)
    await apretar()
    comprobar(r, 'ni copia: moverla no le cambia la forma', /todas son iguales/.test(await info()), await info())
    await apretar()
    comprobar(r, 'ni copia: al segundo error, una salida', (await estado('veces-paso')) === 'rojo' && (await dibujo()) === texto(pasos[COPIA].objetivo.rondas[0].sol), await dibujo())
    await foto('6.3-copia-rojo')
    await apretar()
    await forma(2, 'corta')
    await apretar()
    comprobar(r, 'ni desconocida: que vuelva', /no se reconoce/.test(await info()), await info())
    await forma(1, 'igual')
    await forma(2, 'volteada')
    await apretar()
    comprobar(r, 'ni desconocida: bien', (await estado('veces-paso')) === 'bien', `${await dibujo()} ${await info()}`)
  } else if (parte === 4) {
    await irAlPaso(ESCRIBE)
    const roll = page.locator('[data-rejilla]').first()
    const pinta = async (col, fila) => {
      const c = await roll.boundingBox()
      await page.mouse.click(c.x + ((col + 0.5) * c.width) / 8, c.y + ((fila + 0.5) * c.height) / 8)
      await espera(500) // el aviso puede correr la página un poco
    }
    for (const [c, f] of [[0, 7], [2, 5]]) await pinta(c, f)
    comprobar(r, 'tu idea: dos no bastan', await boton().isDisabled())
    for (const [c, f] of [[3, 4], [4, 3], [5, 2], [6, 1]]) await pinta(c, f)
    comprobar(r, 'tu idea: seis son muchas', (await boton().isDisabled()) && /Quítale 1/.test(await page.locator('[data-boton-accion]').evaluate((e) => e.parentElement.parentElement.textContent)))
    await pinta(6, 1)
    await pinta(5, 2)
    await foto('6.3-tu-idea')
    await apretar()
    await espera(600)
    const g = () => page.evaluate(() => JSON.parse(localStorage['teoria-musical:melodia:v1'] ?? '{}').motivo)
    comprobar(r, 'tu idea: se guarda', JSON.stringify((await g())?.idea) === '[[0,2,0],[4,2,2],[6,2,3],[8,2,4]]', JSON.stringify(await g()))
    comprobar(r, 'tus cuatro veces: parten de ella', (await page.locator('[data-compas="1"] [data-lienzo] > span').count()) === 4 && (await boton().isDisabled()))
    await forma(2, 'volteada')
    await arrastra(3, -2)
    comprobar(r, 'tus cuatro veces: con cambiar una basta', await listo())
    await foto('6.3-tus-cuatro')
    const antes = await dibujo()
    await page.reload()
    await espera(900)
    comprobar(r, 'tus cuatro veces: se quedan', (await dibujo()) === antes, `${await dibujo()} ${antes}`)

    await preparar({ lecciones: Object.fromEntries(['6.1', '6.2', '6.3'].map((x) => [x, { completada: true }])), retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel: 7, nivelMax: 7, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/melodia')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('melodia-7')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Melodía 7: acertar enseña la idea y su cambio', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-motivo-chico]').count()) === 1 && /cambio-/.test(buena), `${buena} ${await info()}`)
    await foto('melodia-7-respuesta')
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
