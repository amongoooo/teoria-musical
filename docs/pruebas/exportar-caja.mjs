// Prueba «Exportar» en la Caja de ritmos (segunda entrega de la P4.8; propuesta: https://claude.ai/artifact/MRmcTBwwkBuSgAhMgpHF3a), a 375 px:
//  - datos: el WAV de 24 bits, el plan de lo que se graba y cómo se corta la cola;
//  - lo que sale de verdad: 1 = con su cola (los bombos caen a tiempo y se descarga) · 2 = en bucle con su máster (mide lo justo, no pasa del techo, la
//    cola del final ya viene en el principio y se comparte) · 3 = con tu voz, en su compás · 4 = cerrado sin la P4.8, cancelar y cerrar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/exportar-caja.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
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
const W = await import('../../src/theory/wav.js')

/** { sr, bits, lados } de un WAV de 24 bits. */
function leer(b) {
  const [canales, sr, bits] = [b.readUInt16LE(22), b.readUInt32LE(24), b.readUInt16LE(34)]
  const n = b.readUInt32LE(40) / 3 / canales
  return { sr, bits, lados: Array.from({ length: canales }, (_, l) => Float32Array.from({ length: n }, (_, i) => b.readIntLE(44 + (i * canales + l) * 3, 3) / 8388607)) }
}
const energia = (d, de, a) => Math.sqrt(d.subarray(Math.max(0, Math.round(de)), Math.round(a)).reduce((s, x) => s + x * x, 0) / (a - de))
const picoDe = (d) => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)

