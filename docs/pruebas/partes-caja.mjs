// Prueba «Partes» en la Caja de ritmos (segunda entrega de la P5.1; propuesta: https://claude.ai/artifact/4soQ8FKdcUq5dB8msMxhL9), a 375 px:
//  - datos: ver, agregar y borrar partes sin perder nada; el mapa que se arma solo y lo guardado que viene roto;
//  - 1 = el ritmo guardado se vuelve Verso, partes nuevas, borrar y deshacer, se guarda · 2 = la canción suena, los pasos la siguen y se acaba; saltar y
//    cambiar el tempo · 3 = exportar la canción completa: cada parte en su compás · 4 = cerrada sin la P5.1 y tu mapa de la lección ·
//    5 = la fuerza y los huecos de la P5.2: dibujarla, guardarla, y lo que sale en el WAV · 6 = quién toca en cada parte (P5.3): callar sin borrar, la luz
//    de la fila, guardarlo, y lo que sale en el WAV, con una voz de mentira · 7 = tu hook (M3.5): en el coro, en Quién toca, guardado y en el WAV.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/partes-caja.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro7)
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
const F = await import('../../src/theory/forma.js')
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
  // La fuerza y el hueco (P5.2).
  const f = { cual: 'V', otras: { C: dos }, mapa: C.conFuerza(C.conFuerza([['V', 2], ['C', 1], ['V', 1]], 0, { alto: 2, hueco: 1 }), 2, { alto: 4 }), mano: true }
  comprobar(r, 'fuerza por bloque', JSON.stringify(f.mapa) === '[["V",2,2,1],["C",1],["V",1,4,0]]' && C.fuerzaEn(f, 0, 0) === 2 && C.fuerzaEn(f, 8, 3) === 5 && C.fuerzaEn(f, 12, 0) === 4 && C.fuerzaEn(f, 16, 0) === 5, JSON.stringify(f.mapa))
  comprobar(r, 'el hueco, solo al final de la parte', C.fuerzaEn(f, 3, 15) === 2 && C.fuerzaEn(f, 7, 11) === 2 && C.fuerzaEn(f, 7, 12) === 0)
  comprobar(r, 'en 5 y sin hueco, como siempre', JSON.stringify(C.conFuerza(f.mapa, 0, { alto: 5, hueco: 0 })[0]) === '["V",2]' && !C.tieneFuerza(mia.partes) && C.tieneFuerza(f))
  comprobar(r, 'se guarda', JSON.stringify(C.limpiarPartes(JSON.parse(JSON.stringify(f)))) === JSON.stringify(f))
  comprobar(r, 'guardada rota', JSON.stringify(C.limpiarPartes({ ...f, mapa: [['V', 1, 9, 7], ['C', 1, 'x', 2]] }).mapa) === '[["V",1],["C",1,5,2]]')
  comprobar(r, 'mover y alargar no la pierden', JSON.stringify(F.MOVER.mas(f.mapa, 0).mapa[0]) === '["V",3,2,1]' && JSON.stringify(F.MOVER.quitar(f.mapa, 1).mapa) === '[["V",3,2,1]]', JSON.stringify(F.MOVER.quitar(f.mapa, 1).mapa))
  const niveles = [1, 2, 3, 4].map((a) => C.FUERZAS[a])
  comprobar(r, 'cada altura sube en fuerza y en brillo', niveles.every((x, i) => !i || (x.db > niveles[i - 1].db && x.agudos > niveles[i - 1].agudos)))
  // Quién toca (P5.3).
  const q = { patron: pat({ kick: [0], hat: [2] }), bpm: 90, partes: { cual: 'V', otras: { C: pat({ kick: [0], hat: [2] }) }, mapa: [['V', 1], ['C', 1]], mano: true } }
  const c = { ...q, partes: C.callar(C.callar(q.partes, 'V', 'hat'), 'V', 'voz') }
  comprobar(r, 'callar: no suena ahí, y sus pasos siguen', !C.sonado(c).hat.length && C.sonado(c).kick.length === 1 && C.patronDe(c, 'V') === q.patron && C.suenaEn(c, 0).patron.hat.length === 0 && C.suenaEn(c, 4).patron.hat.length === 1 && C.callados(c.partes).join() === 'hat,voz')
  comprobar(r, 'callar dos veces: vuelve, sin dejar rastro', !C.callar(C.callar(q.partes, 'V', 'hat'), 'V', 'hat').callan)
  comprobar(r, 'callar: una parte nueva lo copia, borrarla lo quita y ver no lo mueve', C.callados(C.nueva(c, 'P').partes, 'P').join() === 'hat,voz' && !C.borrar(c).partes.callan && C.callados(C.ver(c, 'C').partes, 'V').length === 2)
  comprobar(r, 'callar: se guarda, y roto no truena', JSON.stringify(C.limpiarPartes(JSON.parse(JSON.stringify(c.partes)))) === JSON.stringify(c.partes) && C.limpiarPartes({ ...q.partes, callan: { V: ['zzz'], C: 'x', F: ['hat'] } }).callan === undefined)
  // Tu hook (M3.5).
  const H = await import('../../src/theory/hook.js')
  const h = C.callar(q.partes, 'V', 'hook')
  comprobar(r, 'hook: al inicio solo en el coro, y se cambia por parte', C.callaEn(q.partes, 'V', 'hook') && !C.callaEn(q.partes, 'C', 'hook') && h.hook.join() === 'V,C' && C.callar(C.callar(h, 'V', 'hook'), 'C', 'hook').hook.length === 0 && !h.callan)
  comprobar(r, 'hook: agregar y borrar partes no lo pierde, y se guarda', C.nueva({ ...q, partes: h }, 'P').partes.hook.join() === 'V,C' && C.borrar({ ...q, partes: h }).partes.hook.join() === 'V,C' && JSON.stringify(C.limpiarPartes(JSON.parse(JSON.stringify(h)))) === JSON.stringify(h) && !C.limpiarPartes({ ...q.partes, hook: 'x' }).hook)
  const pasos = H.pasosHook({ notas: H.HOOK, callan: [1] })
  const canta = pasos.flatMap((l, p) => l.filter((e) => e.inst === 'melodia').map(() => p))
  comprobar(r, 'hook: dos vueltas sin la callada, un acorde por compás y sin batería', pasos.length === 64 && canta.length === 12 && canta.slice(6).every((p, i) => p === canta[i] + 32) && [0, 16, 32, 48].every((p) => pasos[p].some((e) => Array.isArray(e.nota))) && pasos.flat().length === 16, canta.join())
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

  /** El WAV que salió: su lado izquierdo. */
  const leerWav = async () => {
    const b = Buffer.from(await page.evaluate(async () => {
      const u = new Uint8Array(await (await fetch(document.querySelector('audio').src)).arrayBuffer())
      let t = ''
      for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768))
      return btoa(t)
    }), 'base64')
    const sr = b.readUInt32LE(24)
    return { sr, n: b.readUInt32LE(40) / 6, muestra: (i) => b.readIntLE(44 + i * 6, 3) / 8388607 }
  }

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
    const { sr, n, muestra } = await leerWav()
    // Lo grave de cada compás: con bombo o sin él (un paso bajo muy sencillo).
    const uno = (240 / 180) * sr
    const grave = Array(12).fill(0)
    let y = 0
    for (let i = 0; i < Math.min(n, 12 * uno); i++) {
      y += 0.02 * (muestra(i) - y)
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
  if (parte === 5) {
    const igual = { patron: { kick: [0, 8], hat: [4, 12] }, bpm: 180, swing: 0, partes: { cual: 'V', otras: { C: { hat: [0] } }, mapa: [['V', 1], ['C', 1], ['V', 1]], mano: true } }
    await abrir(igual)
    comprobar(r, 'sin la P5.2 no sale', (await page.locator('[data-fuerza]').count()) === 0)
    await abrir(igual, ['12.1', '15.1', '15.8', '10.1', '10.2'])
    const fuerza = () => page.locator('[data-fuerza]').getAttribute('data-fuerza')
    comprobar(r, 'empieza en 5', (await fuerza()) === '555')
    await page.locator('[data-fuerza]').scrollIntoViewIfNeeded()
    const c = await page.locator('[data-fuerza]').boundingBox()
    // Tres bloques de 16: el dedo pasa del primero al segundo.
    const px = (b) => c.x + (c.width * (b + 0.5)) / 16
    await page.mouse.move(px(0), c.y + c.height * 0.3)
    await page.mouse.down()
    await page.mouse.move(px(1), c.y + c.height * 0.5, { steps: 6 })
    await page.mouse.up()
    comprobar(r, 'pasar el dedo la dibuja', /^[34]35$/.test(await fuerza()), await fuerza())
    const teclas = page.locator('[data-fuerza] [role="slider"]')
    for (let i = 0; i < 2; i++) await teclas.nth(0).press('ArrowUp')
    for (let i = 0; i < 2; i++) await teclas.nth(1).press('ArrowUp')
    for (let i = 0; i < 4; i++) await teclas.nth(2).press('ArrowDown')
    await page.locator('[data-ab="hueco-2"]').click()
    await espera(300)
    comprobar(r, 'con teclas y el hueco', (await fuerza()) === '551' && (await page.locator('[data-ab="hueco-2"]').getAttribute('aria-pressed')) === 'true', await fuerza())
    comprobar(r, 'se guarda', JSON.stringify(await page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:caja:v1')).partes.mapa)) === '[["V",1],["C",1],["V",1,1,2]]')
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'sin scroll de lado', ancho <= 376, String(ancho))
    await foto('partes-fuerza')
    // Lo que sale: el último verso, más suave y tapado, y callado en su último medio compás.
    await page.locator('[data-abrir-exportar]').click()
    await espera(400)
    await page.locator('[data-ab="cancion"]').click()
    await page.locator('[data-grabar-exporta]').click()
    await page.waitForSelector('[data-exportar="listo"]', { timeout: 40000 })
    const { sr, muestra } = await leerWav()
    const paso = (15 / 180) * sr
    /** La energía desde un paso y lo que dura (pasos), en dB. */
    const db = (compas, p, cuanto = 3, x = muestra) => {
      let e = 0
      for (let i = Math.round((compas * 16 + p) * paso); i < (compas * 16 + p + cuanto) * paso; i++) e += x(i) ** 2
      return 10 * Math.log10(e / (cuanto * paso) + 1e-12)
    }
    /** Solo lo agudo: bajo el hat sigue la cola del bombo. */
    const agudo = (i) => muestra(i + 1) - 2 * muestra(i) + muestra(i - 1)
    const [bombo, hat] = [db(8, 0) - db(0, 0), db(8, 4, 1, agudo) - db(0, 4, 1, agudo)]
    comprobar(r, `más suave, sin quitar golpes (bombo ${bombo.toFixed(1)}, hat ${hat.toFixed(1)} dB)`, bombo < -7 && bombo > -11 && db(8, 0) > -45)
    comprobar(r, 'y más tapado', hat < bombo - 8 && hat > -23, `${bombo} ${hat} (de ${db(0, 4)})`)
    comprobar(r, `el hueco calla (${db(11, 9, 6).toFixed(0)} dB)`, db(11, 9, 6) < -90 && db(10, 8) > -45)
    const lleno = db(0, 0)
    // Después de la canción, repetir una parte suena llena; y en 5 el filtro no toca nada.
    await page.locator('[data-ab="cuatro"]').click()
    await page.locator('[data-grabar-exporta]').click()
    await page.waitForSelector('[data-exportar="listo"]', { timeout: 20000 })
    const solo = await leerWav()
    let e = 0
    for (let i = 0; i < 3 * paso; i++) e += solo.muestra(i) ** 2
    comprobar(r, 'repetir una parte, llena', Math.abs(10 * Math.log10(e / (3 * paso)) - lleno) < 0.5, `${10 * Math.log10(e / (3 * paso))} ${lleno}`)
    comprobar(r, 'en 5 el filtro no cambia nada', await page.evaluate(async () => {
      const x = new OfflineAudioContext(1, 4800, 48000)
      const b = x.createBuffer(1, 4800, 48000)
      b.copyToChannel(Float32Array.from({ length: 4800 }, () => Math.random() - 0.5), 0)
      const [s, f] = [new AudioBufferSourceNode(x, { buffer: b }), new BiquadFilterNode(x, { type: 'highshelf', gain: 0, frequency: 2500 })]
      s.connect(f).connect(x.destination)
      s.start()
      const y = (await x.startRendering()).getChannelData(0)
      return b.getChannelData(0).every((v, i) => Math.abs(v - y[i]) < 1e-5)
    }))
  }
  if (parte === 6) {
    const P53 = ['12.1', '15.1', '15.8', '10.1', '10.3']
    const casilla = (x) => page.locator(`[data-quien-toca] [data-casilla="${x}"]`)
    const callan = () => page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('teoria-musical:caja:v1')).partes.callan))
    const caja = { patron: { kick: [0, 8], hat: [4, 12] }, bpm: 180, swing: 0, partes: { cual: 'V', otras: { C: { kick: [0, 8] } }, mapa: [['V', 1], ['C', 1]], mano: true } }
    await abrir(caja)
    comprobar(r, 'sin la P5.3 no sale', (await page.locator('[data-quien-toca]').count()) === 0)
    await abrir(caja, P53)
    comprobar(r, 'solo los sonidos que usas; lo que no tiene pasos no se toca', (await page.locator('[data-quien-toca] [data-fila]').count()) === 2 && (await casilla('1hat').isDisabled()))
    await casilla('0hat').click()
    comprobar(r, 'callar apaga su luz y no borra sus pasos', (await page.locator('[data-rack] [data-fila="hat"]').getAttribute('data-muda')) === 'true' && (await encendidos('hat')) === 2 && (await casilla('0hat').getAttribute('aria-pressed')) === 'false')
    await page.locator('[data-luz="hat"]').click()
    comprobar(r, 'prender su luz también lo regresa', (await casilla('0hat').getAttribute('aria-pressed')) === 'true' && (await callan()) === undefined, await callan())
    await page.locator('[data-luz="hat"]').click()
    await casilla('0hat').click()
    await casilla('0hat').click()
    comprobar(r, 'con su luz apagada, prenderlo aquí se oye', (await page.locator('[data-rack] [data-fila="hat"]').getAttribute('data-muda')) === null)
    await page.locator('[data-quien-toca] [data-parte="1"]').click()
    await espera(400)
    comprobar(r, 'tocar el nombre de una parte la repite', (await rack()) === 'sonando' && (await viendo()) === 'C')
    await page.locator('[data-quien-toca]').scrollIntoViewIfNeeded()
    // Una voz de mentira: un tono parejo. En el coro se callan ella y el bombo.
    await page.evaluate(async (base) => {
      const { VOZ_CAJA, guardarAudio } = await import(base + 'src/progress/audios.js')
      const { MARGEN_VOZ, vozNueva } = await import(base + 'src/theory/vozCaja.js')
      const { SR } = await import(base + 'src/theory/cortes.js')
      const d = Float32Array.from({ length: Math.round((16 * 60 / 180 + 2 * MARGEN_VOZ) * SR) }, (_, i) => 0.3 * Math.sin((2 * Math.PI * 700 * i) / SR))
      await guardarAudio(VOZ_CAJA, d)
      const c = JSON.parse(localStorage.getItem('teoria-musical:caja:v1'))
      c.partes.cual === 'C' && ([c.patron, c.partes.otras] = [c.partes.otras.V, { C: { kick: [0, 8] } }])
      c.partes.cual = 'V'
      localStorage.setItem('teoria-musical:caja:v1', JSON.stringify({ ...c, voz: { ...vozNueva(180), suena: true } }))
    }, new URL(BASE).pathname)
    await page.reload()
    await espera(1500)
    await casilla('1voz').click()
    await casilla('1kick').click()
    await foto('partes-quien-toca')
    comprobar(r, 'se guarda', (await callan()) === '{"C":["voz","kick"]}', await callan())
    comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)
    await casilla('1kick').click()
    await page.locator('[data-abrir-exportar]').click()
    await espera(400)
    await page.locator('[data-ab="cancion"]').click()
    await page.locator('[data-grabar-exporta]').click()
    await page.waitForSelector('[data-exportar="listo"]', { timeout: 40000 })
    const { sr, muestra } = await leerWav()
    const uno = (240 / 180) * sr
    /** Lo que hay de un tono en un compás (sin sus primeros golpes). */
    const voz = Array.from({ length: 8 }, (_, c) => {
      let [a, b] = [0, 0]
      const [i0, i1] = [Math.round((c + 0.3) * uno), Math.round((c + 0.48) * uno)]
      for (let i = i0; i < i1; i++) [a, b] = [a + muestra(i) * Math.cos((2 * Math.PI * 700 * i) / sr), b + muestra(i) * Math.sin((2 * Math.PI * 700 * i) / sr)]
      return (2 * Math.hypot(a, b)) / (i1 - i0)
    })
    comprobar(r, 'en el archivo, la voz solo en el verso', voz.slice(0, 4).every((x) => x > 0.01) && voz.slice(4).every((x) => x < 0.001), voz.map((x) => x.toFixed(4)).join())
    const golpe = [0, 4].map((c) => {
      let e = 0
      for (let i = Math.round(c * uno); i < (c + 0.1) * uno; i++) e += muestra(i) ** 2
      return e
    })
    comprobar(r, 'y el bombo sigue en los dos', golpe[1] > golpe[0] / 20, golpe.join())
  }
  if (parte === 7) {
    const casilla = (x) => page.locator(`[data-quien-toca] [data-casilla="${x}"]`)
    const caja = { patron: { kick: [0] }, bpm: 180, swing: 0, partes: { cual: 'V', otras: { C: { kick: [0] } }, mapa: [['V', 1], ['C', 1]], mano: true } }
    const conHook = async (c) => {
      await abrir(c)
      await page.evaluate(() => localStorage.setItem('teoria-musical:melodia:v1', JSON.stringify({ hook: { notas: [[0, 8, 5], [8, 8, 7], [16, 8, 8], [24, 8, 4]], callan: [], letra: '' } })))
      await page.reload()
      await espera(700)
    }
    await conHook({ ...caja, partes: null })
    comprobar(r, 'hook: con un solo ritmo no se mete', (await page.locator('[data-quien-toca]').count()) === 0)
    await conHook(caja)
    comprobar(r, 'hook: su fila, prendida solo en el coro', (await casilla('0hook').getAttribute('aria-pressed')) === 'false' && (await casilla('1hook').getAttribute('aria-pressed')) === 'true' && (await page.locator('[data-quien-toca] [data-fila]').count()) === 2)
    await casilla('0hook').click()
    await casilla('1hook').click()
    await page.reload()
    await espera(700)
    comprobar(r, 'hook: se guarda dónde suena', (await casilla('0hook').getAttribute('aria-pressed')) === 'true' && (await casilla('1hook').getAttribute('aria-pressed')) === 'false')
    await foto('partes-hook')
    comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)
    await conHook(caja)
    await page.locator('[data-abrir-exportar]').click()
    await espera(400)
    await page.locator('[data-ab="cancion"]').click()
    await page.locator('[data-grabar-exporta]').click()
    await page.waitForSelector('[data-exportar="listo"]', { timeout: 40000 })
    const { sr, muestra } = await leerWav()
    // La segunda mitad de cada compás, sin el bombo: silencio en el verso, y en el coro las notas largas La, Do, Re, Sol… por su altura.
    const uno = (240 / 180) * sr
    const tono = (c, desde, hz) => {
      let [a, b] = [0, 0]
      const [i0, i1] = [Math.round((c + desde + 0.08) * uno), Math.round((c + desde + 0.4) * uno)]
      for (let i = i0; i < i1; i++) [a, b] = [a + muestra(i) * Math.cos((2 * Math.PI * hz * i) / sr), b + muestra(i) * Math.sin((2 * Math.PI * hz * i) / sr)]
      return (2 * Math.hypot(a, b)) / (i1 - i0)
    }
    const [LA, DO, RE, SOL] = [440, 523.25, 587.33, 392]
    const lugar = [[0, 0, LA], [0, 0.5, DO], [1, 0, RE], [1, 0.5, SOL]]
    const coro = lugar.flatMap(([c, d, hz]) => [tono(4 + c, d, hz), tono(6 + c, d, hz)])
    const verso = lugar.map(([c, d, hz]) => tono(c, d, hz))
    comprobar(r, 'en el archivo, el hook en su compás del coro y nada en el verso', coro.every((x) => x > 0.005) && verso.every((x) => x < Math.min(...coro) / 5), `${coro.map((x) => x.toFixed(4))} | ${verso.map((x) => x.toFixed(4))}`)
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5, 6, 7].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
