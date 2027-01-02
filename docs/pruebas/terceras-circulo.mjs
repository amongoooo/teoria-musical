// Prueba «A una tercera» en la hoja de acordes del Círculo (#/circulo; segunda entrega de la A5.4), en node y a 375 px en claro y oscuro:
//  - node: las cuatro de cada acorde mayor y menor contra Tonal (una sola nota en común, y es la que se dice), y nada tras un disminuido, aumentado, sus o silencio;
//  - no sale sin la A5.4; ponerla, el primer compás mira al último, tras uno menor, con «Séptimas», las dos plantillas y «Llevar a…»; el Piano libre no la trae.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/terceras-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
import { Chord, Note } from 'tonal'
import { CIRCULO } from '../../src/theory/escalas.js'
import { PLANTILLAS_TERCERA, esElMismo, mediantesDe } from '../../src/theory/medianteCirculo.js'
import { nombre } from '../../src/theory/notas.js'
import { acordeDeRomano, normalizarCifrado, notasDeCifrado } from '../../src/theory/progresion.js'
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
  const ver = (a) => mediantesDe(a).map((x) => `${x.acorde}:${x.queda}`).join(' ')
  comprobar(r, 'de C', ver('C') === 'Eb:Sol E:Mi Ab:Do A:Mi', ver('C'))
  comprobar(r, 'de Gm', ver('Gm') === 'Bbm:Si♭ Bm:Re Ebm:Si♭ Em:Sol', ver('Gm'))
  for (const raiz of ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'])
    for (const tipo of ['', 'm']) {
      const cromas = (a) => Chord.get(a + (/m$/.test(a) ? '' : 'M')).notes.map(Note.chroma)
      const l = mediantesDe(raiz + tipo)
      const mal = l.filter(({ acorde, queda }) => {
        const comun = cromas(raiz + tipo).filter((x) => cromas(acorde).includes(x))
        return comun.length !== 1 || !['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'].some((n) => nombre(`${n}4`, { octava: false }) === queda && Note.chroma(n) === comun[0]) || normalizarCifrado(acorde) !== acorde || !notasDeCifrado(acorde) || acorde.endsWith('m') !== Boolean(tipo)
      })
      comprobar(r, `${raiz + tipo}: cuatro, con una nota en común`, l.length === 4 && !mal.length, JSON.stringify(mal))
    }
  comprobar(r, 'con séptima, las de su tríada', ver('Cmaj7') === ver('C') && ver('G7') === ver('G') && ver('Am7') === ver('Am') && ver('C/E') === ver('C'))
  comprobar(r, 'tras °, +, ø, sus o silencio, nada', ['Bdim', 'Caug', 'Bm7b5', 'Bdim7', 'Csus4', 'Csus2', '', null].every((a) => !mediantesDe(a).length))
  comprobar(r, 'A♭ y G♯ son el mismo', esElMismo('Ab', 'G#') && !esElMismo('Ab', 'Abm') && !esElMismo('', 'C'))
  for (const k of CIRCULO)
    comprobar(r, `${k}: las plantillas solo saltan a terceras`, PLANTILLAS_TERCERA.every((p) => {
      const l = p.split(' ').map((x) => acordeDeRomano(x, { tonica: k }))
      return l.slice(1).every((a, i) => mediantesDe(l[i]).some((x) => esElMismo(x.acorde, a) || Note.chroma(x.acorde) === Note.chroma(a)))
    }))
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/terceras-circulo-${n}-${tema}.png` })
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
  const cerrar = async () => (await page.keyboard.press('Escape'), await espera(500))

  await entrar(['3.5', '8.3', '9.3'])
  await toca('[data-plantilla="I V vi IV"]')
  await toca('[data-compas="1"]')
  comprobar(r, 'sin la A5.4 no sale', (await page.locator('[data-terceras], [data-plantilla="I III ♭VI I"]').count()) === 0)

  await entrar(['3.5', '7.1', '9.4'])
  const terceras = () => page.$$eval('[data-tercera]', (l) => l.map((e) => `${e.dataset.tercera}${e.getAttribute('aria-pressed') === 'true' ? '*' : ''}`).join(' '))
  const de = () => page.getAttribute('[data-terceras]', 'data-terceras')
  await toca('[data-plantilla="I V vi IV"]')
  const compas = await page.$$eval('[data-compas]', (l) => l.map((e) => e.dataset.compas))
  await toca(`[data-compas="${compas[1]}"]`)
  comprobar(r, 'las cuatro del compás anterior', (await de()) === 'C' && (await terceras()) === 'Eb E Ab A', await terceras())
  comprobar(r, 'dice cuál se queda', (await page.textContent('[data-tercera="Ab"]')).includes('queda Do'))
  await toca('[data-tercera="Ab"]')
  comprobar(r, 'un toque la pone', (await page.getAttribute('[data-acorde-hoja]', 'data-acorde-hoja')) === 'Ab' && (await terceras()) === 'Eb E Ab* A' && (await page.inputValue('[data-escribir]')) === 'Ab', await terceras())
  comprobar(r, 'nada se corta ni es chico', await page.$$eval('[data-tercera]', (l) => l.every((e) => e.getBoundingClientRect().width >= 44 && [...e.children].every((x) => x.getBoundingClientRect().width <= e.getBoundingClientRect().width - 4))))
  await page.locator('[data-terceras]').scrollIntoViewIfNeeded()
  await foto('hoja')
  await toca('button[aria-label="Compás siguiente"]')
  comprobar(r, 'en el que sigue, las de A♭', (await de()) === 'Ab' && (await terceras()).split(' ').length === 4, await terceras())
  await toca('button[aria-label="Compás siguiente"]')
  comprobar(r, 'tras un menor, las cuatro menores', (await de()) === 'Am' && (await terceras()) === 'Cm C#m Fm F#m', await terceras())
  await foto('menor')
  await cerrar()
  comprobar(r, 'en la barra', (await acordes()) === 'C Ab Am F', await acordes())
  await toca(`[data-compas="${compas[0]}"]`)
  comprobar(r, 'el primero mira al último', (await de()) === 'F', await de())
  await toca('[data-vaciar]')
  await toca('button[aria-label="Compás siguiente"]')
  comprobar(r, 'tras un silencio, nada', (await page.locator('[data-terceras]').count()) === 0)
  await cerrar()
  await toca('[data-plantilla="I ♭VI I III"]')
  comprobar(r, 'la primera plantilla', (await acordes()) === 'C Ab C E', await acordes())
  await toca('[data-plantilla="I III ♭VI I"]')
  comprobar(r, 'la segunda plantilla', (await acordes()) === 'C E Ab C', await acordes())
  await page.locator('[data-plantillas]').scrollIntoViewIfNeeded()
  await foto('plantillas')
  await nodo('G')
  await toca('[data-llevar]')
  comprobar(r, '«Llevar a…» la muda', (await acordes()) === 'G B Eb G', await acordes())
  await toca('[data-plantilla="I V vi IV"]')
  await toca('[data-septimas]')
  await toca(`[data-compas="${compas[1]}"]`)
  comprobar(r, 'con «Séptimas», desde su tríada', (await de()) === 'G', await de())
  await toca('[data-tercera="B"]')
  await cerrar()
  comprobar(r, 'con «Séptimas» se queda como tríada', (await acordes()).split(' ')[1] === 'B', await acordes())
  comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)

  await entrar(['3.5', '9.4'], 'piano')
  await page.locator('button', { hasText: 'Acorde' }).first().click()
  await espera(500)
  comprobar(r, 'en el Piano libre no sale', (await page.locator('[data-hoja-acorde]').count()) === 1 && (await page.locator('[data-terceras]').count()) === 0)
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
