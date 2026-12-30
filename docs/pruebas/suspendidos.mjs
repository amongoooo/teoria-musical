// Prueba la A3.3 «sus2, sus4 y add9» (propuesta aprobada: https://claude.ai/artifact/Rbdjr18pebZmk4exFvxqTJ) y el nivel 8 de «Acordes»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los acordes, cada ronda de P11, P9, P8 y R15 (empieza mal y su respuesta vale), lo guardado y el nivel 8;
//  - los 15 pasos y el reto sin errores ni scroll de lado; P11, R15, P9 y P8 en sus usos y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/suspendidos.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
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
const X = await import('../../src/theory/suspendidos.js')
const S = await import('../../src/theory/septimas.js')
const A = await import('../../src/theory/acordes.js')
const { Note } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('7.3')
const PASOS = pasos.length
const [TORRE, ARMA, LLEGA, DONDE, QUE_LLEGUE, CONSTRUYE, SALIO, PARES, TUYO] = [1, 3, 5, 6, 7, 8, 9, 10, 14]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A3.3', codigoLeccion('7.3') === 'A3.3', codigoLeccion('7.3'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['7.3']?.requiere.join() === '7.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['7.3']?.length === 3)
  const { notasPiano } = await import('../../src/theory/pianoRespuesta.js')
  const pianos = [...PREGUNTAS['7.3'], ...pasos.flatMap((p) => (p.tipo === 'elegir' ? p.rondas : []))].filter((y) => y.piano).map((y) => notasPiano(y.piano).notas)
  comprobar(r, 'mini pianos: se calculan', pianos.length === 7 && pianos.flat().every((n) => Note.midi(n)), JSON.stringify(pianos))
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', /^O\d P11 L2 P11 L2 P9 R15 R15 P8 R15 O6 O\d L2 L5 R15 X1$/.test(codigos), codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,5,6,7,8,9,10,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('7.3') === 124 && VERSIONES.includes(125))

  const son = (raiz, tipo) => A.triada(raiz, tipo).join(' ')
  comprobar(r, 'los acordes y sus cifrados', son('C4', 'sus4') === 'C4 F4 G4' && son('D4', 'sus2') === 'D4 E4 A4' && son('F4', 'add9') === 'F4 A4 C5 G5' && son('C4', 'madd9') === 'C4 Eb4 G4 D5' && ['sus4', 'sus2', 'add9', 'madd9'].map((t) => A.cifrado('C4', t)).join() === 'Csus4,Csus2,Cadd9,Cm(add9)', son('F4', 'add9'))
  const blancas = pasos[CONSTRUYE].objetivo.rondas.flatMap((y) => A.triada(y.raiz, y.tipo))
  comprobar(r, 'constrúyelos: solo teclas blancas y dentro del piano', blancas.every((n) => !/[#b]/.test(n) && Note.midi(n) >= 60 && Note.midi(n) < 84), blancas.join())

  // La torre
  const { rieles, nombre, lista, suena } = X.TORRE_SUS
  const todas = rieles[1].casillas.flatMap((med) => rieles[0].casillas.map((arr) => ({ med, arr })))
  comprobar(r, 'torre: los cuatro se pueden hallar y todo se dice', Object.keys(lista).every((n) => todas.some((v) => nombre(v) === n)) && todas.every((v) => lista[nombre(v)] ?? X.TORRE_SUS.otra(v)))
  comprobar(r, 'torre: suena cada nota y luego juntas', todas.every((v) => suena(v).notas.length === 5 && suena(v).notas.flat().every((n) => Note.midi(n))))
  for (const [k, y] of pasos[ARMA].objetivo.rondas.entries()) comprobar(r, `arma, ronda ${k}: empieza en otro`, S.distintas(y.desde, y.es, X.TORRE_SUS).length > 0 && lista[nombre(y.es)])

  // ¿A dónde llega?: a la tercera del acorde, desde su 4.ª, y nunca suena antes
  for (const y of pasos[LLEGA].objetivo.rondas) {
    const [f, t] = A.triada(`${y.acorde[0]}4`, y.acorde.endsWith('m') ? 'menor' : 'mayor')
    const clase = Note.chroma
    comprobar(r, `llega ${y.acorde}`, clase(y.va) === clase(t) && clase(y.nota) === clase(Note.transpose(f, '4P')) && !y.voces.some((n) => clase(n) === clase(t)) && Note.midi(y.nota) - Note.midi(y.va) <= 2)
  }

  // La espera
  comprobar(r, 'en Do: qué se sale', X.seSale('do', 4, 4) && !X.seSale('do', 4, 2) && X.seSale('tercero', 2, 2) && !X.seSale('tercero', 2, 4) && [0, 1, 2, 3].every((c) => !X.seSale('do', 2 * c, 3)))
  comprobar(r, 'cifras: sin tercera no hay «m»', X.cifraMitad('do', 2, 4).join('') === 'Asus4' && X.cifraMitad('do', 2, 3).join('') === 'Am' && X.cifraMitad('do', 0, 3, true).join('') === 'Cadd9' && X.cifraMitad('do', 2, 3, true).join('') === 'Am(add9)')
  for (const i of [DONDE, QUE_LLEGUE, SALIO])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) comprobar(r, `paso ${i}, ronda ${k}: empieza mal y su respuesta vale`, X.fallaEspera(y, y.desde) && !X.fallaEspera(y, y.es ?? y.sol) && !(y.es ?? y.sol).some((x, j) => X.seSale(y.loop, j, x)), JSON.stringify(X.fallaEspera(y, y.desde)))
  comprobar(r, 'qué falla en cada una', X.fallaEspera(pasos[SALIO].objetivo.rondas[0], pasos[SALIO].objetivo.rondas[0].desde).en.join() === '4' && X.fallaEspera(pasos[SALIO].objetivo.rondas[1], pasos[SALIO].objetivo.rondas[1].desde).en.join() === '2' && X.fallaEspera(pasos[QUE_LLEGUE].objetivo.rondas[1], pasos[QUE_LLEGUE].objetivo.rondas[1].desde).en.join() === '1,7')
  comprobar(r, 'quitarlas todas no vale; un sus2 que se queda, sí', X.fallaEspera({ loop: 'do' }, X.A_TIEMPO).que === 'pocos' && !X.fallaEspera({ loop: 'do' }, [2, 2, 3, 3, 2, 3, 3, 3]))
  const f = X.fraseEspera({ loop: 'do', mitades: [4, 3, 3, 3, 2, 2, 3, 3], nueves: [true, false, true, false] })
  const suenan = Array.from({ length: 16 }, (_, k) => f.eventos(f, k)).flat()
  const acordes = suenan.filter((e) => Array.isArray(e.nota)).map((e) => e.nota.join(' '))
  comprobar(r, 'lo que suena: la 9.ª solo con la tercera', acordes[0] === 'C4 F4 G4' && acordes[1] === 'C4 E4 G4 D5' && acordes[4] === 'F3 G3 C4' && suenan.length === 32 && suenan.every((e) => e.t >= 0 && e.t < 1 && e.duracion > 0), acordes.join(' | '))

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerEspera() === null)
  G.guardarSeptimas({ loop: 'sol', altos: [10, 12, 11, 12] })
  const tuya = { loop: 'pop', mitades: [4, 3, 3, 3, 2, 2, 3, 3], nueves: [true, false, false, false] }
  G.guardarEspera(tuya)
  comprobar(r, 'se guarda sin pisar la A3.1', JSON.stringify(G.leerEspera()) === JSON.stringify(tuya) && G.leerSeptimas().altos.join() === '10,12,11,12')
  comprobar(r, 'lo dañado no pasa', [null, {}, { ...tuya, loop: 'toString' }, { ...tuya, mitades: [5, 3, 3, 3, 3, 3, 3, 3] }, { ...tuya, nueves: [1, 0, 0, 0] }].every((y) => !X.limpiarEspera(y)))
  delete globalThis.localStorage

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('acordes')
  comprobar(r, 'Acordes: nivel 8, lo abre la A3.3 y no suma a los de antes', m.niveles === 8 && m.requiereNivel[8] === '7.3' && m.opciones(8).map((o) => o.id).join() === 'mayor,menor,sus2,sus4,add9' && m.opciones(7).length === 12 && m.elementosNuevos(8).join() === 'sus2,sus4,add9')
  for (let dif = 1; dif <= 5; dif++) {
    const vistos = new Set()
    const malos = []
    for (let k = 0; k < 400; k++) {
      const p = m.generar(8, { dificultad: dif }, null, { items: {}, nuevos: [] })
      vistos.add(p.item)
      const raiz = Math.min(...p.notas.map(Note.midi))
      for (const o of m.opciones(8)) {
        const suyas = p.sonidoDe(o.id).notas.flat().map(Note.midi)
        // La fundamental, siempre abajo: así cada respuesta es única.
        if (/undefined|NaN/.test(JSON.stringify(p)) || suyas.some((n) => !n) || (Math.min(...suyas) - raiz) % 12) malos.push(`${p.item} ${o.id} ${suyas}`)
      }
      if (p.item === 'add9' && Note.midi(p.notas.at(-1)) !== Math.max(...p.notas.map(Note.midi))) malos.push(String(p.notas))
    }
    comprobar(r, `Acordes 8, sonido ${dif}: salen los cinco, sin voltear`, vistos.size === 5 && !malos.length, `${vistos.size} ${malos[0]}`)
  }
  const { TIPOS_TOCAR } = await import('../../src/theory/tocarAcordes.js')
  comprobar(r, 'Toca el acorde: cuatro tipos llevan a la A3.3', Object.entries(TIPOS_TOCAR).filter(([, t]) => t.leccion === '7.3').map(([k]) => k).join() === 'sus2,sus4,add9,madd9')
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
    await preparar({ lecciones: { '7.3': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/7.3/guiada')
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
  const casilla = async (id, x) => {
    await page.locator(`[data-riel="${id}"] [data-casilla-riel="${x}"]`).click()
    await espera(150)
  }
  /** Pasa el dedo por unas mitades: [[mitad, altura], …]. */
  const pinta = async (...lista) => {
    const punto = async ([i, x]) => {
      const b = await page.locator(`[data-mitad="${i}"]`).boundingBox()
      return [b.x + b.width / 2, b.y + (b.height / 3) * (4.5 - x)]
    }
    await page.mouse.move(...(await punto(lista[0])))
    await page.mouse.down()
    for (const z of lista.slice(1)) await page.mouse.move(...(await punto(z)), { steps: 4 })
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
      if (await page.locator('[data-torre], [data-espera]').count()) {
        const c = await page.evaluate(() => ({
          dibujo: document.querySelector('[data-torre], [data-espera]').getBoundingClientRect().bottom,
          barra: (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top,
          cortadas: [...document.querySelectorAll('[data-mitad] span')].filter((x) => x.scrollWidth > x.clientWidth + 1).length,
        }))
        comprobar(r, `paso ${n}: el dibujo se ve sin bajar y sin cortarse`, c.dibujo <= c.barra && !c.cortadas, JSON.stringify(c))
      }
      await foto(`7.3-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(TORRE)
    comprobar(r, 'torre: empieza en C, sin poder seguir', (await page.locator('[data-nombre-torre]').textContent()) === 'C' && (await boton().isDisabled()))
    await casilla('med', 5)
    comprobar(r, 'torre: se enciende lo que suena', await page.waitForSelector('[data-torre] .ring-4', { timeout: 4000 }).then(() => true, () => false))
    await casilla('arr', 14)
    comprobar(r, 'torre: el raro se dice', /raro/.test(await page.locator('[data-dice-torre]').textContent()))
    await foto('7.3-torre')
    await casilla('med', 4)
    await casilla('med', 3)
    await casilla('med', 2)
    comprobar(r, 'torre: con los cuatro, listo', (await listo()) && (await page.locator('[data-hallado]').count()) === 4, await info())
    await foto('7.3-torre-listo')

    await irAlPaso(ARMA)
    comprobar(r, 'arma: el nombre no se dice', (await page.locator('[data-nombre-torre]').textContent()) === '¿?')
    await casilla('med', 5)
    await apretar()
    comprobar(r, 'arma: Csus4 bien', (await estado('torre-paso')) === 'bien' && /Csus4/.test(await info()), await info())
    await foto('7.3-arma-bien')
    await apretar()
    await casilla('med', 2)
    await apretar()
    comprobar(r, 'arma: las dos en oro', (await oros()) === 2, await info())
    await foto('7.3-arma-oro')
    await casilla('med', 3)
    await apretar()
    comprobar(r, 'arma: al segundo error, cómo era', (await estado('torre-paso')) === 'rojo' && /Era Cadd9/.test(await info()) && (await estado('torre')) === '4,14', await info())

    await irAlPaso(LLEGA)
    await foto('7.3-llega')
    const tecla = async (m) => {
      await page.keyboard.press(m)
      await espera(300)
    }
    await tecla('h') // La♯: ni del acorde ni a donde llega
    comprobar(r, 'llega: un error, en oro', (await estado('descansar')) === 'aviso', await info())
    await tecla('m') // Si4
    comprobar(r, 'llega: G baja a Si', (await estado('descansar')) === 'bien' && /A Si/.test(await info()), await info())
    await foto('7.3-llega-bien')
    await apretar()
    await tecla('g') // Fa♯4
    comprobar(r, 'llega: D baja a Fa♯', (await estado('descansar')) === 'bien', await info())
  } else if (parte === 3) {
    await irAlPaso(DONDE)
    await page.locator('[data-panel-play]').click()
    comprobar(r, '¿dónde espera?: se enciende la mitad que suena', await page.waitForSelector('[data-mitad="1"][data-va]', { timeout: 6000 }).then(() => true, () => false))
    await pinta([4, 4])
    await apretar()
    comprobar(r, '¿dónde espera?: dos en oro', (await oros()) === 2 && /2 no suenan/.test(await info()), await info())
    await foto('7.3-donde-oro')
    comprobar(r, '¿dónde espera?: la tarjeta no tapa el dibujo', await page.evaluate(() => document.querySelector('[data-espera]').getBoundingClientRect().bottom <= document.querySelector('[data-tarjeta-info]').getBoundingClientRect().top + 4))
    await pinta([4, 2], [5, 3], [6, 4], [7, 3])
    comprobar(r, '¿dónde espera?: el dedo dibuja al pasar', (await estado('espera')) === '3,3,3,3,2,3,4,3' && (await cifras()) === 'C Am Fsus2 F Gsus4 G', `${await estado('espera')} ${await cifras()}`)
    await apretar()
    comprobar(r, '¿dónde espera?: bien', (await estado('espera-paso')) === 'bien', await info())
    await foto('7.3-donde-bien')
    await apretar()
    for (const x of [4, 2]) {
      await pinta([3, x])
      await apretar()
    }
    comprobar(r, '¿dónde espera?: al segundo error, cómo era', (await estado('espera-paso')) === 'rojo' && (await estado('espera')) === '4,3,3,3,2,2,4,3', await info())
    await foto('7.3-donde-rojo')

    await irAlPaso(QUE_LLEGUE)
    await pinta([6, 3], [7, 3])
    await apretar()
    comprobar(r, 'que sí llegue: quitarla no vale', /Ya casi nada espera/.test(await info()), await info())
    await foto('7.3-llegue-oro')
    await pinta([0, 2], [1, 2])
    await apretar()
    comprobar(r, 'que sí llegue: vale otra salida', (await estado('espera-paso')) === 'bien', await info())

    await irAlPaso(SALIO)
    await pinta([2, 3])
    await apretar()
    comprobar(r, 'se salió: dice cuál nota', /Si♭ no está en Do mayor/.test(await info()) && (await oros()) === 1, await info())
    await foto('7.3-salio-oro')
    await page.locator('[data-mitad="4"]').focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await apretar()
    comprobar(r, 'se salió: con flechas, bien', (await estado('espera-paso')) === 'bien', await info())
  } else if (parte === 4) {
    await irAlPaso(CONSTRUYE)
    await page.keyboard.press('m') // Si: la tercera, que aquí no va
    await espera(300)
    comprobar(r, 'constrúyelos: dice cuáles van', /4\.ª.*5 semitonos/.test(await info()), await info())
    await foto('7.3-construye-oro')
    for (const t of ['c', 'v']) await page.keyboard.press(t)
    await espera(300)
    await irAlPaso(CONSTRUYE)
    for (const t of ['z', 'x']) {
      await page.keyboard.press(t) // Do y Re: valen en cualquier octava
      await espera(250)
    }
    comprobar(r, 'constrúyelos: Gsus4', /Gsus4/.test(await info()) && (await listo()) && (await page.locator('[data-partes-acorde]').textContent()) === '145', await info())
    await foto('7.3-construye-bien')

    await irAlPaso(PARES)
    const pares = { 'CDG/Do': 'Csus2', 'CDG/Sol': 'Gsus4', 'FGC/Fa': 'Fsus2', 'FGC/Do': 'Csus4' }
    for (const rotulo in pares) {
      await page.getByRole('button', { name: `Escuchar ${rotulo}`, exact: true }).click()
      await page.getByRole('button', { name: pares[rotulo], exact: true }).click()
    }
    comprobar(r, 'mismas notas: los rótulos caben', await page.getByRole('button', { name: /^Escuchar / }).evaluateAll((l) => l.every((b) => b.scrollWidth <= b.clientWidth + 1)))
    await foto('7.3-pares')
    await apretar()
    comprobar(r, 'mismas notas: todas bien', /Todas bien/.test(await info()), await info())
    await foto('7.3-pares-bien')

    await irAlPaso(TUYO)
    comprobar(r, 'la tuya: empieza a tiempo', (await estado('espera')) === '3,3,3,3,3,3,3,3' && (await boton().isDisabled()))
    await page.locator('[data-nueve="0"]').click()
    comprobar(r, 'la tuya: Cadd9', (await cifras()).startsWith('Cadd9') && (await listo()), await cifras())
    await pinta([4, 4], [5, 4])
    comprobar(r, 'la tuya: lo que se sale se dice, y se queda', /Fsus4 se sale/.test(await page.locator('[data-se-salen]').textContent()), await page.locator('[data-se-salen]').textContent())
    await foto('7.3-tuya')
    await page.locator('[data-otro-loop]').click()
    await pinta([4, 3], [5, 3])
    await pinta([0, 2], [1, 2])
    comprobar(r, 'la tuya: la 9.ª sin tercera no suena, y lo dice', /cuando está la tercera/.test(await page.locator('[data-se-salen]').textContent()), await page.locator('[data-se-salen]').textContent())
    comprobar(r, 'la tuya: la tarjeta no tapa el dibujo', await page.evaluate(() => document.querySelector('[data-espera]').getBoundingClientRect().bottom <= document.querySelector('[data-tarjeta-info]').getBoundingClientRect().top))
    const antes = await estado('espera')
    await page.reload()
    await espera(900)
    comprobar(r, 'la tuya: se queda', (await estado('espera')) === antes && (await page.locator('[data-nueve="0"]').getAttribute('aria-pressed')) === 'true', await estado('espera'))

    await preparar({ lecciones: { '7.3': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { acordes: { v: 2, nivel: 8, nivelMax: 8, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/acordes')
    await page.reload()
    await espera(900)
    await foto('acordes-8-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('acordes-8')
    comprobar(r, 'Acordes 8: cinco respuestas', (await page.locator('[data-opcion]').count()) === 5)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Acordes 8: acertar', /Correcto/.test(await info()), `${buena} ${await info()}`)
    await foto('acordes-8-respuesta')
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
