// Prueba los vaivenes de los modos en la barra de acordes del Círculo (A4.2, segunda entrega; https://claude.ai/artifact/5Lof34vFV2nFxzGr2b7u8e):
//  - node (`datos`): los cuatro modos en las 12 casas contra Tonal, sus dos acordes (el segundo lleva la nota del color), números, séptimas y novenas dentro, y la melodía que conserva su lugar;
//  - a 375 px en claro y oscuro: cuándo salen, la hoja, la fila en oro, «Tocar encima», «Llevar a…», «Séptimas», «Modos», otra plantilla y vaciar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/vaiven-circulo.mjs [carpeta-de-capturas]   (SOLO=datos,claro,oscuro)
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

async function datos() {
  const r = (resultados.datos = {})
  const { Chord, Note, Scale } = await import('tonal')
  const { COLORES } = await import('../../src/theory/colorModos.js')
  const { CIRCULO } = await import('../../src/theory/escalas.js')
  const { acordesDeTonalidad, conNovena, romanoEn, vestir } = await import('../../src/theory/progresion.js')
  const { VAIVENES, acordesVaiven, casaEn, enCasaDe, mudarMelodia } = await import('../../src/theory/vaivenCirculo.js')
  const { contestar, filasDe, notaDe, sinMelodia } = await import('../../src/theory/melodiaCirculo.js')
  const cr = (l) => l.map(Note.chroma)
  for (const id of VAIVENES) {
    const mal = CIRCULO.filter((t) => {
      const m = enCasaDe(t, id)
      const suyas = cr(Scale.get(`${t} ${COLORES[id].tonal}`).notes)
      const color = suyas[COLORES[id].g]
      const [a, b] = acordesVaiven(m)
      const fila = filasDe(m)
      const nombres = Array.from({ length: 10 }, (_, g) => g).filter((g) => fila(g).color).map((g) => Note.chroma(notaDe(m.mayor, g)))
      return !(
        cr(m.notas).join() === suyas.join() &&
        Note.chroma(Chord.get(a).tonic) === Note.chroma(t) &&
        !cr(Chord.get(a).notes).includes(color) &&
        cr(Chord.get(b).notes).includes(color) &&
        nombres.length && nombres.every((c) => c === color) &&
        Note.chroma(notaDe(m.mayor, m.casa)) === Note.chroma(t) &&
        acordesDeTonalidad(m).every((x) => [x, vestir(x, m), conNovena(x, m)].every((y) => romanoEn(y, m)?.dentro && romanoEn(y, m).funcion === null)) &&
        !/##|bb/.test(m.notas.join(' '))
      )
    })
    comprobar(r, `${id}: en las 12 casas`, !mal.length, mal.join())
  }
  const D = enCasaDe('C', 'dorico')
  comprobar(r, 'séptimas de Do dórico: Cm7 y F7', acordesVaiven(D).map((x) => vestir(x, D)).join() === 'Cm7,F7' && conNovena('F', D) === 'F9')
  comprobar(r, 'fuera del modo, en oro', romanoEn('Fm', D).dentro === false && romanoEn('G', D).dentro === false && romanoEn('G', { tonica: 'C', menor: true }).dentro)
  comprobar(r, 'una tonalidad de siempre no cambia', romanoEn('F', { tonica: 'C', menor: false }).funcion === 'S' && acordesDeTonalidad({ tonica: 'A', menor: true }).join() === 'Am,Bdim,C,Dm,Em,F,G')
  const l = [0, 2, 4, 5, null, 4, 9, 0]
  const casas = [0, 5, ...VAIVENES.map((id) => casaEn(enCasaDe('C', id)))]
  comprobar(r, 'la melodía conserva su lugar desde la casa y no se sale', casas.every((a) => casas.every((b) => mudarMelodia(l, a, b).every((g, i) => (l[i] === null ? g === null : g >= 0 && g <= 9 && (g - b - (l[i] - a)) % 7 === 0)))))
  const c = contestar({ melodia: [1, 2, 4, 3, ...sinMelodia()].slice(0, 64), acordes: ['Cm', 'F', 'Cm', 'F', ...Array(12).fill('')], n: 4 }, D)
  comprobar(r, 'Contestar cierra en la casa del modo', c.melodia[19] % 7 === D.casa, String(c.melodia[19]))
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/vaiven-circulo-${n}-${tema}.png` })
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
  const acordes = () => page.$$eval('[data-compas]', (l) => l.map((e) => e.dataset.acorde ?? '-').slice(0, 4).join(' '))
  const numeros = () => page.$$eval('[data-compas]', (l) => l.slice(0, 4).map((e) => e.querySelector('[data-romano]')?.dataset.romano).join(' '))
  const fuera = () => page.locator('[data-funcion="fuera"]').count()
  const toca = async (s) => (await page.locator(s).click(), await espera(350))
  const nodo = async (n) => (await page.locator(`[data-nodo="${n}"]`).dispatchEvent('pointerdown'), await espera(600))
  const filas = () => page.$$eval('[data-area-linea] text', (l) => l.map((e) => e.textContent.trim()).join(' '))
  const deOro = () => page.$$eval('[data-area-linea] g', (l) => l.filter((g) => g.querySelector('[data-fila-color]')).map((g) => g.textContent.trim()).join(' '))
  const marcadas = () => page.$$eval('[data-marcada]', (l) => l.map((e) => e.dataset.note).join(' '))

  await entrar(['3.5', '8.1'])
  comprobar(r, 'sin la A4.2 no salen', (await page.locator('[data-vaiven]').count()) === 0)

  await entrar(['3.5', '6.1', '6.2', '6.4', '7.1', '8.1', '8.2'])
  await toca('[data-vaiven="dorico"]')
  comprobar(r, 'dórico en Do: Cm y F, nada fuera', (await acordes()) === 'Cm F Cm F' && (await numeros()) === 'i IV i IV' && (await fuera()) === 0 && (await page.getAttribute('[data-vaiven="dorico"]', 'aria-pressed')) === 'true', `${await acordes()} ${await numeros()} ${await fuera()}`)
  await page.locator('[data-plantillas]').scrollIntoViewIfNeeded()
  await foto('plantillas')
  await toca('[data-melodia]')
  comprobar(r, 'Melodía: las filas del modo, La en oro', (await filas()).startsWith('Si♭ Do Re Mi♭ Fa Sol La') && (await deOro()) === 'La', `${await filas()} / ${await deOro()}`)
  await page.locator('[data-area-linea]').scrollIntoViewIfNeeded()
  const c = await page.locator('[data-area-linea]').boundingBox()
  const punto = (i, g) => [c.x + ((34 + (i + 0.5) * (302 / 16)) * c.width) / 340, c.y + ((205 - (g * 192) / 9) * c.height) / 218]
  for (const [i, g] of [[0, 1], [2, 3], [4, 6], [6, 5]]) await page.mouse.click(...punto(i, g))
  await espera(300)
  const melodia = async () => (await page.getAttribute('[data-melodia-circulo]', 'data-melodia-circulo')).slice(0, 7)
  comprobar(r, 'se dibuja', (await melodia()) === '1-3-6-5', await melodia())
  await foto('melodia')
  await toca('[data-vaiven="lidio"]')
  comprobar(r, 'otro modo: la misma melodía desde la casa, Fa♯ en oro', (await acordes()) === 'C D C D' && (await deOro()) === 'Fa♯' && (await melodia()) === '3-5-8-7', `${await acordes()} ${await deOro()} ${await melodia()}`)
  await toca('[data-plantilla="I V vi IV"]')
  comprobar(r, 'una plantilla de siempre regresa a Do mayor', (await deOro()) === '' && (await filas()).startsWith('Do Re Mi Fa') && (await melodia()) === '0-2-5-4' && (await page.locator('[data-vaiven][aria-pressed="true"]').count()) === 0, `${await filas()} ${await melodia()}`)
  await toca('[data-vaiven="frigio"]')
  await toca('[data-septimas]')
  comprobar(r, 'séptimas del modo', (await acordes()) === 'Cm7 Dbmaj7 Cm7 Dbmaj7' && (await fuera()) === 0, await acordes())
  await toca('[data-septimas]')
  await nodo('G')
  comprobar(r, 'al cambiar de tonalidad: Llevar a Sol frigio', (await page.locator('[data-llevar]').textContent()) === 'Llevar a Sol frigio', await page.locator('[data-llevar]').allTextContents().then(String))
  await toca('[data-llevar]')
  comprobar(r, 'y se va con todo', (await acordes()) === 'Gm Ab Gm Ab' && (await numeros()) === 'i ♭II i ♭II' && (await deOro()).startsWith('La♭') && (await page.locator('[data-llevar]').count()) === 0, `${await acordes()} ${await deOro()}`)
  await toca('[data-melodia]')
  await page.locator('[data-tocar-encima]').click()
  await espera(1300)
  comprobar(r, 'Tocar encima: La♭ en oro', (await marcadas()) === 'G#4 G#5', await marcadas())
  await foto('encima')
  await toca('[data-encima-cerrar]')
  await page.locator('[data-compas="2"]').click()
  await espera(500)
  comprobar(r, 'la hoja ofrece los acordes del modo', (await page.locator('[data-hoja-acorde]').count()) === 1 && (await page.$$eval('[data-diatonico]', (l) => l.map((e) => e.dataset.diatonico).join(' '))) === 'Gm Ab Bb Cm Ddim Eb Fm', await page.$$eval('[data-diatonico]', (l) => l.map((e) => e.dataset.diatonico).join(' ')))
  await foto('hoja')
  await page.keyboard.press('Escape')
  await espera(500)
  comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)

  await entrar(['3.5', '8.1', '8.2'])
  await toca('[data-modos]')
  await nodo('D')
  await toca('[data-vaiven="dorico"]')
  comprobar(r, 'con «Modos», desde la casa: Re dórico', (await acordes()) === 'Dm G Dm G' && (await fuera()) === 0, await acordes())
  await toca('[data-vaciar-todo]')
  comprobar(r, 'vaciar lo quita', (await page.locator('[data-vaiven][aria-pressed="true"]').count()) === 0 && (await acordes()) === '- - - -')
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((k) => partes[k]().catch((e) => { fallos++; resultados[k] = { ...resultados[k], caída: String(e).slice(0, 400) } })))
for (const [k, r] of Object.entries(resultados)) {
  const v = Object.entries(r)
  console.log(`${k}: ${v.filter(([, x]) => x === 'ok').length} de ${v.length} bien`)
  v.filter(([, x]) => x !== 'ok').forEach(([n, x]) => console.log(`  ${n}: ${x}`))
}
console.log(fallos ? `\n${fallos} fallos` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
