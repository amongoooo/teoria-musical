// Prueba «Empujón» en la barra de acordes del Círculo (#/circulo; segunda entrega de la A5.1), en node y a 375 px en claro y oscuro:
//  - node: en las 24 tonalidades, el V7 de cada acorde contra Tonal, su número, a quién no se le ofrece y qué nota de la melodía se mueve;
//  - no sale sin la A5.1; poner y quitar, la capa que regresa, el que sigue cambia, la melodía, «Séptimas», «Espera», «Toque», «Voces», «Final», «Tocar encima», «Llevar a…», la hoja y vaciar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/empujon-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
import { Chord, Note } from 'tonal'
import { conEmpujon, empujaA, empujonEn, esEmpujonDe, numeroEmpujon } from '../../src/theory/empujonCirculo.js'
import { notaDe } from '../../src/theory/melodiaCirculo.js'
import { midi } from '../../src/theory/notas.js'
import { acordesDeTonalidad, conNovena, mostrarCifrado, notasDeCifrado, vestir } from '../../src/theory/progresion.js'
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
const MAYORES = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']
const MENORES = ['A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'Bb', 'F', 'C', 'G', 'D']

function datos() {
  const r = (resultados.datos = {})
  const malos = []
  for (const t of MAYORES.flatMap((m, i) => [{ tonica: m, mayor: m, menor: false }, { tonica: MENORES[i], mayor: m, menor: true }])) {
    const l = acordesDeTonalidad(t)
    const donde = `${t.tonica}${t.menor ? 'm' : ''}`
    for (const a of l) {
      for (const x of [a, vestir(a, t), conNovena(a, t)]) {
        const v = empujaA(x)
        if (/dim|b5/.test(x) ? v !== null : !v || (Note.chroma(Chord.get(v).tonic) + 5) % 12 !== Note.chroma(Chord.get(x).tonic) || Chord.get(v).type !== 'dominant seventh' || !notasDeCifrado(v) || /##|bb/.test(v)) malos.push(`${donde} ${x}: ${v}`)
      }
      const v = empujaA(a)
      if (!v) continue
      const num = numeroEmpujon(v, a, t)
      if (!/^V7(\/[♭♯]?[ivIV]+)?$/.test(num.romano) || (a === l[0]) !== (num.romano === 'V7')) malos.push(`${donde} ${a}: ${num.romano}`)
      // La melodía: medio tono justo a una nota del V7, y solo si no estaba ya en él.
      const suyas = Chord.get(v).notes.map(Note.chroma)
      for (let g = 0; g < 10; g++) {
        const de = notaDe(t.mayor, g)
        const x = conEmpujon(de, v)
        const d = midi(x.nota) - midi(de)
        if (d !== (x.sube ? 1 : x.baja ? -1 : 0) || (d && (!suyas.includes(Note.chroma(x.nota)) || suyas.includes(Note.chroma(de))))) malos.push(`${donde} ${v} ${de} → ${x.nota}`)
      }
      // Ninguna nota nueva del V7 se queda chocando con la misma letra de la escala.
      const mueve = Array.from({ length: 7 }, (_, g) => conEmpujon(notaDe(t.mayor, g), v)).filter((x) => x.sube || x.baja).length
      const nuevas = suyas.filter((c) => !Array.from({ length: 7 }, (_, g) => Note.chroma(notaDe(t.mayor, g))).includes(c)).length
      if (mueve !== nuevas) malos.push(`${donde} ${v}: mueve ${mueve} de ${nuevas}`)
    }
  }
  comprobar(r, 'las 24 tonalidades', !malos.length, `${malos.length}: ${malos.slice(0, 5).join(' | ')}`)
  comprobar(r, 'en Do: uno por uno', ['C', 'Dm', 'Em', 'F', 'G', 'Am'].map(empujaA).join() === 'G7,A7,B7,C7,D7,E7')
  const C = { tonica: 'C', mayor: 'C', menor: false }
  comprobar(r, 'números: en diagonal, menos hacia la casa', numeroEmpujon('A7', 'Dm7', C).romano === 'V7/ii' && numeroEmpujon('G7', 'C', C).romano === 'V7' && numeroEmpujon('G7', 'C', C).dentro && !numeroEmpujon('A7', 'Dm', C).dentro && numeroEmpujon('Eb7', 'Ab', C).romano === 'V7/♭VI')
  comprobar(r, 'no se ofrece a un silencio, a un disminuido, ni desde un silencio', empujonEn(['C', '', 'Bdim', 'C'], 0, 4) === null && empujonEn(['C', '', 'Bdim', 'C'], 1, 4) === null && empujonEn(['C', 'C', 'Bdim', 'C'], 1, 4) === null)
  comprobar(r, 'el último empuja al primero', empujonEn(['Am', 'F', 'C', 'G', 'Dm'], 3, 4) === 'E7')
  comprobar(r, 'el que ya empuja, no lleva otro', empujonEn(['G7', 'C'], 0, 2) === null && empujonEn(['G9', 'C'], 0, 2) === null && empujonEn(['G', 'C'], 0, 2) === 'G7')
  comprobar(r, 'cuál es el V7 de quién', esEmpujonDe('A7', 'Dm') && esEmpujonDe('A7/C#', 'Dm7') && !esEmpujonDe('A', 'Dm') && !esEmpujonDe('Am7', 'Dm') && !esEmpujonDe('A7', 'G') && !esEmpujonDe('A7', '') && !esEmpujonDe('', 'Dm'))
  comprobar(r, 'con otro bajo también', empujaA('C/E') === 'G7' && empujaA('Dm/F') === 'A7' && mostrarCifrado(empujaA('Eb')) === 'B♭7')
  comprobar(r, 'Do sube en A7 y Si baja en C7', conEmpujon('C5', 'A7').nota === 'C#5' && conEmpujon('B4', 'C7').nota === 'Bb4' && !conEmpujon('D5', 'A7').sube)
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/empujon-circulo-${n}-${tema}.png` })
  const entrar = async (ids, tonalidad = 'C') => {
    await page.goto(BASE)
    await page.evaluate(([tema, ids, tonalidad]) => {
      localStorage.clear()
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      localStorage.setItem('teoria-musical:circulo:v1', JSON.stringify({ tonalidad }))
      localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: Object.fromEntries(ids.map((x) => [x, { completada: true }])), retos: {} }))
    }, [tema, ids, tonalidad])
    await page.goto(BASE + '#/circulo')
    await page.reload()
    await page.waitForSelector('[data-barra-acordes]')
    await espera(400)
  }
  const barra = () => page.$$eval('[data-compas]', (l) => l.map((e) => (e.dataset.acorde ?? '-') + (e.dataset.empuja ? `>${e.dataset.empuja}` : '')).slice(0, 4).join(' '))
  const linea = () => page.$$eval('[data-progresion] [data-romano]', (l) => l.map((e) => e.dataset.romano).slice(0, 8).join(' '))
  const toca = async (s) => (await page.locator(s).first().click(), await espera(350))
  const nodo = async (n) => (await page.locator(`[data-nodo="${n}"]`).dispatchEvent('pointerdown'), await espera(600))
  const movidas = () => page.$$eval('[data-baja], [data-alta]', (l) => l.map((e) => `${e.dataset.punto}:${e.dataset.baja ?? e.dataset.alta}`).join(' '))
  const cerrar = async () => (await page.keyboard.press('Escape'), await espera(500))
  const suena = async () => (await page.getAttribute('[data-barra-play]', 'aria-pressed')) === 'true'

  await entrar(['3.5', '8.3'])
  comprobar(r, 'sin la A5.1 no sale', (await page.locator('[data-empujon-capa]').count()) === 0)

  await entrar(['3.5', '6.1', '6.2', '6.4', '7.1', '7.3', '7.4', '7.5', '8.3', '8.4', '8.5', '9.1'])
  await toca('[data-compases="4"]')
  await toca('[data-plantilla="I vi IV V"]')
  await toca('[data-empujon-capa]')
  comprobar(r, 'prendido: todos pueden', (await barra()) === 'C Am F G' && (await page.$$eval('[data-puede]', (l) => l.map((e) => e.dataset.puede).join())) === 'true,true,true,true', await barra())
  await page.locator('[data-barra-play]').evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 90))
  await foto('prendido')
  await toca('[data-compas="1"]')
  comprobar(r, 'poner uno: suena y se lee', (await barra()) === 'C>E7 Am F G' && (await suena()) && (await linea()) === 'I V7/vi vi IV V', `${await barra()} ${await linea()}`)
  await toca('[data-compas="2"]')
  await toca('[data-compas="4"]')
  comprobar(r, 'el último, al primero; G7 es de casa', (await barra()) === 'C>E7 Am>C7 F G>G7' && (await linea()) === 'I V7/vi vi V7/IV IV V V7', `${await barra()} ${await linea()}`)
  await foto('tres')
  comprobar(r, 'nada se corta', await page.$$eval('[data-empuja]', (l) => l.every((e) => e.scrollWidth <= e.clientWidth + 1 && [...e.querySelectorAll('.font-titulo')].every((x) => x.getBoundingClientRect().width <= x.parentElement.getBoundingClientRect().width))))
  await toca('[data-compas="4"]')
  comprobar(r, 'tocarlo lo quita', (await barra()) === 'C>E7 Am>C7 F G', await barra())
  await toca('[data-septimas]')
  comprobar(r, 'con «Séptimas»', (await barra()) === 'Cmaj7>E7 Am7>C7 Fmaj7 G7' && (await page.getAttribute('[data-compas="4"]', 'data-puede')) === 'false', await barra())
  await foto('septimas')
  await toca('[data-septimas]')
  // La capa se quita y regresa; si cambia el que sigue, cambia el empujón.
  await toca('[data-empujon-capa]')
  comprobar(r, 'al apagarlo regresa lo que había', (await barra()) === 'C Am F G' && (await linea()) === 'I vi IV V', await barra())
  await toca('[data-compas="3"]')
  await toca('[data-diatonico="Dm"]')
  await cerrar()
  await toca('[data-empujon-capa]')
  comprobar(r, 'cambió el que sigue y cambió el empujón', (await barra()) === 'C>E7 Am>A7 Dm G', await barra())
  // Melodía
  await toca('[data-melodia]')
  await page.locator('[data-area-linea]').evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 140))
  await espera(200)
  const clic = async (i, g) => {
    const c = await page.locator('[data-area-linea]').boundingBox()
    await page.mouse.click(c.x + ((34 + (i + 0.5) * (302 / 16)) * c.width) / 340, c.y + ((205 - (g * 192) / 9) * c.height) / 218)
    await espera(120)
  }
  for (const [i, g] of [[0, 4], [2, 4], [4, 7], [6, 7], [8, 7]]) await clic(i, g)
  comprobar(r, 'la melodía sube sola, solo en esa mitad', (await movidas()) === '2:Sol♯ 6:Do♯', await movidas())
  await foto('melodia')
  await clic(6, 7.5)
  comprobar(r, 'tocarla donde se ve la calla', (await movidas()) === '2:Sol♯', await movidas())
  await clic(6, 7)
  await toca('[data-compas="2"]')
  comprobar(r, 'sin empujón, su nota regresa', (await movidas()) === '2:Sol♯', await movidas())
  await toca('[data-compas="2"]')
  await toca('[data-contestar]')
  comprobar(r, '«Contestar» repite los empujones', (await page.$$eval('[data-compas]', (l) => l.map((e) => e.dataset.empuja ?? '-').join(' '))) === 'E7 A7 - - E7 A7 - -', await barra())
  await toca('[data-contestar]')
  await toca('[data-compases="4"]')
  await toca('[data-melodia]')
  // Espera, toque, voces y tocar encima
  await toca('[data-toque]')
  await espera(600)
  await toca('[data-voces]')
  await espera(900)
  comprobar(r, 'con «Toque» y «Voces» sigue sonando', (await suena()) && (await barra()) === 'C>E7 Am>A7 Dm G', await barra())
  await toca('[data-voces]')
  for (let k = 0; k < 3; k++) await toca('[data-toque]')
  await toca('[data-tocar-encima]')
  const visto = await page.evaluate(
    () =>
      new Promise((listo) => {
        const lista = []
        const t0 = performance.now()
        const mira = () => {
          const x = document.querySelector('[data-encima-acorde]')?.textContent
          if (x && lista.at(-1) !== x) lista.push(x)
          if (performance.now() - t0 > 13000 || (lista.includes('E7') && lista.includes('A7') && lista.includes('Dm'))) return listo(lista.join(' '))
          requestAnimationFrame(mira)
        }
        mira()
      }),
  )
  comprobar(r, '«Tocar encima» sigue al empujón', /C E7 Am/.test(visto + ' ' + visto) || /Am A7 Dm/.test(visto), visto)
  await foto('encima')
  await toca('[data-encima-cerrar]')
  await espera(500)
  // Final: el penúltimo empuja al final, el último no
  await toca('[data-final]')
  comprobar(r, 'con «Final»', (await page.locator('[data-compas="4"][data-empuja]').count()) === 0 && (await barra()).startsWith('C>E7 Am>A7 Dm'), await barra())
  for (let k = 0; k < 3; k++) await toca('[data-final]')
  // Otra escena lleva los suyos
  await page.locator('[data-barra-play]').click()
  if (await suena()) await page.locator('[data-barra-play]').click()
  await toca('[data-escena="2"]')
  await toca('[data-compas="1"]')
  const dos = await barra()
  await page.locator('[data-barra-play]').click()
  await espera(300)
  await toca('[data-escena="1"]')
  comprobar(r, 'cada escena con los suyos', dos === 'C Am>A7 Dm G' && (await barra()) === 'C>E7 Am>A7 Dm G', `${dos} | ${await barra()}`)
  await page.evaluate(() => scrollTo(0, 0))
  await nodo('E')
  await toca('[data-llevar]')
  comprobar(r, '«Llevar a…» los muda', (await barra()) === 'E>G#7 C#m>C#7 F#m B', await barra())
  await nodo('C')
  await toca('[data-llevar]')
  // La hoja
  await toca('[data-empujon-capa]')
  await toca('[data-compas="2"]')
  await page.locator('[data-escribir]').fill('A7')
  await espera(300)
  comprobar(r, 'la hoja dice de quién es', (await page.textContent('[data-es-empujon]').catch(() => '')).trim() === 'El V7 de Dm')
  await foto('hoja')
  await page.locator('[data-escribir]').fill('E7')
  await espera(200)
  comprobar(r, 'y si no lleva a ese, no', (await page.locator('[data-es-empujon]').count()) === 0)
  await cerrar()
  await toca('[data-vaciar-todo]')
  comprobar(r, 'vaciar: todo fuera', (await barra()) === '- - - -' && (await page.getAttribute('[data-empujon-capa]', 'aria-pressed')) === 'false')
  comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)
  comprobar(r, 'sin errores', !errores.length, errores.slice(0, 3).join(' | '))
  await browser.close()
}

const solo = process.env.SOLO?.split(',') ?? ['datos', 'claro', 'oscuro']
if (solo.includes('datos')) datos()
await Promise.all(['claro', 'oscuro'].filter((x) => solo.includes(x)).map((x) => pantallas(x).catch((e) => { resultados[x].error = String(e).slice(0, 400); fallos++ })))
for (const [k, r] of Object.entries(resultados)) {
  const malas = Object.entries(r).filter(([, v]) => v !== 'ok')
  console.log(`${k}: ${Object.keys(r).length - malas.length}/${Object.keys(r).length}`, malas.length ? malas : 'todo bien')
}
process.exit(fallos ? 1 : 0)
