// Prueba la A5.2 «Cadenas de ii–V» (propuesta aprobada: https://claude.ai/artifact/LZ1CAebku1JzbeNLgJXubq) y el nivel 10 de «Funciones», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, cada ronda del dominó con TODAS sus filas posibles, las dos voces de La bajada contra Tonal, las canciones, lo guardado y el nivel 10;
//  - los 15 pasos y el reto sin errores ni scroll de lado; el dominó (tocar, arrastrar, oro, rojo, bien, el tuyo), La bajada (tocar, dibujar, teclado) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/cadenas.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro3)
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
const M = await import('../../src/theory/cadenas.js')
const { Chord, Note } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('9.2')
const PASOS = pasos.length
const [ARMA, CIRCULO, BAJA, MENOR, CANCIONES, DONDE, TUYA] = [4, 5, 8, 10, 11, 12, 14]
const sinAdornos = (a) => a.replaceAll('♭', 'b').replaceAll('♯', '#')
const acordeTonal = (a) => Chord.get(sinAdornos(a))
const ordenes = (l, n) => (n ? l.flatMap((x) => ordenes(l.filter((y) => y !== x), n - 1).map((p) => [x, ...p])) : [[]])

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A5.2', codigoLeccion('9.2') === 'A5.2', codigoLeccion('9.2'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['9.2']?.requiere.join() === '9.1,7.4')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['9.2']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'L5 O1 P11 L2 R29 O7 O1 L2 R30 L2 R29 L2 O2 O3 R29 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '1,2,4,5,6,8,10,12,13', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('9.2') === 133 && VERSIONES.includes(134) && VERSIONES.at(-1) === ORDEN.length)

  // Cada acorde que suena es el que dice (contra Tonal)
  const piezas = new Set(M.CASAS.flatMap((c) => [c, ...M.manoDe(c)]))
  for (const i of [ARMA, MENOR]) for (const y of pasos[i].objetivo.rondas) [...y.mano, ...y.fila.filter(Boolean)].forEach((x) => piezas.add(x))
  for (const y of pasos[BAJA].objetivo.rondas) y.compases.forEach((x) => piezas.add(x))
  const cromas = (l) => [...new Set(l.map(Note.chroma))].sort((a, b) => a - b).join()
  const malos = [...piezas].flatMap((p) => p.split(' ')).filter((a) => {
    const v = M.voz(a)
    return cromas([v.bajo, ...v.notas]) !== cromas(acordeTonal(a).notes) || Note.chroma(v.bajo) !== Note.chroma(acordeTonal(a).tonic)
  })
  comprobar(r, `cada acorde suena lo que dice (${piezas.size} piezas)`, !malos.length, malos.join())
  const fichas = [...piezas].filter((p) => !M.esCasa(p))
  comprobar(r, 'cada ficha es un ii–V', fichas.every((f) => {
    const [ii, v] = f.split(' ').map(acordeTonal)
    return ['minor seventh', 'half-diminished'].includes(ii.type) && v.type === 'dominant seventh' && (Note.chroma(ii.tonic) + 5) % 12 === Note.chroma(v.tonic)
  }))

  // El dominó: todas las filas posibles
  for (const i of [ARMA, MENOR])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) {
      const huecos = y.fila.filter((f) => !f).length
      const llena = (l) => y.fila.map(((n) => (f) => f ?? l[n++])(0))
      const buenas = ordenes(y.mano, huecos).filter((l) => !M.fallaFila(llena(l)))
      comprobar(r, `dominó ${i + 1}.${k + 1}: su respuesta vale`, M.fallaFila(llena(y.sol)) === null && y.sol.every((f) => y.mano.includes(f)))
      comprobar(r, `dominó ${i + 1}.${k + 1}: cuántas valen`, buenas.length === (i === MENOR && !k ? 2 : 1), JSON.stringify(buenas))
      // Lo mismo, contado por quintas con Tonal
      const pegan = (l) => l.slice(1).every((b, j) => {
        const [ant, sig] = [l[j].split(' ').at(-1), b.split(' ')[0]].map((a) => Note.chroma(acordeTonal(a).tonic))
        return (M.esCasa(l[j]) ? ant : (ant + 5) % 12) === sig
      })
      comprobar(r, `dominó ${i + 1}.${k + 1}: pegar es ir una quinta abajo`, ordenes(y.mano, huecos).every((l) => { const f = M.fallaFila(llena(l)); return pegan(llena(l)) === (!f || f.que === 'color') || f?.que === 'color' }))
      comprobar(r, `dominó ${i + 1}.${k + 1}: no viene en orden`, y.mano.filter((f) => y.sol.includes(f)).join() !== y.sol.join())
    }
  comprobar(r, 'avisos', M.avisaFila({ que: 'ficha', en: 0 }, ['Am7 D7', 'Dm7 G7', 'Cmaj7'])[0] === 'D7 quiere ir a Sol.' && M.avisaFila({ que: 'casa', en: 0 }, ['Cmaj7', 'Dm7 G7'])[0].includes('Do.') && M.avisaFila(M.fallaFila(['Em7 A7', 'Dm7♭5 G7', 'Cmaj7']), ['Em7 A7', 'Dm7♭5 G7', 'Cmaj7'])[0].includes('casa menor'))
  for (const c of M.CASAS) for (const n of [1, 2, 3]) comprobar(r, `cadena de ${n} a ${c}`, M.fallaFila([...M.cadenaA(c, n), c]) === null && M.cadenaA(c, n).length === n && M.cadenaA(c, n).every((f) => M.manoDe(c).includes(f)))
  comprobar(r, 'en cada casa, cinco fichas distintas', M.CASAS.every((c) => new Set(M.manoDe(c)).size === 5))

  // La bajada
  for (const [k, y] of pasos[BAJA].objetivo.rondas.entries()) {
    comprobar(r, `bajada ${k + 1}: su respuesta vale, y nunca sube`, M.fallaBajada(y.sol, y.compases, [0, 1]) === null && y.sol.every((l) => l.every((m, c) => !c || (m <= l[c - 1] && l[c - 1] - m <= 2))))
    const l = M.cincoDe(y.compases)
    comprobar(r, `bajada ${k + 1}: en cada acorde, una 3.ª y una 7.ª`, l.every((a, c) => { const n = acordeTonal(a).notes.map(Note.chroma); return [y.sol[0][c], y.sol[1][c]].map((m) => n.indexOf(m % 12)).sort().join() === '1,3' }))
    const planas = y.sol.map((x, i) => (y.mueve.includes(i) ? x.map(() => x[0]) : x))
    comprobar(r, `bajada ${k + 1}: empieza mal`, M.fallaBajada(planas, y.compases, y.mueve)?.que === 'nota')
    const nombres = y.sol.flatMap((x) => x.map((m, c) => M.nombreEn(m, l[c])))
    comprobar(r, `bajada ${k + 1}: los nombres son los del acorde`, l.every((a, c) => [nombres[c], nombres[5 + c]].every((n) => acordeTonal(a).notes.map((x) => ({ C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' })[x[0]] + (x[1] === 'b' ? '♭' : x[1] === '#' ? '♯' : '')).includes(n))), nombres.join())
  }
  comprobar(r, 'bajada: saltar es otro aviso', M.fallaBajada([[74, 73, 72, 71, 71], [67, 67, 65, 65, 76]], ['Em7 A7', 'Dm7 G7', 'Cmaj7'], [1]).que === 'salta')
  // El círculo: cada respuesta está donde dice
  const { CIRCULO: VUELTA } = await import('../../src/theory/escalas.js')
  comprobar(r, 'círculo: cuatro lugares desde Si es Sol', (Note.chroma('B') + 20) % 12 === Note.chroma(pasos[CIRCULO].rondas[2].correcta) && VUELTA.length === 12)
  // ¿A dónde va?: la casa que se dice es la única que pega
  for (const [k, y] of pasos[DONDE].rondas.entries()) {
    const raiz = (s) => Note.chroma(s.groove.filter((e) => typeof e.nota === 'string' && /\d/.test(e.nota)).at(-1).nota)
    const v7 = raiz(y.sonidos[0])
    comprobar(r, `¿a dónde va?, ${k + 1}`, y.sonidos.slice(1).map((s) => (v7 + 5) % 12 === raiz(s)).join() === [0, 1, 2].map((i) => i === y.correcta).join())
  }
  for (const f of pasos[CANCIONES].fichas.filas) comprobar(r, `${f.nombre}: enlace y sonido`, /^https:\/\/(www\.hooktheory\.com\/theorytab\/view|viva\.pressbooks\.pub)\//.test(f.enlace.href) && f.sonido.groove.every((e) => e.nota.length > 2) && (f.sonido.tiempos * 60) / f.sonido.bpm < 12)
  const x = ['Em7 A7', 'Dm7 G7', 'Cmaj7']
  const f = M.fraseCadena(x)
  comprobar(r, 'bucle = sonido', Array.from({ length: 12 }, (_, k) => f.eventos(f, k).map((e) => `${e.nota} ${(4 * (k + e.t)).toFixed(2)}`)).flat().sort().join() === M.suenaCadena(x).groove.map((e) => `${e.nota} ${e.inicio.toFixed(2)}`).sort().join())
  const { TOQUES } = await import('../../src/theory/toques.js')
  for (const id of ['lofi', 'soul', 'rnb']) {
    const g = M.fraseCadena(['Em7 A7', null, 'Cmaj7'], { toque: TOQUES[id] })
    const suenan = Array.from({ length: 12 }, (_, k) => g.eventos(g, k))
    comprobar(r, `tu cadena con ${id}`, suenan.every((l) => l.every((e) => e.t >= 0 && e.t < 1.6 && e.duracion > 0)) && suenan.slice(4, 8).flat().every((e) => !/\d/.test(e.nota)) && suenan[2].concat(suenan[3]).some((e) => /^A2|^A3/.test(e.nota)))
  }

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerCadena() === null)
  G.guardarEmpujon({ loop: 'pop', con: [1] })
  G.guardarCadena({ casa: 'Am', fichas: ['C♯m7 F♯7', 'Bm7♭5 E7'] })
  comprobar(r, 'se guarda sin pisar', JSON.stringify(G.leerCadena()) === '{"casa":"Am","fichas":["C♯m7 F♯7","Bm7♭5 E7"]}' && G.leerEmpujon().con[0] === 1)
  comprobar(r, 'lo dañado no pasa', [null, {}, { casa: 'Gm', fichas: ['Dm7 G7'] }, { casa: 'Cmaj7', fichas: [] }, { casa: 'Cmaj7', fichas: ['hola'] }, { casa: 'Cmaj7', fichas: [null] }, { casa: 'Cmaj7', fichas: ['Dm7 G7', 'Dm7 G7'] }, { casa: 'Cmaj7' }].every((y) => !M.limpiarCadena(y)))
  delete globalThis.localStorage

  // El nivel 10 de Funciones
  const { getModoOido } = await import('../../src/theory/oido.js')
  const { notasPiano } = await import('../../src/theory/pianoRespuesta.js')
  const m = getModoOido('funciones')
  comprobar(r, 'Funciones: nivel 10, lo abre la A5.2', m.niveles >= 10 && m.requiereNivel[10] === '9.2' && m.opciones(10).map((o) => o.label).join() === 'Llegó,Siguió,Se desvió' && m.opciones(9).length === 5 && m.opciones(8).length === 4 && m.preguntaNivel(10) === '¿Llegó o siguió?' && m.puntosNivel(10).etiquetas.length === 3 && m.nombreItem('siguio') === 'Siguió')
  for (let dif = 1; dif <= 5; dif++) {
    const mal = []
    const salen = new Set()
    let antes = null
    for (let k = 0; k < 200; k++) {
      const p = m.generar(10, { dificultad: dif }, antes, { items: {}, nuevos: [] })
      antes = p
      salen.add(p.item)
      const casa = Note.chroma(p.sonido.notas[0][0])
      const raices = { llego: [0, 'major seventh'], siguio: [0, 'minor seventh'], desvio: [9, 'minor seventh'] }
      const esta = (id, l) => { const [s, tipo] = raices[id]; const a = Chord.getChord(tipo === 'major seventh' ? 'maj7' : 'm7', Note.fromMidiSharps(60 + ((casa + s) % 12)).replace(/\d/, '')); return cromas(l) === cromas(a.notes) && Note.chroma(l[0]) === (casa + s) % 12 }
      if (p.sonido.notas.length !== 4 || !esta(p.item, p.sonido.notas[3]) || !['llego', 'siguio', 'desvio'].every((id) => esta(id, p.sonidoDe(id).notas[3]))) mal.push(`${p.item} ${p.sonido.notas[3]}`)
      const piano = notasPiano(p.piano)
      if (p.item !== 'llego' && piano.oro.length !== { siguio: 2, desvio: 1 }[p.item]) mal.push(`oro ${p.item} ${piano.oro}`)
      if (/undefined|##|bb/.test(p.explicacion)) mal.push(p.explicacion)
      const alturas = p.sonido.notas.flat().map(Note.midi)
      if (Math.min(...alturas) < 36 || Math.max(...alturas) > 88) mal.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
    }
    comprobar(r, `Funciones 10, tonalidad ${dif}`, !mal.length && salen.size === 3, mal.slice(0, 3).join(' | '))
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
    await preparar({ lecciones: { '9.2': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/9.2/guiada')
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
  const fila = () => estado('domino')
  const arrastra = async (de, a) => {
    const [x, y] = [await page.locator(de).boundingBox(), await page.locator(a).boundingBox()]
    await page.mouse.move(x.x + x.width / 2, x.y + x.height / 2)
    await page.mouse.down()
    await page.mouse.move(y.x + y.width / 2, y.y + y.height / 2, { steps: 6 })
    await page.mouse.up()
    await espera(250)
  }
  const ficha = async (f) => {
    await page.locator(`[data-ficha="${f}"]`).click()
    await espera(200)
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
    await irAlPaso(ARMA)
    comprobar(r, 'dominó: no deja comprobar vacío', await boton().isDisabled())
    await ficha('Am7 D7')
    comprobar(r, 'dominó: tocar la pone en el primer hueco y suena', (await fila()) === 'Am7 D7|-|Cmaj7' && (await suena()), await fila())
    await espera(3200)
    comprobar(r, 'dominó: la ficha suena una sola vez', !(await suena()))
    await arrastra('[data-ficha="Dm7 G7"]', '[data-hueco="1"]')
    comprobar(r, 'dominó: arrastrar la pone donde se suelta', (await fila()) === 'Am7 D7|Dm7 G7|Cmaj7', await fila())
    await apretar()
    comprobar(r, 'dominó: oro, y a dónde quería ir', (await estado('domino-paso')) === 'aviso' && (await page.locator('[data-marca=oro]').count()) === 2 && (await info()).includes('D7 quiere ir a Sol'), await info())
    comprobar(r, 'dominó: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('domino-oro')
    await page.locator('[data-puesta="Am7 D7"]').click()
    await espera(200)
    comprobar(r, 'dominó: tocarla puesta la quita', (await fila()) === '-|Dm7 G7|Cmaj7', await fila())
    await ficha('Em7 A7')
    await apretar()
    comprobar(r, 'dominó: bien, con sus uniones', (await estado('domino-paso')) === 'bien' && (await page.locator('[data-union]').count()) === 2, await info())
    await foto('domino-bien')
    await apretar()
    comprobar(r, 'dominó: la segunda empieza limpia', (await fila()) === '-|-|-|B♭maj7' && (await estado('ronda')) === '1', await fila())
    await ficha('Dm7 G7')
    await ficha('Em7 A7')
    await ficha('Cm7 F7')
    await arrastra('[data-puesta="Em7 A7"]', '[data-hueco="0"]')
    comprobar(r, 'dominó: arrastrar sobre otra las cambia de lugar', (await fila()) === 'Em7 A7|Dm7 G7|Cm7 F7|B♭maj7', await fila())
    await arrastra('[data-puesta="Em7 A7"]', '[data-hueco="2"]')
    await apretar()
    await apretar()
    comprobar(r, 'dominó: rojo, con la buena', (await estado('domino-paso')) === 'rojo' && (await fila()) === 'Em7 A7|Dm7 G7|Cm7 F7|B♭maj7' && (await page.locator('[data-marca=rojo]').count()) === 2, await fila())
    comprobar(r, 'dominó: la respuesta no tapa la cadena', (await page.evaluate(() => document.querySelector('[data-casa="B♭maj7"]').getBoundingClientRect().bottom - (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top)) <= 0)
    await foto('domino-rojo')
    await apretar()
    comprobar(r, 'dominó: la tercera sale de Do', (await fila()) === 'Cmaj7|-|-|A♭maj7', await fila())
    await foto('domino-tres')
  }
  if (parte === 3) {
    await irAlPaso(BAJA)
    const voces = () => estado('la-bajada')
    const sitio = async (c, m, techo) => {
      const b = await page.locator('[data-area-bajada]').boundingBox()
      const k = b.width / 343
      return [b.x + ((c + 0.5) * b.width) / 5, b.y + (38 + 18 + (techo - m) * 22) * k]
    }
    const pon = async (c, m, techo) => {
      await page.mouse.click(...(await sitio(c, m, techo)))
      await espera(150)
    }
    const dibuja = async (l, techo) => {
      await page.mouse.move(...(await sitio(0, l[0], techo)))
      await page.mouse.down()
      for (let c = 1; c < 5; c++) await page.mouse.move(...(await sitio(c, l[c], techo)), { steps: 8 })
      await page.mouse.up()
      await espera(200)
    }
    await pon(1, 67, 74)
    await pon(2, 66, 74)
    comprobar(r, 'bajada: tocar pone la altura y suena', (await voces()) === '74,73,72,71,71|67,67,66,67,67' && (await suena()), await voces())
    await apretar()
    comprobar(r, 'bajada: oro en los que no quedan', (await estado('bajada-paso')) === 'aviso' && (await page.locator('[data-oro]').count()) === 3, await info())
    comprobar(r, 'bajada: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('bajada-oro')
    await page.locator('[data-punto="1-2"]').focus()
    await page.keyboard.press('ArrowDown')
    comprobar(r, 'bajada: con el teclado', (await voces()).endsWith('67,67,65,67,67'), await voces())
    await pon(3, 65, 74)
    await pon(4, 64, 74)
    await apretar()
    comprobar(r, 'bajada: bien', (await estado('bajada-paso')) === 'bien', `${await voces()} ${await info()}`)
    await foto('bajada-bien')
    await apretar()
    comprobar(r, 'bajada: la segunda empieza plana', (await voces()) === '72,72,72,72,72|65,65,63,63,62', await voces())
    await dibuja([72, 71, 70, 69, 69], 72)
    comprobar(r, 'bajada: dibujar con el dedo', (await voces()) === '72,71,70,69,69|65,65,63,63,62', await voces())
    await apretar()
    await apretar()
    await dibuja([67, 67, 67, 67, 67], 67)
    await pon(1, 66, 67)
    await apretar()
    await apretar()
    comprobar(r, 'bajada: rojo, con la buena', (await estado('bajada-paso')) === 'rojo' && (await voces()) === '67,66,65,64,64|60,60,58,58,57', `${await voces()} ${await info()}`)
    await foto('bajada-rojo')
    // Mayor o menor: el aviso del color
    await irAlPaso(MENOR)
    await ficha('C♯m7 F♯7')
    await ficha('Bm7 E7')
    await apretar()
    comprobar(r, 'menor: también vale Bm7', (await estado('domino-paso')) === 'bien', await info())
    await apretar()
    await ficha('Em7♭5 A7')
    await ficha('Dm7♭5 G7')
    await apretar()
    comprobar(r, 'menor: un ii de menor antes de Do mayor, en oro', (await estado('domino-paso')) === 'aviso', await info())
    await foto('menor-oro')
    // Tu cadena
    await irAlPaso(TUYA, { armonia: { toque: { genero: 'soul', tarde: 40, abre: 60 } } })
    comprobar(r, 'tuya: empieza vacía', (await fila()) === '-|-|Cmaj7' && (await boton().isDisabled()))
    await page.locator('[data-ab="Am"]').click()
    await page.locator('[data-ab="n3"]').click()
    await ficha('D♯m7 G♯7')
    await ficha('C♯m7 F♯7')
    await ficha('F♯m7 B7')
    comprobar(r, 'tuya: un brinco también deja seguir', (await listo()) && (await info()).includes('brinco') && (await suena()))
    await foto('tuya')
    comprobar(r, 'tuya: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await page.locator('[data-puesta="F♯m7 B7"]').click()
    await espera(200)
    await ficha('Bm7♭5 E7')
    comprobar(r, 'tuya: todas pegan', (await info()).includes('pegan') && (await page.locator('[data-union]').count()) === 3)
    await page.reload()
    await espera(700)
    comprobar(r, 'tuya: al volver, ahí sigue', (await fila()) === 'D♯m7 G♯7|C♯m7 F♯7|Bm7♭5 E7|Am' && (await listo()), await fila())
    await page.locator('[data-ab="n1"]').click()
    comprobar(r, 'tuya: con menos fichas, quedan las últimas', (await fila()) === 'Bm7♭5 E7|Am', await fila())
    // El nivel 10
    await preparar({ lecciones: Object.fromEntries(['5.1', '7.5', '8.3', '8.4', '9.1', '9.2'].map((x) => [x, { completada: true }])), retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { funciones: { v: 2, nivel: 10, nivelMax: 10, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/funciones')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('funciones-10')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Funciones 10: tres respuestas y su pregunta', (await page.locator('[data-opcion]').count()) === 3 && (await page.locator('h1').first().textContent()).includes('siguió'), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(600)
    comprobar(r, 'Funciones 10: acertar, con el mini piano', /Correcto/.test(await info()) && (await page.locator('[data-mini-piano-respuesta], [data-mini-piano]').count()) > 0, `${buena} ${await info()}`)
    await foto('funciones-10-respuesta')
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
