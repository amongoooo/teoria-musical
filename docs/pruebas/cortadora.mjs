// Prueba la CORTADORA (#/cortadora; propuesta aprobada: https://claude.ai/artifact/Mnigg69wY4WnQHTxFwfwn4), a 375 px en claro y oscuro:
//  - node: las cuentas de theory/cortadora.js (cortes, orden que sigue a sus pedazos, tempo, lo guardado);
//  - la mesa: original y tu orden, por golpes y por tiempos, poner, mover y quitar cortes, pads y pasos, revolver, beat, tempo y guardar;
//  - tus audios: un WAV, un archivo que no es audio, el micrófono (de mentira), recortar, y que siga ahí al volver a entrar;
//  - la tarjeta con su candado, el botón al terminar la P3.11 y la pantalla a 1280 px.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/cortadora.mjs [carpeta-de-capturas]   (SOLO=datos,claro1,claro2,claro3,oscuro1…)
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
const C = await import('../../src/theory/cortadora.js')
const S = await import('../../src/theory/samples.js')
const { SR, muestrasDe } = await import('../../src/theory/cortes.js')

/** Un WAV mono de 16 bits. */
function wav(d) {
  const b = Buffer.alloc(44 + d.length * 2)
  b.write('RIFF', 0)
  b.writeUInt32LE(36 + d.length * 2, 4)
  b.write('WAVEfmt ', 8)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(SR, 24)
  b.writeUInt32LE(SR * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write('data', 36)
  b.writeUInt32LE(d.length * 2, 40)
  d.forEach((x, i) => b.writeInt16LE(Math.round(x * 20000), 44 + i * 2))
  return b
}

function datos() {
  const r = (resultados.datos = {})
  const c = C.corteDe('bateria', 'Batería')
  comprobar(r, 'la batería: 8 pedazos, a 90 y en su lugar', c.cortes.length === 8 && c.bpm === 90 && c.orden.join() === S.ordenOriginal(c.cortes, S.COMPAS).join())
  comprobar(r, 'los cortes son sus golpes', S.quedaronCortes(c.cortes, S.GOLPES.bateria) === 'uno', c.cortes.map((x) => x.toFixed(2)).join())
  const lejos = (x, y) => muestrasDe(x).reduce((m, v, i) => Math.max(m, Math.abs(v - muestrasDe(y)[i])), 0)
  comprobar(r, 'tu orden sin tocar dura lo mismo que el original', Math.abs(muestrasDe(C.suenaCorte(c, false)).length - muestrasDe(C.suenaCorte(c, true)).length) < 3 && lejos(C.suenaCorte(c, true), C.suenaCorte(c, true)) === 0)
  comprobar(r, 'por tiempos: parejos', C.cortar(c, 'tiempos', 4).cortes.map((x) => +(x / S.COMPAS).toFixed(3)).join() === '0,0.25,0.5,0.75')
  comprobar(r, 'pocos: los más fuertes', C.cortar(c, 'golpes', 3).cortes.length === 3)
  // El orden sigue a sus pedazos.
  const mio = { ...c, orden: [0, null, 3, null, 7, ...Array(11).fill(null)] }
  const sin = C.quitarCorte(mio, 2)
  comprobar(r, 'quitar un corte: los pasos siguen con su sonido', sin.cortes.length === 7 && sin.orden.slice(0, 5).join() === '0,,2,,6', sin.orden.join())
  const otra = C.ponerCorte(sin, S.GOLPES.bateria[2] + 0.01)
  comprobar(r, 'y ponerlo otra vez lo deja como estaba', otra.orden.join() === mio.orden.join() && Math.abs(otra.cortes[2] - c.cortes[2]) < 1e-9)
  comprobar(r, 'no caben más de 8, ni dos en el mismo lugar', C.ponerCorte(c, 1) === null && C.ponerCorte(sin, c.cortes[1]) === null)
  const movido = C.moverCorte(c, 3, 9)
  comprobar(r, 'mover no brinca al vecino', movido.cortes[3] < movido.cortes[4] && movido.cortes.length === 8)
  comprobar(r, 'menos cortes: ningún paso pide un pedazo que no hay', C.cortar(mio, 'golpes', 3).orden.every((x) => x === null || x < 3))
  comprobar(r, 'el tempo sale de lo que dura', [2, 2.667, 4, 5.333, 8, 0.5].map(C.bpmDe).join() === '120,90,120,90,120,90', [2, 2.667, 4, 5.333, 8, 0.5].map(C.bpmDe).join())
  comprobar(r, 'lo guardado se revisa', C.limpiarCorte(null) === null && C.limpiarCorte({ id: 'x', fuente: 'y', cortes: [], orden: [] }) === null && C.limpiarCorte({ id: 'x', fuente: 'y', cortes: [0, 1], orden: [5, 1, 'a'], bpm: 999 }).orden.join() === ',1,,,,,,,,,,,,,,')
  const una = new Float32Array(SR)
  for (let i = 0; i < 9000; i++) una[20000 + i] = 0.5 * Math.sin(i / 9) * Math.exp(-i / 2500)
  const [de, a] = C.tramoUtil(una)
  comprobar(r, 'una palmada: se quita el silencio', Math.abs(de - 20000 / SR) < 0.02 && a < 0.95 && a - de >= 0.3, `${de} ${a}`)
  comprobar(r, 'el silencio no pasa', C.nivelar(new Float32Array(1000)) === null)
  S.ponerDisco('palmada', C.nivelar(una.slice(Math.round(de * SR))))
  const p = C.corteDe('palmada', 'Palmada')
  comprobar(r, 'un solo golpe también sirve', p.cortes.length >= 1 && p.orden[0] === 0 && C.cuantosHay('palmada', 'golpes').length >= 1)
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', ...(parte === 3 ? [] : ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const abrir = async (hash, progreso = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: progreso, retos: {} }))
      },
      [tema, progreso],
    )
    await page.goto(BASE + hash)
    await page.reload()
    await espera(700)
  }
  const cortes = async () => (await page.locator('main [data-onda-sample]').getAttribute('data-cortes')).split(',').map(Number)
  const orden = () => page.locator('[data-paso-orden]').evaluateAll((l) => l.map((x) => x.dataset.pedazo || '.').join(''))
  const lugar = async (t, dur, donde = 'main [data-onda-sample]') => {
    const b = await page.locator(donde).boundingBox()
    return [b.x + ((8 + (t / dur) * 284) / 300) * b.width, b.y + b.height * 0.6]
  }
  const toca = async (t, dur) => {
    await page.mouse.click(...(await lugar(t, dur)))
    await espera(80)
  }
  const lleva = async (de, a, dur, donde) => {
    const [x, y] = await lugar(de, dur, donde)
    const [x2] = await lugar(a, dur, donde)
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x2, y, { steps: 8 })
    await page.mouse.up()
    await espera(120)
  }
  const ab = (x) => page.locator(`[data-ab="${x}"]`).click()
  const ancho = async () => (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376

  if (parte === 1) {
    await abrir('#/cortadora')
    comprobar(r, 'se ve, sin scroll de lado', (await cortes()).length === 8 && (await ancho()))
    await foto('cortadora')
    const alto = await page.evaluate(() => document.documentElement.scrollHeight)
    comprobar(r, `los pasos caben sin bajar (alto ${alto})`, (await page.locator('[data-paso-orden="15"]').boundingBox()).y + 44 <= 740)
    await page.locator('[data-panel-play]').click()
    await page.locator('[data-pad][data-on]').first().waitFor()
    const antes = await orden()
    await page.locator('[data-revolver]').click()
    await espera(500)
    comprobar(r, 'revolver: otro orden y suena', (await orden()) !== antes && (await page.locator('[data-ab="tuyo"][aria-pressed="true"]').count()) === 1 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1)
    await page.locator('[data-beat]').click()
    await page.locator('[aria-label="Más rápido"]').click()
    comprobar(r, 'beat y tempo', (await page.locator('[data-beat][aria-pressed="true"]').count()) === 1 && (await page.locator('[data-bpm="95"]').count()) === 1)
    await espera(300)
    await foto('cortadora-tuyo')
    await page.locator('[data-panel-play]').click()
    // Los cortes.
    const G = await cortes()
    await toca(G[3], S.COMPAS)
    comprobar(r, 'tocar un corte lo quita', (await cortes()).length === 7)
    await toca(G[3] + 0.02, S.COMPAS)
    comprobar(r, 'tocar la onda lo pone, pegado al golpe', (await cortes()).join() === G.join(), (await cortes()).join())
    await toca(0.5, S.COMPAS)
    comprobar(r, 'con 8, tocar la onda toca el pedazo', (await cortes()).length === 8 && (await page.locator('[data-pad][data-on]').count()) === 1)
    await lleva(G[7], G[7] + 0.2, S.COMPAS)
    comprobar(r, 'arrastrar mueve el corte', Math.abs((await cortes())[7] - G[7] - 0.2) < 0.05, (await cortes()).join())
    await ab('tiempos')
    comprobar(r, 'por tiempos: 8 parejos', Math.abs((await cortes())[1] - S.COMPAS / 8) < 0.002)
    await page.locator('[data-sensibilidad]').fill('0')
    comprobar(r, 'pocos: 2', (await cortes()).length === 2)
    // Paso y pad.
    await page.locator('[data-paso-orden="3"]').click()
    await page.locator('[data-pad="1"]').click()
    comprobar(r, 'paso y pad', (await orden())[3] === '1')
    await page.locator('[data-paso-orden="3"]').click()
    await page.locator('[data-paso-orden="3"]').click()
    comprobar(r, 'dos toques lo vacían', (await orden())[3] === '.')
    // Guardar, volver a entrar y borrar.
    const mio = await orden()
    await page.locator('[data-guardar]').click()
    await page.locator('[data-nombre-sonido]').fill('Mi beat')
    await foto('cortadora-guardar')
    await page.locator('[data-guardar-listo]').click()
    await espera(500)
    await page.locator('[data-fuente="acordes"]').click()
    comprobar(r, 'los acordes', (await page.locator('main [data-onda-sample="acordes"]').count()) === 1)
    await page.reload()
    await page.locator('[data-fuente]', { hasText: 'Mi beat' }).click()
    comprobar(r, 'lo guardado vuelve igual', (await orden()) === mio && (await cortes()).length === 2)
    await page.locator('[data-guardar]').click()
    await page.locator('[data-borrar]').click()
    await page.locator('[data-borrar="seguro"]').click()
    await espera(400)
    comprobar(r, 'borrar', (await page.locator('[data-fuente]', { hasText: 'Mi beat' }).count()) === 0)
  } else if (parte === 2) {
    await abrir('#/cortadora')
    const archivo = page.locator('[data-archivo]')
    await page.locator('[data-traer-audio]').click()
    await espera(400)
    await foto('cortadora-traer')
    await archivo.setInputFiles({ name: 'nada.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('esto no es audio') })
    comprobar(r, 'un archivo que no es audio: lo dice', await page.locator('[data-falla="formato"]').waitFor().then(() => true, () => false))
    // 26,7 s: más de lo que cabe.
    const largo = new Float32Array(S.disco('bateria').length * 10)
    for (let i = 0; i < 10; i++) largo.set(S.disco('bateria'), i * S.disco('bateria').length)
    await archivo.setInputFiles({ name: 'Mi loop largo.wav', mimeType: 'audio/wav', buffer: wav(largo) })
    await page.locator('[data-traer="recorta"]').waitFor()
    const dura = async () => Number(await page.locator('[data-dura]').getAttribute('data-dura'))
    comprobar(r, 'un audio largo: propone 20 s', (await dura()) === 20)
    await espera(400)
    const hoja = '[data-traer="recorta"] [data-onda-sample]'
    await lleva(20, 26, S.COMPAS * 10, hoja)
    comprobar(r, 'mover el final empuja el inicio', Math.abs((await dura()) - 20) < 0.02, String(await dura()))
    await lleva(26, 11.3, S.COMPAS * 10, hoja)
    comprobar(r, 'y se acorta', (await dura()) < 6, String(await dura()))
    await foto('cortadora-recortar')
    await page.locator('[data-usar]').click()
    await espera(700)
    comprobar(r, 'queda puesto, con su nombre y guardado', (await page.locator('[data-fuente][aria-pressed="true"]').textContent()) === 'Mi loop largo' && (await cortes()).length > 2)
    await page.locator('[data-panel-play]').click()
    await page.locator('[data-pad][data-on]').first().waitFor()
    await page.locator('[data-panel-play]').click()
    // El micrófono (el de mentira da un pitido por segundo).
    await page.locator('[data-traer-audio]').click()
    await page.locator('[data-grabar]').click()
    await page.locator('[data-traer="graba"]').waitFor()
    await espera(2600)
    await foto('cortadora-grabando')
    await page.locator('[data-terminar]').click()
    const grabado = await page.locator('[data-traer="recorta"]').waitFor().then(() => true, () => false)
    comprobar(r, 'grabar llega a recortar', grabado, await page.locator('[data-traer]').getAttribute('data-traer'))
    comprobar(r, `sin el silencio (${await dura()} s)`, (await dura()) > 0.29 && (await dura()) < 3)
    await page.locator('[data-usar]').click()
    await espera(700)
    const fuente = await page.locator('main [data-onda-sample]').getAttribute('data-onda-sample')
    comprobar(r, 'la grabación queda puesta', (await page.locator('[data-fuente][aria-pressed="true"]').textContent()) === 'Grabación' && fuente.startsWith('audio-'))
    await foto('cortadora-grabacion')
    await page.reload()
    await page.locator('main [data-onda-sample]').waitFor()
    comprobar(r, 'al volver a entrar sigue ahí', (await page.locator('main [data-onda-sample]').getAttribute('data-onda-sample')) === fuente)
    await page.locator('[data-fuente]', { hasText: 'Mi loop largo' }).click()
    await espera(300)
    comprobar(r, 'y el otro también', (await page.locator('[data-fuente][aria-pressed="true"]').textContent()) === 'Mi loop largo')
    // Si el teléfono borró el audio, se dice.
    await page.evaluate(() => new Promise((x) => {
      const q = indexedDB.open('teoria-musical-audios', 1)
      q.onsuccess = () => {
        const t = q.result.transaction('audios', 'readwrite')
        t.objectStore('audios').clear()
        t.oncomplete = x
      }
    }))
    await page.reload()
    await page.locator('[data-aviso]').waitFor()
    comprobar(r, 'si el audio ya no está, avisa y abre la batería', (await page.locator('main [data-onda-sample="bateria"]').count()) === 1)
  } else {
    // Sin permiso de micrófono.
    await abrir('#/cortadora')
    await page.locator('[data-traer-audio]').click()
    await page.locator('[data-grabar]').click()
    comprobar(r, 'sin micrófono: lo dice', await page.locator('[data-falla="permiso"], [data-falla="micro"]').waitFor().then(() => true, () => false))
    await foto('cortadora-sin-permiso')
    // La tarjeta y su candado.
    await abrir('#/herramientas')
    comprobar(r, 'antes de la P3.11: con candado', (await page.locator('[data-tarjeta-cortadora="bloqueada"]').count()) === 1)
    await abrir('#/herramientas', { '13.11': { completada: true } })
    const t = page.locator('[data-tarjeta-cortadora="abierta"]')
    await t.evaluate((x) => x.scrollIntoView({ block: 'center' }))
    await espera(200)
    await foto('cortadora-tarjeta')
    await t.click()
    comprobar(r, 'y luego abre', await page.locator('[data-cortadora]').waitFor().then(() => true, () => false))
    // Al terminar la lección.
    await abrir('#/leccion/13.11/guiada', { '13.11': { paso: 15 } })
    await page.locator('[data-boton-accion] button').first().click()
    comprobar(r, 'al terminar la P3.11, su botón', await page.locator('[data-abrir-cortadora]').waitFor().then(() => true, () => false))
    await foto('13.11-final')
    await page.setViewportSize({ width: 1280, height: 800 })
    await abrir('#/cortadora')
    comprobar(r, 'a 1280 px, sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 1280)
    await foto('cortadora-1280')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map(async (p) => partes[p]()).map((x, i) => x.catch((e) => comprobar((resultados[solo[i]] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
