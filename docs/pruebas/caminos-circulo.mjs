// Prueba los tres caminos de «Empujón» en la barra de acordes del Círculo (#/circulo; segunda entrega de la A5.3), en node y a 375 px en claro y oscuro:
//  - node: en las 24 tonalidades, desde arriba y desde abajo contra Tonal, el bajo a medio tono, sus números y la melodía que se mueve;
//  - sin la A5.3, un toque pone y otro quita; con ella, V7 → desde arriba → desde abajo → nada; con las demás capas, «Llevar a…» y vaciar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/caminos-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
import { Chord, Note } from 'tonal'
import { bajoJunto, caminoEn, conEmpujon, empujaA, llegaPor, numeroEmpujon, siguienteCamino } from '../../src/theory/empujonCirculo.js'
import { notaDe } from '../../src/theory/melodiaCirculo.js'
import { midi } from '../../src/theory/notas.js'
import { acordesDeTonalidad, conNovena, notasDeCifrado, sonarCifrado, vestir } from '../../src/theory/progresion.js'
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
    for (const a of l)
      for (const x of [a, vestir(a, t), conNovena(a, t)])
        for (const [por, d, tipo] of [['arriba', 1, 'dominant seventh'], ['abajo', -1, 'diminished seventh']]) {
          const v = llegaPor(x, por)
          if (/dim|b5/.test(x)) {
            if (v !== null) malos.push(`${donde} ${x}: ${v}`)
            continue
          }
          const c = v && Chord.get(v)
          if (!v || c.type !== tipo || (Note.chroma(c.tonic) - Note.chroma(Chord.get(x).tonic) + 24) % 12 !== (d + 12) % 12 || !notasDeCifrado(v) || /##|bb|[EB]#|[CF]b/.test(v)) malos.push(`${donde} ${x}: ${v}`)
          const b = midi(bajoJunto(sonarCifrado(v), x).bajo) - midi(sonarCifrado(x).bajo)
          if (b !== d) malos.push(`${donde} ${v} → ${x}: el bajo se mueve ${b}`)
          if (por === 'arriba') {
            // El doble lleva la 3.ª y la 7.ª del V7
            const dos = [4, 10].map((s) => (Note.chroma(Chord.get(empujaA(x)).tonic) + s) % 12)
            if (!dos.every((p) => c.notes.map(Note.chroma).includes(p))) malos.push(`${donde} ${v}: no es el doble`)
          }
          const num = numeroEmpujon(v, a, t, por)
          if (!/^(subV7|vii°7)(\/[♭♯]?[ivIV]+)?$/.test(num.romano) || (a === l[0]) !== !num.romano.includes('/')) malos.push(`${donde} ${a}: ${num.romano}`)
          for (let g = 0; g < 10; g++) {
            const de = notaDe(t.mayor, g)
            const y = conEmpujon(de, v)
            const m = midi(y.nota) - midi(de)
            if (m !== (y.sube ? 1 : y.baja ? -1 : 0) || (m && !c.notes.map(Note.chroma).includes(Note.chroma(y.nota)))) malos.push(`${donde} ${v} ${de} → ${y.nota}`)
          }
        }
  }
  comprobar(r, 'las 24 tonalidades', !malos.length, `${malos.length}: ${malos.slice(0, 5).join(' | ')}`)
  comprobar(r, 'en Do, desde arriba', ['C', 'Dm', 'Em', 'F', 'G', 'Am'].map((x) => llegaPor(x, 'arriba')).join() === 'Db7,Eb7,F7,Gb7,Ab7,Bb7')
  comprobar(r, 'en Do, desde abajo', ['C', 'Dm', 'Em', 'F', 'G', 'Am'].map((x) => llegaPor(x, 'abajo')).join() === 'Bdim7,C#dim7,D#dim7,Edim7,F#dim7,G#dim7')
  comprobar(r, 'desde un silencio o hacia él, no; y el que ya es ese, tampoco', caminoEn(['', 'C'], 0, 2, 'arriba') === null && caminoEn(['C', ''], 0, 2, 'abajo') === null && caminoEn(['Db7', 'C'], 0, 2, 'arriba') === null && caminoEn(['G7', 'C'], 0, 2, 'arriba') === 'Db7' && caminoEn(['G7', 'C'], 0, 2, 'v7') === null)
  const vuelta = (hay) => { const l = []; let x = null; do { x = siguienteCamino(x, hay); l.push(x) } while (x); return l.join() }
  comprobar(r, 'el orden de los toques', vuelta(() => true) === 'v7,arriba,abajo,' && vuelta((p) => p !== 'v7') === 'arriba,abajo,' && vuelta((p) => p === 'v7') === 'v7,')
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/caminos-circulo-${n}-${tema}.png` })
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
  const cerrar = async () => (await page.keyboard.press('Escape'), await espera(500))
  const suena = async () => (await page.getAttribute('[data-barra-play]', 'aria-pressed')) === 'true'

  const TODAS = ['3.5', '6.1', '6.2', '6.4', '7.1', '7.3', '7.4', '7.5', '8.3', '8.4', '8.5', '9.1', '9.2']
  const empezar = async (ids) => {
    await entrar(ids)
    await toca('[data-compases="4"]')
    await toca('[data-plantilla="I vi IV V"]')
    await toca('[data-empujon-capa]')
  }
  await empezar(TODAS)
  await toca('[data-compas="1"]')
  await toca('[data-compas="1"]')
  comprobar(r, 'sin la A5.3: pone y quita', (await barra()) === 'C Am F G', await barra())

  await empezar([...TODAS, '9.3'])
  const ve = []
  for (let k = 0; k < 4; k++) {
    await toca('[data-compas="1"]')
    ve.push(`${(await barra()).split(' ')[0]} ${(await linea()).split(' ')[1]}`)
  }
  comprobar(r, 'cuatro toques: V7, desde arriba, desde abajo y nada', ve.join(' · ') === 'C>E7 V7/vi · C>Bb7 subV7/vi · C>G#dim7 vii°7/vi · C vi', ve.join(' · '))
  comprobar(r, 'y suena', await suena())
  await toca('[data-compas="1"]')
  await toca('[data-compas="1"]')
  for (let k = 0; k < 3; k++) await toca('[data-compas="2"]')
  await toca('[data-compas="3"]')
  for (let k = 0; k < 2; k++) await toca('[data-compas="4"]')
  comprobar(r, 'cada uno con su camino', (await barra()) === 'C>Bb7 Am>Edim7 F>D7 G>Db7', await barra())
  await page.locator('[data-barra-play]').evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 90))
  await foto('tres')
  comprobar(r, 'nada se corta', await page.$$eval('[data-empuja]', (l) => l.every((e) => e.scrollWidth <= e.clientWidth + 1 && [...e.querySelectorAll('.font-titulo')].every((x) => x.scrollWidth <= x.parentElement.clientWidth + 1))))
  await toca('[data-septimas]')
  comprobar(r, 'con «Séptimas», G7 también cambia por su doble', (await barra()) === 'Cmaj7>Bb7 Am7>Edim7 Fmaj7>D7 G7>Db7', await barra())
  await foto('septimas')
  await toca('[data-septimas]')
  // Melodía, toque, voces
  await toca('[data-toque]')
  await toca('[data-voces]')
  await espera(900)
  comprobar(r, 'con «Toque» y «Voces» sigue sonando', (await suena()) && (await barra()) === 'C>Bb7 Am>Edim7 F>D7 G>Db7', await barra())
  await toca('[data-voces]')
  for (let k = 0; k < 3; k++) await toca('[data-toque]')
  await toca('[data-empujon-capa]')
  comprobar(r, 'al apagarlo regresa lo que había', (await barra()) === 'C Am F G', await barra())
  await toca('[data-compas="3"]')
  await toca('[data-diatonico="Dm"]')
  await cerrar()
  await toca('[data-empujon-capa]')
  comprobar(r, 'si cambia el que sigue, llega por el mismo camino', (await barra()) === 'C>Bb7 Am>C#dim7 Dm>D7 G>Db7', await barra())
  // Otra escena, llevar, final
  await page.locator('[data-barra-play]').click()
  if (await suena()) await page.locator('[data-barra-play]').click()
  await toca('[data-escena="2"]')
  await toca('[data-compas="1"]')
  const dos = await barra()
  if (await suena()) await page.locator('[data-barra-play]').click()
  await espera(300)
  await toca('[data-escena="1"]')
  comprobar(r, 'cada escena con los suyos', dos.startsWith('C>G#dim7') && (await barra()).startsWith('C>Bb7'), `${dos} | ${await barra()}`)
  await toca('[data-final]')
  comprobar(r, 'con «Final», el último no lleva', (await page.locator('[data-compas="4"][data-empuja]').count()) === 0 && (await barra()).startsWith('C>Bb7 Am>C#dim7'), await barra())
  for (let k = 0; k < 3; k++) await toca('[data-final]')
  await page.evaluate(() => scrollTo(0, 0))
  await nodo('E')
  await toca('[data-llevar]')
  comprobar(r, '«Llevar a…» los muda', (await barra()).startsWith('E>D7 C#m>E#dim7') || (await barra()).startsWith('E>D7 C#m>Fdim7'), await barra())
  await toca('[data-vaciar-todo]')
  comprobar(r, 'vaciar: todo fuera', (await barra()) === '- - - -')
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
