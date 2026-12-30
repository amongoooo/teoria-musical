// Prueba la A4.5 «Modos para cine y videojuegos» (propuesta aprobada: https://claude.ai/artifact/D4qHKDLXpFzsm81kh2G8De) y el nivel 13 de «Melodía», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los modos contra Tonal, el cambio que espera al compás, cada ronda de R26 y R27 (empieza mal y su respuesta vale), lo guardado y el nivel 13;
//  - los 15 pasos y el reto sin errores ni scroll de lado; R26 y R27 en sus usos (oro, rojo, bien) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/cine.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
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
const M = await import('../../src/theory/cine.js')
const { Note, Scale } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('8.5')
const PASOS = pasos.length
const [CAMINA, REPARTE, ENEMIGO, MOMENTO, JUSTO, TUYO] = [1, 4, 6, 7, 8, 14]
const TONAL = { lidio: 'lydian', mayor: 'major', mixolidio: 'mixolydian', dorico: 'dorian', menor: 'minor', frigio: 'phrygian' }

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A4.5', codigoLeccion('8.5') === 'A4.5', codigoLeccion('8.5'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['8.5']?.requiere.join() === '8.2,6.3')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['8.5']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'L5 R26 L2 O1 R26 L2 R26 L2 R27 O2 L2 O6 O2 L2 R26 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '3,4,8,9,11,12', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('8.5') === 131 && VERSIONES.includes(132) && VERSIONES.at(-1) === ORDEN.length)

  // Los modos y sus dos acordes, contra Tonal
  const cromas = (l) => [...new Set(l.flatMap((e) => e.nota).map(Note.chroma).filter(Number.isFinite))]
  const suma = (e) => e.reduce((a, b) => a + b)
  for (const [i, m] of M.MODOS_CINE.entries()) {
    const quiere = Scale.get(`C ${TONAL[m.id]}`).notes.map(Note.chroma)
    const l = [0, 1].flatMap((c) => M.compasMundo({ modo: m.id, capa: true, golpe: true }, c))
    comprobar(r, `${m.id}: suenan sus siete notas y ninguna otra`, m.esc.join() === quiere.join() && cromas(l).sort((a, b) => a - b).join() === quiere.join(), cromas(l).join())
    comprobar(r, `${m.id}: más oscuro que el de antes`, !i || suma(m.esc) === suma(M.MODOS_CINE[i - 1].esc) - 1)
    comprobar(r, `${m.id}: mayor o menor`, M.esMayor(m.id) === (m.esc[2] === 4))
    for (const casa of ['C', 'G', 'D', 'A', 'E', 'B', 'F', 'Bb']) comprobar(r, `${casa} ${m.id}: bien escrito`, [0, 1, 2, 3, 4, 5, 6].map((k) => Note.pitchClass(M.enCasa(`${casa}4`, m.id, k))).join() === Scale.get(`${casa} ${TONAL[m.id]}`).notes.join() && Scale.get(`${casa} ${TONAL[m.id]}`).notes.every((n) => n.length < 3))
  }
  // El cambio espera al compás
  let que = { modo: 'lidio' }
  const f = M.fraseMundo({ ahora: () => que })
  const trozo = (k) => cromas(f.eventos(f, k))
  trozo(0)
  que = { modo: 'frigio', capa: true }
  comprobar(r, 'a mitad del compás no cambia', [1, 2, 3].every((k) => trozo(k).every((c) => M.modoDe('lidio').esc.includes(c)) && !f.eventos(f, k).some((e) => e.nota === 'kick')) && f.entro().modo === 'lidio')
  comprobar(r, 'en el siguiente, sí', [4, 5, 6, 7].flatMap(trozo).includes(1) && f.entro().modo === 'frigio' && f.eventos(f, 4).some((e) => e.nota === 'kick'))
  // Los que esperan y los que cortan
  for (const [k, y] of pasos[3].rondas.entries()) {
    const [bueno, malo] = y.sonidos.map((s) => s.groove.filter((e) => e.nota === 'C2').map((e) => e.inicio))
    comprobar(r, `¿cuál esperó?, ronda ${k}`, y.correcta === 0 && bueno.every((p) => p % 16 === 0) && malo.some((p) => p % 16) && y.sonidos.every((s) => s.groove.every((e) => e.inicio < 64)), malo.join())
  }

  // El mapa: cada ronda empieza mal y su respuesta vale
  const todos = M.MODOS_CINE.map((m) => m.id)
  for (const [k, y] of pasos[REPARTE].objetivo.rondas.entries()) {
    const regla = M.REGLAS[y.regla]
    let valen = 0
    const pistas = new Set()
    for (const a of todos) for (const b of todos) for (const c of todos) {
      const x = regla([a, b, c])
      if (x) pistas.add(x[1])
      else valen++
    }
    comprobar(r, `mapa, ronda ${k}: empieza mal y su respuesta vale (valen ${valen})`, regla(y.de) && regla(y.es) === null && valen > 1 && valen < 40 && pistas.size >= 2)
  }
  // La escena: idem, con más de una salida
  for (const [k, y] of pasos[JUSTO].objetivo.rondas.entries()) {
    const valen = []
    for (let bpm = M.BPM_MIN; bpm <= M.BPM_MAX; bpm++) for (let en = 1; en <= M.ultimoCompas(bpm); en++) if (!M.fallaEscena({ bpm, en }, y)) valen.push(`${bpm}/${en}`)
    comprobar(r, `escena, ronda ${k}: empieza mal y su respuesta vale`, M.fallaEscena({ bpm: 100, en: 2 }, y) && valen.includes(y.es.join('/')) && valen.length >= 3, valen.join())
    comprobar(r, `escena, ronda ${k}: la explicación hace bien la cuenta`, Math.abs(M.desfase({ bpm: y.es[0], en: y.es[1] }, y.t)) < 0.001 && y.explicacion.includes(String(y.t).replace('.', ',')))
  }
  comprobar(r, 'escena: a 90 también cae', !M.fallaEscena({ bpm: 90, en: 3 }, { t: 8 }))
  const e = pasos[MOMENTO].escena
  comprobar(r, 'el momento: antes, justo y después', e.versiones.map(([, en]) => Math.sign(M.desfase({ bpm: e.bpm, en }, e.t))).join() === '-1,0,1')
  for (const [k, y] of pasos[9].rondas.entries()) {
    const s = y.sonidos[0]
    const [bpm, seg] = y.pregunta.match(/\d+/g).map(Number)
    const golpe = s.groove.find((x) => x.nota === 'C5' && x.duracion === 12).inicio
    comprobar(r, `¿en qué compás?, ronda ${k}`, s.bpm === bpm && (golpe * 15) / bpm === seg && y.opciones[y.correcta] === `El ${golpe / 16 + 1}`, `${golpe}`)
  }
  for (const [k, y] of pasos[12].rondas.entries()) {
    const altura = (de) => y.sonidos[0].groove.filter((x) => x.inst === 'melodia' && x.inicio >= de && x.inicio < de + 32).reduce((s, x) => s + Note.midi(x.nota), 0)
    comprobar(r, `¿aclaró?, ronda ${k}`, y.opciones[y.correcta] === (altura(32) > altura(0) ? 'Aclaró' : 'Oscureció'))
  }
  comprobar(r, 'ejemplos: con su enlace', pasos[13].fichas.filas.every((x) => x.enlace.href.startsWith('https://www.hooktheory.com/theorytab/view/') && x.sonido.groove.length))
  const b = PREGUNTAS['8.5'][1]
  comprobar(r, 'banco: la cuenta', 5 * M.segundosCompas(100) === 12 && b.opciones[b.correcta] === 'El 6')

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerMapa() === null)
  G.guardarCasa({ casa: 3, tuya: false })
  G.guardarMapa({ modos: ['frigio', 'mayor', 'lidio'], nombres: ['Mi casa', '', 'Una torre con un nombre larguísimo'] })
  comprobar(r, 'se guarda sin pisar', G.leerMapa().modos[0] === 'frigio' && G.leerMapa().nombres.join('|') === 'Mi casa|Bosque|Una torre co' && G.leerCasa().casa === 3, G.leerMapa().nombres.join('|'))
  comprobar(r, 'lo dañado no pasa', [null, {}, { modos: ['lidio'] }, { modos: ['lidio', 'locrio', 'mayor'] }].every((x) => !M.limpiarMapa(x)))
  delete globalThis.localStorage

  // El nivel 13 de Melodía
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: nivel 13, lo abre la A4.5', m.niveles >= 13 && m.requiereNivel[13] === '8.5' && m.opciones(13).map((o) => o.label).join() === 'Lidio,Mixolidio,Dórico,Frigio' && m.preguntaNivel(13) === '¿A qué modo pasó?')
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const casas = new Set()
    const salidas = new Set()
    for (let k = 0; k < 300; k++) {
      const p = m.generar(13, { dificultad: dif }, null, { items: {}, nuevos: [] })
      const id = p.item.slice(5)
      const g = p.sonido.groove
      const canta = g.filter((x) => x.inst === 'melodia')
      const casa = Note.chroma(canta[0].nota)
      casas.add(casa)
      const de = p.explicacion.match(/Salió en \*\*(\w+)/)[1]
      salidas.add(`${de}-${id}`)
      const en = (modo) => M.modoDe(modo).esc.map((s) => (s + casa) % 12)
      if (!cromas(g.filter((x) => x.inicio < 32)).every((c) => en(de).includes(c))) malos.push('antes: nota de otro modo')
      if (!cromas(g.filter((x) => x.inicio >= 32)).every((c) => en(id).includes(c))) malos.push('después: nota de otro modo')
      if (canta.length !== 15 || Note.chroma(canta.at(-1).nota) !== casa || Note.chroma(canta[7].nota) !== casa) malos.push('casa')
      const nueva = en(id).filter((c) => !en(de).includes(c))
      if (!nueva.length || !nueva.some((c) => canta.slice(7).some((x) => Note.chroma(x.nota) === c))) malos.push('no canta la que cambió')
      const alturas = g.flatMap((x) => x.nota).map(Note.midi).filter(Boolean)
      if (Math.min(...alturas) < 36 || Math.max(...alturas) > 84) malos.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
      const otra = p.sonidoDe('pasa-lidio').groove
      if (otra.length !== g.length || otra.filter((x) => x.inicio < 32).map((x) => String(x.nota)).join() !== g.filter((x) => x.inicio < 32).map((x) => String(x.nota)).join()) malos.push('comparar')
    }
    comprobar(r, `Melodía 13, compañía ${dif}`, !malos.length && (dif < 3 ? casas.size === 1 : casas.size === 8) && salidas.size === (dif < 4 ? 4 : 8), `${malos.slice(0, 3)} ${casas.size} ${salidas.size}`)
  }
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
  const errores = []
  let donde = ''
  page.on('pageerror', (e) => errores.push(donde + String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(donde + m.text()))
  const preparar = async (progreso, { opciones = {}, oido = null, melodia = null, armonia = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido, melodia, armonia]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
        if (melodia) localStorage.setItem('teoria-musical:melodia:v1', JSON.stringify(melodia))
        if (armonia) localStorage.setItem('teoria-musical:armonia:v1', JSON.stringify(armonia))
      },
      [tema, progreso, opciones, oido, melodia, armonia],
    )
  }
  const irAlPaso = async (n, mas) => {
    donde = `[paso ${n + 1}] `
    await preparar({ lecciones: { '8.5': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/8.5/guiada')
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
    await espera(450)
  }
  const estado = (que) => page.locator(`[data-${que}]`).first().getAttribute(`data-${que}`)
  /** Lo que tapa la barra de abajo, en px (negativo = nada). */
  const tapa = () => page.evaluate(() => document.querySelector('[data-aire]').getBoundingClientRect().bottom - (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top)
  const modos = () => page.locator('[data-mundo]').getAttribute('data-mundo')
  const suena = () => page.locator('[data-mundo]').getAttribute('data-suena')
  const llega = (modo) => page.waitForFunction((m) => document.querySelector('[data-mundo]').getAttribute('data-suena') === m, modo, { timeout: 9000 }).then(() => true, () => false)
  const ir = async (z) => {
    await page.locator(`[data-ir="${z}"]`).click()
    await page.waitForFunction((k) => document.querySelector('[data-mundo]').getAttribute('data-zona') === k, String(z))
    await espera(120)
  }
  const pon = async (z, modo) => {
    await ir(z)
    await page.locator(`[data-modo="${modo}"]`).click()
    await espera(120)
  }
  const chicos = () => page.evaluate(() => [...document.querySelectorAll('main button, main a, main input')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 43.5).map((b) => b.textContent.slice(0, 20)))

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      comprobar(r, `paso ${n + 1}: abre y cabe`, ancho <= 375 && titulo?.includes(pasos[n].titulo.slice(0, 12)), `${ancho} ${titulo}`)
      await foto(`paso-${String(n + 1).padStart(2, '0')}`)
    }
  }
  if (parte === 2) {
    // Camina
    await irAlPaso(CAMINA)
    comprobar(r, 'camina: no deja seguir', await boton().isDisabled())
    comprobar(r, 'camina: nada tapa el mapa', (await tapa()) <= 0, String(await tapa()))
    await ir(1)
    const empezo = await suena()
    comprobar(r, 'camina: al llegar, suena', (await llega('dorico')) && ['', 'lidio', 'dorico'].includes(empezo), empezo)
    const caja = await page.locator('[data-mundo] svg').boundingBox()
    await page.mouse.move(caja.x + caja.width * 0.5, caja.y + 120)
    await page.mouse.down()
    await page.mouse.move(caja.x + caja.width * 0.85, caja.y + 120, { steps: 6 })
    comprobar(r, 'camina: arrastrarlo lo lleva', (await page.locator('[data-mundo]').getAttribute('data-zona')) === '2')
    await page.mouse.up()
    comprobar(r, 'camina: la cueva entra después', await llega('frigio'))
    await foto('camina')
    await page.locator('[data-mundo] svg').focus()
    await page.keyboard.press('ArrowLeft')
    await espera(700)
    await page.keyboard.press('ArrowLeft')
    comprobar(r, 'camina: con flechas, al pueblo; las tres', (await llega('lidio')) && (await listo()))
    // El enemigo
    await irAlPaso(ENEMIGO)
    await page.locator('[data-enemigo]').click()
    comprobar(r, 'enemigo: entra encima', await llega('mixolidio+enemigo'))
    await foto('enemigo')
    comprobar(r, 'enemigo: falta quitarlo', await boton().isDisabled())
    await page.locator('[data-enemigo]').click()
    comprobar(r, 'enemigo: se va y sigue', (await llega('mixolidio')) && (await listo()))
    // Tu mapa
    await irAlPaso(TUYO)
    comprobar(r, 'tuyo: no deja seguir', await boton().isDisabled())
    comprobar(r, 'tuyo: botones grandes', !(await chicos()).length, (await chicos()).join())
    await pon(1, 'mixolidio')
    await page.locator('[data-nombre-zona]').fill('El mercado')
    comprobar(r, 'tuyo: deja seguir y dice su nombre', (await listo()) && (await page.locator('[data-ir="1"]').textContent()).includes('El mercado'))
    await foto('tuyo')
    const guardado = await page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:armonia:v1')).mapa)
    comprobar(r, 'tuyo: se guarda', guardado.modos.join() === 'mayor,mixolidio,frigio' && guardado.nombres[1] === 'El mercado', JSON.stringify(guardado))
    await irAlPaso(TUYO, { armonia: { mapa: guardado }, melodia: { motivo: { idea: [[0, 4, 4], [4, 4, 5], [8, 4, 2]] } } })
    comprobar(r, 'tuyo: vuelve, con tu motivo', (await modos()) === 'mayor,mixolidio,frigio' && (await estado('tema')) === 'motivo' && (await listo()))
  }
  if (parte === 3) {
    await irAlPaso(REPARTE)
    comprobar(r, 'reparte: no deja comprobar', await boton().isDisabled())
    comprobar(r, 'reparte: caben los modos', (await tapa()) <= 0, String(await tapa()))
    await foto('reparte')
    await pon(2, 'lidio')
    await apretar()
    comprobar(r, 'reparte: oro en el bosque', (await estado('mundo-paso')) === 'aviso' && (await page.locator('[data-marca=oro]').getAttribute('data-ir')) === '1', await info())
    await foto('reparte-oro')
    await pon(1, 'menor')
    await pon(2, 'frigio')
    await apretar()
    comprobar(r, 'reparte: vale otra que cumpla', (await estado('mundo-paso')) === 'bien', await info())
    await foto('reparte-bien')
    await apretar()
    comprobar(r, 'reparte: la segunda empieza de cero', (await modos()) === 'menor,menor,mayor' && (await estado('ronda')) === '1')
    await pon(0, 'lidio')
    await apretar()
    comprobar(r, 'reparte: dice cuál es mayor', (await info()).includes('Pueblo'), await info())
    await pon(0, 'mayor')
    await apretar()
    comprobar(r, 'reparte: rojo, con una que cumple', (await estado('mundo-paso')) === 'rojo' && (await modos()) === 'menor,frigio,dorico' && (await page.locator('[data-marca=rojo]').count()) === 3, await modos())
    await foto('reparte-rojo')
    // El momento
    await irAlPaso(MOMENTO)
    await page.locator('[data-ab=v1]').click()
    await espera(700)
    comprobar(r, 'el momento: suena y camina', (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true' && (await estado('escena-suena')) === 'Justo')
    await foto('momento')
    await page.waitForSelector('[data-pasillo=abierta]', { timeout: 12000 })
    await foto('momento-abierta')
    await page.waitForFunction(() => document.querySelector('[data-panel-play]').getAttribute('aria-pressed') === 'false', null, { timeout: 9000 })
    comprobar(r, 'el momento: acaba sola', (await estado('pasillo')) === 'cerrada')
  }
  if (parte === 4) {
    await irAlPaso(JUSTO)
    const cinta = () => page.locator('[data-cinta]').getAttribute('data-cinta')
    comprobar(r, 'justo: empieza a 100 en el 3', (await cinta()) === '100/2' && (await boton().isDisabled()))
    comprobar(r, 'justo: nada tapa la escena', (await tapa()) <= 0, String(await tapa()))
    comprobar(r, 'justo: botones grandes', !(await chicos()).length, (await chicos()).join())
    await foto('justo')
    // La raya del compás 3 (4,8 s) sigue al dedo hasta el segundo 6: 80 BPM
    let b = await page.locator('[data-cinta]').boundingBox()
    const en = (s) => b.x + (s / 12) * b.width
    await page.mouse.move(en(4.8), b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(en(6), b.y + b.height / 2, { steps: 8 })
    await page.mouse.up()
    comprobar(r, 'justo: estirar sigue al dedo', (await cinta()) === '80/2', await cinta())
    await apretar()
    comprobar(r, 'justo: oro, por cuánto', (await estado('escena-paso')) === 'aviso' && (await info()).includes('2 s antes'), await info())
    await foto('justo-oro')
    b = await page.locator('[data-cinta]').boundingBox()
    await page.mouse.move(en(6), b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(en(5.33), b.y + b.height / 2, { steps: 8 })
    await page.mouse.up()
    await page.locator('[data-compas="3"]').click()
    comprobar(r, 'justo: a 90, el compás 4', (await cinta()) === '90/3', await cinta())
    await apretar()
    comprobar(r, 'justo: también vale', (await estado('escena-paso')) === 'bien' && (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true', await info())
    await foto('justo-bien')
    await apretar()
    comprobar(r, 'justo: la segunda empieza de cero', (await cinta()) === '100/2')
    b = await page.locator('[data-cinta]').boundingBox()
    // Cae justo pero muy rápido: 107 en el compás 5 (8,97 s)
    for (let k = 0; k < 7; k++) await page.locator('[data-tempo="1"]').click()
    await page.mouse.click(en(4 * (240 / 107) + 0.8), b.y + b.height / 2)
    comprobar(r, 'justo: tocar un compás lo pone', (await cinta()) === '107/4', await cinta())
    await apretar()
    comprobar(r, 'justo: avisa del tempo', (await info()).includes('muy rápido'), await info())
    await page.locator('[data-compas="1"]').click()
    await apretar()
    comprobar(r, 'justo: rojo, con la buena', (await estado('escena-paso')) === 'rojo' && (await cinta()) === '80/3' && (await info()).includes('A 80, en el compás 4'), `${await cinta()} ${await info()}`)
    await foto('justo-rojo')
    // El nivel 13
    await preparar({ lecciones: { '6.1': { completada: true }, '8.5': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel: 13, nivelMax: 13, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/melodia')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Melodía 13: cuatro respuestas', (await page.locator('[data-opcion]').count()) === 4 && /^pasa-/.test(buena), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Melodía 13: acertar, con el oro', /Correcto/.test(await info()) && (await page.locator('[data-frase-chica] .bg-fijate').count()) > 0, `${buena} ${await info()}`)
    await foto('melodia-13-respuesta')
  }
  comprobar(r, 'sin errores', !errores.length, errores.slice(0, 3).join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
for (const [k, r] of Object.entries(resultados)) {
  const mal = Object.entries(r).filter(([, v]) => v !== 'ok')
  console.log(`${k}: ${Object.keys(r).length - mal.length} de ${Object.keys(r).length} bien`)
  mal.forEach(([n, v]) => console.log(`  ${n}: ${v}`))
}
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
