// Prueba la A5.3 «Sustitución tritonal y disminuidos de paso» (propuesta aprobada: https://claude.ai/artifact/Fa8zPZf6M8gcqw6HGukCGU) y el nivel 11 de «Funciones», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los dobles y los tres °7 contra Tonal, cada ronda de «El bajo camina» con TODAS sus respuestas posibles, tu bajo en los cuatro loops, las canciones, lo guardado y el nivel 11;
//  - los 15 pasos y el reto sin errores ni scroll de lado; La pareja (tocar, arrastrar, teclado, oro, rojo, bien), El bajo camina (igual, y el tuyo) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/de-paso.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro3)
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
const M = await import('../../src/theory/dePaso.js')
const { voz } = await import('../../src/theory/cadenas.js')
const { LOOPS } = await import('../../src/theory/septimas.js')
const { Chord, Note } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('9.3')
const PASOS = pasos.length
const [GIRA, DOBLE, SUBE, CUADRO, VUELTA, DONDE, CANCIONES, TUYO] = [1, 3, 8, 9, 11, 12, 13, 14]
const sinAdornos = (a) => a.replaceAll('♭', 'b').replaceAll('♯', '#').replace('°7', 'dim7').replace('°', 'dim').replace('m(maj7)', 'mMaj7')
const acordeTonal = (a) => Chord.get(sinAdornos(a))
const cromas = (l) => [...new Set(l.map(Note.chroma))].sort((a, b) => a - b).join()

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A5.3', codigoLeccion('9.3') === 'A5.3', codigoLeccion('9.3'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['9.3']?.requiere.join() === '9.1,7.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['9.3']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 P16 L2 P16 P8 O2 O2 L2 R31 P16 L2 R31 O2 L2 R31 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,4,5,6,8,11,12', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('9.3') === 134 && VERSIONES.includes(135) && VERSIONES.at(-1) === ORDEN.length)

  // La pareja, contra Tonal
  const siete = (pc) => acordeTonal(`${M.letra(pc)}7`).notes.map(Note.chroma)
  const doce = Array.from({ length: 12 }, (_, i) => i)
  comprobar(r, 'el doble es el único otro 7 con su 3.ª y su 7.ª', doce.every((d) => { const dos = [siete(d)[1], siete(d)[3]]; return doce.filter((x) => x !== d && dos.every((n) => siete(x).includes(n))).join() === String(M.doble(d)) && M.par(d).join() === dos.join() && M.fallaDoble(M.doble(d), d) === null }))
  comprobar(r, 'solo hay tres °7', new Set(doce.map((d) => cromas(acordeTonal(`${M.letra(d, true)}°7`).notes))).size === 3 && doce.every((d) => M.grupo(d) === M.grupo(d + 3)))
  comprobar(r, 'explorar: los dos que llevan las de oro', doce.filter((x) => M.lleva(x, M.par(pasos[GIRA].objetivo.es[0]))).join() === [...pasos[GIRA].objetivo.es].sort((a, b) => a - b).join())
  for (const [k, y] of pasos[DOBLE].objetivo.rondas.entries()) comprobar(r, `doble ${k + 1}: empieza mal y su respuesta se nombra`, M.fallaDoble(y.desde, y.dado) && (y.bien + y.explicacion).includes(`${M.letra(M.doble(y.dado))}7`))

  // El bajo camina: todas las respuestas posibles
  for (const i of [SUBE, VUELTA])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) {
      const falla = (con) => con.map((x, h) => M.fallaHueco(y.fijos, h, x))
      const valen = [0, 1].map((h) => Array.from({ length: 14 }, (_, s) => s - 1).flatMap((s) => ['7', '°7'].filter((t) => !M.fallaHueco(y.fijos, h, [s, t])).map((t) => s + t)))
      comprobar(r, `camina ${i + 1}.${k + 1}: su respuesta vale y los dos huecos empiezan mal`, falla(y.sol).every((f) => !f) && falla(y.con).every(Boolean))
      comprobar(r, `camina ${i + 1}.${k + 1}: cuántas valen`, valen.map((v) => v.length).join() === (i === VUELTA && !k ? '2,1' : '1,1'), JSON.stringify(valen))
      const f = M.fraseBajo(M.cinco(y.fijos, y.sol))
      const bajos = Array.from({ length: 12 }, (_, t) => f.eventos(f, t)).flat().filter((e) => typeof e.nota === 'string' && /\d/.test(e.nota)).map((e) => Note.midi(e.nota))
      comprobar(r, `camina ${i + 1}.${k + 1}: el bajo que suena va de medio en medio`, bajos.length === 5 && bajos.slice(1).every((b, j) => Math.abs(b - bajos[j]) === 1), bajos.join())
    }
  // Cada acorde suena lo que dice
  const l = new Set(['D♭7', 'A♭7', 'C♯°7', 'D♯°7', 'F♯°7', 'G♯°7', 'F°'])
  for (const loop of Object.keys(LOOPS))
    for (const a of ['arriba', 'abajo']) {
      const x = M.ocho({ loop, pasos: [a, a, a, a] })
      x.forEach((y) => l.add(y.cifra))
      const raiz = (c) => Note.chroma(acordeTonal(c).tonic)
      comprobar(r, `tu bajo: ${loop} ${a}`, x.every((y, i) => !(i % 2) || ((y.s - x[(i + 1) % 8].s) === (a === 'arriba' ? 1 : -1) && ((raiz(y.cifra) - raiz(x[(i + 1) % 8].cifra)) % 12 + 12) % 12 === (a === 'arriba' ? 1 : 11))) && x.every((y) => y.s % 12 === raiz(y.cifra)), x.map((y) => `${y.cifra}:${y.s}`).join(' '))
    }
  const malos = [...l].filter((a) => { const v = voz(a); return !acordeTonal(a).notes.length || cromas([v.bajo, ...v.notas]) !== cromas(acordeTonal(a).notes) })
  comprobar(r, `cada acorde suena lo que dice (${l.size})`, !malos.length, malos.join())
  for (const [k, y] of pasos[DONDE].rondas.entries()) {
    const { alturas } = y.mezcla.bajo
    const d = alturas[3] - alturas[2]
    comprobar(r, `¿por dónde?, ${k + 1}`, (d === -1 ? 0 : d === 1 ? 1 : 2) === y.correcta, alturas.join())
  }
  for (const f of pasos[CANCIONES].fichas.filas) comprobar(r, `${f.nombre}: enlace y sonido`, /^https:\/\/www\.hooktheory\.com\/theorytab\/view\//.test(f.enlace.href) && f.sonido.groove.every((e) => e.nota.length > 1) && (f.sonido.tiempos * 60) / f.sonido.bpm < 12)

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerPaso() === null)
  G.guardarCadena({ casa: 'Am', fichas: ['Bm7♭5 E7'] })
  G.guardarPaso({ loop: 'pop', pasos: ['abajo', null, 'arriba', null] })
  comprobar(r, 'se guarda sin pisar', JSON.stringify(G.leerPaso()) === '{"loop":"pop","pasos":["abajo",null,"arriba",null]}' && G.leerCadena().casa === 'Am')
  comprobar(r, 'lo dañado no pasa', [null, {}, { loop: 'x', pasos: ['abajo', null, null, null] }, { loop: 'do', pasos: [] }, { loop: 'do', pasos: [null, null, null, null] }, { loop: 'do', pasos: ['izquierda', null, null, null] }].every((y) => !M.limpiarPaso(y)))
  delete globalThis.localStorage

  // El nivel 11 de Funciones
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('funciones')
  comprobar(r, 'Funciones: nivel 11, lo abre la A5.3', m.niveles >= 11 && m.requiereNivel[11] === '9.3' && m.opciones(11).map((o) => o.label).join() === 'Desde arriba,Desde abajo,Con su V7' && m.opciones(10).length === 3 && m.preguntaNivel(11) === '¿Por dónde llegó?' && m.puntosNivel(11).etiquetas.length === 3 && m.nombreItem('abajo') === 'Desde abajo')
  for (let dif = 1; dif <= 5; dif++) {
    const mal = []
    const salen = new Set()
    let antes = null
    for (let k = 0; k < 200; k++) {
      const p = m.generar(11, { dificultad: dif }, antes, { items: {}, nuevos: [] })
      antes = p
      salen.add(p.item)
      const b = (id) => p.sonidoDe(id).notas.map((n) => Note.midi(n[0]))
      const d = (id) => b(id)[3] - b(id)[2]
      if (d('arriba') !== -1 || d('abajo') !== 1 || Math.abs(d('quinta')) < 5) mal.push(`bajo ${b('arriba')} ${b('abajo')} ${b('quinta')}`)
      const { acordes } = p.mezcla.bajo
      if (acordes.some((a, i) => !acordeTonal(a).notes.length || cromas(p.sonido.notas[i]) !== cromas(acordeTonal(a).notes))) mal.push(`${acordes} ${p.sonido.notas.join(' / ')}`)
      if (/undefined|##|♭♭|♯♯/.test(p.explicacion + acordes)) mal.push(p.explicacion + acordes)
      const alturas = p.sonido.notas.flat().map(Note.midi)
      if (Math.min(...alturas) < 35 || Math.max(...alturas) > 90) mal.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
    }
    comprobar(r, `Funciones 11, tonalidad ${dif}`, !mal.length && salen.size === 3, mal.slice(0, 3).join(' | '))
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
    donde = `[paso ${n + 1}] `
    await preparar({ lecciones: { '9.3': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/9.3/guiada')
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
  const suena = async () => (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true'
  const acorde = () => estado('la-pareja')
  const nota = async (i) => {
    await page.locator(`[data-nota="${i}"]`).click()
    await espera(150)
  }
  const arrastra = async (de, a) => {
    const [x, y] = [await page.locator(`[data-nota="${de}"]`).boundingBox(), await page.locator(`[data-nota="${a}"]`).boundingBox()]
    await page.mouse.move(x.x + x.width / 2, x.y + x.height / 2)
    await page.mouse.down()
    await page.mouse.move(y.x + y.width / 2, y.y + y.height / 2, { steps: 8 })
    await page.mouse.up()
    await espera(200)
  }
  const bajo = () => estado('el-bajo')
  /** Toca la columna de un hueco a la altura `s`. */
  const pon = async (h, s, techo, piso) => {
    const c = page.locator(`[data-hueco="${h}"]`)
    const b = await c.boundingBox()
    const paso = Math.min(22, 150 / (techo - piso))
    const alto = 24 + (techo - piso) * paso + 46
    await page.mouse.click(b.x + b.width / 2, b.y + ((24 + (techo - s) * paso) * b.height) / alto)
    await espera(150)
  }
  const tipo = async (t) => {
    await page.locator(`[data-ab="${t}"]`).click()
    await espera(150)
  }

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
    await irAlPaso(GIRA)
    comprobar(r, 'explorar: no deja seguir al empezar', await boton().isDisabled())
    await arrastra(9, 7)
    comprobar(r, 'explorar: arrastrar la nota gira el acorde', (await acorde()) === 'G7' && (await page.locator('[data-ficha="G7"]').isEnabled()), await acorde())
    await nota(1)
    comprobar(r, 'explorar: con los dos, listo', (await estado('pareja-paso')) === 'listo' && (await info()).includes('G7 y D♭7') && (await page.locator('[data-par]').count()) === 2)
    comprobar(r, 'explorar: la tarjeta no tapa el reloj', (await tapa()) <= 0, String(await tapa()))
    await foto('pareja-explorar')
    await irAlPaso(DOBLE)
    comprobar(r, 'doble: no se dibuja hasta comprobar', (await page.locator('[data-figura]').count()) === 0 && (await boton().isDisabled()))
    await nota(4)
    await apretar()
    comprobar(r, 'doble: oro', (await estado('pareja-paso')) === 'aviso' && (await page.locator('[data-figura]').count()) === 1 && (await info()).includes('E7 no toca'), await info())
    comprobar(r, 'doble: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    const ultima = await page.locator('[data-ficha="C7"]').boundingBox()
    comprobar(r, 'doble: tampoco tapa las fichas', ultima.y + ultima.height <= (await page.locator('[data-tarjeta-info]').boundingBox()).y + 2, `${ultima.y + ultima.height}`)
    await foto('pareja-oro')
    await page.locator('[data-la-pareja]').focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await apretar()
    comprobar(r, 'doble: bien, con el teclado', (await estado('pareja-paso')) === 'bien' && (await acorde()) === 'G♭7', `${await acorde()} ${await info()}`)
    await foto('pareja-bien')
    await apretar()
    comprobar(r, 'doble: la segunda', (await estado('ronda')) === '1' && (await acorde()) === 'E7', await acorde())
    await nota(2)
    await apretar()
    comprobar(r, 'doble: el mismo es otro aviso', (await info()).includes('Ese es el mismo'), await info())
    await nota(9)
    await apretar()
    comprobar(r, 'doble: rojo, con la buena', (await estado('pareja-paso')) === 'rojo' && (await acorde()) === 'A♭7', await acorde())
    await foto('pareja-rojo')
    await irAlPaso(CUADRO)
    await nota(1)
    await nota(2)
    comprobar(r, 'cuadrado: tres, pero falta girar uno más', (await estado('grupos')) === '3' && (await boton().isDisabled()))
    await nota(3)
    comprobar(r, 'cuadrado: se repite', (await estado('pareja-paso')) === 'listo' && (await page.locator('[data-dice]').textContent()).includes('mismas cuatro notas que C°7'), await page.locator('[data-dice]').textContent())
    await foto('pareja-cuadro')
  }
  if (parte === 3) {
    await irAlPaso(SUBE)
    await pon(0, 1, 5, -1)
    comprobar(r, 'bajo: tocar otra altura lo mueve y suena', (await bajo()) === 'C C♯7 Dm D7 Em' && (await suena()), await bajo())
    await apretar()
    comprobar(r, 'bajo: oro, los dos', (await estado('bajo-paso')) === 'aviso' && (await page.locator('[data-oro]').count()) === 2 && (await info()).includes('La nota está bien'), await info())
    comprobar(r, 'bajo: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('bajo-oro')
    await tipo('dis')
    await page.locator('[data-hueco="1"]').focus()
    await page.keyboard.press('ArrowUp')
    await tipo('dis')
    comprobar(r, 'bajo: teclado y tipo', (await bajo()) === 'C C♯°7 Dm D♯°7 Em' && (await page.locator('[data-medio]').count()) === 4, await bajo())
    await apretar()
    comprobar(r, 'bajo: bien', (await estado('bajo-paso')) === 'bien', await info())
    await foto('bajo-bien')
    await apretar()
    comprobar(r, 'bajo: la segunda', (await bajo()) === 'F F7 G A7 Am', await bajo())
    await pon(0, 6, 10, 4)
    await apretar()
    await apretar()
    comprobar(r, 'bajo: rojo, con la buena', (await estado('bajo-paso')) === 'rojo' && (await bajo()) === 'F F♯°7 G G♯°7 Am', await bajo())
    await foto('bajo-rojo')
    await irAlPaso(VUELTA)
    await pon(0, 3, 5, -1)
    await pon(1, 1, 5, -1)
    await tipo('siete')
    await apretar()
    comprobar(r, 'vuelta: a un menor también vale el °7', (await estado('bajo-paso')) === 'bien', `${await bajo()} ${await info()}`)
    // Tu bajo
    await irAlPaso(TUYO)
    comprobar(r, 'tuyo: empieza vacío', (await bajo()).split('·').length === 5 && (await boton().isDisabled()), await bajo())
    await page.locator('[data-hueco="0"]').click()
    await page.locator('[data-hueco="1"]').click()
    await page.locator('[data-hueco="1"]').click()
    comprobar(r, 'tuyo: un toque, desde arriba; dos, desde abajo; y suena', (await listo()) && (await suena()) && /7$/.test((await bajo()).split(' ')[1]) && /°7$/.test((await bajo()).split(' ')[3]), await bajo())
    comprobar(r, 'tuyo: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await page.locator('[data-hueco="2"]').click()
    await page.locator('[data-hueco="3"]').click()
    await foto('tuyo')
    const mio = await bajo()
    await page.reload()
    await espera(700)
    comprobar(r, 'tuyo: al volver, ahí sigue', (await bajo()) === mio, await bajo())
    await page.locator('[data-hueco="1"]').click()
    comprobar(r, 'tuyo: el tercer toque lo quita', (await bajo()).split(' ')[3] === '·', await bajo())
    // El nivel 11
    await preparar({ lecciones: Object.fromEntries(['5.1', '7.5', '8.3', '8.4', '9.1', '9.2', '9.3'].map((x) => [x, { completada: true }])), retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { funciones: { v: 2, nivel: 11, nivelMax: 11, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/funciones')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('funciones-11')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Funciones 11: tres respuestas y su pregunta', (await page.locator('[data-opcion]').count()) === 3 && (await page.locator('h1').first().textContent()).includes('dónde llegó'), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(600)
    comprobar(r, 'Funciones 11: acertar, con el camino del bajo', /Correcto/.test(await info()) && (await page.locator('[data-bajo-chico]').count()) === 1, `${buena} ${await info()}`)
    await foto('funciones-11-respuesta')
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
