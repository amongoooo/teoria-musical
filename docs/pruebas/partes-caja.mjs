// Prueba «Partes» en la Caja de ritmos (segunda entrega de la P5.1; propuesta: https://claude.ai/artifact/4soQ8FKdcUq5dB8msMxhL9), a 375 px:
//  - datos: ver, agregar y borrar partes sin perder nada; el mapa que se arma solo y lo guardado que viene roto;
//  - 1 = el ritmo guardado se vuelve Verso, partes nuevas, borrar y deshacer, se guarda · 2 = la canción suena, los pasos la siguen y se acaba; saltar y
//    cambiar el tempo · 3 = exportar la canción completa: cada parte en su compás · 4 = cerrada sin la P5.1 y tu mapa de la lección.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/partes-caja.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
import { readFileSync } from 'node:fs'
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
const C = await import('../../src/theory/cancionCaja.js')
const W = await import('../../src/theory/wav.js')
const { normalizar, FILAS_CAJA } = await import('../../src/theory/rack.js')
const pat = (x) => normalizar(x, FILAS_CAJA)
const letras = (m) => m.map(([p, n]) => p.repeat(n)).join('')

async function datos() {
  const r = (resultados.datos = {})
  const [uno, dos] = [pat({ kick: [0] }), pat({ snare: [4] })]
  const solo = { patron: uno, bpm: 90, partes: null }
  let x = C.nueva(solo, 'C')
  comprobar(r, 'una parte nueva es copia y se ve', x.partes.cual === 'C' && x.patron === uno && C.patronDe(x, 'V') === uno && letras(x.partes.mapa) === 'VVCCVVCCCC', letras(x.partes.mapa))
  x = C.ver({ ...x, patron: dos }, 'V')
  comprobar(r, 'cada una con lo suyo', x.patron === uno && C.patronDe(x, 'C') === dos && !x.partes.otras.V)
  comprobar(r, 'suena la del compás, y luego nada', C.suenaEn(x, 7).patron === uno && C.suenaEn(x, 8).patron === dos && C.suenaEn(x, 40) === null && C.compases(x.partes) === 40)
  comprobar(r, 'con tu mapa de la lección', letras(C.nueva(solo, 'C', [['I', 1], ['V', 3], ['C', 2], ['P', 1], ['C', 1]]).partes.mapa) === 'VVVVCCC')
  const mia = { ...x, partes: { ...x.partes, mapa: [['V', 1], ['C', 1]], mano: true } }
  comprobar(r, 'en tu mapa entra al final', letras(C.nueva(mia, 'P').partes.mapa) === 'VCPP')
  const b = C.borrar(C.ver(mia, 'C'))
  comprobar(r, 'borrar deja la otra', b.patron === uno && letras(b.partes.mapa) === 'V' && C.borrar(b) === b)
  const lleno = { ...x, partes: { ...x.partes, mapa: [['V', 20]], mano: true } }
  comprobar(r, 'mapa lleno: la parte existe aunque no quepa', C.hechas(C.nueva(lleno, 'F').partes).join('') === 'VCF')
  for (const [n, roto] of Object.entries({ nada: undefined, raro: { cual: 'X' }, sinMapa: { cual: 'C', otras: { V: { kick: [0, 99] } } }, otraParte: { cual: 'V', otras: {}, mapa: [['P', 3], ['V', -1]] }, largo: { cual: 'V', mapa: [['V', 90]] } })) {
    const l = C.limpiarPartes(roto)
    comprobar(r, `guardado roto (${n})`, l === null || (l.mapa.length > 0 && l.mapa.every(([p]) => C.hechas(l).includes(p)) && !l.mano), JSON.stringify(l))
  }
  const ida = C.limpiarPartes(JSON.parse(JSON.stringify(mia.partes)))
  comprobar(r, 'ida y vuelta', JSON.stringify(ida) === JSON.stringify(mia.partes))
  comprobar(r, 'nombre del archivo', W.nombreWav({ bpm: 90, compases: 64, cancion: true }) === 'cancion-90bpm-64-compases.wav')
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const celular = tema === 'oscuro'
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: celular, isMobile: celular, acceptDownloads: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const abrir = async (caja, hechas = ['12.1', '15.1', '15.8', '10.1'], forma = null) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, hechas, caja, forma]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: Object.fromEntries(hechas.map((x) => [x, { completada: true }])), retos: {} }))
        localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(caja))
        if (forma) localStorage.setItem('teoria-musical:forma:v1', JSON.stringify({ mapa: forma }))
      },
      [tema, hechas, caja, forma],
    )
    await page.goto(BASE + '#/caja')
    await page.reload()
    await espera(700)
  }
  const parteP = (p) => page.locator(`[data-parte="${p}"]`)
  const encendidos = (f) => page.locator(`[data-fila="${f}"] [data-on]`).count()
  const mapa = () => page.locator('[data-tu-mapa]').getAttribute('data-tu-mapa')
  const rack = () => page.locator('[data-rack]').getAttribute('data-rack')
  const cancion = () => page.locator('[data-cancion-caja]').getAttribute('data-cancion-caja')
  const viendo = () => page.locator('[data-parte][aria-pressed="true"]').getAttribute('data-parte')
  /** Verso con bombo, coro sin bombo y con hats. */
  const DOS = (m) => ({ patron: { kick: [0, 8] }, bpm: 180, swing: 0, partes: { cual: 'V', otras: { C: { hat: [0, 4, 8, 12] } }, mapa: m, mano: true } })

  if (parte === 1) {
    await abrir({ patron: { kick: [0, 7, 10] }, bpm: 90, swing: 0 })
    comprobar(r, 'lo guardado es el verso', (await viendo()) === 'V' && (await encendidos('kick')) === 3 && (await page.locator('[data-tu-mapa]').count()) === 0)
    await foto('partes-una')
    await parteP('C').click()
    await espera(300)
    comprobar(r, 'el coro empieza como copia', (await viendo()) === 'C' && (await encendidos('kick')) === 3)
    await page.locator('[data-fila="kick"] [data-paso="4"]').click()
    comprobar(r, 'se cambia solo el coro', (await encendidos('kick')) === 4)
    await parteP('V').click()
    await espera(150)
    comprobar(r, 'el verso sigue igual', (await encendidos('kick')) === 3)
    comprobar(r, 'su mapa', (await mapa()) === 'VVCCVVCCCC', await mapa())
    await page.locator('[data-mover="mas"]').click()
    comprobar(r, 'alargar una parte', (await mapa()) === 'VVVCCVVCCCC')
    comprobar(r, 'segundos a su tempo', (await page.locator('[data-dura]').textContent()) === '1:57', await page.locator('[data-dura]').textContent())
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'sin scroll de lado', ancho <= 376, String(ancho))
    await parteP('P').click()
    await parteP('F').click()
    await espera(400)
    await foto('partes-cuatro')
    comprobar(r, 'las nuevas, al final de tu mapa', (await mapa()) === 'VVVCCVVCCCCPPFF', await mapa())
    await page.locator('[data-borrar-parte]').click()
    await espera(200)
    comprobar(r, 'borrar', (await mapa()) === 'VVVCCVVCCCCPP' && (await viendo()) === 'V')
    await page.locator('[data-borrar-parte="deshacer"]').click()
    await espera(200)
    comprobar(r, 'deshacer', (await mapa()) === 'VVVCCVVCCCCPPFF' && (await viendo()) === 'F')
    await page.reload()
    await espera(700)
    comprobar(r, 'se guarda', (await mapa()) === 'VVVCCVVCCCCPPFF' && (await viendo()) === 'F')
    await parteP('C').click()
    await espera(150)
    comprobar(r, 'con el coro que hiciste', (await encendidos('kick')) === 4)
  }
  if (parte === 2) {
    await abrir(DOS([['V', 1], ['C', 1]]))
    await page.locator('[data-panel-play]').click()
    await espera(1500)
    comprobar(r, 'suena la canción', (await cancion()) === 'sonando' && (await rack()) === 'sonando' && (await viendo()) === 'V')
    const x1 = await page.evaluate(() => document.querySelector('[data-tu-mapa] .bg-sky-500').style.left)
    await espera(4700)
    comprobar(r, 'los pasos siguen al coro', (await viendo()) === 'C' && (await encendidos('kick')) === 0)
    const x2 = await page.evaluate(() => document.querySelector('[data-tu-mapa] .bg-sky-500').style.left)
    comprobar(r, 'la línea avanza', parseFloat(x2) > 50 && parseFloat(x1) < 25, `${x1} ${x2}`)
    await foto('partes-suena')
    await espera(5500)
    comprobar(r, 'se acaba sola', (await cancion()) === 'quieta' && (await rack()) === 'quieto')
    await page.locator('[data-bloque="1"]').click()
    await page.locator('[data-panel-play]').click()
    await espera(700)
    comprobar(r, 'desde la parte elegida', (await viendo()) === 'C' && (await cancion()) === 'sonando')
    await page.locator('[data-bloque="0"]').click()
    await espera(700)
    comprobar(r, 'saltar mientras suena', (await viendo()) === 'V' && (await cancion()) === 'sonando')
    await page.locator('[aria-label="Más lento"]').click()
    await espera(700)
    comprobar(r, 'otro tempo no la corta', (await cancion()) === 'sonando' && (await rack()) === 'sonando')
    await parteP('C').click()
    await espera(700)
    comprobar(r, 'tocar una parte la repite sola', (await cancion()) === 'quieta' && (await rack()) === 'sonando' && (await viendo()) === 'C')
    await espera(6000)
    comprobar(r, 'y ahí se queda', (await rack()) === 'sonando' && (await viendo()) === 'C')
    await page.locator('[data-rack-play]').click()
    comprobar(r, 'parar', (await rack()) === 'quieto')
  }
  if (parte === 3) {
    await abrir(DOS([['V', 1], ['C', 1], ['V', 1]]))
    await page.locator('[data-abrir-exportar]').click()
    await espera(400)
    await page.locator('[data-ab="cancion"]').click()
    await foto('partes-exportar')
    comprobar(r, 'dice cuánto tarda y no pide cómo acaba', /19 s/.test(await page.locator('[data-grabar-exporta]').textContent()) && (await page.locator('[data-ab="bucle"]').count()) === 0, await page.locator('[data-grabar-exporta]').textContent())
    await page.locator('[data-grabar-exporta]').click()
    await page.waitForSelector('[data-exportar="listo"]', { timeout: 40000 })
    await foto('partes-exportada')
    const nombre = await page.locator('[data-archivo-exporta]').getAttribute('data-archivo-exporta')
    comprobar(r, `nombre (${nombre})`, nombre === 'cancion-180bpm-12-compases.wav')
    const b = Buffer.from(await page.evaluate(async () => {
      const u = new Uint8Array(await (await fetch(document.querySelector('audio').src)).arrayBuffer())
      let t = ''
      for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768))
      return btoa(t)
    }), 'base64')
    const sr = b.readUInt32LE(24)
    const n = b.readUInt32LE(40) / 6
    // Lo grave de cada compás: con bombo o sin él (un paso bajo muy sencillo).
    const uno = (240 / 180) * sr
    const grave = Array(12).fill(0)
    let y = 0
    for (let i = 0; i < Math.min(n, 12 * uno); i++) {
      y += 0.02 * (b.readIntLE(44 + i * 6, 3) / 8388607 - y)
      if (i % uno > 0.35 * uno) grave[Math.floor(i / uno)] += y * y
    }
    const hay = grave.map((g) => (g > Math.max(...grave) / 20 ? 'V' : 'C')).join('')
    comprobar(r, 'cada parte en su compás', hay === 'VVVVCCCCVVVV', hay)
    comprobar(r, `dura sus 12 compases (${(n / sr).toFixed(2)} s)`, n / sr >= 15.99 && n / sr < 19)
    // Al salir de la app a media grabación, avisa en vez de mandar un archivo con huecos.
    await page.locator('[data-ab="cuatro"]').click()
    await page.locator('[data-grabar-exporta]').click()
    await espera(2600)
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await espera(300)
    comprobar(r, 'si sales, se detiene y lo dice', (await page.locator('[data-falla="salio"]').count()) === 1 && (await rack()) === 'quieto')
  }
  if (parte === 4) {
    await abrir({ patron: { kick: [0] }, bpm: 120, swing: 0 }, ['12.1', '15.1', '15.8'])
    comprobar(r, 'sin la P5.1 no sale', (await page.locator('[data-partes]').count()) === 0)
    await abrir({ patron: { kick: [0] }, bpm: 120, swing: 0 }, undefined, [['I', 1], ['V', 2], ['C', 1], ['V', 1], ['C', 2]])
    await parteP('C').click()
    await espera(200)
    comprobar(r, 'con tu mapa de la lección', (await mapa()) === 'VVVCVCC', await mapa())
    await page.locator('[data-ab="mezcla"]').click()
    comprobar(r, 'en las otras vistas no estorba', (await page.locator('[data-partes]').count()) === 0 && (await page.locator('[data-tu-mapa]').count()) === 0)
    await page.goto(BASE + '#/caja/amen')
    await page.reload()
    await espera(700)
    comprobar(r, 'un break no borra tu canción', (await mapa()) === 'VVVCVCC')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
