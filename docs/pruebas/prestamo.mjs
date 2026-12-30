// Prueba la A4.3 «Préstamo modal» (propuesta aprobada: https://claude.ai/artifact/2qqeWv31pPcjKxsDHwAUAh) y el nivel 7 de «Funciones», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los prestados contra Tonal, cada ronda de R22, R23, P9 y Clasificar, lo guardado y el nivel 7;
//  - los 15 pasos y el reto sin errores ni scroll de lado; R22, R23 y P9 en sus usos (oro, rojo, bien) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/prestamo.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro3)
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
const M = await import('../../src/theory/prestamo.js')
const { ACORDES } = await import('../../src/theory/colorModos.js')
const { Chord, Note, Scale } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('8.3')
const PASOS = pasos.length
const [EXPLORA, OIDO, LLEGA, CLASIFICA, BAJA, TUYO] = [1, 3, 5, 8, 10, 14]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A4.3', codigoLeccion('8.3') === 'A4.3', codigoLeccion('8.3'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['8.3']?.requiere.join() === '8.2,5.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['8.3']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 R22 L2 R22 L2 P9 O1 L2 O8 O2 R23 L2 L2 L5 R22 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,5,6,8,9,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('8.3') === 129 && VERSIONES.includes(130) && VERSIONES.at(-1) === ORDEN.length)

  // Los acordes, contra Tonal
  const cromas = (l) => [...new Set(l.map(Note.chroma))].sort((a, b) => a - b).join()
  const DO = Scale.get('C major').notes.map(Note.chroma)
  const MENOR = Scale.get('C minor').notes.map(Note.chroma)
  for (const [a, b] of Object.entries(M.MENOR)) {
    for (const x of [a, b]) comprobar(r, `${x}: sus notas`, cromas(ACORDES[x]) === cromas(Chord.get(x.replace('♭', 'b').replace('°', 'dim')).notes) && Note.chroma(M.bajoDe(x)) === Note.chroma(x.replace('♭', 'b').match(/^[A-G]b?/)[0]), ACORDES[x])
    comprobar(r, `${a} → ${b}: de una casa a la otra`, ACORDES[a].every((n) => DO.includes(Note.chroma(n))) && ACORDES[b].every((n) => MENOR.includes(Note.chroma(n))) && ACORDES[a].every((n, i) => [0, 1].includes(Note.midi(n) - Note.midi(ACORDES[b][i]))) && M.letras(b).some((z) => z.baja) && !M.letras(a).some((z) => z.baja))
    const [[, , canta]] = M.cantaDe([a])
    comprobar(r, `${a}: lo que se canta está en los dos`, [a, b].every((x) => ACORDES[x].map(Note.chroma).includes(Note.chroma(canta))))
    comprobar(r, `${b}: dice qué es`, M.DICE[a].includes(b))
  }
  comprobar(r, 'Dm7♭5', cromas(ACORDES['Dm7♭5']) === cromas(Chord.get('Dm7b5').notes) && M.letras('Dm7♭5').map((z) => z.n).join() === 'Re,Fa,La♭,Do', JSON.stringify(M.letras('Dm7♭5')))
  comprobar(r, 'el bajo de cada uno', M.bajoDe('A♭') === 'Ab1' && M.bajoDe('B°') === 'B1' && M.bajoDe('E♭') === 'Eb2')

  // Cada ronda
  for (const [k, y] of pasos[OIDO].objetivo.rondas.entries()) comprobar(r, `¿cuál pidieron?, ronda ${k}`, y.bien.startsWith(M.MENOR[y.loop[y.es]]) && y.bien.includes(M.NUMERO[M.MENOR[y.loop[y.es]]].replace('iv', 'iv menor')), y.bien)
  for (const [k, y] of pasos[BAJA].objetivo.rondas.entries()) {
    const si = M.chocan(y)
    const cuales = si.flatMap((v, i) => (v ? [i] : [])).join()
    const bien = M.melodiaCon(y.mel, si)
    comprobar(r, `también baja, ronda ${k}: empieza mal y su respuesta vale`, M.fallaMelodia(y, si.map(() => false))?.que === 'falta' && M.fallaMelodia(y, si) === null && M.fallaMelodia(y, si.map(() => true)).que === 'sobra' && y.mel.length === 8)
    comprobar(r, `también baja, ronda ${k}: todas en su compás`, si.every((v, i) => !v || Math.floor(i / 2) === y.prestado) && si.every((v, i) => !v || ACORDES[y.acordes[y.prestado]].map(Note.chroma).includes(Note.chroma(bien[i][2]))), cuales)
    comprobar(r, `también baja, ronda ${k}: una sobra y otra falta`, M.fallaMelodia(y, si.map((v, i) => (v ? false : i === 0))).que === 'ambas')
  }
  for (const [k, y] of pasos[LLEGA].objetivo.rondas.entries()) {
    const casa = y.llega.map(Note.chroma)
    const cerca = Array.from({ length: 24 }, (_, i) => 60 + i).filter((m) => casa.includes(m % 12)).sort((a, b) => Math.abs(a - Note.midi(y.nota)) - Math.abs(b - Note.midi(y.nota)))[0]
    comprobar(r, `llega a casa, ronda ${k}`, Note.midi(y.va) === cerca && ![0, 4, 7].includes(Note.chroma(y.nota)) && ACORDES[y.acorde].map(Note.chroma).includes(Note.chroma(y.nota)) && y.llega.every((n) => [0, 4, 7].includes(Note.chroma(n))), `${cerca}`)
  }
  for (const [k, y] of pasos[CLASIFICA].rondas.entries()) comprobar(r, `clasificar, ronda ${k}`, y.fichas.every((f) => (f.caja === 'mayor') === ACORDES[f.nombre].every((n) => DO.includes(Note.chroma(n)))))
  // El oído: el compás que se pregunta es el único fuera de Do mayor
  const fuera = (s) => [...new Set(s.groove.flatMap((e) => [e.nota].flat().filter((n) => Number.isFinite(Note.chroma(n)) && !DO.includes(Note.chroma(n))).map(() => Math.floor(e.inicio / 16))))].join()
  for (const [k, y] of pasos[9].rondas.entries()) comprobar(r, `¿en qué compás?, ronda ${k}`, fuera(y.sonidos[0]) === String(y.correcta), fuera(y.sonidos[0]))
  comprobar(r, '¿dónde cambió?', fuera(pasos[0].rondas[0].sonidos[1]) === '2' && fuera(pasos[0].rondas[0].sonidos[0]) === '')
  for (const [k, y] of pasos[6].rondas.entries()) comprobar(r, `¿F o Fm?, ronda ${k}`, fuera(y.sonidos[0]) === '' && fuera(y.sonidos[1]) !== '')
  comprobar(r, 'banco: el compás del prestado', fuera(PREGUNTAS['8.3'][1].sonidos[0]) === '1')
  const x = { acordes: ['C', 'Am', 'Fm', 'C'], mel: M.cantaDe(['C', 'Am', 'F', 'C']) }
  const f = M.frasePrestamo(x)
  comprobar(r, 'bucle = sonido', Array.from({ length: 16 }, (_, k) => f.eventos(f, k).map((e) => `${e.nota} ${(4 * (k + e.t)).toFixed(2)}`)).flat().sort().join() === M.suenaPrestamo(x.acordes, x).groove.map((e) => `${e.nota} ${e.inicio.toFixed(2)}`).sort().join())

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerPrestamo() === null)
  G.guardarCasa({ casa: 3, tuya: false })
  G.guardarPrestamo({ loop: 'pop', baja: 1 })
  comprobar(r, 'se guarda sin pisar', G.leerPrestamo().loop === 'pop' && G.leerPrestamo().baja === 1 && G.leerCasa().casa === 3)
  comprobar(r, 'lo dañado no pasa', [null, {}, { loop: 'sol', baja: 1 }, { loop: 'do', baja: 4 }, { loop: 'do', baja: null }].every((y) => !M.limpiarPrestamo(y)) && M.loopDe('sol') === 'do' && M.loopDe(undefined) === 'do' && M.loopDe('noche') === 'noche')
  delete globalThis.localStorage

  // El nivel 7 de Funciones
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('funciones')
  comprobar(r, 'Funciones: nivel 7, lo abre la A4.3', m.niveles === 7 && m.requiereNivel[7] === '8.3' && m.opciones(7).map((o) => o.label).join() === 'iv,♭III,♭VII,Ninguno' && m.opciones(6).length === 3 && m.opciones(1).length === 2 && m.preguntaNivel(6) === undefined)
  comprobar(r, 'Funciones: sus puntitos', m.puntosNivel(7).etiquetas.length === m.puntosNivel(7).encendidos.length && m.puntosNivel(6).etiquetas.length === 7)
  for (const id of ['iv', '♭III', '♭VII']) comprobar(r, `${id} en Mi♭`, M.prestadoEn('Eb4', id).cifrado === { iv: 'A♭m', '♭III': 'G♭', '♭VII': 'D♭' }[id], M.prestadoEn('Eb4', id).cifrado)
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const salen = new Set()
    let antes = null
    for (let k = 0; k < 300; k++) {
      const p = m.generar(7, { dificultad: dif }, antes, { items: {}, nuevos: [] })
      antes = p
      salen.add(p.item)
      const casa = Note.chroma(p.sonido.notas[0][0])
      const mayor = DO.map((n) => (n + casa) % 12)
      const raros = p.sonido.notas.map((v) => v.some((n) => !mayor.includes(Note.chroma(n))))
      const { acordes, prestado } = p.mezcla.loop
      if (raros.filter(Boolean).length !== (p.item === 'ninguno' ? 0 : 1) || (prestado ?? -1) !== raros.indexOf(true)) malos.push(`${p.item} ${raros}`)
      if (p.sonido.notas.length !== 4 || acordes.length !== 4 || acordes.some((a, i) => !a || a === acordes[i - 1])) malos.push(acordes.join())
      if (p.item !== 'ninguno' && !p.explicacion.startsWith(acordes[prestado])) malos.push(p.explicacion)
      const sin = p.sonidoDe('ninguno').notas
      if (sin.some((v) => v.some((n) => !mayor.includes(Note.chroma(n))))) malos.push('sin préstamo')
      const alturas = p.sonido.notas.flat().map(Note.midi)
      if (Math.min(...alturas) < 36 || Math.max(...alturas) > 88) malos.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
      if (p.notas.length !== 3) malos.push('teclas')
    }
    comprobar(r, `Funciones 7, tonalidad ${dif}`, !malos.length && salen.size === 4, malos.slice(0, 3).join(' | '))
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
    await preparar({ lecciones: { '8.3': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/8.3/guiada')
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
  const toca = async (c) => {
    await page.locator(`[data-compas="${c}"]`).click()
    await espera(250)
  }
  const suena = async () => (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true'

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
    // Explorar
    await irAlPaso(EXPLORA)
    comprobar(r, 'explorar: no deja seguir', await boton().isDisabled())
    comprobar(r, 'explorar: nada tapa las casas', (await tapa()) <= 0, String(await tapa()))
    await toca(2)
    comprobar(r, 'explorar: baja F y suena', (await estado('las-dos-casas')) === '2' && (await page.locator('[data-piso="Fm"]').count()) === 1 && (await suena()) && (await estado('dice') !== null) && (await page.locator('[data-dice]').textContent()).includes('iv menor'))
    await foto('casas')
    await toca(1)
    comprobar(r, 'explorar: solo uno a la vez', (await page.locator('[data-piso="A♭"]').count()) === 1 && (await page.locator('[data-piso="F"]').count()) === 1)
    await toca(1)
    comprobar(r, 'explorar: tocarlo lo regresa', (await estado('las-dos-casas')) === 'nada')
    await toca(0)
    await toca(3)
    comprobar(r, 'explorar: los cuatro', (await listo()) && (await estado('casas-paso')) === 'listo')
    await espera(400)
    comprobar(r, 'explorar: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('casas-listo')
    // De oído: oro y bien; luego rojo
    await irAlPaso(OIDO)
    comprobar(r, 'oído: el original va tapado', (await estado('las-dos-casas')) === '?')
    await page.locator('[data-panel-play]').click()
    await espera(400)
    await foto('oido-original')
    await toca(1)
    comprobar(r, 'oído: al bajar, suena lo tuyo', (await estado('las-dos-casas')) === '1' && (await page.locator('[data-ab=tuyo]').getAttribute('aria-pressed')) === 'true')
    await apretar()
    comprobar(r, 'oído: oro', (await estado('casas-paso')) === 'aviso', await info())
    comprobar(r, 'oído: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('oido-oro')
    await toca(2)
    await apretar()
    comprobar(r, 'oído: bien', (await estado('casas-paso')) === 'bien' && (await info()).includes('iv menor'), await info())
    await foto('oido-bien')
    await apretar()
    comprobar(r, 'oído: la segunda empieza tapada', (await estado('las-dos-casas')) === '?' && (await estado('ronda')) === '1')
    await toca(0)
    await apretar()
    await toca(2)
    await apretar()
    comprobar(r, 'oído: rojo, con la buena', (await estado('casas-paso')) === 'rojo' && (await estado('las-dos-casas')) === '1' && (await info()).includes('♭III'), await info())
    await foto('oido-rojo')
    // Llega a casa
    await irAlPaso(LLEGA)
    const tecla = (n) => page.locator(`[data-note="${n}"], [data-nota="${n}"]`).first()
    comprobar(r, 'llega: dice a dónde', (await page.locator('[data-descansar]').textContent()).includes('Fm y luego C'), await page.locator('[data-descansar]').textContent())
    await foto('llega')
    await tecla('C5').click()
    await espera(300)
    comprobar(r, 'llega: saltó', (await estado('descansar')) === 'aviso' && (await info()).includes('saltó'), await info())
    await tecla('G4').click()
    await espera(400)
    comprobar(r, 'llega: bien', (await estado('descansar')) === 'bien', await info())
    await foto('llega-bien')
  }
  if (parte === 3) {
    // También baja
    await irAlPaso(BAJA)
    const pinta = () => estado('tambien-baja')
    const nota = async (i) => {
      const b = await page.locator('[data-tambien-baja] svg').boundingBox()
      await page.mouse.click(b.x + ((i + 0.5) * b.width) / 8, b.y + b.height - 12)
      await espera(200)
    }
    await nota(3)
    comprobar(r, 'baja: tocar la columna la baja y suena', (await pinta()) === '00010000' && (await page.locator('[data-antes]').count()) === 1 && (await suena()), await pinta())
    await apretar()
    comprobar(r, 'baja: una sobra y otra falta', (await info()).includes('Casi') && (await page.locator('[data-oro]').count()) === 2, await info())
    comprobar(r, 'baja: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('baja-oro')
    await nota(3)
    await page.locator('[data-nota="4"]').focus()
    await page.keyboard.press('Enter')
    await espera(200)
    comprobar(r, 'baja: también con el teclado', (await pinta()) === '00001000', await pinta())
    await apretar()
    comprobar(r, 'baja: bien', (await estado('baja-paso')) === 'bien', await info())
    await foto('baja-bien')
    await apretar()
    await nota(2)
    await apretar()
    await apretar()
    comprobar(r, 'baja: rojo, con la buena', (await estado('baja-paso')) === 'rojo' && (await pinta()) === '00000100', `${await pinta()} ${await info()}`)
    await foto('baja-rojo')
    // Tu préstamo
    await irAlPaso(TUYO, { armonia: { septimas: { loop: 'pop', altos: [12, 11, 10, 12] } } })
    comprobar(r, 'tuyo: empieza en tu loop de la A3.1', (await estado('loop')) === 'pop' && (await boton().isDisabled()), await estado('loop'))
    await toca(1)
    comprobar(r, 'tuyo: ya deja seguir', await listo())
    await espera(300)
    comprobar(r, 'tuyo: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('tuyo')
    const guardado = () => page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('teoria-musical:armonia:v1')).prestamo))
    comprobar(r, 'tuyo: se guarda', (await guardado()) === '{"loop":"pop","baja":1}', await guardado())
    await page.locator('[data-ab=noche]').click()
    comprobar(r, 'tuyo: otro loop empieza sin bajar', (await estado('las-dos-casas')) === 'nada' && (await boton().isDisabled()))
    // El nivel 7
    await preparar({ lecciones: { '5.1': { completada: true }, '7.5': { completada: true }, '8.3': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { funciones: { v: 2, nivel: 7, nivelMax: 7, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/funciones')
    await page.reload()
    await espera(900)
    await foto('funciones-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('funciones-7')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Funciones 7: cuatro respuestas y su pregunta', (await page.locator('[data-opcion]').count()) === 4 && (await page.locator('h1').first().textContent()).includes('prestado'), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Funciones 7: acertar, con el loop', /Correcto/.test(await info()) && (await estado('loop-chico')) !== null, `${buena} ${await info()}`)
    await foto('funciones-7-respuesta')
  }
  comprobar(r, 'sin errores', !errores.length, errores.slice(0, 3).join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
for (const [k, r] of Object.entries(resultados)) {
  const mal = Object.entries(r).filter(([, v]) => v !== 'ok')
  console.log(`${k}: ${Object.keys(r).length - mal.length} de ${Object.keys(r).length} bien`)
  mal.forEach(([n, v]) => console.log(`  ${n}: ${v}`))
}
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
