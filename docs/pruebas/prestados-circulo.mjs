// Prueba los prestados en la barra de acordes del Círculo (#/circulo; segunda entrega de la A4.3), en node y a 375 px en claro y oscuro:
//  - node: en las 12 mayores, los cinco prestados contra la escala menor, qué nota de la melodía baja y nada en menor ni en un modo;
//  - no salen sin la A4.3; la fila de la hoja, las dos plantillas, el punto que baja solo en su compás, «Llevar a…», y el Piano libre.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/prestados-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
import { Note, Scale } from 'tonal'
import { CIRCULO } from '../../src/theory/escalas.js'
import { notaDe } from '../../src/theory/melodiaCirculo.js'
import { midi } from '../../src/theory/notas.js'
import { PLANTILLAS_PRESTADO, conPrestamo, esPrestado, prestados } from '../../src/theory/prestadosCirculo.js'
import { acordeDeRomano, acordesDeTonalidad, notasDeCifrado, romanoEn } from '../../src/theory/progresion.js'
import { enCasaDe } from '../../src/theory/vaivenCirculo.js'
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
const mayor = (tonica) => ({ tonica, mayor: tonica, menor: false })

function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'en Do mayor', prestados(mayor('C')).join(' ') === 'Fm Dm7b5 Eb Ab Bb', prestados(mayor('C')).join(' '))
  const ROMANOS = ['iv', 'iiø7', '♭III', '♭VI', '♭VII']
  for (const k of CIRCULO) {
    const t = mayor(k)
    const menor = Scale.get(`${k} minor`).notes.map(Note.chroma)
    const l = prestados(t)
    comprobar(r, `${k}: son de su menor y se leen bien`, l.every((a, i) => a && esPrestado(a, t) && romanoEn(a, t).romano === ROMANOS[i] && notasDeCifrado(a).notas.every((n) => menor.includes(Note.chroma(n)))), l.join(' '))
    comprobar(r, `${k}: los suyos no son prestados`, acordesDeTonalidad(t).every((a) => !esPrestado(a, t)))
    // Baja solo lo que el acorde trae medio tono abajo: con iv, el 6; con ♭III, el 3 y el 7; con ♭VII, el 7; con ♭VI, el 6 y el 3.
    const bajan = (a) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((g) => conPrestamo(g, a, t).baja).join()
    const salen = l.map(bajan).join(' ')
    comprobar(r, `${k}: qué nota baja`, salen === '5 5 2,6,9 2,5,9 6', salen)
    comprobar(r, `${k}: medio tono exacto y del acorde`, l.every((a) => [...Array(10).keys()].every((g) => {
      const x = conPrestamo(g, a, t)
      return midi(x.nota) === midi(notaDe(k, g)) - (x.baja ? 1 : 0) && (!x.baja || notasDeCifrado(a).notas.some((n) => Note.chroma(n) === Note.chroma(x.nota)))
    })))
    comprobar(r, `${k}: las plantillas`, PLANTILLAS_PRESTADO.every((p) => p.split(' ').map((x) => acordeDeRomano(x, t)).filter((a) => esPrestado(a, t)).length === 1))
  }
  const La = { tonica: 'A', mayor: 'C', menor: true }
  comprobar(r, 'en menor, nada', !prestados(La).length && !esPrestado('Bb', La) && !conPrestamo(6, 'Bb', La).baja)
  const dor = enCasaDe('C', 'dorico')
  comprobar(r, 'en un modo, nada', !prestados(dor).length && !esPrestado('Ab', dor))
  comprobar(r, 'un dominante de fuera no es préstamo', !esPrestado('D7', mayor('C')) && !esPrestado('E', mayor('C')) && !esPrestado('', mayor('C')) && !conPrestamo(3, 'D7', mayor('C')).baja)
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/prestados-circulo-${n}-${tema}.png` })
  const entrar = async (ids, ruta = 'circulo', tonalidad = 'C') => {
    await page.goto(BASE)
    await page.evaluate(([tema, ids, tonalidad]) => {
      localStorage.clear()
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      localStorage.setItem('teoria-musical:circulo:v1', JSON.stringify({ tonalidad }))
      localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: Object.fromEntries(ids.map((x) => [x, { completada: true }])), retos: {} }))
    }, [tema, ids, tonalidad])
    await page.goto(BASE + '#/' + ruta)
    await page.reload()
    await page.waitForSelector(ruta === 'circulo' ? '[data-barra-acordes]' : '[data-piano-libre]')
    await espera(400)
  }
  const acordes = () => page.$$eval('[data-compas]', (l) => l.map((e) => e.dataset.acorde ?? '-').slice(0, 4).join(' '))
  const toca = async (s) => (await page.locator(s).click(), await espera(400))
  const nodo = async (n) => (await page.locator(`[data-nodo="${n}"]`).dispatchEvent('pointerdown'), await espera(600))
  const bajas = () => page.$$eval('[data-baja]', (l) => l.map((e) => `${e.dataset.punto}:${e.dataset.baja}`).join(' '))
  const melodia = async () => (await page.getAttribute('[data-melodia-circulo]', 'data-melodia-circulo')).slice(0, 16)
  const cerrar = async () => (await page.keyboard.press('Escape'), await espera(500))

  await entrar(['3.5', '6.2'])
  await toca('[data-plantilla="I ♭VII IV I"]')
  await toca('[data-compas="2"]')
  comprobar(r, 'sin la A4.3 no salen', (await page.locator('[data-prestados], [data-de-menor], [data-plantilla="I IV iv I"]').count()) === 0)

  await entrar(['3.5', '6.2', '7.1', '8.2', '8.3'])
  await toca('[data-plantilla="I ♭III IV I"]')
  comprobar(r, 'la plantilla del ♭III', (await acordes()) === 'C Eb F C', await acordes())
  await toca('[data-plantilla="I IV iv I"]')
  comprobar(r, 'la plantilla del iv', (await acordes()) === 'C F Fm C' && (await page.locator('[data-funcion="fuera"]').count()) === 2, await acordes())
  await page.locator('[data-plantillas]').scrollIntoViewIfNeeded()
  await foto('plantillas')
  await toca('[data-melodia]')
  await page.locator('[data-area-linea]').evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 140))
  await espera(200)
  const clic = async (i, g) => {
    const c = await page.locator('[data-area-linea]').boundingBox()
    await page.mouse.click(c.x + ((34 + (i + 0.5) * (302 / 16)) * c.width) / 340, c.y + ((205 - (g * 192) / 9) * c.height) / 218)
    await espera(120)
  }
  for (const [i, g] of [[0, 4], [2, 2], [4, 5], [6, 3], [8, 5], [10, 7], [12, 4]]) await clic(i, g)
  comprobar(r, 'la nota baja solo en el compás del Fm', (await melodia()) === '4-2-5-3-5-7-4---' && (await bajas()) === '8:La♭', `${await melodia()} ${await bajas()}`)
  await foto('melodia')
  await clic(8, 4.5)
  comprobar(r, 'tocarla donde se ve la calla', (await melodia())[8] === '-', await melodia())
  await clic(8, 5)
  await clic(9, 4)
  comprobar(r, 'y su vecina de abajo sigue a la mano', (await melodia()).slice(8, 10) === '54' && (await bajas()) === '8:La♭', await melodia())
  await toca('[data-compas="3"]')
  comprobar(r, 'la hoja: de dónde viene y los cinco', (await page.textContent('[data-de-menor]')).trim() === 'De Do menor' && (await page.$$eval('[data-prestado]', (l) => l.map((e) => e.dataset.prestado).join(' '))) === 'Fm Dm7b5 Eb Ab Bb' && (await page.getAttribute('[data-prestado="Fm"]', 'aria-pressed')) === 'true')
  comprobar(r, 'nada se corta ni es chico', (await page.$$eval('[data-prestado]', (l) => l.every((e) => e.getBoundingClientRect().width >= 44 && [...e.children].every((x) => x.getBoundingClientRect().width <= e.getBoundingClientRect().width - 4)))))
  await foto('hoja')
  await toca('[data-prestado="Ab"]')
  await cerrar()
  comprobar(r, 'con A♭ también', (await acordes()) === 'C F Ab C' && (await bajas()) === '8:La♭', `${await acordes()} ${await bajas()}`)
  await toca('[data-septimas]')
  comprobar(r, 'con «Séptimas» el prestado se queda', (await acordes()) === 'Cmaj7 Fmaj7 Ab Cmaj7' && (await bajas()) === '8:La♭', await acordes())
  await toca('[data-septimas]')
  await nodo('E')
  await toca('[data-llevar]')
  comprobar(r, '«Llevar a…» muda el acorde y la nota', (await acordes()) === 'E A C E' && (await bajas()) === '8:Do', `${await acordes()} ${await bajas()}`)
  await toca('[data-vaiven="dorico"]')
  await toca('[data-compas="1"]')
  comprobar(r, 'en un modo no salen', (await page.locator('[data-prestados]').count()) === 0)
  await cerrar()
  comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)

  await entrar(['3.5', '8.3'], 'piano', 'G')
  await page.locator('button', { hasText: 'Acorde' }).first().click()
  await espera(500)
  await toca('[data-prestado="Cm"]')
  comprobar(r, 'en el Piano libre, los de Sol menor', (await page.textContent('[data-de-menor]')).trim() === 'De Sol menor' && (await page.getAttribute('[data-acorde-libre]', 'data-acorde-libre')) === 'Cm')
  comprobar(r, 'sin errores', !errores.length, errores.join(' | '))
  await browser.close()
}

const solo = process.env.SOLO?.split(',') ?? ['datos', 'claro', 'oscuro']
if (solo.includes('datos')) datos()
await Promise.all(['claro', 'oscuro'].filter((x) => solo.includes(x)).map((x) => pantallas(x).catch((e) => { resultados[x].error = String(e).slice(0, 300); fallos++ })))
for (const [k, r] of Object.entries(resultados)) {
  const malas = Object.entries(r).filter(([, v]) => v !== 'ok')
  console.log(`${k}: ${Object.keys(r).length - malas.length}/${Object.keys(r).length}`, malas.length ? malas : 'todo bien')
}
process.exit(fallos ? 1 : 0)
