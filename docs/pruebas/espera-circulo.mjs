// Prueba «Espera» y add9 en la barra de acordes del Círculo de quintas (#/circulo; segunda entrega de la A3.3), a 375 px en claro y oscuro:
//  - node (`datos`): qué acordes pueden esperar, que solo se mueva la tercera, sus nombres y la nota que sale de la escala;
//  - pantalla: sale con la A3.3, empieza en el sus y llega a la mitad, encima de «Séptimas», con «Tocar encima», «Contestar» y «Llevar a…».
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/espera-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const { Note } = await import('tonal')
const { acordesDeTonalidad, conNovena, enAcorde, mostrarCifrado, mostrarEspera, notaEspera, puedeEsperar, sonarCifrado, suspender, vestir } = await import('../../src/theory/progresion.js')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const resultados = {}
let fallos = 0
const comprobar = (r, nombre, ok, detalle = '') => {
  r[nombre] = ok ? 'ok' : `FALLA ${detalle}`
  if (!ok) fallos++
}

function datos() {
  const r = (resultados.datos = {})
  const no = ['', 'Bdim', 'Caug', 'Gsus4', 'Dsus2', 'Bm7b5', 'C5', 'C/E', 'Am/C']
  const si = ['C', 'Am', 'G7', 'Cmaj7', 'Dm7', 'Cadd9', 'G9', 'C/G']
  comprobar(r, 'quién puede esperar: los que tienen tercera y 5.ª justa', no.every((x) => !puedeEsperar(x)) && si.every(puedeEsperar))
  const malos = []
  for (const tonica of ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'])
    for (const menor of [false, true]) {
      const t = { tonica, menor }
      for (const a of acordesDeTonalidad(t).flatMap((x) => [x, vestir(x, t), conNovena(x, t)]).filter(puedeEsperar))
        for (const e of ['sus4', 'sus2']) {
          const c = sonarCifrado(a)
          const s = suspender(c, a, e)
          const cambian = c.notas.flatMap((n, i) => (n === s.notas[i] ? [] : [Note.midi(s.notas[i]) - Note.midi(n)]))
          const { nota } = notaEspera(a, e, t)
          if (s.bajo !== c.bajo || cambian.length !== 1 || !(e === 'sus4' ? [1, 2] : [-1, -2]).includes(cambian[0]) || !s.notas.some((n) => Note.chroma(n) === Note.chroma(nota))) malos.push(`${a} ${e}: ${s.notas}`)
        }
    }
  comprobar(r, 'las 24 tonalidades: solo se mueve la tercera, uno o dos semitonos', !malos.length, malos.slice(0, 4).join(' | '))
  const nombres = [['G7', 'sus4'], ['Am7', 'sus4'], ['Cmaj7', 'sus2'], ['Am', 'sus2'], ['Cadd9', 'sus4'], ['Bb', 'sus2'], ['C/G', 'sus4'], ['Cadd9', 'sus2'], ['Bdim', 'sus4'], ['G', undefined]].map((x) => mostrarEspera(...x)).join(' ')
  comprobar(r, 'cómo se leen', nombres === 'G7sus4 A7sus4 Cmaj7sus2 Asus2 Csus4add9 B♭sus2 Csus4/G Csus2 B° G', nombres)
  const C = { tonica: 'C', menor: false }
  comprobar(r, 'lo que se sale de Do mayor', JSON.stringify([notaEspera('F', 'sus4', C), notaEspera('Em', 'sus2', C), notaEspera('G', 'sus4', C)].map(({ nota, llega, dentro }) => ({ nota, llega, dentro }))) === '[{"nota":"Bb","llega":"A","dentro":false},{"nota":"F#","llega":"G","dentro":false},{"nota":"C","llega":"B","dentro":true}]')
  comprobar(r, 'las teclas que se prenden son las del sus', enAcorde('C', 'F4', 'sus4') && !enAcorde('C', 'E4', 'sus4') && enAcorde('C', 'E4') && !enAcorde('C', 'F4'))
  const add = sonarCifrado('Cadd9').notas
  comprobar(r, 'add9: la 9.ª arriba y con su 5.ª', add.join(' ') === 'C4 E4 G4 D5', add.join(' '))
  comprobar(r, 'se lee Cadd9', mostrarCifrado('Cadd9') === 'Cadd9')
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/espera-circulo-${n}-${tema}.png` })
  const entrar = async (ids) => {
    await page.goto(BASE)
    await page.evaluate(([tema, ids]) => {
      localStorage.clear()
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: Object.fromEntries(ids.map((x) => [x, { completada: true }])), retos: {} }))
    }, [tema, ids])
    await page.goto(BASE + '#/circulo')
    await page.reload()
    await page.waitForSelector('[data-barra-acordes]')
    await espera(500)
  }
  const acordes = () => page.$$eval('[data-barra-acordes] [data-compas]', (cs) => cs.map((c) => c.dataset.acorde ?? '').join(' ').trim())
  const casilla = (i) => page.locator(`[data-compas="${i}"]`)
  const esperas = () => page.$$eval('[data-barra-acordes] [data-compas]', (cs) => cs.map((c) => c.querySelector('[data-espera]')?.dataset.espera ?? '-').join(' '))
  const cerrar = async () => {
    await page.keyboard.press('Escape')
    await espera(450)
  }
  /** Abre un compás y elige cómo espera. */
  const poner = async (i, x) => {
    await casilla(i).click()
    await espera(450)
    await page.locator(`[data-espera-opcion="${x}"]`).click()
    await espera(150)
  }

  await entrar(['7.1', '7.2'])
  await page.click('[data-compases="4"]')
  await page.locator('[data-plantilla="I V vi IV"]').click()
  await casilla(1).click()
  await espera(450)
  comprobar(r, 'sin la A3.3 no sale', (await page.locator('[data-esperas]').count()) === 0)

  await entrar(['6.1', '6.2', '6.4', '7.1', '7.2', '7.3'])
  await page.click('[data-compases="4"]')
  await page.locator('[data-plantilla="I V vi IV"]').click()
  await poner(4, 'sus4')
  comprobar(r, 'la hoja dice a dónde llega, y lo de fuera con bombilla', /Si♭ → La/.test(await page.locator('[data-espera-opcion="sus4"]').textContent()) && (await page.locator('[data-espera-opcion="sus4"] svg').count()) === 1 && (await page.locator('[data-espera-opcion="sus2"] svg').count()) === 0, await page.locator('[data-esperas]').textContent())
  await foto('hoja')
  await page.locator('[data-espera-opcion="sus2"]').click()
  await cerrar()
  await poner(2, 'sus4')
  await cerrar()
  comprobar(r, 'cada compás con la suya; el acorde no cambia', (await esperas()) === '- sus4 - sus2' && (await acordes()) === 'C G Am F', `${await esperas()} ${await acordes()}`)
  await page.locator('[data-septimas]').click()
  comprobar(r, 'encima de «Séptimas»', (await acordes()) === 'Cmaj7 G7 Am7 Fmaj7' && (await esperas()) === '- sus4 - sus2')
  await page.locator('[data-barra-acordes]').scrollIntoViewIfNeeded()
  await foto('barra')
  comprobar(r, 'sin scroll de lado y nada encimado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376 && (await page.$$eval('[data-compas]', (cs) => cs.filter((c) => c.querySelector('[data-espera]')).every((c) => {
    const caja = (x) => c.querySelector(x).getBoundingClientRect()
    const rango = document.createRange()
    rango.selectNodeContents(c.querySelector('[data-espera]'))
    return rango.getBoundingClientRect().right < caja('[data-funcion]').left && caja('[data-espera]').bottom <= caja('.truncate').top + 6
  }))))

  // Tocar encima: el teclado sigue al sus y luego a su acorde.
  await page.locator('[data-tocar-encima]').click()
  const visto = await page.evaluate(
    () =>
      new Promise((listo) => {
        const lista = new Set()
        const t0 = performance.now()
        const mira = () => {
          lista.add(document.querySelector('[data-encima-acorde]')?.textContent)
          if (performance.now() - t0 > 11500 || (lista.has('G7sus4') && lista.has('G7') && lista.has('Fmaj7sus2') && lista.has('Fmaj7'))) return listo([...lista])
          requestAnimationFrame(mira)
        }
        mira()
      }),
  )
  comprobar(r, 'empieza en G7sus4 y llega a G7', ['G7sus4', 'G7', 'Fmaj7sus2', 'Fmaj7', 'Cmaj7'].every((x) => visto.includes(x)) && !visto.some((x) => /^Cmaj7sus/.test(x)), visto.join())
  await page.locator('[data-encima-cerrar]').click()
  await espera(500)

  // Otra tonalidad, y un acorde que no puede esperar
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByRole('button', { name: /^Sol mayor/ }).first().click()
  await espera(400)
  await page.locator('[data-llevar]').click()
  comprobar(r, '«Llevar a Sol mayor» las muda', (await acordes()) === 'Gmaj7 D7 Em7 Cmaj7' && (await esperas()) === '- sus4 - sus2', `${await acordes()} ${await esperas()}`)
  await casilla(2).click()
  await espera(450)
  await page.locator('[data-escribir]').fill('Dsus4')
  await espera(200)
  comprobar(r, 'un acorde sin tercera no espera', (await page.locator('[data-esperas]').count()) === 0 && (await esperas()) === '- - - sus2', await esperas())
  await page.locator('[data-tipos] button', { hasText: 'add9' }).click()
  await cerrar()
  comprobar(r, 'add9 entre los tipos', (await acordes()) === 'Gmaj7 Dadd9 Em7 Cmaj7' && (await page.$$eval('[data-compas] .truncate', (l) => l.every((x) => x.scrollWidth <= x.clientWidth))), await acordes())
  await foto('add9')

  // «Contestar» también repite las esperas, y «Deshacer» las devuelve.
  await page.locator('[data-plantilla="I V vi IV"]').click()
  comprobar(r, 'una plantilla empieza sin esperas', (await esperas()) === '- - - -')
  await poner(1, 'sus4')
  await cerrar()
  await page.click('[data-melodia]')
  await espera(400)
  await page.locator('[data-area-linea]').evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 140))
  const c = await page.locator('[data-area-linea]').boundingBox()
  await page.mouse.move(c.x + c.width * 0.2, c.y + c.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(c.x + c.width * 0.7, c.y + c.height * 0.3, { steps: 8 })
  await page.mouse.up()
  await espera(200)
  const boton = page.locator('[data-contestar]')
  await boton.click()
  await espera(500)
  comprobar(r, '«Contestar» repite también las esperas', (await esperas()) === 'sus4 - - - sus4 - - -', await esperas())
  await boton.click()
  await espera(500)
  comprobar(r, 'y «Deshacer» las devuelve', (await esperas()) === 'sus4 - - -', await esperas())
  await page.locator('[data-vaciar-todo]').click()
  comprobar(r, 'Vaciar las quita', (await esperas()) === '- - - -')
  comprobar(r, 'sin errores de página', !errores.length, errores.join(' | '))
  await browser.close()
}

const solo = process.env.SOLO?.split(',') ?? ['datos', 'claro', 'oscuro']
if (solo.includes('datos')) datos()
await Promise.all(solo.filter((x) => x !== 'datos').map((t) => pantallas(t).catch((e) => comprobar((resultados[t] ??= {}), 'llegó al final', false, String(e).slice(0, 400)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
