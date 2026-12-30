// Prueba la A3.1 «Acordes de séptima» (propuesta aprobada: https://claude.ai/artifact/7A6MWALutG5gULVfjmojHZ) y el nivel 6 de «Acordes»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los siete grados en las 12 tonalidades, cada ronda de P11 y R13 (empieza mal y su respuesta vale), lo guardado y el nivel 6;
//  - los 15 pasos y el reto sin errores ni scroll de lado; P11 y R13 en sus usos y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/septimas.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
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
const S = await import('../../src/theory/septimas.js')
const A = await import('../../src/theory/acordes.js')
const { Note, Scale } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('7.1')
const PASOS = pasos.length
const [TORRE, ARMA, QUIEN, SALIERON, PARES, CANTAR, TUYO] = [1, 3, 6, 7, 10, 12, 14]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A3.1', codigoLeccion('7.1') === 'A3.1', codigoLeccion('7.1'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['7.1']?.requiere.join() === '5.5,6.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['7.1']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', /^O\d P11 L2 P11 L2 P8 R13 R13 O\d L2 O6 O\d R13 L5 R13 X1$/.test(codigos), codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,5,6,7,8,10,11,12', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('7.1') === 122 && VERSIONES.includes(123) && VERSIONES.at(-1) === ORDEN.length)

  // La séptima de cada grado sale de su escala, en las doce
  const GRADOS = ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7']
  const TIPOS = ['maj7', 'm7', 'm7', 'maj7', 'dom7', 'm7', 'semidis']
  const malas = []
  for (const t of ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'F', 'Bb', 'Eb', 'Ab', 'Db'])
    GRADOS.forEach((g, i) => {
      const a = A.acordeDeGrado(`${t}4`, g)
      const escala = Scale.get(`${t} major`).notes
      const deben = [0, 2, 4, 6].map((k) => escala[(i + k) % 7]).join()
      if (a?.tipo !== TIPOS[i] || a.notas.map((n) => Note.chroma(n)).join() !== deben.split(",").map((n) => Note.chroma(n)).join()) malas.push(`${t} ${g}: ${a?.notas} ≠ ${deben}`)
    })
  comprobar(r, 'los siete grados, en las doce tonalidades', !malas.length, malas.join(' | '))
  comprobar(r, 'cifrados', A.cifrado('B3', 'semidis') === 'Bm7♭5' && A.cifrado('B3', 'dis7') === 'B°7' && A.triada('B3', 'dis7').map((n) => Note.pitchClass(n)).join() === 'B,D,F,Ab')
  comprobar(r, 'lo de antes sigue igual', A.acordeDeGrado('C4', 'I7').cifrado === 'C7' && A.acordeDeGrado('C4', 'vii°').tipo === 'dis' && A.acordeDeGrado('C4', 'V').tipo === 'mayor')

  // La torre
  const todas = [4, 3].flatMap((ter) => [7, 6].flatMap((qui) => [12, 11, 10, 9].map((sep) => S.nombreTorre({ ter, qui, sep }))))
  comprobar(r, 'la torre: 16 nombres y los cinco salen una vez', new Set(todas).size === 16 && Object.keys(S.CINCO).every((x) => todas.filter((y) => y === x).length === 1), todas.join())
  for (const [k, y] of pasos[ARMA].objetivo.rondas.entries()) comprobar(r, `arma, ronda ${k}: empieza en otro lugar y es uno de los cinco`, S.distintas(y.desde, y.es).length > 0 && S.CINCO[S.nombreTorre(y.es)], S.nombreTorre(y.es))

  // Vístelo
  for (const [id, l] of Object.entries(S.LOOPS)) {
    comprobar(r, `loop ${id}: las suyas están en su escala`, l.suyas.every((a, c) => !S.fuera(id, c, a)) && l.nombre === l.acordes.map((_, c) => S.cifra(id, c, 12)).join(' · '), l.suyas.map((a, c) => S.cifra(id, c, a)).join())
    comprobar(r, `loop ${id}: solo hay una por acorde`, l.suyas.every((a, c) => S.fuera(id, c, a === 11 ? 10 : 11)))
  }
  for (const i of [QUIEN, SALIERON, CANTAR])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) comprobar(r, `paso ${i}, ronda ${k}: empieza mal y su respuesta vale`, S.fallaViste(y, y.desde) && !S.fallaViste(y, y.es ?? y.sol), JSON.stringify([S.fallaViste(y, y.desde), S.fallaViste(y, y.es ?? y.sol)]))
  const [m1, m2] = pasos[CANTAR].objetivo.rondas
  comprobar(r, 'deja cantar: solo estorba una', S.fallaViste(m1, m1.desde).en.join() === '0' && S.fallaViste(m2, m2.desde).en.join() === '2' && S.fallaViste(m1, m1.desde).que === 'roza')
  comprobar(r, 'quitarlas todas no vale', S.fallaViste(m1, [12, 12, 12, 12]).que === 'pocas')
  const x = S.fraseViste({ loop: 'do', altos: [11, 10, 11, 10], mel: m1.mel })
  const suenan = Array.from({ length: 16 }, (_, k) => x.eventos(x, k)).flat()
  comprobar(r, 'lo que suena: 8 acordes, 8 bajos, 16 golpes y 4 cantadas', suenan.length === 36 && suenan.every((e) => e.t >= 0 && e.t < 1 && e.duracion > 0) && suenan.filter((e) => Array.isArray(e.nota)).every((e) => e.nota.length === 4 && e.nota.every(Boolean)), String(suenan.length))

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerSeptimas() === null)
  G.guardarSeptimas({ loop: 'sol', altos: [11, 12, 11, 10] })
  comprobar(r, 'se guarda', JSON.stringify(G.leerSeptimas()) === '{"loop":"sol","altos":[11,12,11,10]}')
  comprobar(r, 'lo dañado no pasa', [null, {}, { loop: 'toString', altos: [12, 12, 12, 12] }, { loop: 'do', altos: [9, 12, 12, 12] }, { loop: 'do', altos: [12] }].every((y) => !S.limpiarSeptimas(y)))
  delete globalThis.localStorage

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('acordes')
  comprobar(r, 'Acordes: nivel 6, lo abre la A3.1', m.niveles === 6 && m.requiereNivel[6] === '7.1' && m.requiereNivel[5] === '5.5', `${m.niveles}`)
  for (let dif = 1; dif <= 5; dif++) {
    const vistos = new Set()
    const malos = []
    for (let k = 0; k < 400; k++) {
      const p = m.generar(6, { dificultad: dif }, null, { items: {}, nuevos: [] })
      vistos.add(p.item)
      if (/undefined|NaN/.test(JSON.stringify(p))) malos.push(p.item)
    }
    comprobar(r, `Acordes 6, sonido ${dif}: salen los nueve`, vistos.size === 9 && !malos.length, `${[...vistos]} ${malos[0]}`)
  }
  const { nivelCon } = await import('../../src/progress/entrenamiento.js')
  comprobar(r, 'la meta «maj7 y m7» se cumple al superar el 5', nivelCon({ superado: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, nivelMax: 6 }, 1) === 6, String(nivelCon({ superado: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, nivelMax: 6 }, 1)))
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
    await preparar({ lecciones: { '7.1': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/7.1/guiada')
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
  const oros = () => page.locator('[data-pinta="oro"]').count()
  /** Toca una casilla de un riel con el dedo. */
  const mueve = async (riel, valor) => {
    const c = await page.locator(`[data-riel="${riel}"] [data-casilla-riel="${valor}"]`).boundingBox()
    await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2)
    await espera(120)
  }
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      if (await page.locator('[data-torre], [data-vistelo]').count()) {
        const c = await page.evaluate(() => ({
          dibujo: document.querySelector('[data-torre], [data-vistelo]').getBoundingClientRect().bottom,
          barra: (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top,
        }))
        comprobar(r, `paso ${n}: el dibujo se ve sin bajar`, c.dibujo <= c.barra, JSON.stringify(c))
      }
      await foto(`7.1-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(TORRE)
    comprobar(r, 'torre: empieza en C, sin poder seguir', (await page.locator('[data-nombre-torre]').textContent()) === 'C' && (await boton().isDisabled()))
    // Arrastrando, de la octava a la ♭7: pasa por la 7.ª mayor sin contarla.
    const c = await page.locator('[data-riel="sep"]').boundingBox()
    await page.mouse.move(c.x + 30, c.y + 20)
    await page.mouse.down()
    await page.mouse.move(c.x + 30, c.y + 110, { steps: 8 })
    comprobar(r, 'torre: el nombre cambia mientras se arrastra', (await page.locator('[data-nombre-torre]').textContent()) === 'C7')
    await page.mouse.up()
    await espera(200)
    comprobar(r, 'torre: cuenta donde se suelta', (await page.locator('[data-hallado]').count()) === 1 && (await page.locator('[data-hallado="C7"]').count()) === 1)
    comprobar(r, 'torre: se enciende lo que suena', await page.waitForSelector('[data-torre] .ring-4', { timeout: 3000 }).then(() => true, () => false))
    await foto('7.1-torre')
    await mueve('sep', 11)
    await mueve('ter', 3)
    comprobar(r, 'torre: Cm(maj7) existe, pero no es de los cinco', /no es de los cinco/.test(await page.locator('[data-dice-torre]').textContent()))
    await mueve('sep', 10)
    await mueve('qui', 6)
    await mueve('sep', 9)
    comprobar(r, 'torre: con los cinco, listo', (await estado('torre-paso')) === 'listo' && !(await boton().isDisabled()), await info())
    await foto('7.1-torre-lista')

    await irAlPaso(ARMA)
    comprobar(r, 'arma: el nombre no se dice', (await page.locator('[data-nombre-torre]').textContent()) === '¿?')
    await mueve('sep', 10)
    await apretar()
    comprobar(r, 'arma: la que falta, en oro', (await estado('torre-paso')) === 'aviso' && (await oros()) === 1 && /Solo te falta una/.test(await info()), await info())
    await foto('7.1-arma-oro')
    await mueve('sep', 11)
    await apretar()
    comprobar(r, 'arma: bien', (await estado('torre-paso')) === 'bien' && (await page.locator('[data-nombre-torre]').textContent()) === 'Cmaj7', await info())
    await foto('7.1-arma-bien')
    await apretar()
    await mueve('qui', 6)
    await apretar()
    comprobar(r, 'arma: tres en otro lugar', (await oros()) === 3, await info())
    await mueve('sep', 9)
    await apretar()
    comprobar(r, 'arma: al segundo error, cómo era', (await estado('torre-paso')) === 'rojo' && /Era Cm7/.test(await info()) && (await estado('torre')) === '3,7,10', await info())
    await foto('7.1-arma-rojo')
  } else if (parte === 3) {
    await irAlPaso(QUIEN)
    await page.locator('[data-panel-play]').click()
    comprobar(r, '¿quién la lleva?: se enciende el que suena', await page.waitForSelector('[data-columna][data-va]', { timeout: 6000 }).then(() => true, () => false))
    await mueve(0, 11)
    await apretar()
    comprobar(r, '¿quién la lleva?: falta una, en oro', (await oros()) === 1 && (await page.locator('[data-riel="2"]').getAttribute('data-pinta')) === 'oro', await info())
    await foto('7.1-quien-oro')
    await mueve(2, 11)
    await apretar()
    comprobar(r, '¿quién la lleva?: bien', (await estado('vistelo-paso')) === 'bien', await info())
    await foto('7.1-quien-bien')

    await irAlPaso(SALIERON)
    await mueve(0, 12)
    await apretar()
    comprobar(r, 'se salieron: dos fuera', (await oros()) === 2 && /2 se salen de Do mayor/.test(await info()), await info())
    await foto('7.1-salieron-oro')
    await mueve(2, 11)
    await mueve(3, 10)
    await apretar()
    comprobar(r, 'se salieron: vale otra salida (C sin séptima)', (await estado('vistelo-paso')) === 'bien' && (await estado('vistelo')) === '12,10,11,10', await info())
    await apretar()
    await mueve(1, 11)
    await apretar()
    await mueve(1, 10)
    await apretar()
    comprobar(r, 'se salieron: al segundo error, una salida', (await estado('vistelo-paso')) === 'rojo' && (await estado('vistelo')) === '11,10,11,10', await info())
    await foto('7.1-salieron-rojo')

    await irAlPaso(CANTAR)
    await mueve(1, 12)
    await apretar()
    comprobar(r, 'deja cantar: dice qué estorba', (await oros()) === 1 && /medio tono/.test(await info()), await info())
    await foto('7.1-cantar-oro')
    await mueve(0, 12)
    await mueve(1, 10)
    await apretar()
    comprobar(r, 'deja cantar: bien', (await estado('vistelo-paso')) === 'bien', await info())
    await foto('7.1-cantar-bien')
  } else if (parte === 4) {
    await irAlPaso(PARES)
    for (const rotulo of ['Em/Do', 'C/La', 'B°/Sol']) {
      await page.getByRole('button', { name: `Escuchar ${rotulo}` }).click()
      await page.getByRole('button', { name: { 'Em/Do': 'Cmaj7', 'C/La': 'Am7', 'B°/Sol': 'G7' }[rotulo], exact: true }).click()
    }
    await foto('7.1-pares')
    await apretar()
    comprobar(r, 'emparéjalos: todas bien', /Todas bien/.test(await info()), await info())
    await foto('7.1-pares-bien')

    await irAlPaso(TUYO)
    comprobar(r, 'el tuyo: empieza sin séptimas', (await estado('vistelo')) === '12,12,12,12' && (await boton().isDisabled()))
    for (let k = 0; k < 2; k++) await page.locator('[data-otro-loop]').click()
    comprobar(r, 'el tuyo: el tercer loop', (await page.locator('[data-cifra]').first().getAttribute('data-cifra')) === 'Am')
    await mueve(1, 10)
    comprobar(r, 'el tuyo: fuera de la escala se dice, y se queda', /F7 se sale de la escala/.test(await page.locator('[data-se-salen]').textContent()) && (await listo()), await page.locator('[data-se-salen]').textContent())
    await foto('7.1-tuyo')
    await page.reload()
    await espera(900)
    comprobar(r, 'el tuyo: se queda', (await estado('vistelo')) === '12,10,12,12' && (await page.locator('[data-cifra="F7"]').count()) === 1, await estado('vistelo'))

    await preparar({ lecciones: { '7.1': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { acordes: { v: 2, nivel: 6, nivelMax: 6, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/acordes')
    await page.reload()
    await espera(900)
    await foto('acordes-6-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('acordes-6')
    comprobar(r, 'Acordes 6: nueve respuestas a la vista', (await page.locator('[data-opcion]').count()) === 9)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Acordes 6: acertar', /Correcto/.test(await info()), `${buena} ${await info()}`)
    await foto('acordes-6-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
