// Prueba la M3.5 «Anatomía de un hook» (propuesta aprobada: https://claude.ai/artifact/GkoD2ybPt9YGqF3UFCndUS) y el nivel 9 de «Melodía»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, cada ronda de R11 (empieza mal y su respuesta vale), las copias de R12, lo guardado y el nivel 9;
//  - los 14 pasos y el reto sin errores ni scroll de lado; R11 en sus cuatro usos, R12 en los dos y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/hook.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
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
const H = await import('../../src/theory/hook.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('6.5')
const PASOS = pasos.length
const [CUAL, EXPLORA, SOBRA, RESPIRA, SALTO, TUYO, LETRA, ACUERDAS] = [0, 4, 5, 6, 7, 11, 12, 13]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código M3.5', codigoLeccion('6.5') === 'M3.5', codigoLeccion('6.5'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['6.5']?.requiere.join() === '6.3,6.4')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['6.5']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', /^R12 L2 O\d L2 R11 R11 R11 R11 O\d L2 L5 R11 R11 R12 X1$/.test(codigos), codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,2,5,6,7,8', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 6.5 en su lugar', ORDEN.indexOf('6.5') === 121 && VERSIONES.includes(122) && VERSIONES.at(-1) === ORDEN.length)

  for (const i of [SOBRA, RESPIRA, SALTO])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) {
      const sol = { notas: y.sol.notas ?? y.desde, callan: y.sol.callan ?? [] }
      const f = [H.fallaHook(y, { notas: y.desde, callan: [] }), H.fallaHook(y, sol)]
      comprobar(r, `paso ${i}, ronda ${k}: empieza mal y su respuesta vale`, f[0] && !f[1], JSON.stringify(f))
      comprobar(r, `paso ${i}, ronda ${k}: ninguna nota se encima`, y.desde.every(([p, d], j) => p + d <= (y.desde[j + 1]?.[0] ?? H.LARGO_HOOK)))
      if (i === SALTO) {
        const salidas = y.desde.flatMap((_, j) => Array.from({ length: 11 }, (_, e) => y.desde.map((z, m) => (m === j ? [z[0], z[1], e] : z)))).filter((notas) => !H.fallaHook(y, { notas, callan: [] })).length
        comprobar(r, `paso ${i}, ronda ${k}: vale más de una salida`, salidas > 3, String(salidas))
      }
    }
  for (const [k, x] of pasos[CUAL].objetivo.rondas.entries()) comprobar(r, `¿cuál era?, ronda ${k}: los tres son distintos`, new Set(x.tres.map((l) => l.join('|'))).size === 3)

  // Copias de cualquier hook que se pueda guardar
  let malas = 0
  const sellos = (l) => l.map((z) => z.join()).join('|')
  for (let k = 0; k < 500; k++) {
    let p = Math.floor(Math.random() * 4)
    const l = []
    while (p < 30) {
      const d = [2, 2, 4, 6][Math.floor(Math.random() * 4)]
      if (Math.random() < 0.7) l.push([p, Math.min(d, 32 - p), Math.floor(Math.random() * 11)])
      p += d
    }
    if (l.length < 3) continue
    const [a, b] = [H.otroRitmo(l), H.otrasNotas(l)]
    const cabe = (x) => x.every(([q, d, e], j) => q >= 0 && d > 0 && q + d <= (x[j + 1]?.[0] ?? 32) && e >= H.MINIMA && e <= H.MAXIMA)
    if (sellos(a) === sellos(l) || sellos(b) === sellos(l) || !cabe(a) || !cabe(b)) malas++
  }
  comprobar(r, 'las copias siempre son otra cosa y caben', !malas, String(malas))

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/melodia.js')
  G.guardarMotivo({ idea: [[0, 4, 0], [4, 4, 2], [8, 8, 4]] })
  const mio = { notas: H.deMotivo([[0, 4, 0], [4, 4, 2], [8, 8, 4]]), callan: [1], letra: 'vuelve ya' }
  G.guardarHook(mio)
  comprobar(r, 'se guarda, y el motivo sigue ahí', JSON.stringify(G.leerHook()) === JSON.stringify(mio) && G.leerMotivo()?.idea.length === 3, JSON.stringify(G.leerHook()))
  comprobar(r, 'lo dañado no pasa', [null, {}, { notas: [] }, { notas: [[0, 4, 40]], callan: [] }].every((x) => !H.limpiarHook(x)))
  delete globalThis.localStorage

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: nivel 9, lo abre la M3.5', m.niveles === 9 && m.requiereNivel[9] === '6.5')
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const vistos = new Set()
    for (let k = 0; k < 300; k++) {
      const p = m.generar(9, { dificultad: dif }, null, { items: {}, nuevos: [] })
      const { antes, ahora } = p.mezcla.motivo
      const [ritmo, alturas] = [antes.map((z) => z.slice(0, 2)).join('|') === ahora.map((z) => z.slice(0, 2)).join('|'), antes.map((z) => z[2]).join() === ahora.map((z) => z[2]).join()]
      const es = ritmo && alturas ? 'era-igual' : alturas ? 'era-ritmo' : ritmo ? 'era-notas' : 'nada'
      vistos.add(es)
      if (es !== p.item || !p.explicacion || /undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido))) malos.push(`${es}≠${p.item}`)
    }
    comprobar(r, `Melodía 9, compañía ${dif}: vuelve como dice la respuesta`, !malos.length && vistos.size === 3, `${malos.length} ${malos[0]} ${[...vistos]}`)
  }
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
    await preparar({ lecciones: { '6.5': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/6.5/guiada')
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
  const nota = (i) => page.locator(`[data-nota="${i}"]`)
  /** Toca una nota (la calla o la regresa). */
  const toca = async (l) => {
    for (const i of l) {
      const c = await nota(i).boundingBox()
      await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2)
    }
    await espera(150)
  }
  const arrastra = async (i, n) => {
    const c = await nota(i).boundingBox()
    const fila = (await page.locator('[data-compas-hook]').first().boundingBox()).height / 13
    const [x, y] = [c.x + c.width / 2, c.y + c.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y - n * fila, { steps: 6 })
    await page.mouse.up()
    await espera(150)
  }
  const oros = () => page.locator('[data-nota][data-oro]').count()
  const play = () => page.locator('[data-panel-play]').click()
  /** Oye el hook y lo que se atraviesa hasta que se puede elegir. */
  const oye = async () => {
    await play()
    await page.waitForSelector('[data-fase="elige"]', { timeout: 25000 })
  }
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      if (await page.locator('[data-hook], [data-cual-era]').count()) {
        const c = await page.evaluate(() => ({
          dibujo: document.querySelector('[data-hook], [data-cual-era]').getBoundingClientRect().bottom,
          barra: (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top,
        }))
        comprobar(r, `paso ${n}: el dibujo se ve sin bajar`, c.dibujo <= c.barra, JSON.stringify(c))
      }
      await foto(`6.5-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(CUAL)
    comprobar(r, '¿cuál era?: primero se oye', (await boton().isDisabled()) && (await page.locator('[data-era="0"]').isDisabled()))
    await oye()
    // El bueno no se ve: se prueba uno por uno hasta dos veces.
    await page.locator('[data-era="0"]').click()
    await apretar()
    const primero = await estado('cual-era')
    comprobar(r, '¿cuál era?: bien, o en oro y tachada', primero === 'bien' || (primero === 'aviso' && (await boton().isDisabled())), `${primero} ${await info()}`)
    await foto('6.5-cual-aviso')
    if (primero === 'aviso') {
      await page.locator('[data-era="1"]').click()
      await apretar()
    }
    comprobar(r, '¿cuál era?: al final se ven los tres dibujos', /bien|rojo/.test(await estado('cual-era')) && (await page.locator('[data-era] [data-hook-chico]').count()) === 3 && (await page.locator('[data-buena]').count()) === 1, await info())
    await foto('6.5-cual-respuesta')
    await apretar()
    comprobar(r, '¿cuál era?: la otra ronda empieza de nuevo', (await estado('fase')) === 'oye' && (await page.locator('[data-era="0"]').isDisabled()))

    await irAlPaso(EXPLORA)
    const oida = (z) => page.waitForSelector(`[data-zona-efecto="${z}"][data-oida]`, { timeout: 15000 })
    await play()
    await oida('Lleno')
    await toca([1, 3, 4, 7, 9])
    await oida('A la mitad')
    await toca([0, 2])
    await oida('Casi vacío')
    comprobar(r, 'quita y oye: con los tres, listo', (await estado('pule-paso')) === 'listo', await info())
    await foto('6.5-explorar')
    await toca([0])
    comprobar(r, 'tocar otra vez la regresa', (await page.locator('[data-callada]').count()) === 6)
  } else if (parte === 3) {
    await irAlPaso(SOBRA)
    comprobar(r, 'lo que sobra: primero, cambiar algo', await boton().isDisabled())
    await toca([3, 7])
    await apretar()
    comprobar(r, 'lo que sobra: dice cuál compás ya está', (await estado('pule-paso')) === 'aviso' && /primer compás ya está/.test(await info()), await info())
    await foto('6.5-sobra-oro')
    await toca([9, 10])
    await apretar()
    comprobar(r, 'lo que sobra: bien', (await estado('pule-paso')) === 'bien', await info())
    await foto('6.5-sobra-bien')
    await apretar()
    await toca([1])
    await apretar()
    await apretar()
    comprobar(r, 'lo que sobra: al segundo error, cómo era', (await estado('pule-paso')) === 'rojo' && (await estado('hook')) === '(7),9,8,9,7,(6),(7),8,7,4', await estado('hook'))
    await foto('6.5-sobra-rojo')

    await irAlPaso(RESPIRA)
    await toca([14])
    await apretar()
    comprobar(r, 'que respire: cuántas quedan', /Todavía son 14/.test(await info()), await info())
    await toca([13, 12, 2, 4, 5, 8, 10])
    await apretar()
    comprobar(r, 'que respire: bien', (await estado('pule-paso')) === 'bien', await info())
    await foto('6.5-respira-bien')

    await irAlPaso(SALTO)
    await arrastra(3, 1)
    await apretar()
    comprobar(r, 'un salto: un pasito no basta, en oro', (await estado('pule-paso')) === 'aviso' && /pasito/.test(await info()) && (await oros()) > 0, await info())
    await foto('6.5-salto-oro')
    await page.getByRole('button', { name: 'Subir' }).click()
    await apretar()
    comprobar(r, 'un salto: con dos escalones de más, resuelto', /bien|rojo/.test(await estado('pule-paso')), `${await estado('hook')} ${await info()}`)
    await foto('6.5-salto-fin')
    await apretar()
    await arrastra(5, 3)
    await apretar()
    comprobar(r, 'un salto: bien', (await estado('pule-paso')) === 'bien', `${await estado('hook')} ${await info()}`)
  } else if (parte === 4) {
    await irAlPaso(TUYO, { melodia: { motivo: { idea: [[0, 4, 0], [4, 4, 2], [8, 8, 4]], veces: null } } })
    comprobar(r, 'el tuyo: parte de tu motivo', (await page.locator('[data-nota]').count()) === 6 && (await boton().isDisabled()), await estado('hook'))
    await toca([1])
    await arrastra(2, 2)
    comprobar(r, 'el tuyo: con cambiarle algo basta', await listo(), await info())
    await foto('6.5-tuyo')
    const antes = await estado('hook')
    await page.reload()
    await espera(900)
    comprobar(r, 'el tuyo: se queda', (await estado('hook')) === antes && antes.includes('('), `${await estado('hook')} ${antes}`)
    const guardado = await page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:melodia:v1')))

    await irAlPaso(LETRA, { melodia: { hook: { notas: H.HOOK, callan: [], letra: '' } } })
    await page.locator('input').fill('Si me llamas')
    comprobar(r, 'palabras: cuántas faltan', /Faltan 3 sílabas/.test(await estado('cuenta-letra').then(() => page.locator('[data-cuenta-letra]').textContent())))
    await page.locator('input').fill('Si me llamas, vuelve ya')
    await espera(200)
    const dice = await page.locator('[data-cuenta-letra]').textContent()
    comprobar(r, 'palabras: cada sílaba tiene su nota', /Cada sílaba/.test(dice) && (await listo()), dice)
    await foto('6.5-letra')
    await page.locator('input').fill('Vuelve ya si me llamas')
    await espera(200)
    comprobar(r, 'palabras: la fuerte en una corta sale en oro', /En oro/.test(await page.locator('[data-cuenta-letra]').textContent()))
    await foto('6.5-letra-oro')

    await irAlPaso(ACUERDAS, { melodia: guardado })
    await oye()
    await page.locator('[data-era="2"]').click()
    await apretar()
    comprobar(r, '¿te acuerdas?: se dice y deja seguir', /bien|casi/.test(await estado('cual-era')) && !(await boton().isDisabled()), await info())
    await foto('6.5-acuerdas')

    await preparar({ lecciones: Object.fromEntries(['6.1', '6.2', '6.3', '6.4', '6.5'].map((x) => [x, { completada: true }])), retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel: 9, nivelMax: 9, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/melodia')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('melodia-9')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Melodía 9: acertar enseña los dos', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-motivo-chico]').count()) === 1 && /era-/.test(buena), `${buena} ${await info()}`)
    await foto('melodia-9-respuesta')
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
