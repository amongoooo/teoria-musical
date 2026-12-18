// MINI PIANO DE LA RESPUESTA (entrega 3 de Banderas y Apuntes) a 375 px en claro y oscuro:
//  - node: cada pregunta de content/pianosRespuesta.js existe y su piano se calcula (escalas, acordes, cambios);
//  - M2.4 paso 12: con el 1.er error (oro) NO sale; al acertar sale con las 7 notas, la tónica con aro y sin oro
//    (La menor); la relativa de Sol (Mi menor) con Fa♯ en oro; el cambio Do mayor → Do menor con 3 en oro y 3 antes;
//  - «Escuchar» suena y se puede parar; tocar una tecla no da error;
//  - A1.1 paso 12 (Do → Do menor): en ROJO (dos fallos) también sale, con Mi♭ en oro y Mi punteado;
//  - una pregunta sin dato (M2.4 paso 5, de oído) no lo lleva.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/mini-piano.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
let fallos = 0
const comprobar = (nombre, ok, detalle = '') => {
  console.log(`${ok ? 'ok   ' : 'FALLA'} ${nombre}${ok ? '' : ` ${detalle}`}`)
  if (!ok) fallos++
}

// node: los datos.
globalThis.localStorage = { getItem: () => null, setItem: () => {} }
const { getLeccion } = await import('../../src/content/index.js')
const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
const { PIANOS, ponerPianos } = await import('../../src/content/pianosRespuesta.js')
const { notasPiano } = await import('../../src/theory/pianoRespuesta.js')
const faltan = ponerPianos({ pasosDe: (id) => getLeccion(id)?.pasos, banco: PREGUNTAS })
comprobar('todas las preguntas marcadas existen', faltan.length === 0, faltan.join(', '))
let total = 0
let malos = []
for (const [id, suyos] of Object.entries(PIANOS))
  for (const [clave, dato] of Object.entries(suyos)) {
    total++
    try {
      const d = notasPiano(dato)
      if (!d.notas.length || d.midis.some((m) => m < d.desde || m > d.hasta) || d.hasta - d.desde < 23) malos.push(`${id} ${clave}`)
    } catch (e) {
      malos.push(`${id} ${clave}: ${e.message}`)
    }
  }
comprobar(`unas 60 preguntas o más con piano (${total})`, total >= 60)
comprobar('todos los pianos se calculan y caben', malos.length === 0, malos.join(' | '))
const dm = notasPiano({ de: { escala: 'C' }, a: { escala: 'C', tipo: 'minor' } })
comprobar('cambio Do mayor → Do menor: 3 en oro, 3 antes', dm.oro.length === 3 && dm.antes.length === 3)
comprobar('Mi menor: solo Fa♯ en oro', notasPiano({ escala: 'E', tipo: 'minor' }).oro.length === 1)
comprobar('G/B: Si abajo, fundamental Sol', (() => { const g = notasPiano({ acorde: 'G3', inversion: 1 }); return g.notas[0] === 'B3' && g.raiz === 55 })())

