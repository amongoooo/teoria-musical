// Prueba la A3.4 «Conducción de voces» (propuesta aprobada: https://claude.ai/artifact/1uqLANbHY5m2YsUd3cy6a7) y el nivel 10 de «Melodía»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, la regla 1 · 2 · 3, cada ronda de P13 y R16 (empieza mal y su respuesta vale), lo guardado y el nivel 10;
//  - los 15 pasos y el reto sin errores ni scroll de lado; P13 y R16 en sus usos y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/voces.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro5)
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
const V = await import('../../src/theory/voces.js')
const { Note } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('7.4')
const PASOS = pasos.length
const [JUSTO, NADIE, BAJA, CANTA, LINEA, TUYO] = [1, 4, 8, 9, 10, 14]
const alturas = (t) => t.split(' ').map(Note.midi)

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A3.4', codigoLeccion('7.4') === 'A3.4', codigoLeccion('7.4'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['7.4']?.requiere.join() === '7.1,6.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['7.4']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', /^O\d P13 L2 O\d R16 L2 O\d L2 R16 R16 O6 L2 O\d L5 R16 X1$/.test(codigos), codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,1,3,4,6,8,9,10,12', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('7.4') === 125 && VERSIONES.includes(126))

  // La regla: a una tercera cambia 1, a una cuarta o quinta 2, al vecino 3 (los siete acordes, todas las parejas).
  const siete = [0, 1, 2, 3, 4, 5, 6].map((g) => [0, 2, 4, 6].map((x) => (g + x) % 7))
  comprobar(r, 'una, dos o tres: todas las parejas', siete.every((a, i) => siete.every((b, j) => i === j || b.filter((x) => !a.includes(x)).length === [0, 3, 1, 2, 2, 1, 3][(j - i + 7) % 7])))

  // Mueve lo justo
  for (const [k, y] of pasos[JUSTO].objetivo.rondas.entries()) {
    const [desde, asi] = [y.desde, y.asi].map((t) => t.split(' ').map(V.renglon))
    const ronda = { ...y, desde }
    comprobar(r, `justo, ronda ${k}: la respuesta vale, y con menos no se puede`, V.fallaJusto(ronda, desde) && !V.fallaJusto(ronda, asi) && asi.filter((x, i) => x !== desde[i]).length === y.min)
    comprobar(r, `justo, ronda ${k}: cada voz da un paso a lo mucho`, asi.every((x, i) => Math.abs(x - desde[i]) < 2))
  }
  const una = { a: 'Am7', desde: 'C4 E4 G4 B4'.split(' ').map(V.renglon), min: 1 }
  const j = (t) => V.fallaJusto(una, t.split(' ').map(V.renglon))
  comprobar(r, 'justo: qué falla', j('C4 E4 G4 B4').que === 'fuera' && j('C4 E4 G4 C5').falta === 'A' && j('C4 E4 G4 C5').en.join() === '0,3' && j('C4 E4 A4 G4').que === 'demas')

  // Los hilos
  for (const i of [NADIE, BAJA, CANTA])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) {
      const ac = V.acordes(y.acordes)
      const [mal, bien] = [y.desde, y.asi].map((t) => alturas(t))
      const caben = [mal, bien].every((l) => ac.every((a, c) => V.lugares(a).includes(l[c])))
      const f = V.fallaHilos(y, V.todas(ac, mal))
      comprobar(r, `hilos, paso ${i}, ronda ${k}: empieza mal y su respuesta vale`, caben && f && !V.fallaHilos(y, V.todas(ac, bien)), JSON.stringify(f))
      const combina = (l) => l.reduce((a, b) => a.flatMap((x) => b.map((z) => [...x, z])), [[]])
      const valen = combina(ac.map((a) => V.lugares(a))).filter((p) => !V.fallaHilos(y, V.todas(ac, p))).length
      comprobar(r, `hilos, paso ${i}, ronda ${k}: cuántas valen`, valen === { nadie: 8, baja: 5, canta: 1 }[y.pide], String(valen))
    }
  comprobar(r, 'las notas se escriben como en su acorde', V.voces(V.acorde('Cm7'), 60).join() === 'C4,Eb4,G4,Bb4' && V.voces(V.acorde('Abm7'), 59).join() === 'Cb4,Eb4,Gb4,Ab4' && V.voces(V.acorde('C'), 64).join() === 'E4,G4,C5,E5')
  for (const [k, y] of pasos[LINEA].rondas.entries()) comprobar(r, `líneas ${k}: tres dibujos distintos`, new Set(y.parejas.map((p) => p.linea.join())).size === 3, y.parejas.map((p) => p.linea.join()).join(' | '))
  const f = V.fraseVoces(V.acordes('Cmaj7 Am7 Fmaj7 G7'), alturas('C4 C4 C4 D4'))
  const suenan = Array.from({ length: 16 }, (_, k) => f.eventos(f, k)).flat()
  comprobar(r, 'lo que suena: dos golpes por compás, su bajo y la de arriba', suenan.filter((e) => Array.isArray(e.nota)).length === 8 && suenan.filter((e) => e.inst === 'melodia').map((e) => e.nota).join() === 'B4,A4,A4,B4' && suenan.every((e) => e.t >= 0 && e.t < 1 && e.duracion > 0))

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerVoces() === null)
  G.guardarSeptimas({ loop: 'sol', altos: [10, 12, 11, 12] })
  const { LOOPS } = await import('../../src/theory/septimas.js')
  const altos3 = (l) => l.reduce((a, b) => a.flatMap((x) => [12, 11, 10].map((z) => [...x, z])), [[]])
  comprobar(r, 'todo loop de la A3.1 cabe, con cuatro voces', Object.keys(LOOPS).every((loop) => altos3([0, 1, 2, 3]).every((altos) => { const ac = V.deSeptimas({ loop, altos }); return V.limpiarVoces({ loop, altos, pos: V.sinAcomodar(ac) }) && V.todas(ac, V.sinAcomodar(ac)).every((l) => l.length === 4) })))
  const tuya = { loop: 'sol', altos: [10, 12, 11, 12], pos: V.sinAcomodar(V.deSeptimas(G.leerSeptimas())) }
  G.guardarVoces(tuya)
  comprobar(r, 'se guarda sin pisar la A3.1', JSON.stringify(G.leerVoces()) === JSON.stringify(tuya) && G.leerSeptimas().altos.join() === '10,12,11,12')
  comprobar(r, 'lo dañado no pasa', [null, {}, { ...tuya, loop: 'toString' }, { ...tuya, altos: [1, 2, 3, 4] }, { ...tuya, pos: [61, 61, 61, 61] }, { ...tuya, pos: null }].every((y) => !V.limpiarVoces(y)))
  delete globalThis.localStorage

  // El nivel 10
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: nivel 10, lo abre la A3.4', m.niveles === 10 && m.requiereNivel[10] === '7.4' && m.opciones(10).map((o) => o.label).join() === 'Arriba,En medio,Abajo')
  for (let dif = 1; dif <= 5; dif++) {
    const vistos = new Set()
    const malos = []
    for (let k = 0; k < 300; k++) {
      const p = m.generar(10, { dificultad: dif }, null, { items: {}, nuevos: [] })
      vistos.add(p.item)
      const { vs } = p.mezcla.hilos
      const cambian = vs[0].flatMap((n, v) => (Note.midi(n) === Note.midi(vs[1][v]) ? [] : [v])).join()
      const orden = vs.every((l) => l.every((n, v) => !v || Note.midi(l[v - 1]) < Note.midi(n)))
      if (!orden || !{ 'voz-arriba': ['3'], 'voz-medio': ['1', '2'], 'voz-abajo': ['0'] }[p.item].includes(cambian)) malos.push(JSON.stringify(vs))
      for (const o of m.opciones(10)) {
        const notas = p.sonidoDe(o.id).groove.map((e) => e.nota).filter(Array.isArray).flat().map(Note.midi)
        const [a, b] = [Math.min(...notas), Math.max(...notas)]
        if (!notas.every(Boolean) || a < 52 || b > 86) malos.push(`${o.id} ${a}–${b}`)
      }
    }
    comprobar(r, `Melodía 10, compañía ${dif}: salen las tres y solo se mueve una`, vistos.size === 3 && !malos.length, `${vistos.size} ${malos[0]}`)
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
    await preparar({ lecciones: { '7.4': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/7.4/guiada')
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
  const mueve = async (c, d, veces = 1) => {
    for (let k = 0; k < veces; k++) await page.locator(`[data-mueve="${c},${d}"]`).click()
    await espera(150)
  }
  const hilos = (tipo) => page.locator(`[data-hilos] [data-hilo="${tipo}"]`).count()
  /** Arrastra con el dedo de un punto a otro. */
  const jala = async (x, y, dy) => {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + dy, { steps: 6 })
    await page.mouse.up()
    await espera(200)
  }
  /** En Mueve lo justo: la voz `i`, tantos renglones. */
  const voz = async (i, d) => {
    const b = await page.locator(`[data-voz="${i}"] rect`).boundingBox()
    const alto = (await page.locator('[data-justo]').boundingBox()).height / 9
    await jala(b.x + b.width / 2, b.y + b.height / 2, -d * alto)
  }
  const tapa = () => page.evaluate(() => document.querySelector('[data-hilos], [data-justo]').getBoundingClientRect().bottom - (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top)
  if (parte === 1 || parte === 5) {
    for (let n = parte === 1 ? 0 : 8; n < (parte === 1 ? 8 : PASOS); n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      if (await page.locator('[data-hilos], [data-justo]').count()) comprobar(r, `paso ${n}: el dibujo se ve sin bajar`, (await tapa()) <= 0, String(await tapa()))
      await foto(`7.4-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(JUSTO)
    comprobar(r, 'justo: empieza sin poder comprobar', await boton().isDisabled())
    await voz(3, 1)
    await apretar()
    comprobar(r, 'justo: se repite y falta una', /Todavía falta La/.test(await info()) && (await page.locator('[data-voz][data-pinta="oro"]').count()) === 2, await info())
    await foto('7.4-justo-oro')
    await voz(3, -2)
    comprobar(r, 'justo: el dedo la lleva', (await estado('justo')) === 'C4,E4,G4,A4' && (await estado('movidas')) === '1', await estado('justo'))
    await apretar()
    comprobar(r, 'justo: ¡Am7!', (await estado('justo-paso')) === 'bien' && /Am7/.test(await info()), await info())
    await foto('7.4-justo-bien')
    await apretar()
    await page.locator('[data-voz="0"]').focus()
    await page.keyboard.press('ArrowDown')
    await apretar()
    comprobar(r, 'justo: la que no es, en oro', /no es de G7/.test(await info()) && (await page.locator('[data-voz="3"][data-pinta="oro"]').count()) === 1, await info())
    await voz(2, 1)
    await apretar()
    comprobar(r, 'justo: al segundo error, cómo era', (await estado('justo-paso')) === 'rojo' && (await estado('justo')) === 'B3,D4,F4,G4', await info())
    await foto('7.4-justo-rojo')
  } else if (parte === 3) {
    await irAlPaso(NADIE)
    await page.locator('[data-panel-play]').click()
    comprobar(r, 'hilos: se enciende el que suena', await page.waitForSelector('[data-carril="1"][data-va]', { timeout: 6000 }).then(() => true, () => false))
    comprobar(r, 'hilos: empieza con saltos', (await hilos('salto')) > 4 && (await boton().isDisabled()))
    const c1 = await page.locator('[data-carril="1"]').boundingBox()
    await jala(c1.x + c1.width / 2, c1.y + 120, -32)
    comprobar(r, 'hilos: el dedo sube el acorde a la posición más cercana', (await estado('hilos')) === '60,60,65,55', await estado('hilos'))
    await apretar()
    comprobar(r, 'hilos: los que saltan, en oro', /hilos saltan/.test(await info()) && (await page.locator('[data-hilo][data-oro]').count()) === 8, await info())
    comprobar(r, 'hilos: la tarjeta no tapa el dibujo', (await tapa()) <= 6, String(await tapa()))
    await foto('7.4-hilos-oro')
    await page.locator('[data-ab="antes"]').click()
    comprobar(r, 'hilos: «Antes» enseña cómo estaba y no se mueve', (await estado('hilos')) === '60,57,65,55' && (await page.locator('[data-mueve="0,1"]').isDisabled()))
    await page.locator('[data-ab="ahora"]').click()
    await mueve(2, -1, 2)
    await mueve(3, 1, 2)
    comprobar(r, 'hilos: con ▼ ▲', (await estado('hilos')) === '60,60,60,62' && (await hilos('salto')) === 0, await estado('hilos'))
    await apretar()
    comprobar(r, 'hilos: nadie salta', (await estado('hilos-paso')) === 'bien', await info())
    await foto('7.4-hilos-bien')
    await apretar()
    for (const d of [1, -1]) {
      await mueve(0, d)
      await apretar()
    }
    comprobar(r, 'hilos: al segundo error, una salida', (await estado('hilos-paso')) === 'rojo' && (await estado('hilos')) === '60,60,60,62', await info())
    await foto('7.4-hilos-rojo')

    await irAlPaso(BAJA)
    await mueve(1, -1)
    await apretar()
    comprobar(r, 'que baje: dice dónde sube', /arriba sube/.test(await info()), await info())
    await foto('7.4-baja-oro')

    await irAlPaso(CANTA)
    comprobar(r, 'la melodía: cuatro aros', (await page.locator('[data-aro]').count()) === 4)
    await mueve(0, -1)
    await apretar()
    comprobar(r, 'la melodía: los que no caen', /no caen en su aro/.test(await info()), await info())
    await foto('7.4-canta-oro')
    await mueve(0, -1)
    await mueve(1, -2 + 1, 2)
    await mueve(2, -1)
    await mueve(3, 1, 2)
    await apretar()
    comprobar(r, 'la melodía: cae en sus aros', (await estado('hilos-paso')) === 'bien' && (await estado('hilos')) === '60,62,62,64', `${await estado('hilos')} ${await info()}`)
    await foto('7.4-canta-bien')
  } else if (parte === 4) {
    await irAlPaso(LINEA)
    await foto('7.4-lineas')
    await irAlPaso(TUYO, { armonia: { septimas: { loop: 'sol', altos: [12, 10, 11, 10] } } })
    comprobar(r, 'el tuyo: empieza con el de la A3.1', /^G: Sol, Si, Re, Sol/.test(await page.locator('[data-hilos] svg').getAttribute('aria-label')) && (await boton().isDisabled()), await page.locator('[data-hilos] svg').getAttribute('aria-label'))
    await mueve(1, -1)
    comprobar(r, 'el tuyo: con mover uno, listo', (await listo()))
    comprobar(r, 'el tuyo: la tarjeta no tapa el dibujo', (await tapa()) <= 6, String(await tapa()))
    await foto('7.4-tuyo')
    const antes = await estado('hilos')
    await page.reload()
    await espera(900)
    comprobar(r, 'el tuyo: se queda', (await estado('hilos')) === antes && (await listo()), await estado('hilos'))
    await page.locator('[data-otro-loop]').click()
    await espera(300)
    comprobar(r, 'el tuyo: otro loop, sin acomodar', (await estado('hilos')) !== antes && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1)

    await preparar({ lecciones: { '7.4': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel: 10, nivelMax: 10, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/melodia')
    await page.reload()
    await espera(900)
    await foto('melodia-10-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('melodia-10')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Melodía 10: tres respuestas', (await page.locator('[data-opcion]').count()) === 3 && /^voz-/.test(buena), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Melodía 10: acertar, con sus hilos', /Correcto/.test(await info()) && (await page.locator('[data-hilos-chico]').count()) === 1, `${buena} ${await info()}`)
    await foto('melodia-10-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
