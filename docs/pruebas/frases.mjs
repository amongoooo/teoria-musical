// Prueba la M3.4 «Pregunta–respuesta y frases» (propuesta aprobada: https://claude.ai/artifact/HaGDYkpPfx7UGSSmtTL8pj) y el nivel 8 de «Melodía»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco; cómo termina una frase, cada ronda de R9 y R10 (empieza mal y su respuesta vale), lo guardado, el nivel 8;
//  - `audio`: en vivo, el último acorde que se cambia entra enseguida, bajo el techo, y calla;
//  - los 14 pasos y el reto sin errores ni scroll de lado; R9 en sus tres usos, R10, Emparejar con respuestas que suenan y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/frases.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const F = await import('../../src/theory/frases.js')
const M = await import('../../src/theory/motivo.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('6.4')
const PASOS = pasos.length
const MIA = [[0, 4, 0], [4, 4, 2], [8, 8, 4]]
const [CINTA, EXPLORA, CUAL, CIERRA, DUDA, HABLAN, PAREJAS, TUYA] = [2, 4, 6, 7, 8, 9, 11, 12]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código M3.4', codigoLeccion('6.4') === 'M3.4', codigoLeccion('6.4'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['6.4']?.requiere.join() === '6.3,5.3')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['6.4']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', /^O\d L2 R10 L5 R9 L2 O2 R9 R9 R9 L2 O6 R9 L2 X1$/.test(codigos), codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,2,6,7,8,9,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 6.4 en su lugar', ORDEN.indexOf('6.4') === 120 && VERSIONES.includes(121) && VERSIONES.at(-1) === ORDEN.length)

  // Cómo termina
  const fin = (e, ac) => F.termina(F.con(F.RESPUESTA, { 6: e }), ac)
  comprobar(r, 'sobre el I: la tónica cierra, la 3.ª y la 5.ª a medias, lo demás abierto', [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((e) => fin(e, 'C')[0]).join('') === 'acamamaaca'.replace(/x/g, ''), [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((e) => fin(e, 'C')[0]).join(''))
  comprobar(r, 'sobre el V siempre queda abierta', [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].every((e) => fin(e, 'G') === 'abierta'))

  // Las rondas de R9
  const juega = (y, n, x) => { // cuántas salidas valen moviendo solo la última nota permitida
    const [f, i] = y.mueve.at(-1)
    return Array.from({ length: 10 }, (_, k) => k - 1).filter((e) => !F.fallaFrases(y, { ...x, frases: x.frases.map((l, k) => (k === f ? F.con(l, { [i]: e }) : l)) })).length
  }
  for (const i of [CIERRA, DUDA, HABLAN])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) {
      const mudas = [0, 1].every((f) => y.desde.frases[f].every((z, j) => z.join() === y.sol.frases[f][j].join() || y.mueve.some((m) => m.join() === `${f},${j}`)))
      const acs = [0, 1].every((f) => y.desde.ac[f] === y.sol.ac[f] || y.acorde?.includes(f))
      comprobar(r, `paso ${i}, ronda ${k}: empieza mal, su respuesta vale y se llega con lo que se mueve`, F.fallaFrases(y, y.desde) && !F.fallaFrases(y, y.sol) && mudas && acs && F.limpiarFrase(y.desde) && F.limpiarFrase(y.sol), JSON.stringify([F.fallaFrases(y, y.desde), F.fallaFrases(y, y.sol), mudas, acs]))
      if (i !== HABLAN) comprobar(r, `paso ${i}, ronda ${k}: vale más de una salida`, juega(y, 1, y.sol) > 1, String(juega(y, 1, y.sol)))
    }
  const [h] = pasos[HABLAN].objetivo.rondas
  const enOtroLugar = { ...h.sol, frases: [h.sol.frases[0], F.con(h.sol.frases[1], { 0: 0, 1: 2, 2: 3 })] }
  comprobar(r, 'retomar: el mismo dibujo en otro lugar también vale', !F.fallaFrases(h, enOtroLugar))
  // R10
  for (const [k, x] of pasos[CINTA].objetivo.rondas.entries())
    comprobar(r, `la cinta, ronda ${k}: hay aire justo donde se corta`, F.cortesDe(x.compases).join() === x.es.join() && x.compases.length === 8 && x.acordes.length === 8, F.cortesDe(x.compases).join())
  // ¿Pregunta o contesta? y ¿Cuál le contesta?
  for (const [k, y] of pasos[CUAL].rondas.entries()) {
    const [suena] = y.sonidos
    comprobar(r, `¿pregunta o contesta?, ronda ${k}: tiene su dibujo y suena`, y.mezcla.frase.notas.length > 4 && suena.groove.length >= 8)
  }
  comprobar(r, 'las tres respuestas cierran y empiezan como su pregunta', pasos[PAREJAS].rondas[0].parejas.every((p) => F.termina(p.frase, 'C') === 'cerrada' && p.suena && p.sonido))

  // Lo que suena
  const s = M.suena({ compases: F.compasesDe(F.PREGUNTA, F.RESPUESTA), acordes: F.acordesDe(['G', 'C']), bpm: F.BPM_FRASES, bateria: true })
  const ac = s.groove.filter((e) => Array.isArray(e.nota)).map((e) => `${e.inicio}:${e.nota.length ? e.nota.join('') : ''}`)
  comprobar(r, 'el último compás lleva dos acordes, medio cada uno', new Set(ac.map((x) => x.split(':')[0])).has('48') && new Set(ac.map((x) => x.split(':')[0])).has('56'), ac.join(' '))
  const f = { compases: F.compasesDe(F.PREGUNTA, F.RESPUESTA), acordes: F.acordesDe(['G', 'C']), bateria: true }
  const bucle = Array.from({ length: 16 }, (_, k) => M.eventosTiempo(f, k).map((e) => `${4 * (k + e.t)} ${[e.nota].flat()}`)).flat().sort().join('|')
  comprobar(r, 'el bucle trae lo mismo que el sonido, una vez cada cosa', bucle === M.suena(f).groove.map((e) => `${e.inicio} ${[e.nota].flat()}`).sort().join('|'))

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/melodia.js')
  const idea = [[0, 4, 0], [4, 4, 2], [8, 8, 4]]
  G.guardarMotivo({ idea })
  const tuya = F.conMotivo(idea)
  comprobar(r, 'tu motivo, hecho pregunta y respuesta', F.termina(tuya.frases[0], tuya.ac[0]) === 'abierta' && F.termina(tuya.frases[1], tuya.ac[1]) === 'cerrada')
  // Toda idea del Piano roll (alturas 0 a 7) tiene que poder guardarse como frase.
  comprobar(r, 'cualquier idea sirve para empezar', [0, 7].every((e) => F.limpiarFrase(F.conMotivo([[0, 4, e], [4, 4, e], [8, 8, e]]))))
  G.guardarFrase(tuya)
  comprobar(r, 'se guarda, y el motivo sigue ahí', JSON.stringify(G.leerFrase()) === JSON.stringify(tuya) && G.leerMotivo()?.idea.length === 3)
  comprobar(r, 'lo dañado no pasa', [null, {}, { frases: [F.PREGUNTA], ac: ['G', 'C'] }, { frases: [F.PREGUNTA, F.RESPUESTA], ac: ['G', 'F'] }, { frases: [F.PREGUNTA, F.con(F.RESPUESTA, { 0: 12 })], ac: ['G', 'C'] }].every((x) => F.limpiarFrase(x) === null))
  delete globalThis.localStorage

  const { midi } = await import('../../src/theory/notas.js')
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: nivel 8, lo abre la M3.4', m.niveles >= 8 && m.requiereNivel[8] === '6.4')
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const vistos = new Set()
    for (let k = 0; k < 400; k++) {
      const p = m.generar(8, { dificultad: dif }, null, { items: {}, nuevos: [] })
      const { notas } = p.mezcla.frase
      const g = p.sonido.groove
      const canta = g.filter((e) => e.inst)
      const bloques = g.filter((e) => Array.isArray(e.nota))
      const ultimo = bloques.filter((e) => e.inicio === Math.max(...bloques.map((x) => x.inicio)))
      const clases = new Set(ultimo.flatMap((e) => e.nota.map((n) => midi(n) % 12)))
      const cae = midi(canta.at(-1).nota)
      // La tónica, desde fuera: la altura que suena menos el escalón que se dibuja.
      const semis = [0, 2, 4, 5, 7, 9, 11, 12]
      const tonica = cae - semis[notas.at(-1)[2]]
      const enI = clases.has(tonica % 12) && clases.has((tonica + 7) % 12) && clases.has((tonica + 4) % 12)
      const grado = (cae - tonica) % 12
      const es = !enI || ![0, 4, 7].includes(grado) ? 'fin-abierta' : grado ? 'fin-medias' : 'fin-cerrada'
      vistos.add(`${p.item}${enI ? 'I' : 'V'}`)
      const suenan = canta.map((e) => midi(e.nota))
      if (es !== p.item || canta.length !== notas.length || Math.min(...suenan) < 57 || Math.max(...suenan) > 82 || !p.explicacion || /undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido))) malos.push(`${es}≠${p.item} ${Math.min(...suenan)}-${Math.max(...suenan)} ${JSON.stringify(notas)}`)
    }
    comprobar(r, `Melodía 8, compañía ${dif}: termina como dice la respuesta`, !malos.length && vistos.size === (dif > 1 ? 4 : 3), `${malos.length} ${malos[0]} ${[...vistos]}`)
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
    const F = await import('/teoria-musical/src/theory/frases.js')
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
      return { pico: Math.max(...t.map(Math.abs)), rms: Math.sqrt(t.reduce((s, y) => s + y * y, 0) / t.length), sol: en(392), mi: en(329.63) }
    }
    // Sin melodía: solo los acordes, para oír cuál es.
    const arma = (a) => ({ compases: [[], [], [], []], acordes: [a, a, a, a], bateria: false })
    let frase = arma('C')
    const o = {}
    const b = bucleCompases((k) => M.eventosTiempo(frase, k), { bpm: F.BPM_FRASES, tiempos: 1 })
    await espera(1700)
    o.antes = mide()
    frase = arma(['G', 'G'])
    await espera(2700)
    o.luego = mide()
    b.parar()
    await espera(4500)
    o.callado = mide()
    return o
  })
  comprobar(r, 'suena bajo el techo', m.antes.rms > 0.005 && Math.max(m.antes.pico, m.luego.pico) < 0.95, JSON.stringify(m.antes))
  comprobar(r, 'el acorde que se cambia se oye en menos de dos compases', m.antes.mi > m.luego.mi + 6, JSON.stringify(m))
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
    await preparar({ lecciones: { '6.4': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/6.4/guiada')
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
  const frases = () => estado('frases')
  const play = () => page.locator('[data-panel-play]').click()
  /** Arrastra una nota `n` escalones. */
  const arrastra = async (nota, n) => {
    const c = await page.locator(`[data-nota="${nota}"]`).boundingBox()
    const alto = (await page.locator(`[data-papel="${nota[0]}"]`).boundingBox()).height / 12
    const [x, y] = [c.x + c.width / 2, c.y + c.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y - n * alto, { steps: 6 })
    await page.mouse.up()
    await espera(200)
  }
  const corta = async (l) => {
    for (const c of l) await page.locator(`[data-corte="${c}"]`).click()
  }
  const en = (sol) => sol.frases.map((l) => l.map((z) => z[2]).join()).join('|')
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      if (await page.locator('[data-frases], [data-cinta]').count()) {
        const c = await page.evaluate(() => ({
          dibujo: document.querySelector('[data-frases], [data-cinta]').getBoundingClientRect().bottom,
          barra: (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top,
        }))
        comprobar(r, `paso ${n}: el dibujo se ve sin bajar`, c.dibujo <= c.barra, JSON.stringify(c))
      }
      await foto(`6.4-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(EXPLORA)
    comprobar(r, 'explorar: primero, mover', await boton().isDisabled())
    const oida = (z) => page.waitForSelector(`[data-zona-efecto="${z}"][data-oida]`, { timeout: 12000 })
    await arrastra('16', 1)
    comprobar(r, 'explorar: arrastrar la mueve, y suena su frase', /,2$/.test(await frases()) && (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true', await frases())
    await oida('A medias')
    await page.locator('[data-nota="16"]').focus()
    await page.keyboard.press('ArrowDown')
    await oida('Abierta')
    await page.getByRole('button', { name: 'Bajar' }).click()
    await oida('Cerrada')
    comprobar(r, 'explorar: con los tres, listo', (await estado('contesta-paso')) === 'listo' && /Tres maneras/.test(await info()), await info())
    await foto('6.4-explorar')
    await arrastra('16', -20)
    comprobar(r, 'no se sale del dibujo', /,-1$/.test(await frases()), await frases())
    await page.waitForFunction(() => document.querySelector('[data-panel-play]').getAttribute('aria-pressed') === 'false', null, { timeout: 12000 })
    comprobar(r, 'explorar: suena una vez y para', true)

    await irAlPaso(CIERRA)
    comprobar(r, 'ciérrala: primero, cambiar algo', await boton().isDisabled())
    comprobar(r, 'ciérrala: solo se mueve la última', (await page.locator('[data-nota]').count()) === 1)
    await arrastra('16', 1)
    await apretar()
    comprobar(r, 'ciérrala: a medias, en oro', (await estado('contesta-paso')) === 'aviso' && (await page.locator('[data-nota][data-oro]').count()) === 1 && /a medias/.test(await info()), await info())
    await foto('6.4-cierra-oro')
    await arrastra('16', -2)
    await apretar()
    comprobar(r, 'ciérrala: bien, y dice cómo termina cada una', (await estado('contesta-paso')) === 'bien' && (await page.locator('[data-termina]').evaluateAll((l) => l.map((e) => e.dataset.termina).join())) === 'abierta,cerrada', await info())
    await foto('6.4-cierra-bien')
    await apretar()
    await arrastra('16', 1)
    await apretar()
    await apretar()
    comprobar(r, 'ciérrala: al segundo error, una salida', (await estado('contesta-paso')) === 'rojo' && (await frases()) === en(pasos[CIERRA].objetivo.rondas[1].sol), await frases())
    await foto('6.4-cierra-rojo')
  } else if (parte === 3) {
    await irAlPaso(CINTA)
    comprobar(r, 'la cinta: primero, cortar', await boton().isDisabled())
    await play()
    await corta([1, 2])
    comprobar(r, 'la cinta: cortar no detiene lo que suena', (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true')
    await apretar()
    comprobar(r, 'la cinta: cuenta lo que falta y sobra', /Faltan 2 cortes\. Sobra uno/.test(await info()), await info())
    await foto('6.4-cinta-oro')
    await corta([1, 4, 6])
    await apretar()
    comprobar(r, 'la cinta: tocar otra vez la pega; bien', (await estado('cinta-paso')) === 'bien' && (await page.locator('[data-estado="bien"]').count()) === 3, await info())
    await foto('6.4-cinta-bien')
    await apretar()
    await corta([2])
    await apretar()
    await apretar()
    comprobar(r, 'la cinta: al segundo error, dónde era', (await page.locator('[data-estado="falto"]').count()) === 2 && (await page.locator('[data-estado="sobro"]').count()) === 1, await info())
    await foto('6.4-cinta-rojo')

    await irAlPaso(DUDA)
    await arrastra('05', 2)
    await apretar()
    comprobar(r, 'la duda: si ya descansa, prueba el otro acorde', (await page.locator('[data-cambia-acorde][data-oro]').count()) === 1 && /otro acorde/.test(await info()), await info())
    await foto('6.4-duda-oro')
    await page.locator('[data-cambia-acorde="0"]').click()
    await apretar()
    const tras = await info()
    comprobar(r, 'la duda: Mi sobre G no es de G', (await estado('contesta-paso')) === 'rojo' && (await frases()) === en(pasos[DUDA].objetivo.rondas[0].sol) && (await estado('acordes')) === 'G,C', `${await estado('contesta-paso')} ${tras}`)
    await foto('6.4-duda-rojo')

    await irAlPaso(HABLAN)
    await arrastra('10', -4)
    await apretar()
    comprobar(r, 'se hablan: en oro, las que dibujan otra cosa', /otra cosa/.test(await info()) && (await page.locator('[data-nota][data-oro]').count()) > 0, await info())
    await foto('6.4-hablan-oro')
    for (const [n, meta] of [['10', 2], ['11', 4], ['12', 5]]) {
      const ya = Number((await frases()).split('|')[1].split(',')[Number(n[1])])
      if (ya !== meta) await arrastra(n, meta - ya)
    }
    await apretar()
    comprobar(r, 'se hablan: bien', (await estado('contesta-paso')) === 'bien', `${await frases()} ${await info()}`)
    await foto('6.4-hablan-bien')
  } else if (parte === 4) {
    await irAlPaso(PAREJAS)
    comprobar(r, 'parejas: cada respuesta con su dibujo', (await page.locator('[data-frase-chica]').count()) === 3 && !(await page.locator('main, #root').first().textContent()).includes('**'))
    await foto('6.4-parejas')

    await irAlPaso(TUYA, { melodia: { motivo: { idea: MIA, veces: null } } })
    comprobar(r, 'la tuya: parte de tu motivo', (await frases()) === en(F.conMotivo(MIA)) && (await boton().isDisabled()), await frases())
    await arrastra('15', 2)
    await page.locator('[data-cambia-acorde="0"]').click()
    comprobar(r, 'la tuya: con moverle algo basta, y dice cómo quedó', (await listo()) && /a medias/.test(await info()), await info())
    await foto('6.4-tuya')
    const antes = [await frases(), await estado('acordes')].join()
    await page.reload()
    await espera(900)
    comprobar(r, 'la tuya: se queda', [await frases(), await estado('acordes')].join() === antes, `${await frases()} ${antes}`)

    await preparar({ lecciones: Object.fromEntries(['6.1', '6.2', '6.3', '6.4'].map((x) => [x, { completada: true }])), retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel: 8, nivelMax: 8, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/melodia')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('melodia-8')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Melodía 8: acertar enseña dónde termina', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-frase-chica]').count()) === 1 && /fin-/.test(buena), `${buena} ${await info()}`)
    await foto('melodia-8-respuesta')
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
