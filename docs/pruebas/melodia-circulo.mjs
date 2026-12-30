// Prueba la «Melodía» sobre la barra de acordes del Círculo (#/circulo; segunda entrega de la M3.2), en node y a 375 px en claro y oscuro:
//  - node: las filas de las 24 tonalidades (sus siete notas, bien escritas, sin salirse del registro);
//  - no sale sin la M3.2; dibujar suena, un toque calla, páginas de cuatro compases, el cabezal, «Llevar a…» la muda, la relativa no; nada se guarda;
//  - audio en vivo: la melodía sale por las bocinas bajo el techo.
//  - «Contestar» (M3.4): a dónde llega el final, crecer a ocho, deshacer y editar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/melodia-circulo.mjs [carpeta-de-capturas]   (SOLO=datos | claro | oscuro)
import { createRequire } from 'node:module'
import { Note } from 'tonal'
import { CIRCULO, notasTonalidad } from '../../src/theory/escalas.js'
import { contestar, filasDe, notaDe, sinMelodia } from '../../src/theory/melodiaCirculo.js'
import { midi, nombre } from '../../src/theory/notas.js'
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

const texto = (l) => l.map((g) => g ?? '-').join('')
const con = (gs) => [...gs, ...sinMelodia()].slice(0, 64)
const doce = (l) => [...l, ...Array(16).fill('')].slice(0, 16)
{
  const r = (resultados.datos = {})
  const malas = CIRCULO.filter((m) => {
    const notas = Array.from({ length: 10 }, (_, g) => notaDe(m, g))
    const ms = notas.map(midi)
    return notas.slice(0, 7).map((x) => x.replace(/\d/, '')).join() !== notasTonalidad(m, false).join() || ms.some((x, i) => i && x <= ms[i - 1]) || ms[0] < 57 || ms[9] > 85
  })
  comprobar(r, 'las 12 mayores: sus notas, en orden y en registro', !malas.length, malas.join())
  const La = filasDe({ mayor: 'C', menor: true })
  comprobar(r, 'en La menor, la casa es La', La(5).casa && La(5).nombre === nombre('A4', { octava: false }) && !La(0).casa && Note.chroma('A') === 9)

  // Contestar
  const DO = { mayor: 'C', menor: false }
  const [q, loop] = [[2, 4, 5, 4, 3, 2, 1, 1, 2, 4, 5, 4, 3, 2, 1, null], ['C', 'G', 'Am', 'F']]
  const c4 = contestar({ melodia: con(q), acordes: doce(loop), n: 4 }, DO)
  comprobar(r, 'contestar: crece a ocho, repite los acordes y cierra en Do', c4.n === 8 && c4.acordes.slice(0, 8).join() === [...loop, ...loop].join() && texto(c4.melodia).startsWith('24543211245432' + '1-' + '24543211245432' + '0-' + '-'), texto(c4.melodia))
  const enG = contestar({ melodia: con(q), acordes: doce([...loop, 'C', 'F', 'C', 'G']), n: 8 }, DO)
  comprobar(r, 'contestar: si su acorde es G, la más cercana de G, y no toca los acordes', enG.melodia[30] === 1 && enG.acordes.slice(4, 8).join() === 'C,F,C,G' && enG.melodia[29] !== q[13], texto(enG.melodia))
  const menor = contestar({ melodia: con(q.map((g) => g && g + 3)), acordes: doce(['Am', 'F', 'G', 'Am']), n: 4 }, { mayor: 'C', menor: true })
  comprobar(r, 'contestar: en La menor cierra en La', menor.melodia[30] === 5, texto(menor.melodia))
  const ya = contestar({ melodia: con([...q.slice(0, 14), 0, null]), acordes: doce(loop), n: 4 }, DO)
  comprobar(r, 'contestar: si la pregunta ya cerraba, la respuesta no es copia', ya.melodia[30] === 0 && texto(ya.melodia.slice(16, 32)) !== texto(ya.melodia.slice(0, 16)) && ya.melodia[29] === 1, texto(ya.melodia))
  const tarde = contestar({ melodia: con([...q, ...Array(16).fill(9), ...q]), acordes: doce([...loop, ...loop, ...loop, ...loop]), n: 16, desde: 8 }, DO)
  comprobar(r, 'contestar: con dieciséis, la segunda mitad por su lado', texto(tarde.melodia.slice(16, 32)) === '9'.repeat(16) && tarde.melodia[62] === 0 && tarde.melodia.length === 64, texto(tarde.melodia))
  comprobar(r, 'contestar: sin melodía no hay nada', contestar({ melodia: sinMelodia(), acordes: doce(loop), n: 8 }, DO) === null)
  // Al azar, en todas las tonalidades: la primera mitad queda igual y el final es la tónica o una nota de su acorde.
  const { acordesDeTonalidad, notasDeCifrado } = await import('../../src/theory/progresion.js')
  const malos = []
  const azar = (k) => Math.floor(Math.random() * k)
  for (let k = 0; k < 600; k++) {
    const mayor = CIRCULO[k % 12]
    const esMenor = k % 2 === 1
    const suyos = acordesDeTonalidad({ tonica: esMenor ? Note.transpose(mayor, '6M') : mayor, menor: esMenor }).map((x) => x.cifrado ?? x.norm ?? x)
    const l = con(Array.from({ length: 16 }, () => (azar(4) ? azar(10) : null)))
    const ac = doce(Array.from({ length: 8 }, () => suyos[azar(suyos.length)]))
    const s = contestar({ melodia: l, acordes: ac, n: 8 }, { mayor, menor: esMenor })
    if (!s) continue
    const i = s.melodia.slice(16, 32).findLastIndex((g) => g !== null)
    const acorde = notasDeCifrado(ac[4 + Math.floor(i / 4)]).notas.map((x) => midi(x) % 12)
    const g = s.melodia[16 + i]
    const tonica = g % 7 === (esMenor ? 5 : 0)
    const hay = acorde.includes(midi(notaDe(mayor, esMenor ? 5 : 0)) % 12)
    if (texto(s.melodia.slice(0, 16)) !== texto(l.slice(0, 16)) || !acorde.includes(midi(notaDe(mayor, g)) % 12) || (hay && !tonica) || s.melodia.some((x) => x !== null && (x < 0 || x > 9))) malos.push(`${mayor} ${ac.slice(0, 8)} ${texto(s.melodia.slice(0, 32))}`)
  }
  comprobar(r, 'contestar: al azar, siempre descansa en su acorde', !malos.length, `${malos.length} ${malos[0]}`)
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, hasTouch: true })
  page.setDefaultTimeout(9000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/circulo-${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const entrar = async (lecciones) => {
    await page.goto(BASE + '#/herramientas')
    await page.evaluate(([tema, lecciones]) => {
      localStorage.clear()
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
      localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones, retos: {} }))
    }, [tema, lecciones])
    await page.goto(BASE + '#/circulo')
    await page.reload()
    await page.waitForSelector('[data-barra-acordes]')
    await espera(500)
  }
  await entrar({ 6.1: { completada: true } })
  comprobar(r, 'sin la M3.2 no sale', (await page.locator('[data-melodia]').count()) === 0 && (await page.locator('[data-tocar-encima]').count()) === 1)
  await entrar({ 6.1: { completada: true }, 6.2: { completada: true } })
  await page.locator('[data-melodia]').scrollIntoViewIfNeeded()
  await foto('botones')
  await page.click('[data-melodia]')
  await espera(300)
  const acordes = () => page.$$eval('[data-compas]', (c) => c.slice(0, 4).map((x) => x.dataset.acorde ?? '').join(' '))
  const sonando = async () => (await page.getAttribute('[data-barra-play]', 'aria-pressed')) === 'true'
  const melodia = () => page.getAttribute('[data-melodia-circulo]', 'data-melodia-circulo')
  const filas = () => page.$$eval('[data-area-linea] text', (l) => l.map((x) => x.textContent.trim()).join(' '))
  comprobar(r, 'con la barra vacía pone I–V–vi–IV; la melodía empieza en silencio', (await acordes()) === 'C G Am F' && !(await sonando()) && /^-{32}$/.test(await melodia()), await melodia())
  const centro = () => page.locator('[data-area-linea]').evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 140))
  await centro()
  const punto = async (i, g) => {
    const c = await page.locator('[data-area-linea]').boundingBox()
    return [c.x + ((34 + (i + 0.5) * (302 / 16)) * c.width) / 340, c.y + ((205 - (g * 192) / 9) * c.height) / 218]
  }
  const traza = async (gs, desde = 0) => {
    for (const [k, g] of gs.entries()) {
      await page.mouse.move(...(await punto(desde + k, g)))
      if (!k) await page.mouse.down()
    }
    await page.mouse.up()
    await espera(150)
  }
  await traza([0, 2, 4, 4, 6, 4, 3, 1, 5, 7, 8, 9, 7, 5, 3, 3])
  comprobar(r, 'el dedo dibuja y empieza a sonar', (await melodia()).startsWith('0244643157897533-') && (await sonando()), await melodia())
  await traza([9], 11)
  comprobar(r, 'tocar un punto lo calla', (await melodia())[11] === '-', await melodia())
  await traza([9], 11)
  comprobar(r, 'y otra vez lo pone', (await melodia())[11] === '9')
  await page.waitForFunction(() => [...document.querySelectorAll('[data-melodia-circulo] .bg-sky-100')].length === 1)
  await foto('dibujada')
  const oye = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    const lee = Tone.getContext().createAnalyser()
    lee.fftSize = 4096
    Tone.connect(Tone.getDestination().output, lee)
    let [pico, rms] = [0, 0]
    for (let k = 0; k < 25; k++) {
      await new Promise((x) => setTimeout(x, 100))
      const t = new Float32Array(lee.fftSize)
      lee.getFloatTimeDomainData(t)
      pico = Math.max(pico, ...t.map(Math.abs))
      rms = Math.max(rms, Math.sqrt(t.reduce((s, y) => s + y * y, 0) / t.length))
    }
    return { pico, rms }
  })
  comprobar(r, 'suena, bajo el techo', oye.rms > 0.005 && oye.pico < 0.95, JSON.stringify(oye))
  await page.click('[data-vista="1"]')
  await traza([2, 2], 0)
  comprobar(r, 'la otra vista son los compases 5 a 8', (await melodia()).slice(16, 19) === '22-', await melodia())
  const antes = await melodia()
  const deDo = await filas()

  // La relativa tiene las mismas notas; Sol, no: se queda hasta «Llevar a…».
  const nodo = async (id) => {
    await page.locator(`[data-nodo="${id}"]`).scrollIntoViewIfNeeded()
    await page.click(`[data-nodo="${id}"]`)
    await espera(400)
  }
  await nodo('Am')
  comprobar(r, 'la relativa: las mismas filas', (await filas()) === deDo && (await page.locator('[data-llevar]').count()) === 0, await filas())
  await nodo('G')
  comprobar(r, 'otra tonalidad: la melodía sigue con sus acordes', (await filas()) === deDo && (await page.locator('[data-llevar]').count()) === 1)
  await page.click('[data-llevar]')
  await espera(300)
  comprobar(r, '«Llevar a Sol» muda las dos', (await acordes()) === 'G D Em C' && (await filas()).startsWith('Sol La Si Do Re Mi Fa♯') && (await melodia()) === antes, `${await acordes()} ${await filas()}`)
  await centro()
  await espera(400)
  await foto('en-sol')
  await page.click('[data-compases="4"]')
  await espera(400)
  comprobar(r, 'con cuatro compases regresa a la primera vista', (await page.locator('[data-vista]').count()) === 0 && (await page.locator('[data-area-linea] [data-punto]').count()) === 16 && (await melodia()).length === 16)
  await page.locator('[data-punto="0"]').focus()
  await page.keyboard.press('ArrowUp')
  await page.locator('[data-punto="1"]').focus()
  await page.keyboard.press('Delete')
  comprobar(r, 'con el teclado también', (await melodia()).startsWith('1-4'), await melodia())
  await page.click('[data-tocar-encima]')
  await espera(700)
  comprobar(r, 'Tocar encima se abre con la melodía puesta', (await page.locator('[data-encima]').count()) === 1 && (await sonando()))
  await page.click('[data-encima-cerrar]')
  await espera(600)
  await page.click('[data-melodia]')
  comprobar(r, 'cerrar la esconde, y los acordes siguen', (await page.locator('[data-melodia-circulo]').count()) === 0 && (await sonando()))
  await page.click('[data-melodia]')
  comprobar(r, 'al abrirla otra vez, ahí está', (await melodia()).startsWith('1-4'))
  await page.getByRole('button', { name: 'Borrar' }).click()
  comprobar(r, 'Borrar la vacía', /^-+$/.test(await melodia()))

  comprobar(r, 'sin la M3.4 no sale «Contestar»', (await page.locator('[data-contestar]').count()) === 0)
  await entrar({ 6.2: { completada: true }, 6.4: { completada: true } })
  await page.click('[data-compases="4"]')
  await page.click('[data-melodia]')
  await espera(400)
  const boton = page.locator('[data-contestar]')
  comprobar(r, 'Contestar: con la línea vacía, apagado', await boton.isDisabled())
  await centro()
  await traza([2, 4, 5, 4, 3, 2, 1, 1, 2, 4, 5, 4, 3, 2, 1, 1])
  await boton.click()
  await espera(500)
  comprobar(r, 'Contestar: ocho compases, y enseña la respuesta', (await melodia()) === '2454321124543211' + '2454321124543210' && (await page.getAttribute('[data-vista="1"]', 'aria-pressed')) === 'true' && (await page.locator('[data-compas]').count()) === 8 && (await sonando()), await melodia())
  await foto('contestar')
  await boton.click()
  await espera(500)
  comprobar(r, 'Deshacer: como estaba', (await melodia()) === '2454321124543211' && (await page.locator('[data-compas]').count()) === 4, await melodia())
  await boton.click()
  await espera(500)
  await traza([9], 3)
  comprobar(r, 'la respuesta se edita, y ya no se deshace', (await melodia())[19] === '9' && (await boton.getAttribute('data-contestar')) === 'contestar', await melodia())
  await page.click('[data-compases="16"]')
  await espera(500)
  await foto('contestar-16')
  comprobar(r, 'sin scroll de lado ni errores', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376 && !errores.length, errores.join(' | '))
  await browser.close()
}
await Promise.all(['claro', 'oscuro'].filter((x) => !process.env.SOLO || process.env.SOLO.includes(x)).map((t) => pantallas(t).catch((e) => comprobar((resultados[t] ??= {}), 'llegó al final', false, String(e).slice(0, 400)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
