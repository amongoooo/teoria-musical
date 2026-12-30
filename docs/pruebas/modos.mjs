// Prueba la A4.1 «Los modos» (propuesta aprobada: https://claude.ai/artifact/Lc8jzBJ2pMXVYaDhUooJkW) y el nivel 11 de «Melodía», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los modos contra Tonal en las 12 mayores, su lugar en el círculo, cada ronda de R19 y P14 (empieza mal y su respuesta vale), lo guardado y el nivel 11;
//  - los 16 pasos y el reto sin errores ni scroll de lado; R19 y P14 en sus usos (oro, rojo, bien) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/modos.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro3)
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
const M = await import('../../src/theory/modos.js')
const { Note, Scale } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('8.1')
const PASOS = pasos.length
const [EXPLORA, BUSCA, NOMBRE, LUGAR, DESCANSA, TUYA] = [1, 3, 6, 9, 13, 15]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A4.1', codigoLeccion('8.1') === 'A4.1', codigoLeccion('8.1'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['8.1']?.requiere.join() === '3.4,3.5')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['8.1']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 R19 L2 R19 L2 P6 R19 O8 L2 P14 O7 P6 L2 O2 L5 R19 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,5,6,7,9,10,11,13', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('8.1') === 127 && VERSIONES.at(-1) === ORDEN.length)

  // Los modos, contra Tonal, y su lugar en el círculo
  const { CIRCULO } = await import('../../src/theory/escalas.js')
  const cromas = (l) => [...new Set(l.map(Note.chroma))].sort((a, b) => a - b).join()
  for (const k of CIRCULO)
    for (let i = 0; i < 7; i++) {
      const l = M.escalaModo(k, i)
      const casa = M.casaDe(k, i)
      const quiere = Scale.get(`${casa} ${M.MODOS[i].tonal}`).notes
      const pasosSon = l.slice(1).map((n, j) => (Note.midi(n) - Note.midi(l[j]) === 1 ? 'S' : 'T')).join('')
      comprobar(r, `${k} ${M.MODOS[i].nombre}: notas, pasos y casilla`, l.slice(0, 7).map(Note.pitchClass).join() === quiere.join() && cromas(l) === cromas(Scale.get(`${k} major`).notes) && pasosSon === M.pasosDe(i).join('') && Note.chroma(M.casillaDe(k, i)) === Note.chroma(casa) && M.modoEn(k, M.casillaDe(k, i)) === i && Note.midi(l[0]) >= 56 && Note.midi(l[0]) <= 67, `${l} ${quiere}`)
    }
  comprobar(r, 'fuera de las siete: null', CIRCULO.filter((n) => M.modoEn('C', n) === null).length === 5)
  comprobar(r, 'teclas blancas', M.blanca(28) === 'C4' && M.blanca(34) === 'B4' && M.blanca(15) === 'D2')

  for (const i of [BUSCA, NOMBRE]) for (const [k, y] of pasos[i].objetivo.rondas.entries()) comprobar(r, `casa, paso ${i}, ronda ${k}: empieza mal y su respuesta vale`, M.fallaCasa(y, y.desde) && !M.fallaCasa(y, y.es) && y.es !== M.LOCRIO)
  for (const [k, y] of pasos[LUGAR].objetivo.rondas.entries()) comprobar(r, `lugar, ronda ${k}`, M.casillaDe(y.mayor, y.modo) === ['D', 'A', 'Eb', 'F#'][k], M.casillaDe(y.mayor, y.modo))
  const { correctas } = { correctas: pasos[10].rondas.map((y) => y.correcta) }
  comprobar(r, 'de qué mayor sale', correctas.join() === 'F,D,G' && [['F', 1, 'G'], ['D', 4, 'A'], ['G', 2, 'B']].every(([k, i, c]) => M.casaDe(k, i) === c))
  // «¿Dónde descansa?»: la casa es la primera, la última y la que más dura
  for (const [k, y] of pasos[DESCANSA].rondas.entries()) {
    const g = y.sonidos[0].groove.filter((e) => e.inst === 'melodia')
    const [frase, sueltas] = [g.filter((e) => e.inicio < 32), g.filter((e) => e.inicio >= 32)]
    const dura = {}
    frase.forEach((e) => (dura[e.nota] = (dura[e.nota] ?? 0) + e.duracion))
    const casa = sueltas[y.correcta].nota
    comprobar(r, `descansa, ronda ${k}`, sueltas.length === 3 && frase[0].nota === casa && frase.at(-1).nota === casa && Object.entries(dura).every(([n, d]) => n === casa || 2 * d <= dura[casa] * 1.2) && !y.sonidos[0].groove.some((e) => !e.inst && !['kick', 'hat'].includes(e.nota)), JSON.stringify(dura))
  }

  // El bucle y el sonido dicen lo mismo; la melodía no cambia con la casa
  const f = (x) => M.fraseCasa(x)
  const vivo = (x, n = 8) => Array.from({ length: n }, (_, k) => f(x).eventos(f(x), k).map((e) => `${e.nota} ${(4 * (k + e.t)).toFixed(2)}`)).flat().sort().join()
  for (const x of [{ mel: M.MEL, casa: 1 }, { mel: M.MEL, casa: 6 }, { mel: M.MEL, casa: 3, escala: true }]) comprobar(r, `bucle = sonido (${x.casa})`, vivo(x) === M.suenaCasa(x).groove.map((e) => `${e.nota} ${e.inicio.toFixed(2)}`).sort().join())
  const canta = (c) => M.suenaCasa({ casa: c }).groove.filter((e) => e.inst).map((e) => e.nota).join()
  comprobar(r, 'la melodía es la misma en las siete', [1, 2, 3, 4, 5, 6].every((c) => canta(c) === canta(0)))
  const tuya = M.deTuya({ acordes: ['C', 'F', 'G', 'C'], notas: [{ p: 0, d: 2, g: 2 }, { p: 8, d: 2, g: 8 }, { p: 10, d: 1, g: 1, callada: true }] })
  comprobar(r, 'la tuya: cuatro compases, sin repetirse ni las calladas', vivo({ ...tuya, casa: 0 }, 16).split(',').filter((z) => /[45]/.test(z.split(' ')[0])).join() === 'D5 16.00,E4 0.00', vivo({ ...tuya, casa: 0 }, 16))

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerCasa() === null)
  G.guardarToque({ genero: 'soul', tarde: 60, abre: 20 })
  G.guardarCasa({ casa: 3, tuya: true })
  comprobar(r, 'se guarda sin pisar', JSON.stringify(G.leerCasa()) === '{"casa":3,"tuya":true}' && G.leerToque().genero === 'soul')
  comprobar(r, 'lo dañado no pasa', [null, {}, { casa: 7 }, { casa: -1 }, { casa: '1' }].every((y) => !M.limpiarCasa(y)))
  delete globalThis.localStorage

  // El nivel 11 de Melodía
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: nivel 11, lo abre la A4.1', m.niveles >= 11 && m.requiereNivel[11] === '8.1' && m.opciones(11).map((o) => o.label).join() === 'La 1.ª,La 2.ª,La 3.ª')
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const modos = new Set()
    for (let k = 0; k < 300; k++) {
      const p = m.generar(11, { dificultad: dif }, null, { items: {}, nuevos: [] })
      const cantan = p.sonido.groove.filter((e) => e.inst === 'melodia')
      const sueltas = cantan.slice(-3)
      const frase = cantan.slice(0, -3)
      const casa = sueltas[Number(p.item.slice(5))]
      const [, nota, modo] = p.explicacion.match(/Es \*\*(\S+) (\S+)\*\*/)
      modos.add(modo)
      const dice = Note.chroma(Scale.get(`C ${M.MODOS.find((x) => x.nombre === modo).tonal}`).notes[0])
      if (dice !== 0 || M.es(casa.nota) !== nota) malos.push(`${nota} ${casa.nota}`)
      if (frase[0].nota !== casa.nota || frase.at(-1).nota !== casa.nota) malos.push('no termina en casa')
      const son = new Set(frase.map((e) => Note.chroma(e.nota)))
      const suyas = Scale.get(`${Note.pitchClass(casa.nota)} ${M.MODOS.find((x) => x.nombre === modo).tonal}`).notes.map(Note.chroma)
      if (![...son].every((c) => suyas.includes(c))) malos.push('nota de otro modo')
      if (new Set(sueltas.map((e) => e.nota)).size < 3) malos.push('sueltas repetidas')
      if (sueltas.some((e) => (Note.midi(e.nota) - Note.midi(casa.nota) + 24) % 12 === 7)) malos.push('5.ª suelta')
      const alturas = p.sonido.groove.flatMap((e) => e.nota).map(Note.midi).filter(Boolean)
      if (Math.min(...alturas) < 36 || Math.max(...alturas) > 82) malos.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
      const bajos = p.sonido.groove.filter((e) => !e.inst && Note.midi([e.nota].flat()[0]))
      if (bajos.length !== [2, 2, 2, 1, 4][dif - 1] || Note.chroma([bajos[0].nota].flat()[0]) !== Note.chroma(casa.nota)) malos.push(`bajo ${bajos.length}`)
      if (p.sonidoDe('casa-1').groove.length !== p.sonido.groove.length - 2) malos.push('comparar')
    }
    comprobar(r, `Melodía 11, compañía ${dif}`, !malos.length && modos.size === 6, `${malos.slice(0, 3)} ${modos.size}`)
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
    donde = `[paso ${n + 1}] `
    await preparar({ lecciones: { '8.1': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/8.1/guiada')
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
  const estado = (que) => page.locator(`[data-${que}]`).getAttribute(`data-${que}`)
  const casa = () => estado('la-casa')
  const mueve = async (d, veces = 1) => {
    for (let k = 0; k < veces; k++) await page.locator(`[data-casa-mueve="${d}"]`).click()
    await espera(150)
  }
  const tapa = () => page.evaluate(() => document.querySelector('[data-aire]').getBoundingClientRect().bottom - (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top)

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
    await page.locator('[data-panel-play]').click()
    await espera(400)
    comprobar(r, 'explorar: la primera cuenta al sonar', (await estado('oidas')) === '1')
    await mueve(1, 2)
    comprobar(r, 'explorar: ▶ mueve la casa', (await casa()) === '2' && (await estado('oidas')) === '3', `${await casa()} ${await estado('oidas')}`)
    const b = await page.locator('[data-la-casa] svg[role=slider]').boundingBox()
    const px = (t) => b.x + ((t + 0.5) * 24.5 * b.width) / 343
    await page.mouse.click(px(12), b.y + b.height * 0.6) // La de la segunda octava
    await espera(150)
    comprobar(r, 'explorar: tocar una tecla', (await casa()) === '5', await casa())
    await page.mouse.move(px(5), b.y + 60)
    await page.mouse.down()
    await page.mouse.move(px(3), b.y + 60, { steps: 6 })
    await page.mouse.up()
    await espera(150)
    comprobar(r, 'explorar: arrastrarla', (await casa()) === '3', await casa())
    await page.waitForFunction(() => document.querySelector('[data-la-casa] [data-suena]'), null, { timeout: 4000 }).catch(() => {})
    comprobar(r, 'explorar: se ve la tecla que suena', (await page.locator('[data-la-casa] [data-suena]').count()) === 1)
    await page.locator('[data-ab=escala]').click()
    await mueve(1, 1)
    await mueve(1, 2)
    comprobar(r, 'explorar: con las siete, sigue', (await estado('oidas')) === '7' && (await listo()), await estado('oidas'))
    comprobar(r, 'explorar: nada tapa el teclado', (await tapa()) <= 0, String(await tapa()))
    await foto('explorar')
    // Buscar de oído: oro, luego bien; y rojo en la segunda
    await irAlPaso(BUSCA)
    comprobar(r, 'buscar: el original va tapado', (await casa()) === '?')
    await page.locator('[data-panel-play]').click()
    await foto('buscar-original')
    await mueve(1)
    comprobar(r, 'buscar: moverla pasa a la tuya', (await casa()) === '1' && (await page.locator('[data-ab=tuya]').getAttribute('aria-pressed')) === 'true')
    comprobar(r, 'buscar: no dice el nombre', !(await page.locator('[data-nombre-casa]').textContent()).includes('dórico'))
    await apretar()
    comprobar(r, 'buscar: el 1.er error, en oro', (await estado('casa-paso')) === 'aviso' && (await info()).includes('más arriba'), await info())
    comprobar(r, 'buscar: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('buscar-oro')
    await mueve(1, 3)
    await apretar()
    comprobar(r, 'buscar: bien', (await estado('casa-paso')) === 'bien' && (await info()).includes('Sol'), await info())
    await foto('buscar-bien')
    await apretar()
    comprobar(r, 'buscar: la segunda empieza tapada', (await casa()) === '?' && (await estado('ronda')) === '1')
    await mueve(1)
    await apretar()
    await mueve(1)
    await apretar()
    comprobar(r, 'buscar: rojo, con la buena y la tuya', (await estado('casa-paso')) === 'rojo' && (await casa()) === '1' && (await page.locator('[data-fue="6"]').count()) === 1, `${await casa()} ${await info()}`)
    await foto('buscar-rojo')
    // Por su nombre
    await irAlPaso(NOMBRE)
    comprobar(r, 'nombre: sin original', (await page.locator('[data-ab=original]').count()) === 0 && (await casa()) === '0')
    await mueve(1)
    await apretar()
    comprobar(r, 'nombre: dice cuál es', (await info()).includes('Re dórico'), await info())
    await mueve(1)
    await apretar()
    comprobar(r, 'nombre: bien', (await info()).includes('Mi frigio'), await info())
  }
  if (parte === 3) {
    // Su lugar
    await irAlPaso(LUGAR)
    const nodo = (n) => page.locator(`[data-nodo="${n}"]`)
    comprobar(r, 'lugar: siete prendidas', (await page.locator('[data-nodo][data-estado="nota"], [data-nodo][data-estado="mayor"]').count()) === 7 && (await nodo('C').getAttribute('data-estado')) === 'mayor')
    await nodo('Bb').click()
    comprobar(r, 'lugar: una apagada no cuenta', await boton().isDisabled())
    await nodo('G').click()
    await espera(200)
    comprobar(r, 'lugar: la elegida', (await nodo('G').getAttribute('data-estado')) === 'elegida')
    comprobar(r, 'lugar: al tocar, suena', await page.waitForSelector('[data-nodo][data-suena]', { timeout: 3000 }).then(() => true, () => false))
    await foto('lugar')
    await apretar()
    comprobar(r, 'lugar: oro', (await nodo('G').getAttribute('data-estado')) === 'oro' && (await info()).includes('Sol mixolidio'), await info())
    comprobar(r, 'lugar: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('lugar-oro')
    await nodo('D').click()
    await apretar()
    comprobar(r, 'lugar: bien', (await nodo('D').getAttribute('data-estado')) === 'bien' && (await info()).includes('Re dórico'), await info())
    await foto('lugar-bien')
    await apretar()
    comprobar(r, 'lugar: giró a Sol', (await nodo('G').getAttribute('data-estado')) === 'mayor')
    await nodo('E').click()
    await apretar()
    await nodo('B').click()
    await apretar()
    comprobar(r, 'lugar: rojo', (await nodo('A').getAttribute('data-estado')) === 'rojo' && (await info()).includes('La dórico'), await info())
    await foto('lugar-rojo')
    await apretar()
    await nodo('Eb').click()
    await apretar()
    comprobar(r, 'lugar: Mi♭ lidio', (await info()).includes('Mi♭ lidio'), await info())
    await apretar()
    await nodo('F#').click()
    await apretar()
    comprobar(r, 'lugar: Fa♯ frigio', (await info()).includes('Fa♯ frigio'), await info())
    // Clasificar: caben sus cajas
    await irAlPaso(7)
    for (const [f, c] of [['jónico', 'mayor'], ['lidio', 'mayor'], ['mixolidio', 'mayor'], ['dórico', 'menor'], ['frigio', 'menor'], ['eólico', 'menor']]) {
      await page.getByRole('button', { name: f, exact: true }).click()
      await page.locator(`[data-caja="${c}"]`).click({ position: { x: 20, y: 12 } })
      await espera(250)
    }
    await foto('clasificar')
    await apretar()
    comprobar(r, 'clasificar: todas bien', /Todas|bien|Correcto/i.test(await info()), await info())
    comprobar(r, 'clasificar: sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 375)
    // Tu casa
    await irAlPaso(TUYA)
    comprobar(r, 'tuya: sin melodía guardada no la ofrece', (await page.locator('[data-ab=suya]').count()) === 0 && (await boton().isDisabled()))
    await mueve(1, 3)
    comprobar(r, 'tuya: dice su nombre y sigue', (await page.locator('[data-nombre-casa]').textContent()).includes('Fa lidio') && (await listo()))
    await foto('tuya')
    comprobar(r, 'tuya: se guarda', (await page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:armonia:v1')).casa.casa)) === 3)
    await irAlPaso(TUYA, { melodia: { acordes: ['C', 'F', 'G', 'C'], notas: [{ p: 0, d: 2, g: 2 }, { p: 8, d: 2, g: 5 }] } })
    comprobar(r, 'tuya: con la de la M3.1', (await page.locator('[data-ab=suya]').getAttribute('aria-pressed')) === 'true')
    await mueve(1)
    comprobar(r, 'tuya: suena con esa', (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true')
    // El nivel 11
    await preparar({ lecciones: { '6.1': { completada: true }, '8.1': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel: 11, nivelMax: 11, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/melodia')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('melodia-11')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Melodía 11: tres respuestas', (await page.locator('[data-opcion]').count()) === 3 && /^casa-/.test(buena), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Melodía 11: acertar, con su frase', /Correcto/.test(await info()) && (await page.locator('[data-frase-chica]').count()) === 1, `${buena} ${await info()}`)
    await foto('melodia-11-respuesta')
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