for (const tema of ['claro', 'oscuro']) {
  console.log(`— ${tema}`)
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2, hasTouch: true })
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/mini-piano-${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const preparar = async (lecciones) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, lecciones]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones, retos: {} }))
      },
      [tema, lecciones],
    )
  }
  const ir = async (hash) => {
    await page.goto(BASE + hash)
    await page.reload()
    await espera(700)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const opcion = (texto) => page.locator('main button[aria-pressed]:not([data-boton-bandera])', { hasText: texto }).first()
  const piano = () => page.locator('[data-mini-piano-respuesta]')
  const cuenta = (estado) => page.locator(`[data-mini-piano-respuesta] [data-estado="${estado}"]`).count()
  const respuesta = (leccion, paso, ronda) =>
    page.evaluate(
      async ([base, leccion, paso, ronda]) => {
        const limpiar = (t) => t.replace(/\*/g, '')
        const { getLeccion } = await import(`${base}src/content/index.js`)
        const r = getLeccion(leccion).pasos[paso].rondas[ronda]
        return { bien: limpiar(r.opciones[r.correcta]), mal: r.opciones.filter((_, i) => i !== r.correcta).map(limpiar) }
      },
      [BASE, leccion, paso, ronda],
    )
  const responder = async (leccion, paso, ronda) => {
    await opcion((await respuesta(leccion, paso, ronda)).bien).click()
    await boton().click()
    await espera(700)
  }
  const continuar = async () => {
    await boton().click()
    await espera(600)
  }

  // 1 · M2.4, paso 12.
  await preparar({ 3.4: { paso: 12 } })
  await ir('#/leccion/3.4/guiada')
  const r0 = await respuesta('3.4', 12, 0)
  await opcion(r0.mal[0]).click()
  await boton().click()
  await espera(600)
  comprobar('oro (1.er error): sin mini piano', (await page.locator('[data-feedback="mal"]').count()) === 1 && (await piano().count()) === 0)
  await opcion(r0.bien).click()
  await boton().click()
  await espera(900)
  comprobar('después: sale el mini piano', (await piano().count()) === 1)
  comprobar('La menor: 7 notas, sin oro', (await cuenta('nota')) === 7 && (await cuenta('oro')) === 0)
  comprobar('tónica con aro', (await page.locator('[data-mini-piano-respuesta] [data-raiz]').count()) === 1)
  await foto('la-menor')
  await page.locator('[data-mini-piano-respuesta] [data-estado="nota"]').first().click()
  await page.locator('[data-escuchar-piano]').click()
  await espera(300)
  comprobar('«Escuchar» suena', (await page.locator('[data-escuchar-piano]').getAttribute('data-escuchar-piano')) === 'sonando')
  await page.locator('[data-escuchar-piano]').click()
  await espera(300)
  comprobar('…y se para', (await page.locator('[data-escuchar-piano]').getAttribute('data-escuchar-piano')) === 'quieto')
  await continuar()
  await responder('3.4', 12, 1)
  comprobar('relativa de Sol = Mi menor: Fa♯ en oro', (await cuenta('nota')) === 6 && (await cuenta('oro')) === 1)
  await foto('mi-menor')
  await continuar()
  await responder('3.4', 12, 2)
  await continuar()
  await responder('3.4', 12, 3)
  await continuar()
  await responder('3.4', 12, 4)
  comprobar('Do mayor → Do menor: 3 en oro y 3 antes', (await cuenta('oro')) === 3 && (await cuenta('antes')) === 3 && (await page.locator('[data-mini-piano-respuesta] [data-antes]').count()) === 3)
  await foto('cambio')

  // 2 · En rojo también (A1.1, paso 12, ronda 2: Do → Do menor).
  await preparar({ 4.1: { paso: 12 } })
  await ir('#/leccion/4.1/guiada')
  await responder('4.1', 12, 0)
  await continuar()
  await responder('4.1', 12, 1)
  await continuar()
  const r2 = await respuesta('4.1', 12, 2)
  await opcion(r2.mal[0]).click()
  await boton().click()
  await espera(500)
  comprobar('A1.1: oro sin piano', (await piano().count()) === 0)
  await opcion(r2.mal[1]).click()
  await boton().click()
  await espera(900)
  comprobar('rojo: sale el piano', (await page.locator('[data-feedback="error"]').count()) === 1 && (await piano().count()) === 1)
  comprobar('Mi♭ en oro y Mi punteado', (await cuenta('oro')) === 1 && (await page.locator('[data-mini-piano-respuesta] [data-antes]').count()) === 1)
  await foto('rojo')

  // 3 · Una pregunta de oído sin dato no lo lleva.
  await preparar({ 3.4: { paso: 5 } })
  await ir('#/leccion/3.4/guiada')
  await responder('3.4', 5, 0)
  comprobar('sin dato: sin piano', (await page.locator('[data-feedback]').count()) === 1 && (await piano().count()) === 0)

  comprobar('sin errores de la página', errores.length === 0, errores.join(' | '))
  await browser.close()
}
console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
