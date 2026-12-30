// Prueba «Final» en la barra de acordes del Círculo (#/circulo; segunda entrega de la A4.4), en node y a 375 px en claro y oscuro:
//  - node: en las 24 tonalidades y en los modos, los tres finales contra su escala, la casa y su tercera;
//  - no sale sin la A4.4; cada toque cambia solo el último compás, suena hasta la casa y para, Picardía en menor, con las demás capas, «Llevar a…» y quitarlo sin perder nada.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/final-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
import { Chord, Note } from 'tonal'
import { CIRCULO, relativaMenor } from '../../src/theory/escalas.js'
import { enElFinal, finalDe, nombreFinal } from '../../src/theory/finalCirculo.js'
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
const menor = (k) => ({ tonica: Note.pitchClass(relativaMenor(k)), mayor: k, menor: true })
/** Los semitonos de un acorde desde la casa. */
const desde = (a, t) => Chord.get(a).notes.map((n) => (Note.chroma(n) - Note.chroma(t.tonica) + 12) % 12).sort((x, y) => x - y).join()

function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'sin final, nada', finalDe(0, mayor('C')) === null)
  for (const k of CIRCULO) {
    const [M, m] = [mayor(k), menor(k)]
    const l = [1, 2, 3].map((x) => finalDe(x, M))
    comprobar(r, `${k} mayor`, l.map((f) => f.va.map((a) => desde(a, M)).join(' ')).join(' | ') === '2,7,11 | 0,5,9 | 0,3,8 2,5,10' && l.every((f) => desde(f.casa, M) === '0,4,7'), JSON.stringify(l))
    comprobar(r, `${k} mayor: cómo se leen`, l.map((f) => nombreFinal(f, M)).join(' ') === 'V–I IV–I ♭VI–♭VII–I')
    const q = [1, 2, 3].map((x) => finalDe(x, m))
    comprobar(r, `${m.tonica} menor`, q.map((f) => f.va.map((a) => desde(a, m)).join(' ')).join(' | ') === '2,7,11 | 0,5,8 | 0,3,8 2,5,10' && q.every((f) => desde(f.casa, m) === '0,3,7'), JSON.stringify(q))
    comprobar(r, `${m.tonica} menor: Picardía`, [1, 2, 3].every((x) => desde(finalDe(x, m, { luz: true }).casa, m) === '0,4,7'))
    comprobar(r, `${m.tonica} menor: cómo se leen`, q.map((f) => nombreFinal(f, m)).join(' ') === 'V–i iv–i VI–VII–i' && nombreFinal(finalDe(3, m, { luz: true }), m) === 'VI–VII–I', q.map((f) => nombreFinal(f, m)).join(' '))
  }
  comprobar(r, 'con séptimas y novenas', JSON.stringify(finalDe(1, mayor('C'), { vestido: 1 })) === '{"va":["G7"],"casa":"Cmaj7"}' && JSON.stringify(finalDe(1, mayor('C'), { vestido: 2 })) === '{"va":["G9"],"casa":"Cmaj9"}' && finalDe(3, mayor('C'), { vestido: 1 }).va.join() === 'Ab,Bb' && nombreFinal(finalDe(1, mayor('C'), { vestido: 1 }), mayor('C')) === 'V–I')
  const luz = finalDe(1, menor('C'), { vestido: 1, luz: true })
  comprobar(r, 'en La menor con séptimas y luz', luz.va[0] === 'E7' && luz.casa === 'A', JSON.stringify(luz))
  comprobar(r, 'medio compás cada uno', [0, 1, 2, 3].map((p) => enElFinal(finalDe(3, mayor('C')), p)).join() === 'Ab,Ab,Bb,Bb' && enElFinal(finalDe(1, mayor('C')), 3) === 'G')
  for (const id of ['dorico', 'frigio', 'lidio', 'mixolidio']) comprobar(r, `en ${id}, a su casa`, [1, 2, 3].every((x) => Chord.get(finalDe(x, enCasaDe('C', id)).casa).tonic === 'C' && nombreFinal(finalDe(x, enCasaDe('C', id)), enCasaDe('C', id))))
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/final-circulo-${n}-${tema}.png` })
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
  const estado = (d) => page.getAttribute(`[data-${d}]`, `data-${d}`)
  const suena = async () => (await page.getAttribute('[data-barra-play]', 'aria-pressed')) === 'true'
  const calla = async () => ((await suena()) && (await toca('[data-barra-play]')))

  await entrar(['3.5', '6.2', '7.1', '7.4', '7.5'])
  comprobar(r, 'sin la A4.4 no sale', (await page.locator('[data-final]').count()) === 0)

  await entrar(['3.5', '6.1', '6.2', '7.1', '7.2', '7.3', '7.4', '7.5', '8.2', '8.3', '8.4'])
  await page.locator('[role=tab]', { hasText: /^4$/ }).click()
  await toca('[data-plantilla="I V vi IV"]')
  for (let k = 0; k < 14; k++) await page.locator('button[aria-label="Más rápido"]').click()
  comprobar(r, 'sin final, como siempre', (await acordes()) === 'C G Am F' && (await page.locator('[data-casa-final]').count()) === 0)
  await toca('[data-final]')
  comprobar(r, 'primer toque: V–I, y suena', (await acordes()) === 'C G Am G' && (await estado('casa-final')) === 'C' && (await suena()) && (await page.textContent('[data-final]')) === 'V–I', `${await acordes()} ${await page.textContent('[data-final]')}`)
  await toca('[data-final]')
  comprobar(r, 'segundo: IV–I', (await acordes()) === 'C G Am F' && (await page.textContent('[data-final]')) === 'IV–I')
  await toca('[data-final]')
  comprobar(r, 'tercero: la subida, en un compás', (await acordes()) === 'C G Am Ab+Bb' && (await page.textContent('[data-final]')) === '♭VI–♭VII–I' && (await page.locator('[data-progresion]').textContent()).endsWith('♭VI♭VIII'), await page.locator('[data-progresion]').textContent())
  await page.locator('[data-progresion]').scrollIntoViewIfNeeded()
  await foto('subida')
  // A 160 BPM, un compás dura 1,5 s: acaba solo.
  await page.waitForFunction(() => document.querySelector('[data-barra-play]').getAttribute('aria-pressed') === 'false', null, { timeout: 9000 }).catch(() => null)
  comprobar(r, 'acaba en la casa y se para solo', !(await suena()))
  await toca('[data-barra-play]')
  await espera(300)
  comprobar(r, 'Reproducir empieza desde el principio', (await page.getAttribute('[data-compas][data-suena]', 'data-compas')) === '1')
  await espera(6600)
  comprobar(r, 'y llega a la casa', (await suena()) && (await page.locator('[data-compas][data-suena]').count()) === 0)
  await espera(1500)
  comprobar(r, 'una sola vez', !(await suena()))
  // Con las otras capas
  for (const c of ['[data-toque]', '[data-voces]', '[data-melodia]']) await toca(c)
  await toca('[data-septimas]')
  comprobar(r, 'con «Séptimas»', (await acordes()) === 'Cmaj7 G7 Am7 Ab+Bb' && (await estado('casa-final')) === 'Cmaj7', await acordes())
  await foto('capas')
  await espera(5000)
  await calla()
  await toca('[data-voces]')
  await toca('[data-melodia]')
  await toca('[data-septimas]')
  await toca('[data-septimas]')
  await calla()
  // Llevar a…
  await nodo('E')
  await toca('[data-llevar]')
  comprobar(r, '«Llevar a…» muda también el final', (await acordes()) === 'E B C#m C+D' && (await estado('casa-final')) === 'E', await acordes())
  await toca('[data-final]')
  comprobar(r, 'quitarlo regresa lo tuyo y se calla', (await acordes()) === 'E B C#m A' && (await page.locator('[data-casa-final]').count()) === 0 && !(await suena()), await acordes())
  // Tocar el último compás también cambia el final; 8 compases lo mueven al último
  await toca('[data-final]')
  await toca('[data-compas="4"]')
  comprobar(r, 'tocar el último compás cambia cómo llega', (await estado('final')) === '2')
  await page.locator('[role=tab]', { hasText: /^8$/ }).click()
  await espera(500)
  comprobar(r, 'con 8 compases, el final va en el 8', (await page.getAttribute('[data-compas="8"]', 'data-acorde')) === 'A' && (await acordes()) === 'E B C#m A')
  await toca('[data-vaciar-todo]')
  comprobar(r, 'vaciar lo quita', (await estado('final')) === '0')

  // En menor: Picardía
  await entrar(['3.5', '8.4'], 'circulo', 'Am')
  await toca('[data-final]')
  comprobar(r, 'vacía: pone una progresión', (await page.getAttribute('[data-compas="1"]', 'data-acorde')) === 'Am' && (await estado('casa-final')) === 'Am' && (await page.textContent('[data-final]')) === 'V–i', await page.textContent('[data-final]'))
  await toca('[data-casa-final]')
  comprobar(r, 'tocar la casa la prende', (await estado('casa-final')) === 'A' && (await page.textContent('[data-casa-final]')).includes('Picardía') && (await suena()) && (await page.textContent('[data-final]')) === 'V–I')
  await page.locator('[data-progresion]').scrollIntoViewIfNeeded()
  await foto('picardia')
  await toca('[data-casa-final]')
  comprobar(r, 'y se apaga', (await estado('casa-final')) === 'Am')
  comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)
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
