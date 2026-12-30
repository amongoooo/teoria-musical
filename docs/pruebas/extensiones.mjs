// Prueba la A3.2 «Extensiones 9, 11 y 13» (propuesta aprobada: https://claude.ai/artifact/LoVzxzSbRQCSwv1FtV1R9o) y el nivel 7 de «Acordes»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, la regla del roce, cada ronda de P12 y R14 (empieza mal y su respuesta vale), P8 de cinco notas, lo guardado y el nivel 7;
//  - los 15 pasos y el reto sin errores ni scroll de lado; P12, R14 y P8 en sus usos y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/extensiones.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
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
const X = await import('../../src/theory/extensiones.js')
const S = await import('../../src/theory/septimas.js')
const A = await import('../../src/theory/acordes.js')
const { Note } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('7.2')
const PASOS = pasos.length
const [PISOS, ARMA, CONSTRUYE, COLORES, DONDE, ROCE, PARES, TUYO] = [1, 6, 7, 8, 9, 10, 12, 14]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A3.2', codigoLeccion('7.2') === 'A3.2', codigoLeccion('7.2'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['7.2']?.requiere.join() === '7.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['7.2']?.length === 3)
  const { notasPiano } = await import('../../src/theory/pianoRespuesta.js')
  const pianos = [...PREGUNTAS['7.2'], ...pasos.flatMap((p) => (p.tipo === 'elegir' ? p.rondas : []))].filter((y) => y.piano).map((y) => notasPiano(y.piano).notas)
  comprobar(r, 'mini pianos: se calculan', pianos.length === 7 && pianos.flat().every((n) => Note.midi(n)), JSON.stringify(pianos))
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', /^O\d P12 L2 O\d O\d L2 P12 P8 R14 R14 R14 O\d O6 L5 R14 X1$/.test(codigos), codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,4,6,7,9,10,11,12', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('7.2') === 123 && VERSIONES.includes(124) && VERSIONES.at(-1) === ORDEN.length)

  // Las novenas: Tonal, el orden de sus terceras y su cifrado
  const malas = []
  for (const tipo of ['maj9', 'm9', 'nueve'])
    for (const raiz of ['C4', 'A3', 'F#3', 'Bb3']) {
      const n = A.triada(raiz, tipo).map(Note.midi)
      if (n.length !== 5 || n.slice(1).some((x, k) => x - n[k] !== A.TIPOS_ACORDE[tipo].terceras[k])) malas.push(`${raiz} ${tipo}: ${n}`)
    }
  comprobar(r, 'novenas: cinco notas por terceras', !malas.length, malas.join(' | '))
  comprobar(r, 'cifrados', A.cifrado('C4', 'maj9') === 'Cmaj9' && A.cifrado('A4', 'm9') === 'Am9' && A.cifrado('G4', 'nueve') === 'G9')
  const blancas = pasos[CONSTRUYE].objetivo.rondas.map((y) => A.triada(y.raiz, y.tipo))
  comprobar(r, 'constrúyelas: solo teclas blancas y dentro del piano', blancas.flat().every((n) => !/[#b]/.test(n) && Note.midi(n) >= 60 && Note.midi(n) < 84), JSON.stringify(blancas))

  // La regla: medio tono arriba
  comprobar(r, 'roza', [[0, 3], [2, 3], [0, 0], [3, 0]].every(([c, g]) => X.roza({ loop: 'do' }, c, g)) && [[1, 3], [2, 2], [2, 6], [0, 1]].every(([c, g]) => !X.roza({ loop: 'do' }, c, g)))
  for (const loop of Object.keys(S.LOOPS)) {
    comprobar(r, `loop ${loop}: cinco notas que no rozan, y ninguna novena roza`, X.libres({ loop }).length === 5 && X.novenas(loop).every((g, c) => !X.roza({ loop }, c, g) && X.grado({ loop }, c, g) === '9'), String(X.libres({ loop })))
    const filas = [...X.FILAS].reverse().map((g) => Note.midi(X.alta(loop, g)))
    comprobar(r, `loop ${loop}: las filas suben y quedan arriba de lo demás`, filas.every((m, k) => !k || m > filas[k - 1]) && [0, 1, 2, 3].every((c) => X.guias({ loop }, c).every((n) => Note.midi(n) < filas[0])), filas.join())
  }
  comprobar(r, 'cifras', ['Cmaj9', 'Am11', 'Fmaj13', 'G7'].every((y, c) => X.cifra({ loop: 'do' }, c, 1) === y) && X.cifra({ loop: 'do' }, 2, 6) === 'Fmaj7♯11' && X.cifra({ loop: 'do', septimas: [10, 11, 11, 10] }, 1, 6) === 'Am(maj9)')
  comprobar(r, 'cuatro colores: solo hay una en Do', X.FILAS.filter((g) => X.lasTres({ loop: 'do' }, g)).join() === '1' && pasos[COLORES].objetivo.desde !== 1)
  for (const [k, y] of pasos[ARMA].objetivo.rondas.entries()) {
    const s = X.suenaPisos(y.acorde, y.es).notas
    comprobar(r, `arma, ronda ${k}: ${X.nombrePisos(y.acorde, y.es)}`, y.es.length && s.at(-1).length === 5 + y.es.length && s.flat().every((n) => Note.midi(n)))
  }
  for (const [a, t] of Object.entries(X.TORRES)) comprobar(r, `pisos de ${a}: a 14, 17 y 21 semitonos`, [9, 11, 13].every((p, k) => Note.midi(t.pisos[p]) - Note.midi(t.notas[0]) === [14, 17, 21][k]))
  for (const i of [DONDE, ROCE])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) comprobar(r, `paso ${i}, ronda ${k}: empieza mal y su respuesta vale`, X.fallaQuieta(y, X.todas(y.desde)) && !X.fallaQuieta(y, X.todas(y.es ?? y.sol)))
  const f = X.fraseQuieta({ loop: 'do', notas: X.todas(1) })
  const suenan = Array.from({ length: 16 }, (_, k) => f.eventos(f, k)).flat()
  comprobar(r, 'lo que suena: 8 acordes, 8 bajos, 8 de arriba y 16 golpes', suenan.length === 40 && suenan.every((e) => e.t >= 0 && e.t < 1 && e.duracion > 0) && suenan.filter((e) => e.inst === 'melodia').length === 8, String(suenan.length))

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerColor() === null)
  G.guardarSeptimas({ loop: 'sol', altos: [10, 12, 11, 12] })
  const tuyo = X.deSeptimas(G.leerSeptimas())
  comprobar(r, 'parte de la A3.1: la séptima que falta, la de su escala', JSON.stringify(tuyo) === '{"loop":"sol","septimas":[10,10,11,10],"notas":[1,1,1,1],"una":true}', JSON.stringify(tuyo))
  G.guardarColor({ ...tuyo, una: false, notas: [1, 2, 3, 4] })
  comprobar(r, 'se guarda sin pisar la A3.1', G.leerColor().notas.join() === '1,2,3,4' && G.leerSeptimas().altos.join() === '10,12,11,12')
  comprobar(r, 'lo dañado no pasa', [null, {}, { ...tuyo, loop: 'toString' }, { ...tuyo, notas: [7, 0, 0, 0] }, { ...tuyo, septimas: [12, 10, 10, 10] }].every((y) => !X.limpiarColor(y)))
  delete globalThis.localStorage

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('acordes')
  comprobar(r, 'Acordes: nivel 7, lo abre la A3.2', m.niveles === 7 && m.requiereNivel[7] === '7.2' && m.requiereNivel[6] === '7.1', `${m.niveles}`)
  for (let dif = 1; dif <= 5; dif++) {
    const vistos = new Set()
    const malos = []
    for (let k = 0; k < 600; k++) {
      const p = m.generar(7, { dificultad: dif }, null, { items: {}, nuevos: [] })
      vistos.add(p.item)
      if (/undefined|NaN|null/.test(JSON.stringify(p)) || !m.opciones(7).every((o) => p.sonidoDe(o.id).notas.flat().every((n) => Note.midi(n)))) malos.push(p.item)
      const alturas = p.notas.map(Note.midi)
      // La 9 es la más aguda, como se voltee, y cabe en el piano.
      if (alturas.length === 5 && (alturas[4] !== Math.max(...alturas) || alturas[4] > 100 || new Set(alturas.map((x) => x % 12)).size !== 5)) malos.push(`${p.item} ${p.notas}`)
    }
    comprobar(r, `Acordes 7, sonido ${dif}: salen los doce, con la 9 arriba`, vistos.size === 12 && !malos.length, `${vistos.size} ${malos[0]}`)
  }
  const { TIPOS_TOCAR } = await import('../../src/theory/tocarAcordes.js')
  comprobar(r, 'Toca el acorde: nueve tipos llevan a la A3.2', Object.values(TIPOS_TOCAR).filter((t) => t.leccion === '7.2').length === 9 && !TIPOS_TOCAR.add9.leccion)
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
    await preparar({ lecciones: { '7.2': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/7.2/guiada')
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
  const piso = (p) => page.locator(`[data-piso="${p}"]`).click().then(() => espera(120))
  /** Lleva la nota de un acorde a una fila (0 = la tónica), arrastrando. */
  const mueve = async (c, g) => {
    const p = await page.locator(`[data-pista="${c}"]`).boundingBox()
    const y = (f) => p.y + (p.height / 7) * (6.5 - f)
    const antes = Number(await page.locator(`[data-pista="${c}"]`).getAttribute('aria-valuenow'))
    await page.mouse.move(p.x + p.width / 2, y(antes))
    await page.mouse.down()
    await page.mouse.move(p.x + p.width / 2, y(g), { steps: 6 })
    await page.mouse.up()
    await espera(150)
  }
  const cifras = () => page.locator('[data-cifra]').evaluateAll((l) => l.map((x) => x.dataset.cifra).join(' '))
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      if (await page.locator('[data-pisos], [data-quieta]').count()) {
        const c = await page.evaluate(() => ({
          dibujo: document.querySelector('[data-pisos], [data-quieta]').getBoundingClientRect().bottom,
          barra: (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top,
          cortadas: [...document.querySelectorAll('[data-cifra]')].filter((x) => x.scrollWidth > x.clientWidth + 1).length,
        }))
        comprobar(r, `paso ${n}: el dibujo se ve sin bajar y sin cortarse`, c.dibujo <= c.barra && !c.cortadas, JSON.stringify(c))
      }
      await foto(`7.2-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(PISOS)
    comprobar(r, 'pisos: empieza en Cmaj7, sin poder seguir', (await page.locator('[data-nombre-pisos]').textContent()) === 'Cmaj7' && (await boton().isDisabled()))
    await piso(9)
    comprobar(r, 'pisos: se enciende lo que suena', await page.waitForSelector('[data-piso="9"].ring-4', { timeout: 4000 }).then(() => true, () => false))
    await piso(11)
    comprobar(r, 'pisos: va uno a la vez', (await estado('pisos')) === '11' && /Roza/.test(await page.locator('[data-dice-pisos]').textContent()))
    await foto('7.2-pisos')
    await piso(13)
    await apretar()
    comprobar(r, 'pisos: sigue Dm7', (await page.locator('[data-nombre-pisos]').textContent()) === 'Dm7' && (await boton().isDisabled()))
    for (const p of [9, 11, 13]) await piso(p)
    comprobar(r, 'pisos: con los dos, listo', (await listo()) && /cambia con el acorde/.test(await info()), await info())
    await foto('7.2-pisos-listo')

    await irAlPaso(ARMA)
    comprobar(r, 'arma: el nombre no se dice', (await page.locator('[data-nombre-pisos]').textContent()) === '¿?')
    await page.locator('[data-panel-play]').click()
    await espera(1100)
    comprobar(r, 'arma: el original no señala su piso', (await page.locator('[data-pisos] .ring-4').count()) === 0)
    await piso(11)
    await apretar()
    comprobar(r, 'arma: sobra una y falta otra, en oro', (await oros()) === 2 && /Revisa 2 pisos/.test(await info()), await info())
    await foto('7.2-arma-oro')
    comprobar(r, 'arma: la tarjeta no tapa el dibujo', await page.evaluate(() => document.querySelector('[data-pisos]').getBoundingClientRect().bottom <= document.querySelector('[data-tarjeta-info]').getBoundingClientRect().top + 4))
    await piso(11)
    await piso(9)
    await apretar()
    comprobar(r, 'arma: bien', (await estado('pisos-paso')) === 'bien' && (await page.locator('[data-nombre-pisos]').textContent()) === 'Cmaj9', await info())
    await foto('7.2-arma-bien')
    await apretar()
    await piso(9)
    await apretar()
    await piso(11)
    await apretar()
    comprobar(r, 'arma: al segundo error, cómo era', (await estado('pisos-paso')) === 'rojo' && /Era G13/.test(await info()) && (await estado('pisos')) === '13', await info())
    await foto('7.2-arma-rojo')
    await apretar()
    await piso(9)
    await piso(11)
    await apretar()
    comprobar(r, 'arma: dos pisos', (await estado('pisos-paso')) === 'bien' && /Dm11/.test(await info()), await info())
  } else if (parte === 3) {
    await irAlPaso(COLORES)
    await page.locator('[data-panel-play]').click()
    comprobar(r, 'colores: se enciende el que suena', await page.waitForSelector('[data-pista].ring-4', { timeout: 6000 }).then(() => true, () => false))
    await mueve(2, 5)
    comprobar(r, 'colores: se mueve en los cuatro a la vez', (await estado('quieta')) === '5,5,5,5' && (await boton().isDisabled()))
    await mueve(0, 1)
    comprobar(r, 'colores: Re es 9, 11 y 13', (await cifras()) === 'Cmaj9 Am11 Fmaj13 G7' && (await listo()), await cifras())
    await foto('7.2-colores')
    await page.locator('[data-pista="0"]').focus()
    await page.keyboard.press('ArrowUp')
    comprobar(r, 'colores: también con flechas, y sigue lista', (await estado('quieta')) === '2,2,2,2' && !(await boton().isDisabled()))

    await irAlPaso(DONDE)
    await mueve(0, 3)
    await apretar()
    comprobar(r, '¿dónde está?: hacia dónde', (await oros()) === 4 && /más arriba/.test(await info()), await info())
    await foto('7.2-donde-oro')
    await mueve(0, 5)
    await apretar()
    comprobar(r, '¿dónde está?: bien', (await estado('quieta-paso')) === 'bien', await info())
    await foto('7.2-donde-bien')
    await apretar()
    await mueve(0, 3)
    await apretar()
    await mueve(0, 2)
    await apretar()
    comprobar(r, '¿dónde está?: al segundo error, cuál era', (await estado('quieta-paso')) === 'rojo' && /Era Fa♯/.test(await info()) && (await estado('quieta')) === '6,6,6,6', await info())
    await foto('7.2-donde-rojo')

    await irAlPaso(ROCE)
    await mueve(1, 0)
    await apretar()
    comprobar(r, 'que no roce: Do también roza con dos', (await oros()) === 2 && /Roza con 2 acordes/.test(await info()), await info())
    await foto('7.2-roce-oro')
    await mueve(1, 6)
    await apretar()
    comprobar(r, 'que no roce: vale otra', (await estado('quieta-paso')) === 'bien' && (await cifras()) === 'Cmaj7 Am9 Fmaj7♯11 G7', await info())
    await foto('7.2-roce-bien')
  } else if (parte === 4) {
    await irAlPaso(CONSTRUYE)
    await foto('7.2-construye')
    const teclas = await page.locator('[data-fila-acorde] li').count()
    const casillas = await page.locator('[data-fila-acorde] li').evaluateAll((l) => l.map((x) => x.getBoundingClientRect().width))
    comprobar(r, 'constrúyelas: cinco casillas que caben', teclas === 5 && casillas.every((w) => w >= 44), casillas.join())
    // Con el teclado del computador: C (Mi), B (Sol), M (Si) y X (Re: vale en cualquier octava).
    for (const t of ['c', 'b', 'm', 'x']) {
      await page.keyboard.press(t)
      await espera(250)
    }
    comprobar(r, 'constrúyelas: Cmaj9', /Cmaj9/.test(await info()) && (await listo()), await info())
    await foto('7.2-construye-bien')

    await irAlPaso(PARES)
    const pares = { 'Em7/Do': 'Cmaj9', 'Cmaj7/La': 'Am9', 'Bm7/Sol': 'Gmaj9' }
    for (const rotulo in pares) {
      await page.getByRole('button', { name: `Escuchar ${rotulo}` }).click()
      await page.getByRole('button', { name: pares[rotulo], exact: true }).click()
    }
    comprobar(r, 'emparéjalos: los rótulos caben', await page.getByRole('button', { name: /^Escuchar / }).evaluateAll((l) => l.every((b) => b.scrollWidth <= b.clientWidth + 1)))
    await foto('7.2-pares')
    await apretar()
    comprobar(r, 'emparéjalos: todas bien', /Todas bien/.test(await info()), await info())
    await foto('7.2-pares-bien')
    await apretar()
    comprobar(r, 'emparéjalos: los de la segunda ronda también caben', await page.getByRole('button', { name: /^Escuchar / }).evaluateAll((l) => l.length === 3 && l.every((b) => b.scrollWidth <= b.clientWidth + 1)))
    await foto('7.2-pares-2')

    await irAlPaso(TUYO, { armonia: { septimas: { loop: 'pop', altos: [10, 12, 11, 10] } } })
    comprobar(r, 'el tuyo: parte del loop de la A3.1', (await cifras()).startsWith('Am9 Fmaj') && (await boton().isDisabled()), await cifras())
    await page.getByRole('button', { name: 'Una por acorde' }).click()
    await mueve(1, 3)
    comprobar(r, 'el tuyo: una por acorde, y lo que roza se dice', /Roza en Fmaj7/.test(await page.locator('p', { hasText: 'Roza en' }).textContent().catch(() => '')) && (await estado('quieta')).split(',')[0] !== '3' && (await listo()), `${await estado('quieta')} ${await page.locator('p', { hasText: 'Roza en' }).textContent().catch(() => '')}`)
    await foto('7.2-tuyo')
    comprobar(r, 'el tuyo: la tarjeta no tapa el dibujo', await page.evaluate(() => document.querySelector('[data-quieta]').getBoundingClientRect().bottom <= document.querySelector('[data-tarjeta-info]').getBoundingClientRect().top))
    const antes = await estado('quieta')
    await page.reload()
    await espera(900)
    comprobar(r, 'el tuyo: se queda', (await estado('quieta')) === antes, await estado('quieta'))

    await preparar({ lecciones: { '7.2': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { acordes: { v: 2, nivel: 7, nivelMax: 7, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/acordes')
    await page.reload()
    await espera(900)
    await foto('acordes-7-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('acordes-7')
    const abajo = await page.locator('[data-opcion]').evaluateAll((l) => Math.max(...l.map((b) => b.getBoundingClientRect().bottom)))
    comprobar(r, 'Acordes 7: doce respuestas a la vista', (await page.locator('[data-opcion]').count()) === 12 && abajo <= 740, String(abajo))
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Acordes 7: acertar', /Correcto/.test(await info()), `${buena} ${await info()}`)
    await foto('acordes-7-respuesta')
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
