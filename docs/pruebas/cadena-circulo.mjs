// Prueba «Cadena» en la barra de acordes del Círculo (#/circulo; segunda entrega de la A5.2), en node y a 375 px en claro y oscuro:
//  - node: en las 24 tonalidades, las fichas hacia cada acorde contra Tonal, cuántas caben, las que se tapan y los compases cambiados a mano;
//  - no sale sin la A5.2; poner, cambiar y quitar, la capa que regresa, la melodía, «Séptimas», «Empujón», «Voces», «Toque», «Final», «Contestar», «Escenas», «Llevar a…» y vaciar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/cadena-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
import { Chord, Note } from 'tonal'
import { caben, conCadenas, fichasA } from '../../src/theory/cadenaCirculo.js'
import { esEmpujonDe } from '../../src/theory/empujonCirculo.js'
import { contestar } from '../../src/theory/melodiaCirculo.js'
import { acordesDeTonalidad, normalizarCifrado, vestir } from '../../src/theory/progresion.js'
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
    for (const a of l.flatMap((x) => [x, vestir(x, t)])) {
      const ch = Chord.get(a)
      if (/dim|b5/.test(a)) {
        if (fichasA(a, 1, t)) malos.push(`${a} no es casa`)
        continue
      }
      for (const n of [1, 2, 3]) {
        const f = fichasA(a, n, t)
        const todos = [...f, a]
        if (f.length !== 2 * n) malos.push(`${a} ${n}: largo`)
        // Una quinta abajo cada vez, y cada ficha menor séptima + dominante.
        todos.slice(1).forEach((x, k) => (Note.chroma(Chord.get(todos[k]).tonic) + 5) % 12 !== Note.chroma(Chord.get(x).tonic) && malos.push(`${todos.join(' ')}: ${todos[k]}`))
        f.forEach((x, k) => {
          const tipo = k % 2 ? 'dominant seventh' : k === f.length - 2 && ch.intervals.includes('3m') ? 'half-diminished' : 'minor seventh'
          if (Chord.get(x).type !== tipo || normalizarCifrado(x) !== x || /##|bb(?!5)/.test(x)) malos.push(`${todos.join(' ')}: ${x}`)
          if (k % 2 && !/b5/.test(todos[k + 1]) && !esEmpujonDe(x, todos[k + 1])) malos.push(`${x} no es el V7 de ${todos[k + 1]}`)
        })
      }
    }
  }
  comprobar(r, 'las 24 tonalidades', !malos.length, `${malos.length}: ${malos.slice(0, 5).join(' | ')}`)
  const C = { tonica: 'C', mayor: 'C', menor: false, notas: [...'CDEFGAB'] }
  comprobar(r, 'tres hacia Am', fichasA('Am', 3, C).join(' ') === 'D#m7 G#7 C#m7 F#7 Bm7b5 E7', fichasA('Am', 3, C).join(' '))
  comprobar(r, 'nada de E♯ ni de C♭ fuera de su escala', !/E#|B#|Cb|Fb/.test(fichasA('B', 3, { notas: [] }).join()) && fichasA('D#m', 1, { notas: ['E#'] })[0] === 'E#m7b5')
  comprobar(r, 'cuántas caben', [0, 1, 2, 3, 4, 6, 7, 15].map(caben).join() === '0,0,1,1,2,3,3,3')
  const b = (acordes, cadenas, x = {}) => {
    const { acordes: l, de } = conCadenas(acordes, cadenas, { n: acordes.length, t: C, ...x })
    return `${l.map((a) => a || '-').join(' ')} / ${Object.entries(de).map((e) => e.join('>')).join(' ')}`
  }
  const loop = ['C', 'Am', 'F', 'G']
  comprobar(r, 'llena los de antes', b(loop, { 3: 1 }) === 'C Am7 D7 G / 1>3 2>3', b(loop, { 3: 1 }))
  comprobar(r, 'sin nada puesto, igual', b(loop, {}) === 'C Am F G / ' && b(loop, { 3: 0 }) === 'C Am F G / ')
  comprobar(r, 'una tapa a otra y la otra espera', b(['', '', 'C', '', 'F'], { 2: 1, 4: 2 }) === 'Am7 D7 Gm7 C7 F / 0>4 1>4 2>4 3>4')
  comprobar(r, 'dos seguidas conviven', b(['', '', 'Dm', '', '', 'C'], { 2: 1, 5: 1 }) === 'Em7b5 A7 Dm Dm7 G7 C / 0>2 1>2 3>5 4>5')
  comprobar(r, 'el que se cambió a mano se queda', b(loop, { 3: 1 }, { sueltos: { 2: true } }) === 'C Am7 F G / 1>3 2>3')
  comprobar(r, 'lo que no se ve no cuenta; un silencio o un ° tampoco', b(loop, { 3: 1 }, { n: 2 }) === 'C Am F G / ' && b(['C', 'C', ''], { 2: 1 }) === 'C C - / ' && b(['C', 'C', 'Bdim'], { 2: 1 }) === 'C C Bdim / ')
  comprobar(r, 'con «Final», lleva a lo que suena', b(loop, { 3: 1 }, { ultimo: 'Fm' }).startsWith('C Gm7b5 C7'))
  // «Contestar» mira lo que se oye: el último compás lleno por una cadena no está vacío.
  const mel = Array.from({ length: 64 }, (_, k) => (k < 16 && k % 2 === 0 ? 4 : null))
  const doce = (l) => [...l, ...Array(16).fill('')].slice(0, 16)
  const raros = doce(['C', '', '', '', '', '', '', '', 'F'])
  const x = conCadenas(raros, { 8: 2 }, { n: 16, t: C }).acordes
  comprobar(r, '«Contestar» no copia encima de una cadena', contestar({ melodia: mel, acordes: raros, n: 16, suenan: x }, C).acordes === raros && contestar({ melodia: mel, acordes: raros, n: 16 }, C).acordes !== raros)
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/cadena-circulo-${n}-${tema}.png` })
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
  const barra = () => page.$$eval('[data-compas]', (l) => l.map((e) => (e.dataset.acorde ?? '-') + (e.dataset.cadena === undefined ? '' : '*')).join(' '))
  const linea = () => page.$$eval('[data-progresion] [data-romano]', (l) => l.map((e) => e.dataset.romano).slice(0, 8).join(' '))
  const toca = async (s) => (await page.locator(s).first().click(), await espera(350))
  const nodo = async (n) => (await page.locator(`[data-nodo="${n}"]`).dispatchEvent('pointerdown'), await espera(600))
  const movidas = () => page.$$eval('[data-baja], [data-alta]', (l) => l.map((e) => `${e.dataset.punto}:${e.dataset.baja ?? e.dataset.alta}`).join(' '))
  const cerrar = async () => (await page.keyboard.press('Escape'), await espera(500))
  const suena = async () => (await page.getAttribute('[data-barra-play]', 'aria-pressed')) === 'true'

  const opcion = (k) => toca(`[data-cadena-opcion="${k}"]`)
  const abre = (i) => toca(`[data-compas="${i}"]`)

  await entrar(['3.5', '9.1'])
  await toca('[data-plantilla="I vi IV V"]')
  await abre(3)
  comprobar(r, 'sin la A5.2 no sale', (await page.locator('[data-hoja-acorde]').count()) === 1 && (await page.locator('[data-cadenas]').count()) === 0)
  await cerrar()

  await entrar(['3.5', '6.1', '6.2', '6.4', '7.1', '7.2', '7.3', '7.4', '7.5', '8.3', '8.4', '8.5', '9.1', '9.2'])
  await toca('[data-plantilla="I vi IV V"]')
  await abre(2)
  comprobar(r, 'en el compás 2 no cabe', (await page.locator('[data-cadenas]').count()) === 0)
  await cerrar()
  await abre(6)
  comprobar(r, 'en el 6 caben dos', (await page.$$eval('[data-cadena-opcion]', (l) => l.map((e) => (e.disabled ? '-' : e.textContent)).join(' '))) === 'No 1Bø7 → 2C♯m7 → -' , await page.$$eval('[data-cadena-opcion]', (l) => l.map((e) => (e.disabled ? '-' : e.textContent)).join(' ')))
  await opcion(2)
  comprobar(r, 'dos fichas: se escriben y suena', (await barra()) === 'C C#m7* F#7* Bm7b5* E7* Am F G' && (await suena()), await barra())
  await page.locator('[data-cadenas]').scrollIntoViewIfNeeded()
  await foto('hoja')
  await cerrar()
  comprobar(r, 'los V7 dicen de quién son', (await linea()) === 'I ♯i7 V7/vii viiø7 V7/vi vi IV V', await linea())
  await page.locator('[data-barra-play]').evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 90))
  await foto('dos')
  comprobar(r, 'nada se corta', await page.$$eval('[data-compas] .font-titulo', (l) => l.every((e) => e.scrollWidth <= e.clientWidth + 1)))
  // Desde un compás de la cadena se maneja la misma; el que se cambia a mano se queda.
  await abre(4)
  comprobar(r, 'dentro de la cadena, la misma', (await page.getAttribute('[data-cadenas]', 'data-cadenas')) === '6' && (await page.getAttribute('[data-cadena-opcion="2"]', 'aria-pressed')) === 'true')
  await toca('[data-diatonico="Dm"]')
  await cerrar()
  comprobar(r, 'cambiado a mano', (await barra()) === 'C C#m7* F#7* Dm E7* Am F G', await barra())
  await abre(6)
  await opcion(0)
  await cerrar()
  comprobar(r, 'al quitarla regresa lo escrito', (await barra()) === 'C Am F Dm C Am F G', await barra())
  await abre(6)
  await opcion(1)
  await cerrar()
  comprobar(r, 'y al ponerla lo cubre', (await barra()) === 'C Am F Bm7b5* E7* Am F G', await barra())
  // Cambia la llegada
  await abre(6)
  await toca('[data-tipo="mayor"]')
  await cerrar()
  comprobar(r, 'cambia la llegada, cambia la cadena', (await barra()) === 'C Am F Bm7* E7* A F G', await barra())
  await abre(6)
  await toca('[data-diatonico="Dm"]')
  await opcion(2)
  await cerrar()
  // Séptimas, novenas y empujón
  await toca('[data-septimas]')
  comprobar(r, 'con «Séptimas»', (await barra()) === 'Cmaj7 F#m7* B7* Em7b5* A7* Dm Fmaj7 G7' || (await barra()) === 'Cmaj7 F#m7* B7* Em7b5* A7* Dm7 Fmaj7 G7', await barra())
  await toca('[data-septimas]')
  await toca('[data-septimas]')
  await toca('[data-empujon-capa]')
  comprobar(r, '«Empujón» no se ofrece al que ya lo es', (await page.$$eval('[data-compas]', (l) => l.map((e) => (e.dataset.puede === 'true' ? 1 : 0)).join(''))) === '11010110' || (await page.$$eval('[data-compas]', (l) => l.map((e) => (e.dataset.puede === 'true' ? 1 : 0)).join(''))) === '11010111', await page.$$eval('[data-compas]', (l) => l.map((e) => (e.dataset.puede === 'true' ? 1 : 0)).join('')))
  await toca('[data-empujon-capa]')
  // Melodía: la que choca se mueve sola en los compases de la cadena
  await toca('[data-melodia]')
  await page.locator('[data-area-linea]').evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 140))
  await espera(200)
  const clic = async (i, g) => {
    const c = await page.locator('[data-area-linea]').boundingBox()
    await page.mouse.click(c.x + ((34 + (i + 0.5) * (302 / 16)) * c.width) / 340, c.y + ((205 - (g * 192) / 9) * c.height) / 218)
    await espera(120)
  }
  for (const [i, g] of [[0, 7], [4, 7], [8, 8], [12, 6]]) await clic(i, g)
  comprobar(r, 'la melodía se acomoda a la cadena', (await movidas()) === '4:Do♯ 8:Re♯ 12:Si♭', await movidas())
  await foto('melodia')
  await toca('[data-contestar]')
  comprobar(r, '«Contestar» deja la cadena', (await barra()).startsWith('C F#m7* B7* Em7b5* A7* Dm F G'), await barra())
  await toca('[data-contestar]')
  await toca('[data-melodia]')
  // Voces y toque
  await toca('[data-toque]')
  await toca('[data-voces]')
  await espera(900)
  comprobar(r, 'con «Toque» y «Voces» sigue sonando', (await suena()) && (await barra()) === 'C F#m7* B7* Em7b5* A7* Dm F G', await barra())
  await foto('voces')
  await toca('[data-voces]')
  for (let k = 0; k < 3; k++) await toca('[data-toque]')
  // Cuatro compases: la llegada ya no se ve
  await toca('[data-compases="4"]')
  await espera(700)
  comprobar(r, 'si la llegada no se ve, no hay cadena', (await barra()) === 'C Am F Dm', await barra())
  await toca('[data-compases="8"]')
  // Final
  await abre(8)
  await opcion(1)
  await cerrar()
  comprobar(r, 'otra, hacia el último, tapa a la primera', (await barra()) === 'C Am F Dm C Am7* D7* G', await barra())
  await toca('[data-final]')
  const conFin = await barra()
  const va = await page.getAttribute('[data-compas="8"]', 'data-acorde')
  const esperado = fichasA(va.split('+')[0], 1)?.map((x) => `${x}*`).join(' ')
  comprobar(r, 'con «Final», lleva a lo que suena', !!esperado && conFin.includes(esperado), conFin)
  for (let k = 0; k < 3; k++) await toca('[data-final]')
  await abre(8)
  await opcion(0)
  await cerrar()
  comprobar(r, 'al quitarla vuelve la primera', (await barra()) === 'C F#m7* B7* Em7b5* A7* Dm F G', await barra())
  // Escenas y «Llevar a…»
  if (await suena()) await toca('[data-barra-play]')
  await toca('[data-escena="2"]')
  await abre(6)
  await opcion(0)
  await cerrar()
  const dos = await barra()
  if (await suena()) await toca('[data-barra-play]')
  await toca('[data-escena="1"]')
  comprobar(r, 'cada escena con la suya', dos === 'C Am F Dm C Dm F G' && (await barra()) === 'C F#m7* B7* Em7b5* A7* Dm F G', `${dos} | ${await barra()}`)
  await page.evaluate(() => scrollTo(0, 0))
  await nodo('E')
  await toca('[data-llevar]')
  comprobar(r, '«Llevar a…» la muda', (await barra()) === 'E A#m7* D#7* G#m7b5* C#7* F#m A B', await barra())
  await nodo('C')
  await toca('[data-llevar]')
  await toca('[data-vaciar-todo]')
  comprobar(r, 'vaciar: todo fuera', (await barra()) === '- - - - - - - -', await barra())
  // Con la barra vacía: solo una llegada
  await abre(8)
  await toca('[data-diatonico="C"]')
  await opcion(3)
  await cerrar()
  comprobar(r, 'tres fichas hasta Do', (await barra()) === '- F#m7* B7* Em7* A7* Dm7* G7* C' || (await barra()) === '- Em7* A7* Dm7* G7* C', await barra())
  await foto('tres')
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
