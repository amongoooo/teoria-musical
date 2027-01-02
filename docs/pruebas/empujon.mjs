// Prueba la A5.1 «Dominantes secundarias» (propuesta aprobada: https://claude.ai/artifact/8WD3FF5QcgSkknicHEvmKg) y el nivel 9 de «Funciones», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, cada empujón contra Tonal, cada ronda de R28, P15, R23 y Clasificar, lo guardado y el nivel 9;
//  - los 15 pasos y el reto sin errores ni scroll de lado; R28, P15 y R23 en sus usos (oro, rojo, bien) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/empujon.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro3)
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
const M = await import('../../src/theory/dominantes.js')
const { ACORDES } = await import('../../src/theory/colorModos.js')
const { Chord, Note, Scale } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('9.1')
const PASOS = pasos.length
const [EXPLORA, OIDO, UNA, CONSTRUYE, ROTA, CLASIFICA, SUBE, TUYO] = [1, 3, 4, 6, 9, 10, 11, 14]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A5.1', codigoLeccion('9.1') === 'A5.1', codigoLeccion('9.1'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['9.1']?.requiere.join() === '8.3,5.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['9.1']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 R28 L2 R28 P15 L2 P8 O6 L2 O1 O8 R23 L5 L2 R28 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,4,6,7,9,10,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('9.1') === 132 && VERSIONES.includes(133) && VERSIONES.at(-1) === ORDEN.length)

  // Cada empujón, contra Tonal
  const cromas = (l) => [...new Set(l.map(Note.chroma))].sort((a, b) => a - b).join()
  const DO = Scale.get('C major').notes.map(Note.chroma)
  for (const [a, v] of Object.entries(M.EMPUJA)) {
    const raizDe = (x) => x.match(/^[A-G]/)[0]
    comprobar(r, `${v} → ${a}: es su V7`, v === `${Note.transpose(raizDe(a), '5P')}7` && cromas([raizDe(v), ...M.V7[v]]) === cromas(Chord.get(v).notes), v)
    const s = Note.midi(M.V7[v][0])
    comprobar(r, `${v} → ${a}: su sensible sube medio tono en la misma voz`, ACORDES[a].map(Note.midi).includes(s + 1) && (s + 1) % 12 === Note.chroma(raizDe(a)))
  }
  comprobar(r, 'lo que se dice', M.sensible('Dm').join() === 'Do♯,Re' && M.dice('Dm').includes('A7') && M.dice('C').includes('de casa') && M.notaNueva('A7') === 'Do♯' && M.notaNueva('C7') === 'Si♭')

  // R28
  for (const [k, y] of pasos[OIDO].objetivo.rondas.entries()) {
    comprobar(r, `¿a quién empujan?, ronda ${k}`, M.fallaEmpujon(y.es, y.es) === null && M.fallaEmpujon(y.es, []).que === 'falta' && M.fallaEmpujon(y.es, [0, 1, 2, 3]).que === 'sobra' && y.es.every((c) => y.bien.includes(M.EMPUJA[M.sigue(y.loop, c)]) && y.bien.includes(M.sigue(y.loop, c)) && M.sigue(y.loop, c) !== 'C'), y.bien)
  }
  comprobar(r, 'el último empuja al primero', JSON.stringify(M.conEmpujones(['Am', 'F', 'C', 'G'], [3])) === '["Am","F","C",["G","E7"]]')
  // P15: una sola nota vale, y es la que se explica
  for (const [k, y] of pasos[UNA].objetivo.rondas.entries()) {
    const buenas = [0, 1, 2, 3].flatMap((cual) => [1, -1].filter((d) => M.cifraNota(y.acorde, { cual, d }) === M.EMPUJA[y.a]))
    comprobar(r, `una nota basta, ronda ${k}`, buenas.length === 1 && y.bien === `${M.EMPUJA[y.a]}.` && M.cifraNota(y.acorde, null) === y.acorde, `${buenas.length} ${M.cifraNota(y.acorde, null)}`)
    const todas = [0, 1, 2, 3].flatMap((cual) => [1, -1].map((d) => M.cifraNota(y.acorde, { cual, d })))
    comprobar(r, `una nota basta, ronda ${k}: todo lo que se arma tiene nombre`, todas.filter((x) => x === null).length <= 4, todas.join())
  }
  // R23 hacia arriba
  const { comparaMelodia } = await import('../../src/theory/prestamo.js')
  for (const [k, y] of pasos[SUBE].objetivo.rondas.entries()) {
    const si = M.chocanArriba(y)
    const acorde = (i) => [y.acordes[Math.floor(i / 2)]].flat().at(Array.isArray(y.acordes[Math.floor(i / 2)]) ? i % 2 : 0)
    const suena = M.melodiaSube(y.mel, si).map(([, , n]) => n)
    comprobar(r, `también sube, ronda ${k}`, y.mel.length === 8 && si.some(Boolean) && si.every((v, i) => !v || (M.V7[acorde(i)] && y.explicacion.includes(M.notaNueva(acorde(i))))) && comparaMelodia(si, si) === null && comparaMelodia(si, si.map(() => false)).que === 'falta', si.join())
    comprobar(r, `también sube, ronda ${k}: al final nada choca`, suena.every((n, i) => !(M.V7[acorde(i)] ?? ACORDES[acorde(i)]).some((x) => x[0] === n[0] && Note.chroma(x) !== Note.chroma(n))), suena.join())
  }
  // Construir: las tres son el V7 que dice el mensaje
  const { acordeDeGrado } = await import('../../src/theory/acordes.js')
  for (const y of pasos[CONSTRUYE].objetivo.rondas) comprobar(r, `construye ${y.tonalidad}`, y.mensaje.includes(`**${acordeDeGrado(y.tonalidad, 'V7', { menor: true }).cifrado}**`))
  for (const [k, y] of pasos[CLASIFICA].rondas.entries()) comprobar(r, `clasificar, ronda ${k}`, y.fichas.every((f) => (f.caja === 'empuja') === Object.values(M.EMPUJA).includes(f.nombre)))
  for (const [k, y] of pasos[ROTA].rondas.entries()) comprobar(r, `promesa rota, ronda ${k}: no dice los acordes`, y.sonidos.every((s) => s.etiqueta === 'Escuchar'))
  // Fuera de Do mayor, solo donde hay empujón
  const fuera = (s) => [...new Set(s.groove.flatMap((e) => [e.nota].flat().filter((n) => Number.isFinite(Note.chroma(n)) && !DO.includes(Note.chroma(n))).map(() => Math.floor(e.inicio / 16))))].join()
  comprobar(r, '¿dónde cambió?', fuera(pasos[0].rondas[0].sonidos[1]) === '1' && fuera(pasos[0].rondas[0].sonidos[0]) === '')
  comprobar(r, 'banco: dónde está', fuera(PREGUNTAS['9.1'][1].sonidos[0]) === '2')
  // Las canciones: el bajo y las notas de cada acorde
  for (const f of pasos[13].fichas.filas) comprobar(r, `${f.nombre}: enlace y sonido`, f.enlace.href.startsWith('https://www.hooktheory.com/theorytab/view/') && f.sonido.groove.every((e) => [e.nota].flat().every((n) => Note.midi(n) > 35)))
  const x = { acordes: M.conEmpujones(['C', 'Am', 'Dm', 'G'], [1, 3]), mel: M.cantaEmpujones(['C', 'Am', 'Dm', 'G'], [1, 3]) }
  const f = M.fraseEmpujon(x)
  comprobar(r, 'bucle = sonido', Array.from({ length: 16 }, (_, k) => f.eventos(f, k).map((e) => `${e.nota} ${(4 * (k + e.t)).toFixed(2)}`)).flat().sort().join() === M.suenaEmpujon(x.acordes, x).groove.map((e) => `${e.nota} ${e.inicio.toFixed(2)}`).sort().join())

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerEmpujon() === null)
  G.guardarPrestamo({ loop: 'pop', baja: 1 })
  G.guardarEmpujon({ loop: 'noche', con: [3, 0] })
  comprobar(r, 'se guarda sin pisar', JSON.stringify(G.leerEmpujon()) === '{"loop":"noche","con":[0,3]}' && G.leerPrestamo().baja === 1)
  comprobar(r, 'lo dañado no pasa', [null, {}, { loop: 'sol', con: [1] }, { loop: 'do', con: [4] }, { loop: 'do', con: [] }, { loop: 'do' }].every((y) => !M.limpiarEmpujon(y)))
  delete globalThis.localStorage

  // El nivel 9 de Funciones
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('funciones')
  comprobar(r, 'Funciones: nivel 9, lo abre la A5.1', m.niveles >= 9 && m.requiereNivel[9] === '9.1' && m.opciones(9).map((o) => o.label).join() === 'ii,IV,V,vi,Ninguno' && m.opciones(8).length === 4 && m.opciones(6).length === 3 && m.preguntaNivel(9) === '¿A quién empujó?' && m.puntosNivel(9).etiquetas.length === 5 && m.nombreItem('V7/ii') === 'ii' && m.nombreItem('nadie') === 'ninguno' && m.nombreItem('iv') === 'iv')
  comprobar(r, 'V7/ii en Mi♭', M.dominanteDe('Eb4', 'ii').cifrado === 'C7' && M.dominanteDe('Gb4', 'vi').cifrado === 'B♭7', M.dominanteDe('Gb4', 'vi').cifrado)
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const salen = new Set()
    let antes = null
    for (let k = 0; k < 300; k++) {
      const p = m.generar(9, { dificultad: dif }, antes, { items: {}, nuevos: [] })
      antes = p
      salen.add(p.item)
      const casa = Note.chroma(p.sonido.notas[0][0])
      const mayor = DO.map((n) => (n + casa) % 12)
      const raros = p.sonido.notas.slice(1).map((v) => v.some((n) => !mayor.includes(Note.chroma(n))))
      const { acordes, prestado } = p.mezcla.loop
      if (raros.filter(Boolean).length !== (p.item === 'nadie' ? 0 : 1) || (prestado ?? -1) !== raros.indexOf(true)) malos.push(`${p.item} ${raros}`)
      if (p.sonido.notas.length !== 5 || acordes.length !== 4 || acordes.some((a, i) => !a || a === acordes[i - 1])) malos.push(acordes.join())
      if (p.item !== 'nadie') {
        const raiz = (a) => Note.chroma(a.replace('♭', 'b').replace('♯', '#').match(/^[A-G][b#]?/)[0])
        if ((raiz(acordes[prestado]) + 5) % 12 !== raiz(acordes[prestado + 1]) || !p.explicacion.includes(`**${acordes[prestado]}** empujó a **${acordes[prestado + 1]}**`)) malos.push(p.explicacion)
      }
      if (p.sonidoDe('nadie').notas.some((v) => v.some((n) => !mayor.includes(Note.chroma(n))))) malos.push('sin empujón')
      const alturas = p.sonido.notas.flat().map(Note.midi)
      if (Math.min(...alturas) < 36 || Math.max(...alturas) > 88) malos.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
    }
    comprobar(r, `Funciones 9, tonalidad ${dif}`, !malos.length && salen.size === 5, malos.slice(0, 3).join(' | '))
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
    await preparar({ lecciones: { '9.1': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/9.1/guiada')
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
    await toca(1)
    comprobar(r, 'explorar: A7, su flecha y suena', (await estado('empujon')) === '1' && (await page.locator('[data-mitad="A7"]').count()) === 1 && (await page.locator('[data-flecha="1"]').textContent()).includes('Do♯→Re') && (await suena()) && (await page.locator('[data-dice]').textContent()).includes('Dm'))
    await foto('empujon')
    await toca(1)
    comprobar(r, 'explorar: tocarlo lo quita', (await estado('empujon')) === 'nada')
    await toca(1)
    await toca(0)
    await toca(2)
    await toca(3)
    comprobar(r, 'explorar: los cuatro, y G7 era de casa', (await listo()) && (await estado('empujon-paso')) === 'listo' && (await estado('empujon')) === '0123' && (await page.locator('[data-dice]').textContent()).includes('de casa'))
    await espera(400)
    comprobar(r, 'explorar: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('empujon-listo')
    // De oído
    await irAlPaso(OIDO)
    await page.locator('[data-panel-play]').click()
    await espera(300)
    comprobar(r, 'oído: el original no enseña nada', (await estado('empujon')) === 'nada' && (await suena()))
    await toca(2)
    comprobar(r, 'oído: al tocar, suena lo tuyo', (await page.locator('[data-ab=tuyo]').getAttribute('aria-pressed')) === 'true')
    await apretar()
    comprobar(r, 'oído: oro', (await estado('empujon-paso')) === 'aviso' && (await page.locator('[data-marca=oro]').getAttribute('data-compas')) === '2', await info())
    comprobar(r, 'oído: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('empujon-oro')
    await toca(2)
    await toca(1)
    await apretar()
    comprobar(r, 'oído: bien', (await estado('empujon-paso')) === 'bien', await info())
    await foto('empujon-bien')
    await apretar()
    comprobar(r, 'oído: la segunda empieza limpia', (await estado('empujon')) === 'nada' && (await estado('ronda')) === '1')
    await toca(0)
    await apretar()
    await apretar()
    comprobar(r, 'oído: rojo, con la buena', (await estado('empujon-paso')) === 'rojo' && (await estado('empujon')) === '3' && (await info()).includes('E7'), await info())
    await foto('empujon-rojo')
    // Una nota basta
    await irAlPaso(UNA)
    const mueve = async (k, casilla) => {
      const b = await page.locator(`[data-riel="${k}"]`).boundingBox()
      await page.mouse.click(b.x + b.width / 2, b.y + ((casilla + 0.5) * b.height) / 3)
      await espera(200)
    }
    const cifra = () => page.locator('[data-cifra]').textContent()
    comprobar(r, 'una nota: empieza en Am7', (await cifra()) === 'Am7' && (await boton().isDisabled()))
    await foto('una-nota')
    await mueve(3, 2)
    comprobar(r, 'una nota: el nombre cambia', (await cifra()) === 'Am6', await cifra())
    await apretar()
    comprobar(r, 'una nota: oro con su pista', (await estado('una-nota')) === 'aviso' && (await info()).includes('abajo de Re') && (await estado('riel')) !== null && (await page.locator('[data-pinta=oro]').count()) === 1, await info())
    comprobar(r, 'una nota: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('una-nota-oro')
    await mueve(1, 0)
    comprobar(r, 'una nota: mover otra regresa la de antes', (await cifra()) === 'A7' && (await page.locator('[data-riel="3"]').getAttribute('data-valor')) === '0', await cifra())
    await apretar()
    comprobar(r, 'una nota: bien', (await estado('una-nota')) === 'bien', await info())
    await foto('una-nota-bien')
    await apretar()
    await mueve(0, 0)
    comprobar(r, 'una nota: sin nombre', (await cifra()) === '· · ·')
    await apretar()
    await apretar()
    comprobar(r, 'una nota: rojo, con la buena', (await estado('una-nota')) === 'rojo' && (await cifra()) === 'D7', await cifra())
    await foto('una-nota-rojo')
  }
  if (parte === 3) {
    // También sube
    await irAlPaso(SUBE)
    const pinta = () => estado('tambien-baja')
    const nota = async (i) => {
      const b = await page.locator('[data-tambien-baja] svg').boundingBox()
      await page.mouse.click(b.x + ((i + 0.5) * b.width) / 8, b.y + b.height - 12)
      await espera(200)
    }
    comprobar(r, 'sube: el compás partido y su nota', (await page.locator('[data-partido=A7] [data-trae]').textContent()) === 'Do♯')
    await nota(2)
    comprobar(r, 'sube: tocar la sube y suena', (await pinta()) === '00100000' && (await page.locator('[data-nota="2"]').textContent()) === 'Do♯' && (await suena()), await pinta())
    await apretar()
    comprobar(r, 'sube: una sobra y otra falta', (await info()).includes('Casi') && (await page.locator('[data-oro]').count()) === 2, await info())
    comprobar(r, 'sube: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('sube-oro')
    await nota(2)
    await nota(3)
    await apretar()
    comprobar(r, 'sube: bien', (await estado('baja-paso')) === 'bien', await info())
    await foto('sube-bien')
    await apretar()
    await nota(1)
    await apretar()
    await apretar()
    comprobar(r, 'sube: rojo, con la buena', (await estado('baja-paso')) === 'rojo' && (await pinta()) === '00010000', `${await pinta()} ${await info()}`)
    // Tu empujón
    await irAlPaso(TUYO, { armonia: { septimas: { loop: 'pop', altos: [12, 11, 10, 12] } } })
    comprobar(r, 'tuyo: empieza en tu loop de la A3.1', (await estado('loop')) === 'pop' && (await boton().isDisabled()), await estado('loop'))
    await toca(3)
    await toca(0)
    comprobar(r, 'tuyo: ya deja seguir', await listo())
    await espera(300)
    comprobar(r, 'tuyo: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('tuyo')
    const guardado = () => page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('teoria-musical:armonia:v1')).empujon))
    comprobar(r, 'tuyo: se guarda', (await guardado()) === '{"loop":"pop","con":[3,0]}', await guardado())
    await page.reload()
    await espera(700)
    comprobar(r, 'tuyo: al volver, ahí sigue', (await estado('empujon')) === '03' && (await listo()), await estado('empujon'))
    await page.locator('[data-ab=noche]').click()
    comprobar(r, 'tuyo: otro loop empieza limpio', (await estado('empujon')) === 'nada' && (await boton().isDisabled()))
    // El nivel 9
    await preparar({ lecciones: { '5.1': { completada: true }, '7.5': { completada: true }, '8.3': { completada: true }, '8.4': { completada: true }, '9.1': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { funciones: { v: 2, nivel: 9, nivelMax: 9, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/funciones')
    await page.reload()
    await espera(900)
    await foto('funciones-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('funciones-9')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Funciones 9: cinco respuestas y su pregunta', (await page.locator('[data-opcion]').count()) === 5 && (await page.locator('h1').first().textContent()).includes('empujó'), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Funciones 9: acertar, con el loop', /Correcto/.test(await info()) && (await estado('loop-chico')) !== null, `${buena} ${await info()}`)
    await foto('funciones-9-respuesta')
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