async function datos() {
  const r = (resultados.datos = {})
  const lados = [Float32Array.of(0, 0.5, -1, 0.25), Float32Array.of(-0.1, 1, 0, -0.5)]
  const b = Buffer.from(W.escribirWav(lados, 48000))
  const v = leer(b)
  comprobar(r, 'WAV: 24 bits, dos lados, su tamaño', v.bits === 24 && v.sr === 48000 && v.lados.length === 2 && b.length === 44 + 24 && b.readUInt32LE(4) === b.length - 8)
  comprobar(r, 'WAV: ida y vuelta', v.lados.every((d, l) => d.every((x, i) => Math.abs(x - lados[l][i]) < 1e-6)))
  for (const bpm of [60, 90, 140, 180]) {
    const p = W.planExporta({ bpm, compases: 4, bucle: true })
    comprobar(r, `bucle a ${bpm}: compases enteros y al menos 2,5 s antes`, p.antes % 16 === 0 && p.desde >= 2.5 && Math.abs(p.dura - 960 / bpm) < 0.006 && p.total > p.antes + 64)
  }
  comprobar(r, 'ocho compases a 90 = 21 s y su cola', Math.abs(W.planExporta({ bpm: 90, compases: 8 }).dura - 21.33 - W.COLA) < 0.01)
  const sr = 1000
  const largo = Float32Array.from({ length: 11000 }, (_, i) => (i < 9000 ? 1.5 : 0))
  const t = W.terminar([largo, largo], { sr, bpm: 120, compases: 4, bucle: false })
  comprobar(r, 'corta el silencio, baja del techo y acaba en cero', t[0].length === 9000 && Math.abs(picoDe(t[0]) - 0.98) < 1e-6 && t[0].at(-1) === 0)
  comprobar(r, 'nunca menos que sus compases', W.terminar([largo.map((x, i) => (i < 50 ? x : 0))], { sr, bpm: 120, compases: 4 })[0].length === 8000)
  // Un tono que no cabe justo en los compases: la unión sigue igual de lisa que lo demás.
  const tono = Float32Array.from({ length: 8040 }, (_, i) => 0.5 * Math.sin(i * 0.3))
  const [u] = W.terminar([tono], { sr, bpm: 120, compases: 4, bucle: true })
  const paso = (i) => Math.abs(u[i % 8000] - u[(i + 7999) % 8000])
  comprobar(r, 'bucle: largo exacto y unión lisa', u.length === 8000 && paso(0) < 0.16 && [...Array(60).keys()].every((i) => paso(i) < 0.2), `${u.length} ${paso(0)}`)
  comprobar(r, 'nada = null', W.terminar([new Float32Array(100)], { sr, bpm: 120, compases: 4 }) === null)
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const celular = tema === 'oscuro'
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: celular, isMobile: celular, acceptDownloads: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const HECHAS = ['12.1', '15.1', '15.2', '15.3', '15.4', '15.5', '15.6', '15.7', '15.8']
  const abrir = async (caja, hechas = HECHAS) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, hechas, caja]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify({ lecciones: Object.fromEntries(hechas.map((x) => [x, { completada: true }])), retos: {} }))
        localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(caja))
      },
      [tema, hechas, caja],
    )
    await page.goto(BASE + '#/caja')
    await page.reload()
    await espera(700)
  }
  const ab = (id) => page.locator(`[data-ab="${id}"]`).click()
  const va = () => page.locator('[data-exportar]').getAttribute('data-exportar')
  const grabar = async () => {
    await page.locator('[data-grabar-exporta]').click()
    await page.waitForSelector('[data-exportar="listo"]', { timeout: 30000 })
  }
  /** El archivo que sale: por la descarga (computadora) o por el menú de compartir (celular, de mentira). */
  const sacar = async () => {
    if (!celular) {
      const [d] = await Promise.all([page.waitForEvent('download'), page.locator('[data-mandar]').click()])
      return { nombre: d.suggestedFilename(), ...leer(readFileSync(await d.path())) }
    }
    await page.evaluate(() => {
      navigator.share = async ({ files: [f] }) => {
        const b = new Uint8Array(await f.arrayBuffer())
        let t = ''
        for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768))
        window.__mandado = { nombre: f.name, tipo: f.type, b: btoa(t) }
      }
    })
    await page.locator('[data-mandar]').click()
    await page.waitForFunction(() => window.__mandado)
    const { nombre, b } = await page.evaluate(() => window.__mandado)
    return { nombre, ...leer(Buffer.from(b, 'base64')) }
  }
  if (celular) await page.addInitScript(() => (navigator.canShare = () => true))

  if (parte === 1) {
    await abrir({ patron: { kick: [0, 8] }, bpm: 120, swing: 0 })
    // Con otra cosa sonando antes: su cola no debe entrar.
    await page.locator('[data-rack-play]').click()
    await espera(700)
    await foto('exportar-caja')
    await page.locator('[data-abrir-exportar]').click()
    await espera(500)
    comprobar(r, 'al abrir se calla', (await page.locator('[data-rack]').getAttribute('data-rack')) === 'quieto')
    await foto('exportar-inicio')
    await page.locator('[data-grabar-exporta]').click()
    await espera(6000)
    comprobar(r, 'mientras graba', (await va()) === 'graba' && (await page.locator('[data-ab="ocho"]').isDisabled()))
    await foto('exportar-graba')
    await page.waitForSelector('[data-exportar="listo"]', { timeout: 30000 })
    comprobar(r, 'el botón dice lo que hace', (await page.locator('[data-mandar]').textContent()) === (celular ? 'Compartir' : 'Descargar'))
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'sin scroll de lado', ancho <= 376, String(ancho))
    await foto('exportar-listo')
    const { nombre, sr, bits, lados } = await sacar()
    const d = lados[0]
    comprobar(r, `nombre (${nombre})`, nombre === 'ritmo-120bpm-4-compases.wav' && bits === 24)
    // El primer instante de cada bombo: uno por segundo.
    const golpes = []
    for (let k = 0; k < 8; k++) {
      let i = Math.max(0, Math.round((k - 0.1) * sr))
      while (i < d.length && Math.abs(d[i]) < 0.03) i++
      golpes.push(i / sr - k)
    }
    const corridos = golpes.map((x) => x - golpes[0])
    comprobar(r, 'los ocho bombos caen a tiempo (menos de 1 ms)', golpes[0] >= 0 && golpes[0] < 0.006 && corridos.every((x) => Math.abs(x) < 0.001), golpes.map((x) => (x * 1000).toFixed(2)).join())
    comprobar(r, `dura sus compases o un poco más (${(d.length / sr).toFixed(2)} s)`, d.length / sr >= 7.99 && d.length / sr < 11)
    comprobar(r, 'no hay un noveno bombo', d.length < 8.1 * sr || energia(d, 8.05 * sr, d.length) < 0.02)
    comprobar(r, 'acaba en silencio', Math.abs(d.at(-1)) < 0.001)
    await page.locator('[data-oir-exporta]').click()
    await espera(400)
    comprobar(r, 'se puede escuchar', (await page.locator('audio').evaluate((a) => !a.paused && a.currentTime > 0)) && (await page.locator('[data-oir-exporta]').textContent()) === 'Parar')
    await ab('bucle')
    comprobar(r, 'cambiar algo pide grabar otra vez', (await va()) === 'inicio')
  }
  if (parte === 2) {
    await abrir({ patron: { kick: [0, 6, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], ohat: [14] }, bpm: 150, swing: 0.4, master: 12, bus: { cuarto: { caja: 0.9 }, pegamento: 0.5, suciedad: 0.3 } })
    // Una bocina y la mezcla sin máster son para oír: no deben salir.
    await ab('mezcla')
    await page.locator('[data-una-bocina]').click()
    await ab('master')
    await page.locator('[data-ab="mezcla-sola"]').click()
    await espera(600)
    await page.locator('[data-abrir-exportar]').click()
    await espera(400)
    await ab('bucle')
    await grabar()
    const { nombre, sr, lados } = await sacar()
    const [n, uno] = [lados[0].length, 1.6 * sr]
    comprobar(r, 'mide justo cuatro compases', n === Math.round(6.4 * sr) && nombre === 'ritmo-150bpm-4-compases-bucle.wav', `${n} ${nombre}`)
    const pico = Math.max(...lados.map(picoDe))
    comprobar(r, `sale con su máster y bajo el techo (${pico.toFixed(2)})`, pico < 0.9 && pico > 0.8)
    const compas = [0, 1, 2, 3].map((k) => energia(lados[0], k * uno, (k + 1) * uno))
    comprobar(r, 'los cuatro compases suenan igual: el primero ya trae la cola', compas.every((x) => Math.abs(20 * Math.log10(x / compas[2])) < 0.4), compas.map((x) => x.toFixed(4)).join())
    // El hat abierto es ruido: el salto de la unión se compara con los que ya hay a su alrededor (5 ms) y en las otras uniones.
    const salto = (i) => Math.abs(lados[0][i % n] - lados[0][(i - 1) % n])
    const cerca = Math.max(...[1, 2, 3, 4].flatMap((k) => Array.from({ length: 480 }, (_, j) => (k === 4 && j === 240 ? 0 : salto(Math.round(k * uno) - 240 + j)))))
    comprobar(r, `la unión no truena (${salto(n).toFixed(3)}, junto a ${cerca.toFixed(3)})`, salto(n) <= cerca * 1.1)
    comprobar(r, 'conserva los dos lados', lados[0].some((x, i) => Math.abs(x - lados[1][i]) > 0.002))
    await foto('exportar-bucle')
  }
  if (parte === 3) {
    await abrir({ patron: { hat: [0] }, bpm: 120, swing: 0 })
    // Una voz de mentira, con cada compás más agudo que el anterior.
    await page.evaluate(async (base) => {
      const { VOZ_CAJA, guardarAudio } = await import(base + 'src/progress/audios.js')
      const { MARGEN_VOZ, vozNueva } = await import(base + 'src/theory/vozCaja.js')
      const { SR } = await import(base + 'src/theory/cortes.js')
      const d = new Float32Array(Math.round((8 + 2 * MARGEN_VOZ) * SR))
      for (let i = 0; i < d.length; i++) {
        const t = i / SR - MARGEN_VOZ
        const k = Math.floor(t / 2)
        if (k >= 0 && k < 4 && t % 2 < 1.5) d[i] = 0.6 * Math.sin(2 * Math.PI * [220, 440, 660, 880][k] * t)
      }
      await guardarAudio(VOZ_CAJA, d)
      const c = JSON.parse(localStorage.getItem('teoria-musical:caja:v1'))
      localStorage.setItem('teoria-musical:caja:v1', JSON.stringify({ ...c, voz: { ...vozNueva(120), suena: true } }))
    }, new URL(BASE).pathname)
    await page.reload()
    await page.waitForFunction(() => !document.querySelector('[data-abrir-exportar]').disabled, null, { timeout: 15000 })
    await page.locator('[data-abrir-exportar]').click()
    await espera(400)
    await ab('bucle')
    await grabar()
    const { sr, lados } = await sacar()
    /** Cuánto hay de una nota en un pedazo. */
    const hay = (hz, de) => {
      let [a, b] = [0, 0]
      for (let i = Math.round(de * sr); i < Math.round((de + 0.5) * sr); i++) {
        a += lados[0][i] * Math.cos((2 * Math.PI * hz * i) / sr)
        b += lados[0][i] * Math.sin((2 * Math.PI * hz * i) / sr)
      }
      return Math.hypot(a, b) / (0.25 * sr)
    }
    const suena = [0, 1, 2, 3].map((k) => [220, 440, 660, 880].map((hz) => hay(hz, 2 * k + 0.6)))
    comprobar(r, 'cada compás de la voz en su lugar', suena.every((x, k) => x[k] > 0.02 && x.indexOf(Math.max(...x)) === k), JSON.stringify(suena.map((x) => x.map((v) => +v.toFixed(3)))))
  }
  if (parte === 4) {
    const caja = { patron: { kick: [0] }, bpm: 120, swing: 0 }
    await abrir(caja, HECHAS.slice(0, -1))
    comprobar(r, 'sin la P4.8 no sale', (await page.locator('[data-abrir-exportar]').count()) === 0)
    await abrir({ ...caja, patron: {} })
    comprobar(r, 'sin nada que suene, apagado', await page.locator('[data-abrir-exportar]').isDisabled())
    await abrir(caja)
    await page.locator('[data-abrir-exportar]').click()
    await espera(400)
    await page.locator('[data-grabar-exporta]').click()
    await espera(1500)
    comprobar(r, 'suena mientras graba', (await page.locator('[data-rack]').getAttribute('data-rack')) === 'sonando')
    await page.locator('[data-grabar-exporta]').click()
    await espera(300)
    comprobar(r, 'cancelar lo para', (await va()) === 'inicio' && (await page.locator('[data-rack]').getAttribute('data-rack')) === 'quieto')
    // Cancelar cuando apenas se prepara: no debe arrancar después.
    await page.locator('[data-grabar-exporta]').click()
    await espera(300)
    await page.locator('[data-grabar-exporta]').click()
    await espera(2300)
    comprobar(r, 'cancelar antes de que suene', (await va()) === 'inicio' && (await page.locator('[data-rack]').getAttribute('data-rack')) === 'quieto')
    await page.locator('[data-grabar-exporta]').click()
    await espera(2500)
    await page.keyboard.press('Escape')
    await espera(600)
    comprobar(r, 'cerrar también', (await page.locator('[data-exportar]').count()) === 0 && (await page.locator('[data-rack]').getAttribute('data-rack')) === 'quieto')
    // Después, la Caja sigue como siempre: repite sin acabarse.
    await page.locator('[data-rack-play]').click()
    await espera(1500)
    comprobar(r, 'la Caja sigue igual', (await page.locator('[data-rack]').getAttribute('data-rack')) === 'sonando')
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
